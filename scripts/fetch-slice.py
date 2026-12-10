#!/usr/bin/env python3
"""Build the data for a close-zoom slice (docs/kamp.md, section 24): height, buildings, land use,
roads and water for a small area, in metres in the map projection.

Sources (all open):
  - Height: Copernicus DEM GLO-30 (30 m), public COG tiles on AWS S3. Copernicus licence:
    free use with attribution ("produced using Copernicus WorldDEM-30 (c) DLR e.V. 2010-2014
    and (c) Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European
    Union and ESA; all rights reserved"), see assets/LICENSES.md.
  - Buildings, land use, land, water and all roads: OpenStreetMap (ODbL) via Overture Maps
    GeoParquet on S3, read by row group like scripts/fetch-osm-roads.py.

Writes public/slices/<name>.json and public/slices/<name>-dem.png (heights in decimetres + 32768, R high and G low byte,
row 0 at the south edge, x eastwards).

Usage: pip install pyarrow fsspec aiohttp shapely tifffile imagecodecs
       python3 scripts/fetch-slice.py [--name robotyne] [--lat 47.445 --lon 35.84 --km 12]
"""

import argparse
import json
import math
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import fsspec
import pyarrow.compute as pc
import pyarrow.parquet as pq
import tifffile
from shapely import wkb
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Polygon, box
import numpy as np
import shapely

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OVERTURE = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/"
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{lat:02d}_00_E{lon:03d}_00_DEM/Copernicus_DSM_COG_10_N{lat:02d}_00_E{lon:03d}_00_DEM.tif"

# Same projection as map.json (scripts/lib/geo.ts).
LON0, LAT0, R = 31.5, 48.5, 6371.0088
D = math.pi / 180


def project_m(lon, lat):
    phi, lam = lat * D, (lon - LON0) * D
    k = math.sqrt(2 / (1 + math.sin(LAT0 * D) * math.sin(phi) + math.cos(LAT0 * D) * math.cos(phi) * math.cos(lam)))
    x = R * k * math.cos(phi) * math.sin(lam)
    y = R * k * (math.cos(LAT0 * D) * math.sin(phi) - math.sin(LAT0 * D) * math.cos(phi) * math.cos(lam))
    return x * 1000, y * 1000


def unproject_m(x, y):
    x, y = x / 1000, y / 1000
    rho = math.hypot(x, y)
    c = 2 * math.asin(rho / (2 * R))
    lat = math.asin(math.cos(c) * math.sin(LAT0 * D) + y * math.sin(c) * math.cos(LAT0 * D) / rho)
    lon = LON0 * D + math.atan2(x * math.sin(c), rho * math.cos(LAT0 * D) * math.cos(c) - y * math.sin(LAT0 * D) * math.sin(c))
    return lon / D, lat / D


def overture_keys(release, theme, typ):
    prefix = f"release/{release}/theme={theme}/type={typ}/"
    keys, token = [], None
    while True:
        url = OVERTURE + "?list-type=2&prefix=" + prefix + (f"&continuation-token={urllib.parse.quote(token)}" if token else "")
        xml = urllib.request.urlopen(url).read().decode()
        keys += re.findall(r"<Key>(.*?)</Key>", xml)
        m = re.search(r"<NextContinuationToken>(.*?)</NextContinuationToken>", xml)
        if not m:
            return keys
        token = m.group(1)


def scan(fs, key, bbox, columns):
    out = []
    with fs.open(OVERTURE + key, "rb", block_size=2**20) as f:
        pf = pq.ParquetFile(f)
        md = pf.metadata
        first = md.row_group(0)
        col = {first.column(i).path_in_schema: i for i in range(first.num_columns)}
        for r in range(md.num_row_groups):
            g = md.row_group(r)
            st = lambda n: g.column(col[n]).statistics
            if st("bbox.xmax").min is None:
                continue
            if st("bbox.xmax").max < bbox[0] or st("bbox.xmin").min > bbox[2] or st("bbox.ymax").max < bbox[1] or st("bbox.ymin").min > bbox[3]:
                continue
            t = pf.read_row_group(r, columns=[c for c in columns if c in col or c in ("geometry", "bbox")])
            bb = t["bbox"]
            fl = lambda n: pc.struct_field(bb, n)
            inside = pc.and_(
                pc.and_(pc.greater_equal(fl("xmax"), bbox[0]), pc.less_equal(fl("xmin"), bbox[2])),
                pc.and_(pc.greater_equal(fl("ymax"), bbox[1]), pc.less_equal(fl("ymin"), bbox[3])),
            )
            out += t.filter(inside).to_pylist()
    return out


def fetch(release, theme, typ, bbox, columns):
    keys = overture_keys(release, theme, typ)
    fs = fsspec.filesystem("http", client_kwargs={"trust_env": True})
    with ThreadPoolExecutor(16) as ex:
        rows = [o for part in ex.map(lambda k: scan(fs, k, bbox, columns), keys) for o in part]
    print(f"{theme}/{typ}: {len(rows)}", file=sys.stderr, flush=True)
    return rows


def dem_heights(lon, lat, origin, size_m, step):
    """Sample the Copernicus DEM on a grid in projected metres (bilinear)."""
    cache = os.path.join(ROOT, "data-raw", "dem")
    os.makedirs(cache, exist_ok=True)
    tiles = {}

    def tile(ilat, ilon):
        k = (ilat, ilon)
        if k not in tiles:
            path = os.path.join(cache, f"N{ilat}_E{ilon:03d}.tif")
            if not os.path.exists(path):
                urllib.request.urlretrieve(DEM.format(lat=ilat, lon=ilon), path)
            tiles[k] = tifffile.imread(path)
        return tiles[k]

    n = int(size_m // step) + 1
    out = []
    for j in range(n):
        for i in range(n):
            x = origin[0] - size_m / 2 + i * step
            y = origin[1] - size_m / 2 + j * step
            lo, la = unproject_m(x, y)
            ilat, ilon = math.floor(la), math.floor(lo)
            a = tile(ilat, ilon)
            h, w = a.shape
            # Pixel centres: column c at lon ilon + (c + 0.5) / w, row r at lat ilat + 1 - (r + 0.5) / h.
            fx = (lo - ilon) * w - 0.5
            fy = (ilat + 1 - la) * h - 0.5
            c0, r0 = max(0, min(w - 2, int(math.floor(fx)))), max(0, min(h - 2, int(math.floor(fy))))
            tx, ty = fx - c0, fy - r0
            v = (a[r0, c0] * (1 - tx) + a[r0, c0 + 1] * tx) * (1 - ty) + (a[r0 + 1, c0] * (1 - tx) + a[r0 + 1, c0 + 1] * tx) * ty
            out.append(float(v))
    return n, bare_earth(out, n, step)


def bare_earth(h, n, step):
    """The DEM is a surface model: forest belts and houses stand 10-20 m above the fields, and
    the trees and buildings are drawn on top. A grey-scale opening (minimum, then maximum over
    about 120 m) removes features narrower than that, and a 3 x 3 mean smooths the steps. The
    steppe relief is broad, so the hills stay."""
    import numpy as np

    a = np.array(h, dtype=np.float64).reshape(n, n)
    r = max(1, int(round(60 / step)))

    def filt(x, f):
        p = np.pad(x, r, mode="edge")
        stack = [p[dy : dy + n, dx : dx + n] for dy in range(2 * r + 1) for dx in range(2 * r + 1)]
        return f(np.stack(stack), axis=0)

    a = filt(filt(a, np.min), np.max)
    p = np.pad(a, 1, mode="edge")
    a = sum(p[dy : dy + n, dx : dx + n] for dy in range(3) for dx in range(3)) / 9
    return [int(round(v * 10)) for v in a.ravel()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", default="robotyne")
    ap.add_argument("--lat", type=float, default=47.445)
    ap.add_argument("--lon", type=float, default=35.84)
    ap.add_argument("--km", type=float, default=12)
    ap.add_argument("--step", type=float, default=20, help="height grid step in metres")
    ap.add_argument("--release", default="2026-11-18.0")
    a = ap.parse_args()

    origin = project_m(a.lon, a.lat)
    size = a.km * 1000
    half = size / 2
    corners = [unproject_m(origin[0] + sx * half, origin[1] + sy * half) for sx in (-1, 1) for sy in (-1, 1)]
    bbox = (min(c[0] for c in corners), min(c[1] for c in corners), max(c[0] for c in corners), max(c[1] for c in corners))
    clip = box(-half, -half, half, half)

    def local(g):
        return shapely.transform(g, lambda c: np.array([[px - origin[0], py - origin[1]] for px, py in (project_m(lx, ly) for lx, ly in c)]).reshape(-1, 2))

    def rings(g, tol=1.0):
        g = local(g).intersection(clip).simplify(tol)
        polys = [g] if isinstance(g, Polygon) else list(g.geoms) if isinstance(g, MultiPolygon) else [p for p in getattr(g, "geoms", []) if isinstance(p, Polygon)]
        out = []
        for p in polys:
            if p.is_empty or p.area < 4:
                continue
            rs = [p.exterior] + list(p.interiors)
            out.append([[v for xy in list(r.coords)[:-1] for v in (round(xy[0]), round(xy[1]))] for r in rs])
        return out

    def lines(g, tol=1.0):
        g = local(g).intersection(clip).simplify(tol)
        ls = [g] if isinstance(g, LineString) else list(g.geoms) if isinstance(g, MultiLineString) else []
        return [[v for xy in l.coords for v in (round(xy[0]), round(xy[1]))] for l in ls if isinstance(l, LineString) and not l.is_empty]

    print("height", file=sys.stderr, flush=True)
    n, heights = dem_heights(a.lon, a.lat, origin, size, a.step)

    buildings = []
    for r in fetch(a.release, "buildings", "building", bbox, ["id", "geometry", "bbox", "height", "num_floors", "class", "subtype"]):
        for poly in rings(wkb.loads(r["geometry"]), 0.3):
            h = r.get("height") or (r.get("num_floors") or 0) * 3 or None
            buildings.append({"r": poly, **({"h": round(h, 1)} if h else {}), **({"c": r["class"]} if r.get("class") else {})})

    areas = []
    for typ in ("land_use", "land"):
        for r in fetch(a.release, "base", typ, bbox, ["id", "geometry", "bbox", "subtype", "class"]):
            g = wkb.loads(r["geometry"])
            if isinstance(g, (Polygon, MultiPolygon)):
                for poly in rings(g, 2.0):
                    areas.append({"t": typ, "s": r.get("subtype"), "c": r.get("class"), "r": poly})
            elif isinstance(g, (LineString, MultiLineString)) and r.get("class") in ("tree_row", "hedge"):
                for l in lines(g, 2.0):
                    areas.append({"t": typ, "s": r.get("subtype"), "c": r.get("class"), "l": l})

    water = []
    for r in fetch(a.release, "base", "water", bbox, ["id", "geometry", "bbox", "subtype", "class"]):
        g = wkb.loads(r["geometry"])
        if isinstance(g, (Polygon, MultiPolygon)):
            for poly in rings(g, 2.0):
                water.append({"c": r.get("class"), "r": poly})
        else:
            for l in lines(g, 2.0):
                water.append({"c": r.get("class"), "l": l})

    roads = []
    for r in fetch(a.release, "transportation", "segment", bbox, ["id", "geometry", "bbox", "subtype", "class"]):
        if r.get("subtype") not in ("road", "rail"):
            continue
        for l in lines(wkb.loads(r["geometry"]), 1.5):
            roads.append({"c": r.get("class") or r["subtype"], "l": l})

    # Stable order so the file only changes when the data does.
    key = lambda o: json.dumps(o, sort_keys=True)
    buildings.sort(key=key)
    areas.sort(key=key)
    water.sort(key=key)
    roads.sort(key=key)

    outdir = os.path.join(ROOT, "public", "slices")
    os.makedirs(outdir, exist_ok=True)
    meta = {
        "name": a.name,
        "source": f"Copernicus DEM GLO-30; OpenStreetMap contributors (ODbL) via Overture Maps {a.release}",
        "center": [a.lon, a.lat],
        "origin": [round(origin[0], 1), round(origin[1], 1)],
        "sizeM": size,
        "dem": {"n": n, "step": a.step, "file": f"{a.name}-dem.png"},
        "buildings": buildings,
        "areas": areas,
        "water": water,
        "roads": roads,
    }
    with open(os.path.join(outdir, f"{a.name}.json"), "w", encoding="utf8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    # Heights as an opaque RGB PNG (R high byte, G low byte of height + 32768), so a static host
    # serves it as an image and the browser decodes it without loss.
    from PIL import Image

    rgb = bytearray()
    for h in heights:
        u = h + 32768
        rgb += bytes((u >> 8, u & 255, 0))
    Image.frombytes("RGB", (n, n), bytes(rgb)).save(os.path.join(outdir, f"{a.name}-dem.png"), optimize=True)
    print(f"{len(buildings)} buildings, {len(areas)} areas, {len(water)} water, {len(roads)} roads, dem {n}x{n}", file=sys.stderr)


if __name__ == "__main__":
    import urllib.parse

    main()

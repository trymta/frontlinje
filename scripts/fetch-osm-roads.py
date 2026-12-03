#!/usr/bin/env python3
"""Download the main roads in and around Ukraine from OpenStreetMap, via Overture Maps.

Overture's transportation theme is built from OpenStreetMap (ODbL) and is published as
GeoParquet on S3, which can be read by row group without downloading the whole planet.
This keeps road classes motorway, trunk, primary and secondary and the OSM bridge flag.

Writes data-raw/osm/roads.geojson: one LineString per road part, with properties
  class   motorway | trunk | primary | secondary
  bridge  true for the part of the road that is a bridge (OSM bridge=*)
  name    the OSM name, if any

Usage: pip install pyarrow fsspec aiohttp shapely
       python3 scripts/fetch-osm-roads.py [--release 2026-11-18.0] [--cache roads.jsonl]
"""

import argparse
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import fsspec
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, mapping
from shapely.ops import substring

BASE = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/"
# lon/lat box: Ukraine plus the Russian and Belarusian border regions.
BOX = (22.0, 44.3, 40.4, 52.6)
CLASSES = ["motorway", "trunk", "primary", "secondary"]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data-raw", "osm", "roads.geojson")


def scan(fs, key):
    out = []
    with fs.open(BASE + key, "rb", block_size=2**20) as f:
        pf = pq.ParquetFile(f)
        md = pf.metadata
        first = md.row_group(0)
        col = {first.column(i).path_in_schema: i for i in range(first.num_columns)}
        for r in range(md.num_row_groups):
            g = md.row_group(r)
            st = lambda n: g.column(col[n]).statistics
            if st("bbox.xmax").min is None:
                continue
            if st("bbox.xmax").max < BOX[0] or st("bbox.xmin").min > BOX[2] or st("bbox.ymax").max < BOX[1] or st("bbox.ymin").min > BOX[3]:
                continue
            t = pf.read_row_group(r, columns=["id", "subtype", "class", "geometry", "road_flags", "names", "bbox"])
            t = t.filter(pc.equal(t["subtype"], "road"))
            t = t.filter(pc.is_in(t["class"], value_set=pa.array(CLASSES)))
            bb = t["bbox"]
            f_ = lambda n: pc.struct_field(bb, n)
            inside = pc.and_(
                pc.and_(pc.greater_equal(f_("xmax"), BOX[0]), pc.less_equal(f_("xmin"), BOX[2])),
                pc.and_(pc.greater_equal(f_("ymax"), BOX[1]), pc.less_equal(f_("ymin"), BOX[3])),
            )
            for row in t.filter(inside).to_pylist():
                flags = row["road_flags"] or []
                bridges = [fl["between"] or [0.0, 1.0] for fl in flags if "is_bridge" in (fl["values"] or [])]
                out.append({"id": row["id"], "c": row["class"], "g": row["geometry"].hex(), "b": bridges, "n": (row["names"] or {}).get("primary")})
    print(key[-30:], len(out), file=sys.stderr, flush=True)
    return out


def fetch(release):
    prefix = f"release/{release}/theme=transportation/type=segment/"
    xml = urllib.request.urlopen(BASE + "?list-type=2&prefix=" + prefix).read().decode()
    keys = re.findall(r"<Key>(.*?)</Key>", xml)
    if not keys:
        sys.exit(f"No segment files for release {release}")
    fs = fsspec.filesystem("http", client_kwargs={"trust_env": True})
    with ThreadPoolExecutor(16) as ex:
        return [o for part in ex.map(lambda k: scan(fs, k), keys) for o in part]


def parts(rec):
    """Split a road into its bridge and non-bridge parts."""
    line = wkb.loads(bytes.fromhex(rec["g"]))
    if not isinstance(line, LineString) or line.length == 0:
        return []
    cuts = sorted((max(0.0, a), min(1.0, b)) for a, b in (x or [0.0, 1.0] for x in rec["b"]))
    out, at = [], 0.0
    for a, b in cuts:
        if a > at:
            out.append((substring(line, at, a, normalized=True), False))
        if b > a:
            out.append((substring(line, a, b, normalized=True), True))
        at = max(at, b)
    if at < 1.0:
        out.append((substring(line, at, 1.0, normalized=True), False))
    return [(g.simplify(0.0003), br) for g, br in out if isinstance(g, LineString) and g.length > 0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--release", default="2026-11-18.0")
    ap.add_argument("--cache", help="jsonl file to read from (if it exists) or write to")
    a = ap.parse_args()
    if a.cache and os.path.exists(a.cache):
        recs = [json.loads(l) for l in open(a.cache, encoding="utf8")]
    else:
        recs = fetch(a.release)
        if a.cache:
            with open(a.cache, "w", encoding="utf8") as f:
                for r in recs:
                    f.write(json.dumps(r, ensure_ascii=False) + "\n")
    recs.sort(key=lambda r: r["id"])
    feats = []
    for r in recs:
        for g, br in parts(r):
            coords = [[round(x, 5), round(y, 5)] for x, y in g.coords]
            props = {"class": r["c"], "bridge": br}
            if r["n"]:
                props["name"] = r["n"]
            feats.append({"type": "Feature", "properties": props, "geometry": {"type": "LineString", "coordinates": coords}})
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf8") as f:
        json.dump({"type": "FeatureCollection", "source": f"OpenStreetMap via Overture Maps {a.release}", "features": feats}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(recs)} roads, {len(feats)} parts, {sum(1 for x in feats if x['properties']['bridge'])} bridges -> {OUT}")


if __name__ == "__main__":
    main()

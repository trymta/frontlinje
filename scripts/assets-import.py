#!/usr/bin/env python3
"""npm run assets:import (chapter 72.5 in docs/spilldesign2.md).

For every resource in assets/incoming/<source>/<name>/:
  1. Stops if source.txt is missing, or if its licence (a LICENSE.txt file or a "Lisens:" line
     in source.txt) is not on the approved list in 72.2 (CC0, public domain, CC-BY).
  2. Writes the line for it in assets/LICENSES.md.
Then it builds what the game loads from public/assets/ (src/data/close-materials.json):
  - public/assets/terrain/{albedo,normal,roughness}.jpg: the terrain layers stacked as a strip,
    one square per layer, loaded as a texture array.
  - public/assets/buildings/<role>.jpg: wall and roof textures.
and lists every built file with the resource it came from, so the licence test can check that
no file ships without a line.

Usage: python3 scripts/assets-import.py
"""

import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INCOMING = os.path.join(ROOT, "assets", "incoming")
PUBLIC = os.path.join(ROOT, "public", "assets")
APPROVED = [("cc0", "CC0"), ("public domain", "Public domain"), ("offentlig eiendom", "Public domain"), ("cc-by ", "CC-BY"), ("cc-by-4", "CC-BY"), ("cc by ", "CC-BY")]
REFUSED = ["nc", "editorial", "sa"]


def licence(folder):
    src = os.path.join(folder, "source.txt")
    if not os.path.exists(src):
        sys.exit(f"Stopped: {folder} has no source.txt")
    text = open(src, encoding="utf8").read()
    lic_file = os.path.join(folder, "LICENSE.txt")
    lic = open(lic_file, encoding="utf8").read() if os.path.exists(lic_file) else ""
    m = re.search(r"^(?:Lisens|License|Licence):\s*(.+)$", text, re.M | re.I)
    line = (m.group(1) if m else lic.splitlines()[0] if lic else "").strip()
    low = " " + line.lower() + " "
    if any(re.search(rf"\b{r}\b", low.replace("cc-by-", "cc-by ").replace("cc0", "")) for r in REFUSED) and "cc0" not in low:
        sys.exit(f"Stopped: {folder} has a licence that is not approved: {line}")
    for key, name in APPROVED:
        if key in low:
            url = re.search(r"https?://\S+", text)
            return name, line, url.group(0) if url else ""
    sys.exit(f"Stopped: {folder} has no approved licence (72.2): {line or 'none'}")


def find(folder, kinds):
    for f in sorted(os.listdir(folder)):
        low = f.lower()
        if any(k in low for k in kinds) and low.endswith((".jpg", ".png")):
            return os.path.join(folder, f)
    return None


def load(path, size, mode="RGB"):
    im = Image.open(path).convert(mode)
    return im.resize((size, size), Image.LANCZOS)


def flatten(im):
    """Take out the photo's large-scale light and colour drift (a high-pass that keeps the mean), so
    one repeat has no bright corner or dark band that shows as a grid when it tiles. The blur
    runs on a 3 x 3 tiling so the texture still wraps seamlessly. Large-scale variation comes
    from the ground shader instead."""
    w, h = im.size
    big = Image.new("RGB", (w * 3, h * 3))
    for i in range(3):
        for j in range(3):
            big.paste(im, (i * w, j * h))
    blur = big.filter(ImageFilter.GaussianBlur(radius=w / 10)).crop((w, h, 2 * w, 2 * h))
    a = np.asarray(im, dtype=np.float32)
    b = np.asarray(blur, dtype=np.float32)
    out = a - b + a.reshape(-1, 3).mean(axis=0)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGB")


def main():
    cfg = json.load(open(os.path.join(ROOT, "src", "data", "close-materials.json"), encoding="utf8"))
    resources = {}
    for src in sorted(os.listdir(INCOMING)):
        for name in sorted(os.listdir(os.path.join(INCOMING, src))):
            folder = os.path.join(INCOMING, src, name)
            if os.path.isdir(folder):
                resources[f"{src}/{name}"] = licence(folder)

    built = []  # (file, [resource keys])
    os.makedirs(os.path.join(PUBLIC, "terrain"), exist_ok=True)
    os.makedirs(os.path.join(PUBLIC, "buildings"), exist_ok=True)
    layers = cfg["layers"]
    for kind, keys, size, mode in (("albedo", ["_diff_", "_col_"], cfg["size"]["albedo"], "RGB"), ("normal", ["_nor_gl_"], cfg["size"]["normal"], "RGB"), ("roughness", ["_rough_"], cfg["size"]["roughness"], "L")):
        strip = Image.new(mode, (size, size * len(layers)))
        for i, layer in enumerate(layers):
            if layer["source"] not in resources:
                sys.exit(f"Stopped: layer {layer['id']} uses {layer['source']}, which is not in assets/incoming")
            p = find(os.path.join(INCOMING, layer["source"]), keys)
            if not p:
                sys.exit(f"Stopped: {layer['source']} has no {kind} map")
            img = load(p, size, mode)
            strip.paste(flatten(img) if kind != "roughness" else img, (0, i * size))
        out = os.path.join(PUBLIC, "terrain", f"{kind}.jpg")
        strip.save(out, quality=88 if kind != "normal" else 92)
        built.append((out, sorted({l["source"] for l in layers})))
    for role, src in cfg["buildings"].items():
        p = find(os.path.join(INCOMING, src), ["_diff_", "_col_"])
        out = os.path.join(PUBLIC, "buildings", f"{role}.jpg")
        load(p, 512).save(out, quality=88)
        built.append((out, [src]))

    lines = [
        "# Licences for assets",
        "",
        "Every file the game ships from assets/ and public/ has a line here (chapter 72 in docs/spilldesign2.md).",
        "Written by `npm run assets:import` (scripts/assets-import.py); the slice data lines are kept by hand.",
        "A test (tests/unit/licenses.test.ts) fails the build if a file has no line.",
        "",
        "## Resources",
        "",
        "| Resource | Licence | Source |",
        "| --- | --- | --- |",
    ]
    for key, (name, line, url) in resources.items():
        lines.append(f"| assets/incoming/{key} | {name} ({line}) | {url} |")
    lines += ["", "## Built files", "", "| File | Made from |", "| --- | --- |"]
    for out, keys in built:
        lines.append(f"| {os.path.relpath(out, ROOT)} | {', '.join('assets/incoming/' + k for k in keys)} |")
    lines += [
        "",
        "## Map data",
        "",
        "| File | Licence | Source |",
        "| --- | --- | --- |",
        "| public/slices/robotyne.json | ODbL (OpenStreetMap contributors) | Buildings, land use, water and roads from OpenStreetMap via Overture Maps 2026-11-18.0, scripts/fetch-slice.py |",
        "| public/slices/robotyne-dem.png | Copernicus DEM licence (free use with attribution) | Copernicus DEM GLO-30, (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA, scripts/fetch-slice.py |",
        "",
    ]
    open(os.path.join(ROOT, "assets", "LICENSES.md"), "w", encoding="utf8").write("\n".join(lines))
    print(f"{len(resources)} resources checked, {len(built)} files built in public/assets")


if __name__ == "__main__":
    main()

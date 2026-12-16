"""Builds one vehicle from its JSON file (docs/kamp.md, section 19).

    python build_vehicle.py assets-src/vehicles/leopard2a7.json [--preview VIEWS] [--bake] [--export]

Run with Blender's Python (the bpy module or blender --background --python build_vehicle.py -- ...).
Steps: parts for 'hi' and 'lo' (lib/parts.py), procedural materials (lib/materials.py), baking
'hi' onto 'lo' (lib/bake.py), detail levels and export to glTF (lib/lod.py), and pictures from
several angles and of the reference views (lib/stage.py).
"""

import argparse
import json
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy  # noqa: E402
from mathutils import Matrix  # noqa: E402

from lib import materials as M  # noqa: E402
from lib import parts as P  # noqa: E402
from lib import shapes as S  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def clear():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def assemble(sp, detail, mats=None, traverse_deg=0.0, elevation_deg=0.0, collection=None):
    """Build the parts and give them their materials. Returns {group: [objects]} and the link pitch."""
    parts, pitch = P.build(sp, detail)
    mats = mats or M.build_all(sp.get('camo', 'nato_3tone'))
    t = sp['turret']
    piv = (0.0, t['ring_y'], 0.0)
    _, ty, tz = t['trunnion']
    rot = Matrix.Translation(piv) @ Matrix.Rotation(math.radians(-traverse_deg), 4, 'Z') @ Matrix.Translation((-piv[0], -piv[1], 0))
    elev = Matrix.Translation((0, ty, tz)) @ Matrix.Rotation(math.radians(elevation_deg), 4, 'X') @ Matrix.Translation((0, -ty, -tz))
    for group, obs in parts.items():
        for o in obs:
            o.data.materials.clear()
            o.data.materials.append(mats[o.get('mat', 'paint')])
            o['group'] = group
            if group == 'gun':
                o.data.transform(elev)
            if group in ('turret', 'gun') and (traverse_deg or elevation_deg):
                o.data.transform(rot)
            if collection is not None:
                for c in o.users_collection:
                    c.objects.unlink(o)
                collection.objects.link(o)
    return parts, pitch


def report(parts):
    total = 0
    for g, obs in parts.items():
        n = sum(S.tris(o) for o in obs)
        total += n
        print(f'  {g:10s} {len(obs):5d} objects {n:7d} tris')
    print(f'  total {total} tris')
    return total


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument('spec')
    ap.add_argument('--detail', default='lo')
    ap.add_argument('--preview', default='')
    ap.add_argument('--out', default='/tmp/tank')
    ap.add_argument('--samples', type=int, default=48)
    ap.add_argument('--traverse', type=float, default=0.0)
    ap.add_argument('--elevation', type=float, default=0.0)
    ap.add_argument('--res', default='1280x920')
    ap.add_argument('--bake', action='store_true')
    ap.add_argument('--export', default='')
    ap.add_argument('--tag', default='')
    ap.add_argument('--lod', default='0')
    ap.add_argument('--atlas', type=int, default=0)
    ap.add_argument('--glb', default='', help='render an exported file instead of building')
    a = ap.parse_args(argv)
    from lib import stage

    t0 = time.time()
    clear()
    sp = load(a.spec)
    os.makedirs(a.out, exist_ok=True)
    if a.glb:
        from lib import lod
        res = tuple(int(x) for x in a.res.split('x'))
        stage.setup(res=res, samples=a.samples, overcast=0.95)
        for level in [int(x) for x in str(a.lod).split(',')]:
            lod.show_glb(a.glb, level, a.traverse, a.elevation)
            for v in a.preview.split(','):
                cam = stage.camera(v, **stage.VIEWS[v])
                stage.render(cam, os.path.join(a.out, f'{a.tag}glb_lod{level}_{v}.png'))
        print(f'done in {time.time() - t0:.0f} s')
        return
    if a.bake or a.export:
        from lib import bake, lod
        result = bake.bake_vehicle(sp, a.out, atlas=a.atlas or None)
        if a.export:
            lod.export(sp, result, a.export)
        if a.preview:
            res = tuple(int(x) for x in a.res.split('x'))
            stage.setup(res=res, samples=a.samples, overcast=0.95)
            levels = [int(x) for x in str(a.lod).split(',')]
            for level in levels:
                lod.pose(result, sp, a.traverse, a.elevation, level)
                for v in a.preview.split(','):
                    cam = stage.camera(v, **stage.VIEWS[v])
                    stage.render(cam, os.path.join(a.out, f'{a.tag}baked_lod{level}_{v}.png'))
        print(f'done in {time.time() - t0:.0f} s')
        return
    parts, _ = assemble(sp, a.detail, traverse_deg=a.traverse, elevation_deg=a.elevation)
    report(parts)
    if a.preview:
        res = tuple(int(x) for x in a.res.split('x'))
        stage.setup(res=res, samples=a.samples, overcast=0.95)
        for v in a.preview.split(','):
            cam = stage.camera(v, **stage.VIEWS[v])
            stage.render(cam, os.path.join(a.out, f'{a.tag}{a.detail}_{v}.png'))
    print(f'done in {time.time() - t0:.0f} s')


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    main(argv)

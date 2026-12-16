"""Build the soldier lineup and optionally render it.

    python scripts/blender/soldier/build_soldiers.py --render out.png [--only s1,s2] [--samples 64]
    blender --python scripts/blender/soldier/build_soldiers.py            (builds in the open window)

Each soldier is a spec dict (assets-src/soldiers/lineup.json). Modules:
    human.py    body, morph targets, rig, poses, clothing shell helpers
    skin.py     skin, eye and hair materials
    head.py     eyes, brows, lashes, hair and stubble on the body
    poses.py    soldier poses in world axes
    uniform.py  jacket, trousers, boots, gloves, armbands, camouflage materials   (build(ctx))
    gear.py     helmets, plate carriers, pouches, balaclavas and scarves          (build(ctx))
    weapons.py  rifles, slings, shells, radios                                     (build(ctx))
    stage.py    sky, ground, lights and cameras for renders
"""

import importlib
import json
import math
import os
import sys
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy  # noqa: E402
import numpy as np  # noqa: E402

import human  # noqa: E402

LINEUP = os.path.join(human.DATA, 'lineup.json')
MODULES = ('skin', 'head', 'poses', 'uniform', 'gear', 'weapons', 'stage')


def _mod(name):
    try:
        m = importlib.import_module(name)
        importlib.reload(m)
        return m
    except ModuleNotFoundError:
        return None


def build_one(spec, coll, x=0.0):
    rng = np.random.default_rng(spec.get('seed', 1))
    body = spec.get('body', {})
    arm, body_ob, vb, _ = human.build(spec['id'], collection=coll, age=body.get('age', 0.3),
                                      muscle=body.get('muscle', 0.6), weight=body.get('weight', 0.5),
                                      height=body.get('height', 0.5), seed=spec.get('seed', 1),
                                      expression=body.get('expression'))
    ctx = {'arm': arm, 'body': body_ob, 'vb': vb, 'coll': coll, 'rng': rng, 'spec': spec, 'objects': [body_ob]}
    for name in ('head', 'uniform', 'gear', 'weapons'):
        m = _mod(name)
        if m is None:
            continue
        try:
            made = m.build(ctx) or []
            ctx['objects'] += list(made)
        except Exception:
            print(f'[soldier] {spec["id"]}: {name} failed')
            traceback.print_exc()
    poses = _mod('poses')
    if poses:
        try:
            poses.apply(ctx, spec.get('pose', 'stand'))
        except Exception:
            traceback.print_exc()
    human.ground(arm, [o for o in ctx['objects'] if o.type == 'MESH' and o.parent == arm and o.parent_type != 'BONE'] or [body_ob])
    arm.location.x = x
    arm.rotation_euler.z = math.radians(spec.get('turn', 0))
    return ctx


def build_all(only=None, spacing=1.15):
    specs = json.load(open(LINEUP))
    if only:
        specs = [s for s in specs if s['id'] in only]
    coll = bpy.data.collections.get('soldiers')
    if coll is None:
        coll = bpy.data.collections.new('soldiers')
        bpy.context.scene.collection.children.link(coll)
    for ob in list(coll.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for blocks in (bpy.data.meshes, bpy.data.materials, bpy.data.armatures, bpy.data.images, bpy.data.curves):
        for b in list(blocks):
            if b.users == 0:
                blocks.remove(b)
    out = []
    n = len(specs)
    for i, s in enumerate(specs):
        out.append(build_one(s, coll, x=(i - (n - 1) / 2) * spacing))
    return out


def main(argv):
    render = argv[argv.index('--render') + 1] if '--render' in argv else None
    only = argv[argv.index('--only') + 1].split(',') if '--only' in argv else None
    samples = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 64
    view = argv[argv.index('--view') + 1] if '--view' in argv else 'lineup'
    res = argv[argv.index('--res') + 1] if '--res' in argv else '1600x900'
    if render:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    ctxs = build_all(only)
    stage = _mod('stage')
    if stage:
        stage.setup(ctxs, view=view, samples=samples, res=tuple(int(v) for v in res.split('x')))
    if render:
        bpy.context.scene.render.filepath = render
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

"""Live view of the model builder in the Blender window.

    blender --python scripts/blender/live_view.py -- assets-src/vehicles/leopard2a7.json

Builds the vehicle in the open Blender window and builds it again every time the builder or the
JSON file changes on disk. With --pull it also fetches the branch from git every 30 seconds, so
the model updates while the builder is worked on elsewhere. Set the viewport to Material Preview
or Rendered to see the camouflage.
"""

import importlib
import os
import subprocess
import sys
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SPEC = os.path.join(ROOT, argv[0]) if argv and not argv[0].startswith('--') else os.path.join(ROOT, 'assets-src/vehicles/leopard2a7.json')
PULL = '--pull' in argv
DETAIL = 'lo' if '--lo' in argv else 'hi'
state = {'stamp': None, 'tick': 0}


def stamp():
    files = [SPEC]
    for d in (HERE, os.path.join(HERE, 'lib')):
        files += [os.path.join(d, f) for f in os.listdir(d) if f.endswith('.py')]
    return max(os.path.getmtime(f) for f in files)


def rebuild():
    import build_vehicle
    from lib import materials, parts, shapes, stage

    for mod in (shapes, materials, parts, stage, build_vehicle):
        importlib.reload(mod)
    coll = bpy.data.collections.get('vehicle')
    if coll is None:
        coll = bpy.data.collections.new('vehicle')
        bpy.context.scene.collection.children.link(coll)
    for ob in list(coll.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for m in list(bpy.data.meshes):
        if m.users == 0:
            bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    sp = build_vehicle.load(SPEC)
    parts_, _ = build_vehicle.assemble(sp, DETAIL, traverse_deg=-30.0, elevation_deg=3.0, collection=coll)
    n = sum(shapes.tris(o) for obs in parts_.values() for o in obs)
    print(f'[live_view] built {sp["id"]} ({DETAIL}), {n} triangles')


def tick():
    try:
        state['tick'] += 1
        if PULL and state['tick'] % 6 == 0:
            subprocess.run(['git', '-C', ROOT, 'pull', '--ff-only', '-q'], check=False)
        s = stamp()
        if s != state['stamp']:
            state['stamp'] = s
            rebuild()
    except Exception:
        traceback.print_exc()
    return 5.0


def setup_view():
    sc = bpy.context.scene
    if 'Cube' in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects['Cube'], do_unlink=True)
    if sc.world is None:
        sc.world = bpy.data.worlds.new('World')
    for area in bpy.context.screen.areas if bpy.context.screen else []:
        if area.type == 'VIEW_3D':
            for space in area.spaces:
                if space.type == 'VIEW_3D':
                    space.shading.type = 'MATERIAL'
                    space.clip_end = 2000


setup_view()
bpy.app.timers.register(tick, first_interval=0.5, persistent=True)

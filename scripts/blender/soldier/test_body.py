"""Quick check of the body, rig and pose: python scripts/blender/soldier/test_body.py out.png [pose]"""

import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import bpy  # noqa: E402

import human  # noqa: E402
import skin  # noqa: E402

out = sys.argv[1]
poses = sys.argv[2].split(',') if len(sys.argv) > 2 else ['', 'genuflect01', 'sit_on_ground01', 'standing02']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
for i, pose in enumerate(poses):
    arm, body, vb, _ = human.build(f's{i}', age=0.15 + 0.1 * i, seed=i + 1)
    body.data.materials.append(skin.skin(seed=i))
    arm.location.x = i * 1.0
    human.apply_pose(arm, pose or None)
    human.ground(arm, [body])
    print(pose, human.pose_names()[:40] if i == 0 else '')

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
cam.location = (len(poses) * 0.5 - 0.5, -5.5, 1.1)
cam.rotation_euler = (math.radians(88), 0, 0)
cam.data.lens = 40
sc.camera = cam
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
sc.collection.objects.link(sun)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.62, 0.65, 1)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1400, 800
sc.view_settings.view_transform = 'AgX'
sc.render.filepath = out
bpy.ops.render.render(write_still=True)

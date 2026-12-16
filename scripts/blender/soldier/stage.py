"""Overcast winter stage like the reference photos: grey sky, soft light, trampled snow and mud."""

import math

import bpy
from mathutils import Vector


def _world(strength=1.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.get('overcast') or bpy.data.worlds.new('overcast')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    grad = nt.nodes.new('ShaderNodeTexGradient')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    # sky brighter overhead, darker at the horizon, dark ground bounce below
    ramp.color_ramp.elements[0].position = 0.45
    ramp.color_ramp.elements[0].color = (0.16, 0.16, 0.16, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (0.95, 0.97, 1.0, 1)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    tc2 = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc2.outputs['Generated'], grad.inputs['Vector'])


def _ground():
    me = bpy.data.meshes.get('ground_mesh')
    if bpy.data.objects.get('ground'):
        return
    bpy.ops.mesh.primitive_plane_add(size=40)
    g = bpy.context.active_object
    g.name = 'ground'
    sub = g.modifiers.new('sub', 'SUBSURF'); sub.subdivision_type = 'SIMPLE'; sub.levels = sub.render_levels = 6
    tex = bpy.data.textures.new('ground_disp', 'CLOUDS'); tex.noise_scale = 0.35
    d = g.modifiers.new('disp', 'DISPLACE'); d.texture = tex; d.strength = 0.04
    m = bpy.data.materials.new('snow_mud'); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 12
    nz.inputs['Roughness'].default_value = 0.65
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.46; ramp.color_ramp.elements[0].color = (0.09, 0.08, 0.07, 1)
    ramp.color_ramp.elements[1].position = 0.56; ramp.color_ramp.elements[1].color = (0.78, 0.80, 0.83, 1)
    L.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], bs.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.35; rr.inputs['To Max'].default_value = 0.8
    L.new(nz.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], bs.inputs['Roughness'])
    bs.inputs['Subsurface Weight'].default_value = 0.1
    g.data.materials.append(m)


def setup(ctxs, view='lineup', samples=64, res=(1600, 900)):
    sc = bpy.context.scene
    _world(1.0)
    _ground()
    sun = bpy.data.objects.get('key')
    if sun is None:
        sun = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN'))
        sc.collection.objects.link(sun)
    sun.data.energy = 1.2
    sun.data.angle = math.radians(35)
    sun.rotation_euler = (math.radians(40), 0, math.radians(-35))
    cam = bpy.data.objects.get('cam')
    if cam is None:
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
        sc.collection.objects.link(cam)
    sc.camera = cam
    xs = [c['arm'].location.x for c in ctxs] or [0]
    cx = (min(xs) + max(xs)) / 2
    width = max(xs) - min(xs) + 1.4
    if view == 'lineup':
        cam.data.lens = 50
        dist = max(4.0, width * 1.05 * 50 / 36 * 9 / 16 * 1.9)
        cam.location = (cx, -dist, 1.05)
        cam.rotation_euler = (math.radians(87), 0, 0)
    elif view == 'closeup':
        cam.data.lens = 85
        cam.location = (cx + 0.35, -2.1, 1.45)
        aim(cam, Vector((cx, 0, 1.35)))
    elif view == 'three_quarter':
        cam.data.lens = 50
        cam.location = (cx + width * 0.55, -width * 1.1 - 2.5, 1.5)
        aim(cam, Vector((cx, 0, 0.85)))
    cam.data.dof.use_dof = False
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Base Contrast'
    sc.view_settings.exposure = 0.0


def aim(ob, target):
    d = target - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

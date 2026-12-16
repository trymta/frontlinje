"""Render stage for previews and the side-by-side check against reference photos: sky, sun,
ground and cameras (docs/kamp.md, section 19, step 13)."""

import math
import os

import bpy
from mathutils import Vector


def setup(res=(1280, 920), samples=64, sky=True, ground=True, sun_elev=float(os.environ.get('STAGE_SUN_ELEV', '45')), sun_rot=float(os.environ.get('STAGE_SUN_ROT', '-60')), overcast=0.0):
    sc = bpy.context.scene
    overcast = float(os.environ.get('STAGE_OVERCAST', overcast))
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    sc.view_settings.view_transform = os.environ.get('STAGE_VIEW', 'Khronos PBR Neutral')
    sc.view_settings.exposure = float(os.environ.get('STAGE_EXPOSURE', '-0.7'))
    looks = [i.identifier for i in sc.view_settings.bl_rna.properties['look'].enum_items]
    want = os.environ.get('STAGE_LOOK', 'None')
    sc.view_settings.look = want if want in looks else ('AgX - Base Contrast' if 'AgX - Base Contrast' in looks else 'None')
    w = bpy.data.worlds.new('sky')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    if sky:
        sk = nt.nodes.new('ShaderNodeTexSky')
        try:
            sk.sky_type = 'NISHITA'
        except TypeError:
            pass
        try:
            sk.sun_elevation = math.radians(sun_elev)
            sk.sun_rotation = math.radians(sun_rot)
            sk.altitude = 200
            sk.air_density = 1.0
            sk.dust_density = 2.0 + overcast * 6
        except AttributeError:
            pass
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.inputs['Factor'].default_value = overcast
        mix.inputs['B'].default_value = (0.62, 0.64, 0.66, 1)
        nt.links.new(sk.outputs['Color'], mix.inputs['A'])
        nt.links.new(mix.outputs['Result'], bg.inputs['Color'])
        bg.inputs['Strength'].default_value = 0.35 if overcast < 0.5 else 1.0
    else:
        bg.inputs['Color'].default_value = (0.5, 0.52, 0.55, 1)
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 3.2 * (1 - overcast * 0.75)
    sun.angle = math.radians(2 + overcast * 40)
    so = bpy.data.objects.new('sun', sun)
    sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(90 - sun_elev), 0, math.radians(sun_rot))
    if ground:
        make_ground()
    return sc


def make_ground():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    g = bpy.context.active_object
    g.name = 'ground'
    m = bpy.data.materials.new('ground')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n1 = nt.nodes.new('ShaderNodeTexNoise')
    n1.inputs['Scale'].default_value = 0.6
    n1.inputs['Detail'].default_value = 8
    n2 = nt.nodes.new('ShaderNodeTexNoise')
    n2.inputs['Scale'].default_value = 25
    n2.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['Object'], n1.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.2, 0.16, 0.11, 1)
    ramp.color_ramp.elements[1].color = (0.42, 0.35, 0.25, 1)
    nt.links.new(n1.outputs['Fac'], ramp.inputs['Fac'])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.4
    nt.links.new(ramp.outputs['Color'], mix.inputs['A'])
    nt.links.new(n2.outputs['Color'], mix.inputs['B'])
    nt.links.new(mix.outputs['Result'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.95
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.4
    nt.links.new(n2.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    g.data.materials.append(m)
    return g


def camera(name, loc, target, lens=50.0):
    cam = bpy.data.cameras.new(name)
    cam.lens = lens
    cam.sensor_width = 36
    ob = bpy.data.objects.new(name, cam)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob


def render(cam, path):
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


# Views for the four-angle check, the 45-degree game view and the reference photo match.
VIEWS = {
    'ref2': dict(loc=(-4.0, 10.6, 2.2), target=(0.7, 0.1, 1.4), lens=35),
    'closeup': dict(loc=(-3.4, 6.6, 2.5), target=(0.0, 2.2, 1.5), lens=35),
    'closeup_side': dict(loc=(-5.5, -0.5, 1.3), target=(-1.6, -1.2, 0.9), lens=35),
    'front_left': dict(loc=(-9.5, 10.5, 3.2), target=(0, 0.3, 1.2), lens=40),
    'rear_right': dict(loc=(9.5, -10.5, 3.2), target=(0, -0.3, 1.2), lens=40),
    'side_left': dict(loc=(-16, 1.2, 1.6), target=(0, 1.2, 1.3), lens=50),
    'front': dict(loc=(0, 16, 1.8), target=(0, 0, 1.3), lens=50),
    'top45': dict(loc=(-12, 12, 17), target=(0, 0.5, 1.0), lens=50),
    'game': dict(loc=(-30, 30, 40), target=(0, 0.5, 1.0), lens=50),
}

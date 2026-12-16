"""Skin, eye and hair-card materials for the soldier heads and hands."""

import os

import bpy

from human import TEX


def _img(name, non_color=False):
    path = os.path.join(TEX, name)
    im = bpy.data.images.get(name) or bpy.data.images.load(path, check_existing=True)
    if non_color:
        im.colorspace_settings.name = 'Non-Color'
    return im


def _bsdf(nt):
    return next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def skin(name='skin', texture='young_lightskinned_male_diffuse.png', tone=(1.0, 0.93, 0.88), redness=0.25,
         dirt=0.35, stubble=0.5, seed=0.0):
    """Layered skin: MakeHuman albedo, procedural pores, blotches, redness, grime and stubble."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    bs = _bsdf(nt)
    tc = N.new('ShaderNodeTexCoord')
    mapping = N.new('ShaderNodeMapping')
    mapping.inputs['Location'].default_value = (seed * 13.1, seed * 7.7, seed * 3.3)
    L.new(tc.outputs['Object'], mapping.inputs['Vector'])
    tex = N.new('ShaderNodeTexImage')
    tex.image = _img(texture)
    tex.interpolation = 'Cubic'
    L.new(tc.outputs['UV'], tex.inputs['Vector'])
    # tint
    tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'
    tint.inputs['Factor'].default_value = 1.0
    tint.inputs['B'].default_value = (*tone, 1)
    L.new(tex.outputs['Color'], tint.inputs['A'])
    # blotchy redness (cold weather, wind)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 18.0; nz.inputs['Detail'].default_value = 6
    L.new(mapping.outputs['Vector'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.45; ramp.color_ramp.elements[1].position = 0.75
    L.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    red = N.new('ShaderNodeMix'); red.data_type = 'RGBA'; red.blend_type = 'MULTIPLY'
    red.inputs['B'].default_value = (1.0, 0.72, 0.66, 1)
    mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = redness
    L.new(ramp.outputs['Color'], mr.inputs[0])
    L.new(mr.outputs[0], red.inputs['Factor'])
    L.new(tint.outputs['Result'], red.inputs['A'])
    # grime
    gz = N.new('ShaderNodeTexNoise'); gz.inputs['Scale'].default_value = 7.0; gz.inputs['Detail'].default_value = 10
    gz.inputs['Roughness'].default_value = 0.7
    L.new(mapping.outputs['Vector'], gz.inputs['Vector'])
    gr = N.new('ShaderNodeValToRGB')
    gr.color_ramp.elements[0].position = 0.5; gr.color_ramp.elements[1].position = 0.8
    L.new(gz.outputs['Fac'], gr.inputs['Fac'])
    gm = N.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'; gm.inputs[1].default_value = dirt
    L.new(gr.outputs['Color'], gm.inputs[0])
    dirtmix = N.new('ShaderNodeMix'); dirtmix.data_type = 'RGBA'; dirtmix.blend_type = 'MULTIPLY'
    dirtmix.inputs['B'].default_value = (0.42, 0.36, 0.30, 1)
    L.new(gm.outputs[0], dirtmix.inputs['Factor'])
    L.new(red.outputs['Result'], dirtmix.inputs['A'])
    # stubble: fine dark speckle on the lower face (UV region of the jaw in MakeHuman's layout)
    sv = N.new('ShaderNodeTexVoronoi'); sv.inputs['Scale'].default_value = 2400.0
    sv.feature = 'F1'
    L.new(tc.outputs['UV'], sv.inputs['Vector'])
    st = N.new('ShaderNodeMath'); st.operation = 'LESS_THAN'; st.inputs[1].default_value = 0.22
    L.new(sv.outputs['Distance'], st.inputs[0])
    # mask: lower face, from the albedo's own beard-shadow region is not available, so use object Z band
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Generated'], sep.inputs['Vector'])
    band = N.new('ShaderNodeMapRange')
    band.inputs['From Min'].default_value = 0.0; band.inputs['From Max'].default_value = 1.0
    L.new(sep.outputs['Z'], band.inputs['Value'])
    smask = N.new('ShaderNodeAttribute'); smask.attribute_name = 'stubble'; smask.attribute_type = 'GEOMETRY'
    sm = N.new('ShaderNodeMath'); sm.operation = 'MULTIPLY'
    L.new(st.outputs[0], sm.inputs[0]); L.new(smask.outputs['Fac'], sm.inputs[1])
    sm2 = N.new('ShaderNodeMath'); sm2.operation = 'MULTIPLY'; sm2.inputs[1].default_value = stubble * 0.8
    L.new(sm.outputs[0], sm2.inputs[0])
    stub = N.new('ShaderNodeMix'); stub.data_type = 'RGBA'
    stub.inputs['B'].default_value = (0.05, 0.035, 0.025, 1)
    L.new(sm2.outputs[0], stub.inputs['Factor'])
    L.new(dirtmix.outputs['Result'], stub.inputs['A'])
    # stubble shadow (soft blue-grey cast under the dots)
    sh = N.new('ShaderNodeMix'); sh.data_type = 'RGBA'; sh.blend_type = 'MULTIPLY'
    sh.inputs['B'].default_value = (0.78, 0.76, 0.74, 1)
    shm = N.new('ShaderNodeMath'); shm.operation = 'MULTIPLY'; shm.inputs[1].default_value = stubble
    L.new(smask.outputs['Fac'], shm.inputs[0]); L.new(shm.outputs[0], sh.inputs['Factor'])
    L.new(stub.outputs['Result'], sh.inputs['A'])
    L.new(sh.outputs['Result'], bs.inputs['Base Color'])
    # subsurface
    bs.inputs['Subsurface Weight'].default_value = 0.12
    bs.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.18)
    bs.inputs['Subsurface Scale'].default_value = 0.012
    # roughness: oily T-zone, dry elsewhere, grime is matte
    rr = N.new('ShaderNodeMapRange')
    rr.inputs['To Min'].default_value = 0.38; rr.inputs['To Max'].default_value = 0.62
    L.new(nz.outputs['Fac'], rr.inputs['Value'])
    L.new(rr.outputs['Result'], bs.inputs['Roughness'])
    bs.inputs['Specular IOR Level'].default_value = 0.45
    # pores and fine wrinkles
    pv = N.new('ShaderNodeTexVoronoi'); pv.inputs['Scale'].default_value = 900.0
    L.new(mapping.outputs['Vector'], pv.inputs['Vector'])
    pn = N.new('ShaderNodeTexNoise'); pn.inputs['Scale'].default_value = 260.0; pn.inputs['Detail'].default_value = 4
    L.new(mapping.outputs['Vector'], pn.inputs['Vector'])
    add = N.new('ShaderNodeMath'); add.operation = 'ADD'
    L.new(pv.outputs['Distance'], add.inputs[0]); L.new(pn.outputs['Fac'], add.inputs[1])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.18; bump.inputs['Distance'].default_value = 0.0004
    L.new(add.outputs[0], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def eye(name='eye', texture='brown_eye.png'):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = _bsdf(nt)
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = _img(texture)
    nt.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.03
    bs.inputs['Coat Weight'].default_value = 1.0
    bs.inputs['Coat Roughness'].default_value = 0.0
    return m


def card(name, texture, color=None, rough=0.55):
    """Alpha-tested hair card (brows, lashes, short hair, beard)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    bs = _bsdf(nt)
    tex = N.new('ShaderNodeTexImage'); tex.image = _img(texture)
    if color:
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs['B'].default_value = (*color, 1)
        L.new(tex.outputs['Color'], mix.inputs['A'])
        L.new(mix.outputs['Result'], bs.inputs['Base Color'])
    else:
        L.new(tex.outputs['Color'], bs.inputs['Base Color'])
    L.new(tex.outputs['Alpha'], bs.inputs['Alpha'])
    bs.inputs['Roughness'].default_value = rough
    try:
        m.surface_render_method = 'DITHERED'
    except AttributeError:
        pass
    return m

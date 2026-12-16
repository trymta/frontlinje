"""Procedural materials for the model builder (docs/kamp.md, section 19, step 8): paint with a
camouflage pattern, edge wear, dust and mud towards the ground, dirt in the crevices (from
ambient occlusion), rubber, worn steel, glass and lamps.

Every material ends in a Principled BSDF plus an emission that carries the metallic value; the
baker turns that emission on to bake the metallic channel (bake.py). The pattern runs in object
space, and every part is built in the vehicle's own coordinates, so the camouflage crosses from
one part to the next without seams.
"""

import bpy

CAMO = {
    # NATO three-colour as on German tanks: bronze green, tar black, leather brown (RAL 6031, 9021, 8027).
    'nato_3tone': {'base': '#56623f', 'dark': '#2c2e2b', 'third': '#4e4536', 'dark_share': 0.42, 'third_share': 0.1, 'scale': 0.3},
}

MUD = '#5e4f3d'
MUD_WET = '#3a3026'
DUST = '#8c7f68'


def srgb(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


class G:
    """Small helper for building node trees."""

    def __init__(self, mat):
        self.nt = mat.node_tree
        self.n = self.nt.nodes
        self.l = self.nt.links

    def node(self, kind, **inputs):
        nd = self.n.new(kind)
        for k, v in inputs.items():
            if k.startswith('_'):
                setattr(nd, k[1:], v)
            else:
                nd.inputs[k].default_value = v
        return nd

    def link(self, a, b):
        self.l.new(a, b)

    def math(self, op, a, b=None, clamp=False):
        nd = self.n.new('ShaderNodeMath')
        nd.operation = op
        nd.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                nd.inputs[i].default_value = v
            else:
                self.l.new(v, nd.inputs[i])
        return nd.outputs[0]

    def mix(self, fac, a, b, blend='MIX'):
        nd = self.n.new('ShaderNodeMix')
        nd.data_type = 'RGBA'
        nd.blend_type = blend
        for sock, v in (('Factor', fac), ('A', a), ('B', b)):
            if isinstance(v, (int, float)):
                nd.inputs[sock].default_value = v
            elif isinstance(v, tuple):
                nd.inputs[sock].default_value = v
            else:
                self.l.new(v, nd.inputs[sock])
        return nd.outputs['Result']

    def node_out_z(self, geo):
        sep = self.node('ShaderNodeSeparateXYZ')
        self.link(geo.outputs['Normal'], sep.inputs['Vector'])
        return sep.outputs['Z']

    def noise(self, vec, scale, detail=4.0, rough=0.55, dist=0.0, w=None):
        nd = self.n.new('ShaderNodeTexNoise')
        if w is not None:
            nd.noise_dimensions = '4D'
            nd.inputs['W'].default_value = w
        nd.inputs['Scale'].default_value = scale
        nd.inputs['Detail'].default_value = detail
        nd.inputs['Roughness'].default_value = rough
        nd.inputs['Distortion'].default_value = dist
        self.l.new(vec, nd.inputs['Vector'])
        return nd

    def ramp(self, fac, stops, interp='LINEAR'):
        nd = self.n.new('ShaderNodeValToRGB')
        cr = nd.color_ramp
        cr.interpolation = interp
        while len(cr.elements) > len(stops):
            cr.elements.remove(cr.elements[-1])
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for el, (pos, col) in zip(cr.elements, stops):
            el.position = pos
            el.color = col if isinstance(col, tuple) and len(col) == 4 else (col, col, col, 1) if isinstance(col, (int, float)) else srgb(col)
        self.link(fac, nd.inputs['Fac'])
        return nd


def _new(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    for nd in list(m.node_tree.nodes):
        m.node_tree.nodes.remove(nd)
    return m


def _finish(g, base, rough, metal, normal=None):
    """Principled BSDF and the metallic emission (strength 0 until the baker turns it on)."""
    p = g.node('ShaderNodeBsdfPrincipled')
    g.link(base, p.inputs['Base Color'])
    if isinstance(rough, (int, float)):
        p.inputs['Roughness'].default_value = rough
    else:
        g.link(rough, p.inputs['Roughness'])
    if isinstance(metal, (int, float)):
        p.inputs['Metallic'].default_value = metal
    else:
        g.link(metal, p.inputs['Metallic'])
    if normal is not None:
        g.link(normal, p.inputs['Normal'])
    em = g.node('ShaderNodeEmission')
    em.name = 'METAL_BAKE'
    em.inputs['Strength'].default_value = 0.0
    if isinstance(metal, (int, float)):
        em.inputs['Color'].default_value = (metal, metal, metal, 1)
    else:
        g.link(metal, em.inputs['Color'])
    add = g.node('ShaderNodeAddShader')
    g.link(p.outputs[0], add.inputs[0])
    g.link(em.outputs[0], add.inputs[1])
    out = g.node('ShaderNodeOutputMaterial')
    g.link(add.outputs[0], out.inputs['Surface'])
    return p


def _grime(g, coord, geo, base, mud_height=1.3, mud_amount=1.0, dust_amount=1.0, ao_amount=0.55):
    """Dust on upward faces, mud rising from the ground, dirt in crevices. Returns colour and a
    roughness offset (mud and dust are matte)."""
    sep = g.node('ShaderNodeSeparateXYZ')
    g.link(geo.outputs['Position'], sep.inputs['Vector'])
    z = sep.outputs['Z']
    nsep = g.node('ShaderNodeSeparateXYZ')
    g.link(geo.outputs['Normal'], nsep.inputs['Vector'])
    up = g.math('MAXIMUM', nsep.outputs['Z'], 0.0)
    # Mud: dense at the bottom, fading out with height and broken up by noise (splashes).
    n_mud = g.noise(coord, 3.2, 8.0, 0.62, 0.4)
    n_spl = g.noise(coord, 14.0, 4.0, 0.7)
    hfac = g.math('SUBTRACT', 1.0, g.math('DIVIDE', z, mud_height), clamp=True)
    hfac = g.math('POWER', hfac, 0.8)
    mudmask = g.math('SUBTRACT', g.math('ADD', g.math('MULTIPLY', hfac, 1.25), g.math('MULTIPLY', n_mud.outputs['Fac'], 0.6)), 0.78, clamp=True)
    mudmask = g.math('MULTIPLY', g.math('MULTIPLY', mudmask, 2.6), mud_amount, clamp=True)
    spl = g.math('MULTIPLY', g.math('SUBTRACT', n_spl.outputs['Fac'], 0.58, clamp=True), g.math('MULTIPLY', hfac, 5.0), clamp=True)
    mudmask = g.math('MAXIMUM', mudmask, g.math('MULTIPLY', spl, mud_amount))
    mudcol = g.mix(g.noise(coord, 6.0, 3.0).outputs['Fac'], srgb(MUD), srgb(MUD_WET))
    # Dust on faces looking up.
    n_dust = g.noise(coord, 1.7, 5.0, 0.6)
    dustmask = g.math('MULTIPLY', g.math('MULTIPLY', up, g.math('SUBTRACT', n_dust.outputs['Fac'], 0.3, clamp=True)), 0.9 * dust_amount, clamp=True)
    # Crevice dirt from ambient occlusion (Cycles only, so it ends up in the bake).
    ao = g.node('ShaderNodeAmbientOcclusion', Distance=0.25)
    ao.samples = 12
    ao_dark = g.math('SUBTRACT', 1.0, ao.outputs['AO'])
    # A dusty film on the lower body, thrown up by the tracks.
    low = g.math('SUBTRACT', 1.0, g.math('DIVIDE', z, 1.7), clamp=True)
    lowdust = g.math('MULTIPLY', g.math('MULTIPLY', low, g.math('ADD', 0.4, n_dust.outputs['Fac'])), 0.32 * dust_amount, clamp=True)
    col = g.mix(lowdust, base, srgb(DUST))
    col = g.mix(dustmask, col, srgb(DUST))
    col = g.mix(g.math('MULTIPLY', ao_dark, ao_amount, clamp=True), col, srgb('#2a241c'))
    col = g.mix(mudmask, col, mudcol)
    rough_add = g.math('ADD', g.math('MULTIPLY', mudmask, 0.3), g.math('MULTIPLY', dustmask, 0.15))
    return col, rough_add, mudmask


def paint(name, camo='nato_3tone', gun=False, mud_height=0.8, mud_amount=0.55, dust=0.8):
    cfg = CAMO[camo]
    m = _new(name)
    g = G(m)
    tc = g.node('ShaderNodeTexCoord')
    geo = g.node('ShaderNodeNewGeometry')
    coord = tc.outputs['Object']
    # Large blotches with soft-cornered hard edges: warped noise, cut at two levels.
    warp = g.noise(coord, 0.9, 2.0, 0.5)
    wv = g.node('ShaderNodeVectorMath', _operation='MULTIPLY_ADD')
    g.link(warp.outputs['Color'], wv.inputs[0])
    wv.inputs[1].default_value = (0.9, 0.9, 0.9)
    g.link(coord, wv.inputs[2])
    a = g.noise(wv.outputs[0], cfg['scale'], 1.5, 0.45, w=1.3)
    b = g.noise(wv.outputs[0], cfg['scale'] * 1.1, 1.5, 0.45, w=7.9)
    col = srgb(cfg['base'])
    dark = g.math('GREATER_THAN', a.outputs['Fac'], 1.0 - cfg['dark_share'] * 0.55 - 0.27)
    third = g.math('GREATER_THAN', b.outputs['Fac'], 1.0 - cfg['third_share'] * 0.55 - 0.3)
    base = g.mix(third, col, srgb(cfg['third']))
    base = g.mix(dark, base, srgb(cfg['dark']))
    # Faded and uneven paint: low-frequency brightness variation and fine speckle.
    fade = g.noise(coord, 2.2, 6.0, 0.6)
    base = g.mix(g.math('MULTIPLY', fade.outputs['Fac'], 0.16), base, srgb('#7a7c6c'), 'MIX')
    speck = g.noise(coord, 90.0, 2.0, 0.5)
    base = g.mix(g.math('MULTIPLY', speck.outputs['Fac'], 0.25), base, srgb('#1a1a16'), 'MULTIPLY')
    # Worn edges: where the rounded normal bends away from the flat one, the paint is rubbed off.
    bev = g.node('ShaderNodeBevel', Radius=0.012)
    bev.samples = 8
    dot = g.node('ShaderNodeVectorMath', _operation='DOT_PRODUCT')
    g.link(bev.outputs['Normal'], dot.inputs[0])
    g.link(geo.outputs['Normal'], dot.inputs[1])
    edge = g.math('SUBTRACT', 1.0, dot.outputs['Value'])
    edge = g.math('MULTIPLY', edge, 30.0, clamp=True)
    wn = g.noise(coord, 18.0, 6.0, 0.7)
    wear = g.math('MULTIPLY', edge, g.math('MULTIPLY', g.math('SUBTRACT', wn.outputs['Fac'], 0.35, clamp=True), 3.0, clamp=True), clamp=True)
    base = g.mix(g.math('MULTIPLY', wear, 0.75), base, srgb('#7d7c6a'))
    # Rain and dirt streaks running down the vertical faces.
    sv = g.node('ShaderNodeVectorMath', _operation='MULTIPLY')
    g.link(coord, sv.inputs[0])
    sv.inputs[1].default_value = (9.0, 9.0, 0.35)
    streak = g.noise(sv.outputs[0], 1.0, 3.0, 0.6)
    vert = g.math('SUBTRACT', 1.0, g.math('ABSOLUTE', g.node_out_z(geo)))
    smask = g.math('MULTIPLY', g.math('MULTIPLY', g.math('SUBTRACT', streak.outputs['Fac'], 0.52, clamp=True), 4.0, clamp=True), vert)
    base = g.mix(g.math('MULTIPLY', smask, 0.35), base, srgb('#2a2820'))
    base = g.mix(g.math('MULTIPLY', g.math('SUBTRACT', wear, 0.7, clamp=True), 2.0), base, srgb('#3d3c38'))
    col, rough_add, mud = _grime(g, coord, geo, base, mud_height=(1.0 if gun else mud_height), mud_amount=(0.0 if gun else mud_amount), dust_amount=(0.1 if gun else dust * 0.45))
    rough = g.math('ADD', 0.6, g.math('ADD', rough_add, g.math('MULTIPLY', fade.outputs['Fac'], 0.1)))
    rough = g.math('SUBTRACT', rough, g.math('MULTIPLY', wear, 0.25))
    metal = g.math('MULTIPLY', g.math('SUBTRACT', wear, 0.7, clamp=True), 1.5, clamp=True)
    # Tiny surface irregularity (cast and rolled armour is never perfectly flat).
    bump = g.node('ShaderNodeBump', Strength=0.06, Distance=0.01)
    g.link(g.noise(coord, 40.0, 4.0, 0.6).outputs['Fac'], bump.inputs['Height'])
    _finish(g, col, rough, metal, bump.outputs['Normal'])
    return m


def simple(name, color, rough, metal=0.0, grime=True, mud=1.0, noise_scale=30.0, noise_amt=0.15):
    m = _new(name)
    g = G(m)
    tc = g.node('ShaderNodeTexCoord')
    geo = g.node('ShaderNodeNewGeometry')
    coord = tc.outputs['Object']
    n = g.noise(coord, noise_scale, 4.0, 0.6)
    base = g.mix(g.math('MULTIPLY', n.outputs['Fac'], noise_amt), srgb(color), srgb('#000000'))
    r = rough
    if grime:
        base, rough_add, _ = _grime(g, coord, geo, base, mud_amount=mud)
        r = g.math('ADD', rough, rough_add)
    _finish(g, base, r, metal)
    return m


def steel(name, color='#3a3835', mud=1.0):
    """Worn steel for track links and sprocket teeth: bare and shiny where it rubs, dark elsewhere."""
    m = _new(name)
    g = G(m)
    tc = g.node('ShaderNodeTexCoord')
    geo = g.node('ShaderNodeNewGeometry')
    coord = tc.outputs['Object']
    bev = g.node('ShaderNodeBevel', Radius=0.01)
    bev.samples = 8
    dot = g.node('ShaderNodeVectorMath', _operation='DOT_PRODUCT')
    g.link(bev.outputs['Normal'], dot.inputs[0])
    g.link(geo.outputs['Normal'], dot.inputs[1])
    edge = g.math('MULTIPLY', g.math('SUBTRACT', 1.0, dot.outputs['Value']), 25.0, clamp=True)
    rust = g.noise(coord, 12.0, 6.0, 0.65)
    base = g.mix(g.math('MULTIPLY', g.math('SUBTRACT', rust.outputs['Fac'], 0.45, clamp=True), 2.0), srgb(color), srgb('#4a3424'))
    base = g.mix(edge, base, srgb('#8a8882'))
    base, rough_add, _ = _grime(g, coord, geo, base, mud_amount=mud, ao_amount=0.7)
    rough = g.math('ADD', g.math('SUBTRACT', 0.62, g.math('MULTIPLY', edge, 0.3)), rough_add)
    metal = g.math('ADD', 0.35, g.math('MULTIPLY', edge, 0.6), clamp=True)
    _finish(g, base, rough, metal)
    return m


def glass(name, color='#0a1418'):
    m = _new(name)
    g = G(m)
    c = g.node('ShaderNodeRGB')
    c.outputs[0].default_value = srgb(color)
    _finish(g, c.outputs[0], 0.06, 0.0)
    return m


def build_all(camo='nato_3tone'):
    """All materials, by the tag the parts carry."""
    return {
        'paint': paint('paint', camo),
        'paint_gun': paint('paint_gun', camo, gun=True),
        'wheel': paint('wheel', camo, mud_height=1.05, mud_amount=1.6, dust=1.6),
        'tarp': simple('tarp', '#4e5236', 0.95, noise_scale=8.0, noise_amt=0.3),
        'aps': simple('aps', '#3e4434', 0.7, grime=True, mud=0.0),
        'rubber': simple('rubber', '#1c1c1a', 0.88, noise_scale=40.0),
        'black': simple('black', '#141414', 0.6, grime=False),
        'steel': steel('steel'),
        'steel_dark': steel('steel_dark', '#262624', mud=0.6),
        'glass': glass('glass'),
        'lamp': glass('lamp', '#8a9090'),
        'lamp_amber': glass('lamp_amber', '#a05a10'),
        'lamp_red': glass('lamp_red', '#5a0a08'),
        'track': steel('track'),
    }

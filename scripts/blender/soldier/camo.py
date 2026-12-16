"""Camouflage pattern textures and fabric materials for the soldier uniforms.

Patterns are made with numpy (periodic FFT noise, so every texture tiles) and packed into the
.blend as images. The materials expect UV coordinates in metres (1 UV unit = 1 m of fabric);
uniform.metric_uvs(ob) gives any mesh such UVs.

    fabric_material(kind, name, rng, ...)   kind: mm14 | multicam | coyote | olive | tan | black | ...
    fleece_material(name, rng, color)
"""

import math

import bpy
import numpy as np

# sRGB 0-255 colours, measured by eye from the reference photos (overcast light).
MM14 = {
    'base': (172, 164, 131),
    'green': (121, 122, 86),
    'brown': (110, 93, 70),
    'dark': (64, 66, 50),
}
MULTICAM = {
    'base': (160, 145, 112),
    'base2': (138, 132, 98),
    'tan': (148, 124, 90),
    'green': (104, 103, 74),
    'brown': (104, 84, 61),
    'dark': (70, 57, 42),
    'cream': (196, 186, 156),
}
SOLIDS = {
    'coyote': (140, 116, 84),
    'tan': (166, 146, 112),
    'olive': (88, 90, 64),
    'ranger_green': (72, 76, 56),
    'khaki': (150, 140, 108),
    'black': (32, 32, 33),
    'grey': (96, 98, 96),
}
# pattern tile size in metres for each image
TILE = {'mm14': 0.80, 'multicam': 0.90}


def srgb(c):
    c = np.asarray(c, dtype=np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def _rgba(c, a=1.0):
    return (*srgb(c).tolist(), a)


# ---------------------------------------------------------------- periodic noise

def fnoise(rng, n, sx, sy=None):
    """Periodic gaussian-filtered noise on an n x n grid, zero mean, unit variance.

    sx, sy: gaussian sigma in cells along x (columns) and y (rows)."""
    sy = sx if sy is None else sy
    w = rng.standard_normal((n, n))
    f = np.fft.fft2(w)
    k = np.fft.fftfreq(n)
    ky, kx = np.meshgrid(k, k, indexing='ij')
    g = np.exp(-2 * (math.pi ** 2) * ((kx * sx) ** 2 + (ky * sy) ** 2))
    r = np.real(np.fft.ifft2(f * g))
    r -= r.mean()
    return r / (r.std() + 1e-12)


def _cover(field, frac):
    """Boolean mask of the top `frac` of a field."""
    return field > np.quantile(field, 1.0 - frac)


def _soft(field, frac, width):
    """Soft mask of the top `frac` of a field with an edge `width` (in field std units)."""
    t = np.quantile(field, 1.0 - frac)
    x = np.clip((field - t) / width + 0.5, 0, 1)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- patterns

def mm14_cells(rng, n=176):
    """MM14 4-colour digital pattern as an (n, n) index grid: 0 base, 1 green, 2 brown, 3 dark.

    Large clustered blobs made of square pixels: green and brown blobs interlock, dark olive
    sits along and inside them, the light khaki base shows through in between."""
    jit = lambda: rng.standard_normal((n, n))  # noqa: E731  pixel-level jitter for stepped edges
    big_g = fnoise(rng, n, 7.5, 5.5)
    big_b = fnoise(rng, n, 7.0, 5.0)
    mid = fnoise(rng, n, 2.4, 1.8)
    g = big_g + 0.45 * fnoise(rng, n, 2.6, 2.0) + 0.16 * jit()
    b = big_b - 0.35 * big_g + 0.45 * fnoise(rng, n, 2.6, 2.0) + 0.16 * jit()
    out = np.zeros((n, n), np.uint8)
    gm = _cover(g, 0.30)
    bm = _cover(b, 0.27)
    out[gm] = 1
    out[bm] = 2
    # dark olive: smaller clusters, mostly where green and brown meet or inside them
    blob = np.maximum(big_g, big_b)
    d = 0.9 * blob + 0.9 * mid + 0.22 * jit()
    dm = _cover(d, 0.13)
    out[dm] = 3
    # isolated speckle pixels of each colour, typical of the digital print
    sp = rng.random((n, n))
    out[(sp < 0.012) & (out == 0)] = 1
    out[(sp > 0.992) & (out == 0)] = 2
    # clean single-pixel holes inside blobs
    return out


def mm14_image(rng):
    cells = mm14_cells(rng)
    pal = np.array([srgb(MM14[k]) for k in ('base', 'green', 'brown', 'dark')])
    rgb = pal[cells]
    # slight per-pixel print density variation
    rgb *= 1.0 + 0.025 * rng.standard_normal(cells.shape)[..., None]
    return rgb, 'Closest'


def multicam_image(rng, n=1024):
    """Multicam-like: soft gradient background, brush-edged green/brown blobs, dark and cream sprigs."""
    px = TILE['multicam'] / n  # metres per pixel
    s = lambda m: m / px  # noqa: E731  sigma in pixels from metres
    C = {k: srgb(v) for k, v in MULTICAM.items()}
    bg1 = fnoise(rng, n, s(0.06), s(0.05))
    bg2 = fnoise(rng, n, s(0.04), s(0.06))
    brush = fnoise(rng, n, s(0.004), s(0.009))
    a = np.clip(bg1 * 0.6 + 0.5, 0, 1)[..., None]
    rgb = C['base'] * (1 - a) + C['base2'] * a
    t = _soft(bg2 + 0.3 * brush, 0.35, 0.9)[..., None]
    rgb = rgb * (1 - t) + C['tan'] * t
    # mid blobs with brushy edges
    gfield = fnoise(rng, n, s(0.022), s(0.03)) + 0.35 * brush + 0.25 * fnoise(rng, n, s(0.008))
    gm = _soft(gfield, 0.26, 0.25)[..., None]
    rgb = rgb * (1 - gm) + C['green'] * gm
    bfield = fnoise(rng, n, s(0.02), s(0.028)) + 0.35 * brush - 0.3 * gfield
    bm = _soft(bfield, 0.22, 0.22)[..., None]
    rgb = rgb * (1 - bm) + C['brown'] * bm
    # dark brown sprigs: elongated, near the brown/green blobs
    sprig = fnoise(rng, n, s(0.0035), s(0.011)) + 0.8 * np.maximum(gfield, bfield) * 0.5
    dm = _soft(sprig, 0.085, 0.18)[..., None]
    rgb = rgb * (1 - dm) + C['dark'] * dm
    # cream sprigs in the light areas
    cr = fnoise(rng, n, s(0.003), s(0.010)) - 0.5 * np.maximum(gfield, bfield)
    cm = _soft(cr, 0.06, 0.18)[..., None] * 0.9
    rgb = rgb * (1 - cm) + C['cream'] * cm
    rgb *= 1.0 + 0.02 * fnoise(rng, n, 1.0)[..., None]
    return rgb, 'Cubic'


def _make_image(name, rgb, interp):
    im = bpy.data.images.get(name)
    if im is not None:
        return im
    h, w = rgb.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=False, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = rgb
    im.pixels.foreach_set(px.ravel())
    im.pack()
    im['interp'] = interp
    return im


def pattern_image(kind, seed=0):
    """Cached camo image for a kind (mm14 | multicam). Returns (image, interpolation)."""
    name = f'camo_{kind}_{seed}'
    im = bpy.data.images.get(name)
    if im is None:
        rng = np.random.default_rng(1000 + seed + (0 if kind == 'mm14' else 77))
        rgb, interp = mm14_image(rng) if kind == 'mm14' else multicam_image(rng)
        im = _make_image(name, rgb, interp)
    return im, im.get('interp', 'Cubic')


# ---------------------------------------------------------------- node helpers

class _G:
    """Tiny helper to build node trees."""

    def __init__(self, nt):
        self.nt, self.N, self.L = nt, nt.nodes, nt.links

    def node(self, t, **inputs):
        n = self.N.new(t)
        for k, v in inputs.items():
            self.set(n, k, v)
        return n

    def set(self, n, k, v):
        sock = n.inputs[k] if not isinstance(k, int) else n.inputs[k]
        if hasattr(v, 'bl_idname') or isinstance(v, bpy.types.NodeSocket):
            self.L.new(v, sock)
        else:
            sock.default_value = v

    def math(self, op, a, b=None, clamp=False):
        n = self.N.new('ShaderNodeMath')
        n.operation = op
        n.use_clamp = clamp
        self.set(n, 0, a)
        if b is not None:
            self.set(n, 1, b)
        return n.outputs[0]

    def vmath(self, op, a, b=None, scale=None):
        n = self.N.new('ShaderNodeVectorMath')
        n.operation = op
        self.set(n, 0, a)
        if b is not None:
            self.set(n, 1, b)
        if scale is not None:
            n.inputs['Scale'].default_value = scale
        return n.outputs[0] if op not in ('DOT_PRODUCT', 'LENGTH', 'DISTANCE') else n.outputs['Value']

    def mix(self, fac, a, b, blend='MIX', clamp=True):
        n = self.N.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.blend_type = blend
        n.clamp_result = clamp
        self.set(n, 'Factor', fac)
        self.set(n, 6, a)
        self.set(n, 7, b)
        return n.outputs[2]

    def mixf(self, fac, a, b):
        n = self.N.new('ShaderNodeMix')
        n.data_type = 'FLOAT'
        self.set(n, 'Factor', fac)
        self.set(n, 2, a)
        self.set(n, 3, b)
        return n.outputs[0]

    def ramp(self, fac, stops):
        n = self.N.new('ShaderNodeValToRGB')
        cr = n.color_ramp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for e, (p, c) in zip(cr.elements, stops):
            e.position = p
            e.color = c if len(c) == 4 else (*c, 1)
        self.set(n, 'Fac', fac)
        return n.outputs['Color']

    def maprange(self, v, a, b, c=0.0, d=1.0, clamp=True):
        n = self.N.new('ShaderNodeMapRange')
        n.clamp = clamp
        self.set(n, 'Value', v)
        n.inputs['From Min'].default_value = a
        n.inputs['From Max'].default_value = b
        n.inputs['To Min'].default_value = c
        n.inputs['To Max'].default_value = d
        return n.outputs['Result']

    def noise(self, vec, scale, detail=4.0, rough=0.5, dims='3D', distortion=0.0):
        n = self.N.new('ShaderNodeTexNoise')
        n.noise_dimensions = dims
        if vec is not None:
            self.L.new(vec, n.inputs['Vector'])
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough
        n.inputs['Distortion'].default_value = distortion
        return n

    def attr(self, name):
        n = self.N.new('ShaderNodeAttribute')
        n.attribute_type = 'GEOMETRY'
        n.attribute_name = name
        return n.outputs['Fac']


def _bsdf(nt):
    return next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def _new_material(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m


def _weave_height(g, uv, pitch=0.0055, fine=0.0009):
    """Rip-stop grid (thicker threads every `pitch` m) plus fine weave, from metric UVs."""
    sep = g.node('ShaderNodeSeparateXYZ')
    g.L.new(uv, sep.inputs[0])
    out = []
    for comp in ('X', 'Y'):
        # distance to the nearest rip-stop thread
        x = g.math('DIVIDE', sep.outputs[comp], pitch)
        fr = g.math('FRACT', x)
        d = g.math('ABSOLUTE', g.math('SUBTRACT', fr, 0.5))
        line = g.maprange(d, 0.36, 0.5, 0.0, 1.0)
        out.append(line)
    rip = g.math('MAXIMUM', out[0], out[1])
    # fine plain weave: checker of sine bumps
    wx = g.math('SINE', g.math('MULTIPLY', sep.outputs['X'], 2 * math.pi / fine))
    wy = g.math('SINE', g.math('MULTIPLY', sep.outputs['Y'], 2 * math.pi / fine))
    weave = g.math('MULTIPLY', wx, wy)
    h = g.math('ADD', g.math('MULTIPLY', rip, 0.7), g.math('MULTIPLY', weave, 0.15))
    return h


def fabric_material(kind, name=None, rng=None, fade=None, mud=0.6, wet=0.5, uv='UVMap', variant='fabric',
                    scale=1.0):
    """Ultra-realistic printed fabric. kind: mm14 | multicam | coyote | olive | tan | khaki | black | ...

    UVs are read from `uv` in metres. Dirt comes from mesh attributes when present:
    'mud' (0..1, mud and grime), 'wet' (0..1, snow-wet darkening), 'seam' (metres to the nearest
    seam, for stitching). variant: fabric | velcro | cordura (heavier, for pouches and carriers).
    """
    rng = rng if rng is not None else np.random.default_rng(0)
    fade = float(rng.uniform(0.08, 0.28)) if fade is None else fade
    m = _new_material(name or f'camo_{kind}')
    g = _G(m.node_tree)
    bs = _bsdf(m.node_tree)
    out = next(n for n in g.N if n.type == 'OUTPUT_MATERIAL')
    uvn = g.node('ShaderNodeUVMap')
    uvn.uv_map = uv
    uvv = uvn.outputs['UV']
    # metric vector for procedural detail
    if scale != 1.0:
        uvv = g.vmath('SCALE', uvv, scale=scale)
    geo = g.node('ShaderNodeNewGeometry')
    tc = g.node('ShaderNodeTexCoord')

    # ---- base print colour
    if kind in ('mm14', 'multicam'):
        im, interp = pattern_image(kind)
        tile = TILE[kind]
        mp = g.node('ShaderNodeMapping')
        mp.inputs['Location'].default_value = (float(rng.random()), float(rng.random()), 0)
        mp.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1)
        g.L.new(uvv, mp.inputs['Vector'])
        tex = g.node('ShaderNodeTexImage')
        tex.image = im
        tex.interpolation = interp
        g.L.new(mp.outputs[0], tex.inputs['Vector'])
        col = tex.outputs['Color']
        # print bleed: a little blur of pixel edges via a jittered second sample would be costly;
        # instead mottle the print density
    else:
        c = SOLIDS.get(kind, SOLIDS['coyote'])
        rgbn = g.node('ShaderNodeRGB')
        rgbn.outputs[0].default_value = _rgba(c)
        col = rgbn.outputs[0]

    # ---- print irregularity and fading
    n1 = g.noise(uvv, 2.2, 3, 0.55)             # large wash-out zones
    n2 = g.noise(uvv, 55.0, 4, 0.6)             # print mottle
    mott = g.maprange(n2.outputs['Fac'], 0.3, 0.7, 0.93, 1.06)
    col = g.mix(1.0, col, mott, 'MULTIPLY')
    fz = g.maprange(n1.outputs['Fac'], 0.35, 0.7, fade * 0.5, fade * 1.4)
    faded = g.mix(0.65, col, (0.58, 0.56, 0.48, 1))   # sun-bleached, lighter and greyer
    col = g.mix(fz, col, faded)

    # ---- weave
    h = _weave_height(g, uvv, pitch=0.0055 if variant == 'fabric' else 0.0025, fine=0.0008)
    if variant == 'velcro':
        hv = g.noise(uvv, 900.0, 2, 0.5)
        h = hv.outputs['Fac']
    # thread colour variation in the rip-stop lines
    col = g.mix(g.math('MULTIPLY', h, 0.12), col, (0.30, 0.29, 0.24, 1), 'MULTIPLY')

    # ---- edge wear: abraded fold ridges are lighter, cavities darker (AO)
    ao = g.node('ShaderNodeAmbientOcclusion')
    ao.only_local = True
    ao.inputs['Distance'].default_value = 0.04
    ao.samples = 4
    cav = g.maprange(ao.outputs['AO'], 0.35, 1.0, 0.0, 1.0)
    col = g.mix(g.maprange(cav, 0.0, 1.0, 0.35, 0.0), col, (0.08, 0.07, 0.05, 1), 'MULTIPLY')
    pt = g.maprange(geo.outputs['Pointiness'], 0.52, 0.62, 0.0, 0.25)
    col = g.mix(pt, col, (0.62, 0.60, 0.54, 1), 'SCREEN')

    # ---- mud (attribute mask x breakup noise), soaking and grime
    mudattr = g.attr('mud')
    nm = g.noise(uvv, 9.0, 6, 0.68, distortion=0.3)
    nm2 = g.noise(uvv, 30.0, 3, 0.6)
    mn = g.math('ADD', nm.outputs['Fac'], g.math('MULTIPLY', nm2.outputs['Fac'], 0.25))
    mudmask = g.maprange(g.math('ADD', g.math('MULTIPLY', mudattr, mud), g.math('MULTIPLY', mn, 0.9)),
                         1.0, 1.25, 0.0, 1.0)
    mudcol = g.mix(nm2.outputs['Fac'], (0.075, 0.062, 0.045, 1), (0.13, 0.115, 0.09, 1))
    grime = g.maprange(g.math('MULTIPLY', mudattr, mn), 0.0, 0.8, 0.0, 0.55)
    col = g.mix(grime, col, (0.35, 0.31, 0.25, 1), 'MULTIPLY')
    col = g.mix(mudmask, col, mudcol)
    # wet darkening (snow melt), lower roughness
    wetattr = g.attr('wet')
    nw = g.noise(uvv, 4.0, 4, 0.6)
    wetmask = g.maprange(g.math('ADD', g.math('MULTIPLY', wetattr, wet), g.math('MULTIPLY', nw.outputs['Fac'], 0.6)),
                         0.75, 1.05, 0.0, 1.0)
    col = g.mix(g.math('MULTIPLY', wetmask, 0.55), col, (0.45, 0.43, 0.38, 1), 'MULTIPLY')

    # ---- stitching along seams
    seam = g.attr('seam')
    st = g.math('MULTIPLY', g.maprange(seam, 0.0035, 0.0045, 1, 0) , g.maprange(seam, 0.0025, 0.0032, 0, 1))
    st2 = g.math('MULTIPLY', g.maprange(seam, 0.0095, 0.0105, 1, 0), g.maprange(seam, 0.0085, 0.0092, 0, 1))
    stitch = g.math('MAXIMUM', st, st2)
    # dashed stitches along the seam using a fine noise ramp
    dash = g.maprange(g.noise(uvv, 400.0, 0, 0.5).outputs['Fac'], 0.45, 0.55, 0, 1)
    stitch = g.math('MULTIPLY', stitch, dash)
    hasseam = g.math('GREATER_THAN', seam, 0.0001)
    stitch = g.math('MULTIPLY', stitch, hasseam)
    col = g.mix(g.math('MULTIPLY', stitch, 0.35), col, (0.25, 0.24, 0.2, 1), 'MULTIPLY')
    seamgroove = g.math('MULTIPLY', g.maprange(seam, 0.0, 0.002, 1, 0), hasseam)

    g.L.new(col, bs.inputs['Base Color'])

    # ---- roughness / sheen
    rough = g.maprange(n2.outputs['Fac'], 0.3, 0.7, 0.78, 0.92)
    rough = g.mixf(mudmask, rough, 0.95)
    rough = g.mixf(g.math('MULTIPLY', wetmask, 0.6), rough, 0.55)
    if variant == 'velcro':
        rough = 0.95
    g.set(bs, 'Roughness', rough)
    bs.inputs['Specular IOR Level'].default_value = 0.35
    bs.inputs['Sheen Weight'].default_value = 0.35 if variant != 'cordura' else 0.15
    bs.inputs['Sheen Roughness'].default_value = 0.45
    g.L.new(col, bs.inputs['Sheen Tint'])

    # ---- bump
    hb = g.math('SUBTRACT', h, g.math('MULTIPLY', seamgroove, 1.5))
    hb = g.math('ADD', hb, g.math('MULTIPLY', mudmask, g.noise(uvv, 120.0, 3, 0.7).outputs['Fac']))
    bump = g.node('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.35
    bump.inputs['Distance'].default_value = 0.0004
    g.L.new(hb, bump.inputs['Height'])
    # soft micro-crumples (normal-map-like detail between the geometry folds)
    cr = g.noise(uvv, 14.0, 5, 0.6, distortion=0.4)
    bump2 = g.node('ShaderNodeBump')
    bump2.inputs['Strength'].default_value = 0.25
    bump2.inputs['Distance'].default_value = 0.003
    g.L.new(cr.outputs['Fac'], bump2.inputs['Height'])
    g.L.new(bump2.outputs['Normal'], bump.inputs['Normal'])
    g.L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    m['camo_kind'] = kind
    return m


def fleece_material(name='fleece', rng=None, color='coyote', mud=0.5, wet=0.4, uv='UVMap'):
    """Soft polyester fleece / softshell: pile texture, strong sheen, soft pilling."""
    rng = rng if rng is not None else np.random.default_rng(0)
    m = _new_material(name)
    g = _G(m.node_tree)
    bs = _bsdf(m.node_tree)
    uvn = g.node('ShaderNodeUVMap')
    uvn.uv_map = uv
    uvv = uvn.outputs['UV']
    c = SOLIDS.get(color, SOLIDS['coyote'])
    base = _rgba(c)
    n1 = g.noise(uvv, 3.0, 3, 0.5)
    col = g.mix(g.maprange(n1.outputs['Fac'], 0.3, 0.7, 0, 1), base, _rgba(tuple(v * 0.9 for v in c)))
    pile = g.noise(uvv, 700.0, 3, 0.7)
    pill = g.noise(uvv, 140.0, 2, 0.5)
    col = g.mix(g.maprange(pile.outputs['Fac'], 0.3, 0.7, 0, 0.18), col, (0.4, 0.35, 0.3, 1), 'MULTIPLY')
    ao = g.node('ShaderNodeAmbientOcclusion')
    ao.only_local = True
    ao.inputs['Distance'].default_value = 0.04
    ao.samples = 4
    col = g.mix(g.maprange(ao.outputs['AO'], 0.35, 1.0, 0.4, 0.0), col, (0.1, 0.08, 0.06, 1), 'MULTIPLY')
    mudattr = g.attr('mud')
    nm = g.noise(uvv, 8.0, 6, 0.68, distortion=0.3)
    mudmask = g.maprange(g.math('ADD', g.math('MULTIPLY', mudattr, mud), nm.outputs['Fac']), 1.0, 1.3, 0, 1)
    col = g.mix(g.math('MULTIPLY', mudattr, 0.4), col, (0.4, 0.35, 0.28, 1), 'MULTIPLY')
    col = g.mix(mudmask, col, (0.09, 0.075, 0.055, 1))
    wetattr = g.attr('wet')
    col = g.mix(g.math('MULTIPLY', wetattr, wet * 0.6), col, (0.5, 0.48, 0.42, 1), 'MULTIPLY')
    seam = g.attr('seam')
    hasseam = g.math('GREATER_THAN', seam, 0.0001)
    st = g.math('MULTIPLY', g.maprange(seam, 0.0035, 0.0045, 1, 0), g.maprange(seam, 0.0025, 0.0032, 0, 1))
    col = g.mix(g.math('MULTIPLY', g.math('MULTIPLY', st, hasseam), 0.3), col, (0.3, 0.28, 0.24, 1), 'MULTIPLY')
    g.L.new(col, bs.inputs['Base Color'])
    g.set(bs, 'Roughness', 0.9)
    bs.inputs['Specular IOR Level'].default_value = 0.25
    bs.inputs['Sheen Weight'].default_value = 0.9
    bs.inputs['Sheen Roughness'].default_value = 0.35
    bs.inputs['Sheen Tint'].default_value = (1, 0.95, 0.85, 1)
    h = g.math('ADD', pile.outputs['Fac'], g.math('MULTIPLY', pill.outputs['Fac'], 0.6))
    seamgroove = g.math('MULTIPLY', g.maprange(seam, 0.0, 0.003, 1, 0), hasseam)
    h = g.math('SUBTRACT', h, seamgroove)
    bump = g.node('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.5
    bump.inputs['Distance'].default_value = 0.0008
    g.L.new(h, bump.inputs['Height'])
    cr = g.noise(uvv, 10.0, 4, 0.6, distortion=0.3)
    bump2 = g.node('ShaderNodeBump')
    bump2.inputs['Strength'].default_value = 0.2
    bump2.inputs['Distance'].default_value = 0.004
    g.L.new(cr.outputs['Fac'], bump2.inputs['Height'])
    g.L.new(bump2.outputs['Normal'], bump.inputs['Normal'])
    g.L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def simple_material(name, color, rough=0.6, spec=0.5, sheen=0.0, metallic=0.0, bump_scale=0.0, bump=0.0,
                    coat=0.0):
    """Plain material with optional noise bump (tape, rubber, plastic, laces)."""
    m = _new_material(name)
    g = _G(m.node_tree)
    bs = _bsdf(m.node_tree)
    bs.inputs['Base Color'].default_value = color if len(color) == 4 else (*color, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Specular IOR Level'].default_value = spec
    bs.inputs['Sheen Weight'].default_value = sheen
    bs.inputs['Metallic'].default_value = metallic
    bs.inputs['Coat Weight'].default_value = coat
    if bump > 0:
        tc = g.node('ShaderNodeTexCoord')
        n = g.noise(tc.outputs['Object'], bump_scale, 4, 0.6)
        b = g.node('ShaderNodeBump')
        b.inputs['Strength'].default_value = bump
        b.inputs['Distance'].default_value = 0.001
        g.L.new(n.outputs['Fac'], b.inputs['Height'])
        g.L.new(b.outputs['Normal'], bs.inputs['Normal'])
    return m

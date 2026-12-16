"""Rifles, slings and hand-held items for the soldier builder.

Everything is procedural (bmesh lofts, lathes and sweeps, procedural materials), in metres.

Local frames
------------
Rifle (AK-74 / AKM, one mesh object named '<id>_<model>'):
    origin  on the bore axis at the rear face of the receiver (where the stock tang starts)
    +Y      towards the muzzle (bore axis)
    +Z      up (sights on top, magazine and pistol grip hang towards -Z)
    +X      the rifle's right side (selector lever, charging handle, ejection port)
    The muzzle is at about Y = +0.67, the butt at Y = -0.27 (943 mm for the AK-74).
Child empties (also stored as custom properties 'grip_R', 'grip_L', ... = local XYZ):
    grip_R       centre of the pistol grip. Its local -Z runs down the grip axis, +Y points forward
                 (to the trigger), so a right hand wraps around its Z axis.
    grip_L       centre of the lower handguard (support hand), local axes = rifle axes.
    trigger      trigger face (index finger tip).
    sling_front  front sling loop (gas block, left side).
    sling_rear   rear sling loop (left side of the stock).
    muzzle       muzzle crown.
    butt         centre of the butt plate.
Radio ('<id>_radio'): origin at the centre of the body, +Z up (antenna), speaker faces -Y,
    PTT button on the -X side. Empties: grip_R (body centre), antenna_tip, speaker.
155 mm shell ('<id>_shell_155'): origin at the centre of the base, +Z towards the nose.
    Empties: grip_R (upper body, under the ogive), grip_L (base), nose.

build(ctx)
----------
Returns the created objects and sets ctx['items'] = {'primary': rifle or None, 'hand_item': obj or None,
'sling': sling or None, 'carry': mode}. Carry modes:
    slung_back   rifle diagonally on the back, muzzle up behind the right shoulder, sling over the
                 right shoulder and across the chest to the left hip. Rifle parented to spine01.
    slung_side   rifle hanging muzzle down on the right side, sling over the right shoulder.
    slung_front  rifle across the chest, muzzle down to the left, sling over the neck / right shoulder.
    anything else (hands_upright, low_ready, ...) the rifle is left in the hands of the pose code:
                 it is put roughly into the right hand at rest and parented to wrist.R; the sling hangs
                 from the swivels. After posing call refit_sling(ctx) to re-hang it under gravity,
                 or refit_sling(ctx, via=[world points]) to route it through points.
Slung rifles sit about 6 cm outside the skin so they clear a plate carrier. The sling of a slung rifle
is skinned to the rig (weights from the nearest body vertex, the ends follow the rifle's bone).
Hand items are parented to wrist.R / wrist.L at rest with grip_R on the palm; poses.py re-places them.
"""

import math

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

import human

# ------------------------------------------------------------------ geometry helpers


def rr(w, h, rt, rb=None, n=3):
    """Rounded rectangle (k, 2) in (u, v), centred, CCW. rt/rb: corner radius top/bottom."""
    rb = rt if rb is None else rb
    rt = max(0.0, min(rt, w / 2 - 1e-5, h / 2 - 1e-5))
    rb = max(0.0, min(rb, w / 2 - 1e-5, h / 2 - 1e-5))
    pts = []
    corners = [((w / 2 - rb, -h / 2 + rb), rb, -90), ((w / 2 - rt, h / 2 - rt), rt, 0),
               ((-w / 2 + rt, h / 2 - rt), rt, 90), ((-w / 2 + rb, -h / 2 + rb), rb, 180)]
    for (cx, cy), r, a0 in corners:
        if r < 1e-5:
            pts.append((cx, cy))
            continue
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return np.array(pts)


def circle(r, n=24, phase=0.0):
    a = np.linspace(0, 2 * math.pi, n, endpoint=False) + phase
    return np.stack([r * np.cos(a), r * np.sin(a)], 1)


class Builder:
    """Collects geometry in one bmesh with material indices."""

    def __init__(self):
        self.bm = bmesh.new()

    def loft(self, rings, mat=0, cap0=True, cap1=True):
        """Skin a list of rings (each (n, 3), same n; a ring of one point is a pole)."""
        bm = self.bm
        vs = []
        for r in rings:
            r = np.asarray(r, float)
            vs.append([bm.verts.new(p) for p in r])
        faces = []
        for a, b in zip(vs[:-1], vs[1:]):
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                n = len(b)
                for i in range(n):
                    faces.append(bm.faces.new((a[0], b[(i + 1) % n], b[i])))
            elif len(b) == 1:
                n = len(a)
                for i in range(n):
                    faces.append(bm.faces.new((a[i], a[(i + 1) % n], b[0])))
            else:
                n = len(a)
                for i in range(n):
                    faces.append(bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])))
        if cap0 and len(vs[0]) > 2:
            faces.append(bm.faces.new(list(reversed(vs[0]))))
        if cap1 and len(vs[-1]) > 2:
            faces.append(bm.faces.new(vs[-1]))
        for f in faces:
            f.material_index = mat
        return faces

    def add_bm(self, other, mat=None, matrix=None):
        """Append another bmesh (optionally transformed)."""
        m = {}
        for v in other.verts:
            co = matrix @ v.co if matrix is not None else v.co.copy()
            m[v] = self.bm.verts.new(co)
        for f in other.faces:
            try:
                nf = self.bm.faces.new([m[v] for v in f.verts])
            except ValueError:
                continue
            nf.material_index = f.material_index if mat is None else mat
            nf.smooth = f.smooth

    def to_object(self, name, coll, mats, sharp=35):
        bm = self.bm
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        try:
            me.set_sharp_from_angle(angle=math.radians(sharp))
        except Exception:
            pass
        for m in mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(name, me)
        coll.objects.link(ob)
        return ob


def frame_rings(path, sections, side=None):
    """Rings along a 3D path. sections[i]: (k, 2) points in (side, normal) at path[i].

    side: fixed side vector (e.g. X for paths in the YZ plane); else parallel transport."""
    path = np.asarray(path, float)
    n = len(path)
    tan = np.gradient(path, axis=0)
    tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-12
    rings = []
    if side is not None:
        s0 = np.asarray(side, float)
    else:
        a = np.array([0, 0, 1.0]) if abs(tan[0][2]) < 0.9 else np.array([1.0, 0, 0])
        s0 = np.cross(tan[0], a)
        s0 /= np.linalg.norm(s0)
    s = s0
    for i in range(n):
        t = tan[i]
        if side is not None:
            s = s0 - t * np.dot(s0, t)
        else:
            s = s - t * np.dot(s, t)
        s = s / (np.linalg.norm(s) + 1e-12)
        nn = np.cross(t, s)
        sec = np.asarray(sections[i] if isinstance(sections, list) else sections, float)
        rings.append(path[i] + sec[:, :1] * s + sec[:, 1:2] * nn)
    return rings


def lathe_rings(profile, n=24, center=(0, 0, 0), axis='Y', phase=0.0):
    """profile: list of (r, h) along the axis. Returns rings."""
    rings = []
    c = np.asarray(center, float)
    for r, h in profile:
        if r <= 1e-6:
            pt = np.zeros(3)
            pt['XYZ'.index(axis)] = h
            rings.append([c + pt])
            continue
        ci = circle(r, n, phase)
        ring = np.zeros((n, 3))
        if axis == 'Y':
            ring[:, 0], ring[:, 1], ring[:, 2] = ci[:, 0], h, ci[:, 1]
        elif axis == 'Z':
            ring[:, 0], ring[:, 1], ring[:, 2] = ci[:, 0], ci[:, 1], h
        else:
            ring[:, 1], ring[:, 2], ring[:, 0] = ci[:, 0], ci[:, 1], h
        rings.append(ring + c)
    return rings


def y_rings(specs, ends_bevel=0.0012, inset=0.82, n=3):
    """Rings along +Y from specs (y, cx, cz, w, h, rt, rb). Adds small bevel rings at both ends."""
    rings = []
    specs = list(specs)
    for i, (y, cx, cz, w, h, rt, rb) in enumerate(specs):
        sec = rr(w, h, rt, rb, n)
        ring = np.zeros((len(sec), 3))
        ring[:, 0] = cx + sec[:, 0]
        ring[:, 1] = y
        ring[:, 2] = cz + sec[:, 1]
        rings.append(ring)
    if ends_bevel > 0:
        def shrink(spec, dy):
            y, cx, cz, w, h, rt, rb = spec
            d = ends_bevel * 1.6
            sec = rr(max(w - d, w * inset), max(h - d, h * inset), max(rt - ends_bevel, 0.0005), max(rb - ends_bevel, 0.0005), n)
            ring = np.zeros((len(sec), 3))
            ring[:, 0] = cx + sec[:, 0]
            ring[:, 1] = y + dy
            ring[:, 2] = cz + sec[:, 1]
            return ring
        sgn = 1 if specs[-1][0] > specs[0][0] else -1
        first, last = specs[0], specs[-1]
        rings[0][:, 1] += sgn * ends_bevel
        rings[-1][:, 1] -= sgn * ends_bevel
        rings.insert(0, shrink(first, 0))
        rings.append(shrink(last, 0))
    return rings


def lerp(a, b, t):
    return a + (b - a) * t


def extrude_yz(B, profile, x0, x1, mat=0, bevel=0.0):
    """Flat plate: polygon (y, z) extruded along X from x0 to x1, optional end bevel inset."""
    prof = np.asarray(profile, float)
    k = len(prof)
    rings = []
    if bevel > 0:
        c = prof.mean(0)
        sh = c + (prof - c) * 1.0
        # inset the polygon by moving each point towards the centroid by `bevel`
        d = prof - c
        dl = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
        sh = prof - d / dl * bevel
        for x, p in ((x0, sh), (x0 + bevel * np.sign(x1 - x0), prof), (x1 - bevel * np.sign(x1 - x0), prof), (x1, sh)):
            r = np.zeros((k, 3)); r[:, 0] = x; r[:, 1:] = p; rings.append(r)
    else:
        for x in (x0, x1):
            r = np.zeros((k, 3)); r[:, 0] = x; r[:, 1:] = prof; rings.append(r)
    return B.loft(rings, mat)


def sweep_yz(B, path_yz, w, h, r=0.0006, x=0.0, mat=0, n=2, closed=False):
    """Rounded-rect bar along a path in the YZ plane (w along X, h in plane)."""
    p = np.zeros((len(path_yz), 3))
    p[:, 0] = x
    p[:, 1:] = np.asarray(path_yz, float)
    sec = rr(w, h, r, r, n)
    rings = frame_rings(p, sec, side=(1, 0, 0))
    if closed:
        rings.append(rings[0])
        return _loft_closed(B, rings[:-1], mat)
    return B.loft(rings, mat)


def _loft_closed(B, rings, mat):
    rings = rings + [rings[0]]
    bm = B.bm
    vs = [[bm.verts.new(p) for p in r] for r in rings[:-1]]
    vs.append(vs[0])
    for a, b in zip(vs[:-1], vs[1:]):
        n = len(a)
        for i in range(n):
            f = bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
            f.material_index = mat


def tube(B, path, r, mat=0, n=8, closed=False, cap=True):
    path = np.asarray(path, float)
    rings = frame_rings(path, circle(r, n))
    if closed:
        return _loft_closed(B, rings, mat)
    return B.loft(rings, mat, cap, cap)


def smooth_path(pts, iters=3):
    """Chaikin smoothing keeping the ends."""
    p = np.asarray(pts, float)
    for _ in range(iters):
        q = [p[0]]
        for a, b in zip(p[:-1], p[1:]):
            q.append(0.75 * a + 0.25 * b)
            q.append(0.25 * a + 0.75 * b)
        q.append(p[-1])
        p = np.array(q)
    return p


def resample(p, step):
    p = np.asarray(p, float)
    seg = np.linalg.norm(np.diff(p, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    n = max(2, int(s[-1] / step) + 1)
    t = np.linspace(0, s[-1], n)
    return np.stack([np.interp(t, s, p[:, i]) for i in range(3)], 1)


def boolean(B, cutter_fn, op='DIFFERENCE'):
    """Apply a boolean between the builder's mesh and a cutter built by cutter_fn(Builder)."""
    me = bpy.data.meshes.new('_bool_a')
    bmesh.ops.recalc_face_normals(B.bm, faces=B.bm.faces)
    B.bm.to_mesh(me)
    a = bpy.data.objects.new('_bool_a', me)
    C = Builder()
    cutter_fn(C)
    bmesh.ops.recalc_face_normals(C.bm, faces=C.bm.faces)
    mc = bpy.data.meshes.new('_bool_c')
    C.bm.to_mesh(mc)
    C.bm.free()
    c = bpy.data.objects.new('_bool_c', mc)
    sc = bpy.context.scene
    sc.collection.objects.link(a)
    sc.collection.objects.link(c)
    mod = a.modifiers.new('b', 'BOOLEAN')
    mod.operation = op
    mod.object = c
    mod.solver = 'EXACT'
    dg = bpy.context.evaluated_depsgraph_get()
    ev = a.evaluated_get(dg)
    m2 = ev.to_mesh()
    nb = bmesh.new()
    nb.from_mesh(m2)
    ev.to_mesh_clear()
    B.bm.free()
    B.bm = nb
    bpy.data.objects.remove(a)
    bpy.data.objects.remove(c)
    bpy.data.meshes.remove(me)
    bpy.data.meshes.remove(mc)


# ------------------------------------------------------------------ materials

def _node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        n.inputs[k].default_value = v
    return n


def _ramp(nt, stops):
    r = nt.nodes.new('ShaderNodeValToRGB')
    el = r.color_ramp.elements
    for i, (pos, col) in enumerate(stops):
        e = el[i] if i < len(el) else el.new(pos)
        e.position = pos
        e.color = col if len(col) == 4 else (*col, 1)
    return r


def _edge_mask(nt, radius=0.0012, lo=0.02, hi=0.18):
    """Convex edge mask from the Bevel node (Cycles)."""
    L = nt.links
    bev = nt.nodes.new('ShaderNodeBevel'); bev.samples = 6
    bev.inputs['Radius'].default_value = radius
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    L.new(bev.outputs['Normal'], dot.inputs[0]); L.new(geo.outputs['Normal'], dot.inputs[1])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = 1 - lo
    mr.inputs['From Max'].default_value = 1 - hi
    L.new(dot.outputs['Value'], mr.inputs['Value'])
    return mr.outputs['Result']


def _noise(nt, scale, detail=8, rough=0.6, coord=None, distortion=0.0):
    L = nt.links
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = distortion
    if coord is not None:
        L.new(coord, n.inputs['Vector'])
    return n


def _mix(nt, fac, a, b, blend='MIX'):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = blend
    L = nt.links
    for sock, val in (('Factor', fac), ('A', a), ('B', b)):
        if isinstance(val, bpy.types.NodeSocket):
            L.new(val, m.inputs[sock])
        elif isinstance(val, (int, float)):
            m.inputs[sock].default_value = val
        else:
            m.inputs[sock].default_value = val if len(val) == 4 else (*val, 1)
    return m.outputs['Result']


def _fmix(nt, fac, a, b):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'FLOAT'
    L = nt.links
    for sock, val in (('Factor', fac), ('A', a), ('B', b)):
        if isinstance(val, bpy.types.NodeSocket):
            L.new(val, m.inputs[sock])
        else:
            m.inputs[sock].default_value = val
    return m.outputs['Result']


def _math(nt, op, a, b=None, clamp=False):
    m = nt.nodes.new('ShaderNodeMath'); m.operation = op; m.use_clamp = clamp
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, bpy.types.NodeSocket):
            nt.links.new(v, m.inputs[i])
        else:
            m.inputs[i].default_value = v
    return m.outputs[0]


def _new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    return m, nt, bs, tc


def mat_steel(name='gun_steel', base=(0.022, 0.022, 0.024), wear=1.0, seed=0.0):
    """Worn black phosphate / bluing with bright edge wear, grime in the recesses."""
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 2, seed * 3)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    co = mp.outputs['Vector']
    big = _noise(nt, 18, 6, 0.6, co)
    fine = _noise(nt, 160, 4, 0.7, co)
    edge = _edge_mask(nt, 0.0015, 0.004, 0.06)
    # break the edge wear up
    ew = _math(nt, 'MULTIPLY', edge, _math(nt, 'MULTIPLY', big.outputs['Fac'], 2.4 * wear), clamp=True)
    ew = _math(nt, 'GREATER_THAN', ew, 0.55)
    tone = _ramp(nt, [(0.3, (base[0] * 0.8, base[1] * 0.8, base[2] * 0.8)), (0.7, (base[0] * 1.7, base[1] * 1.6, base[2] * 1.5))])
    L.new(big.outputs['Fac'], tone.inputs['Fac'])
    col = _mix(nt, ew, tone.outputs['Color'], (0.42, 0.42, 0.42))
    rough = _ramp(nt, [(0.3, (0.38,) * 3), (0.75, (0.62,) * 3)])
    L.new(fine.outputs['Fac'], rough.inputs['Fac'])
    r = _fmix(nt, ew, rough.outputs['Color'], 0.25)
    met = _fmix(nt, ew, 0.55, 1.0)
    # dust in cavities
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.01; ao.samples = 4
    dust = _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', 1.0, ao.outputs['AO']), 1.3, clamp=True)
    col = _mix(nt, _math(nt, 'MULTIPLY', dust, 0.6), col, (0.16, 0.14, 0.11))
    L.new(col, bs.inputs['Base Color'])
    L.new(r, bs.inputs['Roughness'])
    L.new(met, bs.inputs['Metallic'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.08
    bump.inputs['Distance'].default_value = 0.0005
    L.new(fine.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


FURNITURE = {
    'black_polymer': (0.022, 0.022, 0.022),
    'plum_polymer': (0.10, 0.028, 0.030),
    'green_polymer': (0.060, 0.072, 0.048),
    'bakelite': (0.20, 0.050, 0.018),
}


def mat_polymer(name, color, sheen=0.42, seed=0.0, wear=1.0):
    """Polymer with a slight sheen, scratches, scuffed lighter edges and dust."""
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 3, seed)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    co = mp.outputs['Vector']
    blot = _noise(nt, 25, 6, 0.6, co)
    # scratches: highly stretched noise thresholded
    st = nt.nodes.new('ShaderNodeMapping'); st.inputs['Scale'].default_value = (900, 40, 900)
    st.inputs['Rotation'].default_value = (0.3, 0.5, 0.2)
    L.new(co, st.inputs['Vector'])
    sn = _noise(nt, 1.0, 2, 0.5, st.outputs['Vector'])
    scr = _math(nt, 'GREATER_THAN', sn.outputs['Fac'], 0.73)
    mask = _noise(nt, 30, 3, 0.5, co)
    scr = _math(nt, 'MULTIPLY', scr, _math(nt, 'GREATER_THAN', mask.outputs['Fac'], 0.55))
    edge = _edge_mask(nt, 0.0015, 0.004, 0.08)
    edge = _math(nt, 'MULTIPLY', edge, 0.6 * wear)
    c0 = tuple(c * 0.85 for c in color)
    c1 = tuple(min(1, c * 1.25) for c in color)
    tone = _ramp(nt, [(0.35, c0), (0.7, c1)])
    L.new(blot.outputs['Fac'], tone.inputs['Fac'])
    worn = tuple(min(1, c * 1.9 + 0.02) for c in color)
    col = _mix(nt, _math(nt, 'MAXIMUM', edge, _math(nt, 'MULTIPLY', scr, 0.7)), tone.outputs['Color'], worn)
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.012; ao.samples = 4
    dust = _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', 1.0, ao.outputs['AO']), 1.0, clamp=True)
    dn = _noise(nt, 60, 4, 0.6, co)
    dust = _math(nt, 'MULTIPLY', dust, _math(nt, 'ADD', dn.outputs['Fac'], 0.2))
    col = _mix(nt, _math(nt, 'MULTIPLY', dust, 0.8, clamp=True), col, (0.20, 0.18, 0.15))
    L.new(col, bs.inputs['Base Color'])
    rough = _fmix(nt, _math(nt, 'MAXIMUM', scr, dust), sheen, 0.75)
    L.new(rough, bs.inputs['Roughness'])
    bs.inputs['Specular IOR Level'].default_value = 0.5
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.12
    bump.inputs['Distance'].default_value = 0.0003
    fine = _noise(nt, 400, 3, 0.6, co)
    hb = _math(nt, 'SUBTRACT', fine.outputs['Fac'], _math(nt, 'MULTIPLY', scr, 0.4))
    L.new(hb, bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def mat_wood(name='ak_wood', seed=0.0):
    """Laminated birch stained red-brown, varnished, worn."""
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed, seed)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    co = mp.outputs['Vector']
    # laminate layers: thin bands across X (glue lines parallel to the side faces) with wobble
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
    wv.inputs['Scale'].default_value = 22.0
    wv.inputs['Distortion'].default_value = 3.0
    wv.inputs['Detail'].default_value = 3
    wv.inputs['Detail Scale'].default_value = 1.5
    L.new(co, wv.inputs['Vector'])
    grain = nt.nodes.new('ShaderNodeMapping'); grain.inputs['Scale'].default_value = (60, 3, 60)
    L.new(co, grain.inputs['Vector'])
    gn = _noise(nt, 4.0, 8, 0.65, grain.outputs['Vector'], 2.0)
    tone = _ramp(nt, [(0.0, (0.085, 0.022, 0.008)), (0.45, (0.17, 0.048, 0.014)), (1.0, (0.24, 0.085, 0.03))])
    f = _math(nt, 'ADD', _math(nt, 'MULTIPLY', wv.outputs['Fac'], 0.45), _math(nt, 'MULTIPLY', gn.outputs['Fac'], 0.55))
    L.new(f, tone.inputs['Fac'])
    edge = _edge_mask(nt, 0.002, 0.004, 0.08)
    blot = _noise(nt, 20, 4, 0.6, co)
    ew = _math(nt, 'MULTIPLY', edge, _math(nt, 'MULTIPLY', blot.outputs['Fac'], 1.6), clamp=True)
    col = _mix(nt, ew, tone.outputs['Color'], (0.32, 0.17, 0.08))
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.01; ao.samples = 4
    col = _mix(nt, _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', 1, ao.outputs['AO']), 0.5), col, (0.05, 0.035, 0.02))
    L.new(col, bs.inputs['Base Color'])
    L.new(_fmix(nt, ew, 0.32, 0.6), bs.inputs['Roughness'])
    bs.inputs['Coat Weight'].default_value = 0.25
    bs.inputs['Coat Roughness'].default_value = 0.25
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.05
    L.new(gn.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def mat_painted_steel(name, color, rough=0.5, wear=0.6, seed=0.0, rust=0.3):
    """Painted steel (mag, shell): paint with chipped edges showing dark steel, scuffs, dust."""
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 2, seed)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    co = mp.outputs['Vector']
    blot = _noise(nt, 9, 8, 0.62, co)
    fine = _noise(nt, 90, 6, 0.65, co)
    tone = _ramp(nt, [(0.3, tuple(c * 0.82 for c in color)), (0.72, tuple(min(1, c * 1.12) for c in color))])
    L.new(blot.outputs['Fac'], tone.inputs['Fac'])
    edge = _edge_mask(nt, 0.002, 0.004, 0.07)
    chip = _math(nt, 'MULTIPLY', edge, _math(nt, 'MULTIPLY', fine.outputs['Fac'], 2.2 * wear), clamp=True)
    chip = _math(nt, 'GREATER_THAN', chip, 0.6)
    # scuffs: stretched streak noise
    sm = nt.nodes.new('ShaderNodeMapping'); sm.inputs['Scale'].default_value = (60, 60, 4)
    L.new(co, sm.inputs['Vector'])
    sc = _noise(nt, 3.0, 4, 0.6, sm.outputs['Vector'])
    scuff = _math(nt, 'MULTIPLY', _math(nt, 'GREATER_THAN', sc.outputs['Fac'], 0.64), _math(nt, 'GREATER_THAN', blot.outputs['Fac'], 0.5))
    dark = (0.035, 0.032, 0.03)
    col = _mix(nt, _math(nt, 'MULTIPLY', scuff, 0.45), tone.outputs['Color'], tuple(c * 0.55 for c in color))
    col = _mix(nt, chip, col, dark)
    rn = _noise(nt, 30, 6, 0.7, co)
    rmask = _math(nt, 'MULTIPLY', _math(nt, 'GREATER_THAN', rn.outputs['Fac'], 0.62), rust)
    col = _mix(nt, rmask, col, (0.16, 0.06, 0.02))
    L.new(col, bs.inputs['Base Color'])
    L.new(_fmix(nt, chip, rough, 0.35), bs.inputs['Roughness'])
    L.new(_fmix(nt, chip, 0.0, 0.8), bs.inputs['Metallic'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.1
    bump.inputs['Distance'].default_value = 0.0004
    L.new(_math(nt, 'ADD', fine.outputs['Fac'], _math(nt, 'MULTIPLY', chip, -0.5)), bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def mat_copper(name='driving_band'):
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    co = tc.outputs['Object']
    n = _noise(nt, 40, 8, 0.65, co)
    tone = _ramp(nt, [(0.35, (0.30, 0.10, 0.045)), (0.65, (0.62, 0.30, 0.15))])
    L.new(n.outputs['Fac'], tone.inputs['Fac'])
    d = _noise(nt, 12, 6, 0.6, co)
    col = _mix(nt, _math(nt, 'GREATER_THAN', d.outputs['Fac'], 0.55), tone.outputs['Color'], (0.12, 0.08, 0.05))
    L.new(col, bs.inputs['Base Color'])
    bs.inputs['Metallic'].default_value = 0.9
    L.new(_fmix(nt, n.outputs['Fac'], 0.3, 0.55), bs.inputs['Roughness'])
    return m


def mat_canvas(name, color, seed=0.0):
    """Woven canvas/nylon webbing with dirt."""
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    co = tc.outputs['Object']
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 900
    wv.inputs['Distortion'].default_value = 0.5
    L.new(co, wv.inputs['Vector'])
    wv2 = nt.nodes.new('ShaderNodeTexWave'); wv2.bands_direction = 'Y'; wv2.inputs['Scale'].default_value = 900
    L.new(co, wv2.inputs['Vector'])
    weave = _math(nt, 'MULTIPLY', wv.outputs['Fac'], wv2.outputs['Fac'])
    blot = _noise(nt, 14, 8, 0.65, co)
    tone = _ramp(nt, [(0.3, tuple(c * 0.75 for c in color)), (0.7, tuple(min(1, c * 1.15) for c in color))])
    L.new(blot.outputs['Fac'], tone.inputs['Fac'])
    dn = _noise(nt, 6, 6, 0.6, co)
    dirt = _math(nt, 'MULTIPLY', _math(nt, 'GREATER_THAN', dn.outputs['Fac'], 0.58), 0.5)
    col = _mix(nt, dirt, tone.outputs['Color'], (0.07, 0.06, 0.045))
    col = _mix(nt, _math(nt, 'MULTIPLY', weave, 0.25), col, tuple(c * 0.7 for c in color))
    L.new(col, bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.88
    bs.inputs['Sheen Weight'].default_value = 0.3
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.25
    bump.inputs['Distance'].default_value = 0.0004
    L.new(weave, bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


def mat_simple(name, color, rough=0.5, metal=0.0):
    m, nt, bs, tc = _new_mat(name)
    bs.inputs['Base Color'].default_value = (*color, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    return m


def mat_rubber(name='radio_rubber', color=(0.018, 0.018, 0.019)):
    m, nt, bs, tc = _new_mat(name)
    L = nt.links
    co = tc.outputs['Object']
    n = _noise(nt, 200, 4, 0.6, co)
    bs.inputs['Base Color'].default_value = (*color, 1)
    L.new(_fmix(nt, n.outputs['Fac'], 0.55, 0.8), bs.inputs['Roughness'])
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.006
    col = _mix(nt, _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', 1, ao.outputs['AO']), 0.8), color, (0.12, 0.11, 0.09))
    L.new(col, bs.inputs['Base Color'])
    edge = _edge_mask(nt, 0.0012, 0.004, 0.08)
    col2 = _mix(nt, _math(nt, 'MULTIPLY', edge, 0.6), col, (0.09, 0.09, 0.09))
    L.new(col2, bs.inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.1
    L.new(n.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m


_MATS = {}


def _mat(key, fn):
    m = _MATS.get(key)
    if m is None or m.name not in bpy.data.materials:
        m = fn()
        _MATS[key] = m
    return m


# ------------------------------------------------------------------ rifle parts
# Material slots for rifles
STEEL, FURN, MAG, GRIP, DARK, GLASS = 0, 1, 2, 3, 4, 5


def _receiver(B, model):
    """Stamped receiver body, trunnion, rivets, dust cover with ribs, trigger group pins."""
    akm = model == 'akm'
    W = 0.0285
    # receiver body (side walls + bottom), z -0.042..+0.010
    specs = []
    for y in np.linspace(0.0, 0.243, 7):
        specs.append((y, 0, -0.016, W, 0.052, 0.0015, 0.004))
    B.loft(y_rings(specs, 0.0008), STEEL)
    # front trunnion bulge (slightly wider, front of receiver)
    B.loft(y_rings([(0.200, 0, -0.012, W + 0.0012, 0.044, 0.002, 0.004), (0.243, 0, -0.012, W + 0.0012, 0.044, 0.002, 0.004)], 0.0008), STEEL)
    # rear trunnion block at the tang
    B.loft(y_rings([(-0.002, 0, -0.016, W + 0.001, 0.05, 0.002, 0.004), (0.018, 0, -0.016, W + 0.001, 0.05, 0.002, 0.004)], 0.0008), STEEL)
    # magazine well lip under the receiver
    B.loft(y_rings([(0.118, 0, -0.0435, W - 0.002, 0.006, 0.001, 0.001), (0.176, 0, -0.0435, W - 0.002, 0.006, 0.001, 0.001)], 0.0006), STEEL)
    # dust cover: arched top, ribs at the rear, rear button for the recoil spring guide
    dc = []
    ys = np.linspace(0.004, 0.232, 58)
    ribs = [0.035, 0.050, 0.065, 0.080] if not akm else [0.030, 0.045, 0.060, 0.075, 0.180, 0.195]
    for y in ys:
        bump = sum(math.exp(-((y - r) / 0.0035) ** 2) for r in ribs) * 0.0012
        front = 1.0 if y < 0.22 else 1 - (y - 0.22) / 0.012 * 0.35
        dc.append((y, 0, 0.0115 + bump * 0.5, W + 0.0024 + bump * 2, (0.026 + bump) * front, 0.0135 + bump, 0.0008))
    B.loft(y_rings(dc, 0.0008), STEEL)
    # recoil spring guide button through the rear of the dust cover
    B.loft(lathe_rings([(0, -0.004), (0.0032, -0.004), (0.0036, -0.002), (0.0036, 0.006)], 12, center=(0, 0, 0.012)), STEEL)
    # ejection port edge (dark slot on the right) and bolt carrier
    B.loft(y_rings([(0.105, 0.0136, 0.003, 0.0018, 0.012, 0.0005, 0.0005), (0.170, 0.0136, 0.003, 0.0018, 0.012, 0.0005, 0.0005)], 0.0004), DARK)
    # charging handle on the right, bolt carrier front
    ch = lathe_rings([(0, 0.0), (0.0034, 0.0), (0.0034, 0.020), (0.0055, 0.024), (0.0065, 0.030), (0.0055, 0.036), (0, 0.037)], 12,
                     center=(0.0130, 0.205, 0.004), axis='X')
    B.loft(ch, STEEL)
    # charging handle slot rail along the receiver right side
    B.loft(y_rings([(0.170, 0.0146, 0.004, 0.0016, 0.006, 0.0005, 0.0005), (0.240, 0.0146, 0.004, 0.0016, 0.006, 0.0005, 0.0005)], 0.0003), STEEL)
    # selector lever (right side): long flat plate with finger tab
    sel = [(0.020, 0.012), (0.032, 0.0135), (0.140, 0.0105), (0.162, 0.0105), (0.165, 0.004), (0.150, -0.002),
           (0.135, 0.004), (0.035, 0.004), (0.020, 0.002), (0.015, 0.007)]
    extrude_yz(B, sel, 0.0142, 0.0163, STEEL, 0.0004)
    # pivot boss of the selector
    B.loft(lathe_rings([(0, 0), (0.005, 0), (0.0055, 0.0018), (0.004, 0.0028), (0, 0.003)], 14, center=(0.0142, 0.025, 0.007), axis='X'), STEEL)
    # rivets: front and rear trunnion patterns, both sides
    rivets = [(0.008, -0.030), (0.008, -0.004), (0.014, -0.018),
              (0.205, -0.030), (0.205, -0.004), (0.222, -0.030), (0.222, -0.004), (0.235, -0.018)]
    pins = [(0.052, -0.028), (0.074, -0.028), (0.099, -0.030)]  # trigger group axis pins (hammer, trigger, retarder)
    for side in (1, -1):
        x0 = side * W / 2
        for (y, z) in rivets:
            prof = [(0, 0), (0.0024, 0), (0.0021, 0.0007), (0.0012, 0.0011), (0, 0.0012)]
            r = lathe_rings([(a, side * b) for a, b in prof], 10, center=(x0, y, z), axis='X')
            B.loft(r, STEEL)
        for (y, z) in pins:
            prof = [(0, 0), (0.0026, 0), (0.0026, 0.0008), (0, 0.0008)]
            B.loft(lathe_rings([(a, side * b) for a, b in prof], 10, center=(x0, y, z), axis='X'), STEEL)
        if akm:
            # magazine guide dimple above the magwell: shallow raised frame around a flat (reads as a stamping)
            sweep_yz(B, [(0.128, -0.031), (0.128, -0.015), (0.165, -0.015), (0.165, -0.031), (0.128, -0.031)],
                     0.0008, 0.0016, 0.0003, x0 + side * 0.0003, STEEL)
    # 'shepherd's crook' axis pin retaining spring on the left side
    crook = [(0.050, -0.028), (0.058, -0.031), (0.090, -0.031), (0.099, -0.030), (0.104, -0.026), (0.099, -0.022)]
    tube(B, [(-W / 2 - 0.0008, y, z) for y, z in crook], 0.0008, STEEL, 6)
    # trigger guard (bar along a path) and trigger
    guard = [(0.060, -0.042), (0.062, -0.058), (0.072, -0.067), (0.098, -0.067), (0.112, -0.060), (0.120, -0.048), (0.125, -0.043)]
    sweep_yz(B, smooth_path(np.c_[np.zeros(len(guard)), guard][:, 1:].tolist() and
                            np.array([[0, y, z] for y, z in guard]), 2)[:, 1:], 0.010, 0.0035, 0.001, 0, STEEL)
    trig = [(0.087, -0.040), (0.088, -0.048), (0.085, -0.056), (0.080, -0.060)]
    sweep_yz(B, smooth_path(np.array([[0, y, z] for y, z in trig]), 2)[:, 1:], 0.006, 0.004, 0.0012, 0, STEEL)
    # magazine catch paddle in front of the trigger guard
    extrude_yz(B, [(0.112, -0.042), (0.118, -0.042), (0.118, -0.056), (0.113, -0.058), (0.109, -0.054)], -0.006, 0.006, STEEL, 0.0006)


def _barrel_parts(B, model, gp25):
    akm = model == 'akm'
    # rear sight base: ramp on the front trunnion
    rs = []
    for y in np.linspace(0.236, 0.300, 9):
        t = (y - 0.236) / 0.064
        top = 0.022 + 0.010 * math.sin(min(1, t * 1.6) * math.pi / 2)
        rs.append((y, 0, (top - 0.012) / 2, 0.030 - 0.004 * t, top + 0.012, 0.004, 0.003))
    B.loft(y_rings(rs, 0.001), STEEL)
    # rear sight leaf lying back over the dust cover, with notch block and slider
    leaf = [(0.214, 0.0318), (0.296, 0.0338), (0.296, 0.0360), (0.214, 0.0340)]
    extrude_yz(B, leaf, -0.008, 0.008, STEEL, 0.0004)
    extrude_yz(B, [(0.212, 0.031), (0.220, 0.031), (0.220, 0.0395), (0.212, 0.0395)], -0.008, -0.0012, STEEL, 0.0004)
    extrude_yz(B, [(0.212, 0.031), (0.220, 0.031), (0.220, 0.0395), (0.212, 0.0395)], 0.0012, 0.008, STEEL, 0.0004)
    B.loft(y_rings([(0.250, 0, 0.0352, 0.0185, 0.007, 0.0012, 0.0012), (0.262, 0, 0.0352, 0.0185, 0.007, 0.0012, 0.0012)], 0.0006), STEEL)
    # barrel
    br = 0.0095 if not akm else 0.0105
    prof = [(0.0, 0.232), (br + 0.003, 0.232), (br + 0.003, 0.30), (br, 0.31), (br, 0.46), (br - 0.0012, 0.47),
            (br - 0.0012, 0.62), (0.0, 0.62)]
    B.loft(lathe_rings(prof, 20), STEEL)
    # gas block (AK-74: 90 degree, AKM: 45 degree with sloped front)
    gy0, gy1 = 0.452, 0.493
    B.loft(lathe_rings([(0, gy0 - 0.001), (0.0135, gy0), (0.0140, gy0 + 0.002), (0.014, gy1 - 0.002), (0.0135, gy1), (0, gy1 + 0.001)], 22), STEEL)
    if akm:
        bridge = [(gy0, 0.0), (gy0, 0.026), (gy1 - 0.012, 0.026), (gy1, 0.008), (gy1, 0.0)]
    else:
        bridge = [(gy0, 0.0), (gy0, 0.028), (gy1 - 0.004, 0.028), (gy1, 0.022), (gy1, 0.0)]
    extrude_yz(B, bridge, -0.0105, 0.0105, STEEL, 0.0012)
    # gas cylinder front with the gas tube going back into the upper handguard
    B.loft(lathe_rings([(0.0, 0.440), (0.0115, 0.440), (0.0115, gy1 - 0.004), (0.010, gy1 + 0.001), (0.0, gy1 + 0.002)], 18,
                       center=(0, 0, 0.023)), STEEL)
    B.loft(lathe_rings([(0.0, 0.290), (0.0108, 0.290), (0.0108, 0.445), (0.0, 0.445)], 18, center=(0, 0, 0.023)), STEEL)
    # front sling loop (left side of the gas block): D loop lying in XY
    loop = [(-0.010, gy0 + 0.006), (-0.019, gy0 + 0.004), (-0.023, gy0 + 0.012), (-0.023, gy1 - 0.012),
            (-0.019, gy1 - 0.004), (-0.010, gy1 - 0.006)]
    tube(B, smooth_path(np.array([(x, y, -0.004) for x, y in loop]), 2), 0.0017, STEEL, 8)
    # front sight block
    fy0, fy1 = 0.566, 0.602
    B.loft(lathe_rings([(0, fy0 - 0.001), (0.0128, fy0), (0.0132, fy0 + 0.002), (0.0132, fy1 - 0.002), (0.0128, fy1), (0, fy1 + 0.001)], 22), STEEL)
    tower = [(fy0 + 0.004, 0.0), (fy0 + 0.008, 0.024), (fy1 - 0.003, 0.024), (fy1, 0.0)]
    extrude_yz(B, tower, -0.009, 0.009, STEEL, 0.0012)
    # protective ears (hood) and the post
    for s in (1, -1):
        ear = [(fy0 + 0.010, 0.018), (fy0 + 0.012, 0.046), (fy1 - 0.005, 0.047), (fy1 - 0.003, 0.018)]
        extrude_yz(B, ear, s * 0.0062, s * 0.0102, STEEL, 0.0006)
    B.loft(lathe_rings([(0, 0.0), (0.0034, 0.0), (0.0034, 0.004), (0.0015, 0.0075), (0.0015, 0.021), (0.0, 0.022)], 12,
                       center=(0, fy0 + 0.017, 0.022), axis='Z'), STEEL)
    # bayonet lug under the front sight block
    extrude_yz(B, [(fy0 - 0.004, -0.012), (fy1 - 0.004, -0.012), (fy1 - 0.004, -0.019), (fy0 - 0.004, -0.019)], -0.005, 0.005, STEEL, 0.0008)
    if not gp25:
        # cleaning rod: under the barrel from the front sight block into the lower handguard
        B.loft(lathe_rings([(0, 0.330), (0.0030, 0.331), (0.0030, 0.598), (0.0045, 0.600), (0.0045, 0.607), (0.0, 0.608)], 10,
                           center=(0, 0, -0.0175)), STEEL)
    # muzzle device
    if akm:
        # slant compensator: cylinder with the front cut away on the lower left, one big port
        ring_pts = 24
        rings = []
        for y in (0.598, 0.602, 0.630):
            rings.append(lathe_rings([(0.0108, y)], ring_pts)[0])
        a = np.linspace(0, 2 * math.pi, ring_pts, endpoint=False)
        front = rings[-1].copy()
        front[:, 1] = 0.636 - 0.010 * np.clip(np.cos(a - math.radians(200)), 0, 1)
        rings.append(front)
        inner = front.copy(); inner[:, 0] *= 0.55; inner[:, 2] *= 0.55; inner[:, 1] -= 0.002
        rings.append(inner)
        rings.insert(0, lathe_rings([(0.0095, 0.597)], ring_pts)[0])
        B.loft(rings, STEEL)
        B.loft(lathe_rings([(0.0062, 0.62), (0.0062, 0.633), (0.0, 0.633)], 16), DARK)
        # thread protector look: front sight detent pin
        B.loft(lathe_rings([(0, 0.0), (0.0016, 0.0), (0.0016, 0.004), (0, 0.004)], 8, center=(0, fy1 - 0.01, 0.0125), axis='Z'), STEEL)
    else:
        mb = [(0.0, 0.589), (0.0105, 0.589), (0.0122, 0.592), (0.0122, 0.668), (0.0112, 0.672), (0.0065, 0.672), (0.0065, 0.664), (0.0, 0.664)]
        sub = Builder()
        sub.loft(lathe_rings(mb, 28), STEEL)

        def cuts(C):
            # two lateral windows of the expansion chamber
            for s in (1, -1):
                prof = [(0.636, -0.0055), (0.654, -0.0055), (0.656, 0.0055), (0.636, 0.0055)]
                extrude_yz(C, prof, s * 0.004, s * 0.02, DARK)
            # three vent holes on top (offset to the right), anti-climb
            for i, y in enumerate((0.606, 0.614, 0.622)):
                C.loft(lathe_rings([(0.0, 0.0), (0.0018, 0.0), (0.0018, 0.02), (0.0, 0.02)], 10, center=(0, y, 0.002), axis='Z'), DARK)
            # front face notch (the 'V' cut at the front underside)
            C.loft(lathe_rings([(0, 0.0), (0.0035, 0.0), (0.0035, 0.03), (0, 0.03)], 12, center=(0, 0.666, -0.022), axis='Z'), DARK)
        boolean(sub, cuts)
        for f in sub.bm.faces:
            # newly cut faces inside: darker
            c = f.calc_center_median()
            if c.x * c.x + c.z * c.z < 0.0110 ** 2:
                f.material_index = DARK
        B.add_bm(sub.bm)
        sub.bm.free()
        # inner bore shadow
        B.loft(lathe_rings([(0.0062, 0.635), (0.0062, 0.667), (0.0, 0.667)], 16), DARK)


def _handguards(B, model, furniture):
    wood = furniture == 'wood'
    # lower handguard around the barrel, y 0.243..0.432
    specs = []
    for y in np.linspace(0.243, 0.432, 14):
        t = (y - 0.243) / 0.189
        w = 0.045 - 0.003 * t
        if wood:
            w += 0.0055 * math.sin(min(1, max(0, (t - 0.1) / 0.8)) * math.pi)  # finger swells
        h = 0.040 - 0.002 * t
        specs.append((y, 0, -0.0125, w, h, 0.009, 0.011))
    B.loft(y_rings(specs, 0.0015), FURN)
    if not wood:
        # AK-74M style ribs along the lower handguard (three per side) and two under it
        for s in (1, -1):
            for z in (-0.020, -0.012, -0.004):
                x = s * 0.0222
                B.loft(y_rings([(0.268, x, z, 0.0022, 0.0026, 0.0009, 0.0009), (0.405, x, z, 0.0022, 0.0026, 0.0009, 0.0009)], 0.0012), FURN)
    # handguard retainer (steel band) and its lever on the right
    B.loft(y_rings([(0.430, 0, -0.0125, 0.0425, 0.0405, 0.0095, 0.011), (0.446, 0, -0.0125, 0.0425, 0.0405, 0.0095, 0.011)], 0.0008), STEEL)
    extrude_yz(B, [(0.428, 0.004), (0.446, 0.004), (0.446, 0.0), (0.430, -0.003)], 0.0212, 0.0232, STEEL, 0.0004)
    # rear handguard ferrule at the receiver
    B.loft(y_rings([(0.236, 0, -0.0125, 0.040, 0.037, 0.008, 0.010), (0.246, 0, -0.0125, 0.040, 0.037, 0.008, 0.010)], 0.0006), STEEL)
    # upper handguard over the gas tube
    us = []
    for y in np.linspace(0.300, 0.442, 10):
        t = (y - 0.300) / 0.142
        us.append((y, 0, 0.0215, 0.0335 - 0.002 * t, 0.022, 0.0125, 0.004))
    B.loft(y_rings(us, 0.0015), FURN)
    if not wood:
        for z in (0.024, 0.029):
            for s in (1, -1):
                B.loft(y_rings([(0.315, s * 0.0158, z, 0.0016, 0.0018, 0.0007, 0.0007), (0.428, s * 0.0158, z, 0.0016, 0.0018, 0.0007, 0.0007)], 0.0008), FURN)
    # upper handguard rear: gas tube lock lever on the right of the rear sight block
    extrude_yz(B, [(0.290, 0.020), (0.302, 0.020), (0.302, 0.026), (0.290, 0.028)], 0.0145, 0.0172, STEEL, 0.0004)


def _pistol_grip(B):
    top = np.array([0.036, -0.040])
    bot = np.array([0.000, -0.148])
    path = np.array([[0, *lerp(top, bot, t)] for t in np.linspace(0, 1, 10)])
    secs = []
    for i, t in enumerate(np.linspace(0, 1, 10)):
        w = 0.0255 + 0.004 * math.sin(t * math.pi) + 0.002 * t
        d = 0.036 + 0.006 * math.sin(t * math.pi * 0.9)
        sec = rr(w, d, 0.010, 0.010, 3)
        secs.append(sec)
    # sections are in (side=X, normal) where normal ~ forward/back
    rings = frame_rings(path, secs, side=(1, 0, 0))
    # bevelled bottom
    last = rings[-1]
    c = last.mean(0)
    tdir = (path[-1] - path[-2]); tdir /= np.linalg.norm(tdir)
    rings.append(c + (last - c) * 0.82 + tdir * 0.003)
    B.loft(rings, GRIP)
    # grip screw head at the bottom
    B.loft(lathe_rings([(0, 0), (0.004, 0), (0.004, 0.0012), (0, 0.0013)], 10, center=tuple(path[-1] + tdir * 0.003), axis='Z'), STEEL)
    return path


def _stock(B, furniture):
    """Fixed buttstock with butt plate and rear sling loop. Returns the sling loop centre."""
    L = 0.270
    specs = []
    for y in np.linspace(-0.003, -L + 0.006, 12):
        t = -y / L
        top = 0.011 - 0.036 * t ** 1.1
        bot = -0.042 - 0.110 * t ** 0.95
        w = 0.030 + 0.012 * t ** 0.7
        specs.append((y, 0, (top + bot) / 2, w, top - bot, 0.012 * (0.6 + 0.4 * t), 0.008))
    sub = Builder()
    sub.loft(y_rings(specs, 0.0015), FURN)
    if furniture != 'wood':
        # side lightening slot of the polymer stock, both sides
        def slot(C):
            for s in (1, -1):
                pts = []
                for i in range(24):
                    a = 2 * math.pi * i / 24
                    y = -0.150 + 0.072 * math.cos(a)
                    z = -0.044 - 0.040 * ((-y) / L) + 0.0085 * math.sin(a)
                    pts.append((y, z))
                prof = np.array(pts)
                prof = prof[::-1] if s > 0 else prof
                xs = s * 0.0215
                extrude_yz(C, prof, xs - s * 0.0045, xs + s * 0.01, FURN)
        boolean(sub, slot)
    B.add_bm(sub.bm)
    sub.bm.free()
    # steel butt plate
    t = 1.0
    top, bot = 0.011 - 0.036, -0.042 - 0.110
    by = -L
    B.loft(y_rings([(by + 0.0065, 0, (top + bot) / 2, 0.0425, top - bot + 0.0005, 0.0115, 0.008),
                    (by, 0, (top + bot) / 2, 0.0425, top - bot + 0.0005, 0.0115, 0.008)], 0.0008), STEEL)
    # trap door hinge line on the plate
    B.loft(y_rings([(by - 0.0006, 0, (top + bot) / 2 + 0.018, 0.024, 0.032, 0.006, 0.006), (by + 0.001, 0, (top + bot) / 2 + 0.018, 0.024, 0.032, 0.006, 0.006)], 0.0004), STEEL)
    # tang screws through the stock top and bottom
    for (y, z) in ((-0.030, 0.0105 - 0.004), (-0.020, -0.050)):
        B.loft(lathe_rings([(0, 0), (0.0035, 0), (0.0035, 0.0012), (0, 0.0013)], 10, center=(0.0, y, z), axis='X'), STEEL)
    # steel tang strips at the receiver
    B.loft(y_rings([(0.0, 0, 0.0115, 0.012, 0.003, 0.001, 0.001), (-0.045, 0, 0.0085, 0.012, 0.003, 0.001, 0.001)], 0.0005), STEEL)
    # rear sling loop on the left side near the butt
    ly = -0.218
    tt = -ly / L
    zc = ((0.011 - 0.036 * tt ** 1.1) + (-0.042 - 0.110 * tt ** 0.95)) / 2 + 0.010
    wx = (0.030 + 0.012 * tt ** 0.7) / 2
    B.loft(y_rings([(ly - 0.012, -wx - 0.0006, zc, 0.0022, 0.012, 0.0009, 0.0009), (ly + 0.012, -wx - 0.0006, zc, 0.0022, 0.012, 0.0009, 0.0009)], 0.0006), STEEL)
    loop = [(-wx, ly - 0.009), (-wx - 0.006, ly - 0.010), (-wx - 0.010, ly - 0.004), (-wx - 0.010, ly + 0.004),
            (-wx - 0.006, ly + 0.010), (-wx, ly + 0.009)]
    tube(B, smooth_path(np.array([(x, y, zc) for x, y in loop]), 2), 0.0017, STEEL, 8)
    return Vector((-wx - 0.007, ly, zc))


def _magazine(B, model, kind):
    """Curved box magazine hanging from the magwell. kind: 'polymer' or 'steel'."""
    akm = model == 'akm'
    R = 0.36 if not akm else 0.30
    length = 0.205 if not akm else 0.215
    # arc in YZ: starts at the magwell (y=0.147, z=-0.040), tangent down, curving forward
    c = np.array([0.147 + R, -0.040])
    n = 22
    ang = np.linspace(math.pi, math.pi + length / R, n)
    path = np.array([[0, c[0] + R * math.cos(a), c[1] + R * math.sin(a)] for a in ang])
    path[:, 1] = 2 * 0.147 - path[:, 1] + 0  # mirror so the curve goes forward (+Y) when going down
    path[:, 1] = 0.147 + (0.147 - path[:, 1])
    # cross sections: width along X, depth fore-aft, growing toward the bottom
    W = 0.0265 if not akm else 0.0295
    secs = []
    for i in range(n):
        t = i / (n - 1)
        d = 0.054 + 0.012 * t
        secs.append(rr(W, d, 0.004, 0.004, 2))
    rings = frame_rings(path, secs, side=(1, 0, 0))
    # top: stepped feed lips
    tdir = path[1] - path[0]; tdir /= np.linalg.norm(tdir)
    top = rings[0]; cc = top.mean(0)
    rings.insert(0, cc + (top - cc) * np.array([0.7, 0.9, 0.9]) - tdir * 0.006)
    mat = MAG
    B.loft(rings, mat)
    # floor plate
    bdir = path[-1] - path[-2]; bdir /= np.linalg.norm(bdir)
    last = path[-1]
    fp = frame_rings(np.array([last - bdir * 0.002, last + bdir * 0.004]),
                     [rr(W + 0.0025, 0.054 + 0.012 + 0.006, 0.003, 0.003, 2)] * 2, side=(1, 0, 0))
    c1 = fp[1].mean(0)
    fp.append(c1 + (fp[1] - c1) * 0.85 + bdir * 0.0015)
    B.loft(fp, mat)
    # front lug and rear catch at the top
    nvec = np.cross(tdir, (1, 0, 0))
    top_c = path[0]
    for off, ln in ((0.031, 0.010), (-0.030, 0.006)):
        p = top_c + nvec * off * 0 + np.array([0, -off if False else 0, 0])
    extrude_yz(B, [(0.170, -0.040), (0.178, -0.040), (0.178, -0.046), (0.170, -0.050)], -0.006, 0.006, mat, 0.0006)
    # side ribs
    if kind == 'steel':
        # stamped transverse ribs along the side panels
        for s in (1, -1):
            for i in range(3, n - 2, 2):
                p = path[i]
                t2 = path[i + 1] - path[i - 1]; t2 /= np.linalg.norm(t2)
                nn = np.cross(t2, (1, 0, 0))
                d = 0.054 + 0.012 * i / (n - 1)
                a = p + nn * (d * 0.32) + np.array([s * (W / 2 + 0.0003), 0, 0])
                b = p - nn * (d * 0.32) + np.array([s * (W / 2 + 0.0003), 0, 0])
                tube(B, [a, (a + b) / 2, b], 0.0011, mat, 6)
        # rear spine reinforcement
        rp = np.array([p for p in path])
        secs2 = []
        sp = []
        for i in range(n):
            t = i / (n - 1)
            d = 0.054 + 0.012 * t
            t2 = path[min(i + 1, n - 1)] - path[max(i - 1, 0)]; t2 /= np.linalg.norm(t2)
            nn = np.cross(t2, (1, 0, 0))
            sp.append(path[i] + nn * (d / 2 - 0.004))
        tube(B, sp[1:], 0.003, mat, 8)
    else:
        # polymer: raised rear spine and two reinforcing ribs on each side near the top
        sp = []
        for i in range(n):
            t = i / (n - 1)
            d = 0.054 + 0.012 * t
            t2 = path[min(i + 1, n - 1)] - path[max(i - 1, 0)]; t2 /= np.linalg.norm(t2)
            nn = np.cross(t2, (1, 0, 0))
            sp.append(path[i] + nn * (d / 2 - 0.0035))
        secs3 = [rr(W + 0.0022, 0.009, 0.002, 0.002, 2)] * len(sp)
        B.loft(frame_rings(np.array(sp), secs3, side=(1, 0, 0)), mat)
        for s in (1, -1):
            for k in (3, 6):
                p = path[k]
                t2 = path[k + 1] - path[k - 1]; t2 /= np.linalg.norm(t2)
                nn = np.cross(t2, (1, 0, 0))
                a = p + nn * 0.022 + np.array([s * W / 2, 0, 0])
                b = p - nn * 0.022 + np.array([s * W / 2, 0, 0])
                tube(B, [a, b], 0.0009, mat, 6)
    return path


def _gp25(B):
    """GP-25 underbarrel grenade launcher, mounted under the handguard (axis z = -0.062)."""
    zc = -0.064
    # barrel tube with rifling-dark bore
    B.loft(lathe_rings([(0.0, 0.322), (0.0225, 0.322), (0.0240, 0.326), (0.0240, 0.505), (0.0225, 0.510), (0.0205, 0.510),
                        (0.0205, 0.500), (0.0, 0.499)], 26, center=(0, 0, zc)), STEEL)
    B.loft(lathe_rings([(0.0205, 0.5085), (0.0205, 0.42), (0.0, 0.42)], 20, center=(0, 0, zc)), DARK)
    # mounting bracket up to the barrel / handguard retainer
    extrude_yz(B, [(0.425, -0.030), (0.505, -0.030), (0.505, -0.045), (0.425, -0.045)], -0.009, 0.009, STEEL, 0.0012)
    extrude_yz(B, [(0.470, -0.010), (0.500, -0.010), (0.500, -0.030), (0.470, -0.030)], -0.007, 0.007, STEEL, 0.001)
    # receiver/trigger body behind the tube
    body = []
    for y in np.linspace(0.240, 0.330, 6):
        body.append((y, 0, -0.066, 0.040, 0.048, 0.006, 0.008))
    B.loft(y_rings(body, 0.0015), STEEL)
    # top rail to the rifle
    extrude_yz(B, [(0.250, -0.034), (0.330, -0.034), (0.330, -0.044), (0.250, -0.044)], -0.012, 0.012, STEEL, 0.001)
    # grip of the launcher (separate, under the body) and its trigger guard
    path = np.array([[0, 0.268, -0.088], [0, 0.262, -0.120], [0, 0.257, -0.150]])
    secs = [rr(0.028, 0.032, 0.009, 0.009, 3)] * 3
    rings = frame_rings(path, secs, side=(1, 0, 0))
    c = rings[-1].mean(0)
    rings.append(c + (rings[-1] - c) * 0.8 + np.array([0, -0.001, -0.003]))
    B.loft(rings, GRIP)
    guard = [(0.282, -0.090), (0.286, -0.102), (0.298, -0.106), (0.312, -0.100), (0.318, -0.090)]
    sweep_yz(B, smooth_path(np.array([[0, y, z] for y, z in guard]), 2)[:, 1:], 0.008, 0.003, 0.001, 0, STEEL)
    sweep_yz(B, [(0.295, -0.090), (0.296, -0.097), (0.292, -0.101)], 0.005, 0.003, 0.001, 0, STEEL)
    # quadrant sight on the left side
    extrude_yz(B, [(0.300, -0.040), (0.345, -0.040), (0.345, -0.012), (0.330, -0.004), (0.300, -0.010)], -0.0215, -0.0235, STEEL, 0.0005)
    B.loft(lathe_rings([(0, 0), (0.007, 0), (0.007, 0.004), (0, 0.004)], 14, center=(-0.0235, 0.325, -0.024), axis='X'), STEEL)
    # safety lever on the left of the body
    extrude_yz(B, [(0.300, -0.062), (0.318, -0.060), (0.318, -0.066), (0.300, -0.068)], -0.0205, -0.0225, STEEL, 0.0004)
    # rubber recoil pad (GP-25 comes with a stock pad; omitted: not used in the field photos)


RIFLES = {
    'ak74': {'mag': {'black_polymer': ('black_polymer', 'polymer'), 'plum_polymer': ('bakelite', 'polymer'),
                     'green_polymer': ('black_polymer', 'polymer'), 'wood': ('bakelite', 'polymer')}},
    'akm': {'mag': {'black_polymer': ('steel_grey', 'steel'), 'plum_polymer': ('bakelite', 'polymer'),
                    'green_polymer': ('steel_green', 'steel'), 'wood': ('steel_grey', 'steel')}},
}


def _rifle_mats(model, furniture, seed=0.0):
    steel = _mat('steel', lambda: mat_steel('gun_steel', seed=seed))
    if furniture == 'wood':
        furn = _mat('wood', lambda: mat_wood('ak_wood_laminate', seed))
        grip = _mat('poly_bakelite', lambda: mat_polymer('ak_grip_bakelite', FURNITURE['bakelite'], 0.38, seed))
    else:
        furn = _mat('poly_' + furniture, lambda: mat_polymer('ak_' + furniture, FURNITURE[furniture], 0.42, seed))
        grip = furn
    mcol, mkind = RIFLES[model]['mag'][furniture]
    if mkind == 'polymer':
        mag = _mat('poly_' + mcol, lambda: mat_polymer('ak_mag_' + mcol, FURNITURE[mcol], 0.38, seed + 1))
    elif mcol == 'steel_green':
        mag = _mat('mag_green', lambda: mat_painted_steel('akm_mag_green', (0.065, 0.075, 0.058), 0.5, 0.9, seed, 0.15))
    else:
        mag = _mat('mag_grey', lambda: mat_painted_steel('akm_mag_grey', (0.035, 0.036, 0.036), 0.5, 1.0, seed, 0.2))
    dark = _mat('dark', lambda: mat_simple('gun_bore_dark', (0.006, 0.006, 0.006), 0.6, 0.3))
    glass = _mat('dark', lambda: mat_simple('gun_bore_dark', (0.006, 0.006, 0.006), 0.6, 0.3))
    return [steel, furn, mag, grip, dark, glass], mkind


def _empty(name, coll, parent, loc, rot=None, size=0.03):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'ARROWS'
    e.empty_display_size = size
    coll.objects.link(e)
    e.parent = parent
    m = Matrix.Translation(Vector(loc))
    if rot is not None:
        m = m @ rot.to_4x4()
    e.matrix_parent_inverse = Matrix.Identity(4)
    e.matrix_basis = m
    return e


def make_rifle(name, coll, model='ak74', furniture='black_polymer', gp25=False, seed=0.0):
    """Build an AK-74 or AKM at the origin (see module docstring for the frame). Returns the object."""
    B = Builder()
    _receiver(B, model)
    _barrel_parts(B, model, gp25)
    _handguards(B, model, furniture)
    gpath = _pistol_grip(B)
    rear_loop = _stock(B, furniture)
    mats, mkind = _rifle_mats(model, furniture, seed)
    _magazine(B, model, mkind)
    if gp25:
        _gp25(B)
    ob = B.to_object(name, coll, mats)
    ob['model'] = model
    ob['furniture'] = furniture
    ob['gp25'] = bool(gp25)
    # attachment empties
    g0, g1 = Vector(gpath[0]), Vector(gpath[-1])
    gmid = g0.lerp(g1, 0.45)
    gax = (g1 - g0).normalized()             # down the grip
    zax = -gax
    yax = Vector((0, 1, 0)) - zax * zax.y
    yax.normalize()
    xax = yax.cross(zax)
    grot = Matrix((xax, yax, zax)).transposed()
    muzzle = 0.672 if model == 'ak74' else 0.636
    pts = {
        'grip_R': (tuple(gmid), grot),
        'grip_L': ((0.0, 0.345, -0.015), None),
        'trigger': ((0.0, 0.086, -0.052), None),
        'sling_front': ((-0.021, 0.4725, -0.004), None),
        'sling_rear': (tuple(rear_loop), None),
        'muzzle': ((0.0, muzzle, 0.0), None),
        'butt': ((0.0, -0.27, -0.072), None),
    }
    for k, (loc, rot) in pts.items():
        e = _empty(f'{name}_{k}', coll, ob, loc, rot)
        e['attach'] = k
        ob[k] = list(loc)
    return ob


# ------------------------------------------------------------------ slings

SLING_W = 0.034
SLING_T = 0.0028


def strap_mesh(B, path, normals, w=SLING_W, t=SLING_T, mat=0):
    """Flat strap along a path; normals = per-point vector the strap's face points to."""
    path = np.asarray(path, float)
    normals = np.asarray(normals, float)
    tan = np.gradient(path, axis=0)
    tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-12
    sec = rr(w, t, t * 0.45, t * 0.45, 1)
    rings = []
    for p, tn, nm in zip(path, tan, normals):
        nm = nm - tn * np.dot(nm, tn)
        nm /= np.linalg.norm(nm) + 1e-12
        side = np.cross(nm, tn)
        rings.append(p + sec[:, :1] * side + sec[:, 1:2] * nm)
    B.loft(rings, mat)


def _buckle(B, p, tangent, normal, mat):
    tangent = np.asarray(tangent, float); tangent /= np.linalg.norm(tangent)
    normal = np.asarray(normal, float)
    normal = normal - tangent * np.dot(normal, tangent); normal /= np.linalg.norm(normal)
    side = np.cross(normal, tangent)
    w = SLING_W / 2 + 0.003
    l = 0.012
    pts = [p + side * w + tangent * l, p - side * w + tangent * l, p - side * w - tangent * l, p + side * w - tangent * l]
    pts = [q + normal * 0.002 for q in pts]
    # closed rectangular wire frame with a centre bar
    ring = np.array(pts)
    _tube_closed(B, ring, 0.0013, mat)
    tube(B, [p + side * w + normal * 0.002, p - side * w + normal * 0.002], 0.0011, mat, 6)


def _tube_closed(B, pts, r, mat):
    pts = np.asarray(pts, float)
    dense = []
    for a, b in zip(pts, np.roll(pts, -1, 0)):
        for t in np.linspace(0, 1, 4, endpoint=False):
            dense.append(a + (b - a) * t)
    tube(B, np.array(dense), r, mat, 6, closed=True)


def _sling_mats(color):
    col = {'tan': (0.30, 0.22, 0.12), 'olive': (0.07, 0.075, 0.04), 'black': (0.02, 0.02, 0.02)}.get(color, (0.30, 0.22, 0.12))
    return [_mat('sling_' + str(color), lambda: mat_canvas('sling_' + str(color), col)),
            _mat('steel', lambda: mat_steel('gun_steel'))]


def catenary(a, b, length, n=40, down=(0, 0, -1)):
    """Approximate hanging strap between a and b (parabola with the given length)."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    down = np.asarray(down, float); down /= np.linalg.norm(down)
    chord = np.linalg.norm(b - a)
    if length <= chord * 1.001:
        return np.array([a + (b - a) * t for t in np.linspace(0, 1, n)])
    lo, hi = 0.0, length
    for _ in range(40):
        s = (lo + hi) / 2
        pts = np.array([a + (b - a) * t + down * s * 4 * t * (1 - t) for t in np.linspace(0, 1, n)])
        L = np.linalg.norm(np.diff(pts, axis=0), axis=1).sum()
        if L > length:
            hi = s
        else:
            lo = s
    return pts


def _strap_normals_hanging(path, down):
    """Normals for a hanging strap: the face looks sideways (perpendicular to the plane of the hang)."""
    path = np.asarray(path)
    tan = np.gradient(path, axis=0)
    plane_n = np.cross(path[-1] - path[0], down)
    if np.linalg.norm(plane_n) < 1e-6:
        plane_n = np.array([1.0, 0, 0])
    plane_n /= np.linalg.norm(plane_n)
    return np.repeat(plane_n[None], len(path), 0)


def _sling_obj(name, coll, path, normals, color, buckle_at=0.82):
    B = Builder()
    path = resample(smooth_path(path, 3), 0.012)
    normals = np.array([normals(p) if callable(normals) else normals[min(i, len(normals) - 1)] for i, p in enumerate(path)]) \
        if callable(normals) else _interp_normals(path, normals)
    strap_mesh(B, path, normals, mat=0)
    k = int(len(path) * buckle_at)
    k = max(1, min(len(path) - 2, k))
    _buckle(B, path[k], path[k + 1] - path[k - 1], normals[k], 1)
    return B.to_object(name, coll, _sling_mats(color), sharp=50)


def _interp_normals(path, normals):
    normals = np.asarray(normals, float)
    if len(normals) == len(path):
        return normals
    idx = np.linspace(0, len(normals) - 1, len(path))
    return np.stack([np.interp(idx, np.arange(len(normals)), normals[:, i]) for i in range(3)], 1)


def _world(ob, key):
    return np.array(ob.matrix_world @ Vector(ob[key]))


def refit_sling(ctx, via=None, length=0.95):
    """Rebuild the sling of a hand-held rifle in world space after posing.

    via: optional list of world points the strap passes through (e.g. over a shoulder); without it,
    the strap hangs under gravity between the swivels with the given length (m)."""
    items = ctx.get('items') or {}
    rifle = items.get('primary')
    old = items.get('sling')
    if rifle is None:
        return None
    bpy.context.view_layer.update()
    a, b = _world(rifle, 'sling_front'), _world(rifle, 'sling_rear')
    down = np.array([0, 0, -1.0])
    if via:
        path = np.array([a] + [np.asarray(v, float) for v in via] + [b])
        path = resample(smooth_path(path, 3), 0.01)
        nrm = _strap_normals_hanging(path, down)
    else:
        path = catenary(a, b, length, 48, down)
        nrm = _strap_normals_hanging(path, down)
    color = items.get('sling_color', 'tan')
    name = old.name if old is not None else rifle.name + '_sling'
    if old is not None:
        me = old.data
        bpy.data.objects.remove(old, do_unlink=True)
        if me.users == 0:
            bpy.data.meshes.remove(me)
    ob = _sling_obj(name, ctx['coll'], path, nrm, color)
    inv = rifle.matrix_world.inverted()
    mw = ob.matrix_world.copy()
    ob.parent = rifle
    ob.matrix_world = mw
    ob.matrix_parent_inverse = inv
    items['sling'] = ob
    if 'objects' in ctx:
        ctx['objects'] = [o for o in ctx['objects'] if o.name in bpy.data.objects]
        ctx['objects'].append(ob)
    return ob


# ------------------------------------------------------------------ hand items

def make_radio(name, coll, seed=0.0):
    """Generic handheld military VHF/UHF radio, no markings. Frame: see module docstring."""
    B = Builder()
    plastic = _mat('radio_plastic', lambda: mat_polymer('radio_plastic', (0.016, 0.016, 0.017), 0.5, seed, 0.6))
    rubber = _mat('radio_rubber', lambda: mat_rubber())
    metal = _mat('steel', lambda: mat_steel('gun_steel'))
    screen = _mat('radio_screen', lambda: mat_simple('radio_screen', (0.01, 0.014, 0.012), 0.15, 0.0))
    W, D, H = 0.058, 0.026, 0.110
    # main body (front shell)
    specs = []
    for z in np.linspace(-H / 2, H / 2, 6):
        specs.append((z, 0, 0, W, D, 0.008, 0.008))
    rings = []
    for z, cx, cy, w, d, r1, r2 in specs:
        sec = rr(w, d, r1, r2, 3)
        rings.append(np.c_[sec[:, 0], sec[:, 1], np.full(len(sec), z)])
    c = rings[0].mean(0); rings.insert(0, c + (rings[0] - c) * 0.88 + [0, 0, -0.002])
    c = rings[-1].mean(0); rings.append(c + (rings[-1] - c) * 0.9 + [0, 0, 0.002])
    B.loft(rings, 0)
    # battery pack on the back (+Y), slightly narrower and taller toward the bottom
    rings = []
    for z in np.linspace(-H / 2 - 0.004, H / 2 - 0.022, 5):
        sec = rr(W - 0.004, 0.016, 0.006, 0.006, 3)
        rings.append(np.c_[sec[:, 0], sec[:, 1] + D / 2 + 0.006, np.full(len(sec), z)])
    c = rings[0].mean(0); rings.insert(0, c + (rings[0] - c) * 0.88 + [0, 0, -0.002])
    c = rings[-1].mean(0); rings.append(c + (rings[-1] - c) * 0.88 + [0, 0, 0.002])
    B.loft(rings, 0)
    # belt clip
    clip = [(0.0, D / 2 + 0.015, 0.020), (0.0, D / 2 + 0.020, 0.010), (0.0, D / 2 + 0.021, -0.035)]
    rings = frame_rings(np.array(clip), rr(0.030, 0.0025, 0.001, 0.001, 1), side=(1, 0, 0))
    B.loft(rings, 0)
    # rubber side grips and the PTT button on the -X side
    for s in (1, -1):
        B.loft([np.c_[np.full(5, s * (W / 2 + 0.0006)), rr(0.016, 0.06, 0.004, 0.004, 1)[:, 0], rr(0.016, 0.06, 0.004, 0.004, 1)[:, 1]][:0]] or [[0, 0, 0]], 1, False, False) if False else None
    ptt = []
    for x in (-W / 2 + 0.002, -W / 2 - 0.0035):
        sec = rr(0.014, 0.032, 0.005, 0.005, 2)
        ptt.append(np.c_[np.full(len(sec), x), sec[:, 0], sec[:, 1] + 0.012])
    c = ptt[-1].mean(0); ptt.append(c + (ptt[-1] - c) * 0.8 + [-0.001, 0, 0])
    B.loft(ptt, 1)
    for z in (-0.016, -0.026):
        B.loft([np.c_[np.full(8, x), circle(0.0035, 8)[:, 0], circle(0.0035, 8)[:, 1] + z] for x in (-W / 2 + 0.001, -W / 2 - 0.002)], 1)
    # speaker grille: horizontal slots on the front upper half
    for i in range(7):
        z = 0.010 + i * 0.005
        B.loft(y_rings([(-D / 2 - 0.0006, 0, z, 0.036, 0.0018, 0.0008, 0.0008), (-D / 2 + 0.0008, 0, z, 0.036, 0.0018, 0.0008, 0.0008)], 0.0), 4)
    # display and keypad on the lower front
    B.loft(y_rings([(-D / 2 - 0.0004, 0, -0.008, 0.034, 0.012, 0.0015, 0.0015), (-D / 2 + 0.001, 0, -0.008, 0.034, 0.012, 0.0015, 0.0015)], 0.0), 3)
    for r in range(3):
        for col in range(3):
            x = (col - 1) * 0.012
            z = -0.024 - r * 0.0085
            B.loft(y_rings([(-D / 2 - 0.0012, x, z, 0.009, 0.0055, 0.0018, 0.0018), (-D / 2 + 0.001, x, z, 0.009, 0.0055, 0.0018, 0.0018)], 0.0005), 1)
    # top: channel knob, volume knob, antenna base
    top = H / 2
    B.loft(lathe_rings([(0.0, top - 0.002), (0.0075, top - 0.002), (0.0075, top + 0.004), (0.0065, top + 0.016), (0.006, top + 0.017), (0, top + 0.0175)], 18,
                       center=(0.014, -0.002, 0), axis='Z'), 1)
    for k in range(9):  # knurl ribs
        a = 2 * math.pi * k / 9
        p0 = np.array([0.014 + 0.0074 * math.cos(a), -0.002 + 0.0074 * math.sin(a), top + 0.004])
        tube(B, [p0, p0 + [0, 0, 0.011]], 0.0008, 1, 5)
    B.loft(lathe_rings([(0.0, top - 0.002), (0.0055, top - 0.002), (0.0055, top + 0.011), (0.0045, top + 0.012), (0, top + 0.0125)], 16,
                       center=(-0.001, 0.004, 0), axis='Z'), 1)
    # antenna: connector, rubber whip ~0.19 m with a slight bend and tip
    ax, ay = -0.017, -0.001
    B.loft(lathe_rings([(0, top - 0.001), (0.0065, top - 0.001), (0.0065, top + 0.008), (0.0055, top + 0.010), (0, top + 0.010)], 16,
                       center=(ax, ay, 0), axis='Z'), 2)
    L = 0.19
    whip = []
    for t in np.linspace(0, 1, 16):
        whip.append((ax - 0.008 * t * t, ay, top + 0.010 + L * t))
    whip = np.array(whip)
    secs = [circle(0.0062 - 0.0022 * t if t > 0.12 else 0.0065, 12) for t in np.linspace(0, 1, 16)]
    rings = frame_rings(whip, secs)
    c = rings[-1].mean(0)
    rings.append(c + (rings[-1] - c) * 0.6 + [0, 0, 0.002])
    rings.append([c + np.array([0, 0, 0.003])])
    B.loft(rings, 1)
    # side contacts for an accessory connector on the +X side (hand mic socket cover)
    B.loft([np.c_[np.full(len(rr(0.012, 0.030, 0.003)), x), rr(0.012, 0.030, 0.003)[:, 0], rr(0.012, 0.030, 0.003)[:, 1] + 0.012]
            for x in (W / 2 - 0.001, W / 2 + 0.0025)], 1)
    ob = B.to_object(name, coll, [plastic, rubber, metal, screen, _mat('dark', lambda: mat_simple('gun_bore_dark', (0.006, 0.006, 0.006), 0.6, 0.3))])
    for k, loc in (('grip_R', (0, 0.004, -0.012)), ('antenna_tip', (ax - 0.008, ay, top + 0.013 + L)), ('speaker', (0, -D / 2, 0.025))):
        e = _empty(f'{name}_{k}', coll, ob, loc)
        e['attach'] = k
        ob[k] = list(loc)
    return ob


def _ogive(R, r_tip, length):
    """Tangent ogive from radius R down to r_tip over `length`. Returns rho and profile function."""
    # solve for the ogive radius rho such that the truncated length matches
    def trunc_len(rho):
        Lf = math.sqrt(2 * rho * R - R * R)
        # r(x) = sqrt(rho^2 - (Lf - x)^2) + R - rho, find x where r = r_tip
        v = r_tip - R + rho
        return Lf - math.sqrt(max(rho * rho - v * v, 0)) if False else Lf - (Lf - math.sqrt(max(rho * rho - v * v, 0)))
    lo, hi = R, 200 * R
    for _ in range(80):
        mid = (lo + hi) / 2
        Lf = math.sqrt(2 * mid * R - R * R)
        v = r_tip - R + mid
        x_tip = Lf - math.sqrt(max(mid * mid - v * v, 0))
        if x_tip < length:
            lo = mid
        else:
            hi = mid
    rho = (lo + hi) / 2
    Lf = math.sqrt(2 * rho * R - R * R)

    def r_at(x):
        return math.sqrt(max(rho * rho - (Lf - x) ** 2, 0)) + R - rho
    return r_at


def make_shell_155(name, coll, seed=0.0):
    """155 mm HE projectile (M107 class), ~0.60 m, unfuzed with a lifting plug. No markings."""
    B = Builder()
    paint = _mat('shell_paint', lambda: mat_painted_steel('shell_paint', (0.25, 0.30, 0.28), 0.45, 0.7, seed, 0.12))
    band = _mat('band', lambda: mat_copper())
    plug = _mat('plug', lambda: mat_painted_steel('lift_plug', (0.18, 0.18, 0.17), 0.5, 1.2, seed + 3, 0.2))
    brass = _mat('brass', lambda: mat_simple('plug_brass', (0.45, 0.32, 0.12), 0.35, 1.0))
    R = 0.0772
    prof = [(0.0, 0.0), (0.066, 0.0), (0.0715, 0.002), (0.0738, 0.006), (0.0752, 0.035)]
    prof += [(0.0756, 0.040), (0.0756, 0.074), (R - 0.0002, 0.076), (R, 0.080), (R, 0.300)]
    # bourrelet edge (slight step) and ogive
    r_at = _ogive(R, 0.0255, 0.262)
    for x in np.linspace(0, 0.262, 22)[1:]:
        prof.append((r_at(x), 0.300 + x))
    prof += [(0.0255, 0.562), (0.0, 0.562)]
    B.loft(lathe_rings(prof, 40), 0)
    # driving (rotating) band: copper ring with two cannelures, slightly proud of the body
    bp = [(0.0, 0.0)]
    band_rings = []
    z0, z1 = 0.042, 0.072
    bprof = [(0.0756, z0 - 0.001), (0.0780, z0 + 0.001), (0.0782, z0 + 0.010), (0.0774, z0 + 0.011), (0.0774, z0 + 0.013),
             (0.0782, z0 + 0.014), (0.0782, z0 + 0.021), (0.0774, z0 + 0.022), (0.0774, z0 + 0.024), (0.0782, z0 + 0.025),
             (0.0782, z1 - 0.001), (0.0756, z1 + 0.001)]
    B.loft(lathe_rings(bprof, 40), 1, False, False)
    # bourrelet: band of bare-ish ring lines (two shallow grooves) near the ogive start
    for zz in (0.286, 0.300):
        B.loft(lathe_rings([(R + 0.0003, zz - 0.0012), (R + 0.0005, zz), (R + 0.0003, zz + 0.0012)], 40), 0, False, False)
    # lifting plug: grey cap with a brass ring, eye bolt on top
    B.loft(lathe_rings([(0, 0.560), (0.0250, 0.560), (0.0245, 0.566), (0.0255, 0.567), (0.0255, 0.572), (0.0240, 0.573)], 28, axis='Z'), 3, False, False)
    B.loft(lathe_rings([(0.0240, 0.573), (0.0235, 0.592), (0.0205, 0.598), (0.012, 0.601), (0.0, 0.601)], 28, axis='Z'), 2, False, True)
    ring = [(0.006 * math.cos(a), 0.0, 0.607 + 0.006 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)]
    tube(B, np.array(ring), 0.0018, 2, 8, closed=True)
    # base: slight recess and the base cover plate
    B.loft(lathe_rings([(0.055, -0.0004), (0.055, 0.003), (0.0, 0.003)], 32, axis='Z'), 2, False, True)
    ob = B.to_object(name, coll, [paint, band, plug, brass], sharp=40)
    # lathe_rings with axis Y was used for the body: rotate geometry so the axis is +Z
    for v in ob.data.vertices:
        pass
    ob['length'] = 0.613
    for k, loc in (('grip_R', (0.0, -R, 0.34)), ('grip_L', (0.0, 0.0, -0.01)), ('nose', (0.0, 0.0, 0.613))):
        e = _empty(f'{name}_{k}', coll, ob, loc)
        e['attach'] = k
        ob[k] = list(loc)
    return ob


# ------------------------------------------------------------------ placement on the body

def _surface(vb, x, z, side, r=0.035):
    """Body surface Y at (x, z) on the front (side=-1) or back (side=+1)."""
    m = (np.abs(vb[:, 0] - x) < r) & (np.abs(vb[:, 2] - z) < r)
    if not m.any():
        m = (np.abs(vb[:, 0] - x) < 2 * r) & (np.abs(vb[:, 2] - z) < 2 * r)
    if not m.any():
        return 0.0
    ys = vb[m, 1]
    return ys.max() if side > 0 else ys.min()


def _set_world(ob, R, t):
    m = Matrix(R.tolist()).to_4x4()
    m.translation = Vector(t)
    ob.matrix_world = m


def _skin_sling(ctx, sling, rifle_bone, ends):
    """Skin the sling: nearest body vertex weights; near the swivel ends, the rifle's bone."""
    arm, body = ctx['arm'], ctx['body']
    human.copy_weights(body, sling)
    vg = sling.vertex_groups.get(rifle_bone) or sling.vertex_groups.new(name=rifle_bone)
    others = [g for g in sling.vertex_groups if g.name != rifle_bone]
    for v in sling.data.vertices:
        d = min((v.co - Vector(e)).length for e in ends)
        w = 1.0 - min(1.0, max(0.0, (d - 0.05) / 0.10))
        if w <= 0:
            continue
        for g in others:
            try:
                ow = g.weight(v.index)
                g.add([v.index], ow * (1 - w), 'REPLACE')
            except RuntimeError:
                pass
        vg.add([v.index], w, 'REPLACE')
    mod = sling.modifiers.new('rig', 'ARMATURE')
    mod.object = arm
    sling.parent = arm


def _place_slung(ctx, rifle, mode):
    """Position a slung rifle on the body (rest pose) and build its body-routed sling."""
    vb = ctx['vb']
    arm = ctx['arm']
    bh = lambda n: np.array(human.bone_rest(arm, n)[0])
    sh_R = bh('shoulder01.R')
    sh_L = bh('shoulder01.L')
    neck = bh('neck01')
    hip_z = bh('pelvis.R')[2]
    chest_z = bh('spine01')[2]
    clear = 0.06
    if mode == 'slung_back':
        a = math.radians(32)
        Y = np.array([-math.sin(a), 0, math.cos(a)])     # muzzle up, over the right shoulder
        X = np.array([0, 1.0, 0])                         # right side faces away from the back
        Z = np.cross(X, Y)
        R = np.stack([X, Y, Z], 1)
        center = np.array([0.0, 0.0, chest_z - 0.06])
        # local point y=0.2 (receiver middle) at the centre; depth from the back surface
        samp = [center + Y * (s - 0.2) for s in np.linspace(-0.27, 0.6, 14)]
        back = max(_surface(vb, p[0], p[2], +1) for p in samp if p[2] < neck[2])
        t = center - R @ np.array([0, 0.2, 0]) + np.array([0, back + clear + 0.022, 0])
        t[1] = back + clear + 0.022
        _set_world(rifle, R, t)
        bone = 'spine01'
    elif mode == 'slung_front':
        a = math.radians(38)
        Y = np.array([math.cos(a), 0, -math.sin(a)])      # muzzle down to the left
        Z = np.array([math.sin(a), 0, math.cos(a)])
        X = np.cross(Y, Z)                                # = -Y world: right side faces forward
        R = np.stack([X, Y, Z], 1)
        center = np.array([-0.02, 0.0, chest_z - 0.17])
        samp = [center + Y * (s - 0.2) for s in np.linspace(-0.27, 0.6, 14)]
        front = min(_surface(vb, p[0], p[2], -1) for p in samp)
        t = center - R @ np.array([0, 0.2, 0])
        t[1] = front - clear - 0.03
        _set_world(rifle, R, t)
        bone = 'spine02'
    else:  # slung_side
        a = math.radians(18)
        Y = np.array([0, -math.sin(a), -math.cos(a)])     # muzzle down, slightly forward
        Z = np.array([0, math.cos(a), -math.sin(a)])      # top faces back -> magazine forward
        X = np.cross(Y, Z)
        R = np.stack([X, Y, Z], 1)
        side_x = min(vb[(np.abs(vb[:, 2] - (hip_z + 0.05)) < 0.03) & (np.abs(vb[:, 1]) < 0.12) & (vb[:, 0] < 0), 0].min(), -0.15)
        t = np.array([side_x - clear - 0.03, 0.02, hip_z + 0.47])
        t = t - R @ np.array([0, -0.27, 0])  # place by the butt: the butt is near the armpit/hip line
        t = np.array([side_x - clear - 0.03, 0.03, hip_z + 0.10]) - R @ np.array([0, 0.20, 0])
        _set_world(rifle, R, t)
        bone = 'spine03'
    bpy.context.view_layer.update()
    human.parent_to_bone(rifle, arm, bone)
    bpy.context.view_layer.update()
    a_w = _world(rifle, 'sling_front')
    b_w = _world(rifle, 'sling_rear')

    # route through points on the body (rest pose)
    def out(p, side, extra=clear):
        y = _surface(vb, p[0], p[2], side)
        return np.array([p[0], y + side * extra, p[2]])
    top_R = np.array([sh_R[0] * 0.75, sh_R[1] + 0.0, sh_R[2] + 0.085])
    if mode == 'slung_back':
        pts = [a_w, a_w + np.array([0, 0.0, 0.03]),
               np.array([top_R[0], (top_R[1] + a_w[1]) / 2 + 0.02, top_R[2] - 0.01]), top_R,
               out([top_R[0] * 0.9, 0, top_R[2] - 0.08], -1, 0.055),
               out([-0.02, 0, chest_z - 0.06], -1, 0.07),
               out([0.12, 0, chest_z - 0.22], -1, 0.06),
               np.array([0.20, 0.03, chest_z - 0.30]),
               b_w + np.array([0.03, -0.02, -0.02]), b_w]
    elif mode == 'slung_front':
        pts = [a_w, a_w + np.array([0.02, -0.01, 0.04]),
               out([0.13, 0, chest_z - 0.02], -1, 0.06),
               np.array([sh_L[0] * 0.7, sh_L[1], sh_L[2] + 0.09]),
               out([0.04, 0, chest_z + 0.02], +1, 0.06),
               out([-0.12, 0, chest_z - 0.05], +1, 0.06),
               np.array([sh_R[0] * 0.95, sh_R[1] + 0.05, sh_R[2] - 0.03]) + np.array([0, 0.0, 0]),
               np.array([sh_R[0] * 0.9, sh_R[1], sh_R[2] + 0.075]),
               out([sh_R[0] * 0.7, 0, sh_R[2] - 0.10], -1, 0.06),
               b_w + np.array([0.0, -0.02, 0.05]), b_w]
        # front carry: front swivel low left, rear swivel high right; strap around the neck
        pts = [a_w, a_w + np.array([0.0, -0.01, 0.05]),
               out([0.12, 0, chest_z + 0.02], -1, 0.055),
               np.array([sh_L[0] * 0.55, sh_L[1] + 0.01, sh_L[2] + 0.085]),
               out([0.0, 0, neck[2] - 0.05], +1, 0.05),
               np.array([sh_R[0] * 0.55, sh_R[1] + 0.01, sh_R[2] + 0.085]),
               out([sh_R[0] * 0.6, 0, sh_R[2] - 0.08], -1, 0.055),
               b_w + np.array([0.0, -0.01, 0.04]), b_w]
    else:
        pts = [a_w, a_w + np.array([-0.005, -0.03, 0.05]),
               out([sh_R[0] * 0.9, 0, hip_z + 0.32], -1, 0.07),
               out([sh_R[0] * 0.75, 0, sh_R[2] - 0.06], -1, 0.06),
               top_R,
               out([sh_R[0] * 0.75, 0, sh_R[2] - 0.06], +1, 0.06),
               out([sh_R[0] * 0.95, 0, sh_R[2] - 0.22], +1, 0.065),
               b_w + np.array([0.01, 0.03, 0.04]), b_w]
    path = resample(smooth_path(np.array(pts), 3), 0.012)

    # strap face normal: away from the nearest point on the body, upward over the shoulder
    from mathutils.kdtree import KDTree
    kd = KDTree(len(vb))
    for i, v in enumerate(vb):
        kd.insert(v, i)
    kd.balance()
    nrm = []
    for p in path:
        co, _, d = kd.find(p)
        n = np.array(p) - np.array(co)
        if np.linalg.norm(n) < 1e-6:
            n = np.array([0, 0, 1.0])
        nrm.append(n / np.linalg.norm(n))
    nrm = np.array(nrm)
    # near the swivels the strap lies flat against the rifle side (face along rifle X)
    rx = np.array(rifle.matrix_world.to_3x3() @ Vector((1, 0, 0)))
    for i, p in enumerate(path):
        d = min(np.linalg.norm(p - a_w), np.linalg.norm(p - b_w))
        w = max(0.0, 1 - d / 0.08)
        nrm[i] = nrm[i] * (1 - w) + rx * w * np.sign(np.dot(nrm[i], rx) or 1)
    for _ in range(4):
        nrm[1:-1] = (nrm[:-2] + nrm[1:-1] * 2 + nrm[2:]) / 4
    color = ctx['items'].get('sling_color', 'tan')
    sling = _sling_obj(rifle.name + '_sling', ctx['coll'], path, nrm, color, buckle_at=0.8)
    _skin_sling(ctx, sling, bone, [a_w, b_w])
    return sling


def _palm(arm, side='R'):
    """Rest-pose palm centre and an approximate hand frame (fingers direction, palm normal)."""
    w = np.array(human.bone_rest(arm, f'wrist.{side}')[0])
    m3 = np.array(human.bone_rest(arm, f'finger3-1.{side}')[0])
    m2 = np.array(human.bone_rest(arm, f'finger2-1.{side}')[0])
    m5 = np.array(human.bone_rest(arm, f'finger5-1.{side}')[0])
    palm = w * 0.45 + m3 * 0.55
    fwd = m3 - w; fwd /= np.linalg.norm(fwd)
    across = m2 - m5; across /= np.linalg.norm(across)
    nrm = np.cross(fwd, across) if side == 'R' else np.cross(across, fwd)
    nrm /= np.linalg.norm(nrm)
    return palm, fwd, across, nrm


def _hold(ctx, ob, key='grip_R', side='R'):
    """Rough rest placement: put the item's grip point on the palm, parent to the wrist."""
    arm = ctx['arm']
    palm, fwd, across, nrm = _palm(arm, side)
    loc = np.array(ob[key])
    target = palm + nrm * 0.02
    ob.matrix_world = Matrix.Translation(Vector(target - loc))
    bpy.context.view_layer.update()
    human.parent_to_bone(ob, arm, f'wrist.{side}')


# ------------------------------------------------------------------ entry point

def build(ctx):
    spec = ctx['spec']
    w = spec.get('weapons', {}) or {}
    coll = ctx['coll']
    sid = spec.get('id', 'x')
    made = []
    items = {'primary': None, 'hand_item': None, 'sling': None, 'carry': w.get('carry'),
             'sling_color': w.get('sling', 'olive' if w.get('furniture') == 'black_polymer' else 'tan')}
    ctx['items'] = items
    seed = float(ctx['rng'].uniform(0, 100)) if 'rng' in ctx else 0.0
    primary = w.get('primary', 'none')
    if primary in ('ak74', 'akm'):
        rifle = make_rifle(f'{sid}_{primary}', coll, primary, w.get('furniture', 'black_polymer'), bool(w.get('gp25')), seed)
        made.append(rifle)
        made += list(rifle.children)
        items['primary'] = rifle
        carry = w.get('carry', 'slung_back')
        if carry in ('slung_back', 'slung_side', 'slung_front'):
            sling = _place_slung(ctx, rifle, carry)
        else:
            # in the hands: rest placement in the right hand; the pose code re-places it
            _hold(ctx, rifle, 'grip_R', 'R')
            sling = refit_sling(ctx, length=0.9)
        items['sling'] = sling
        if sling is not None and sling not in made:
            made.append(sling)
    hi = w.get('hand_item')
    if hi == 'radio':
        ob = make_radio(f'{sid}_radio', coll, seed)
    elif hi == 'shell_155':
        ob = make_shell_155(f'{sid}_shell_155', coll, seed)
    else:
        ob = None
    if ob is not None:
        _hold(ctx, ob, 'grip_R', 'R' if items['primary'] is None or items['carry'].startswith('slung') else 'L')
        items['hand_item'] = ob
        made.append(ob)
        made += list(ob.children)
    return made

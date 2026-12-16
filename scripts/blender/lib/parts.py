"""Parts of a tracked vehicle for the model builder (docs/kamp.md, section 19): hull, running gear,
track, skirts, turret, gun and fittings.

`build(spec, detail)` returns the parts grouped by the names the game uses (hull, wheels_l,
wheels_r, track_l, track_r, turret, gun). Each object carries the procedural material it gets in
the 'mat' custom property. With detail='hi' small details are added (bolts, grilles, weld seams,
single track links) that only exist to be baked into the normal and occlusion maps of 'lo'.
"""

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

from . import shapes as S


def tag(ob, mat):
    if ob is not None:
        ob['mat'] = mat
    return ob


def clip_profile(poly, zmin):
    """The part of a (y, z) polygon above zmin (Sutherland-Hodgman against one edge)."""
    out = []
    n = len(poly)
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        ain = a[1] >= zmin
        bin_ = b[1] >= zmin
        if ain:
            out.append(a)
        if ain != bin_:
            t = (zmin - a[1]) / (b[1] - a[1])
            out.append((a[0] + t * (b[0] - a[0]), zmin))
    return out


# --------------------------------------------------------------------------------------------
# Hull
# --------------------------------------------------------------------------------------------


def hull_parts(sp, d):
    h = sp['hull']
    prof = [tuple(p) for p in h['profile']]
    lw = h['lower_half_width']
    sw = h['sponson_half_width']
    deck = h['deck_z']
    out = []
    # The lower hull between the tracks stops just above the top of the sponsons' floor, so its
    # faces never lie in the same plane as the upper hull's (that renders as dark z-fighting).
    lower = [(y, -z) for y, z in clip_profile([(y, -z) for y, z in prof], -1.14)]
    out.append(tag(S.prism_x('hull_lower', lower, -lw, lw, d, bev=0.03), 'paint'))
    upper = clip_profile(prof, 1.12)
    out.append(tag(S.prism_x('hull_upper', upper, -sw, sw, d, bev=0.025), 'paint'))

    # Front of the 2A7: a wide, nearly upright armour plate across the nose with the headlights
    # at its top edge under the deck, and big box-shaped mud guards at both front corners over the
    # tracks, standing out ahead of the plate.
    out.append(tag(S.hull_of('front_module', [(-1.2, 3.86, 1.62), (1.2, 3.86, 1.62), (-1.2, 4.0, 1.6), (1.2, 4.0, 1.6), (-1.2, 4.04, 1.14), (1.2, 4.04, 1.14), (-1.2, 3.9, 1.04), (1.2, 3.9, 1.04)], d, bev=0.025), 'paint'))
    # Lower nose beam under the plate (the dark band in the photo).
    out.append(tag(S.box('nose_beam', (0, 3.88, 0.98), (2.3, 0.22, 0.16), d, bev=0.02), 'paint'))
    for sx in (-1, 1):
        # Mud guard over the track: a thick plate whose top slopes down to the front.
        g = [(sx * 1.16, 3.25, 1.72), (sx * 1.93, 3.25, 1.72), (sx * 1.16, 4.2, 1.64), (sx * 1.93, 4.2, 1.64),
             (sx * 1.16, 4.22, 1.5), (sx * 1.93, 4.22, 1.5), (sx * 1.16, 3.25, 1.56), (sx * 1.93, 3.25, 1.56)]
        out.append(tag(S.hull_of('front_guard', g, d, bev=0.03), 'paint'))
        # Heavy front flap hanging from the guard in front of the track, leaning back a little.
        out.append(tag(S.hull_of('guard_flap', [(sx * 1.17, 4.19, 1.52), (sx * 1.92, 4.19, 1.52), (sx * 1.17, 4.25, 1.52), (sx * 1.92, 4.25, 1.52),
                                                (sx * 1.17, 4.12, 1.08), (sx * 1.92, 4.12, 1.08), (sx * 1.17, 4.18, 1.08), (sx * 1.92, 4.18, 1.08)], d, bev=0.015), 'paint'))
        # Headlight housing with its lens and a smaller lamp box beside it, under the deck edge.
        out.append(tag(S.box('light_box', (sx * 0.86, 4.02, 1.5), (0.5, 0.1, 0.19), d, bev=0.015), 'paint'))
        out.append(tag(S.box('light_lens', (sx * 0.94, 4.075, 1.5), (0.17, 0.02, 0.11), d, bev=0.004), 'lamp'))
        out.append(tag(S.box('ir_lamp', (sx * 0.74, 4.075, 1.5), (0.12, 0.03, 0.12), d, bev=0.006), 'steel_dark'))
        # Front tow hooks on the nose beam.
        out.append(tag(S.box('tow_hook', (sx * 0.6, 4.02, 0.95), (0.12, 0.14, 0.2), d, bev=0.02), 'steel_dark'))
        # Marker lights on the guards.
        out.append(tag(S.box('marker', (sx * 1.8, 4.05, 1.72), (0.08, 0.08, 0.07), d, bev=0.01), 'lamp_amber'))
        # Rear tail light clusters and rear mud flaps.
        out.append(tag(S.box('tail_light', (sx * 1.45, -3.9, 1.6), (0.22, 0.08, 0.12), d, bev=0.01), 'lamp_red'))
        out.append(tag(S.box('rear_flap', (sx * 1.53, -3.82, 1.0), (0.66, 0.03, 0.75), d, bev=0.01), 'rubber'))
        out.append(tag(S.box('rear_hook', (sx * 0.8, -3.93, 0.85), (0.12, 0.14, 0.16), d, bev=0.02), 'steel_dark'))

    # Driver's hatch (right front) with three periscopes, on the deck behind the glacis.
    out.append(tag(S.cyl('driver_hatch', (0.62, 2.15, deck + 0.04), 0.34, 0.08, 'z', d, bev=0.012), 'paint'))
    for i, a in enumerate((-0.35, 0, 0.35)):
        out.append(tag(S.box('periscope', (0.62 + math.sin(a) * 0.3, 2.15 + math.cos(a) * 0.3 + 0.08, deck + 0.1), (0.14, 0.08, 0.07), d, bev=0.008), 'glass'))

    # Engine deck: raised grille plates and air intakes over the rear third.
    out.append(tag(S.box('engine_deck', (0, -2.3, deck + 0.03), (2.6, 2.6, 0.06), d, bev=0.015), 'paint'))
    for sx in (-1, 1):
        out.append(tag(S.box('intake', (sx * 0.82, -1.35, deck + 0.07), (0.9, 0.55, 0.1), d, bev=0.012), 'paint'))
        out.append(tag(S.box('exhaust_grille', (sx * 1.2, -3.88, 1.42), (0.7, 0.06, 0.4), d, bev=0.01), 'steel_dark'))
        # Two louvred grilles on the sponson side above the skirt (auxiliary power unit and cooling).
        for gy in (-1.15, -1.5):
            out.append(tag(S.box('louvre', (sx * 1.8, gy, 1.62), (0.05, 0.3, 0.3), d, bev=0.008), 'steel_dark'))
        out.append(tag(S.box('side_box', (sx * 1.81, -2.3, 1.62), (0.06, 0.6, 0.28), d, bev=0.01), 'paint'))
    # Tool and cable stowage along the deck edges.
    for sx in (-1, 1):
        out.append(tag(S.box('tool_box', (sx * 1.55, -0.2, deck + 0.08), (0.36, 1.2, 0.16), d, bev=0.015), 'paint'))
        out.append(tag(S.cyl('cable', (sx * 1.6, 1.4, deck + 0.04), 0.03, 1.6, 'y', d, segs=(8 if d == 'hi' else 4), bev=0), 'steel_dark'))
    if d == 'hi':
        out += hull_detail_hi(sp)
    return out


def hull_detail_hi(sp):
    """Bolts, grille slats and weld seams that only go into the baked maps."""
    out = []
    deck = sp['hull']['deck_z']
    bolts = []
    # Bolt rows around the front module and the guards.
    for i in range(12):
        x = -1.1 + i * 0.2
        bolts.append(S.cyl('bolt', (x, 4.035, 1.22), 0.018, 0.02, 'y', 'hi', segs=8, bev=0))
    for sx in (-1, 1):
        for i in range(4):
            for zz in (1.55, 1.12):
                bolts.append(S.cyl('bolt', (sx * (1.28 + i * 0.18), 4.18 if zz > 1.3 else 4.165, zz), 0.02, 0.02, 'y', 'hi', segs=8, bev=0))
        # Louvre slats.
        for gy in (-1.15, -1.5):
            for i in range(6):
                out.append(tag(S.box('slat', (sx * 1.83, gy, 1.5 + i * 0.045), (0.02, 0.27, 0.025), 'hi', bev=0.004, rot=('Y', sx * 0.6)), 'steel_dark'))
        # Intake mesh: crossed bars.
        for i in range(9):
            out.append(S.box('mesh_bar', (sx * 0.82, -1.6 + i * 0.062, deck + 0.125), (0.86, 0.012, 0.012), 'hi', bev=0))
        for i in range(8):
            out.append(S.box('exh_bar', (sx * 1.2, -3.915, 1.27 + i * 0.043), (0.66, 0.01, 0.018), 'hi', bev=0))
        # Lifting eyes on the deck.
        for y in (2.6, -3.5):
            out.append(S.lathe('eye', (sx * 1.35, y, deck + 0.03), [(-0.04, 0.05), (0.0, 0.07), (0.04, 0.05)], 'x', 'hi', segs=12))
    # Engine deck grille slats.
    for i in range(14):
        out.append(S.box('deck_slat', (0, -1.3 - i * 0.17, deck + 0.065), (2.4, 0.04, 0.012), 'hi', bev=0.003))
    # Weld seams along the glacis edges.
    out.append(S.cyl('weld', (0, 3.88, 1.62), 0.012, 2.36, 'x', 'hi', segs=6, bev=0))
    out.append(S.cyl('weld', (0, 2.05, deck + 0.005), 0.012, 3.5, 'x', 'hi', segs=6, bev=0))
    for b in bolts:
        out.append(b)
    for o in out:
        if 'mat' not in o:
            tag(o, 'steel_dark' if o.name.startswith(('exh', 'mesh')) else 'paint')
    return out


# --------------------------------------------------------------------------------------------
# Running gear
# --------------------------------------------------------------------------------------------


def road_wheel(name, center, r, w, d, side, hub=True):
    """A dual road wheel with rubber tyres, dished steel discs and a hub cap, axis along x.
    side=+1 for the right; the outer face (with the hub) looks away from the hull."""
    cx, cy, cz = center
    half = w / 2
    if d == 'hi':
        segs = 40
        gap = 0.03
        rings = [
            (-half, 0.0), (-half, r * 0.5), (-half - 0.006, r * 0.62), (-half - 0.006, r - 0.07),
            (-half, r - 0.055), (-half, r - 0.035), (-half + 0.012, r), (-gap - 0.012, r), (-gap, r - 0.035),
            (-gap, r - 0.06), (gap, r - 0.06), (gap, r - 0.035), (gap + 0.012, r), (half - 0.012, r),
            (half, r - 0.035), (half, r - 0.055),
            # Steel disc: a raised rim ring, then dished in towards the hub.
            (half + 0.008, r - 0.065), (half + 0.008, r - 0.085), (half - 0.012, r * 0.72), (half - 0.018, r * 0.5),
            (half - 0.01, r * 0.4), (half + 0.03, r * 0.36), (half + 0.035, r * 0.3), (half + 0.055, r * 0.25),
            (half + 0.07, r * 0.16), (half + 0.075, 0.0),
        ]
    else:
        segs = 12
        rings = [
            (-half, 0.0), (-half, r), (half, r), (half, r - 0.045),
            (half - 0.018, r * 0.45), (half + 0.04, r * 0.34), (half + 0.07, r * 0.18), (half + 0.07, 0.0),
        ]
    if not hub:
        rings = [(t, rr) for t, rr in rings if t <= half + 0.01] + [(half, 0.0)]
    if side < 0:
        rings = [(-t, rr) for t, rr in reversed(rings)]
    ob = S.lathe(name, (cx, cy, cz), rings, 'x', d, segs=segs)
    S.smooth(ob, 40)
    out = [tag(ob, 'wheel')]
    if d == 'hi':
        # Bolt circle on the hub and the gap between the twin tyres reads in the normal map.
        hx = cx + side * (half + 0.035)
        for i in range(10):
            a = 2 * math.pi * i / 10
            out.append(tag(S.cyl('wbolt', (hx, cy + math.cos(a) * r * 0.3, cz + math.sin(a) * r * 0.3), 0.014, 0.03, 'x', 'hi', segs=6, bev=0), 'wheel'))
        for i in range(8):
            a = 2 * math.pi * i / 8 + 0.2
            out.append(tag(S.cyl('wbolt', (cx + side * (half + 0.006), cy + math.cos(a) * (r - 0.075), cz + math.sin(a) * (r - 0.075)), 0.012, 0.02, 'x', 'hi', segs=6, bev=0), 'wheel'))
    return out


def sprocket(name, center, r, teeth, w, d, side):
    cx, cy, cz = center
    out = []
    n = teeth * (8 if d == 'hi' else 4)
    prof = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = (i % (n // teeth)) / (n // teeth)
        rr = r + (0.075 if 0.3 <= k < 0.7 else (0.035 if 0.15 <= k < 0.85 and d == 'hi' else 0.0))
        prof.append((cy + math.cos(a) * rr, cz + math.sin(a) * rr))
    for off in (-w / 2 + 0.04, w / 2 - 0.04):
        out.append(tag(S.prism_x(name + '_ring', prof, cx + off - 0.035, cx + off + 0.035, d, bev=0.006), 'steel_dark'))
    out.append(tag(S.lathe(name + '_hub', (cx, cy, cz), [(-w / 2, 0.0), (-w / 2, r * 0.75), (w / 2, r * 0.75), (w / 2 + 0.05, r * 0.4), (w / 2 + 0.08, 0.0)] if side > 0 else [(-w / 2 - 0.08, 0.0), (-w / 2 - 0.05, r * 0.4), (-w / 2, r * 0.75), (w / 2, r * 0.75), (w / 2, 0.0)], 'x', d, segs=(32 if d == 'hi' else 12)), 'wheel'))
    return out


def running_gear(sp, d, side):
    rg = sp['running_gear']
    x = side * rg['track_x']
    r = rg['wheel_d'] / 2
    th = rg['track_thickness']
    wz = th + r
    out = []
    for i, y in enumerate(rg['wheel_y']):
        out += road_wheel(f'wheel{i}', (x, y, wz), r, rg['wheel_width'], d, side)
        # Torsion bar arm from the hull side to the hub (trailing arm, pointing back).
        out.append(tag(S.hull_of('arm', [(side * 1.2, y + 0.36, wz + 0.16), (side * 1.2, y + 0.36, wz + 0.02), (side * 1.36, y + 0.36, wz + 0.16), (side * 1.36, y + 0.36, wz + 0.02), (side * 1.2, y, wz + 0.06), (side * 1.36, y, wz + 0.06), (side * 1.2, y, wz - 0.06), (side * 1.36, y, wz - 0.06)], d, bev=0.015), 'steel_dark'))
        # Bump stops (the U-shaped brackets under the skirt) over some of the stations.
        if i in (1, 3, 5):
            bx = x + side * 0.12
            for dy in (-0.12, 0.12):
                out.append(tag(S.box('stop_leg', (bx, y + dy, 0.9), (0.05, 0.04, 0.14), d, bev=0.008), 'steel_dark'))
            out.append(tag(S.box('stop_bar', (bx, y, 0.96), (0.07, 0.3, 0.04), d, bev=0.008), 'steel_dark'))
    idl = rg['idler']
    out += road_wheel('idler', (x, idl['y'], idl['z']), idl['r'], rg['wheel_width'], d, side)
    sp_ = rg['sprocket']
    out += sprocket('sprocket', (x, sp_['y'], sp_['z']), sp_['r'], sp_['teeth'], 0.34, d, side)
    rr = rg['return_rollers']
    for y in rr['y']:
        out.append(tag(S.lathe('roller', (x - side * 0.05, y, rr['z']), [(-0.15, 0.0), (-0.15, rr['r']), (0.15, rr['r']), (0.15, 0.0)], 'x', d, segs=(24 if d == 'hi' else 8)), 'wheel'))
        out.append(tag(S.box('roller_arm', (x - side * 0.27, y, rr['z']), (0.2, 0.08, 0.08), d, bev=0.01), 'steel_dark'))
    return out


def track_path(sp):
    """The centre line of the track around the running gear in (y, z), as a closed polygon."""
    rg = sp['running_gear']
    th = rg['track_thickness']
    r = rg['wheel_d'] / 2
    circles = []
    for y in rg['wheel_y']:
        circles.append((y, th + r, r + th / 2))
    idl = rg['idler']
    circles.append((idl['y'], idl['z'], idl['r'] + th / 2))
    spr = rg['sprocket']
    circles.append((spr['y'], spr['z'], spr['r'] + th / 2 + 0.02))
    rr = rg['return_rollers']
    for y in rr['y']:
        circles.append((y, rr['z'], rr['r'] + th / 2))
    pts = []
    for cy, cz, cr in circles:
        for i in range(72):
            a = 2 * math.pi * i / 72
            pts.append((cy + math.cos(a) * cr, cz + math.sin(a) * cr))
    hull = convex_hull_2d(pts)
    # Sag in the top run between the return rollers.
    loop = resample(hull, 0.02)
    tops = sorted(rr['y'] + [idl['y'], spr['y']])
    top_z = rr['z'] + rr['r'] + th / 2
    sagged = []
    for y, z in loop:
        if z > top_z - 0.02:
            for a, b in zip(tops, tops[1:]):
                if a < y < b:
                    t = (y - a) / (b - a)
                    z -= 0.035 * 4 * t * (1 - t) * (b - a) / 1.4
                    break
        sagged.append((y, z))
    return sagged


def convex_hull_2d(pts):
    pts = sorted(set(pts))

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def resample(poly, step):
    """Points every `step` metres along a closed polygon."""
    segs = []
    total = 0.0
    n = len(poly)
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        l = math.dist(a, b)
        segs.append((a, b, l))
        total += l
    count = max(8, round(total / step))
    step = total / count
    out = []
    s = 0.0
    k = 0
    acc = 0.0
    for i in range(count):
        target = i * step
        while acc + segs[k][2] < target and k < n - 1:
            acc += segs[k][2]
            k += 1
        a, b, l = segs[k]
        t = (target - acc) / l if l > 0 else 0
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def frames(loop):
    """Tangent and outward normal at each point of a counter-clockwise loop in (y, z)."""
    n = len(loop)
    out = []
    for i in range(n):
        a = loop[i - 1]
        b = loop[(i + 1) % n]
        ty, tz = b[0] - a[0], b[1] - a[1]
        l = math.hypot(ty, tz) or 1
        ty, tz = ty / l, tz / l
        # Counter-clockwise loop: the outward normal is the tangent turned clockwise.
        out.append(((ty, tz), (tz, -ty)))
    return out


# UV layout of the track tile: one link per unit of u; v runs outer face, edge, inner face, edge.
TRACK_V = {'outer': (0.0, 0.46), 'edge1': (0.46, 0.5), 'inner': (0.5, 0.96), 'edge2': (0.96, 1.0)}


def band(name, loop, x, w, th, pitch, closed=True):
    """Low track: a band with a rectangular section along the loop; u counts links."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    fr = frames(loop) if closed else [((1.0, 0.0), (0.0, -1.0))] * len(loop)
    secs = []
    s = [0.0]
    for i in range(1, len(loop) + (1 if closed else 0)):
        s.append(s[-1] + math.dist(loop[i - 1], loop[i % len(loop)]))
    for (y, z), ((ty, tz), (ny, nz)) in zip(loop, fr):
        o = th / 2
        sec = [
            bm.verts.new((x - w / 2, y + ny * o, z + nz * o)),
            bm.verts.new((x + w / 2, y + ny * o, z + nz * o)),
            bm.verts.new((x + w / 2, y - ny * o, z - nz * o)),
            bm.verts.new((x - w / 2, y - ny * o, z - nz * o)),
        ]
        secs.append(sec)
    n = len(secs)
    rng = range(n if closed else n - 1)
    faces_v = [('outer', 0, 1), ('edge1', 1, 2), ('inner', 2, 3), ('edge2', 3, 0)]
    for i in rng:
        j = (i + 1) % n
        u0 = s[i] / pitch
        u1 = s[i + 1] / pitch
        for key, a, b in faces_v:
            v0, v1 = TRACK_V[key]
            f = bm.faces.new([secs[i][a], secs[i][b], secs[j][b], secs[j][a]])
            f.loops[0][uv].uv = (u0, v0)
            f.loops[1][uv].uv = (u0, v1)
            f.loops[2][uv].uv = (u1, v1)
            f.loops[3][uv].uv = (u1, v0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = S.obj_from_bm(name, bm)
    ob.data.shade_flat()
    return ob


def link_hi(name, y, z, ty, tz, ny, nz, x, w, th, pitch):
    """One detailed link: steel body, rubber pad on the outside, end connectors and a guide horn."""
    parts = []
    rot = math.atan2(tz, ty)
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'X')
    # In the link frame: y along the track, -z outward (pad side), +z inward.
    def part(ob):
        ob.data.transform(m)
        return ob
    parts.append(tag(part(S.box(name + '_body', (0, 0, 0), (w * 0.9, pitch * 0.78, th * 0.62), 'hi', bev=0.01)), 'steel'))
    for sx in (-1, 1):
        parts.append(tag(part(S.box(name + '_pad', (sx * w * 0.23, 0, -th * 0.38), (w * 0.4, pitch * 0.62, th * 0.26), 'hi', bev=0.012)), 'rubber'))
        parts.append(tag(part(S.box(name + '_conn', (sx * w * 0.47, pitch / 2, 0), (0.06, 0.07, th * 0.75), 'hi', bev=0.01)), 'steel'))
        parts.append(tag(part(S.cyl(name + '_pin', (sx * w * 0.47, pitch / 2, 0), 0.016, 0.08, 'x', 'hi', segs=8, bev=0)), 'steel'))
        parts.append(tag(part(S.box(name + '_grouser', (sx * w * 0.23, -pitch * 0.2, th * 0.33), (w * 0.38, 0.03, 0.03), 'hi', bev=0.006)), 'steel'))
    parts.append(tag(part(S.hull_of(name + '_horn', [(-0.04, -0.05, th * 0.3), (0.04, -0.05, th * 0.3), (-0.04, 0.05, th * 0.3), (0.04, 0.05, th * 0.3), (-0.025, -0.025, th * 0.3 + 0.1), (0.025, -0.025, th * 0.3 + 0.1), (-0.025, 0.025, th * 0.3 + 0.1), (0.025, 0.025, th * 0.3 + 0.1)], 'hi', bev=0.008)), 'steel'))
    return parts


def horns_lo(name, loop, x, th, pitch, total):
    """Guide horns on the inside of the low track, one per link, as small wedges."""
    bm = bmesh.new()
    fr = frames(loop)
    s = 0.0
    next_at = pitch / 2
    for i in range(len(loop)):
        if i > 0:
            s += math.dist(loop[i - 1], loop[i])
        if s < next_at:
            continue
        next_at += pitch
        (y, z), ((ty, tz), (ny, nz)) = loop[i], fr[i]
        base = th / 2
        top = th / 2 + 0.09
        # A wedge: four corners at the base and a ridge across the track at the top.
        pts = []
        for a in (-1, 1):
            for b in (-1, 1):
                pts.append(bm.verts.new((x + a * 0.04, y + ty * b * 0.05 - ny * base, z + tz * b * 0.05 - nz * base)))
        for a in (-1, 1):
            pts.append(bm.verts.new((x + a * 0.022, y - ny * top, z - nz * top)))
        bmesh.ops.convex_hull(bm, input=pts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = S.obj_from_bm(name, bm)
    ob.data.shade_flat()
    return ob


def track(sp, d, side):
    rg = sp['running_gear']
    loop = track_path(sp)
    # Counter-clockwise in (y, z) seen from +x, so the normals point out of the loop.
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(loop, loop[1:] + loop[:1]))
    if area < 0:
        loop = list(reversed(loop))
    x = side * rg['track_x']
    w = rg['track_width']
    th = rg['track_thickness']
    pitch = rg['link_pitch']
    total = sum(math.dist(a, b) for a, b in zip(loop, loop[1:] + loop[:1]))
    nlinks = round(total / pitch)
    pitch = total / nlinks
    if d == 'lo':
        # One section per link keeps the triangle count low; the links come from the tile texture.
        coarse = resample(loop, pitch / 1.0)
        b = band('track', coarse, x, w, th, pitch)
        horns = horns_lo('horns', coarse, x, th, pitch, total)
        return [tag(b, 'track'), tag(horns, 'steel')], pitch
    # Hi: a detailed link at every pitch along the loop.
    out = []
    pts = resample(loop, pitch)
    fr = frames(pts)
    for i, ((y, z), ((ty, tz), (ny, nz))) in enumerate(zip(pts, fr)):
        out += link_hi(f'link{i}', y, z, ty, tz, ny, nz, x, w, th, pitch)
    return out, pitch


def track_tile(sp, d):
    """A straight piece of track for baking the link tile: lo is one link long (u 0..1),
    hi has the link and its neighbours so the edges bake cleanly."""
    rg = sp['running_gear']
    w = rg['track_width']
    th = rg['track_thickness']
    pitch = rg['link_pitch']
    if d == 'lo':
        loop = [(0.0, 0.0), (pitch, 0.0)]
        # Straight run going +y with the outer face down (-z), as on the ground run.
        bm_ob = band('tile', [(y, 0.0) for y, _ in loop], 0.0, w, th, pitch, closed=False)
        return bm_ob
    out = []
    for k in range(-1, 3):
        out += link_hi(f'tl{k}', k * pitch, 0.0, 1.0, 0.0, 0.0, -1.0, 0.0, w, th, pitch)
    return out


# --------------------------------------------------------------------------------------------
# Skirts
# --------------------------------------------------------------------------------------------


def skirts(sp, d, side):
    """Side skirts as on the 2A7: one row of panels of equal height hung from a rail along the
    sponson edge, heavy armoured panels at the front (the first with a slanted nose), lighter
    panels behind. The road wheels stay almost fully visible below them."""
    sk = sp['skirts']
    x = side * sk['x']
    top = sk['top_z']
    out = []
    # The rail the panels hang from, with a lip on top.
    rail_y0, rail_y1 = sk['front_y'] + 0.05, sk['rear_y'] - 0.02
    out.append(tag(S.box('skirt_rail', (x + side * 0.03, (rail_y0 + rail_y1) / 2, top + 0.025), (0.12, rail_y0 - rail_y1, 0.05), d, bev=0.01), 'paint'))
    # Heavy armoured panels at the front.
    hb = sk['bottom_z']
    nh = 2
    edges = [sk['front_y'] - k * sk['heavy_front'] / nh for k in range(nh + 1)]
    t = 0.1
    for i in range(nh):
        y0, y1 = edges[i], edges[i + 1]
        if i == 0:
            prof = [(y1 + 0.01, hb), (y0 - 0.35, hb), (y0, hb + 0.3), (y0 + 0.05, top - 0.04), (y1 + 0.01, top)]
        else:
            prof = [(y1 + 0.01, hb), (y0 - 0.01, hb), (y0 - 0.01, top), (y1 + 0.01, top)]
        xin = x - side * 0.03
        xout = x + side * t
        out.append(tag(S.prism_x('skirt_heavy', prof, min(xin, xout), max(xin, xout), d, bev=0.025), 'paint'))
        if d == 'hi':
            for k in range(5):
                yy = y1 + 0.08 + k * (y0 - y1 - 0.16 - (0.3 if i == 0 else 0)) / 4
                for zz in (top - 0.06, hb + 0.05):
                    out.append(tag(S.cyl('sbolt', (x + side * (t + 0.006), yy, zz), 0.02, 0.025, 'x', 'hi', segs=8, bev=0), 'paint'))
            # Lifting lug on the panel.
            out.append(tag(S.box('lug', (x + side * (t + 0.02), (y0 + y1) / 2, top - 0.12), (0.03, 0.1, 0.06), 'hi', bev=0.008), 'paint'))
    # Light panels behind, each with a bolted seam strip.
    lb = sk.get('light_bottom_z', hb + 0.15)
    y = edges[-1]
    n = 5
    step = (y - sk['rear_y']) / n
    for i in range(n):
        y0 = y - i * step
        y1 = y0 - step + 0.015
        bot = lb + (0.06 if i == n - 1 else 0)
        if i == n - 1:
            # The last panel is cut away at the bottom rear over the sprocket.
            prof = [(y1 + 0.25, bot), (y0, bot), (y0, top), (y1, top), (y1, bot + 0.25)]
        else:
            prof = [(y1, bot), (y0, bot), (y0, top), (y1, top)]
        out.append(tag(S.prism_x('skirt_light', prof, min(x, x + side * 0.04), max(x, x + side * 0.04), d, bev=0.008), 'paint'))
        out.append(tag(S.box('seam_strip', (x + side * 0.05, y1 + 0.02, (top + bot) / 2), (0.02, 0.07, top - bot - 0.02), d, bev=0.005), 'paint'))
        if d == 'hi':
            for k in range(5):
                zz = bot + 0.05 + k * (top - bot - 0.1) / 4
                out.append(tag(S.cyl('sbolt', (x + side * 0.062, y1 + 0.02, zz), 0.014, 0.02, 'x', 'hi', segs=8, bev=0), 'paint'))
            for k in range(6):
                yy = y1 + 0.08 + k * (y0 - y1 - 0.16) / 5
                out.append(tag(S.cyl('sbolt', (x + side * 0.044, yy, bot + 0.035), 0.012, 0.02, 'x', 'hi', segs=8, bev=0), 'paint'))
    return out


# --------------------------------------------------------------------------------------------
# Turret and gun
# --------------------------------------------------------------------------------------------


def turret_parts(sp, d):
    t = sp['turret']
    hw = t['half_width']
    z0 = t['base_z'] + 0.08
    z1 = t['roof_z']
    fy = t['front_y']
    ry = t['rear_y']
    mw = t['mantlet_half_width']
    tip = t['wedge_tip_y']
    tz = t.get('wedge_tip_z', z1 - 0.25)
    wb = t.get('wedge_bottom_z', z0 + 0.12)
    out = []
    # Main body: flat, slightly inward-leaning sides, chamfered roof edges, long bustle.
    body = [
        (-hw + 0.08, fy, z0), (hw - 0.08, fy, z0), (-hw + 0.08, ry, z0 + 0.08), (hw - 0.08, ry, z0 + 0.08),
        (-hw, fy, z1 - 0.08), (hw, fy, z1 - 0.08), (-hw, ry + 0.04, z1 - 0.08), (hw, ry + 0.04, z1 - 0.08),
        (-hw + 0.08, fy - 0.04, z1), (hw - 0.08, fy - 0.04, z1), (-hw + 0.08, ry + 0.1, z1), (hw - 0.08, ry + 0.1, z1),
    ]
    out.append(tag(S.hull_of('turret_body', body, d, bev=0.03), 'paint'))
    # Turret ring skirt under the body.
    out.append(tag(S.cyl('ring', (0, t['ring_y'], t['base_z'] + 0.05), 1.25, 0.1, 'z', d, segs=(48 if d == 'hi' else 16), bev=0.01), 'paint'))
    for sx in (-1, 1):
        # Spaced-armour wedge (2A5 and later): an arrowhead plate block on each side of the
        # mantlet, its top sloping down to a sharp front edge, open and dark underneath.
        pts = [
            (sx * mw, fy - 0.02, z1), (sx * hw, fy - 0.02, z1 - 0.02),
            (sx * mw, fy - 0.02, wb), (sx * hw, fy - 0.02, wb),
            (sx * mw, tip, tz), (sx * mw, tip - 0.06, wb + 0.06),
            (sx * hw, fy + 0.32, z1 - 0.06), (sx * hw, fy + 0.28, wb + 0.02),
            (sx * (mw + 0.25), tip - 0.18, tz + 0.02), (sx * (mw + 0.25), tip - 0.22, wb + 0.05),
        ]
        out.append(tag(S.hull_of('wedge', pts, d, bev=0.02), 'paint'))
        # Side armour module: a thick slab on the front two thirds of each turret side, its
        # front end cut back at an angle to meet the wedge.
        xs = sx * (hw + 0.12)
        side = [
            (sx * hw, fy + 0.26, wb + 0.02), (sx * hw, fy + 0.3, z1 - 0.1),
            (xs, fy + 0.06, wb + 0.02), (xs, fy + 0.1, z1 - 0.1),
            (sx * hw, -0.55, z0 + 0.04), (sx * hw, -0.55, z1 - 0.06),
            (xs, -0.55, z0 + 0.04), (xs, -0.55, z1 - 0.06),
            (sx * hw, fy - 0.3, z0 + 0.04), (xs, fy - 0.3, z0 + 0.04),
        ]
        out.append(tag(S.hull_of('side_module', side, d, bev=0.02), 'paint'))
        # Stowage baskets on the bustle sides (tarp-covered).
        out.append(tag(S.box('side_basket', (sx * (hw + 0.14), -1.45, z0 + 0.24), (0.28, 1.25, 0.44), d, bev=0.04), 'tarp'))
        # Smoke grenade launchers: a row of four tubes on the roof edge behind the side module,
        # pointing forward, up and out.
        out.append(tag(S.box('smoke_base', (sx * (hw - 0.1), -0.82, z1 + 0.05), (0.2, 0.5, 0.1), d, bev=0.012), 'paint'))
        for k in range(4):
            yy = -0.64 - k * 0.12
            tube = S.cyl('smoke', (0, 0, 0), 0.045, 0.26, 'y', d, segs=(16 if d == 'hi' else 6), bev=0.004)
            tube.data.transform(Matrix.Translation((sx * (hw - 0.08), yy, z1 + 0.15)) @ Matrix.Rotation(sx * -0.35, 4, 'Z') @ Matrix.Rotation(0.5, 4, 'X') @ Matrix.Translation((0, 0.08, 0)))
            out.append(tag(tube, 'steel_dark'))
    # Mantlet between the wedges, and the gun's armoured collar is part of the gun.
    # The mantlet sits low in the V between the wedges; the gun comes out of its middle.
    mz0, mz1 = wb - 0.04, z1 - 0.22
    out.append(tag(S.hull_of('mantlet', [(-mw, fy, mz0), (mw, fy, mz0), (-mw, fy, mz1 + 0.1), (mw, fy, mz1 + 0.1), (-mw + 0.06, fy + 0.4, mz0 + 0.04), (mw - 0.06, fy + 0.4, mz0 + 0.04), (-mw + 0.06, fy + 0.34, mz1), (mw - 0.06, fy + 0.34, mz1)], d, bev=0.03), 'paint'))
    # Rear stowage box across the bustle.
    out.append(tag(S.box('rear_box', (0, ry - 0.22, z0 + 0.27), (2 * hw - 0.3, 0.44, 0.46), d, bev=0.03), 'paint'))
    out.append(tag(S.box('rear_tarp', (0, ry - 0.22, z0 + 0.54), (2 * hw - 0.45, 0.4, 0.16), d, bev=0.05), 'tarp'))
    # Roof: hatches, gunner's sight (EMES) doghouse, commander's PERI, the remote weapon station.
    out.append(tag(S.cyl('hatch_cdr', (0.72, -0.45, z1 + 0.04), 0.36, 0.08, 'z', d, segs=(40 if d == 'hi' else 12), bev=0.015), 'paint'))
    out.append(tag(S.cyl('hatch_ldr', (-0.75, -0.25, z1 + 0.04), 0.36, 0.08, 'z', d, segs=(40 if d == 'hi' else 12), bev=0.015), 'paint'))
    ex0, ex1 = mw + 0.06, mw + 0.66
    # The doghouse is a tall armoured box with an open front frame around the sight window.
    out.append(tag(S.hull_of('emes', [(ex0, fy - 0.62, z1), (ex1, fy - 0.62, z1), (ex0, fy - 0.12, z1), (ex1, fy - 0.12, z1), (ex0 + 0.02, fy - 0.6, z1 + 0.52), (ex1 - 0.02, fy - 0.6, z1 + 0.52), (ex0 + 0.02, fy - 0.12, z1 + 0.52), (ex1 - 0.02, fy - 0.12, z1 + 0.52)], d, bev=0.02), 'paint'))
    out.append(tag(S.box('emes_glass', ((ex0 + ex1) / 2, fy - 0.1, z1 + 0.27), (0.42, 0.03, 0.3), d, bev=0.005), 'glass'))
    for sx in (-1, 1):
        out.append(tag(S.box('emes_frame', ((ex0 + ex1) / 2 + sx * 0.27, fy - 0.02, z1 + 0.26), (0.06, 0.2, 0.52), d, bev=0.01), 'paint'))
    out.append(tag(S.box('emes_lid', ((ex0 + ex1) / 2, fy - 0.02, z1 + 0.5), (0.6, 0.2, 0.05), d, bev=0.01), 'paint'))
    out.append(tag(S.box('emes_sill', ((ex0 + ex1) / 2, fy - 0.02, z1 + 0.05), (0.6, 0.2, 0.1), d, bev=0.01), 'paint'))
    # PERI R17: a tall sight head on a short neck, right of centre behind the EMES.
    px, py = 0.42, 0.62
    ph = 0.3
    out.append(tag(S.cyl('peri_base', (px, py, z1 + 0.05), 0.24, 0.1, 'z', d, bev=0.01), 'paint'))
    out.append(tag(S.cyl('peri_col', (px, py, z1 + 0.1 + ph / 2), 0.13, ph, 'z', d, bev=0.01), 'paint'))
    hz = z1 + 0.1 + ph + 0.25
    out.append(tag(S.box('peri_head', (px, py, hz), (0.52, 0.46, 0.5), d, bev=0.025), 'paint'))
    out.append(tag(S.box('peri_glass', (px, py + 0.235, hz + 0.02), (0.36, 0.03, 0.3), d, bev=0.006), 'glass'))
    out.append(tag(S.box('peri_hood', (px, py + 0.22, hz + 0.27), (0.56, 0.16, 0.04), d, bev=0.008), 'paint'))
    for sx in (-1, 1):
        out.append(tag(S.box('peri_cheek', (px + sx * 0.26, py + 0.25, hz + 0.02), (0.04, 0.1, 0.5), d, bev=0.008), 'paint'))
    out += turret_rws(sp, d)
    # Active protection: four radar panels standing upright at the corners of the roof.
    for sx, sy in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
        px_, py_ = sx * (hw - 0.2), (fy - 0.2) if sy > 0 else (ry + 0.4)
        out.append(tag(S.box('aps_post', (px_, py_, z1 + 0.11), (0.1, 0.1, 0.22), d, bev=0.01), 'paint'))
        pan = S.box('aps_panel', (0, 0, 0), (0.4, 0.09, 0.5), d, bev=0.015)
        pan.data.transform(Matrix.Translation((px_, py_, z1 + 0.47)) @ Matrix.Rotation(-math.atan2(sx, sy), 4, 'Z'))
        out.append(tag(pan, 'aps'))
    # Antennas on the rear corners.
    for sx in (-1, 1):
        out.append(tag(S.cyl('ant_base', (sx * 1.3, -1.75, z1 + 0.06), 0.05, 0.12, 'z', d, segs=(12 if d == 'hi' else 6), bev=0.005), 'steel_dark'))
        out.append(tag(S.cyl('antenna', (sx * 1.3, -1.75, z1 + 1.3), 0.009, 2.4, 'z', d, segs=(6 if d == 'hi' else 3), bev=0, r2=0.005), 'black'))
    if d == 'hi':
        out += turret_detail_hi(sp)
    return out


def turret_rws(sp, d):
    """Remote weapon station (FLW 200 type) over the loader's hatch: pedestal, turning base, a
    yoke with the sensor pack on one arm and the ammunition box on the other, and the machine
    gun on the cradle between them, raised a little."""
    t = sp['turret']
    z1 = t['roof_z']
    rx, ry_ = -0.78, -0.62
    out = []
    out.append(tag(S.cyl('rws_ped', (rx, ry_, z1 + 0.1), 0.22, 0.2, 'z', d, bev=0.012), 'paint'))
    out.append(tag(S.box('rws_base', (rx, ry_, z1 + 0.27), (0.66, 0.6, 0.14), d, bev=0.02), 'paint'))
    for sx in (-1, 1):
        out.append(tag(S.box('rws_arm', (rx + sx * 0.29, ry_ - 0.02, z1 + 0.56), (0.07, 0.42, 0.46), d, bev=0.015), 'paint'))
    # Sensor pack: day and thermal cameras and the laser range finder, on the outer (left) arm.
    sxp = rx - 0.47
    out.append(tag(S.box('rws_sensor', (sxp, ry_ + 0.02, z1 + 0.66), (0.3, 0.48, 0.5), d, bev=0.025), 'paint'))
    out.append(tag(S.cyl('rws_ring1', (sxp, ry_ + 0.27, z1 + 0.76), 0.1, 0.05, 'y', d, bev=0.006), 'steel_dark'))
    out.append(tag(S.cyl('rws_lens1', (sxp, ry_ + 0.29, z1 + 0.76), 0.075, 0.04, 'y', d, bev=0.004), 'glass'))
    out.append(tag(S.cyl('rws_ring2', (sxp, ry_ + 0.27, z1 + 0.55), 0.075, 0.05, 'y', d, bev=0.006), 'steel_dark'))
    out.append(tag(S.cyl('rws_lens2', (sxp, ry_ + 0.29, z1 + 0.55), 0.055, 0.04, 'y', d, bev=0.004), 'glass'))
    out.append(tag(S.cyl('rws_lens3', (sxp + 0.1, ry_ + 0.27, z1 + 0.86), 0.03, 0.03, 'y', d, bev=0.003), 'glass'))
    out.append(tag(S.box('rws_hood', (sxp, ry_ + 0.24, z1 + 0.93), (0.32, 0.12, 0.03), d, bev=0.006), 'paint'))
    # Ammunition box on the inner (right) arm.
    out.append(tag(S.box('rws_ammo', (rx + 0.45, ry_ - 0.04, z1 + 0.56), (0.24, 0.42, 0.34), d, bev=0.015), 'paint'))
    # Cradle and machine gun, raised about 15 degrees around the yoke pivot.
    piv = Vector((rx, ry_, z1 + 0.62))
    m = Matrix.Translation(piv) @ Matrix.Rotation(0.26, 4, 'X') @ Matrix.Translation(-piv)
    gun = [
        tag(S.box('rws_cradle', (rx, ry_ + 0.02, z1 + 0.66), (0.48, 0.5, 0.2), d, bev=0.02), 'paint'),
        tag(S.box('rws_receiver', (rx, ry_ + 0.05, z1 + 0.82), (0.16, 0.85, 0.17), d, bev=0.015), 'steel_dark'),
        tag(S.cyl('rws_barrel', (rx, ry_ + 1.05, z1 + 0.84), 0.026, 1.2, 'y', d, segs=(16 if d == 'hi' else 6), bev=0.003), 'steel_dark'),
        tag(S.cyl('rws_jacket', (rx, ry_ + 0.62, z1 + 0.84), 0.042, 0.34, 'y', d, segs=(16 if d == 'hi' else 6), bev=0.003), 'steel_dark'),
        tag(S.cyl('rws_muzzle', (rx, ry_ + 1.66, z1 + 0.84), 0.035, 0.1, 'y', d, segs=(12 if d == 'hi' else 6), bev=0.003), 'steel_dark'),
    ]
    for o in gun:
        o.data.transform(m)
    out += gun
    return out


def turret_detail_hi(sp):
    t = sp['turret']
    hw = t['half_width']
    z0 = t['base_z'] + 0.08
    z1 = t['roof_z']
    fy = t['front_y']
    out = []
    # Cover plates on the side modules: elongated hexagons with bolt circles (as in the photo).
    for sx in (-1, 1):
        x = sx * (hw + 0.12)
        cz = (z0 + z1) / 2 + 0.03
        for cy in (fy - 0.45, -0.05):
            hexp = []
            for k in range(6):
                a = math.pi / 3 * k + math.pi / 6
                hexp.append((cy + math.cos(a) * 0.5, cz + math.sin(a) * 0.26))
            out.append(tag(S.prism_x('hexplate', hexp, min(x, x + sx * 0.014), max(x, x + sx * 0.014), 'hi', bev=0.004), 'paint'))
            for k in range(6):
                a = math.pi / 3 * k + math.pi / 6
                out.append(tag(S.cyl('hbolt', (x + sx * 0.018, cy + math.cos(a) * 0.42, cz + math.sin(a) * 0.2), 0.016, 0.02, 'x', 'hi', segs=8, bev=0), 'paint'))
        # Bolt rows along the top and the bottom of the side module.
        for k in range(10):
            yy = fy - 0.2 - k * 0.24
            for zz in (z0 + 0.1, z1 - 0.12):
                out.append(tag(S.cyl('sbolt', (x + sx * 0.006, yy, zz), 0.014, 0.02, 'x', 'hi', segs=8, bev=0), 'paint'))
        # Grab handles along the roof edge.
        for y in (0.9, -1.0):
            out.append(tag(S.box('handle', (sx * (hw - 0.05), y, z1 + 0.05), (0.03, 0.5, 0.03), 'hi', bev=0.006), 'paint'))
        # Bolts along the wedge top.
        for k in range(6):
            out.append(tag(S.cyl('wbolt', (sx * (t['mantlet_half_width'] + 0.14 + k * 0.2), fy + 0.12, z1 - 0.02), 0.016, 0.02, 'z', 'hi', segs=8, bev=0), 'paint'))
    # Roof plate seams and a hinge and handle on each hatch.
    out.append(tag(S.box('seam', (0, 0.2, z1 + 0.004), (2 * hw - 0.3, 0.02, 0.01), 'hi', bev=0.003), 'paint'))
    out.append(tag(S.box('seam', (0, -1.3, z1 + 0.004), (2 * hw - 0.3, 0.02, 0.01), 'hi', bev=0.003), 'paint'))
    for x, y in ((0.72, -0.45), (-0.75, -0.25)):
        out.append(tag(S.cyl('hinge', (x, y - 0.38, z1 + 0.06), 0.035, 0.3, 'x', 'hi', segs=12, bev=0), 'paint'))
        out.append(tag(S.box('hatch_handle', (x, y + 0.15, z1 + 0.1), (0.18, 0.025, 0.025), 'hi', bev=0.006), 'paint'))
    # Ribs on the rear box.
    for k in range(5):
        out.append(tag(S.box('rib', (-1.2 + k * 0.6, t['rear_y'] - 0.445, z0 + 0.27), (0.03, 0.012, 0.4), 'hi', bev=0.003), 'paint'))
    # Straps over the baskets.
    for sx in (-1, 1):
        for y in (-1.0, -1.45, -1.9):
            out.append(tag(S.box('strap', (sx * (hw + 0.285), y, t['base_z'] + 0.32), (0.012, 0.05, 0.42), 'hi', bev=0.003), 'black'))
    return out


def gun_parts(sp, d):
    g = sp['gun']
    t = sp['turret']
    _, ty, tz = t['trunnion']
    y0 = g['mantlet_y']
    y1 = g['muzzle_y']
    L = y1 - y0
    br = g['barrel_r']
    sr = g['sleeve_r']
    ev = g['evacuator']
    ey = y0 + ev['at'] * L
    # Armoured collar coming out of the mantlet, tapering into the thermal sleeve.
    rings = [
        (y0 - 0.2, 0.0), (y0 - 0.2, 0.31), (y0 + 0.08, 0.31), (y0 + 0.12, 0.27), (y0 + 0.3, 0.22), (y0 + 0.55, 0.18),
        (y0 + 0.6, sr + 0.012), (y0 + 0.7, sr),
    ]
    # Thermal sleeve with clamping bands, the bore evacuator, then sleeve again to the muzzle.
    band_ys = [y0 + 1.15, ey - ev['length'] / 2 - 0.3, ey + ev['length'] / 2 + 0.65, y1 - 1.35]
    seq = []
    for b in band_ys:
        seq += [(b - 0.035, sr), (b - 0.03, sr + 0.014), (b + 0.03, sr + 0.014), (b + 0.035, sr)]
    seq += [(ey - ev['length'] / 2 - 0.1, sr), (ey - ev['length'] / 2, ev['r']), (ey + ev['length'] / 2, ev['r']), (ey + ev['length'] / 2 + 0.1, sr)]
    seq.sort()
    rings += seq
    # Bare barrel for the last half metre with the muzzle, and the bore.
    rings += [(y1 - 0.5, sr), (y1 - 0.47, br + 0.01), (y1 - 0.03, br + 0.01), (y1, br - 0.008), (y1, 0.06), (y1 - 0.4, 0.06), (y1 - 0.4, 0.0)]
    segs = 40 if d == 'hi' else 16
    barrel = S.lathe('gun_barrel', (0, 0, 0), rings, 'y', d, segs=segs, cap=False)
    barrel.data.transform(Matrix.Translation((0, 0, tz)))
    out = [tag(barrel, 'paint_gun')]
    # Muzzle reference sensor on top of the muzzle, on a small bracket.
    out.append(tag(S.box('mrs', (0, y1 - 0.2, tz + br + 0.06), (0.08, 0.18, 0.08), d, bev=0.01), 'steel_dark'))
    out.append(tag(S.box('mrs_bracket', (0, y1 - 0.2, tz + br + 0.01), (0.05, 0.06, 0.04), d, bev=0.005), 'steel_dark'))
    # Coaxial MG port beside the gun.
    out.append(tag(S.cyl('coax', (0.3, t['front_y'] + 0.36, tz - 0.04), 0.04, 0.16, 'y', d, segs=(12 if d == 'hi' else 6), bev=0.004), 'steel_dark'))
    if d == 'hi':
        # Clamp bolts on the sleeve bands and a seam along the top of the sleeve.
        for b in band_ys:
            for k in range(4):
                a = math.pi / 2 * k + math.pi / 4
                out.append(tag(S.cyl('cbolt', (math.cos(a) * (sr + 0.018), b, tz + math.sin(a) * (sr + 0.018)), 0.012, 0.03, 'y', 'hi', segs=6, bev=0), 'paint_gun'))
    return out


def squash_upper_hull(obs, z_from, k):
    """Scale the hull above z_from by k in height: sets the deck height from 'deck_target'
    without moving the running gear (the parts are laid out for a 1.8 m deck)."""
    for ob in obs:
        for v in ob.data.vertices:
            if v.co.z > z_from:
                v.co.z = z_from + (v.co.z - z_from) * k
        ob.data.update()


def build(sp, d):
    hull = hull_parts(sp, d) + skirts(sp, d, 1) + skirts(sp, d, -1)
    h = sp['hull']
    if 'deck_target' in h:
        z_from = h.get('squash_from', 1.12)
        squash_upper_hull(hull, z_from, (h['deck_target'] - z_from) / (h['deck_z'] - z_from))
    parts = {
        'hull': hull,
        'wheels_r': running_gear(sp, d, 1),
        'wheels_l': running_gear(sp, d, -1),
        'turret': turret_parts(sp, d),
        'gun': gun_parts(sp, d),
    }
    tr, pitch_r = track(sp, d, 1)
    tl, _ = track(sp, d, -1)
    parts['track_r'] = tr
    parts['track_l'] = tl
    return parts, pitch_r

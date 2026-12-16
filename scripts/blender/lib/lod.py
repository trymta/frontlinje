"""Detail levels and export for the model builder (docs/kamp.md, section 19, steps 9 and 12).

LOD0 is the baked lo build. LOD1 and LOD2 drop the small parts (lamps, bolts, periscopes, then
antennas and machine guns), rebuild the tracks with fewer sections and decimate the rest to the
triangle budget in the JSON file (lod_tris), keeping the UVs so all levels share the textures.

The glTF file has one root node per level ("LOD0", "LOD1", "LOD2"), each with the parts hull,
wheels_l, wheels_r, track_l, track_r and turret, and gun under turret. The turret's origin is its
pivot (0, ring_y, 0) and the gun's is the trunnion, so the game can turn and raise them.
Blender's x right, y forward, z up becomes glTF's x, z, -y (y up) on export.
"""

import json
import math
import os
import struct

import bmesh
import bpy
from mathutils import Matrix, Vector

from . import parts as P
from . import shapes as S

PARTS = ['hull', 'wheels_l', 'wheels_r', 'track_l', 'track_r', 'turret', 'gun']
# Smallest part kept, by the diagonal of its bounding box (m), and thinnest (second dimension).
DROP = {1: (0.22, 0.0), 2: (0.6, 0.07)}
TRACK_STEP = {1: 0.45, 2: 1.1}


def copy_ob(ob, name):
    c = ob.copy()
    c.data = ob.data.copy()
    bpy.context.scene.collection.objects.link(c)
    c.name = name
    return c


def drop_small(ob, diag_min, thin_min):
    """Delete loose parts that are too small (or too thin) to be seen at this distance."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.verts.ensure_lookup_table()
    seen = set()
    doomed = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack = [v]
        comp = []
        seen.add(v.index)
        while stack:
            a = stack.pop()
            comp.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in seen:
                    seen.add(b.index)
                    stack.append(b)
        lo = Vector((min(p.co.x for p in comp), min(p.co.y for p in comp), min(p.co.z for p in comp)))
        hi = Vector((max(p.co.x for p in comp), max(p.co.y for p in comp), max(p.co.z for p in comp)))
        dims = sorted(hi - lo)
        if (hi - lo).length < diag_min or dims[1] < thin_min:
            doomed += comp
    if doomed:
        bmesh.ops.delete(bm, geom=doomed, context='VERTS')
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.validate(clean_customdata=False)


def decimate(ob, target):
    n = S.tris(ob)
    if n <= target or n == 0:
        return
    m = ob.modifiers.new('dec', 'DECIMATE')
    m.decimate_type = 'COLLAPSE'
    m.ratio = max(0.01, target / n)
    m.use_collapse_triangulate = True
    S.apply_modifiers(ob)
    ob.data.validate(clean_customdata=False)


def coarse_track(sp, src, level, pitch, name):
    """The track band again with fewer sections; same UV rule (u counts links)."""
    rg = sp['running_gear']
    side = 1 if src['group'] == 'track_r' else -1
    loop = P.track_path(sp)
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(loop, loop[1:] + loop[:1]))
    if area < 0:
        loop = list(reversed(loop))
    pts = P.convex_hull_2d(loop) if level == 2 else loop
    pts = P.resample(pts, TRACK_STEP[level])
    ob = P.band(name, pts, side * rg['track_x'], rg['track_width'], rg['track_thickness'], pitch)
    ob.data.materials.append(src.data.materials[0])
    return ob


def make_lods(sp, result):
    lo = result['lo']
    budget = sp.get('lod_tris', [20000, 3000, 600])
    levels = {0: dict(lo)}
    total0 = sum(S.tris(o) for o in lo.values())
    for level in (1, 2):
        obs = {}
        target = budget[level]
        tracks = {}
        for g in ('track_l', 'track_r'):
            if g in lo:
                tracks[g] = coarse_track(sp, lo[g], level, result['pitch'], f'{g}@LOD{level}')
                tracks[g]['group'] = g
        left = target - sum(S.tris(o) for o in tracks.values())
        others = [g for g in PARTS if g in lo and g not in tracks]
        rest0 = sum(S.tris(lo[g]) for g in others)
        for g in others:
            c = copy_ob(lo[g], f'{g}@LOD{level}')
            c['group'] = g
            diag, thin = DROP[level]
            drop_small(c, diag, thin)
            share = S.tris(lo[g]) / max(1, rest0)
            # The wheels hide behind the skirts at a distance: they get less than their share.
            if g.startswith('wheels'):
                share *= 0.5
            decimate(c, max(24, int(left * share)))
            obs[g] = c
        obs.update(tracks)
        levels[level] = obs
    for k, obs in levels.items():
        print(f'[lod] LOD{k}: {sum(S.tris(o) for o in obs.values())} tris (LOD0 had {total0})')
    return levels


def rig(sp, obs, level, root):
    """Origins at the pivots, gun under turret, everything under the LOD root."""
    t = sp['turret']
    pivot = Vector((0.0, t['ring_y'], 0.0))
    trunnion = Vector(t['trunnion'])
    for g, ob in obs.items():
        ob.name = f'{g}@LOD{level}'
        ob.data.name = f'{g}_LOD{level}'
        ob.parent = root
    tur = obs.get('turret')
    if tur:
        tur.data.transform(Matrix.Translation(-pivot))
        tur.location = pivot
    gun = obs.get('gun')
    if gun:
        gun.data.transform(Matrix.Translation(-trunnion))
        gun.parent = tur if tur else root
        gun.location = trunnion - (pivot if tur else Vector())


def rename_glb_nodes(path):
    """Blender needs unique names; the game wants the plain part names under each LOD node."""
    with open(path, 'rb') as f:
        data = f.read()
    magic, version, _ = struct.unpack_from('<III', data, 0)
    jlen, jtype = struct.unpack_from('<II', data, 12)
    js = json.loads(data[20:20 + jlen])
    rest = data[20 + jlen:]
    for n in js.get('nodes', []):
        if '@' in n.get('name', ''):
            n['name'] = n['name'].split('@')[0]
    out = json.dumps(js, separators=(',', ':')).encode()
    out += b' ' * ((4 - len(out) % 4) % 4)
    total = 12 + 8 + len(out) + len(rest)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', magic, version, total))
        f.write(struct.pack('<II', len(out), jtype))
        f.write(out)
        f.write(rest)


def export(sp, result, path):
    levels = make_lods(sp, result)
    roots = []
    for level, obs in levels.items():
        root = bpy.data.objects.new(f'LOD{level}', None)
        bpy.context.scene.collection.objects.link(root)
        rig(sp, obs, level, root)
        roots.append(root)
    result['levels'] = levels
    result['roots'] = roots
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive:
            c.select_set(True)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_tangents=True,
        export_normals=True,
        export_texcoords=True,
        export_materials='EXPORT',
        export_image_format='WEBP',
        export_image_quality=88,
        export_extras=False,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    rename_glb_nodes(path)
    t = sp['turret']
    meta = {
        'id': sp['id'],
        'file': os.path.basename(path),
        'axes': 'metres; x right, y forward, z up (glTF file is y up: glTF (x, y, z) = (x, z, -y))',
        'turretPivot': [0.0, t['ring_y'], 0.0],
        'gunPivot': list(t['trunnion']),
        'linkPitch': round(result['pitch'], 5),
        'length': sp['check']['length_gun_forward'],
        'hullLength': sp['check']['hull_length'],
        'tris': [sum(S.tris(o) for o in levels[k].values()) for k in sorted(levels)],
        'bytes': os.path.getsize(path),
        'atlas': result.get('atlas'),
    }
    with open(os.path.splitext(path)[0] + '.json', 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=2)
        f.write('\n')
    print(f'[lod] exported {path}: {meta["bytes"] / 1e6:.2f} MB, tris {meta["tris"]}')
    return meta


def pose(result, sp, traverse_deg=0.0, elevation_deg=0.0, level=0):
    """Show one level only, with the turret turned and the gun raised, for the preview renders."""
    levels = result.get('levels') or {0: result['lo']}
    for k, obs in levels.items():
        for ob in obs.values():
            ob.hide_render = k != level
            ob.hide_viewport = k != level
    obs = levels[level]
    if 'roots' not in result:
        rig(sp, obs, level, None)
    if 'turret' in obs:
        obs['turret'].rotation_euler = (0, 0, math.radians(-traverse_deg))
    if 'gun' in obs:
        obs['gun'].rotation_euler = (math.radians(elevation_deg), 0, 0)


def show_glb(path, level=0, traverse_deg=0.0, elevation_deg=0.0):
    """Import an exported file (once) and show one level, posed, for checking what the game gets."""
    roots = [o for o in bpy.data.objects if o.name.startswith('LOD') and o.type == 'EMPTY']
    if not roots:
        bpy.ops.import_scene.gltf(filepath=path)
        roots = [o for o in bpy.data.objects if o.name.startswith('LOD') and o.type == 'EMPTY']
    for r in roots:
        on = r.name == f'LOD{level}'
        for c in r.children_recursive:
            c.hide_render = not on
            c.hide_viewport = not on
        if on:
            for c in r.children_recursive:
                base = c.name.split('.')[0]
                if base == 'turret':
                    c.rotation_mode = 'XYZ'
                    c.rotation_euler = (0, 0, math.radians(-traverse_deg))
                elif base == 'gun':
                    c.rotation_mode = 'XYZ'
                    c.rotation_euler = (math.radians(elevation_deg), 0, 0)

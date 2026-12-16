"""Baking for the model builder (docs/kamp.md, section 19, step 8): the detailed 'hi' build is
baked onto the game mesh 'lo' as PBR textures.

- Two atlases: "hull" (hull, skirts, wheels) and "turret" (turret and gun), each with base colour,
  a tangent-space normal map and an ORM map (R ambient occlusion, G roughness, B metallic).
- One tile for the tracks: a single link baked from detailed links onto a flat strip, repeated
  along the track (u counts links), so the game can roll the tracks by moving u.

`bake_vehicle` returns the lo objects with their final materials, ready for lod.py.
"""

import math
import os
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix

from . import materials as M
from . import parts as P
from . import shapes as S

ATLASES = {'hull': ['hull', 'wheels_l', 'wheels_r'], 'turret': ['turret', 'gun']}
GROUPS = ['hull', 'wheels_l', 'wheels_r', 'track_l', 'track_r', 'turret', 'gun']


def log(*a):
    print('[bake]', *a, flush=True)


def select_only(obs, active=None):
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active or obs[0]


def new_image(name, size, color=(0, 0, 0, 1), non_color=False):
    w, h = (size, size) if isinstance(size, int) else size
    img = bpy.data.images.new(name, w, h, alpha=False, float_buffer=False)
    img.generated_color = color
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    return img


# Texel density relative to the hull: the wheels are mostly hidden by the skirts and covered in
# mud, the gun and the turret front are what the camera sees most.
DENSITY = {'wheels_l': 0.5, 'wheels_r': 0.5, 'gun': 1.3}


def unwrap(obs, margin=0.004):
    """Smart UV project every object, scale by DENSITY, then pack all islands into one atlas."""
    select_only(obs)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for ob in obs:
        k = DENSITY.get(ob.get('group', ''), 1.0)
        if k != 1.0:
            uv = ob.data.uv_layers.active.data
            co = np.empty(len(uv) * 2, dtype=np.float32)
            uv.foreach_get('uv', co)
            uv.foreach_set('uv', co * k)
    select_only(obs)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=margin)
    bpy.ops.object.mode_set(mode='OBJECT')


def triangulate(ob):
    """Triangulate before baking, so the exported triangles match the baked tangent space."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='BEAUTY', ngon_method='BEAUTY')
    bm.to_mesh(ob.data)
    bm.free()


def bake_material(name, image):
    """A material for the lo objects whose only job is to hold the active bake target."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.name = 'TARGET'
    tex.image = image
    nt.nodes.active = tex
    return m


def set_target(mat, image):
    tex = mat.node_tree.nodes['TARGET']
    tex.image = image
    mat.node_tree.nodes.active = tex


class MetalOff:
    """While baking the colour, metallic parts must count as diffuse, or the colour pass sees black."""

    def __init__(self, mats):
        self.mats = mats
        self.saved = []

    def __enter__(self):
        for m in self.mats:
            for nd in m.node_tree.nodes:
                if nd.type == 'BSDF_PRINCIPLED':
                    sock = nd.inputs['Metallic']
                    src = sock.links[0].from_socket if sock.links else None
                    self.saved.append((m, nd, src, sock.default_value))
                    for l in list(sock.links):
                        m.node_tree.links.remove(l)
                    sock.default_value = 0.0
        return self

    def __exit__(self, *a):
        for m, nd, src, val in self.saved:
            nd.inputs['Metallic'].default_value = val
            if src is not None:
                m.node_tree.links.new(src, nd.inputs['Metallic'])


def metal_emission(mats, on):
    for m in mats:
        nd = m.node_tree.nodes.get('METAL_BAKE')
        if nd:
            nd.inputs['Strength'].default_value = 1.0 if on else 0.0


def bake_pass(kind, pairs, images, mat, samples, hi_mats, extrusion=0.03, ray=0.09, margin=8):
    """Bake one pass for every (lo, [hi]) pair into the same image."""
    sc = bpy.context.scene
    sc.cycles.samples = samples
    img = images[kind]
    set_target(mat, img)
    for lo, his in pairs:
        select_only(his + [lo], lo)
        kw = dict(use_selected_to_active=True, cage_extrusion=extrusion, max_ray_distance=ray, margin=margin, use_clear=False, target='IMAGE_TEXTURES')
        if kind == 'color':
            with MetalOff(hi_mats):
                bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, **kw)
        elif kind == 'normal':
            bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', **kw)
        elif kind == 'rough':
            bpy.ops.object.bake(type='ROUGHNESS', **kw)
        elif kind == 'metal':
            metal_emission(hi_mats, True)
            try:
                bpy.ops.object.bake(type='EMIT', **kw)
            finally:
                metal_emission(hi_mats, False)
        elif kind == 'ao':
            bpy.ops.object.bake(type='AO', **kw)


def pixels(img):
    a = np.empty(img.size[0] * img.size[1] * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(img.size[1], img.size[0], 4)


def compose_orm(name, ao, rough, metal):
    w, h = ao.size
    out = new_image(name, (w, h), non_color=True)
    a = pixels(ao)
    r = pixels(rough)
    m = pixels(metal)
    o = np.ones_like(a)
    # A little lift on the occlusion: the base colour already carries some crevice dirt.
    o[..., 0] = 0.12 + 0.88 * a[..., 0]
    o[..., 1] = np.clip(r[..., 0], 0.04, 1.0)
    o[..., 2] = np.clip(m[..., 0], 0.0, 1.0)
    out.pixels.foreach_set(o.ravel())
    out.update()
    return out


def gltf_output_group():
    """The node group the glTF exporter reads the occlusion map from."""
    g = bpy.data.node_groups.get('glTF Material Output')
    if g:
        return g
    g = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    if hasattr(g, 'interface'):
        g.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    else:
        g.inputs.new('NodeSocketFloat', 'Occlusion')
    return g


def final_material(name, base, normal, orm, repeat=False):
    """The game material: base colour, normal map and ORM, as glTF expects them."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for nd in list(nt.nodes):
        nt.nodes.remove(nd)
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(p.outputs[0], out.inputs['Surface'])
    tb = nt.nodes.new('ShaderNodeTexImage')
    tb.image = base
    tn = nt.nodes.new('ShaderNodeTexImage')
    tn.image = normal
    to = nt.nodes.new('ShaderNodeTexImage')
    to.image = orm
    for t in (tb, tn, to):
        t.extension = 'REPEAT' if repeat else 'EXTEND'
    nt.links.new(tb.outputs['Color'], p.inputs['Base Color'])
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    sep = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(to.outputs['Color'], sep.inputs['Color'])
    nt.links.new(sep.outputs['Green'], p.inputs['Roughness'])
    nt.links.new(sep.outputs['Blue'], p.inputs['Metallic'])
    grp = nt.nodes.new('ShaderNodeGroup')
    grp.node_tree = gltf_output_group()
    nt.links.new(sep.outputs['Red'], grp.inputs['Occlusion'])
    return m


def save(img, path):
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    # Keep the image packed so the exporter and the preview do not depend on the file.
    img.pack()


def join_groups(parts, suffix):
    out = {}
    for g in GROUPS:
        obs = [o for o in parts.get(g, []) if o.type == 'MESH']
        if not obs:
            continue
        ob = S.join(f'{g}_{suffix}', obs)
        ob['group'] = g
        out[g] = ob
    return out


def bake_set(name, pairs, size, samples, hi_mats, out_dir, repeat=False):
    """All passes for one atlas. Returns the final material."""
    t = time.time()
    imgs = {
        'color': new_image(f'{name}_color_raw', size, (0.2, 0.22, 0.16, 1)),
        'normal': new_image(f'{name}_normal', size, (0.5, 0.5, 1.0, 1), non_color=True),
        'rough': new_image(f'{name}_rough', size, (0.7, 0.7, 0.7, 1), non_color=True),
        'metal': new_image(f'{name}_metal', size, (0, 0, 0, 1), non_color=True),
        'ao': new_image(f'{name}_ao', size, (1, 1, 1, 1), non_color=True),
    }
    mat = bake_material(f'bake_{name}', imgs['color'])
    for lo, _ in pairs:
        lo.data.materials.clear()
        lo.data.materials.append(mat)
    passes = [('normal', 1), ('color', max(8, samples // 2)), ('rough', 4), ('metal', 2), ('ao', samples)]
    for kind, n in passes:
        bake_pass(kind, pairs, imgs, mat, n, hi_mats)
        log(f'{name}: {kind} {time.time() - t:.0f} s')
    base = imgs['color']
    base.name = f'{name}_basecolor'
    orm = compose_orm(f'{name}_orm', imgs['ao'], imgs['rough'], imgs['metal'])
    for key, img in (('basecolor', base), ('normal', imgs['normal']), ('orm', orm)):
        save(img, os.path.join(out_dir, f'{name}_{key}.png'))
    fm = final_material(name, base, imgs['normal'], orm, repeat=repeat)
    for lo, _ in pairs:
        lo.data.materials.clear()
        lo.data.materials.append(fm)
    return fm


def bake_track_tile(sp, size, samples, hi_mats, out_dir):
    """Bake one link of the track onto a flat strip, away from the vehicle (no stray rays)."""
    lo = P.track_tile(sp, 'lo')
    his = P.track_tile(sp, 'hi')
    off = Matrix.Translation((50, 0, 0.45))
    lo.data.transform(off)
    for h in his:
        h.data.transform(off)
        h.data.materials.clear()
        h.data.materials.append(hi_mats[h.get('mat', 'steel')])
    hi = S.join('tile_hi', his)
    mat = bake_set('track', [(lo, [hi])], size, samples, list(hi_mats.values()), out_dir, repeat=True)
    bpy.data.objects.remove(lo, do_unlink=True)
    bpy.data.objects.remove(hi, do_unlink=True)
    return mat


def geometry_key(sp):
    """A hash of everything the geometry depends on, for the cache of the built hi and lo."""
    import hashlib
    import json as _json

    h = hashlib.sha1(_json.dumps({k: v for k, v in sp.items() if k not in ('camo', 'textures')}, sort_keys=True).encode())
    here = os.path.dirname(os.path.abspath(__file__))
    for f in ('parts.py', 'shapes.py'):
        with open(os.path.join(here, f), 'rb') as fh:
            h.update(fh.read())
    return h.hexdigest()[:10]


def fresh_materials(sp):
    """Rebuild the procedural materials (they change more often than the geometry) and put
    them in the slots of the cached objects by name."""
    for m in list(bpy.data.materials):
        m.name = 'old_' + m.name
    mats = M.build_all(sp.get('camo', 'nato_3tone'))
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH':
            continue
        for slot in ob.material_slots:
            if slot.material and slot.material.name.startswith('old_'):
                slot.material = mats.get(slot.material.name[4:].split('.')[0], slot.material)
    for m in list(bpy.data.materials):
        if m.name.startswith('old_') and m.users == 0:
            bpy.data.materials.remove(m)
    return mats


def bake_vehicle(sp, out_dir, atlas=None, tile=None, samples=24):
    """Build hi and lo, bake, and return {'lo': {group: object}, 'pitch': link pitch, ...}."""
    import build_vehicle as B

    t0 = time.time()
    atlas = atlas or int(os.environ.get('ATLAS', sp.get('textures', {}).get('atlas', 2048)))
    tile = tile or tuple(sp.get('textures', {}).get('track_tile', [512, 512]))
    os.makedirs(out_dir, exist_ok=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.bake.margin_type = 'EXTEND'
    key = geometry_key(sp)
    cache = os.path.join(out_dir, f'geometry-{key}.blend')
    if os.path.exists(cache):
        bpy.ops.wm.open_mainfile(filepath=cache)
        sc = bpy.context.scene
        hi = {o['group']: o for o in sc.objects if o.name.endswith('_hi') and 'group' in o}
        lo = {o['group']: o for o in sc.objects if o.name.endswith('_lo') and 'group' in o}
        pitch = sc['link_pitch']
        mats = fresh_materials(sp)
        log(f'geometry from cache {cache}')
    else:
        mats = M.build_all(sp.get('camo', 'nato_3tone'))
        hi_parts, _ = B.assemble(sp, 'hi', mats)
        hi = join_groups(hi_parts, 'hi')
        log(f'hi built and joined {time.time() - t0:.0f} s')
        lo_parts, pitch = B.assemble(sp, 'lo', mats)
        lo = join_groups(lo_parts, 'lo')
        sc['link_pitch'] = pitch
        bpy.ops.wm.save_as_mainfile(filepath=cache, copy=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.bake.margin_type = 'EXTEND'
    hi_mats = list(mats.values())
    log(f'lo built {time.time() - t0:.0f} s, {sum(S.tris(o) for o in lo.values())} tris')

    track_mat = bake_track_tile(sp, tile, samples, mats, out_dir)
    for g in ('track_l', 'track_r'):
        ob = lo[g]
        # The band carries its own UVs (u counts links); the horns get the horn spot of the tile.
        horn_uv_fix(ob)
        ob.data.materials.clear()
        ob.data.materials.append(track_mat)
    log(f'track tile {time.time() - t0:.0f} s')

    for ob in lo.values():
        triangulate(ob)
    for name, groups in ATLASES.items():
        obs = [lo[g] for g in groups if g in lo]
        unwrap(obs)
        pairs = [(lo[g], [hi[g]]) for g in groups if g in lo and g in hi]
        bake_set(name, pairs, atlas, samples, hi_mats, out_dir)
        log(f'atlas {name} {time.time() - t0:.0f} s')

    for ob in hi.values():
        bpy.data.objects.remove(ob, do_unlink=True)
    log(f'bake done {time.time() - t0:.0f} s')
    return {'lo': lo, 'pitch': pitch, 'atlas': atlas}


def horn_uv_fix(ob):
    """Faces without a UV of their own (the horns, joined into the band) point at the horn spot."""
    me = ob.data
    uv = me.uv_layers[0]
    bm = bmesh.new()
    bm.from_mesh(me)
    layer = bm.loops.layers.uv[uv.name]
    for f in bm.faces:
        us = [l[layer].uv.copy() for l in f.loops]
        if all(u.length < 1e-9 for u in us):
            for l in f.loops:
                l[layer].uv = (0.5, 0.73)
    bm.to_mesh(me)
    bm.free()

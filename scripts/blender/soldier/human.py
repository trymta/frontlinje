"""Realistic human body for the soldier builder: MakeHuman base mesh, morph targets, rig, poses.

Everything is in Blender space: metres, Z up, the body faces -Y. The data comes from
assets-src/soldiers/mh_base.npz (see convert_makehuman.py).
"""

import json
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
DATA = os.path.join(ROOT, 'assets-src', 'soldiers')
TEX = os.path.join(DATA, 'textures')

_cache = {}


def base():
    if 'base' not in _cache:
        z = np.load(os.path.join(DATA, 'mh_base.npz'))
        b = {k: z[k] for k in z.files if k != 'meta'}
        b['meta'] = json.loads(z['meta'].tobytes())
        b['tindex'] = {n: i for i, n in enumerate(b['meta']['targets'])}
        pz = np.load(os.path.join(DATA, 'mh_base_proxies.npz'))
        prox = {}
        for k in pz.files:
            name, attr = k.split('__')
            prox.setdefault(name, {})[attr] = pz[k]
        for p in prox.values():
            p['tex'] = json.loads(p['tex'].tobytes())
        b['proxies'] = prox
        _cache['base'] = b
    return _cache['base']


def to_blender(v):
    """MakeHuman decimetres, Y up, facing +Z -> Blender metres, Z up, facing -Y."""
    out = np.empty_like(v)
    out[:, 0] = v[:, 0] * 0.1
    out[:, 1] = -v[:, 2] * 0.1
    out[:, 2] = v[:, 1] * 0.1
    return out


def _lerp3(x):
    """Weights for (min, average, max) at x in [0, 1] with average at 0.5."""
    if x < 0.5:
        t = x / 0.5
        return {'min': 1 - t, 'average': t, 'max': 0.0}
    t = (x - 0.5) / 0.5
    return {'min': 0.0, 'average': 1 - t, 'max': t}


def macro_weights(age=0.3, muscle=0.6, weight=0.5, height=0.5, proportions=0.6):
    """MakeHuman macro target weights for an adult male. age: 0 = 25 years, 1 = 90 years."""
    out = {}
    ages = {'young': 1 - age, 'old': age}
    mus = _lerp3(muscle)
    wei = _lerp3(weight)
    for a, wa in ages.items():
        if wa <= 0:
            continue
        out[f'macrodetails/caucasian-male-{a}'] = wa
        for m, wm in mus.items():
            for w, ww in wei.items():
                f = wa * wm * ww
                if f <= 1e-6:
                    continue
                out[f'macrodetails/universal-male-{a}-{m}muscle-{w}weight'] = f
                if height > 0.5:
                    out[f'macrodetails/height/male-{a}-{m}muscle-{w}weight-maxheight'] = f * (height - 0.5) * 2
                elif height < 0.5:
                    out[f'macrodetails/height/male-{a}-{m}muscle-{w}weight-minheight'] = f * (0.5 - height) * 2
                if proportions > 0.5:
                    out[f'macrodetails/proportions/male-{a}-{m}muscle-{w}weight-idealproportions'] = f * (proportions - 0.5) * 2
    return out


def morph(targets):
    """Return morphed vertices (MakeHuman space) for a dict of target name -> weight."""
    b = base()
    v = b['verts'].astype(np.float64).copy()
    for name, w in targets.items():
        if abs(w) < 1e-6:
            continue
        i = b['tindex'].get(name)
        if i is None:
            continue
        s, e = b['t_off'][i], b['t_off'][i + 1]
        v[b['t_idx'][s:e]] += b['t_delta'][s:e].astype(np.float64) * 1e-3 * w
    return v


def random_face(rng, amount=0.6):
    """Random face shape: a weighted pick of the face targets, both directions of each slider."""
    b = base()
    out = {}
    pairs = {}
    for n in b['meta']['targets']:
        if not n.startswith(('nose/', 'chin/', 'mouth/', 'eyes/', 'ears/', 'cheek/', 'forehead/', 'head/', 'eyebrows/', 'neck/')):
            continue
        stem = n.rsplit('-', 1)[0]
        pairs.setdefault(stem, []).append(n)
    for stem, names in pairs.items():
        if 'l-' in stem.split('/')[-1][:2]:
            pass
        x = rng.normal(0, amount * 0.45)
        names = sorted(names)
        if len(names) == 2:
            out[names[1] if x > 0 else names[0]] = min(abs(x), 1.0)
        else:
            out[names[0]] = min(abs(x), 1.0) * 0.5
    # keep the face symmetric: copy l- to r- weights
    for n in list(out):
        if '/l-' in n:
            out[n.replace('/l-', '/r-')] = out[n]
    return out


def joint_positions(vb):
    b = base()
    return {k: vb[np.array(idx)].mean(axis=0) for k, idx in b['meta']['joints'].items()}


def _plane_normal(jp, planes, plane):
    j1, j2, j3 = planes[plane]
    p1, p2, p3 = jp[j1], jp[j2], jp[j3]
    pvec = p2 - p1
    pvec /= np.linalg.norm(pvec) + 1e-12
    yvec = p3 - p2
    yvec /= np.linalg.norm(yvec) + 1e-12
    n = np.cross(yvec, pvec)
    return n / (np.linalg.norm(n) + 1e-12)


def bone_normal(jp, planes, roll):
    if isinstance(roll, list):
        n = sum(_plane_normal(jp, planes, p) for p in roll if p in planes)
    elif isinstance(roll, str) and roll in planes:
        n = _plane_normal(jp, planes, roll)
    else:
        return np.array([0.0, 0.0, 1.0])
    ln = np.linalg.norm(n)
    return n / ln if ln > 1e-6 else np.array([0.0, 0.0, 1.0])


def _quads_to_mesh(name, verts, quads, quv, uvs):
    me = bpy.data.meshes.new(name)
    faces = [tuple(q[:3]) if q[2] == q[3] else tuple(q) for q in quads]
    me.from_pydata(verts.tolist(), [], faces)
    uvl = me.uv_layers.new(name='UVMap')
    loop_uv = []
    for q, u in zip(quads, quv):
        n = 3 if q[2] == q[3] else 4
        loop_uv.extend(uvs[u[:n]].tolist())
    uvl.data.foreach_set('uv', np.array(loop_uv, np.float32).ravel())
    for p in me.polygons:
        p.use_smooth = True
    me.validate()
    return me


def build(name='soldier', collection=None, age=0.3, muscle=0.6, weight=0.5, height=0.5, face=None,
          expression=None, seed=1):
    """Build a skinned, rigged body. Returns (armature object, body object, dict of proxy objects)."""
    b = base()
    rng = np.random.default_rng(seed)
    targets = macro_weights(age, muscle, weight, height)
    targets.update(face if face is not None else random_face(rng))
    if expression:
        for k, w in expression.items():
            targets[f'expression/units/caucasian/{k}'] = w
    vmh = morph(targets)
    vb = to_blender(vmh)
    coll = collection or bpy.context.scene.collection

    # armature
    jp = joint_positions(vb)
    rig = b['meta']['rig']
    arm = bpy.data.armatures.new(name + '_rig')
    arm_ob = bpy.data.objects.new(name + '_rig', arm)
    coll.objects.link(arm_ob)
    bpy.context.view_layer.objects.active = arm_ob
    bpy.ops.object.mode_set(mode='EDIT')
    ebs = {}
    for bn, bd in rig['bones'].items():
        eb = arm.edit_bones.new(bn)
        h, t = jp[bd['head']], jp[bd['tail']]
        if np.linalg.norm(t - h) < 1e-5:
            t = h + np.array([0, 0, 0.005])
        eb.head, eb.tail = Vector(h), Vector(t)
        d = (t - h) / np.linalg.norm(t - h)
        n = bone_normal(jp, rig['planes'], bd.get('rotation_plane'))
        z = np.cross(n, d)
        if np.linalg.norm(z) > 1e-6:
            eb.align_roll(Vector(z / np.linalg.norm(z)))
        ebs[bn] = eb
    for bn, bd in rig['bones'].items():
        if bd.get('parent'):
            ebs[bn].parent = ebs[bd['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    arm_ob.show_in_front = False
    arm_ob.hide_render = True

    # body mesh: only the skin faces, helpers are dropped after the proxies are fitted
    gi = b['meta']['groups'].index('body')
    keep = b['qmat'] == gi
    me = _quads_to_mesh(name + '_body', vb, b['quads'][keep], b['quv'][keep], b['uvs'])
    body = bpy.data.objects.new(name + '_body', me)
    coll.objects.link(body)
    _skin(body, arm_ob)
    _drop_loose(body)

    proxies = {}
    return arm_ob, body, vb, proxies


def _skin(ob, arm_ob, vb_weights=None):
    b = base()
    names = [n.split('____')[0] for n in b['meta']['bone_names']]
    groups = {}
    si, sw = b['sk_i'], b['sk_w']
    for vi in range(len(si)):
        for k in range(4):
            w = sw[vi, k]
            if w <= 1e-4:
                continue
            bn = names[si[vi, k]]
            groups.setdefault(bn, ([], []))
            groups[bn][0].append(vi)
            groups[bn][1].append(float(w))
    nv = len(ob.data.vertices)
    for bn, (idx, ws) in groups.items():
        vg = ob.vertex_groups.new(name=bn)
        for i, w in zip(idx, ws):
            if i < nv:
                vg.add([i], w, 'REPLACE')
    mod = ob.modifiers.new('rig', 'ARMATURE')
    mod.object = arm_ob
    ob.parent = arm_ob


def skin_like_body(ob, arm_ob, body_rest, src_index):
    """Copy skin weights to a mesh from body vertices (src_index[i] = body vertex for vertex i)."""
    b = base()
    names = [n.split('____')[0] for n in b['meta']['bone_names']]
    si, sw = b['sk_i'], b['sk_w']
    vgs = {}
    for i, bi in enumerate(src_index):
        for k in range(4):
            w = sw[bi, k]
            if w <= 1e-4:
                continue
            bn = names[si[bi, k]]
            if bn not in vgs:
                vgs[bn] = ob.vertex_groups.get(bn) or ob.vertex_groups.new(name=bn)
            vgs[bn].add([i], float(w), 'ADD')
    mod = ob.modifiers.new('rig', 'ARMATURE')
    mod.object = arm_ob
    ob.parent = arm_ob


def _drop_loose(ob):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bm.to_mesh(ob.data)
    bm.free()


def fit_proxy(key, vb, name, collection, arm_ob):
    """Fit a MakeHuman proxy (eyes, brows, lashes, hair) to the morphed body and skin it."""
    b = base()
    p = b['proxies'][key]
    ref, w, off = p['ref'], p['w'], p['off']
    off_b = to_blender(off.astype(np.float64))
    pv = (vb[ref] * w[:, :, None]).sum(axis=1) + off_b
    me = _quads_to_mesh(name, pv, p['quads'], p['quv'], p['uvs'])
    ob = bpy.data.objects.new(name, me)
    collection.objects.link(ob)
    # weights from the strongest reference vertex
    src = ref[np.arange(len(ref)), np.argmax(w, axis=1)]
    skin_like_body(ob, arm_ob, vb, src)
    return ob


# ---------------------------------------------------------------- posing

def pose_names():
    return sorted(base()['meta']['poses'].keys())


def apply_pose(arm_ob, pose=None, overrides=None, mix=1.0):
    """Apply a MakeHuman pose (bone-local quaternions) plus overrides {bone: (x, y, z) degrees}."""
    b = base()
    data = b['meta']['poses'].get(pose, {}) if pose else {}
    for pb in arm_ob.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        q = Quaternion()
        if pb.name in data:
            x, y, z, w = data[pb.name]
            q = Quaternion((w, x, y, z))
            if mix != 1.0:
                q = Quaternion().slerp(q, mix)
        if overrides and pb.name in overrides:
            e = overrides[pb.name]
            from mathutils import Euler
            q = q @ Euler([math.radians(a) for a in e], 'XYZ').to_quaternion()
        pb.rotation_quaternion = q
    bpy.context.view_layer.update()


def ground(arm_ob, objs):
    """Move the armature so the lowest point of the posed meshes touches z = 0."""
    dg = bpy.context.evaluated_depsgraph_get()
    zmin = 1e9
    for ob in objs:
        ev = ob.evaluated_get(dg)
        m = ev.to_mesh()
        if len(m.vertices):
            co = np.empty(len(m.vertices) * 3)
            m.vertices.foreach_get('co', co)
            co = co.reshape(-1, 3)
            mw = np.array(ev.matrix_world)
            zz = (co @ mw[:3, :3].T + mw[:3, 3])[:, 2]
            zmin = min(zmin, zz.min())
        ev.to_mesh_clear()
    arm_ob.location.z -= zmin
    bpy.context.view_layer.update()


def pose_world(arm_ob, rots, order=None):
    """Pose with rotations in armature (world) axes: {bone: (x, y, z) degrees}, applied parent first.

    Each rotation is relative to the bone's parent, around the bone's head, in world axes. The body
    faces -Y, so X is the side axis (negative X pitches a limb forward), Y the depth axis, Z up.
    """
    from mathutils import Euler
    bones = arm_ob.pose.bones
    depth = {}

    def d(pb):
        if pb.name not in depth:
            depth[pb.name] = 0 if pb.parent is None else d(pb.parent) + 1
        return depth[pb.name]
    names = sorted(rots, key=lambda n: d(bones[n]))
    for n in names:
        pb = bones[n]
        bpy.context.view_layer.update()
        e = Euler([math.radians(a) for a in rots[n]], 'XYZ').to_matrix().to_4x4()
        m = pb.matrix.copy()
        head = m.translation.copy()
        pb.matrix = Matrix.Translation(head) @ e @ Matrix.Translation(-head) @ m
    bpy.context.view_layer.update()


def body_shell(ctx, keep, offset, name, smooth=0):
    """Copy of the body skin where keep(co) is true for all face verts, pushed out along the normal.

    keep gets an (N, 3) array of rest positions and returns a bool array. Returns a skinned mesh
    object that follows the rig. Used as the base for sleeves, trousers, gloves and balaclavas.
    """
    import bmesh
    body = ctx['body']
    bm = bmesh.new()
    bm.from_mesh(body.data)
    co = np.array([v.co[:] for v in bm.verts])
    k = keep(co)
    dead = [f for f in bm.faces if not all(k[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=dead, context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * (offset(v.co) if callable(offset) else offset)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ctx['coll'].objects.link(ob)
    # weights: copy groups from the body by vertex position match (shell keeps body vertex order)
    _copy_weights_nearest(body, ob)
    mod = ob.modifiers.new('rig', 'ARMATURE')
    mod.object = ctx['arm']
    ob.parent = ctx['arm']
    if smooth:
        sm = ob.modifiers.new('smooth', 'CORRECTIVE_SMOOTH')
        sm.iterations = smooth
        ob.modifiers.move(len(ob.modifiers) - 1, 0)
    return ob


def _copy_weights_nearest(src, dst):
    from mathutils.kdtree import KDTree
    sv = src.data.vertices
    kd = KDTree(len(sv))
    for v in sv:
        kd.insert(v.co, v.index)
    kd.balance()
    names = {g.index: g.name for g in src.vertex_groups}
    dgs = {}
    for v in dst.data.vertices:
        _, i, _ = kd.find(v.co)
        for g in sv[i].groups:
            n = names[g.group]
            if n not in dgs:
                dgs[n] = dst.vertex_groups.get(n) or dst.vertex_groups.new(name=n)
            dgs[n].add([v.index], g.weight, 'REPLACE')


def copy_weights(src, dst):
    """Skin any mesh to the rig with the weights of the nearest body vertex (src = body object)."""
    _copy_weights_nearest(src, dst)


def parent_to_bone(ob, arm_ob, bone):
    """Rigidly attach an object to a bone, keeping its current world transform (rest pose)."""
    mw = ob.matrix_world.copy()
    ob.parent = arm_ob
    ob.parent_type = 'BONE'
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = mw


def bone_rest(arm_ob, name):
    """(head, tail, 4x4 rest matrix) of a bone in world space, rest pose."""
    b = arm_ob.data.bones[name]
    mw = arm_ob.matrix_world
    return mw @ b.head_local, mw @ b.tail_local, mw @ b.matrix_local

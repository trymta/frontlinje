"""Basic shapes for the model builder (docs/kamp.md, section 19): boxes, prisms from a profile,
convex blocks from points, cylinders and rings, with bevelled edges.

Every builder function makes one Blender object in metres with z up. `detail` is 'hi' for the
source of the baked normal maps and 'lo' for the game mesh; the same call gives both so the two
line up for baking.
"""

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

COLLECTION = None


def scene_collection():
    return bpy.context.scene.collection


def obj_from_bm(name, bm, collection=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    (collection or scene_collection()).objects.link(ob)
    return ob


def bevel(ob, width, detail, angle=40.0, segments=None, harden=False, clamp=True):
    """Bevel the sharp edges and apply it. 'lo' gets one chamfer, 'hi' a rounded edge."""
    if width <= 0:
        return ob
    segs = segments if segments is not None else (3 if detail == 'hi' else 1)
    m = ob.modifiers.new('bevel', 'BEVEL')
    m.width = width
    m.segments = segs
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angle)
    m.harden_normals = harden
    m.use_clamp_overlap = clamp
    m.miter_outer = 'MITER_ARC' if detail == 'hi' else 'MITER_SHARP'
    apply_modifiers(ob)
    return ob


def apply_modifiers(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)


def flat(ob):
    ob.data.shade_flat()
    return ob


def smooth(ob, angle=35.0):
    """Smooth shading with sharp edges above the angle kept sharp."""
    me = ob.data
    if hasattr(me, 'shade_smooth_by_angle'):
        me.shade_smooth_by_angle(angle=math.radians(angle), keep_sharp_edges=True)
    else:
        me.shade_smooth()
    return ob


def box(name, center, size, detail='lo', bev=0.02, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if rot:
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(rot[1], 3, rot[0]), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    ob = obj_from_bm(name, bm)
    bevel(ob, bev, detail)
    return flat(ob) if detail == 'lo' else smooth(ob, 30)


def prism_x(name, profile, x0, x1, detail='lo', bev=0.03):
    """A prism from a closed (y, z) profile, extruded along x from x0 to x1."""
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in profile]
    b = [bm.verts.new((x1, y, z)) for y, z in profile]
    n = len(profile)
    bm.faces.new(list(reversed(a)))
    bm.faces.new(b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([a[i], a[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm(name, bm)
    bevel(ob, bev, detail)
    return flat(ob) if detail == 'lo' else smooth(ob, 30)


def prism_z(name, outline, z0, z1, detail='lo', bev=0.02):
    """A prism from a closed (x, y) outline, from z0 up to z1."""
    bm = bmesh.new()
    a = [bm.verts.new((x, y, z0)) for x, y in outline]
    b = [bm.verts.new((x, y, z1)) for x, y in outline]
    n = len(outline)
    bm.faces.new(list(reversed(a)))
    bm.faces.new(b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([a[i], a[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm(name, bm)
    bevel(ob, bev, detail)
    return flat(ob) if detail == 'lo' else smooth(ob, 30)


def hull_of(name, points, detail='lo', bev=0.03, angle=30.0):
    """A convex block around the points (armour modules, wedges, boxes with slanted faces)."""
    bm = bmesh.new()
    for p in points:
        bm.verts.new(p)
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    for g in res.get('geom_interior', []):
        if isinstance(g, bmesh.types.BMVert):
            bm.verts.remove(g)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.0), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm(name, bm)
    bevel(ob, bev, detail, angle=angle)
    return flat(ob) if detail == 'lo' else smooth(ob, 30)


def cyl(name, center, r, depth, axis='y', detail='lo', segs=None, bev=0.01, r2=None, cap=True):
    """A cylinder (or cone with r2) along an axis, centred on center."""
    n = segs or (32 if detail == 'hi' else 12)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=n, radius1=r, radius2=(r if r2 is None else r2), depth=depth)
    if axis == 'x':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'), verts=bm.verts)
    elif axis == 'y':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    ob = obj_from_bm(name, bm)
    bevel(ob, bev, detail, angle=50.0)
    return smooth(ob, 50.0)


def lathe(name, center, rings, axis='y', detail='lo', segs=None, cap=True):
    """A turned shape (barrel, wheel, hub) from (position along axis, radius) pairs."""
    n = segs or (32 if detail == 'hi' else 12)
    bm = bmesh.new()
    loops = []
    for t, r in rings:
        loop = []
        for i in range(n):
            a = 2 * math.pi * i / n
            loop.append(bm.verts.new((r * math.cos(a), r * math.sin(a), t)))
        loops.append(loop)
    for k in range(len(loops) - 1):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new([loops[k][i], loops[k][j], loops[k + 1][j], loops[k + 1][i]])
    if cap:
        if rings[0][1] > 1e-4:
            bm.faces.new(list(reversed(loops[0])))
        if rings[-1][1] > 1e-4:
            bm.faces.new(loops[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if axis == 'x':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'), verts=bm.verts)
    elif axis == 'y':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    ob = obj_from_bm(name, bm)
    return smooth(ob, 40.0)


def join(name, obs):
    obs = [o for o in obs if o is not None]
    if not obs:
        return None
    if len(obs) == 1:
        obs[0].name = name
        return obs[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    ob.data.name = name
    return ob


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def mirror_x(ob):
    """A copy mirrored left to right."""
    c = ob.copy()
    c.data = ob.data.copy()
    scene_collection().objects.link(c)
    c.data.transform(Matrix.Scale(-1, 4, (1, 0, 0)))
    c.data.flip_normals()
    c.name = ob.name + '_m'
    return c


def copy_at(ob, offset, name=None):
    c = ob.copy()
    c.data = ob.data.copy()
    scene_collection().objects.link(c)
    c.data.transform(Matrix.Translation(Vector(offset)))
    if name:
        c.name = name
    return c

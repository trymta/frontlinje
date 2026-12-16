"""Convert the MakeHuman base mesh, rig and a subset of morph targets into one compact file.

    npm pack makehuman-data@0.0.2 && tar xzf makehuman-data-0.0.2.tgz
    python3 scripts/blender/soldier/convert_makehuman.py <package dir> assets-src/soldiers/mh_base.npz

MakeHuman's base mesh, targets and skins are CC0 (makehuman.org/license). The npm package
`makehuman-data` repackages them as three.js JSON plus a dense int16 target matrix. This script
keeps only the body faces, the rig and the targets the soldier builder uses (adult male body,
proportions and face shape), stored sparse.
"""

import json
import os
import sys

import numpy as np

KEEP_GROUPS = ('macrodetails/universal-male', 'macrodetails/caucasian-male', 'macrodetails/height/male-young',
               'macrodetails/height/male-old', 'macrodetails/proportions/male-young', 'macrodetails/proportions/male-old', 'armslegs/', 'cheek/', 'chin/', 'ears/',
               'eyebrows/', 'eyes/', 'forehead/', 'head/', 'mouth/', 'neck/', 'nose/', 'torso/', 'hip/',
               'stomach/', 'measure/', 'buttocks/', 'pelvis/', 'legs/', 'expression/units/caucasian/')


PROXIES = ('eyes/HighPolyEyes', 'eyebrows/eyebrow001', 'eyebrows/eyebrow006', 'eyebrows/eyebrow010',
           'eyelashes/Eyelashes01', 'hair/short02', 'hair/short04', 'hair/Full_beard', 'hair/Moustache',
           'teeth/Teeth_Base', 'tongue/tongue01')
SKINS = ('young_caucasian_male/textures/young_lightskinned_male_diffuse.png',
         'young_caucasian_male/textures/young_lightskinned_male_diffuse2.png',
         'middleage_caucasian_male/textures/middleage_lightskinned_male_diffuse.png',
         'old_caucasian_male/textures/old_lightskinned_male_diffuse.png')


def parse_faces(f):
    i = 0
    quads, quv, qmat = [], [], []
    while i < len(f):
        t = f[i]; i += 1
        quad = t & 1
        n = 4 if quad else 3
        vi = f[i:i + n]; i += n
        mi = -1
        if t & 2:
            mi = f[i]; i += 1
        if t & 4:
            i += 1
        ui = None
        if t & 8:
            ui = f[i:i + n]; i += n
        if t & 16:
            i += 1
        if t & 32:
            i += n
        if t & 64:
            i += 1
        if t & 128:
            i += n
        if not quad:
            vi = vi + [vi[-1]]
            ui = ui + [ui[-1]]
        quads.append(vi); quv.append(ui); qmat.append(mi)
    return np.array(quads, np.int32), np.array(quv, np.int32), np.array(qmat, np.int32)


def main(pkg, out):
    d = json.load(open(os.path.join(pkg, 'public/data/models/human_full_size.json')))
    verts = np.array(d['vertices'], np.float32).reshape(-1, 3)
    uvs = np.array(d['uvs'][0], np.float32).reshape(-1, 2)
    mats = [m['DbgName'] for m in d['materials']]
    quads, quv, qmat = parse_faces(d['faces'])
    groups = np.array(mats)
    # rig
    rig = json.load(open(os.path.join(pkg, 'src/json/rigs/default.json')))
    jp = d['metadata']['joint_pos_idxs']
    bone_names = [b['name'] for b in d['bones']]
    sk_i = np.array(d['skinIndices'], np.int32).reshape(-1, 4)
    sk_w = np.array(d['skinWeights'], np.float32).reshape(-1, 4)
    # targets
    tl = sorted(json.load(open(os.path.join(pkg, 'src/json/targets/target-list.json')))['targets'])
    raw = np.memmap(os.path.join(pkg, 'public/data/targets/targets.bin'), np.int16, 'r').reshape(len(tl), -1, 3)
    tnames, tidx, tdel, toff = [], [], [], [0]
    for k, p in enumerate(tl):
        short = p.replace('data/targets/', '').replace('.target', '')
        if not short.startswith(KEEP_GROUPS):
            continue
        arr = np.asarray(raw[k])
        nz = np.nonzero(np.any(arr != 0, axis=1))[0]
        tnames.append(short); tidx.append(nz.astype(np.int32)); tdel.append(arr[nz].astype(np.int16))
        toff.append(toff[-1] + len(nz))
    poses = json.load(open(os.path.join(pkg, 'src/json/poses/poses.json')))
    meta = {'groups': mats, 'bone_names': bone_names, 'joints': jp, 'rig': {k: rig[k] for k in ('bones', 'planes')},
            'targets': tnames, 'poses': poses,
            'license': 'MakeHuman base mesh, targets, rig and poses: CC0 (makehuman.org)'}
    np.savez_compressed(out, verts=verts, uvs=uvs, quads=quads, quv=quv, qmat=qmat, sk_i=sk_i, sk_w=sk_w,
                        t_idx=np.concatenate(tidx), t_delta=np.concatenate(tdel), t_off=np.array(toff, np.int64),
                        meta=np.frombuffer(json.dumps(meta).encode(), np.uint8))
    tex_dir = os.path.join(os.path.dirname(out), 'textures')
    os.makedirs(tex_dir, exist_ok=True)
    import shutil
    for sk in SKINS:
        shutil.copy(os.path.join(pkg, 'public/data/skins', sk), tex_dir)
    prox = {}
    for name in PROXIES:
        pdir = os.path.join(pkg, 'public/data/proxies', name)
        pd = json.load(open(os.path.join(pdir, os.path.basename(name) + '.json')))
        q, qu, _ = parse_faces(pd['faces'])
        tex = [m.get('mapDiffuse') for m in pd['materials'] if m.get('mapDiffuse')]
        for t in tex:
            src = os.path.join(pdir, t)
            if os.path.exists(src):
                shutil.copy(src, tex_dir)
        key = name.replace('/', '_')
        prox[key] = dict(ref=np.array(pd['ref_vIdxs'], np.int32), w=np.array(pd['weights'], np.float32),
                         off=np.array(pd['offsets'], np.float32), quads=q, quv=qu,
                         uvs=np.array(pd['uvs'][0], np.float32).reshape(-1, 2),
                         tex=np.frombuffer(json.dumps([os.path.basename(t) for t in tex]).encode(), np.uint8))
    np.savez_compressed(out.replace('.npz', '_proxies.npz'),
                        **{f'{k}__{a}': v for k, dd in prox.items() for a, v in dd.items()})
    print(f'{len(verts)} verts, {len(quads)} faces, {len(tnames)} targets -> {out} ({os.path.getsize(out) / 1e6:.1f} MB)')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

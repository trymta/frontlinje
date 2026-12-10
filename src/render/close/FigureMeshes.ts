// Draws the choreography (choreography.ts) with instancing: soldiers in four poses, vehicles by
// class with turning turrets, wrecks, and the effects (tracers, muzzle flashes, impacts, smoke,
// fire, drones and blood). Graphics only; it reads the choreography and never writes to it.

import * as THREE from 'three';
import type { Choreography, Effect, Pose, Soldier, Vehicle } from './choreography';
import { VEHICLE_CLASSES, type VehicleClass } from './kit';
import { quadGeometry, ringGeometry, softTexture, soldierGeometry, vehicleModel, type VehicleModel } from './models';

const POSES: Pose[] = ['stand', 'kneel', 'prone', 'down'];
/** Uniform and paint colours by side (2023: both in green-brown camouflage, Ukraine a little lighter). */
const UNIFORM = [new THREE.Color('#77724f'), new THREE.Color('#5f6446')];
const PAINT = [new THREE.Color('#5a5f3e'), new THREE.Color('#545a3c')];
const WRECK = new THREE.Color('#2b2722');
const SIDE_RING = [new THREE.Color('#3a7bd5'), new THREE.Color('#d0402e')];

export interface DrawContext {
  origin: [number, number];
  /** Ground height in scene z at a point in metres. */
  height: (x: number, y: number) => number;
  camera: THREE.Camera;
  now: number;
  /** Figures drawn larger than life when the view is wide (readability, section 16). */
  scale: number;
  /** Show the side rings (Alt held). */
  rings: boolean;
  blood: boolean;
  night: boolean;
}

export class FigureMeshes {
  readonly group = new THREE.Group();
  private readonly soldiers: Record<Pose, THREE.InstancedMesh>;
  private readonly hulls = new Map<VehicleClass, THREE.InstancedMesh>();
  private readonly turrets = new Map<VehicleClass, THREE.InstancedMesh>();
  private readonly models = new Map<VehicleClass, VehicleModel>();
  private readonly rings: THREE.InstancedMesh;
  private readonly tracers: THREE.InstancedMesh;
  private readonly flashes: THREE.InstancedMesh;
  private readonly smoke: THREE.InstancedMesh;
  private readonly fire: THREE.InstancedMesh;
  private readonly dirt: THREE.InstancedMesh;
  private readonly blood: THREE.InstancedMesh;
  private readonly drones: THREE.InstancedMesh;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly c = new THREE.Color();
  private readonly z = new THREE.Vector3(0, 0, 1);
  private maxSoldiers: number;
  private maxVehicles: number;
  private maxFx: number;

  constructor(maxSoldiers: number, maxVehicles: number, maxFx: number) {
    this.maxSoldiers = maxSoldiers;
    this.maxVehicles = maxVehicles;
    this.maxFx = maxFx;
    const fig = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    this.soldiers = Object.fromEntries(POSES.map((pose) => [pose, this.instanced(soldierGeometry(pose), fig, maxSoldiers, true)])) as Record<Pose, THREE.InstancedMesh>;
    const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.15 });
    for (const cls of VEHICLE_CLASSES) {
      const model = vehicleModel(cls);
      this.models.set(cls, model);
      this.hulls.set(cls, this.instanced(model.hull, paint, maxVehicles, true));
      if (model.turret) this.turrets.set(cls, this.instanced(model.turret, paint, maxVehicles, true));
    }
    this.rings = this.instanced(ringGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }), maxSoldiers + maxVehicles, false);
    const add = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
    const tracerGeo = new THREE.BoxGeometry(0.12, 1, 0.12);
    tracerGeo.translate(0, 0.5, 0);
    this.tracers = this.instanced(tracerGeo, add(0xffb060, 0.95), maxFx, false);
    const soft = softTexture();
    this.flashes = this.instanced(quadGeometry(), new THREE.MeshBasicMaterial({ color: 0xffd890, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), maxFx, false);
    this.smoke = this.instanced(quadGeometry(), new THREE.MeshStandardMaterial({ color: 0x8a857c, map: soft, transparent: true, depthWrite: false, opacity: 0.55, roughness: 1 }), maxFx, false);
    this.fire = this.instanced(quadGeometry(), new THREE.MeshBasicMaterial({ color: 0xff7a26, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), maxFx, false);
    this.dirt = this.instanced(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x3a2c20, roughness: 1, transparent: true, opacity: 0.85 }), maxFx, false);
    const bloodGeo = new THREE.CircleGeometry(1, 10);
    this.blood = this.instanced(bloodGeo, new THREE.MeshStandardMaterial({ color: 0x4a0c0a, roughness: 0.6, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 400, false);
    const droneGeo = new THREE.BoxGeometry(0.6, 0.6, 0.12);
    this.drones = this.instanced(droneGeo, new THREE.MeshStandardMaterial({ color: 0x222222 }), 200, false);
  }

  private instanced(g: THREE.BufferGeometry, mat: THREE.Material, n: number, shadow: boolean): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(g, mat, Math.max(1, n));
    mesh.count = 0;
    mesh.castShadow = shadow;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // The colour attribute exists from the start: the WebGPU renderer builds the material once,
    // and one first drawn without it stays white when colours are set later.
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3).fill(1), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.group.add(mesh);
    return mesh;
  }

  setShadows(on: boolean): void {
    for (const m of [...Object.values(this.soldiers), ...this.hulls.values(), ...this.turrets.values()]) m.castShadow = on;
  }

  /** Counts drawn in the last frame (for the performance check and tests). */
  readonly drawn = { soldiers: 0, vehicles: 0, effects: 0 };

  draw(ch: Choreography, ctx: DrawContext): void {
    const [ox, oy] = ctx.origin;
    const counts: Record<Pose, number> = { stand: 0, kneel: 0, prone: 0, down: 0 };
    let rings = 0;
    let bloodN = 0;
    const sc = ctx.scale;
    for (const s of ch.soldiers) {
      if (!ch.visible(s)) continue;
      const pose = s.pose;
      const mesh = this.soldiers[pose];
      const k = counts[pose];
      if (k >= this.maxSoldiers) continue;
      const z = ctx.height(s.x, s.y);
      // Walking: a small bob; firing: a lean forward.
      const bob = s.state === 'move' ? Math.abs(Math.sin(ctx.now / 180 + s.seed)) * 0.06 : 0;
      this.q.setFromAxisAngle(this.z, -s.heading);
      this.p.set(s.x - ox, s.y - oy, z + bob * sc);
      this.s.setScalar(sc * (0.94 + ((s.seed >>> 3) % 12) / 100));
      this.m.compose(this.p, this.q, this.s);
      mesh.setMatrixAt(k, this.m);
      this.c.copy(UNIFORM[s.side]!);
      if (s.state === 'fallen' || s.state === 'wounded' || s.state === 'evac') this.c.multiplyScalar(0.8);
      if (s.blood && ctx.blood) this.c.lerp(new THREE.Color('#4a1a14'), 0.25);
      if (ctx.now < s.fireUntil && (Math.floor(ctx.now / 90) + s.seed) % 3 === 0) this.c.lerp(new THREE.Color('#ffd890'), 0.6);
      mesh.setColorAt(k, this.c);
      counts[pose] = k + 1;
      if (ctx.rings && rings < this.rings.instanceMatrix.count) {
        this.m.compose(this.p.setZ(z + 0.05), this.q.identity(), this.s.setScalar(sc));
        this.rings.setMatrixAt(rings, this.m);
        this.rings.setColorAt(rings++, SIDE_RING[s.side]!);
      }
    }
    for (const pose of POSES) {
      const mesh = this.soldiers[pose];
      mesh.count = counts[pose];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.drawn.soldiers = counts.stand + counts.kneel + counts.prone + counts.down;

    const vc = new Map<VehicleClass, number>();
    for (const v of ch.vehicles) {
      const k = vc.get(v.cls) ?? 0;
      if (k >= this.maxVehicles) continue;
      vc.set(v.cls, k + 1);
      this.drawVehicle(v, k, ctx);
      if (ctx.rings && v.state !== 'wreck' && rings < this.rings.instanceMatrix.count) {
        this.m.compose(this.p.set(v.x - ox, v.y - oy, ctx.height(v.x, v.y) + 0.05), this.q.identity(), this.s.setScalar(4.5 * sc));
        this.rings.setMatrixAt(rings, this.m);
        this.rings.setColorAt(rings++, SIDE_RING[v.side]!);
      }
    }
    let nv = 0;
    for (const cls of VEHICLE_CLASSES) {
      const n = vc.get(cls) ?? 0;
      nv += n;
      for (const mesh of [this.hulls.get(cls), this.turrets.get(cls)]) {
        if (!mesh) continue;
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
    this.drawn.vehicles = nv;
    this.rings.count = rings;
    this.rings.instanceMatrix.needsUpdate = true;
    if (this.rings.instanceColor) this.rings.instanceColor.needsUpdate = true;

    // Blood on the ground under the fallen and wounded (section 28.3: stains, nothing closer).
    if (ctx.blood) {
      for (const s of ch.soldiers) {
        if (!s.blood || !ch.visible(s) || bloodN >= 400) continue;
        this.q.identity();
        this.m.compose(this.p.set(s.x - ox, s.y - oy - 0.3, ctx.height(s.x, s.y) + 0.04), this.q, this.s.set(0.55 * sc, 0.75 * sc, 1));
        this.blood.setMatrixAt(bloodN++, this.m);
      }
    }
    this.blood.count = bloodN;
    this.blood.instanceMatrix.needsUpdate = true;
    this.drawEffects(ch.effects, ctx);
  }

  private drawVehicle(v: Vehicle, k: number, ctx: DrawContext): void {
    const [ox, oy] = ctx.origin;
    const model = this.models.get(v.cls)!;
    const z = ctx.height(v.x, v.y);
    const sc = ctx.scale;
    // Tilt with the slope along the hull.
    const ahead = ctx.height(v.x + Math.sin(v.heading) * 3, v.y + Math.cos(v.heading) * 3);
    const pitch = Math.atan2(ahead - z, 3);
    this.q.setFromEuler(new THREE.Euler(pitch, 0, -v.heading, 'ZXY'));
    this.p.set(v.x - ox, v.y - oy, z - (v.state === 'wreck' ? 0.3 : 0));
    this.s.setScalar(sc);
    this.m.compose(this.p, this.q, this.s);
    const hull = this.hulls.get(v.cls)!;
    hull.setMatrixAt(k, this.m);
    this.c.copy(v.state === 'wreck' ? WRECK : PAINT[v.side]!);
    // Mud and dust vary a little per vehicle.
    if (v.state !== 'wreck') this.c.offsetHSL(0, 0, (((v.seed >>> 5) % 9) - 4) / 120);
    if (ctx.now < v.fireUntil) this.c.lerp(new THREE.Color('#ffe0a0'), 0.25);
    hull.setColorAt(k, this.c);
    const turret = this.turrets.get(v.cls);
    if (turret) {
      // The turret turns towards its target; a wreck may have lost its turret (VEH-26).
      const thrown = v.state === 'wreck' && v.cls === 'mbt' && v.seed % 3 === 0;
      const local = new THREE.Matrix4().compose(
        new THREE.Vector3(thrown ? 3.5 : 0, model.turretY + (thrown ? 2 : 0), model.turretZ - (thrown ? 1.3 : 0)),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(thrown ? 0.6 : 0, thrown ? 0.4 : 0, -(v.turret - v.heading))),
        new THREE.Vector3(1, 1, 1),
      );
      turret.setMatrixAt(k, this.m.clone().multiply(local));
      turret.setColorAt(k, this.c);
    }
  }

  private drawEffects(effects: readonly Effect[], ctx: DrawContext): void {
    const [ox, oy] = ctx.origin;
    const camQ = ctx.camera.quaternion;
    let nt = 0;
    let nf = 0;
    let ns = 0;
    let nfire = 0;
    let nd = 0;
    let ndr = 0;
    const max = this.maxFx;
    for (const e of effects) {
      const t = (ctx.now - e.t0) / e.dur;
      if (t < 0 || t > 1) continue;
      const z0 = ctx.height(e.x, e.y);
      switch (e.kind) {
        case 'tracer': {
          if (nt >= max) break;
          // A short bright dash flying from the shooter to the target.
          const len = Math.hypot(e.x2 - e.x, e.y2 - e.y);
          const head = Math.min(1, t * 1.15);
          const x = e.x + (e.x2 - e.x) * head;
          const y = e.y + (e.y2 - e.y) * head;
          const dash = Math.min(len, 12 + 6 * e.size);
          this.q.setFromAxisAngle(this.z, -Math.atan2(e.x2 - e.x, e.y2 - e.y));
          this.m.compose(this.p.set(x - ox - Math.sin(Math.atan2(e.x2 - e.x, e.y2 - e.y)) * dash, y - oy - Math.cos(Math.atan2(e.x2 - e.x, e.y2 - e.y)) * dash, z0 + 1.2), this.q, this.s.set(e.size * ctx.scale, dash, e.size * ctx.scale));
          this.tracers.setMatrixAt(nt++, this.m);
          break;
        }
        case 'flash':
        case 'rocket': {
          if (nf >= max) break;
          const size = (e.kind === 'rocket' ? 6 : 2.5) * e.size * (1 - t) * Math.max(1, ctx.scale * 0.7);
          this.m.compose(this.p.set(e.x - ox, e.y - oy, z0 + 2), camQ, this.s.set(size, size, size));
          this.flashes.setMatrixAt(nf++, this.m);
          break;
        }
        case 'impact': {
          // A spray of black earth that rises and falls, and a flash at the start.
          if (nd < max) {
            const r = e.size * (1 + 3 * t) * Math.max(1, ctx.scale * 0.6);
            this.m.compose(this.p.set(e.x - ox, e.y - oy, z0 + r * 0.6 * (1 - t)), this.q.identity(), this.s.set(r, r, r * 1.6 * (1 - t) + 0.1));
            this.dirt.setMatrixAt(nd++, this.m);
          }
          if (t < 0.15 && nf < max) {
            const s = e.size * 4 * Math.max(1, ctx.scale * 0.6);
            this.m.compose(this.p.set(e.x - ox, e.y - oy, z0 + 1.5), camQ, this.s.set(s, s, s));
            this.flashes.setMatrixAt(nf++, this.m);
          }
          break;
        }
        case 'smoke': {
          // Several puffs that rise, widen and drift with the wind (from the west).
          const puffs = e.size > 3 ? 5 : 3;
          for (let i = 0; i < puffs && ns < max; i++) {
            const age = ((ctx.now - e.t0) / 1000 + i * 1.7) % 9;
            const fade = Math.min(1, age / 1.5) * (1 - age / 9) * Math.min(1, (1 - t) * 4);
            if (fade <= 0) continue;
            const r = (2 + age * 1.6) * e.size * 0.5;
            this.m.compose(this.p.set(e.x - ox + age * 2.2, e.y - oy + age * 0.6, z0 + 2 + age * 2.5 * e.size * 0.4), camQ, this.s.set(r * fade + 0.01, r * fade + 0.01, 1));
            this.smoke.setMatrixAt(ns++, this.m);
          }
          break;
        }
        case 'fire': {
          if (nfire >= max) break;
          const flick = 0.8 + 0.4 * Math.abs(Math.sin(ctx.now / 70 + e.seed));
          const s = 2.4 * e.size * flick;
          this.m.compose(this.p.set(e.x - ox, e.y - oy, z0 + 1.8), camQ, this.s.set(s, s * 1.4, s));
          this.fire.setMatrixAt(nfire++, this.m);
          break;
        }
        case 'drone': {
          if (ndr >= 200) break;
          // The drone dives from height onto the target.
          const x = e.x + (e.x2 - e.x) * t;
          const y = e.y + (e.y2 - e.y) * t;
          const z = ctx.height(x, y) + 60 * (1 - t) + 1;
          this.q.setFromAxisAngle(this.z, ctx.now / 300);
          this.m.compose(this.p.set(x - ox, y - oy, z), this.q, this.s.setScalar(Math.max(1, ctx.scale)));
          this.drones.setMatrixAt(ndr++, this.m);
          break;
        }
        default:
          break;
      }
    }
    for (const [mesh, n] of [
      [this.tracers, nt],
      [this.flashes, nf],
      [this.smoke, ns],
      [this.fire, nfire],
      [this.dirt, nd],
      [this.drones, ndr],
    ] as const) {
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.drawn.effects = nt + nf + ns + nfire + nd + ndr;
  }
}

export type { Soldier };

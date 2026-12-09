// Sound that follows the zoom (docs/kamp.md, section 14): the staff room on levels 1 and 2
// (teleprinter, muffled radio), distant artillery and drones on level 3, and on levels 4 and 5
// shots, engines and impacts placed where they happen. All made with Web Audio synthesis until
// the CC0 sound library of phase 3d and the sound session (section 26) replace it.
// Starts only after the player has turned sound on (browsers need a click first).

import type { Effect } from './choreography';
import { AUDIO_LAYERS, distanceGain, layerGain, pan, type AudioLayer } from './audioMix';

export class ZoomAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private readonly layers = new Map<AudioLayer, GainNode>();
  private noise: AudioBuffer | null = null;
  private level = 1;
  private volume = 0.6;
  private lastTeleprinter = 0;
  private lastRumble = 0;
  private readonly played = new WeakSet<Effect>();
  enabled = false;

  /** Turn sound on (must be called from a click or key press). */
  start(): void {
    if (this.ctx) {
      void this.ctx.resume();
      this.enabled = true;
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(ctx.destination);
    for (const l of AUDIO_LAYERS) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.master);
      this.layers.set(l, g);
    }
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      d[i] = (seed / 4294967296) * 2 - 1;
    }
    this.noise = buf;
    // A low steady rumble for the front, and a quiet hiss for the radio.
    this.loopNoise('rumble', 'lowpass', 90, 0.9);
    this.loopNoise('radio', 'bandpass', 1800, 0.08);
    this.enabled = true;
  }

  stop(): void {
    this.enabled = false;
    void this.ctx?.suspend();
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  }

  private loopNoise(layer: AudioLayer, type: BiquadFilterType, freq: number, gain: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(f).connect(g).connect(this.layers.get(layer)!);
    src.start();
  }

  /** Set the zoom level; the layers glide to their gains like the picture does. */
  setLevel(level: number): void {
    this.level = level;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const l of AUDIO_LAYERS) this.layers.get(l)!.gain.setTargetAtTime(layerGain(l, level), t, 0.25);
  }

  /** A short burst of filtered noise: a shot, an impact or a click of the teleprinter. */
  private burst(layer: AudioLayer, freq: number, q: number, dur: number, gain: number, panV = 0, delay = 0): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = panV;
    src.connect(f).connect(g).connect(p).connect(this.layers.get(layer)!);
    src.start(t, Math.random() * 1.5, dur + 0.05);
  }

  /**
   * Once per frame: staff-room sounds on the high levels, and on levels 4 and 5 a sound for each
   * new effect in view, placed by its screen position and distance.
   */
  update(now: number, effects: readonly Effect[], where: (x: number, y: number) => { sx: number; d: number } | null, viewM: number): void {
    if (!this.enabled || !this.ctx) return;
    if (layerGain('staff', this.level) > 0.05 && now - this.lastTeleprinter > 140 + ((now * 7) % 400)) {
      this.lastTeleprinter = now;
      this.burst('staff', 3200, 6, 0.03, 0.25, -0.3);
    }
    if (layerGain('distant', this.level) > 0.05 && now - this.lastRumble > 900 + ((now * 13) % 2500)) {
      this.lastRumble = now;
      this.burst('distant', 70, 1, 1.4, 0.8, ((now * 3) % 2) - 1);
    }
    if (layerGain('near', this.level) < 0.02) return;
    let n = 0;
    for (const e of effects) {
      if (this.played.has(e) || e.t0 > now || n > 12) continue;
      this.played.add(e);
      const w = where(e.x, e.y);
      if (!w) continue;
      const g = distanceGain(w.d, viewM);
      if (g < 0.03) continue;
      const pv = pan(w.sx);
      n++;
      switch (e.kind) {
        case 'tracer':
          this.burst('near', 1400, 1.5, 0.08, 0.5 * g, pv);
          break;
        case 'flash':
          this.burst('near', 220, 0.8, 0.5, 0.9 * g, pv);
          break;
        case 'impact':
          this.burst('near', 90, 0.7, 1.1, 1.0 * g, pv, Math.min(0.6, w.d / 343));
          break;
        case 'rocket':
          this.burst('near', 600, 0.5, 1.8, 0.5 * g, pv);
          break;
        case 'drone':
          this.burst('near', 2400, 12, 1.6, 0.25 * g, pv);
          break;
        default:
          break;
      }
    }
  }
}

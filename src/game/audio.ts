import { VehicleType } from './types';

/**
 * Procedural Web Audio synthesizer for GTA Chitrakoot:
 * - Zero external MP3 dependencies (zero 404s)
 * - Dynamic engine rumble tailored per Indian vehicle (Royal Enfield thump, auto putt, EV hum, truck/bus diesel)
 * - Horns, footsteps, temple bell chimes, police siren, money pickup, mission fanfare
 */
export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private sirenPhase = 0;

  public unlock() {
    if (this.unlocked) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);

      // Engine loop oscillators
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;

      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 48;

      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'triangle';
      this.engineSubOsc.frequency.value = 24;

      this.engineOsc.connect(filter);
      this.engineSubOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();
      this.engineSubOsc.start();

      // Police siren oscillator
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'sine';
      this.sirenOsc.frequency.value = 650;
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.masterGain);
      this.sirenOsc.start();

      this.unlocked = true;
    } catch {
      // Ignore Web Audio failures in headless environments
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.45, this.ctx.currentTime, 0.05);
    }
  }

  public updateEngine(inVehicle: boolean, type: VehicleType | null, speedRatio: number, throttle: number, dt: number, sirenLevel: number) {
    if (!this.unlocked || !this.ctx || !this.engineGain || !this.engineOsc || !this.engineSubOsc) return;
    const now = this.ctx.currentTime;
    if (!inVehicle || !type) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.1);
    } else if (type === 'e_rickshaw') {
      const f = 140 + speedRatio * 340;
      this.engineOsc.type = 'sine';
      this.engineOsc.frequency.setTargetAtTime(f, now, 0.06);
      this.engineSubOsc.frequency.setTargetAtTime(f * 0.5, now, 0.06);
      this.engineGain.gain.setTargetAtTime(0.03 + speedRatio * 0.06, now, 0.08);
    } else if (type === 'royal_enfield') {
      // Iconic slow Bullet thump cadence
      const f = 32 + speedRatio * 74 + throttle * 10;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(f, now, 0.05);
      this.engineSubOsc.frequency.setTargetAtTime(f * 0.5, now, 0.05);
      this.engineGain.gain.setTargetAtTime(0.11 + throttle * 0.07, now, 0.08);
    } else if (type === 'sports_bike') {
      const f = 68 + speedRatio * 185 + throttle * 18;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(f, now, 0.04);
      this.engineSubOsc.frequency.setTargetAtTime(f * 0.5, now, 0.04);
      this.engineGain.gain.setTargetAtTime(0.08 + throttle * 0.06, now, 0.08);
    } else if (type === 'bus' || type === 'truck') {
      const f = 34 + speedRatio * 68 + throttle * 8;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(f, now, 0.08);
      this.engineSubOsc.frequency.setTargetAtTime(f * 0.5, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.11 + throttle * 0.05, now, 0.08);
    } else {
      const f = 46 + speedRatio * 115 + throttle * 12;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(f, now, 0.05);
      this.engineSubOsc.frequency.setTargetAtTime(f * 0.5, now, 0.05);
      this.engineGain.gain.setTargetAtTime(0.07 + throttle * 0.06, now, 0.08);
    }

    if (this.sirenOsc && this.sirenGain) {
      if (sirenLevel > 0.05) {
        this.sirenPhase += dt * 3.8;
        const sf = 680 + Math.sin(this.sirenPhase) * 230;
        this.sirenOsc.frequency.setTargetAtTime(sf, now, 0.03);
        this.sirenGain.gain.setTargetAtTime(Math.min(0.09, sirenLevel * 0.08), now, 0.12);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.15);
      }
    }
  }

  public playHorn(type: VehicleType | null) {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.connect(this.masterGain);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    if (type === 'truck' || type === 'bus') {
      o1.frequency.value = 185;
      o2.frequency.value = 232;
      o1.type = 'sawtooth';
      o2.type = 'sawtooth';
    } else if (type === 'royal_enfield' || type === 'sports_bike') {
      o1.frequency.value = 460;
      o2.frequency.value = 575;
      o1.type = 'square';
      o2.type = 'triangle';
    } else {
      o1.frequency.value = 390;
      o2.frequency.value = 492;
      o1.type = 'sawtooth';
      o2.type = 'triangle';
    }
    o1.connect(g);
    o2.connect(g);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.36);
    o2.stop(now + 0.36);
  }

  public playTempleBell() {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [528, 1056, 1584, 792];
    freqs.forEach((f, idx) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.18 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 2.4 - idx * 0.3);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now);
      o.stop(now + 2.5);
    });
  }

  public playCash() {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.16, now + i * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now + i * 0.07);
      o.stop(now + i * 0.07 + 0.3);
    });
  }

  public playMissionComplete() {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = now + i * 0.11;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(t);
      o.stop(t + 0.7);
    });
  }

  public playStep() {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(110 + Math.random() * 25, now);
    o.frequency.exponentialRampToValueAtTime(55, now + 0.05);
    g.gain.setValueAtTime(0.04, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.07);
  }

  public playImpact(strength = 0.6) {
    if (!this.unlocked || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(95, now);
    o.frequency.exponentialRampToValueAtTime(28, now + 0.18);
    g.gain.setValueAtTime(Math.min(0.26, strength * 0.24), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.24);
  }

  public dispose() {
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.sirenOsc?.stop();
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.unlocked = false;
  }
}

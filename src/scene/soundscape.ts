import { nightFactor, timeState } from './timeOfDay';

export type SfxKind = 'click' | 'lamp' | 'dog' | 'dice';

/**
 * Lightweight, zero-dependency Web Audio API ambient nature soundscape + point-and-click SFX.
 * - Strictly CSP-safe (no external audio URLs or files).
 * - Starts muted by default; only creates an AudioContext when the user enables sound.
 * - Birdsong by day, crickets and the odd owl at night, driven by `timeState.hours`.
 *   No noise bed: Menno found the filtered-noise breeze sounded like hiss (3 Dec 2026).
 */
class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private enabled = false;
  private sfxMuted = false;
  private schedulerId: number | null = null;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  setSfxMuted(muted: boolean): void {
    this.sfxMuted = muted;
  }

  setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private start() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.85, now, 0.25);

    if (this.schedulerId === null) {
      this.schedulerId = window.setInterval(() => this.tickAmbience(), 1400);
    }
    this.tickAmbience();
  }

  private stop() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
  }

  /** Schedules soft daytime birdsong or nighttime crickets based on simulated time of day. */
  private tickAmbience() {
    if (!this.enabled || !this.ctx || !this.masterGain || document.hidden) return;
    const night = nightFactor(timeState.hours);

    if (night < 0.58) {
      // Daytime: occasional gentle orchard bird chirp
      if (Math.random() < 0.48) {
        this.playBirdChirp(1 - night);
      }
    } else {
      // Nighttime: warm cricket pulse
      if (Math.random() < 0.68) {
        this.playCricket((night - 0.5) * 2);
      }
      // A tawny owl now and then (~every 25 s).
      if (night > 0.85 && Math.random() < 0.06) {
        this.playOwl();
      }
    }
  }

  private playBirdChirp(strength: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + Math.random() * 0.4;
    const notes = Math.random() < 0.5 ? 2 : 3;
    const baseFreq = 2100 + Math.random() * 1100;

    for (let i = 0; i < notes; i++) {
      const t0 = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * (i === 1 ? 1.18 : 1), t0);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (i % 2 === 0 ? 1.32 : 0.92), t0 + 0.09);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.022 * Math.max(0.25, strength), t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    }
  }

  private playCricket(strength: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + Math.random() * 0.35;
    const pulses = 3 + Math.floor(Math.random() * 2);
    const freq = 4150 + Math.random() * 350;

    for (let i = 0; i < pulses; i++) {
      const t0 = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.012 * Math.min(1, Math.max(0.2, strength)), t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.05);
    }
  }

  /** Soft two-part "hoo … hoo-hoo" with a slight pitch fall, like a distant tawny owl. */
  private playOwl() {
    if (!this.ctx || !this.masterGain) return;
    const start = this.ctx.currentTime + 0.2;
    const hoots: [number, number, number][] = [
      [0, 0.42, 410],
      [0.85, 0.22, 395],
      [1.12, 0.5, 385],
    ];
    for (const [offset, dur, freq] of hoots) {
      const t0 = start + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.linearRampToValueAtTime(freq * 0.9, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.03, t0 + 0.06);
      gain.gain.setValueAtTime(0.03, t0 + dur * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }
  }

  playSfx(kind: SfxKind) {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const out = this.sfxGain;
    const now = ctx.currentTime;

    if (kind === 'lamp') {
      // Crisp warm mechanical pull-chain / switch click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
      return;
    }

    if (kind === 'dog') {
      // Warm happy two-note chime
      [523.25, 659.25].forEach((freq, i) => {
        const t0 = now + i * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.06, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      });
      return;
    }

    if (kind === 'dice') {
      // Short playful tabletop dice clatter (3 quick wooden taps)
      [0, 0.055, 0.125].forEach((offset, i) => {
        const t0 = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520 + i * 110 + Math.random() * 90, t0);
        osc.frequency.exponentialRampToValueAtTime(140, t0 + 0.04);
        gain.gain.setValueAtTime(0.08 - i * 0.015, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.05);
      });
      return;
    }

    // Soft warm wooden tap for opening tablets / inspecting props
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.075);
  }
}

export const soundscape = new SoundscapeEngine();

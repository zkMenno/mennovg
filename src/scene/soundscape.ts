import { nightFactor, timeState } from './timeOfDay';

export type SfxKind = 'click' | 'lamp' | 'dog' | 'dice';

/**
 * Lightweight, zero-dependency Web Audio API ambient nature soundscape + point-and-click SFX.
 * - Strictly CSP-safe (no external audio URLs or files).
 * - Starts muted by default; only creates an AudioContext when the user enables sound.
 * - Smoothly crossfades daytime breeze + birdsong into nighttime crickets via `timeState.hours`.
 */
class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private breezeGain: GainNode | null = null;
  private enabled = false;
  private schedulerId: number | null = null;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    return this.setEnabled(!this.enabled);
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

      // Gentle filtered pink-ish breeze bed (always running softly while sound is on)
      const bufSize = this.ctx.sampleRate * 3;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.35;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.65;

      this.breezeGain = this.ctx.createGain();
      this.breezeGain.gain.value = 0.045;

      noise.connect(filter);
      filter.connect(this.breezeGain);
      this.breezeGain.connect(this.masterGain);
      noise.start();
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

    // Soften breeze slightly at night
    if (this.breezeGain) {
      const targetBreeze = 0.055 * (1 - night * 0.45);
      this.breezeGain.gain.setTargetAtTime(targetBreeze, this.ctx.currentTime, 0.6);
    }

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

  playSfx(kind: SfxKind) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const now = this.ctx.currentTime;

    if (kind === 'lamp') {
      // Crisp warm mechanical pull-chain / switch click
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.05);
      return;
    }

    if (kind === 'dog') {
      // Warm happy two-note chime
      [523.25, 659.25].forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const t0 = now + i * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.06, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      });
      return;
    }

    if (kind === 'dice') {
      // Short playful tabletop dice clatter (3 quick wooden taps)
      [0, 0.055, 0.125].forEach((offset, i) => {
        if (!this.ctx || !this.masterGain) return;
        const t0 = now + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520 + i * 110 + Math.random() * 90, t0);
        osc.frequency.exponentialRampToValueAtTime(140, t0 + 0.04);
        gain.gain.setValueAtTime(0.08 - i * 0.015, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.05);
      });
      return;
    }

    // Soft warm wooden tap for opening tablets / inspecting props
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }
}

export const soundscape = new SoundscapeEngine();

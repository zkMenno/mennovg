import dogBarkUrl from '../assets/sounds/dog-bark.mp3';
import dogSleepyUrl from '../assets/sounds/dog-sleepy.mp3';
import beehiveUrl from '../assets/sounds/beehive.mp3';

/**
 * Small self-hosted sound effects utility for clickable scene elements.
 *
 * Clip licences (all CC0 1.0 Universal, see SOUNDS.md for full details):
 * - dog-bark.mp3:   haulaway (Freesound #630648, CC0)
 * - dog-sleepy.mp3: Caap (Freesound #427172, CC0)
 * - beehive.mp3:    pillonoise (Freesound #353199, CC0)
 *
 * Synthesized via Web Audio API (100% CSP-safe, zero external requests):
 * - robot:     friendly three-tone "bliep-bloop" greeting
 * - printer3d: soft, low-passed gentle buzzing/hum
 */

type ClipSoundId = 'dog-bark' | 'dog-sleepy' | 'beehive';
type SynthSoundId = 'printer3d' | 'robot';
export type SoundEffectId = ClipSoundId | SynthSoundId;

interface ClipSpec {
  url: string;
  volume: number;
}

const DEFAULT_VOLUME = 0.35;
const STORAGE_KEY = 'mennovg:sound-muted';

const CLIPS: Record<ClipSoundId, ClipSpec> = {
  'dog-bark': { url: dogBarkUrl, volume: DEFAULT_VOLUME },
  'dog-sleepy': { url: dogSleepyUrl, volume: 0.3 },
  beehive: { url: beehiveUrl, volume: DEFAULT_VOLUME },
};

function isClipSound(id: SoundEffectId): id is ClipSoundId {
  return id in CLIPS;
}

/** Sound setting in the HUD menu. Default Off (nothing plays until the visitor opts in); Auto = on, ambience stops after one full day cycle. */
export type SoundMode = 'auto' | 'on' | 'off';
const MODE_KEY = 'mennovg:sound-mode';

export function readSoundMode(): SoundMode {
  try {
    const v = window.localStorage.getItem(MODE_KEY);
    if (v === 'auto' || v === 'on' || v === 'off') return v;
    // Visitors who muted under the old single toggle stay muted.
    if (window.localStorage.getItem(STORAGE_KEY) === '1') return 'off';
  } catch {
    // Storage unavailable: fall through to the default.
  }
  return 'off';
}

export function writeSoundMode(mode: SoundMode): void {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Storage unavailable (private mode / quota / SSR) — fail silently.
  }
}

function writeStoredMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Storage unavailable (private mode / quota / SSR) — fail silently.
  }
}

class SoundEffectsManager {
  private clips = new Map<ClipSoundId, HTMLAudioElement>();
  private ctx: AudioContext | null = null;
  private activeSynths = new Map<SynthSoundId, () => void>();
  private muted: boolean;
  private preloaded = false;
  private preloadScheduled = false;

  constructor() {
    this.muted = typeof window !== 'undefined' ? readSoundMode() === 'off' : false;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): boolean {
    this.muted = next;
    writeStoredMuted(next);
    if (next) {
      this.stopAll();
    }
    return this.muted;
  }

  toggleMuted(): boolean {
    return this.setMuted(!this.muted);
  }

  /**
   * Lazily preload audio clips after idle or first user interaction so they never
   * block the critical rendering path or hurt Lighthouse performance.
   */
  scheduleLazyPreload(): void {
    if (typeof window === 'undefined' || this.preloadScheduled || this.preloaded) return;
    this.preloadScheduled = true;

    const trigger = () => {
      this.preloadAll();
    };

    const onFirstInteract = () => {
      window.removeEventListener('pointerdown', onFirstInteract);
      window.removeEventListener('keydown', onFirstInteract);
      trigger();
    };

    window.addEventListener('pointerdown', onFirstInteract, { once: true, passive: true });
    window.addEventListener('keydown', onFirstInteract, { once: true, passive: true });

    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback;
    if (typeof ric === 'function') {
      ric(trigger, { timeout: 3500 });
    } else {
      window.setTimeout(trigger, 2500);
    }
  }

  private preloadAll(): void {
    if (this.preloaded || typeof Audio === 'undefined') return;
    this.preloaded = true;
    (Object.keys(CLIPS) as ClipSoundId[]).forEach((id) => {
      const el = this.getOrCreate(id);
      if (el) {
        try {
          el.preload = 'auto';
          el.load();
        } catch {
          // Ignore load errors silently.
        }
      }
    });
  }

  private getOrCreate(id: ClipSoundId): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    let el = this.clips.get(id);
    if (!el) {
      try {
        const spec = CLIPS[id];
        el = new Audio(spec.url);
        el.preload = 'none';
        el.volume = spec.volume;
        el.addEventListener('error', () => {
          // Fail silently if an audio clip cannot be loaded.
        });
        this.clips.set(id, el);
      } catch {
        return null;
      }
    }
    return el;
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private stopSynth(id: SynthSoundId): void {
    const stop = this.activeSynths.get(id);
    if (stop) {
      this.activeSynths.delete(id);
      stop();
    }
  }

  /**
   * Playful three-tone "bliep-bloop" greeting for the Studio helper robot.
   */
  private playRobotSynth(ctx: AudioContext): void {
    this.stopSynth('robot');

    const now = ctx.currentTime;
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(1, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(0.8, now);

    filter.connect(voiceGain);
    voiceGain.connect(ctx.destination);

    const tones: Array<{ offset: number; dur: number; startHz: number; endHz: number; peak: number; type: OscillatorType }> = [
      { offset: 0, dur: 0.095, startHz: 580, endHz: 880, peak: 0.11, type: 'sine' },
      { offset: 0.11, dur: 0.115, startHz: 760, endHz: 500, peak: 0.1, type: 'sine' },
      { offset: 0.24, dur: 0.1, startHz: 660, endHz: 990, peak: 0.085, type: 'triangle' },
    ];

    const oscs: OscillatorNode[] = [];
    for (const tone of tones) {
      const t0 = now + tone.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone.type;
      osc.frequency.setValueAtTime(tone.startHz, t0);
      osc.frequency.exponentialRampToValueAtTime(tone.endHz, t0 + tone.dur * 0.85);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(tone.peak, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + tone.dur);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(t0);
      osc.stop(t0 + tone.dur + 0.015);
      oscs.push(osc);
    }

    const stopVoice = () => {
      try {
        const t = ctx.currentTime;
        voiceGain.gain.cancelScheduledValues(t);
        voiceGain.gain.setValueAtTime(Math.max(voiceGain.gain.value, 0.0001), t);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
        oscs.forEach((osc) => {
          try {
            osc.stop(t + 0.025);
          } catch {
            // Already stopped.
          }
        });
      } catch {
        // Ignore cleanup errors.
      }
    };

    this.activeSynths.set('robot', stopVoice);
    const lastOsc = oscs[oscs.length - 1];
    lastOsc.onended = () => {
      if (this.activeSynths.get('robot') === stopVoice) {
        this.activeSynths.delete('robot');
      }
      try {
        voiceGain.disconnect();
        filter.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    };
  }

  /**
   * Soft, gentle low-passed buzzing/hum for the enclosed CoreXY 3D printer.
   */
  private playPrinterSynth(ctx: AudioContext): void {
    this.stopSynth('printer3d');

    const now = ctx.currentTime;
    const duration = 1.15;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(1, now + 0.18);
    voiceGain.gain.setValueAtTime(1, now + duration - 0.34);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(1.1, now);

    filter.connect(voiceGain);
    voiceGain.connect(ctx.destination);

    // Layer 1: warm motor hum with subtle LFO modulation
    const humOsc = ctx.createOscillator();
    const humGain = ctx.createGain();
    humOsc.type = 'triangle';
    humOsc.frequency.setValueAtTime(118, now);
    humGain.gain.setValueAtTime(0.075, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3.2, now);
    lfoGain.gain.setValueAtTime(5.5, now);
    lfo.connect(lfoGain);
    lfoGain.connect(humOsc.frequency);

    // Layer 2: soft filtered stepper buzz tracing gentle gantry moves
    const buzzOsc = ctx.createOscillator();
    const buzzGain = ctx.createGain();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.setValueAtTime(236, now);
    buzzOsc.frequency.linearRampToValueAtTime(252, now + 0.36);
    buzzOsc.frequency.linearRampToValueAtTime(228, now + 0.74);
    buzzOsc.frequency.linearRampToValueAtTime(244, now + duration);
    buzzGain.gain.setValueAtTime(0.032, now);

    // Layer 3: cozy low enclosure warmth
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(59, now);
    subGain.gain.setValueAtTime(0.035, now);

    humOsc.connect(humGain);
    humGain.connect(filter);
    buzzOsc.connect(buzzGain);
    buzzGain.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);

    const oscs = [humOsc, lfo, buzzOsc, subOsc];
    oscs.forEach((osc) => {
      osc.start(now);
      osc.stop(now + duration + 0.02);
    });

    const stopVoice = () => {
      try {
        const t = ctx.currentTime;
        voiceGain.gain.cancelScheduledValues(t);
        voiceGain.gain.setValueAtTime(Math.max(voiceGain.gain.value, 0.0001), t);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        oscs.forEach((osc) => {
          try {
            osc.stop(t + 0.035);
          } catch {
            // Already stopped.
          }
        });
      } catch {
        // Ignore cleanup errors.
      }
    };

    this.activeSynths.set('printer3d', stopVoice);
    humOsc.onended = () => {
      if (this.activeSynths.get('printer3d') === stopVoice) {
        this.activeSynths.delete('printer3d');
      }
      try {
        voiceGain.disconnect();
        filter.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    };
  }

  /**
   * Play a sound effect directly in response to a user click/tap.
   * Restarts from 0 if already playing so rapid clicks never stack or overlap.
   */
  play(id: SoundEffectId): void {
    if (this.muted) return;

    if (!isClipSound(id)) {
      try {
        const ctx = this.ensureAudioContext();
        if (!ctx) return;
        if (id === 'robot') {
          this.playRobotSynth(ctx);
        } else if (id === 'printer3d') {
          this.playPrinterSynth(ctx);
        }
      } catch {
        // Never break click interactions if audio fails.
      }
      return;
    }

    const el = this.getOrCreate(id);
    if (!el) return;

    try {
      el.volume = CLIPS[id].volume;
      if (!el.paused) {
        el.pause();
      }
      el.currentTime = 0;
      const promise = el.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          // Fail silently if blocked or unavailable.
        });
      }
    } catch {
      // Never break click interactions if audio fails.
    }
  }

  stopAll(): void {
    this.clips.forEach((el) => {
      try {
        if (!el.paused) el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore cleanup errors.
      }
    });
    (Array.from(this.activeSynths.keys()) as SynthSoundId[]).forEach((id) => {
      this.stopSynth(id);
    });
  }
}

export const soundEffects = new SoundEffectsManager();

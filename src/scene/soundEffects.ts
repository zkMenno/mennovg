import dogBarkUrl from '../assets/sounds/dog-bark.mp3';
import dogSleepyUrl from '../assets/sounds/dog-sleepy.mp3';
import beehiveUrl from '../assets/sounds/beehive.mp3';
import printer3dUrl from '../assets/sounds/printer3d.mp3';

/**
 * Small self-hosted sound effects utility for clickable scene elements.
 *
 * Licences (all CC0 1.0 Universal, see SOUNDS.md for full details):
 * - dog-bark.mp3:   haulaway (Freesound #630648, CC0)
 * - dog-sleepy.mp3: Caap (Freesound #427172, CC0)
 * - beehive.mp3:    pillonoise (Freesound #353199, CC0)
 * - printer3d.mp3:  johnchu (Freesound #545642, CC0)
 */

export type SoundEffectId = 'dog-bark' | 'dog-sleepy' | 'beehive' | 'printer3d';

interface ClipSpec {
  url: string;
  volume: number;
}

const DEFAULT_VOLUME = 0.35;
const STORAGE_KEY = 'mennovg:sound-muted';

const CLIPS: Record<SoundEffectId, ClipSpec> = {
  'dog-bark': { url: dogBarkUrl, volume: DEFAULT_VOLUME },
  'dog-sleepy': { url: dogSleepyUrl, volume: 0.3 },
  beehive: { url: beehiveUrl, volume: DEFAULT_VOLUME },
  printer3d: { url: printer3dUrl, volume: DEFAULT_VOLUME },
};

function readStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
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
  private clips = new Map<SoundEffectId, HTMLAudioElement>();
  private muted: boolean;
  private preloaded = false;
  private preloadScheduled = false;

  constructor() {
    this.muted = typeof window !== 'undefined' ? readStoredMuted() : false;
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
    (Object.keys(CLIPS) as SoundEffectId[]).forEach((id) => {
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

  private getOrCreate(id: SoundEffectId): HTMLAudioElement | null {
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

  /**
   * Play a clip directly in response to a user click/tap.
   * Restarts from 0 if already playing so rapid clicks never stack or overlap.
   */
  play(id: SoundEffectId): void {
    if (this.muted) return;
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
  }
}

export const soundEffects = new SoundEffectsManager();

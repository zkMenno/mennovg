# Sound Effects Attribution & Licences

All interactive click sound effects in `src/assets/sounds/` are self-hosted mono `.mp3` clips (44.1 kHz, 96 kbps, under 1.5 s and under 20 KB each), sourced under **Creative Commons Zero (CC0 1.0 Universal — Public Domain Dedication)** from Freesound.org.

| File | Element | Duration | Size | Source | Author | Licence | Processing |
|---|---|---:|---:|---|---|---|---|
| `src/assets/sounds/dog-bark.mp3` | Dog (daytime click) | 0.73 s | 9 KB | [single bark - small to medium dog](https://freesound.org/people/haulaway/sounds/630648/) | haulaway | CC0 1.0 | Trimmed leading silence, mono 96 kbps MP3, gentle tail fade |
| `src/assets/sounds/dog-sleepy.mp3` | Dog (nighttime click) | 1.10 s | 14 KB | [18-SuspiroPerritoYMiniGuau.wav](https://freesound.org/people/Caap/sounds/427172/) | Caap | CC0 1.0 | Trimmed leading silence, 2.4 kHz low-pass for cozy softness, mono 96 kbps MP3, fade in/out |
| `src/assets/sounds/beehive.mp3` | Beehive (click) | 1.38 s | 17 KB | [inside a beehive](https://freesound.org/people/pillonoise/sounds/353199/) | pillonoise | CC0 1.0 | 1.35 s slice with 0.35 s fade-in and 0.45 s fade-out swell, mono 96 kbps MP3 |
| `src/assets/sounds/printer3d.mp3` | 3D Printer (legacy clip, unused at runtime) | 1.38 s | 17 KB | [3D Printer](https://freesound.org/people/johnchu/sounds/545642/) | johnchu | CC0 1.0 | 1.35 s stepper-motor whir & hum slice with 0.12 s fade-in and 0.30 s fade-out, mono 96 kbps MP3 (replaced at runtime by gentle Web Audio synth buzz) |

## Synthesized Sounds (Web Audio API)

All synthesized sounds run locally in the browser via the Web Audio API with zero external audio files (100% CSP-safe):

- **Helper Robot (`robot` in `src/scene/soundEffects.ts`):** Friendly three-tone "bliep-bloop" greeting using softly low-passed sine and triangle oscillators.
- **3D Printer (`printer3d` in `src/scene/soundEffects.ts`):** Soft, gentle low-passed buzzing/hum (warm motor hum with subtle LFO modulation, soft stepper buzz, and low enclosure resonance).
- **Ambient soundscape (`src/scene/soundscape.ts`):** Daytime birdsong, nighttime crickets, and occasional tawny owl, plus UI/prop SFX (lamp click, dog chime, dice clatter, station tap).

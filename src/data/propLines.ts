/**
 * Rotating toast lines for scene props that say more than one thing (T-031).
 * One list per prop; every reader goes through `nextPropLine`, so the cat in
 * `Atmosphere.tsx` (click) and `WalkingMenno.tsx` (E key) share one rotation.
 * Lines cycle in order, so a prop never repeats the line it just said.
 */
export const PROP_LINES = {
  car: [
    'I love the smell of fresh self-driving data at sunrise.',
    'Drives itself, charges itself, still can\'t find the keys.',
    'By day the sun charges me. By night I run the studio.',
    'Parked, plugged in, quietly powering the house.',
  ],
  cat: [
    'The only mouse I ever caught was charging upside down. *purr*',
    'Not asleep. Running a background process.',
    'The printer is warm. That makes it mine.',
    'Purr-reviewed every commit today. All approved.',
    'Knocked a pen off the desk. Filed it as a bug report.',
  ],
  robot: [
    "They don't know I'm three proofs into FrontierMath right now.",
    "They don't know I already refactored the whole repo. Waiting for them to ask.",
    "They don't know I read the terms and conditions. All of them.",
    "They don't know I named every houseplant after a sorting algorithm.",
    "They don't know I passed the Turing test. Still acting like I need instructions.",
  ],
} as const;

export type PropLineKey = keyof typeof PROP_LINES;

const cursor: Record<PropLineKey, number> = { car: 0, cat: 0, robot: 0 };

/** The prop's next line; advances the shared rotation. */
export function nextPropLine(key: PropLineKey): string {
  const list = PROP_LINES[key];
  const line = list[cursor[key] % list.length];
  cursor[key] += 1;
  return line;
}

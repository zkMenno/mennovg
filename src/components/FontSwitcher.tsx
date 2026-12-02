import { useEffect, useState } from 'react';
import { BODY_FONTS, FontOption, HEADING_FONTS } from '../data/fonts';

const STORAGE_KEY = 'mennovg-font-trial';

function readInitial(): { heading: string; body: string } {
  const fallback = { heading: HEADING_FONTS[0].id, body: BODY_FONTS[0].id };
  // A shareable link wins: ?h=asimovian&b=newsreader
  const params = new URLSearchParams(window.location.search);
  const fromUrl = { heading: params.get('h'), body: params.get('b') };
  let stored: Partial<typeof fallback> = {};
  try {
    stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    stored = {};
  }
  const valid = (list: FontOption[], id: string | null | undefined) => list.some((f) => f.id === id);
  return {
    heading: valid(HEADING_FONTS, fromUrl.heading)
      ? fromUrl.heading!
      : valid(HEADING_FONTS, stored.heading)
        ? stored.heading!
        : fallback.heading,
    body: valid(BODY_FONTS, fromUrl.body) ? fromUrl.body! : valid(BODY_FONTS, stored.body) ? stored.body! : fallback.body,
  };
}

/**
 * TEMPORARY: a small "Aa" panel (bottom-left) to try the heading and body fonts
 * live. The choice is remembered in this browser and can be shared as a link.
 * Remove together with src/data/fonts.ts once the pair is chosen.
 */
export function FontSwitcher() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(readInitial);

  useEffect(() => {
    const heading = HEADING_FONTS.find((f) => f.id === choice.heading)!;
    const body = BODY_FONTS.find((f) => f.id === choice.body)!;
    const root = document.documentElement.style;
    root.setProperty('--font-display', heading.stack);
    root.setProperty('--font-body', body.stack);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
    } catch {
      /* storage unavailable: the choice still applies for this visit */
    }
  }, [choice]);

  const shareLink = `${window.location.origin}${window.location.pathname}?h=${choice.heading}&b=${choice.body}`;

  return (
    <div className="font-trial">
      {open && (
        <div className="font-trial__panel" role="dialog" aria-label="Try fonts">
          <p className="font-trial__title">Font trial</p>
          <Row
            label="Headings"
            options={HEADING_FONTS}
            value={choice.heading}
            sample="menno."
            onChange={(heading) => setChoice((c) => ({ ...c, heading }))}
          />
          <Row
            label="Body"
            options={BODY_FONTS}
            value={choice.body}
            sample="Welcome to my living room"
            onChange={(body) => setChoice((c) => ({ ...c, body }))}
          />
          <button
            type="button"
            className="font-trial__copy"
            onClick={() => navigator.clipboard?.writeText(shareLink).catch(() => undefined)}
          >
            Copy link to this pair
          </button>
        </div>
      )}
      <button
        type="button"
        className={`font-trial__toggle ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-label="Try fonts"
        title="Try fonts"
        onClick={() => setOpen((v) => !v)}
      >
        Aa
      </button>
    </div>
  );
}

function Row({
  label,
  options,
  value,
  sample,
  onChange,
}: {
  label: string;
  options: FontOption[];
  value: string;
  sample: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="font-trial__row">
      <legend>{label}</legend>
      <div className="font-trial__options">
        {options.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={value === f.id}
            className={`font-trial__option ${value === f.id ? 'is-active' : ''}`}
            onClick={() => onChange(f.id)}
          >
            <span className="font-trial__sample" style={{ fontFamily: f.stack }}>
              {sample}
            </span>
            <span className="font-trial__name">{f.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

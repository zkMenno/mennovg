import { CSSProperties, ReactNode, useEffect } from 'react';
import { PaperIcon, PaperIconName } from './PaperIcon';
import { SCENE_ICON_NAMES, SceneIcon } from './SceneIcon';

/**
 * Dev-only icon sheet, mounted from main.tsx when the URL has ?icons and Vite runs in dev.
 * Not linked from the UI and never part of the production bundle.
 */

const SIZES = [20, 28, 48];
const BACKGROUNDS = [
  { label: 'Light toast', bg: '#fffaf0', fg: '#3a2c22' },
  { label: 'Dark toast', bg: '#3f5a45', fg: '#fdf8ef' },
];
const PAPER_REFS: PaperIconName[] = ['spark', 'mail', 'laptop'];

const page: CSSProperties = { minHeight: '100vh', padding: 24, background: '#e9dcc4', color: '#3a2c22', overflow: 'auto' };
const grid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))', gap: 10 };
const cell: CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 6px' };
const row: CSSProperties = { display: 'flex', alignItems: 'flex-end', gap: 10 };

function Cell({ name, children, fg }: { name: string; children: ReactNode; fg: string }) {
  return (
    <div style={cell}>
      <div style={row}>{children}</div>
      <span style={{ fontSize: 12, color: fg, opacity: 0.85 }}>{name}</span>
    </div>
  );
}

export default function SceneIconPreview() {
  // App normally removes the HTML boot splash after the first 3D frames; the sheet has no scene.
  useEffect(() => document.getElementById('boot-loader')?.remove(), []);
  return (
    <main style={page}>
      <h1 style={{ margin: '0 0 4px' }}>Scene icons</h1>
      <p style={{ margin: '0 0 20px' }}>14 talking props at 20, 28 and 48 px. The last three cells per panel are existing PaperIcons for style comparison.</p>
      {BACKGROUNDS.map(({ label, bg, fg }) => (
        <section key={label} style={{ background: bg, borderRadius: 16, padding: 16, marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 8px', color: fg, fontSize: 16 }}>{label}</h2>
          <div style={grid}>
            {SCENE_ICON_NAMES.map((name) => (
              <Cell key={name} name={name} fg={fg}>
                {SIZES.map((s) => (
                  <SceneIcon key={s} name={name} size={s} />
                ))}
              </Cell>
            ))}
            {PAPER_REFS.map((name) => (
              <Cell key={name} name={`PaperIcon: ${name}`} fg={fg}>
                {SIZES.map((s) => (
                  <PaperIcon key={s} name={name} size={s} />
                ))}
              </Cell>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

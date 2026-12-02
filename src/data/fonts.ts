/**
 * TEMPORARY font trial: Menno is choosing a heading + body pair on the live site.
 * Once he decides, keep the chosen pair as the defaults in index.css, delete this
 * file and FontSwitcher.tsx, and drop the unused faces from fonts.css.
 */
export interface FontOption {
  id: string;
  label: string;
  stack: string;
}

export const HEADING_FONTS: FontOption[] = [
  { id: 'aladin', label: 'Aladin', stack: "'Aladin', Georgia, serif" },
  { id: 'asimovian', label: 'Asimovian', stack: "'Asimovian', 'Trebuchet MS', sans-serif" },
  { id: 'bonheur', label: 'Bonheur Royale', stack: "'Bonheur Royale', 'Brush Script MT', cursive" },
];

export const BODY_FONTS: FontOption[] = [
  { id: 'mate', label: 'Mate', stack: "'Mate', Georgia, serif" },
  { id: 'simonetta', label: 'Simonetta', stack: "'Simonetta', Georgia, serif" },
  { id: 'newsreader', label: 'Newsreader', stack: "'Newsreader', Georgia, serif" },
];

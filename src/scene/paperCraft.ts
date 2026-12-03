import * as THREE from 'three';

/**
 * Brand-aligned paper-cutout palette for menno.vg.
 * All procedural canvas textures derive from these tokens (100% CSP-safe, zero external assets).
 */
export const PAPER_PALETTE = {
  linen: '#F8F3EA',
  linenBright: '#FDF9F4',
  paperEdge: '#B5A28A',
  ink: '#2A221C',
  terracotta: '#B85F41',
  terracottaDeep: '#9F4F34',
  sage: '#5C7356',
  sageLight: '#A2CC98',
  sageMid: '#789A6E',
  sageDeep: '#3E523B',
  sun: '#D99A2B',
  sunLight: '#F0C869',
  lake: '#3F6F80',
  lakeLight: '#9CC4D0',
  walnut: '#7A4B2B',
  walnutDeep: '#56331C',
  night: '#181D26',
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function seededRng(seed: number): () => number {
  let s = (seed % 2147483647) || 1;
  if (s < 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function shadeColor(hex: string, delta: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (c: number) => Math.max(0, Math.min(255, Math.round(c + delta)));
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

export function rgbaColor(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, build: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = build();
  cache.set(key, tex);
  return tex;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

/**
 * Adds tactile cotton-paper tooth, tiny linen fibers, and a warm sunlit directional sheen
 * onto whatever non-transparent pixels already exist on the canvas (`source-atop`).
 */
export function addPaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  strength = 1,
): void {
  const rnd = seededRng(seed);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // Soft watercolor / cardstock mottling
  const blotches = Math.min(90, Math.max(24, Math.floor((w * h) / 2200)));
  for (let i = 0; i < blotches; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 10 + rnd() * 34;
    ctx.fillStyle =
      rnd() > 0.5
        ? `rgba(253, 249, 244, ${0.055 * strength})`
        : `rgba(42, 34, 28, ${0.045 * strength})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine cotton-rag fibers
  const fibers = Math.min(360, Math.max(80, Math.floor((w * h) / 480)));
  ctx.lineWidth = 1;
  for (let i = 0; i < fibers; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 3 + rnd() * 9;
    const a = rnd() * Math.PI * 2;
    ctx.strokeStyle =
      rnd() > 0.45
        ? `rgba(253, 249, 244, ${0.14 * strength})`
        : `rgba(86, 51, 28, ${0.09 * strength})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  // Subtle top-left sunlit paper sheen to bottom-right shadow
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, `rgba(253, 249, 244, ${0.14 * strength})`);
  sheen.addColorStop(0.5, 'rgba(248, 243, 234, 0)');
  sheen.addColorStop(1, `rgba(42, 34, 28, ${0.11 * strength})`);
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

export interface CutoutBorderOptions {
  borderPx?: number;
  rimPx?: number;
  deckleAmp?: number;
  seed?: number;
  borderColor?: string;
  rimColor?: string;
  grainStrength?: number;
}

/**
 * Wraps a transparent art canvas in a die-cut / hand-cut cream linen cardstock border
 * with a subtle deckled edge and sepia thickness rim, then overlays cotton-paper grain.
 */
export function wrapCutout(art: HTMLCanvasElement, opts: CutoutBorderOptions = {}): THREE.CanvasTexture {
  const w = art.width;
  const h = art.height;
  const borderPx = opts.borderPx ?? 9;
  const rimPx = opts.rimPx ?? borderPx + 3;
  const deckleAmp = opts.deckleAmp ?? 1.8;
  const seed = opts.seed ?? 101;
  const borderColor = opts.borderColor ?? PAPER_PALETTE.linen;
  const rimColor = opts.rimColor ?? PAPER_PALETTE.paperEdge;

  const [out, octx] = makeCanvas(w, h);
  const [silPaper, sp] = makeCanvas(w, h);
  const [silRim, sr] = makeCanvas(w, h);

  sp.drawImage(art, 0, 0);
  sp.globalCompositeOperation = 'source-in';
  sp.fillStyle = borderColor;
  sp.fillRect(0, 0, w, h);

  sr.drawImage(art, 0, 0);
  sr.globalCompositeOperation = 'source-in';
  sr.fillStyle = rimColor;
  sr.fillRect(0, 0, w, h);

  const rnd = seededRng(seed);
  const steps = 20;
  const jitter = Array.from({ length: steps }, () => (rnd() - 0.5) * 2 * deckleAmp);

  // Outer sepia cut-edge thickness rim
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = rimPx + jitter[i];
    octx.drawImage(silRim, Math.cos(a) * r, Math.sin(a) * r);
  }
  // Cream linen cardstock border
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = borderPx + jitter[i] * 0.7;
    octx.drawImage(silPaper, Math.cos(a) * r, Math.sin(a) * r);
  }
  octx.drawImage(silPaper, 0, 0);
  octx.drawImage(art, 0, 0);

  addPaperGrain(octx, w, h, seed + 77, opts.grainStrength ?? 1);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Draws a hand-cut scalloped cloud/foliage silhouette onto ctx. */
function traceScallopedCrown(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lobes: number,
  seed: number,
  lobeDepth = 0.16,
): void {
  const rnd = seededRng(seed);
  const pts: [number, number][] = [];
  const total = lobes * 4;
  for (let i = 0; i < total; i++) {
    const t = (i / total) * Math.PI * 2;
    const wave = Math.sin(t * lobes + seed * 0.3) * lobeDepth;
    const jitter = (rnd() - 0.5) * 0.06;
    // Slightly fuller top, slightly flatter bottom
    const bottomFlatten = Math.sin(t) > 0.35 ? 0.88 : 1.0;
    const rMod = 1 + wave + jitter;
    pts.push([cx + Math.cos(t) * rx * rMod, cy + Math.sin(t) * ry * rMod * bottomFlatten]);
  }
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % pts.length];
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(p0[0], p0[1], mx, my);
  }
  ctx.closePath();
}

/** Paints stylized cut-paper leaf strokes & veins inside the current clipped silhouette. */
function paintLeafDetails(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  baseHex: string,
  seed: number,
  count = 28,
): void {
  const rnd = seededRng(seed);
  const hi = shadeColor(baseHex, 26);
  const lo = shadeColor(baseHex, -24);

  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 0.84;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const r = 10 + rnd() * 16;
    ctx.fillStyle = y < cy ? hi : lo;
    ctx.globalAlpha = 0.28 + rnd() * 0.22;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.62, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Delicate ink botanical hatch arcs
  ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.28);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < Math.floor(count * 0.55); i++) {
    const a = rnd() * Math.PI * 2;
    const d = 0.15 + rnd() * 0.65;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const r = 8 + rnd() * 10;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
}

export interface PaperTreeSet {
  trunk: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
  mid: THREE.CanvasTexture;
  front: THREE.CanvasTexture;
}

/**
 * Illustrated cut-paper orchard fruit tree: walnut trunk + 3 offset crown layers
 * (back deep sage, mid sage, front sunlit sage with painted fruit clusters).
 */
export function createPaperOrchardTextures(fruitColor: string, variantSeed: number): PaperTreeSet {
  const trunk = cached('paper_orchard_trunk', () => {
    const [art, ctx] = makeCanvas(256, 320);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const grad = ctx.createLinearGradient(96, 40, 160, 300);
    grad.addColorStop(0, shadeColor(PAPER_PALETTE.walnut, 14));
    grad.addColorStop(0.55, PAPER_PALETTE.walnut);
    grad.addColorStop(1, PAPER_PALETTE.walnutDeep);
    ctx.fillStyle = grad;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;

    // Tapered trunk with two welcoming upper forks + flared roots
    ctx.beginPath();
    ctx.moveTo(92, 296);
    ctx.quadraticCurveTo(106, 220, 108, 128);
    ctx.quadraticCurveTo(96, 86, 62, 50);
    ctx.lineTo(78, 36);
    ctx.quadraticCurveTo(114, 72, 124, 102);
    ctx.quadraticCurveTo(140, 68, 178, 42);
    ctx.lineTo(192, 56);
    ctx.quadraticCurveTo(156, 90, 148, 130);
    ctx.quadraticCurveTo(150, 220, 166, 296);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ink bark grain lines
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.42);
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of [
      [118, 132, 112, 268],
      [134, 148, 140, 276],
      [126, 178, 124, 240],
      [104, 104, 80, 62],
      [146, 108, 172, 64],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + 4, (y0 + y1) * 0.5, x1, y1);
      ctx.stroke();
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.4, seed: 301 });
  });

  const makeCrown = (
    layer: 'back' | 'mid' | 'front',
    baseColor: string,
    rx: number,
    ry: number,
    lobes: number,
    seed: number,
    withFruit: boolean,
  ) =>
    cached(`paper_orchard_${layer}_${fruitColor}_${variantSeed}`, () => {
      const [art, ctx] = makeCanvas(384, 384);
      const cx = 192;
      const cy = 198;

      traceScallopedCrown(ctx, cx, cy, rx, ry, lobes, seed, layer === 'front' ? 0.14 : 0.17);
      const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      grad.addColorStop(0, shadeColor(baseColor, 20));
      grad.addColorStop(0.55, baseColor);
      grad.addColorStop(1, shadeColor(baseColor, -22));
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      paintLeafDetails(ctx, cx, cy, rx, ry, baseColor, seed + 19, 32);
      ctx.restore();

      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 5;
      ctx.stroke();

      if (withFruit) {
        const rnd = seededRng(seed + 55);
        const fruitSpots: [number, number][] = [
          [cx - 64, cy - 28],
          [cx + 58, cy - 36],
          [cx - 16, cy + 34],
          [cx + 42, cy + 28],
          [cx - 72, cy + 30],
          [cx + 12, cy - 58],
        ];
        for (const [fx, fy] of fruitSpots) {
          const jx = fx + (rnd() - 0.5) * 16;
          const jy = fy + (rnd() - 0.5) * 14;
          // Little paper-cut fruit drop shadow
          ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.25);
          ctx.beginPath();
          ctx.arc(jx + 3, jy + 4, 12, 0, Math.PI * 2);
          ctx.fill();
          // Fruit body
          ctx.fillStyle = fruitColor;
          ctx.strokeStyle = PAPER_PALETTE.ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(jx, jy, 11.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Cream highlight dot
          ctx.fillStyle = PAPER_PALETTE.linenBright;
          ctx.beginPath();
          ctx.arc(jx - 3.5, jy - 3.5, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      return wrapCutout(art, {
        borderPx: layer === 'front' ? 9 : 8,
        rimPx: layer === 'front' ? 12 : 11,
        deckleAmp: 2.0,
        seed: seed + 100,
      });
    });

  return {
    trunk,
    back: makeCrown('back', PAPER_PALETTE.sageDeep, 142, 134, 9, variantSeed + 1, false),
    mid: makeCrown('mid', PAPER_PALETTE.sage, 132, 124, 8, variantSeed + 17, false),
    front: makeCrown('front', PAPER_PALETTE.sageLight, 112, 104, 7, variantSeed + 33, true),
  };
}

/**
 * Illustrated cut-paper forest conifer (3 stacked tiered pine cutouts + trunk).
 */
export function createPaperConiferTextures(evening: boolean): PaperTreeSet {
  const mode = evening ? 'eve' : 'day';
  const trunk = cached(`paper_pine_trunk_${mode}`, () => {
    const [art, ctx] = makeCanvas(192, 256);
    ctx.fillStyle = evening ? '#2B221D' : PAPER_PALETTE.walnutDeep;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(78, 240);
    ctx.lineTo(86, 26);
    ctx.lineTo(106, 26);
    ctx.lineTo(114, 240);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return wrapCutout(art, {
      borderPx: 6,
      rimPx: 8,
      borderColor: evening ? '#95A2AD' : PAPER_PALETTE.linen,
      seed: 410,
    });
  });

  const makeTieredPine = (layer: 'back' | 'mid' | 'front', baseColor: string, widthScale: number, seed: number) =>
    cached(`paper_pine_${layer}_${mode}`, () => {
      const [art, ctx] = makeCanvas(320, 448);
      const cx = 160;
      const rnd = seededRng(seed);

      // Three overlapping hand-cut jagged evergreen bough tiers
      const tiers = [
        { topY: 36, botY: 175, halfW: 66 * widthScale },
        { topY: 125, botY: 292, halfW: 102 * widthScale },
        { topY: 222, botY: 410, halfW: 130 * widthScale },
      ];

      ctx.beginPath();
      ctx.moveTo(cx, tiers[0].topY);
      // Right jagged edge down
      for (const tier of tiers) {
        ctx.lineTo(cx + tier.halfW * (0.94 + rnd() * 0.1), tier.botY);
        ctx.lineTo(cx + tier.halfW * 0.45, tier.botY - 12);
      }
      // Scalloped bottom
      ctx.quadraticCurveTo(cx, 424, cx - tiers[2].halfW * 0.45, tiers[2].botY - 12);
      // Left jagged edge up
      for (let i = tiers.length - 1; i >= 0; i--) {
        const tier = tiers[i];
        ctx.lineTo(cx - tier.halfW * (0.94 + rnd() * 0.1), tier.botY);
        if (i > 0) {
          ctx.lineTo(cx - tiers[i - 1].halfW * 0.45, tiers[i - 1].botY - 12);
        }
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(cx - 120, 40, cx + 120, 410);
      grad.addColorStop(0, shadeColor(baseColor, 18));
      grad.addColorStop(0.6, baseColor);
      grad.addColorStop(1, shadeColor(baseColor, -20));
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle needle hatch strokes inside silhouette
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.25);
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 36; i++) {
        const y = 70 + rnd() * 320;
        const spread = ((y - 40) / 370) * 110 * widthScale;
        const x = cx + (rnd() - 0.5) * 2 * spread;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (x > cx ? 12 : -12), y + 14);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      return wrapCutout(art, {
        borderPx: 7,
        rimPx: 10,
        deckleAmp: 1.8,
        borderColor: evening ? '#7C8B96' : PAPER_PALETTE.linen,
        rimColor: evening ? '#2B3540' : PAPER_PALETTE.paperEdge,
        seed: seed + 40,
      });
    });

  return {
    trunk,
    back: makeTieredPine('back', evening ? '#1B2D26' : '#374F38', 1.0, 421),
    mid: makeTieredPine('mid', evening ? '#22382F' : PAPER_PALETTE.sage, 0.88, 437),
    front: makeTieredPine('front', evening ? '#2B4439' : '#739469', 0.72, 453),
  };
}

/**
 * Illustrated cut-paper forest broadleaf tree (3 stacked scalloped canopy cutouts + trunk).
 */
export function createPaperBroadleafTextures(evening: boolean): PaperTreeSet {
  const mode = evening ? 'eve' : 'day';
  const trunk = cached(`paper_broad_trunk_${mode}`, () => {
    const [art, ctx] = makeCanvas(224, 288);
    ctx.fillStyle = evening ? '#2D241E' : PAPER_PALETTE.walnut;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(88, 272);
    ctx.quadraticCurveTo(98, 195, 98, 110);
    ctx.lineTo(74, 48);
    ctx.lineTo(94, 40);
    ctx.lineTo(114, 88);
    ctx.lineTo(138, 42);
    ctx.lineTo(156, 52);
    ctx.lineTo(130, 114);
    ctx.quadraticCurveTo(132, 195, 144, 272);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return wrapCutout(art, {
      borderPx: 6,
      rimPx: 8,
      borderColor: evening ? '#8D9AA6' : PAPER_PALETTE.linen,
      seed: 510,
    });
  });

  const makeLayer = (layer: 'back' | 'mid' | 'front', baseColor: string, rx: number, ry: number, lobes: number, seed: number) =>
    cached(`paper_broad_${layer}_${mode}`, () => {
      const [art, ctx] = makeCanvas(384, 384);
      const cx = 192;
      const cy = 196;
      traceScallopedCrown(ctx, cx, cy, rx, ry, lobes, seed, 0.16);
      const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      grad.addColorStop(0, shadeColor(baseColor, 18));
      grad.addColorStop(0.55, baseColor);
      grad.addColorStop(1, shadeColor(baseColor, -20));
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      paintLeafDetails(ctx, cx, cy, rx, ry, baseColor, seed + 31, 26);
      ctx.restore();

      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 5;
      ctx.stroke();

      return wrapCutout(art, {
        borderPx: 7,
        rimPx: 10,
        deckleAmp: 1.9,
        borderColor: evening ? '#7C8B96' : PAPER_PALETTE.linen,
        rimColor: evening ? '#2B3540' : PAPER_PALETTE.paperEdge,
        seed: seed + 70,
      });
    });

  return {
    trunk,
    back: makeLayer('back', evening ? '#1E3129' : PAPER_PALETTE.sageDeep, 144, 134, 9, 521),
    mid: makeLayer('mid', evening ? '#273E32' : PAPER_PALETTE.sage, 128, 118, 8, 537),
    front: makeLayer('front', evening ? '#314D3B' : PAPER_PALETTE.sageLight, 102, 94, 7, 553),
  };
}

/**
 * Single-layer cut-paper orchard fruit tree: walnut trunk + rich painterly canopy
 * with painted depth & fruit clusters wrapped in one crisp cream paper border.
 */
export function createPaperOrchardTreeTexture(fruitColor: string, variantSeed: number): THREE.CanvasTexture {
  return cached(`paper_orchard_single_${fruitColor}_${variantSeed}`, () => {
    const [art, ctx] = makeCanvas(384, 512);
    const cx = 192;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Forked walnut trunk anchored cleanly at bottom (y = 486)
    const trunkGrad = ctx.createLinearGradient(156, 260, 228, 486);
    trunkGrad.addColorStop(0, shadeColor(PAPER_PALETTE.walnut, 14));
    trunkGrad.addColorStop(0.55, PAPER_PALETTE.walnut);
    trunkGrad.addColorStop(1, PAPER_PALETTE.walnutDeep);
    ctx.fillStyle = trunkGrad;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(154, 486);
    ctx.quadraticCurveTo(166, 412, 168, 326);
    ctx.quadraticCurveTo(156, 286, 126, 252);
    ctx.lineTo(142, 238);
    ctx.quadraticCurveTo(174, 272, 186, 302);
    ctx.quadraticCurveTo(202, 268, 238, 244);
    ctx.lineTo(252, 258);
    ctx.quadraticCurveTo(216, 290, 210, 328);
    ctx.quadraticCurveTo(212, 412, 228, 486);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle ink bark grain
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.42);
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of [
      [178, 328, 172, 464],
      [196, 342, 202, 470],
      [188, 372, 186, 434],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + 4, (y0 + y1) * 0.5, x1, y1);
      ctx.stroke();
    }

    // 2. Single rich painterly foliage crown with internal 2D depth shading
    const cy = 196;
    const rx = 148;
    const ry = 138;
    traceScallopedCrown(ctx, cx, cy, rx, ry, 9, variantSeed + 10, 0.15);
    const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    grad.addColorStop(0, PAPER_PALETTE.sageLight);
    grad.addColorStop(0.52, PAPER_PALETTE.sage);
    grad.addColorStop(1, PAPER_PALETTE.sageDeep);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Soft upper-left sunlit foliage puff painted directly inside the crown
    const hiGrad = ctx.createRadialGradient(cx - 42, cy - 48, 14, cx - 28, cy - 30, 128);
    hiGrad.addColorStop(0, rgbaColor(PAPER_PALETTE.sageLight, 0.72));
    hiGrad.addColorStop(1, rgbaColor(PAPER_PALETTE.sageLight, 0));
    ctx.fillStyle = hiGrad;
    ctx.fillRect(0, 0, 384, 384);
    paintLeafDetails(ctx, cx, cy, rx, ry, PAPER_PALETTE.sage, variantSeed + 29, 34);
    ctx.restore();

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // 3. Painted fruit clusters
    const rnd = seededRng(variantSeed + 55);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rnd() * 0.55;
      const rad = 34 + rnd() * 76;
      const fx = cx + Math.cos(a) * rad * 0.96;
      const fy = cy + Math.sin(a) * rad * 0.84;
      const fr = 10 + rnd() * 4;
      ctx.fillStyle = fruitColor;
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 248, 232, 0.6)';
      ctx.beginPath();
      ctx.arc(fx - fr * 0.3, fy - fr * 0.3, fr * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    return wrapCutout(art, { borderPx: 8, rimPx: 11, deckleAmp: 1.8, seed: variantSeed + 310 });
  });
}

/**
 * Single-layer cut-paper forest conifer: tapered trunk + 3-tier illustrated evergreen
 * boughs wrapped in one crisp cream paper border (no awkward multi-plane splitting).
 */
export function createPaperConiferTreeTexture(evening: boolean): THREE.CanvasTexture {
  const mode = evening ? 'eve' : 'day';
  return cached(`paper_pine_single_${mode}`, () => {
    const [art, ctx] = makeCanvas(384, 576);
    const cx = 192;
    const rnd = seededRng(421);

    // 1. Tapered pine trunk anchored at bottom (y = 548)
    ctx.fillStyle = evening ? '#2B221D' : PAPER_PALETTE.walnutDeep;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(166, 548);
    ctx.lineTo(176, 360);
    ctx.lineTo(208, 360);
    ctx.lineTo(218, 548);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Three overlapping jagged bough tiers painted on one crisp cutout
    const tiers = [
      { topY: 36, botY: 192, halfW: 76 },
      { topY: 132, botY: 320, halfW: 118 },
      { topY: 238, botY: 452, halfW: 152 },
    ];
    const baseColor = evening ? '#243B31' : PAPER_PALETTE.sage;

    ctx.beginPath();
    ctx.moveTo(cx, tiers[0].topY);
    for (const tier of tiers) {
      ctx.lineTo(cx + tier.halfW * (0.95 + rnd() * 0.08), tier.botY);
      ctx.lineTo(cx + tier.halfW * 0.45, tier.botY - 14);
    }
    ctx.quadraticCurveTo(cx, 468, cx - tiers[2].halfW * 0.45, tiers[2].botY - 14);
    for (let i = tiers.length - 1; i >= 0; i--) {
      const tier = tiers[i];
      ctx.lineTo(cx - tier.halfW * (0.95 + rnd() * 0.08), tier.botY);
      if (i > 0) {
        ctx.lineTo(cx - tiers[i - 1].halfW * 0.45, tiers[i - 1].botY - 14);
      }
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - 140, 40, cx + 140, 460);
    grad.addColorStop(0, shadeColor(baseColor, 22));
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, shadeColor(baseColor, -24));
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle needle hatch strokes & inner tier shadow bands
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.24);
    ctx.lineWidth = 2.8;
    for (let i = 0; i < 42; i++) {
      const y = 76 + rnd() * 365;
      const spread = ((y - 36) / 420) * 130;
      const x = cx + (rnd() - 0.5) * 2 * spread;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (x > cx ? 13 : -13), y + 15);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    return wrapCutout(art, {
      borderPx: 8,
      rimPx: 11,
      deckleAmp: 1.8,
      borderColor: evening ? '#7C8B96' : PAPER_PALETTE.linen,
      rimColor: evening ? '#2B3540' : PAPER_PALETTE.paperEdge,
      seed: 461,
    });
  });
}

/**
 * Single-layer cut-paper forest broadleaf tree: forked walnut trunk + lush scalloped
 * canopy with painted depth shading wrapped in one crisp cream paper border.
 */
export function createPaperBroadleafTreeTexture(evening: boolean): THREE.CanvasTexture {
  const mode = evening ? 'eve' : 'day';
  return cached(`paper_broad_single_${mode}`, () => {
    const [art, ctx] = makeCanvas(384, 512);
    const cx = 192;

    // 1. Forked walnut trunk anchored at bottom (y = 486)
    ctx.fillStyle = evening ? '#2D241E' : PAPER_PALETTE.walnut;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(158, 486);
    ctx.quadraticCurveTo(168, 412, 168, 322);
    ctx.lineTo(142, 256);
    ctx.lineTo(162, 248);
    ctx.lineTo(186, 298);
    ctx.lineTo(212, 250);
    ctx.lineTo(230, 260);
    ctx.lineTo(204, 326);
    ctx.quadraticCurveTo(206, 412, 222, 486);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Scalloped broadleaf crown with painted sunlit highlight & leaf strokes
    const cy = 194;
    const rx = 148;
    const ry = 136;
    const baseColor = evening ? '#273E32' : PAPER_PALETTE.sage;
    traceScallopedCrown(ctx, cx, cy, rx, ry, 9, 537, 0.16);
    const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    grad.addColorStop(0, shadeColor(baseColor, 22));
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, shadeColor(baseColor, -24));
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    paintLeafDetails(ctx, cx, cy, rx, ry, baseColor, 568, 30);
    ctx.restore();

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    return wrapCutout(art, {
      borderPx: 8,
      rimPx: 11,
      deckleAmp: 1.9,
      borderColor: evening ? '#7C8B96' : PAPER_PALETTE.linen,
      rimColor: evening ? '#2B3540' : PAPER_PALETTE.paperEdge,
      seed: 590,
    });
  });
}

/**
 * Two-layer cut-paper sunflower (back leafy stem + front golden petal crown).
 */
export function createPaperSunflowerTextures(): { back: THREE.CanvasTexture; front: THREE.CanvasTexture } {
  const back = cached('paper_sunflower_back', () => {
    const [art, ctx] = makeCanvas(256, 384);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Stem
    ctx.fillStyle = PAPER_PALETTE.sage;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(118, 126, 20, 242, 8);
    ctx.fill();
    ctx.stroke();

    // Two heart-shaped paper leaves
    for (const [dir, y] of [
      [-1, 240],
      [1, 202],
    ] as const) {
      ctx.save();
      ctx.translate(128 + dir * 10, y);
      ctx.rotate(dir * 0.55);
      ctx.fillStyle = dir < 0 ? PAPER_PALETTE.sageMid : PAPER_PALETTE.sageLight;
      ctx.beginPath();
      ctx.ellipse(dir * 34, 0, 42, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.35);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * 62, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Green sepal halo behind flower head
    ctx.fillStyle = PAPER_PALETTE.sageDeep;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 4;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.translate(128 + Math.cos(a) * 46, 108 + Math.sin(a) * 46);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.5, seed: 601 });
  });

  const front = cached('paper_sunflower_front', () => {
    const [art, ctx] = makeCanvas(256, 384);
    const cx = 128;
    const cy = 108;

    // Back ring of warm sun-gold petals
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? PAPER_PALETTE.sun : PAPER_PALETTE.sunLight;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Deep walnut-ink seed center with stippled dots
    ctx.fillStyle = PAPER_PALETTE.walnutDeep;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PAPER_PALETTE.ink;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996;
      const r = Math.sqrt(i / 18) * 24;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.5, seed: 615 });
  });

  return { back, front };
}

/**
 * Cut-paper flowering bush / herb tuft (replaces chunky dodecahedron walkway & planter bushes).
 */
export function createPaperBushTexture(variant: 'lavender' | 'marigold' | 'sage'): THREE.CanvasTexture {
  return cached(`paper_bush_${variant}`, () => {
    const [art, ctx] = makeCanvas(256, 256);
    const cx = 128;
    const cy = 152;

    traceScallopedCrown(ctx, cx, cy, 92, 68, 7, variant === 'lavender' ? 701 : variant === 'marigold' ? 719 : 737, 0.16);
    ctx.fillStyle = variant === 'sage' ? PAPER_PALETTE.sageMid : PAPER_PALETTE.sage;
    ctx.fill();
    ctx.save();
    ctx.clip();
    paintLeafDetails(ctx, cx, cy, 92, 68, PAPER_PALETTE.sage, 744, 16);
    ctx.restore();
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    if (variant === 'lavender') {
      const stalks = [-54, -30, -8, 14, 38, 56];
      for (let i = 0; i < stalks.length; i++) {
        const sx = cx + stalks[i];
        const sy = 114 - (i % 2) * 18;
        ctx.strokeStyle = PAPER_PALETTE.sageDeep;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, 162);
        ctx.lineTo(sx + stalks[i] * 0.08, sy);
        ctx.stroke();
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = b % 2 === 0 ? '#8E6CB8' : '#B292D8';
          ctx.strokeStyle = PAPER_PALETTE.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(sx + (b % 2 ? 4 : -4), sy + b * 9, 8, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    } else if (variant === 'marigold') {
      const spots: [number, number][] = [
        [82, 118],
        [124, 96],
        [168, 120],
        [104, 146],
        [152, 148],
      ];
      for (const [fx, fy] of spots) {
        ctx.fillStyle = PAPER_PALETTE.sunLight;
        ctx.strokeStyle = PAPER_PALETTE.ink;
        ctx.lineWidth = 2.6;
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = PAPER_PALETTE.terracotta;
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.6, seed: 750 });
  });
}

/**
 * Panoramic torn/deckled-edge cut-paper hill band texture (1024×256).
 * Mapped onto a curved panoramic cylinder-arc flat receding into the distance.
 */
export function createPaperHillBandTexture(bandIndex: 0 | 1 | 2 | 3, evening: boolean): THREE.CanvasTexture {
  return cached(`paper_hill_band_${bandIndex}_${evening ? 'eve' : 'day'}`, () => {
    const W = 1024;
    const H = 256;
    const [canvas, ctx] = makeCanvas(W, H);
    const rnd = seededRng(900 + bandIndex * 47);

    const dayPalettes: [string, string][] = [
      ['#8BB57E', '#678A5E'], // Band 0: nearest warm sunlit sage
      ['#688464', '#4E664B'], // Band 1: mid brand sage
      ['#597D84', '#43646C'], // Band 2: sage-to-lake mist
      ['#82AEBC', '#648F9E'], // Band 3: far brand lake mist
    ];
    const evePalettes: [string, string][] = [
      ['#273832', '#1C2926'],
      ['#213034', '#18242A'],
      ['#1C2632', '#151D28'],
      ['#181D26', '#12161F'],
    ];
    const [topCol, botCol] = (evening ? evePalettes : dayPalettes)[bandIndex];

    // Build organic rolling ridge profile with hand-torn deckled micro-jitter
    const ridgeY: number[] = [];
    const phase1 = bandIndex * 1.9 + 0.4;
    const phase2 = bandIndex * 3.1 + 1.2;
    const baseHeight = 96 - bandIndex * 12;
    for (let x = 0; x <= W; x += 4) {
      const u = x / W;
      // Fade down gently at the very left/right ends so the arc tapers smoothly into the meadow
      const env = Math.sin(u * Math.PI);
      const hill =
        Math.sin(u * Math.PI * (3 + bandIndex * 0.7) + phase1) * 28 +
        Math.sin(u * Math.PI * (7 + bandIndex) + phase2) * 12 +
        Math.cos(u * Math.PI * 13 + phase1) * 4;
      const deckle = (rnd() - 0.5) * 3.2;
      const y = H - Math.max(12, env * (H - baseHeight - hill) + deckle);
      ridgeY.push(y);
    }

    const traceRidge = (yOffset: number) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let i = 0; i < ridgeY.length; i++) {
        ctx.lineTo(i * 4, ridgeY[i] + yOffset);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
    };

    // 1. Subtle outer sepia/kraft cut edge (top deckled lip)
    traceRidge(-5);
    ctx.fillStyle = evening ? '#3A4652' : PAPER_PALETTE.paperEdge;
    ctx.fill();

    // 2. Torn cream linen paper rim along the crest
    traceRidge(-3.2);
    ctx.fillStyle = evening ? '#7B8A96' : PAPER_PALETTE.linen;
    ctx.fill();

    // 3. Main painted paper hill body
    traceRidge(3);
    const grad = ctx.createLinearGradient(0, 40, 0, H);
    grad.addColorStop(0, topCol);
    grad.addColorStop(0.75, botCol);
    grad.addColorStop(1, shadeColor(botCol, -18));
    ctx.fillStyle = grad;
    ctx.fill();

    // 4. Contour ink lines & subtle layered paper shadow along the base
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = rgbaColor(evening ? PAPER_PALETTE.linen : PAPER_PALETTE.ink, evening ? 0.08 : 0.14);
    ctx.lineWidth = 2;
    for (let c = 1; c <= 3; c++) {
      ctx.beginPath();
      for (let i = 0; i < ridgeY.length; i++) {
        const y = ridgeY[i] + 22 * c + Math.sin(i * 0.12 + c) * 4;
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * 4, y);
      }
      ctx.stroke();
    }

    // Soft cast-shadow gradient along the bottom edge (depth between receding paper bands)
    const baseShadow = ctx.createLinearGradient(0, H - 46, 0, H);
    baseShadow.addColorStop(0, 'rgba(24, 29, 38, 0)');
    baseShadow.addColorStop(1, 'rgba(24, 29, 38, 0.28)');
    ctx.fillStyle = baseShadow;
    ctx.fillRect(0, H - 46, W, 46);
    ctx.restore();

    addPaperGrain(ctx, W, H, 950 + bandIndex * 31, evening ? 0.55 : 0.95);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

// ============================================================================
// Phase (b): Ground, paths, water edges, pond rocks, reeds & lily pads
// ============================================================================

/**
 * Seamless tiled cut-paper collage meadow texture (512×512).
 * Layered torn-edge sage/linen paper patches with subtle paper-edge highlights,
 * cotton-rag grain, delicate ink grass stitches, and brand-accent wildflowers.
 */
export function createPaperMeadowTexture(): THREE.CanvasTexture {
  return cached('paper_meadow_collage', () => {
    const S = 512;
    const [canvas, ctx] = makeCanvas(S, S);
    const rnd = seededRng(1101);

    // Base sunlit sage-paper sheet
    ctx.fillStyle = '#89AD74';
    ctx.fillRect(0, 0, S, S);

    // Overlapping torn-paper collage patches (tiled seamlessly across wrap boundaries)
    const patchColors = ['#99BC84', '#7C9E69', '#A2CC98', '#70925F', '#8EB37A'];
    for (let i = 0; i < 48; i++) {
      const cx = rnd() * S;
      const cy = rnd() * S;
      const rx = 28 + rnd() * 64;
      const ry = 22 + rnd() * 52;
      const rot = rnd() * Math.PI;
      const col = patchColors[Math.floor(rnd() * patchColors.length)];

      // Draw at (cx, cy) and wrap offsets so tile edges never show seams
      for (const ox of [-S, 0, S]) {
        for (const oy of [-S, 0, S]) {
          if (cx + ox + rx < 0 || cx + ox - rx > S || cy + oy + ry < 0 || cy + oy - ry > S) continue;
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(rot);

          // Soft paper drop shadow
          ctx.fillStyle = 'rgba(42, 34, 28, 0.08)';
          ctx.beginPath();
          ctx.ellipse(3, 4, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          // Deckled cream paper rim
          ctx.fillStyle = 'rgba(248, 243, 234, 0.24)';
          ctx.beginPath();
          ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cut-paper patch body
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.62;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Fine ink botanical grass-stitch strokes
    ctx.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const x = rnd() * S;
      const y = rnd() * S;
      const h = 5 + rnd() * 8;
      ctx.strokeStyle =
        rnd() > 0.45 ? 'rgba(248, 243, 234, 0.34)' : rgbaColor(PAPER_PALETTE.sageDeep, 0.34);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 4, y - h);
      ctx.stroke();
    }

    // Tiny paper-punched brand wildflowers (linen, sun, terracotta)
    const blooms = [PAPER_PALETTE.linenBright, PAPER_PALETTE.sunLight, PAPER_PALETTE.terracotta];
    for (let i = 0; i < 85; i++) {
      const x = rnd() * S;
      const y = rnd() * S;
      const r = 1.6 + rnd() * 1.4;
      ctx.fillStyle = blooms[Math.floor(rnd() * blooms.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    addPaperGrain(ctx, S, S, 1117, 0.85);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Cut-paper sandstone & moss flagstone walkway texture (512×512).
 */
export function createPaperFlagstoneTexture(): THREE.CanvasTexture {
  return cached('paper_flagstone', () => {
    const S = 512;
    const [canvas, ctx] = makeCanvas(S, S);
    const rnd = seededRng(1203);

    // Mossy sage-paper mortar backing
    ctx.fillStyle = '#6E825E';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(162, 204, 152, 0.25)' : 'rgba(62, 82, 59, 0.28)';
      ctx.beginPath();
      ctx.arc(rnd() * S, rnd() * S, 6 + rnd() * 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hand-cut cream/linen & warm sandstone cardstock flagstones
    const tones = ['#F2EAE0', '#EAE0CE', '#F8F3EA', '#E0D3BC', '#ECE2D0'];
    const rows = 6;
    const cols = 4;
    const rw = S / cols;
    const rh = S / rows;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (rw * 0.45);
      for (let c = -1; c <= cols; c++) {
        const x = c * rw + offset + 6;
        const y = r * rh + 6;
        const w = rw - 12 + (rnd() - 0.5) * 5;
        const h = rh - 12 + (rnd() - 0.5) * 5;

        // Cast paper shadow onto moss
        ctx.fillStyle = 'rgba(42, 34, 28, 0.26)';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 4, w, h, 12);
        ctx.fill();

        // Crisp linen cut-paper border
        ctx.fillStyle = PAPER_PALETTE.linenBright;
        ctx.beginPath();
        ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 13);
        ctx.fill();

        // Stone paper face + ink outline
        ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.55);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 11);
        ctx.fill();
        ctx.stroke();
      }
    }

    addPaperGrain(ctx, S, S, 1221, 0.9);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Single hand-cut stepping stone with cream deckled border, ink rim & paper grain.
 */
export function createPaperSteppingStoneTexture(): THREE.CanvasTexture {
  return cached('paper_stepping_stone', () => {
    const [art, ctx] = makeCanvas(256, 256);
    const cx = 128;
    const cy = 128;

    traceScallopedCrown(ctx, cx, cy, 88, 76, 6, 1255, 0.09);
    const grad = ctx.createLinearGradient(40, 40, 210, 210);
    grad.addColorStop(0, PAPER_PALETTE.linenBright);
    grad.addColorStop(0.6, '#E6D9C3');
    grad.addColorStop(1, '#CFC0A6');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Subtle stone texture stipples
    const rnd = seededRng(1260);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.12);
      ctx.beginPath();
      ctx.arc(cx + (rnd() - 0.5) * 110, cy + (rnd() - 0.5) * 90, 1.5 + rnd() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    return wrapCutout(art, { borderPx: 8, rimPx: 11, deckleAmp: 1.6, seed: 1270 });
  });
}

/**
 * Textured craft-paper road verge and charcoal-ink paper road surface.
 */
export function createPaperRoadTextures(evening: boolean): {
  verge: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
} {
  const mode = evening ? 'eve' : 'day';
  const verge = cached(`paper_road_verge_${mode}`, () => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = evening ? '#4A463E' : '#D9CCB3';
    ctx.fillRect(0, 0, 256, 256);
    const rnd = seededRng(1301);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(248, 243, 234, 0.2)' : 'rgba(86, 51, 28, 0.14)';
      ctx.beginPath();
      ctx.arc(rnd() * 256, rnd() * 256, 1.5 + rnd() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    addPaperGrain(ctx, 256, 256, 1309, 0.9);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 30);
    tex.needsUpdate = true;
    return tex;
  });

  const asphalt = cached(`paper_road_asphalt_${mode}`, () => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = evening ? '#282C33' : '#4E4B47';
    ctx.fillRect(0, 0, 256, 256);
    const rnd = seededRng(1321);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(248, 243, 234, 0.08)' : 'rgba(24, 29, 38, 0.16)';
      ctx.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 4, 2 + rnd() * 4);
    }
    addPaperGrain(ctx, 256, 256, 1333, 0.7);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 30);
    tex.needsUpdate = true;
    return tex;
  });

  return { verge, asphalt };
}

/**
 * Torn-paper sandy-linen shoreline texture for the lake, river, and pond rim.
 */
export function createPaperShoreTexture(evening: boolean): THREE.CanvasTexture {
  return cached(`paper_shore_${evening ? 'eve' : 'day'}`, () => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = evening ? '#4F4D44' : '#E5D7B8';
    ctx.fillRect(0, 0, 256, 256);

    const rnd = seededRng(1401);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle =
        rnd() > 0.5 ? 'rgba(253, 249, 244, 0.25)' : 'rgba(122, 75, 43, 0.12)';
      ctx.beginPath();
      ctx.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 18, 4 + rnd() * 10, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    addPaperGrain(ctx, 256, 256, 1415, 0.95);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Layered cut-paper river boulder / pond stone cutout (replaces chunky dodecahedrons).
 */
export function createPaperRockTexture(variant: 0 | 1): THREE.CanvasTexture {
  return cached(`paper_rock_${variant}`, () => {
    const [art, ctx] = makeCanvas(256, 192);
    const cx = 128;
    const cy = 114;

    ctx.beginPath();
    if (variant === 0) {
      ctx.moveTo(34, 152);
      ctx.quadraticCurveTo(32, 82, 84, 58);
      ctx.quadraticCurveTo(138, 42, 186, 68);
      ctx.quadraticCurveTo(224, 96, 218, 152);
      ctx.quadraticCurveTo(128, 162, 34, 152);
    } else {
      ctx.moveTo(42, 154);
      ctx.quadraticCurveTo(46, 94, 98, 72);
      ctx.quadraticCurveTo(154, 54, 206, 88);
      ctx.quadraticCurveTo(222, 122, 210, 154);
      ctx.quadraticCurveTo(126, 160, 42, 154);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(50, 50, 210, 160);
    grad.addColorStop(0, '#EAE3D6');
    grad.addColorStop(0.55, '#CFC6B6');
    grad.addColorStop(1, '#A99F90');
    ctx.fillStyle = grad;
    ctx.fill();

    // Faceted ink shading lines & little moss patch
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(42, 34, 28, 0.13)';
    ctx.beginPath();
    ctx.moveTo(148, 48);
    ctx.lineTo(230, 162);
    ctx.lineTo(116, 162);
    ctx.closePath();
    ctx.fill();

    // Small sage moss cap on one side
    ctx.fillStyle = rgbaColor(PAPER_PALETTE.sage, 0.55);
    ctx.beginPath();
    ctx.ellipse(cx - 38, cy - 34, 34, 14, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.5, seed: 1500 + variant * 19 });
  });
}

/**
 * Upright cut-paper pond cattails & reeds for the water edge.
 */
export function createPaperReedTexture(): THREE.CanvasTexture {
  return cached('paper_reeds', () => {
    const [art, ctx] = makeCanvas(256, 320);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Slender sage reed blades
    const blades: [number, number, number, string][] = [
      [128, 298, -0.36, PAPER_PALETTE.sageDeep],
      [128, 298, -0.14, PAPER_PALETTE.sage],
      [128, 298, 0.12, PAPER_PALETTE.sageMid],
      [128, 298, 0.34, PAPER_PALETTE.sage],
    ];
    for (const [bx, by, tilt, col] of blades) {
      const len = 185 + Math.abs(tilt) * 40;
      const tx = bx + Math.sin(tilt) * len;
      const ty = by - Math.cos(tilt) * len;
      ctx.fillStyle = col;
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by);
      ctx.quadraticCurveTo(bx + Math.sin(tilt * 0.5) * len * 0.5 - 6, by - len * 0.55, tx, ty);
      ctx.quadraticCurveTo(bx + Math.sin(tilt * 0.5) * len * 0.5 + 6, by - len * 0.55, bx + 8, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Two velvety walnut cattail heads
    for (const [cx, cy, tilt] of [
      [96, 114, -0.18],
      [162, 134, 0.16],
    ] as const) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = PAPER_PALETTE.sageDeep;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(0, 175);
      ctx.stroke();

      ctx.fillStyle = PAPER_PALETTE.walnutDeep;
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-10, -28, 20, 56, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.5, seed: 1555 });
  });
}

/**
 * Cut-paper floating lily pad with notched silhouette, ink veins, cream cut border,
 * and optional cream/sun paper water-lily blossom.
 */
export function createPaperLilyPadTexture(withBlossom: boolean): THREE.CanvasTexture {
  return cached(`paper_lilypad_${withBlossom ? 'flower' : 'plain'}`, () => {
    const [art, ctx] = makeCanvas(256, 256);
    const cx = 128;
    const cy = 128;
    const r = 90;

    // Notched pad silhouette
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, 0.25, Math.PI * 2 - 0.25);
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx - 18, cy - 18, 10, cx, cy, r);
    grad.addColorStop(0, PAPER_PALETTE.sageLight);
    grad.addColorStop(0.7, PAPER_PALETTE.sage);
    grad.addColorStop(1, PAPER_PALETTE.sageDeep);
    ctx.fillStyle = grad;
    ctx.fill();

    // Radial ink veins
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.3);
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const a = 0.65 + (i / 6) * (Math.PI * 2 - 1.3);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r * 0.8), cy + Math.sin(a) * (r * 0.8));
      ctx.stroke();
    }

    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    if (withBlossom) {
      const bx = cx - 10;
      const by = cy - 8;
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * Math.PI * 2;
        ctx.save();
        ctx.translate(bx + Math.cos(a) * 20, by + Math.sin(a) * 20);
        ctx.rotate(a);
        ctx.fillStyle = p % 2 === 0 ? PAPER_PALETTE.linenBright : '#F4D8CE';
        ctx.strokeStyle = PAPER_PALETTE.ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = PAPER_PALETTE.sunLight;
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    return wrapCutout(art, { borderPx: 7, rimPx: 10, deckleAmp: 1.4, seed: withBlossom ? 1601 : 1615 });
  });
}

// ============================================================================
// Phase (c): Props — raised beds, herb spiral, dome, hive, polytunnel, carport, barrel
// ============================================================================

/**
 * Handcrafted paper-grain timber plank texture in walnut, honey, or cedar tones.
 */
/**
 * Tilled cut-paper soil for the sunflower patch: 10 furrows running along the planting rows,
 * darker troughs, lighter ridges, scattered clods, pebbles and straw bits.
 */
export function createPaperSoilTexture(): THREE.CanvasTexture {
  return cached('paper_soil', () => {
    const S = 512;
    const [c, ctx] = makeCanvas(S, S);
    const rnd = seededRng(3301);
    ctx.fillStyle = PAPER_PALETTE.walnut;
    ctx.fillRect(0, 0, S, S);

    const furrows = 10;
    const w = S / furrows;
    for (let f = 0; f < furrows; f++) {
      const x = f * w;
      // Trough (dark) then ridge (light), softly wobbling like hand-cut paper strips.
      for (const [off, width, col] of [
        [0, w * 0.42, shadeColor(PAPER_PALETTE.walnut, -18)],
        [w * 0.42, w * 0.58, shadeColor(PAPER_PALETTE.walnut, 10)],
      ] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x + off, 0);
        for (let y = 0; y <= S; y += 32) ctx.lineTo(x + off + (rnd() - 0.5) * 3, y);
        for (let y = S; y >= 0; y -= 32) ctx.lineTo(x + off + width + (rnd() - 0.5) * 3, y);
        ctx.closePath();
        ctx.fill();
      }
      // Ink edge along the ridge top
      ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.28);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.42, 0);
      for (let y = 0; y <= S; y += 32) ctx.lineTo(x + w * 0.42 + (rnd() - 0.5) * 2, y);
      ctx.stroke();
    }

    // Clods
    for (let i = 0; i < 260; i++) {
      const r = 2 + rnd() * 5;
      ctx.fillStyle = rnd() > 0.5 ? shadeColor(PAPER_PALETTE.walnut, -26) : shadeColor(PAPER_PALETTE.walnut, 18);
      ctx.beginPath();
      ctx.ellipse(rnd() * S, rnd() * S, r, r * (0.6 + rnd() * 0.4), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pebbles
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(248, 243, 234, 0.55)' : 'rgba(181, 162, 138, 0.7)';
      ctx.beginPath();
      ctx.ellipse(rnd() * S, rnd() * S, 1.5 + rnd() * 2, 1.2 + rnd() * 1.5, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Straw bits
    ctx.lineCap = 'round';
    for (let i = 0; i < 55; i++) {
      const x = rnd() * S;
      const y = rnd() * S;
      const a = rnd() * Math.PI;
      const l = 5 + rnd() * 9;
      ctx.strokeStyle = 'rgba(240, 200, 105, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }

    addPaperGrain(ctx, S, S, 3317, 0.9);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

export function createPaperWoodTexture(tone: 'walnut' | 'honey' | 'cedar'): THREE.CanvasTexture {
  return cached(`paper_wood_${tone}`, () => {
    const [c, ctx] = makeCanvas(512, 256);
    const rnd = seededRng(tone === 'walnut' ? 2001 : tone === 'honey' ? 2029 : 2053);
    const base =
      tone === 'walnut'
        ? PAPER_PALETTE.walnut
        : tone === 'honey'
          ? '#B98755'
          : '#9A6842';
    const planks = 4;
    const ph = 256 / planks;

    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const plankCol = shadeColor(base, (i % 2 === 0 ? 7 : -6));
      ctx.fillStyle = plankCol;
      ctx.fillRect(0, y, 512, ph);

      // Ink wood grain streaks
      for (let g = 0; g < 16; g++) {
        const gy = y + rnd() * ph;
        ctx.strokeStyle =
          rnd() > 0.35 ? rgbaColor(PAPER_PALETTE.ink, 0.16) : 'rgba(248, 243, 234, 0.16)';
        ctx.lineWidth = 1 + rnd() * 2;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (rnd() - 0.5) * 10, 340, gy + (rnd() - 0.5) * 10, 512, gy);
        ctx.stroke();
      }

      // Plank seam + cream paper-edge highlight
      ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.55);
      ctx.fillRect(0, y, 512, 3);
      ctx.fillStyle = 'rgba(248, 243, 234, 0.22)';
      ctx.fillRect(0, y + 3, 512, 2);
    }

    addPaperGrain(ctx, 512, 256, 2099, 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Layered cut-paper stacked stone texture (for geodesic dome plinth & herb spiral rings).
 */
export function createPaperStoneWallTexture(): THREE.CanvasTexture {
  return cached('paper_stone_wall', () => {
    const [c, ctx] = makeCanvas(512, 256);
    const rnd = seededRng(2151);

    ctx.fillStyle = '#D5CBB8';
    ctx.fillRect(0, 0, 512, 256);

    const tones = ['#EFE8DA', '#E3D9C6', '#D8CEBA', '#F8F3EA', '#CFC3AE'];
    const rows = 4;
    const cols = 6;
    const rw = 512 / cols;
    const rh = 256 / rows;

    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (rw * 0.45);
      for (let col = -1; col <= cols; col++) {
        const x = col * rw + off + 4;
        const y = r * rh + 4;
        const w = rw - 8;
        const h = rh - 8;
        ctx.fillStyle = 'rgba(42, 34, 28, 0.18)';
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 3, w, h, 8);
        ctx.fill();

        ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.55);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();
        ctx.stroke();
      }
    }

    addPaperGrain(ctx, 512, 256, 2177, 0.9);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Wide cut-paper vegetable / crop row cutout (384×256) with crisp cream cardstock border.
 * Replaces chunky dodecahedrons in raised beds, polytunnel, and greenhouse dome.
 */
export function createPaperVeggieRowTexture(kind: 'greens' | 'tomatoes' | 'herbs'): THREE.CanvasTexture {
  return cached(`paper_veggie_${kind}`, () => {
    const W = 384;
    const H = 256;
    const [art, ctx] = makeCanvas(W, H);
    const rnd = seededRng(kind === 'greens' ? 2201 : kind === 'tomatoes' ? 2231 : 2261);

    // 4 overlapping leafy rosettes / bushes along the row
    const xs = [72, 148, 232, 310];
    const greens = [PAPER_PALETTE.sageDeep, PAPER_PALETTE.sage, PAPER_PALETTE.sageLight, PAPER_PALETTE.sageMid];

    xs.forEach((cx, i) => {
      const cy = 154 + (i % 2 === 0 ? -8 : 8);
      const rx = 56 + (i % 2) * 8;
      const ry = kind === 'tomatoes' ? 78 : 54;
      const base = greens[i % greens.length];

      traceScallopedCrown(ctx, cx, cy, rx, ry, 7, 2300 + i * 17, 0.18);
      const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      grad.addColorStop(0, shadeColor(base, 22));
      grad.addColorStop(0.6, base);
      grad.addColorStop(1, shadeColor(base, -20));
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      paintLeafDetails(ctx, cx, cy, rx, ry, base, 2340 + i * 11, 12);
      ctx.restore();

      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 4.5;
      ctx.stroke();

      if (kind === 'tomatoes') {
        // Painted terracotta tomatoes & sun peppers
        const spots = [
          [cx - 20, cy - 18],
          [cx + 18, cy - 6],
          [cx - 6, cy + 20],
        ];
        spots.forEach(([fx, fy], j) => {
          ctx.fillStyle = j === 1 && i % 2 === 1 ? PAPER_PALETTE.sunLight : PAPER_PALETTE.terracotta;
          ctx.strokeStyle = PAPER_PALETTE.ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(fx + (rnd() - 0.5) * 6, fy + (rnd() - 0.5) * 6, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = PAPER_PALETTE.linenBright;
          ctx.beginPath();
          ctx.arc(fx - 3, fy - 3, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (kind === 'herbs') {
        // Tiny golden & lavender herb blossoms
        for (let b = 0; b < 3; b++) {
          const bx = cx + (b - 1) * 20;
          const by = cy - 36 - (b % 2) * 14;
          ctx.fillStyle = i % 2 === 0 ? PAPER_PALETTE.sunLight : '#A886CE';
          ctx.strokeStyle = PAPER_PALETTE.ink;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    });

    return wrapCutout(art, { borderPx: 8, rimPx: 11, deckleAmp: 1.7, seed: 2390 });
  });
}

/**
 * Hand-illustrated paper-craft solar panel grid texture (512×512).
 */
export function createPaperSolarPanelTexture(): THREE.CanvasTexture {
  return cached('paper_solar_panel', () => {
    const S = 512;
    const [c, ctx] = makeCanvas(S, S);

    // Cream linen frame border
    ctx.fillStyle = PAPER_PALETTE.linen;
    ctx.fillRect(0, 0, S, S);

    // Deep night-indigo solar cardstock body
    ctx.fillStyle = PAPER_PALETTE.night;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 6;
    ctx.fillRect(14, 14, S - 28, S - 28);
    ctx.strokeRect(14, 14, S - 28, S - 28);

    // Subtle lake-blue photovoltaic sheen
    const grad = ctx.createLinearGradient(14, 14, S - 14, S - 14);
    grad.addColorStop(0, rgbaColor(PAPER_PALETTE.lakeLight, 0.24));
    grad.addColorStop(0.45, rgbaColor(PAPER_PALETTE.lake, 0.14));
    grad.addColorStop(1, 'rgba(24, 29, 38, 0.1)');
    ctx.fillStyle = grad;
    ctx.fillRect(14, 14, S - 28, S - 28);

    // Crisp lake-blue & linen cell grid lines
    const cols = 6;
    const rows = 8;
    const pad = 18;
    const cw = (S - pad * 2) / cols;
    const ch = (S - pad * 2) / rows;
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.lakeLight, 0.55);
    ctx.lineWidth = 2.5;
    for (let i = 1; i < cols; i++) {
      const x = pad + i * cw;
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, S - pad);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = pad + j * ch;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(S - pad, y);
      ctx.stroke();
    }

    // Center panel divider in linen
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.linen, 0.65);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(S / 2, pad);
    ctx.lineTo(S / 2, S - pad);
    ctx.stroke();

    addPaperGrain(ctx, S, S, 2411, 0.55);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Warm sun-gold Langstroth beehive paper texture with stacked super seams & entrance slot.
 */
export function createPaperHiveTexture(): THREE.CanvasTexture {
  return cached('paper_beehive', () => {
    const S = 256;
    const [c, ctx] = makeCanvas(S, S);

    // Cream linen edge trim
    ctx.fillStyle = PAPER_PALETTE.linen;
    ctx.fillRect(0, 0, S, S);

    // 3 stacked honey-gold hive boxes
    const boxes = [
      { y: 10, h: 74, col: PAPER_PALETTE.sunLight },
      { y: 88, h: 76, col: '#E8B752' },
      { y: 168, h: 78, col: PAPER_PALETTE.sun },
    ];
    for (const b of boxes) {
      ctx.fillStyle = b.col;
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 4;
      ctx.fillRect(10, b.y, S - 20, b.h);
      ctx.strokeRect(10, b.y, S - 20, b.h);
      // Recessed hand-hold grip
      ctx.fillStyle = rgbaColor(PAPER_PALETTE.walnutDeep, 0.45);
      ctx.fillRect(S / 2 - 28, b.y + 18, 56, 10);
    }

    // Dark bee entrance slot at bottom
    ctx.fillStyle = PAPER_PALETTE.ink;
    ctx.fillRect(S / 2 - 44, 224, 88, 14);

    addPaperGrain(ctx, S, S, 2455, 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Brand lake-blue rainwater harvesting barrel with ink timber staves & iron hoops.
 */
export function createPaperBarrelTexture(): THREE.CanvasTexture {
  return cached('paper_barrel', () => {
    const S = 256;
    const [c, ctx] = makeCanvas(S, S);

    ctx.fillStyle = PAPER_PALETTE.lake;
    ctx.fillRect(0, 0, S, S);

    // Vertical stave planks
    const staves = 10;
    const sw = S / staves;
    for (let i = 0; i < staves; i++) {
      ctx.fillStyle = i % 2 === 0 ? PAPER_PALETTE.lake : shadeColor(PAPER_PALETTE.lake, 10);
      ctx.fillRect(i * sw, 0, sw, S);
      ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.35);
      ctx.fillRect(i * sw, 0, 2, S);
    }

    // Two dark charcoal-ink barrel hoops + cream paper top lip
    ctx.fillStyle = PAPER_PALETTE.ink;
    ctx.fillRect(0, 48, S, 16);
    ctx.fillRect(0, 186, S, 16);
    ctx.fillStyle = PAPER_PALETTE.linen;
    ctx.fillRect(0, 0, S, 8);

    addPaperGrain(ctx, S, S, 2489, 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Translucent cream/white 1 m3 IBC water tote plastic tank texture with subtle
 * rainwater fill level, molded HDPE ribs, and liter graduation marks.
 */
export function createPaperIbcTexture(): THREE.CanvasTexture {
  return cached('paper_ibc_tank', () => {
    const S = 256;
    const [c, ctx] = makeCanvas(S, S);

    // Translucent milky-cream HDPE body (upper air space)
    const bodyGrad = ctx.createLinearGradient(0, 0, 0, S);
    bodyGrad.addColorStop(0, '#F6F2E8');
    bodyGrad.addColorStop(0.36, '#EFEAE0');
    bodyGrad.addColorStop(0.39, '#DCEAEF'); // subtle rainwater waterline (~62% full)
    bodyGrad.addColorStop(0.42, '#C8DFE6');
    bodyGrad.addColorStop(1, '#AED0DC');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, S, S);

    // Subtle molded vertical & horizontal HDPE stiffening ribs
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (const rx of [42, 124, 206]) {
      ctx.fillRect(rx, 14, 8, S - 28);
    }
    ctx.fillStyle = 'rgba(42, 34, 28, 0.08)';
    for (const ry of [64, 128, 192]) {
      ctx.fillRect(0, ry, S, 4);
    }

    // Soft ink waterline ripple
    ctx.strokeStyle = rgbaColor(PAPER_PALETTE.lake, 0.45);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, S * 0.39);
    ctx.quadraticCurveTo(S * 0.25, S * 0.375, S * 0.5, S * 0.39);
    ctx.quadraticCurveTo(S * 0.75, S * 0.405, S, S * 0.39);
    ctx.stroke();

    // Printed liter graduation scale on the side (200..1000 L)
    ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.55);
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    const marks: [number, string][] = [
      [34, '1000L'],
      [78, '800L'],
      [122, '600L'],
      [166, '400L'],
      [210, '200L'],
    ];
    for (const [my, label] of marks) {
      ctx.fillRect(198, my, 18, 2);
      ctx.fillText(label, 194, my + 4);
    }

    addPaperGrain(ctx, S, S, 2497, 0.7);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

// ============================================================================
// Phase (d): Cottage exterior shell — cladding, terracotta roof, brick, door
// ============================================================================

/**
 * Vertical board-and-batten craft-paper timber cladding in brand walnut tones.
 * One texture tile = 1 world unit wide, matching wall UV repeat conventions.
 */
export function createPaperCladdingTexture(): THREE.CanvasTexture {
  return cached('paper_cladding', () => {
    const W = 256;
    const H = 256;
    const [c, ctx] = makeCanvas(W, H);
    const rnd = seededRng(3001);
    const boards = 4;
    const bw = W / boards;
    const tones = [PAPER_PALETTE.walnut, '#6F4428', '#835434', '#673F24'];

    for (let i = 0; i < boards; i++) {
      const x = i * bw;
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(x, 0, bw, H);

      // Hand-drawn ink wood-grain fibers
      for (let g = 0; g < 9; g++) {
        const gx = x + 6 + rnd() * (bw - 12);
        ctx.strokeStyle =
          rnd() > 0.3 ? rgbaColor(PAPER_PALETTE.ink, 0.16) : 'rgba(248, 243, 234, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + (rnd() - 0.5) * 4, H * 0.35, gx + (rnd() - 0.5) * 4, H * 0.7, gx, H);
        ctx.stroke();
      }

      // Crisp ink batten shadow + warm linen paper-edge highlight
      ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.65);
      ctx.fillRect(x, 0, 3.5, H);
      ctx.fillStyle = 'rgba(248, 243, 234, 0.24)';
      ctx.fillRect(x + 3.5, 0, 2, H);
    }

    addPaperGrain(ctx, W, H, 3019, 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Layered scalloped cut-paper terracotta roof shingles in brand terracotta tones
 * (#B85F41 / #9F4F34) with offset drop shadows, cream cut-paper bottom lips & ink rims.
 */
export function createPaperTerracottaRoofTexture(): THREE.CanvasTexture {
  return cached('paper_terracotta_roof', () => {
    const S = 512;
    const [c, ctx] = makeCanvas(S, S);
    const rnd = seededRng(3101);

    ctx.fillStyle = PAPER_PALETTE.terracottaDeep;
    ctx.fillRect(0, 0, S, S);

    const rows = 8;
    const cols = 8;
    const rw = S / cols;
    const rh = S / rows;
    const palette = [
      PAPER_PALETTE.terracotta,
      PAPER_PALETTE.terracottaDeep,
      '#C46B4B',
      '#AD5639',
      '#BE6445',
    ];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (rw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * rw + offset;
        const y = r * rh;
        const base = palette[Math.floor(rnd() * palette.length)];

        // Soft paper drop shadow cast onto the shingle row below
        ctx.fillStyle = rgbaColor(PAPER_PALETTE.ink, 0.34);
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 7, rw - 3, rh - 1, [3, 3, 20, 20]);
        ctx.fill();

        // Thin cream linen cut-paper bottom lip
        ctx.fillStyle = 'rgba(248, 243, 234, 0.55)';
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 3, rw - 2, rh - 1, [3, 3, 19, 19]);
        ctx.fill();

        // Terracotta cardstock tile body + crisp ink edge
        ctx.fillStyle = base;
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.45);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, rw - 3, rh - 4, [3, 3, 17, 17]);
        ctx.fill();
        ctx.stroke();

        // Subtle sunlit warm highlight on upper ridge of tile
        ctx.fillStyle = 'rgba(253, 249, 244, 0.16)';
        ctx.beginPath();
        ctx.ellipse(x + rw * 0.45, y + rh * 0.36, rw * 0.2, rh * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    addPaperGrain(ctx, S, S, 3133, 0.9);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Brand terracotta & linen-mortar craft-paper brick chimney texture.
 */
export function createPaperBrickTexture(): THREE.CanvasTexture {
  return cached('paper_brick', () => {
    const S = 256;
    const [c, ctx] = makeCanvas(S, S);
    const rnd = seededRng(3201);

    ctx.fillStyle = PAPER_PALETTE.linen;
    ctx.fillRect(0, 0, S, S);

    const palette = [PAPER_PALETTE.terracotta, PAPER_PALETTE.terracottaDeep, '#C36B4C', '#974B32'];
    const rows = 8;
    const cols = 4;
    const rw = S / cols;
    const rh = S / rows;

    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (rw / 2);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.ink, 0.48);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(col * rw + off + 2.5, r * rh + 2.5, rw - 5, rh - 5, 3);
        ctx.fill();
        ctx.stroke();
      }
    }

    addPaperGrain(ctx, S, S, 3229, 0.9);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Brand sage paneled cottage front door craft-paper texture.
 */
export function createPaperDoorTexture(): THREE.CanvasTexture {
  return cached('paper_door', () => {
    const W = 256;
    const H = 512;
    const [c, ctx] = makeCanvas(W, H);

    // Cream linen outer cut-paper frame
    ctx.fillStyle = PAPER_PALETTE.linen;
    ctx.fillRect(0, 0, W, H);

    // Sage cardstock door body
    ctx.fillStyle = PAPER_PALETTE.sage;
    ctx.strokeStyle = PAPER_PALETTE.ink;
    ctx.lineWidth = 6;
    ctx.fillRect(10, 10, W - 20, H - 20);
    ctx.strokeRect(10, 10, W - 20, H - 20);

    // Two recessed architectural cardstock panels
    for (const [py, ph] of [
      [42, 180],
      [256, 200],
    ] as const) {
      ctx.fillStyle = shadeColor(PAPER_PALETTE.sage, -14);
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(38, py, W - 76, ph, 6);
      ctx.fill();
      ctx.stroke();

      // Inner cream highlight line
      ctx.strokeStyle = 'rgba(248, 243, 234, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(46, py + 8, W - 92, ph - 16);
    }

    addPaperGrain(ctx, W, H, 3307, 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}

// ============================================================================
// Phase (e): Interior pass — cut-paper houseplants & trailing beam vines
// ============================================================================

/**
 * Cut-paper indoor houseplant (fiddle-leaf fig or tabletop fern/herb)
 * with cream cardstock border, botanical ink veins, and cotton-paper grain.
 */
/** Extra canvas height of the tall fiddle-leaf: a longer stem plus two more leaf tiers at the same leaf size. */
export const TALL_FIDDLE_EXTRA_PX = 112;

export function createPaperHouseplantTexture(variant: 'fiddle' | 'fiddle-tall' | 'table'): THREE.CanvasTexture {
  return cached(`paper_houseplant_${variant}`, () => {
    const W = 256;
    const H = variant === 'fiddle' ? 320 : variant === 'fiddle-tall' ? 320 + TALL_FIDDLE_EXTRA_PX : 224;
    const [art, ctx] = makeCanvas(W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (variant === 'fiddle' || variant === 'fiddle-tall') {
      // Slender walnut stem
      ctx.strokeStyle = PAPER_PALETTE.walnutDeep;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(128, H - 18);
      ctx.quadraticCurveTo(122, H * 0.55, 130, 86);
      ctx.stroke();

      // 6 broad fiddle-shaped sage leaves radiating upward (the tall plant adds 2 lower tiers below them)
      const lowerTiers: [number, number, number, number, string][] =
        variant === 'fiddle-tall'
          ? [
              [86, 236, -0.62, 0.98, PAPER_PALETTE.sage],
              [170, 230, 0.66, 1.0, PAPER_PALETTE.sageDeep],
              [90, 290, -0.74, 0.96, PAPER_PALETTE.sageDeep],
              [166, 284, 0.78, 0.94, PAPER_PALETTE.sage],
            ]
          : [];
      const leaves: [number, number, number, number, string][] = [
        ...lowerTiers,
        [82, 188, -0.7, 1.0, PAPER_PALETTE.sageDeep],
        [172, 178, 0.72, 0.96, PAPER_PALETTE.sage],
        [76, 128, -0.45, 1.04, PAPER_PALETTE.sage],
        [176, 122, 0.5, 1.0, PAPER_PALETTE.sageMid],
        [108, 80, -0.22, 0.92, PAPER_PALETTE.sageLight],
        [152, 74, 0.24, 0.88, PAPER_PALETTE.sageLight],
      ];
      for (const [lx, ly, rot, s, col] of leaves) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.scale(s, s);
        ctx.fillStyle = col;
        ctx.strokeStyle = PAPER_PALETTE.ink;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Central midrib & veins
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.linenBright, 0.45);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 42);
        ctx.lineTo(0, -38);
        ctx.moveTo(0, 12);
        ctx.lineTo(-22, -4);
        ctx.moveTo(0, 12);
        ctx.lineTo(22, -4);
        ctx.moveTo(0, -10);
        ctx.lineTo(-18, -24);
        ctx.moveTo(0, -10);
        ctx.lineTo(18, -24);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Compact tabletop rosette of sage/fern leaves
      const fronds: [number, number, number, string][] = [
        [128, 198, -0.82, PAPER_PALETTE.sageDeep],
        [128, 198, -0.44, PAPER_PALETTE.sage],
        [128, 198, -0.1, PAPER_PALETTE.sageLight],
        [128, 198, 0.24, PAPER_PALETTE.sageMid],
        [128, 198, 0.58, PAPER_PALETTE.sage],
        [128, 198, 0.88, PAPER_PALETTE.sageDeep],
      ];
      for (const [bx, by, rot, col] of fronds) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.strokeStyle = PAPER_PALETTE.ink;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, -64, 24, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = rgbaColor(PAPER_PALETTE.linenBright, 0.4);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(0, -108);
        ctx.stroke();
        ctx.restore();
      }
    }

    return wrapCutout(art, { borderPx: 8, rimPx: 11, deckleAmp: 1.6, seed: variant === 'fiddle' ? 3501 : 3529 });
  });
}

/**
 * Draped cut-paper trailing pothos/ivy vine strip for the interior oak ceiling beams.
 */
export function createPaperVineTexture(): THREE.CanvasTexture {
  return cached('paper_beam_vine', () => {
    const W = 160;
    const H = 384;
    const [art, ctx] = makeCanvas(W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Graceful sinuous stem from top beam down
    ctx.strokeStyle = PAPER_PALETTE.sageDeep;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(80, 18);
    ctx.bezierCurveTo(64, 110, 98, 220, 76, 354);
    ctx.stroke();

    // Alternating heart-shaped cut-paper leaves along the trailing stem
    const greens = [PAPER_PALETTE.sage, PAPER_PALETTE.sageLight, PAPER_PALETTE.sageMid, PAPER_PALETTE.sageDeep];
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.4) / 8;
      const y = 36 + t * 310;
      const dir = i % 2 === 0 ? -1 : 1;
      const x = 80 + Math.sin(t * 4.5) * 10 + dir * 24;
      const s = 1 - t * 0.25;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dir * 0.55);
      ctx.scale(s, s);
      ctx.fillStyle = greens[i % greens.length];
      ctx.strokeStyle = PAPER_PALETTE.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = rgbaColor(PAPER_PALETTE.linenBright, 0.4);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.restore();
    }

    return wrapCutout(art, { borderPx: 6, rimPx: 9, deckleAmp: 1.4, seed: 3601 });
  });
}

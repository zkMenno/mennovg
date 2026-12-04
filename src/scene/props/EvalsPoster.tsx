import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { PAPER_PALETTE, seededRng } from '../paperCraft';

interface EvalsPosterProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Poster width in metres (height follows the 4:3 texture). */
  width?: number;
}

const TEX_W = 1024;
const TEX_H = 768;

/**
 * Decorative only: no axis numbers, no scores, no winner. Heights sit in one narrow band
 * with a little jitter so it reads as "this week's evals" without ranking anyone.
 */
const BARS: { label: string; h: number; color: string }[] = [
  { label: 'OpenAI', h: 0.78, color: PAPER_PALETTE.sageMid },
  { label: 'Claude', h: 0.74, color: PAPER_PALETTE.sun },
  { label: 'Gemini', h: 0.8, color: PAPER_PALETTE.lake },
  { label: 'Ergo', h: 0.72, color: PAPER_PALETTE.sage },
  { label: 'DeepSeek', h: 0.77, color: PAPER_PALETTE.lakeLight },
  { label: 'GLM', h: 0.75, color: PAPER_PALETTE.sunLight },
  { label: 'Mistral', h: 0.79, color: PAPER_PALETTE.sageLight },
  { label: 'Kimi', h: 0.73, color: '#8E7A9E' },
];

/** Slightly wobbly "scissor cut" rectangle path. */
function cutRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rng: () => number) {
  const j = () => (rng() - 0.5) * 3;
  ctx.beginPath();
  ctx.moveTo(x + j(), y + j());
  ctx.lineTo(x + w * 0.5 + j(), y + j());
  ctx.lineTo(x + w + j(), y + j());
  ctx.lineTo(x + w + j(), y + h * 0.5 + j());
  ctx.lineTo(x + w + j(), y + h);
  ctx.lineTo(x + j(), y + h);
  ctx.lineTo(x + j(), y + h * 0.5 + j());
  ctx.closePath();
}

function drawPoster(ctx: CanvasRenderingContext2D) {
  const rng = seededRng(27);
  ctx.clearRect(0, 0, TEX_W, TEX_H);

  // Warm paper with a faint fibre speckle.
  ctx.fillStyle = PAPER_PALETTE.linen;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(150, 120, 86, 0.07)' : 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(rng() * TEX_W, rng() * TEX_H, 1 + rng() * 2, 1 + rng() * 2);
  }
  // Inner hairline border, like a printed margin.
  ctx.strokeStyle = 'rgba(42, 34, 28, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, TEX_W - 68, TEX_H - 68);

  // Hand-lettered title (Aladin, falls back to a serif until the font is ready).
  ctx.save();
  ctx.translate(TEX_W / 2, 128);
  ctx.rotate(-0.018);
  ctx.fillStyle = PAPER_PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = "84px 'Aladin', Georgia, serif";
  ctx.fillText("This week's evals", 0, 0);
  // Loose pen underline.
  ctx.strokeStyle = PAPER_PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-250, 24);
  ctx.bezierCurveTo(-120, 34, 90, 14, 250, 26);
  ctx.stroke();
  ctx.restore();

  // Bars: paper cut-outs with a soft drop shadow, on a hand-drawn baseline.
  const left = 92;
  const right = TEX_W - 92;
  const baseY = 618;
  const maxH = 380;
  const slot = (right - left) / BARS.length;
  const barW = slot * 0.62;

  BARS.forEach((bar, i) => {
    const x = left + i * slot + (slot - barW) / 2;
    const h = maxH * bar.h;
    ctx.save();
    ctx.shadowColor = 'rgba(60, 40, 24, 0.28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = bar.color;
    cutRect(ctx, x, baseY - h, barW, h, rng);
    ctx.fill();
    ctx.restore();
    // Paper grain stripe on each bar.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(x + barW * 0.14, baseY - h + 8, barW * 0.12, h - 16);
  });

  ctx.strokeStyle = PAPER_PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(left - 18, baseY + 2);
  ctx.bezierCurveTo(TEX_W * 0.35, baseY + 6, TEX_W * 0.65, baseY - 2, right + 18, baseY + 3);
  ctx.stroke();

  // Plain type labels (Mate), no logos.
  ctx.fillStyle = PAPER_PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = "30px 'Mate', Georgia, serif";
  BARS.forEach((bar, i) => {
    ctx.fillText(bar.label, left + i * slot + slot / 2, baseY + 22);
  });
}

/**
 * Paper-cutout bar chart poster for the studio wall (T-027). Flat canvas texture, no chart library.
 * Layers step forward from the wall by >= 4 mm: shadow card, poster board, tape strips.
 */
export function EvalsPoster({ position, rotation = [0, 0, 0], width = 1.36 }: EvalsPosterProps) {
  const height = (width * TEX_H) / TEX_W;

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_W;
    canvas.height = TEX_H;
    const ctx = canvas.getContext('2d');
    if (ctx) drawPoster(ctx);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Redraw once the self-hosted fonts are ready, so the title is really in Aladin.
  useEffect(() => {
    let cancelled = false;
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!fonts?.load) return;
    Promise.all([fonts.load("84px 'Aladin'"), fonts.load("30px 'Mate'")])
      .then(() => {
        if (cancelled) return;
        const canvas = texture.image as HTMLCanvasElement;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        drawPoster(ctx);
        texture.needsUpdate = true;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [texture]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group position={position} rotation={rotation}>
      {/* Soft paper shadow, offset down-right, 4 mm off the wall */}
      <mesh position={[0.025, -0.03, 0.004]} userData={{ noHighlight: true, noOcclude: true }}>
        <planeGeometry args={[width + 0.02, height + 0.02]} />
        <meshBasicMaterial color="#3c2a1a" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      {/* Poster board: 6 mm card, front face at 14 mm */}
      <mesh position={[0, 0, 0.011]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.006]} />
        <meshStandardMaterial attach="material-0" color={PAPER_PALETTE.paperEdge} roughness={0.95} />
        <meshStandardMaterial attach="material-1" color={PAPER_PALETTE.paperEdge} roughness={0.95} />
        <meshStandardMaterial attach="material-2" color={PAPER_PALETTE.paperEdge} roughness={0.95} />
        <meshStandardMaterial attach="material-3" color={PAPER_PALETTE.paperEdge} roughness={0.95} />
        <meshStandardMaterial attach="material-4" map={texture} roughness={0.92} />
        <meshStandardMaterial attach="material-5" color={PAPER_PALETTE.paperEdge} roughness={0.95} />
      </mesh>
      {/* Washi tape at the top corners, 5 mm in front of the poster face */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (width / 2 - 0.06), height / 2 - 0.01, 0.019]}
          rotation={[0, 0, side * -0.5]}
        >
          <planeGeometry args={[0.16, 0.05]} />
          <meshStandardMaterial color={PAPER_PALETTE.sunLight} transparent opacity={0.82} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

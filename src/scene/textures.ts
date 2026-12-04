import * as THREE from 'three';
import gardenLogoLightUrl from '../assets/logos/GardenLayer_logo_light-mode.webp';
import dtLogoLightUrl from '../assets/logos/DungeonTracker_logo_horizontal_light-mode.webp';
import dtD20DarkUrl from '../assets/logos/DungeonTracker_logo_d20-mark_dark-mode.webp';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

const textureCache = new Map<string, THREE.CanvasTexture>();
function cachedTexture(key: string, build: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;
  const created = build();
  textureCache.set(key, created);
  return created;
}

/**
 * Wide-plank medium walnut floor with real-looking grain: fine wavy lines,
 * cathedral arcs, the odd knot, and per-plank tone variation.
 */
export function createWoodFloorTexture(): THREE.CanvasTexture {
  return cachedTexture('woodFloor', () => {
    const size = 1024;
    const [canvas, ctx] = makeCanvas(size, size);
    const plankCount = 10;
    const plankH = size / plankCount;
    // Medium walnut: warmer and lighter than true dark walnut.
    const shades = ['#8d6140', '#835838', '#966a47', '#7d5435', '#90643f', '#87603d', '#9a6e49', '#80573a'];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const seamX = 150 + rnd() * (size - 300);
      const boards: [number, number][] = [
        [0, seamX],
        [seamX, size],
      ];
      boards.forEach(([x0, x1], bi) => {
        const w = x1 - x0;
        const base = shades[(i * 3 + bi * 5) % shades.length];
        const grad = ctx.createLinearGradient(x0, y, x1, y + plankH);
        grad.addColorStop(0, base);
        grad.addColorStop(0.5, shadeHex(base, 6));
        grad.addColorStop(1, shadeHex(base, -5));
        ctx.fillStyle = grad;
        ctx.fillRect(x0, y, w, plankH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y, w, plankH);
        ctx.clip();

        // Fine straight-ish grain
        for (let g = 0; g < 34; g++) {
          const gy = y + rnd() * plankH;
          const dark = rnd() < 0.6;
          ctx.strokeStyle = dark
            ? `rgba(52, 30, 15, ${0.06 + rnd() * 0.12})`
            : `rgba(255, 226, 186, ${0.04 + rnd() * 0.06})`;
          ctx.lineWidth = 0.6 + rnd() * 1.4;
          ctx.beginPath();
          ctx.moveTo(x0, gy);
          const amp = 1.5 + rnd() * 3.5;
          for (let x = x0; x <= x1; x += 64) {
            ctx.lineTo(x, gy + Math.sin(x * 0.012 + g) * amp);
          }
          ctx.stroke();
        }

        // Cathedral arcs (flat-sawn figure)
        const arcs = 1 + Math.floor(rnd() * 2);
        for (let c = 0; c < arcs; c++) {
          const cx = x0 + w * (0.2 + rnd() * 0.6);
          const cy = y + plankH * (0.35 + rnd() * 0.3);
          for (let r = 0; r < 6; r++) {
            ctx.strokeStyle = `rgba(48, 27, 13, ${0.08 + (r % 3) * 0.035})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 32 + r * 20, 5 + r * 4, 0, Math.PI * 0.08, Math.PI * 0.92, true);
            ctx.stroke();
          }
        }

        // Occasional knot
        if (rnd() < 0.35) {
          const kx = x0 + w * (0.15 + rnd() * 0.7);
          const ky = y + plankH * (0.3 + rnd() * 0.4);
          for (let r = 4; r > 0; r--) {
            ctx.fillStyle = `rgba(45, 25, 12, ${0.1 + (4 - r) * 0.09})`;
            ctx.beginPath();
            ctx.ellipse(kx, ky, r * 4, r * 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      });

      // Plank seams: long edge + end joint, with a faint highlight
      ctx.fillStyle = 'rgba(38, 22, 10, 0.55)';
      ctx.fillRect(0, y, size, 2);
      ctx.fillStyle = 'rgba(255, 220, 180, 0.12)';
      ctx.fillRect(0, y + 2, size, 1.5);
      ctx.fillStyle = 'rgba(38, 22, 10, 0.5)';
      ctx.fillRect(seamX, y, 2, plankH);
    }

    return toTexture(canvas, 2, 2);
  });
}

/** Lighten (positive) or darken (negative) a #rrggbb colour by a percentage. */
function shadeHex(hex: string, percent: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (percent / 100) * 255)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Permaculture design sheet for the kitchen island (GardenLayer) */
export function createPermacultureTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 720);

  // Warm drafting parchment paper
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, 1024, 720);

  // Faint drafting grid
  ctx.strokeStyle = 'rgba(115, 130, 104, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, 696);
    ctx.stroke();
  }
  for (let y = 32; y < 720; y += 32) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(1000, y);
    ctx.stroke();
  }

  // Drafting border
  ctx.strokeStyle = '#3b4a38';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 672);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, 960, 656);

  // Topographic contour lines
  ctx.strokeStyle = 'rgba(138, 114, 78, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(48, 120 + i * 86);
    ctx.bezierCurveTo(320, 70 + i * 82, 620, 185 + i * 74, 970, 110 + i * 80);
    ctx.stroke();
  }

  // Water swale & retention pond
  ctx.fillStyle = 'rgba(104, 162, 178, 0.58)';
  ctx.strokeStyle = '#3a7a8c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(690, 415, 125, 76, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Winding gravel path
  ctx.strokeStyle = '#d4b483';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(95, 620);
  ctx.bezierCurveTo(280, 500, 390, 380, 540, 290);
  ctx.bezierCurveTo(640, 230, 770, 200, 915, 130);
  ctx.stroke();

  ctx.strokeStyle = '#8b6f47';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Zone 1 raised beds (bottom-left)
  ctx.fillStyle = '#c89b6e';
  ctx.strokeStyle = '#5c4631';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(105 + i * 54, 435, 38, 120);
    ctx.strokeRect(105 + i * 54, 435, 38, 120);
    ctx.fillStyle = '#739463';
    ctx.fillRect(111 + i * 54, 443, 26, 104);
    ctx.fillStyle = '#c89b6e';
  }

  // Fruit tree guilds (canopy circles with inner rings)
  const trees: Array<[number, number, number, string]> = [
    [220, 210, 68, '#6e9460'],
    [355, 175, 58, '#81a46b'],
    [475, 165, 52, '#5c8150'],
    [290, 320, 54, '#7c9f69'],
    [470, 470, 62, '#698f5c'],
    [835, 290, 60, '#789d65'],
    [875, 485, 55, '#628854'],
    [560, 560, 46, '#87aa71'],
  ];

  for (const [x, y, r, color] of trees) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#364d31';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner guild ring + trunk dot
    ctx.strokeStyle = 'rgba(54, 77, 49, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#4e3927';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Compass rose (top-right)
  ctx.save();
  ctx.translate(910, 102);
  ctx.strokeStyle = '#3b4a38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(7, -6);
  ctx.lineTo(0, 34);
  ctx.lineTo(-7, -6);
  ctx.closePath();
  ctx.fillStyle = '#bf6a4b';
  ctx.fill();
  ctx.fillStyle = '#3b4a38';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -40);
  ctx.restore();

  // Architectural title block (bottom-right) with official GardenLayer light-mode logo
  const drawTitleBlock = (logoImg?: HTMLImageElement) => {
    ctx.fillStyle = 'rgba(246, 239, 224, 0.96)';
    ctx.fillRect(656, 566, 324, 110);
    ctx.strokeStyle = '#3b4a38';
    ctx.lineWidth = 2;
    ctx.strokeRect(656, 566, 324, 110);

    if (logoImg && logoImg.naturalWidth > 0) {
      const targetW = 276;
      const targetH = (logoImg.naturalHeight / logoImg.naturalWidth) * targetW;
      ctx.drawImage(logoImg, 680, 578, targetW, Math.min(targetH, 58));
    } else {
      ctx.fillStyle = '#2d3b2b';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText('GARDENLAYER', 682, 616);
    }
    ctx.fillStyle = '#5f6f58';
    ctx.font = '15px sans-serif';
    ctx.fillText('PERMACULTURE SITE PLAN, 1:200', 680, 658);
  };

  drawTitleBlock();
  const tex = toTexture(canvas);

  const img = new Image();
  img.onload = () => {
    drawTitleBlock(img);
    tex.needsUpdate = true;
  };
  img.src = gardenLogoLightUrl;

  return tex;
}

/** D&D battlemat texture for the dining table (DungeonTracker) */
export function createBattlematTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 512);

  // Warm parchment battlemat
  ctx.fillStyle = '#e7d7b7';
  ctx.fillRect(0, 0, 768, 512);

  // 1-inch square grid
  ctx.strokeStyle = 'rgba(110, 88, 60, 0.25)';
  ctx.lineWidth = 1.5;
  const step = 32;
  for (let x = 0; x <= 768; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  // Hand-drawn dungeon stone rooms
  ctx.fillStyle = 'rgba(125, 108, 86, 0.28)';
  ctx.fillRect(96, 96, 224, 192);
  ctx.fillRect(320, 160, 128, 64);
  ctx.fillRect(448, 96, 224, 288);

  // Dark ink dungeon walls
  ctx.strokeStyle = '#3a2d22';
  ctx.lineWidth = 6;
  ctx.strokeRect(96, 96, 224, 192);
  ctx.strokeRect(448, 96, 224, 288);
  ctx.beginPath();
  ctx.moveTo(320, 160);
  ctx.lineTo(448, 160);
  ctx.moveTo(320, 224);
  ctx.lineTo(448, 224);
  ctx.stroke();

  // Clear corridor doorways
  ctx.strokeStyle = '#e0cfa9';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(320, 166);
  ctx.lineTo(320, 218);
  ctx.moveTo(448, 166);
  ctx.lineTo(448, 218);
  ctx.stroke();

  // Arcane summoning circle in boss room
  ctx.strokeStyle = '#a34832';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(560, 240, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(560, 240, 44, 0, Math.PI * 2);
  ctx.stroke();

  // Underground stream in lower-left
  ctx.fillStyle = 'rgba(82, 136, 160, 0.45)';
  ctx.beginPath();
  ctx.moveTo(40, 392);
  ctx.bezierCurveTo(110, 345, 190, 420, 268, 378);
  ctx.lineTo(268, 430);
  ctx.bezierCurveTo(190, 470, 110, 395, 40, 444);
  ctx.closePath();
  ctx.fill();

  // Official DungeonTracker horizontal light-mode logo in a wide lower-right parchment cartouche,
  // sized to read from the default Studio camera (T-017).
  const drawMatLogo = (logoImg?: HTMLImageElement) => {
    const box = { x: 292, y: 408, w: 456, h: 88 };
    ctx.fillStyle = 'rgba(250, 243, 226, 0.97)';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle = '#6f4e37';
    ctx.lineWidth = 3;
    ctx.strokeRect(box.x, box.y, box.w, box.h);
    if (logoImg && logoImg.naturalWidth > 0) {
      const targetW = 424;
      const targetH = (logoImg.naturalHeight / logoImg.naturalWidth) * targetW;
      ctx.drawImage(logoImg, box.x + (box.w - targetW) / 2, box.y + box.h / 2 - targetH / 2, targetW, targetH);
    }
  };

  drawMatLogo();
  const tex = toTexture(canvas);
  const img = new Image();
  img.onload = () => {
    drawMatLogo(img);
    tex.needsUpdate = true;
  };
  img.src = dtLogoLightUrl;

  return tex;
}

/** Dark walnut + gold d20 crest texture for the front of the DM Screen */
export function createDmCrestTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);

  const drawCrest = (d20Img?: HTMLImageElement) => {
    ctx.fillStyle = '#3b291f';
    ctx.fillRect(0, 0, 512, 320);

    // Ornate double gold inlay border
    ctx.strokeStyle = '#d4a557';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 480, 288);
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 456, 264);

    if (d20Img && d20Img.naturalWidth > 0) {
      const size = 190;
      ctx.drawImage(d20Img, 256 - size / 2, 160 - size / 2, size, size);
    }
  };

  drawCrest();
  const tex = toTexture(canvas);
  const img = new Image();
  img.onload = () => {
    drawCrest(img);
    tex.needsUpdate = true;
  };
  img.src = dtD20DarkUrl;

  return tex;
}

/** Menno's personal desk monitor: Second Brain / Agentic Knowledge Base graph UI */
export function createSecondBrainMonitorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 576);

  ctx.fillStyle = '#171c22';
  ctx.fillRect(0, 0, 1024, 576);

  // Header bar
  ctx.fillStyle = '#202730';
  ctx.fillRect(0, 0, 1024, 60);
  ctx.fillStyle = '#d4825f';
  ctx.beginPath();
  ctx.arc(38, 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ede4';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('Second Brain: Agentic Knowledge Base', 62, 37);

  // Left sidebar notes list
  ctx.fillStyle = '#1c222b';
  ctx.fillRect(22, 80, 260, 470);
  const notes = [
    'Org Memory Graph',
    'Agent Retrieval Rules',
    'GardenLayer Guilds',
    'Dungeon Tracker 5e',
    'EV Shortlist Spec',
    'AppInfra Runbook',
  ];
  notes.forEach((n, i) => {
    const y = 114 + i * 52;
    if (i === 0) {
      ctx.fillStyle = 'rgba(212, 130, 95, 0.2)';
      ctx.fillRect(34, y - 22, 236, 36);
    }
    ctx.fillStyle = i === 0 ? '#f5d2b8' : '#a7b4c2';
    ctx.font = i === 0 ? 'bold 16px sans-serif' : '15px sans-serif';
    ctx.fillText(`• ${n}`, 46, y);
  });

  // Knowledge graph nodes & links on right
  const nodes: Array<[number, number, string, string, number]> = [
    [640, 290, 'Org Brain', '#d4825f', 30],
    [450, 190, 'Docs & SOPs', '#78b878', 22],
    [820, 185, 'AI Agents', '#6bb2e2', 24],
    [470, 420, 'Projects', '#e5b85c', 22],
    [810, 415, 'Decisions', '#b58de0', 22],
    [640, 135, 'Sources', '#7ce2b3', 18],
    [650, 465, 'Playbooks', '#e88b76', 18],
  ];

  // Edges
  ctx.strokeStyle = 'rgba(180, 198, 215, 0.34)';
  ctx.lineWidth = 3;
  for (let i = 1; i < nodes.length; i++) {
    ctx.beginPath();
    ctx.moveTo(nodes[0][0], nodes[0][1]);
    ctx.lineTo(nodes[i][0], nodes[i][1]);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(nodes[1][0], nodes[1][1]);
  ctx.lineTo(nodes[5][0], nodes[5][1]);
  ctx.lineTo(nodes[2][0], nodes[2][1]);
  ctx.stroke();

  // Nodes
  for (const [x, y, label, col, r] of nodes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eef2f5';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + r + 22);
  }
  ctx.textAlign = 'left';

  return toTexture(canvas);
}

/** EV Shortlist prototyping whiteboard with hand-sketched architecture & sticky notes */
export function createEVWhiteboardTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 680);

  // Clean dry-erase whiteboard surface
  ctx.fillStyle = '#f8f7f2';
  ctx.fillRect(0, 0, 1024, 680);

  // Subtle faint dot grid
  ctx.fillStyle = 'rgba(120, 130, 140, 0.16)';
  for (let x = 32; x < 1024; x += 32) {
    for (let y = 32; y < 680; y += 32) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Hand-written marker header
  ctx.fillStyle = '#1f2933';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('EV Shortlist: Prototyping', 44, 78);
  ctx.strokeStyle = '#3b9b72';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(44, 92);
  ctx.lineTo(540, 88);
  ctx.stroke();

  // Sticky notes along top-right
  const stickies: Array<[number, number, string, string, string]> = [
    [640, 34, '#fde28a', 'PHASE 0', '40 Seed Models'],
    [820, 42, '#a7e8c4', 'DATA', '7 Open Sources'],
    [810, 210, '#fbc4ab', 'MARKETS', 'NL/DE/FR/BE/UK'],
    [820, 380, '#bde0fe', 'RULE #1', 'Every # traced!'],
  ];
  for (const [sx, sy, bg, title, body] of stickies) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(sx + 6, sy + 6, 160, 135);
    ctx.fillStyle = bg;
    ctx.fillRect(sx, sy, 160, 135);
    ctx.fillStyle = '#26211c';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(title, sx + 14, sy + 42);
    ctx.font = '16px sans-serif';
    ctx.fillText(body, sx + 14, sy + 78);
  }

  // Sketched hierarchy flow: Make -> Model -> Gen -> Variant
  const boxes = ['Make', 'Model', 'Generation', 'Variant'];
  ctx.strokeStyle = '#2d4a66';
  ctx.lineWidth = 4;
  boxes.forEach((b, i) => {
    const bx = 48 + i * 182;
    const by = 148;
    ctx.strokeRect(bx, by, 142, 62);
    ctx.fillStyle = '#1f2933';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(b, bx + 18, by + 39);
    if (i < boxes.length - 1) {
      ctx.beginPath();
      ctx.moveTo(bx + 146, by + 31);
      ctx.lineTo(bx + 176, by + 31);
      ctx.stroke();
    }
  });

  // Hand-sketched UI wireframe box (Explore Table)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(48, 258, 710, 370);
  ctx.fillStyle = '#2d6a4f';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Explore Table Wireframe (Real Range + km / 10 min)', 72, 300);

  // Sketched comparison rows
  const rows = [
    ['IONIQ 5 (77 kWh)', '415 km', '210 km/10m', 0.85],
    ['Model 3 Highland', '460 km', '185 km/10m', 0.94],
    ['Kia Niro EV', '365 km', '115 km/10m', 0.72],
    ['Megane E-Tech', '355 km', '135 km/10m', 0.7],
  ] as const;

  rows.forEach(([name, range, chg, pct], idx) => {
    const ry = 352 + idx * 66;
    ctx.fillStyle = '#26323d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(name, 74, ry);

    ctx.fillStyle = '#dbe5e0';
    ctx.fillRect(320, ry - 18, 170, 20);
    ctx.fillStyle = '#3b9b72';
    ctx.fillRect(320, ry - 18, 170 * pct, 20);

    ctx.fillStyle = '#1f2933';
    ctx.font = '18px sans-serif';
    ctx.fillText(range, 505, ry - 2);
    ctx.fillStyle = '#2b6cb0';
    ctx.fillText(chg, 605, ry - 2);
  });

  return toTexture(canvas);
}

/** Deterministic pseudo-random helper for painterly procedural textures */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Hand-troweled Studio Ghibli warm butter-cream plaster wall texture */
export function createPlasterWallTexture(): THREE.CanvasTexture {
  return cachedTexture('plasterWall', () => {
    const [canvas, ctx] = makeCanvas(512, 512);
    const rand = seeded(101);

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#f8f1e2');
    grad.addColorStop(0.55, '#f2e7d3');
    grad.addColorStop(1, '#e7d9be');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft gouache / limewash trowel clouds
    for (let i = 0; i < 180; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rx = 24 + rand() * 68;
      const ry = 14 + rand() * 44;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 250, 238, 0.14)' : 'rgba(186, 160, 126, 0.08)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine mineral grain speckles
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(140, 114, 86, 0.07)' : 'rgba(255, 252, 245, 0.12)';
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }

    const tex = toTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Hand-planed warm honey oak timber texture for beams & furniture */
export function createOakBeamTexture(): THREE.CanvasTexture {
  return cachedTexture('oakBeam', () => {
    const [canvas, ctx] = makeCanvas(512, 256);
    const rand = seeded(303);

    ctx.fillStyle = '#a87c50';
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 80; i++) {
      const y = rand() * 256;
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(84, 52, 26, 0.22)' : 'rgba(232, 192, 140, 0.18)';
      ctx.lineWidth = 1 + rand() * 3.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(160, y + (rand() - 0.5) * 14, 340, y + (rand() - 0.5) * 14, 512, y);
      ctx.stroke();
    }

    for (let k = 0; k < 4; k++) {
      const kx = 60 + rand() * 390;
      const ky = 30 + rand() * 196;
      ctx.strokeStyle = 'rgba(72, 42, 20, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 14 + rand() * 10, 5 + rand() * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const tex = toTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Soft feathered golden sunbeam texture for window light shafts (zero hard edges). */
export function createSunbeamTexture(): THREE.CanvasTexture {
  return cachedTexture('sunbeam', () => {
    const [canvas, ctx] = makeCanvas(128, 256);
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255, 244, 206, 0.0)');
    grad.addColorStop(0.14, 'rgba(255, 244, 206, 0.36)');
    grad.addColorStop(0.55, 'rgba(255, 236, 184, 0.16)');
    grad.addColorStop(1, 'rgba(255, 232, 172, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    // Feather left & right edges smoothly using destination-in horizontal gradient
    ctx.globalCompositeOperation = 'destination-in';
    const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
    hGrad.addColorStop(0, 'rgba(0,0,0,0)');
    hGrad.addColorStop(0.22, 'rgba(0,0,0,0.85)');
    hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
    hGrad.addColorStop(0.78, 'rgba(0,0,0,0.85)');
    hGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 128, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

/**
 * Hand-illustrated Paper Mario botanical cutout (ferns, wildflowers & grass blades)
 * with a crisp cream cardstock border — rendered upright in 3D meadow space!
 */
export function createStorybookFloraTexture(): THREE.CanvasTexture {
  return cachedTexture('storybookFlora', () => {
    const W = 256;
    const H = 256;
    const art = document.createElement('canvas');
    art.width = W;
    art.height = H;
    const ctx = art.getContext('2d')!;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const ink = '#3c4a2e';
    const blades: [number, number, number, string][] = [
      [128, 244, -0.55, '#5b9442'],
      [128, 244, -0.32, '#73ad4c'],
      [128, 244, -0.1, '#8bc45a'],
      [128, 244, 0.14, '#6aa348'],
      [128, 244, 0.36, '#82bc54'],
      [128, 244, 0.58, '#53893d'],
    ];

    // Layered grass blades & fern fronds
    for (const [bx, by, tilt, col] of blades) {
      const len = 115 + Math.abs(tilt) * 45;
      const tipX = bx + Math.sin(tilt) * len;
      const tipY = by - Math.cos(tilt) * len;
      const ctrlX = bx + Math.sin(tilt * 0.5) * len * 0.55;
      const ctrlY = by - len * 0.6;

      ctx.fillStyle = col;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by);
      ctx.quadraticCurveTo(ctrlX - 10, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + 10, ctrlY, bx + 12, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Three charming storybook wildflowers (chamomile white, buttercup gold, poppy coral)
    const flowers: [number, number, string, string][] = [
      [82, 118, '#fff8e2', '#f0b844'],
      [148, 92, '#f7d859', '#c97832'],
      [182, 134, '#f0846c', '#ffe388'],
    ];
    for (const [fx, fy, petal, center] of flowers) {
      ctx.strokeStyle = '#4e7d39';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 240);
      ctx.quadraticCurveTo((128 + fx) * 0.5, (240 + fy) * 0.5 - 12, fx, fy);
      ctx.stroke();

      ctx.fillStyle = petal;
      ctx.strokeStyle = '#4a3525';
      ctx.lineWidth = 3;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = center;
      ctx.beginPath();
      ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Add crisp Paper Mario cream sticker border
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const octx = out.getContext('2d')!;
    const sil = document.createElement('canvas');
    sil.width = W;
    sil.height = H;
    const sctx = sil.getContext('2d')!;
    sctx.drawImage(art, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#faf4e6';
    sctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      octx.drawImage(sil, Math.cos(a) * 6, Math.sin(a) * 6);
    }
    octx.drawImage(sil, 0, 0);
    octx.drawImage(art, 0, 0);

    const tex = new THREE.CanvasTexture(out);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
}


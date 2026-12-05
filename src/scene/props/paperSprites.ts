import * as THREE from 'three';

export interface PaperCharacterLook {
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  seated?: boolean;
  hasGlasses?: boolean;
  /** 'round' = Menno's tortoise rims + gold bridge; 'rect' = black rectangular frames. */
  glassesStyle?: 'round' | 'rect';
  hasBeard?: boolean;
  /** Standalone solid mustache in hair colour (independent of beardStyle). */
  hasMustache?: boolean;
  beardColor?: string;
  /**
   * 'stubble' = soft jaw tint + stippled stubble (default);
   * 'shadow' = one flat low-opacity jaw + upper-lip shadow, no drawn mustache (Menno);
   * 'full' = one solid hair-colour beard + mustache (Dungeon Master).
   */
  beardStyle?: 'stubble' | 'shadow' | 'full';
  hairStyle?: 'short' | 'side-sweep' | 'japanese-bun' | 'curly' | 'long' | 'ponytail' | 'bob' | 'buzz' | 'swept-fringe';
  figure?: 'masc' | 'fem';
  hat?: 'cap' | 'beanie';
  hatColor?: string;
  earrings?: boolean;
  flannel?: boolean;
  patagonia?: boolean;
  buttonUp?: boolean;
  /** Draw the back of the standee: back of the head, no face (seated players seen from behind). */
  back?: boolean;
}

const spriteCache = new Map<string, THREE.CanvasTexture>();

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shade(hex: string, amt: number): string {
  const [r, g, b] = hexToRgb(hex);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amt)));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

const INK = '#432e22';
const PAPER_BORDER = '#fbf5e8';
const PAPER_EDGE = '#a8947c';

/**
 * Draws a charming Paper Mario × Studio Ghibli 2D storybook character onto a
 * high-res transparent canvas with a crisp die-cut cream cardstock sticker border.
 * Stubble is painted directly onto the jaw (never floating), and every hairstyle
 * (including curly hair and Menno's man bun + gold-bridge glasses) is hand-illustrated.
 */
export function getPaperCharacterTexture(look: PaperCharacterLook): THREE.CanvasTexture {
  const key = JSON.stringify(look);
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = look.seated ? 530 : 768;

  // 1. Draw the character art onto an offscreen canvas
  const art = document.createElement('canvas');
  art.width = W;
  art.height = H;
  const ctx = art.getContext('2d')!;
  drawCharacterArt(ctx, W, H, look);

  // 2. Build a crisp Paper Mario die-cut cardstock sticker border around the silhouette
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const octx = out.getContext('2d')!;

  // Silhouette mask in cream paper color
  const silPaper = document.createElement('canvas');
  silPaper.width = W;
  silPaper.height = H;
  const sp = silPaper.getContext('2d')!;
  sp.drawImage(art, 0, 0);
  sp.globalCompositeOperation = 'source-in';
  sp.fillStyle = PAPER_BORDER;
  sp.fillRect(0, 0, W, H);

  // Silhouette mask in subtle sepia outer paper edge
  const silEdge = document.createElement('canvas');
  silEdge.width = W;
  silEdge.height = H;
  const se = silEdge.getContext('2d')!;
  se.drawImage(art, 0, 0);
  se.globalCompositeOperation = 'source-in';
  se.fillStyle = PAPER_EDGE;
  se.fillRect(0, 0, W, H);

  // Outer thin sepia paper rim (radius 13px)
  const rimR = 13;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    octx.drawImage(silEdge, Math.cos(a) * rimR, Math.sin(a) * rimR);
  }
  // Thick cream cardstock border (radius 10px)
  const padR = 10;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    octx.drawImage(silPaper, Math.cos(a) * padR, Math.sin(a) * padR);
  }
  // Inner fill so no tiny pinholes appear between border & art
  octx.drawImage(silPaper, 0, 0);

  // Crisp character illustration on top
  octx.drawImage(art, 0, 0);

  // Subtle warm paper grain sheen across the whole standee
  octx.save();
  octx.globalCompositeOperation = 'source-atop';
  const sheen = octx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0, 'rgba(255, 250, 236, 0.10)');
  sheen.addColorStop(0.5, 'rgba(255, 245, 225, 0.0)');
  sheen.addColorStop(1, 'rgba(110, 82, 58, 0.08)');
  octx.fillStyle = sheen;
  octx.fillRect(0, 0, W, H);
  octx.restore();

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  spriteCache.set(key, tex);
  return tex;
}

function drawCharacterArt(
  ctx: CanvasRenderingContext2D,
  W: number,
  _H: number,
  look: PaperCharacterLook,
) {
  const cx = W / 2;
  const isFem = look.figure === 'fem';
  const seated = Boolean(look.seated);
  const hairStyle = look.hairStyle ?? 'short';
  const skin = look.skinColor;
  const skinShadow = shade(skin, -24);
  const skinLight = shade(skin, 18);
  const shirt = look.shirtColor;
  const shirtDark = shade(shirt, -30);
  const shirtLight = shade(shirt, 22);
  const pants = look.pantsColor;
  const pantsDark = shade(pants, -24);
  const hair = look.hairColor;
  const hairDark = shade(hair, -28);
  const hairLight = shade(hair, 28);
  const beardCol = look.beardColor ?? hair;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Anchor coordinates (feet near y = 735 when standing; tucked seated lap near y = 504 on 530px seated canvas)
  const headY = seated ? 178 : 210;
  const headRx = isFem ? 76 : 80;
  const headRy = isFem ? 84 : 88;
  const torsoTop = headY + headRy + (seated ? 10 : 12);
  const torsoW = isFem ? 136 : 154;
  const torsoH = seated ? 174 : 225;

  // --- 1. BACK HAIR LAYER (behind neck & shoulders) ---
  drawBackHair(ctx, cx, headY, headRx, headRy, hairStyle, hair, hairDark, hairLight);

  // --- 2. LEGS & BOOTS ---
  if (seated) {
    // Compact seated lap / thighs resting flush on the wooden chair seat (no dangling legs clipping through seat!)
    const hipY = torsoTop + torsoH - 24;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;

    // Seated hip base connecting both thighs cleanly
    ctx.fillStyle = pantsDark;
    ctx.beginPath();
    ctx.roundRect(cx - 64, hipY + 8, 128, 66, 26);
    ctx.fill();
    ctx.stroke();

    // Left & right foreshortened seated knees resting on the chair cushion
    for (const dir of [-1, 1]) {
      const lx = cx + dir * 36;
      const legGrad = ctx.createLinearGradient(lx - 26, hipY, lx + 26, hipY + 76);
      legGrad.addColorStop(0, shade(pants, 14));
      legGrad.addColorStop(0.55, pants);
      legGrad.addColorStop(1, pantsDark);
      ctx.fillStyle = legGrad;
      ctx.beginPath();
      ctx.roundRect(lx - 28, hipY + 2, 56, 74, 24);
      ctx.fill();
      ctx.stroke();

      // Subtle highlight arc on top of knee
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lx, hipY + 28, 15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
    }
  } else {
    // Standing full-body legs & boots
    const hipY = torsoTop + torsoH - 24;
    const legH = 195;
    for (const dir of [-1, 1]) {
      const lx = cx + dir * 34;
      const legGrad = ctx.createLinearGradient(lx - 26, hipY, lx + 26, hipY + legH);
      legGrad.addColorStop(0, pants);
      legGrad.addColorStop(1, pantsDark);
      ctx.fillStyle = legGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(lx - 25, hipY, 50, legH, 22);
      ctx.fill();
      ctx.stroke();

      // Leather boot with cuff & warm highlight
      const bootY = hipY + legH - 14;
      ctx.fillStyle = '#5a3d2b';
      ctx.beginPath();
      ctx.roundRect(lx - 27, bootY, 54, 40, [10, 10, 18, 18]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#73503a';
      ctx.beginPath();
      ctx.ellipse(lx + dir * 6, bootY + 26, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // --- 3. ARMS (behind torso edge slightly, relaxed or friendly pose) ---
  const sleeveH = seated ? 114 : 138;
  for (const dir of [-1, 1]) {
    ctx.save();
    const sx = cx + dir * (torsoW * 0.48);
    const sy = torsoTop + 24;
    ctx.translate(sx, sy);
    ctx.rotate(dir * (seated ? -0.1 : -0.14));

    // Sleeve
    const sleeveGrad = ctx.createLinearGradient(-22, 0, 22, sleeveH);
    sleeveGrad.addColorStop(0, shirtLight);
    sleeveGrad.addColorStop(0.5, shirt);
    sleeveGrad.addColorStop(1, shirtDark);
    ctx.fillStyle = sleeveGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-23, -6, 46, sleeveH, 22);
    ctx.fill();
    ctx.stroke();

    // Plaid or Patagonia blue stripe accent on sleeve
    if (look.flannel) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-20, -3, 40, sleeveH - 6, 20);
      ctx.clip();
      drawPlaidLines(ctx, -24, -6, 48, sleeveH + 2, shirt);
      ctx.restore();
    } else if (look.patagonia) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-20, -3, 40, sleeveH - 6, 20);
      ctx.clip();
      drawPatagoniaStripes(ctx, -24, 18, 48);
      ctx.restore();
    }

    // Hand
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, sleeveH, 19, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- 4. TORSO / SHIRT / JUMPER ---
  ctx.save();
  const bodyGrad = ctx.createLinearGradient(cx - torsoW / 2, torsoTop, cx + torsoW / 2, torsoTop + torsoH);
  bodyGrad.addColorStop(0, shirtLight);
  bodyGrad.addColorStop(0.45, shirt);
  bodyGrad.addColorStop(1, shirtDark);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  ctx.beginPath();
  ctx.moveTo(cx - torsoW * 0.44, torsoTop + 14);
  ctx.quadraticCurveTo(cx, torsoTop - 10, cx + torsoW * 0.44, torsoTop + 14);
  ctx.quadraticCurveTo(cx + torsoW * 0.54, torsoTop + torsoH * 0.55, cx + torsoW * 0.46, torsoTop + torsoH - 8);
  ctx.quadraticCurveTo(cx, torsoTop + torsoH + 10, cx - torsoW * 0.46, torsoTop + torsoH - 8);
  ctx.quadraticCurveTo(cx - torsoW * 0.54, torsoTop + torsoH * 0.55, cx - torsoW * 0.44, torsoTop + 14);
  ctx.closePath();
  ctx.fill();

  // Clip interior shirt details (Patagonia stripes / plaid / knit ribs / collar / buttons)
  ctx.save();
  ctx.clip();
  if (look.patagonia) {
    // Classic Patagonia sand-color shirt with slate-blue & coastal-sky horizontal bands
    drawPatagoniaStripes(ctx, cx - torsoW, torsoTop + 50, torsoW * 2);
    drawPatagoniaStripes(ctx, cx - torsoW, torsoTop + 146, torsoW * 2);
  } else if (look.flannel) {
    drawPlaidLines(ctx, cx - torsoW, torsoTop - 10, torsoW * 2, torsoH + 20, shirt);
  } else {
    // Cozy storybook knit sweater ribbing & soft shading folds
    ctx.strokeStyle = rgba(shirtDark, 0.25);
    ctx.lineWidth = 3;
    for (let x = cx - torsoW * 0.42; x <= cx + torsoW * 0.42; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, torsoTop + torsoH - 30);
      ctx.lineTo(x, torsoTop + torsoH + 10);
      ctx.stroke();
    }
    // Soft knit hem band
    ctx.fillStyle = rgba(shirtDark, 0.22);
    ctx.fillRect(cx - torsoW, torsoTop + torsoH - 28, torsoW * 2, 36);
  }

  // Subtle sunlit highlight on left shoulder
  const shoulderHi = ctx.createRadialGradient(cx - 34, torsoTop + 34, 8, cx - 34, torsoTop + 34, 90);
  shoulderHi.addColorStop(0, 'rgba(255, 248, 224, 0.24)');
  shoulderHi.addColorStop(1, 'rgba(255, 248, 224, 0)');
  ctx.fillStyle = shoulderHi;
  ctx.fillRect(cx - torsoW, torsoTop - 10, torsoW * 2, torsoH + 20);
  ctx.restore();

  // Re-stroke crisp outer shirt contour
  ctx.stroke();

  // Patagonia little slate-blue accented chest pocket
  if (look.patagonia) {
    ctx.fillStyle = '#4e7699';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(cx + 18, torsoTop + 66, 30, 32, [4, 4, 8, 8]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8cb4cf';
    ctx.fillRect(cx + 20, torsoTop + 68, 26, 7);
  }

  // Collar / button placket for flannel or button-up
  if (look.flannel || look.buttonUp) {
    // Dark undershirt peek at V-neck
    ctx.fillStyle = '#2b3240';
    ctx.beginPath();
    ctx.moveTo(cx - 24, torsoTop + 4);
    ctx.lineTo(cx, torsoTop + 46);
    ctx.lineTo(cx + 24, torsoTop + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Folded collar flaps
    ctx.fillStyle = shirtLight;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 24, torsoTop + 2);
      ctx.lineTo(cx + dir * 48, torsoTop + 18);
      ctx.lineTo(cx + dir * 22, torsoTop + 46);
      ctx.lineTo(cx + dir * 6, torsoTop + 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Center placket & wooden buttons
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, torsoTop + 44);
    ctx.lineTo(cx, torsoTop + torsoH - 12);
    ctx.stroke();
    ctx.fillStyle = '#f2e6cf';
    for (let by = torsoTop + 72; by < torsoTop + torsoH - 28; by += 42) {
      ctx.beginPath();
      ctx.arc(cx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else {
    // Cozy ribbed crewneck collar
    ctx.fillStyle = shirtDark;
    ctx.beginPath();
    ctx.ellipse(cx, torsoTop + 10, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  ctx.restore();

  // --- 5. NECK ---
  ctx.fillStyle = skinShadow;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(cx - 20, headY + headRy - 18, 40, 42, 16);
  ctx.fill();
  ctx.stroke();

  // --- 6. EARS & EARRINGS ---
  for (const dir of [-1, 1]) {
    const ex = cx + dir * (headRx - 2);
    const ey = headY + 6;
    ctx.fillStyle = skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 16, 22, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (look.earrings) {
      ctx.strokeStyle = '#e5b84b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(ex + dir * 2, ey + 24, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // --- 7. HEAD & EXPRESSIVE FACE ---
  const headGrad = ctx.createRadialGradient(cx - 24, headY - 26, 16, cx, headY, headRy * 1.15);
  headGrad.addColorStop(0, skinLight);
  headGrad.addColorStop(0.65, skin);
  headGrad.addColorStop(1, skinShadow);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();

  if (look.back) {
    drawBackOfHead(ctx, cx, headY, headRx, headRy, hairStyle, hair, hairDark, hairLight);
    return;
  }

  // Clip face details cleanly inside the head contour!
  ctx.save();
  ctx.clip();

  // Rosy Studio Ghibli cheek blush
  for (const dir of [-1, 1]) {
    const bx = cx + dir * 44;
    const by = headY + 18;
    const blush = ctx.createRadialGradient(bx, by, 2, bx, by, 22);
    blush.addColorStop(0, 'rgba(232, 128, 108, 0.34)');
    blush.addColorStop(1, 'rgba(232, 128, 108, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(bx, by, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  const beardStyle = look.hasBeard ? look.beardStyle ?? 'stubble' : null;

  // Flat jaw shadow: one soft shape along jaw and chin, a slightly darker skin tone, no speckles.
  if (beardStyle === 'shadow') {
    ctx.fillStyle = rgba(shade(skin, -40), 0.26);
    ctx.beginPath();
    ctx.moveTo(cx - headRx - 4, headY + 6);
    ctx.quadraticCurveTo(cx - headRx + 26, headY + 36, cx - 30, headY + 34);
    ctx.quadraticCurveTo(cx, headY + 30, cx + 30, headY + 34);
    ctx.quadraticCurveTo(cx + headRx - 26, headY + 36, cx + headRx + 4, headY + 6);
    ctx.lineTo(cx + headRx + 4, headY + headRy + 4);
    ctx.lineTo(cx - headRx - 4, headY + headRy + 4);
    ctx.closePath();
    ctx.fill();

    // Soft upper-lip mustache shadow above the mouth (no drawn mustache)
    ctx.fillStyle = rgba(shade(skin, -45), 0.24);
    ctx.beginPath();
    ctx.ellipse(cx, headY + 30, 23, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // PAINTED STUBBLE DIRECTLY ON THE JAW & CHIN (zero floating beard!)
  if (beardStyle === 'stubble') {
    // Soft shaded stubble tint along the lower jaw
    const jawGrad = ctx.createLinearGradient(cx, headY + 16, cx, headY + headRy + 4);
    jawGrad.addColorStop(0, rgba(beardCol, 0.0));
    jawGrad.addColorStop(0.35, rgba(beardCol, 0.24));
    jawGrad.addColorStop(1, rgba(beardCol, 0.42));
    ctx.fillStyle = jawGrad;
    ctx.beginPath();
    ctx.ellipse(cx, headY + 46, headRx * 0.96, 62, 0, 0, Math.PI);
    ctx.fill();

    // Subtle upper-lip mustache stubble shadow
    ctx.fillStyle = rgba(beardCol, 0.32);
    ctx.beginPath();
    ctx.ellipse(cx, headY + 34, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Delicate fine stippled stubble hairs directly on the skin
    ctx.fillStyle = rgba(shade(beardCol, -25), 0.48);
    let s = 42;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 160; i++) {
      const ang = rnd() * Math.PI; // bottom half of jaw
      const rad = 0.52 + rnd() * 0.46;
      const sx = cx + Math.cos(ang) * headRx * rad;
      const sy = headY + 26 + Math.sin(ang) * (headRy - 22) * rad;
      if (Math.hypot(sx - cx, sy - (headY + 44)) < 16) continue; // keep smile clear
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3 + rnd() * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Crisp head outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Eyes (warm, expressive Paper Mario × Ghibli eyes with catchlights)
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 28;
    const ey = headY - 4;
    ctx.fillStyle = '#2d1f18';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 8.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bright storybook catchlight
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(ex - 2.5, ey - 3.5, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Gentle expressive eyebrow
    ctx.strokeStyle = hairDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex - 13, ey - 20);
    ctx.quadraticCurveTo(ex, ey - 25, ex + 13, ey - 19);
    ctx.stroke();
  }

  // Soft storybook nose
  ctx.strokeStyle = shade(skin, -42);
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx + 2, headY + 4);
  ctx.quadraticCurveTo(cx + 9, headY + 18, cx, headY + 21);
  ctx.stroke();

  // Full beard: one solid hair-colour shape over jaw and chin (no speckles), drawn over the jaw outline.
  if (beardStyle === 'full') {
    const g = ctx.createLinearGradient(cx, headY + 10, cx, headY + headRy + 18);
    g.addColorStop(0, shade(hair, 22));
    g.addColorStop(1, hair);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    // Sideburns down the outside of the jaw to a rounded chin
    ctx.moveTo(cx - headRx + 1, headY - 10);
    ctx.quadraticCurveTo(cx - headRx - 4, headY + 60, cx - 30, headY + headRy + 8);
    ctx.quadraticCurveTo(cx, headY + headRy + 18, cx + 30, headY + headRy + 8);
    ctx.quadraticCurveTo(cx + headRx + 4, headY + 60, cx + headRx - 1, headY - 10);
    // Inner edge tucks under the cheeks and wraps the mouth
    ctx.quadraticCurveTo(cx + headRx - 14, headY + 22, cx + 44, headY + 24);
    ctx.quadraticCurveTo(cx, headY + 20, cx - 44, headY + 24);
    ctx.quadraticCurveTo(cx - headRx + 14, headY + 22, cx - headRx + 1, headY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Two soft flow lines so it reads as hair, not a mask
    ctx.strokeStyle = rgba(shade(hair, 70), 0.45);
    ctx.lineWidth = 3;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 50, headY + 40);
      ctx.quadraticCurveTo(cx + dir * 46, headY + 70, cx + dir * 20, headY + headRy + 2);
      ctx.stroke();
    }
  }

  // Warm friendly smile (a lip-coloured mouth when it sits on a full beard)
  if (beardStyle === 'full') {
    ctx.fillStyle = '#9c4a40';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY + 37);
    ctx.quadraticCurveTo(cx, headY + 41, cx + 18, headY + 36);
    ctx.quadraticCurveTo(cx, headY + 54, cx - 17, headY + 37);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx - 19, headY + 38);
    ctx.quadraticCurveTo(cx, headY + 51, cx + 21, headY + 37);
    ctx.stroke();
  }

  // Clean mustache shape in the hair colour (full beards or explicit hasMustache)
  if (beardStyle === 'full' || look.hasMustache) {
    const stache = beardStyle === 'full' ? shade(hair, 40) : hair;
    ctx.fillStyle = stache;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, headY + 25);
    ctx.quadraticCurveTo(cx - 14, headY + 22, cx - 27, headY + 33);
    ctx.quadraticCurveTo(cx - 14, headY + 32, cx, headY + 30);
    ctx.quadraticCurveTo(cx + 14, headY + 32, cx + 27, headY + 33);
    ctx.quadraticCurveTo(cx + 14, headY + 22, cx, headY + 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rectangular black frames (anyone who isn't Menno)
  if (look.hasGlasses && look.glassesStyle === 'rect') {
    for (const dir of [-1, 1]) {
      const gx = cx + dir * 29;
      const gy = headY - 2;
      ctx.fillStyle = 'rgba(235, 246, 255, 0.2)';
      ctx.beginPath();
      ctx.roundRect(gx - 22, gy - 13, 44, 26, 5);
      ctx.fill();
      ctx.strokeStyle = '#151515';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(gx - 22, gy - 13, 44, 26, 5);
      ctx.stroke();
      // Heavier browline on top
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(gx - 22, gy - 12);
      ctx.lineTo(gx + 22, gy - 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#151515';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 7, headY - 8);
    ctx.lineTo(cx + 7, headY - 8);
    ctx.stroke();
  }

  // Round dark-rim glasses with gold bridge (Menno's signature look!)
  if (look.hasGlasses && look.glassesStyle !== 'rect') {
    for (const dir of [-1, 1]) {
      const gx = cx + dir * 30;
      const gy = headY - 3;
      // Subtle translucent lens tint + gleam
      ctx.fillStyle = 'rgba(235, 246, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(gx, gy, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gx, gy, 16, -2.5, -1.7);
      ctx.stroke();
      // Tortoise-dark thin rim
      ctx.strokeStyle = '#332419';
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.arc(gx, gy, 23, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Gold bridge
    ctx.strokeStyle = '#e0b354';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 7, headY - 5);
    ctx.quadraticCurveTo(cx, headY - 10, cx + 7, headY - 5);
    ctx.stroke();
  }

  // --- 8. FRONT HAIR LAYER ---
  drawFrontHair(ctx, cx, headY, headRx, headRy, hairStyle, hair, hairDark, hairLight);
}

function drawPlaidLines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
) {
  ctx.fillStyle = rgba(shade(base, -55), 0.34);
  for (let px = x; px < x + w; px += 28) ctx.fillRect(px, y, 9, h);
  for (let py = y; py < y + h; py += 28) ctx.fillRect(x, py, w, 9);
  ctx.fillStyle = 'rgba(248, 224, 186, 0.22)';
  for (let px = x + 14; px < x + w; px += 28) ctx.fillRect(px, y, 3, h);
  for (let py = y + 14; py < y + h; py += 28) ctx.fillRect(x, py, w, 3);
}

/** Classic Patagonia-style slate-blue & coastal-sky horizontal stripe band on a sand shirt. */
function drawPatagoniaStripes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.fillStyle = '#385573';
  ctx.fillRect(x, y, w, 6);
  ctx.fillStyle = '#5a84ab';
  ctx.fillRect(x, y + 6, w, 18);
  ctx.fillStyle = '#92bdd8';
  ctx.fillRect(x, y + 24, w, 10);
  ctx.fillStyle = '#385573';
  ctx.fillRect(x, y + 34, w, 5);
}

/**
 * Back of the head for the reverse side of a seated standee: hair covers the skull down to a
 * skin-coloured nape (buzz cuts stay see-through), with the same ink outline as the front.
 */
function drawBackOfHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  headY: number,
  headRx: number,
  headRy: number,
  hairStyle: NonNullable<PaperCharacterLook['hairStyle']>,
  hair: string,
  hairDark: string,
  hairLight: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.clip();
  const grad = ctx.createLinearGradient(cx - headRx, headY - headRy, cx + headRx, headY + headRy);
  grad.addColorStop(0, hairLight);
  grad.addColorStop(0.55, hair);
  grad.addColorStop(1, hairDark);
  ctx.globalAlpha = hairStyle === 'buzz' ? 0.55 : 1;
  ctx.fillStyle = grad;
  // Hairline at the nape: a soft curve across the lower part of the head.
  const nape = headY + headRy * (hairStyle === 'buzz' ? 0.5 : 0.62);
  ctx.beginPath();
  ctx.moveTo(cx - headRx - 4, headY - headRy - 4);
  ctx.lineTo(cx + headRx + 4, headY - headRy - 4);
  ctx.lineTo(cx + headRx + 4, nape - 10);
  ctx.quadraticCurveTo(cx, nape + 22, cx - headRx - 4, nape - 10);
  ctx.closePath();
  ctx.fill();
  // A few strands so it reads as hair, not a helmet.
  ctx.globalAlpha = hairStyle === 'buzz' ? 0.25 : 0.5;
  ctx.strokeStyle = hairDark;
  ctx.lineWidth = 4;
  for (const dx of [-36, -12, 12, 36]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.4, headY - headRy * 0.7);
    ctx.quadraticCurveTo(cx + dx * 1.1, headY, cx + dx * 0.9, nape - 6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBackHair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  headY: number,
  rx: number,
  ry: number,
  style: NonNullable<PaperCharacterLook['hairStyle']>,
  hair: string,
  hairDark: string,
  hairLight: string,
) {
  ctx.fillStyle = hairDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  if (style === 'japanese-bun') {
    // Neat pulled-back man bun visible just behind the crown
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(cx + 22, headY - ry - 4, 30, 24, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair tie accent
    ctx.strokeStyle = '#2d241e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 4, headY - ry + 10);
    ctx.lineTo(cx + 38, headY - ry + 16);
    ctx.stroke();
  } else if (style === 'curly') {
    // Lush, soft, voluminous natural dark-brown curls framing the entire head & shoulders!
    const puffs: [number, number, number][] = [
      [cx - rx - 14, headY - 38, 38],
      [cx + rx + 14, headY - 38, 38],
      [cx - rx - 22, headY + 4, 42],
      [cx + rx + 22, headY + 4, 42],
      [cx - rx - 16, headY + 48, 38],
      [cx + rx + 16, headY + 48, 38],
      [cx - rx + 8, headY + 80, 32],
      [cx + rx - 8, headY + 80, 32],
      [cx - 46, headY - ry - 8, 40],
      [cx + 46, headY - ry - 8, 40],
      [cx, headY - ry - 18, 44],
    ];
    // Back shadow curls
    ctx.fillStyle = hairDark;
    for (const [px, py, r] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Inner warm curl volume + highlights
    ctx.fillStyle = hair;
    for (const [px, py, r] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py - 3, r * 0.84, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft curl swirl lines
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 4;
    for (const [px, py, r] of puffs.slice(0, 8)) {
      ctx.beginPath();
      ctx.arc(px, py, r * 0.5, 0.3, 2.2);
      ctx.stroke();
    }
  } else if (style === 'ponytail') {
    // Flowing swept ponytail behind right side
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(cx + rx - 10, headY - 32);
    ctx.quadraticCurveTo(cx + rx + 62, headY - 10, cx + rx + 36, headY + 94);
    ctx.quadraticCurveTo(cx + rx + 6, headY + 72, cx + rx - 6, headY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Terracotta scrunchie
    ctx.fillStyle = '#cf6c4a';
    ctx.beginPath();
    ctx.ellipse(cx + rx + 4, headY - 22, 12, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (style === 'long' || style === 'bob') {
    const len = style === 'long' ? 115 : 55;
    ctx.fillStyle = hairDark;
    ctx.beginPath();
    ctx.roundRect(cx - rx - 18, headY - 28, (rx + 18) * 2, ry + len, 46);
    ctx.fill();
    ctx.stroke();
  }
}

function drawFrontHair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  headY: number,
  rx: number,
  ry: number,
  style: NonNullable<PaperCharacterLook['hairStyle']>,
  hair: string,
  hairDark: string,
  hairLight: string,
) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  if (style === 'side-sweep') {
    // Shorter textured chestnut-brown hair swept naturally to the right side (matching Menno's photo)
    const g = ctx.createLinearGradient(cx - rx, headY - ry - 18, cx + rx, headY - 8);
    g.addColorStop(0, hairLight);
    g.addColorStop(0.55, hair);
    g.addColorStop(1, hairDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    // Tapered left temple -> fuller top sweep -> casual tousled right-side fringe -> short right temple
    ctx.moveTo(cx - rx - 1, headY - 6);
    ctx.quadraticCurveTo(cx - rx - 5, headY - ry - 12, cx - 18, headY - ry - 18);
    ctx.quadraticCurveTo(cx + 38, headY - ry - 22, cx + rx + 12, headY - 34);
    ctx.quadraticCurveTo(cx + rx + 6, headY - 8, cx + rx - 4, headY - 12);
    // Natural feathered swept fringe line across the forehead
    ctx.quadraticCurveTo(cx + 42, headY - 38, cx + 10, headY - 46);
    ctx.quadraticCurveTo(cx - 26, headY - 52, cx - rx + 10, headY - 26);
    ctx.lineTo(cx - rx - 1, headY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft textured highlight strands sweeping right
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 44, headY - ry + 2);
    ctx.quadraticCurveTo(cx + 4, headY - ry - 10, cx + 52, headY - 48);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 22, headY - ry + 14);
    ctx.quadraticCurveTo(cx + 22, headY - ry + 4, cx + 64, headY - 34);
    ctx.stroke();
  } else if (style === 'japanese-bun') {
    // Swept-back hair with warm crown volume
    const g = ctx.createLinearGradient(cx - rx, headY - ry, cx + rx, headY - 20);
    g.addColorStop(0, hairLight);
    g.addColorStop(0.55, hair);
    g.addColorStop(1, hairDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 2, headY - 14);
    ctx.quadraticCurveTo(cx - rx - 8, headY - ry - 20, cx - 10, headY - ry - 14);
    ctx.quadraticCurveTo(cx + rx + 4, headY - ry - 12, cx + rx + 3, headY - 12);
    ctx.quadraticCurveTo(cx + rx - 14, headY - 46, cx + 18, headY - 52);
    ctx.quadraticCurveTo(cx - 26, headY - 40, cx - rx - 2, headY - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 42, headY - ry + 6);
    ctx.quadraticCurveTo(cx - 4, headY - ry - 4, cx + 32, headY - ry + 14);
    ctx.stroke();
  } else if (style === 'curly') {
    // Soft curly bangs framing the forehead naturally
    const bangs: [number, number, number][] = [
      [cx - 56, headY - ry + 26, 26],
      [cx - 24, headY - ry + 14, 28],
      [cx + 12, headY - ry + 12, 28],
      [cx + 46, headY - ry + 22, 26],
      [cx - 66, headY - 24, 22],
      [cx + 66, headY - 24, 22],
    ];
    ctx.fillStyle = hair;
    for (const [bx, by, r] of bangs) {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 4;
    for (const [bx, by, r] of bangs.slice(0, 4)) {
      ctx.beginPath();
      ctx.arc(bx - 2, by - 2, r * 0.55, -2.5, -0.8);
      ctx.stroke();
    }
  } else if (style === 'buzz') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(cx, headY - 26, rx - 1, ry * 0.72, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, headY - 46, cx - rx + 1, headY - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === 'swept-fringe') {
    // Messy swept-up fringe with an off-centre part (left of centre); tufts flick up off the crown.
    const partX = cx - 24;
    const g = ctx.createLinearGradient(cx - rx, headY - ry - 30, cx + rx, headY - 20);
    g.addColorStop(0, hairLight);
    g.addColorStop(0.5, hair);
    g.addColorStop(1, hairDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 2, headY - 12);
    // Short left side, then the smaller section left of the part sweeps down-left
    ctx.quadraticCurveTo(cx - rx - 8, headY - ry + 6, cx - rx + 8, headY - ry - 4);
    ctx.quadraticCurveTo(cx - 60, headY - ry - 8, cx - 58, headY - ry - 18);
    ctx.quadraticCurveTo(cx - 44, headY - ry - 8, partX, headY - ry - 8);
    // Bigger section right of the part sweeps up and over in soft, messy tufts leaning right
    ctx.quadraticCurveTo(cx - 14, headY - ry - 16, cx - 8, headY - ry - 26);
    ctx.quadraticCurveTo(cx + 2, headY - ry - 12, cx + 10, headY - ry - 12);
    ctx.quadraticCurveTo(cx + 20, headY - ry - 20, cx + 30, headY - ry - 30);
    ctx.quadraticCurveTo(cx + 36, headY - ry - 12, cx + 46, headY - ry - 10);
    ctx.quadraticCurveTo(cx + 58, headY - ry - 14, cx + 66, headY - ry - 22);
    ctx.quadraticCurveTo(cx + 68, headY - ry - 2, cx + rx + 10, headY - ry + 8);
    ctx.quadraticCurveTo(cx + rx + 8, headY - 34, cx + rx + 2, headY - 12);
    // Hairline: high, swept up off the forehead, a couple of loose ends
    ctx.quadraticCurveTo(cx + rx - 10, headY - 40, cx + 50, headY - 50);
    ctx.lineTo(cx + 36, headY - 42);
    ctx.quadraticCurveTo(cx + 10, headY - 58, partX, headY - 62);
    ctx.quadraticCurveTo(cx - 42, headY - 54, cx - 52, headY - 40);
    ctx.lineTo(cx - 60, headY - 46);
    ctx.quadraticCurveTo(cx - rx + 4, headY - 36, cx - rx - 2, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Darker strands: the part line and the upward sweep
    ctx.strokeStyle = hairDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(partX, headY - 60);
    ctx.quadraticCurveTo(partX - 2, headY - ry + 6, partX + 2, headY - ry - 8);
    ctx.stroke();
    for (const [x0, x1, x2] of [
      [cx - 8, cx + 0, cx - 6],
      [cx + 14, cx + 22, cx + 26],
      [cx + 40, cx + 48, cx + 60],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, headY - 54);
      ctx.quadraticCurveTo(x1 - 10, headY - ry + 4, x2, headY - ry - 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(partX - 6, headY - 58);
    ctx.quadraticCurveTo(cx - 50, headY - ry + 8, cx - 54, headY - ry - 8);
    ctx.stroke();
    // A light catch along the swept top
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 2, headY - ry + 2);
    ctx.quadraticCurveTo(cx + 30, headY - ry - 6, cx + 62, headY - ry + 10);
    ctx.stroke();
  } else if (style === 'ponytail' || style === 'bob' || style === 'long') {
    const g = ctx.createLinearGradient(cx - rx, headY - ry, cx + rx, headY - 10);
    g.addColorStop(0, hairLight);
    g.addColorStop(0.5, hair);
    g.addColorStop(1, hairDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 4, headY - 4);
    ctx.quadraticCurveTo(cx - rx - 6, headY - ry - 18, cx, headY - ry - 12);
    ctx.quadraticCurveTo(cx + rx + 6, headY - ry - 18, cx + rx + 4, headY - 4);
    ctx.quadraticCurveTo(cx + 38, headY - 46, cx - 8, headY - 54);
    ctx.quadraticCurveTo(cx - 48, headY - 40, cx - rx - 4, headY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(cx - rx, headY - ry, cx + rx, headY - 10);
    g.addColorStop(0, hairLight);
    g.addColorStop(0.55, hair);
    g.addColorStop(1, hairDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 2, headY - 12);
    ctx.quadraticCurveTo(cx - rx - 6, headY - ry - 22, cx - 6, headY - ry - 16);
    ctx.quadraticCurveTo(cx + rx + 6, headY - ry - 18, cx + rx + 2, headY - 12);
    ctx.lineTo(cx + 46, headY - 42);
    ctx.lineTo(cx + 24, headY - 30);
    ctx.lineTo(cx + 6, headY - 48);
    ctx.lineTo(cx - 18, headY - 30);
    ctx.lineTo(cx - 44, headY - 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * Paper Mario × Studio Ghibli 2D golden farm dog standee with die-cut cream border.
 * Supports day/night cycle: awake & happy by day, curled up peacefully asleep at night!
 */
export function getPaperDogTexture(sleeping: boolean): THREE.CanvasTexture {
  const key = sleeping ? '__dog_sleeping__' : '__dog_awake__';
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = 448;
  const art = document.createElement('canvas');
  art.width = W;
  art.height = H;
  const ctx = art.getContext('2d')!;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const fur = '#e0ab58';
  const furLight = '#f4cb7d';
  const furDark = '#be8538';
  const cream = '#f9ebd0';
  const collar = '#c95342';

  if (!sleeping) {
    // === DAYTIME: Happy perky golden farm dog ===
    // Wagging fluffy tail (left)
    ctx.fillStyle = furLight;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(126, 260);
    ctx.quadraticCurveTo(56, 210, 74, 152);
    ctx.quadraticCurveTo(106, 154, 142, 232);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Back legs
    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.roundRect(134, 308, 42, 102, 20);
    ctx.fill();
    ctx.stroke();

    // Warm golden torso
    const bodyGrad = ctx.createLinearGradient(120, 210, 320, 355);
    bodyGrad.addColorStop(0, furLight);
    bodyGrad.addColorStop(0.55, fur);
    bodyGrad.addColorStop(1, furDark);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(230, 286, 114, 72, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy cream chest ruff
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(314, 276, 44, 52, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front & back foreground legs
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.roundRect(166, 314, 44, 102, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(274, 310, 44, 106, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.roundRect(310, 316, 42, 100, 20);
    ctx.fill();
    ctx.stroke();

    // Red Solarpunk bandana / collar with gold tag
    ctx.fillStyle = collar;
    ctx.beginPath();
    ctx.moveTo(278, 224);
    ctx.quadraticCurveTo(324, 250, 368, 232);
    ctx.lineTo(334, 278);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2c752';
    ctx.beginPath();
    ctx.arc(334, 266, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Happy head
    const headGrad = ctx.createRadialGradient(334, 152, 14, 344, 174, 82);
    headGrad.addColorStop(0, furLight);
    headGrad.addColorStop(0.7, fur);
    headGrad.addColorStop(1, furDark);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(342, 176, 72, 66, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute snout
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(404, 194, 38, 26, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floppy warm ear
    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.ellipse(286, 186, 28, 52, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shiny button nose
    ctx.fillStyle = '#332218';
    ctx.beginPath();
    ctx.ellipse(432, 186, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(428, 182, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Bright happy eye + catchlight
    ctx.fillStyle = '#2d1f18';
    ctx.beginPath();
    ctx.ellipse(364, 162, 8.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(361.5, 158.5, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Happy doggy smile + little pink tongue
    ctx.fillStyle = '#eb848a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(408, 218, 11, 14, 0.15, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(386, 206);
    ctx.quadraticCurveTo(404, 218, 422, 204);
    ctx.stroke();
  } else {
    // === NIGHTTIME: Curled-up sleeping golden farm dog on a cozy cushion ===
    // Soft sage-linen dog bed cushion
    ctx.fillStyle = '#7c9472';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(256, 366, 184, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#96ae8b';
    ctx.beginPath();
    ctx.ellipse(256, 356, 156, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curled warm golden body
    const curlGrad = ctx.createRadialGradient(232, 274, 24, 246, 314, 145);
    curlGrad.addColorStop(0, furLight);
    curlGrad.addColorStop(0.65, fur);
    curlGrad.addColorStop(1, furDark);
    ctx.fillStyle = curlGrad;
    ctx.beginPath();
    ctx.ellipse(240, 314, 134, 72, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy tail curled cozily around front
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.ellipse(158, 344, 62, 28, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red collar peek
    ctx.fillStyle = collar;
    ctx.beginPath();
    ctx.ellipse(308, 306, 22, 34, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Resting head tucked onto paws
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(336, 318, 66, 54, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tucked paws under chin
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(362, 362, 34, 18, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floppy ear resting peacefully
    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.ellipse(294, 326, 26, 40, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Button nose
    ctx.fillStyle = '#332218';
    ctx.beginPath();
    ctx.ellipse(396, 332, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Peaceful closed sleeping eye arc (happy U-curve)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(352, 312, 13, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Soft rosy sleeping cheek
    ctx.fillStyle = 'rgba(232, 128, 108, 0.32)';
    ctx.beginPath();
    ctx.arc(348, 330, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wrap with the exact same Paper Mario die-cut cream cardstock border
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const octx = out.getContext('2d')!;

  const silPaper = document.createElement('canvas');
  silPaper.width = W;
  silPaper.height = H;
  const sp = silPaper.getContext('2d')!;
  sp.drawImage(art, 0, 0);
  sp.globalCompositeOperation = 'source-in';
  sp.fillStyle = PAPER_BORDER;
  sp.fillRect(0, 0, W, H);

  const silEdge = document.createElement('canvas');
  silEdge.width = W;
  silEdge.height = H;
  const se = silEdge.getContext('2d')!;
  se.drawImage(art, 0, 0);
  se.globalCompositeOperation = 'source-in';
  se.fillStyle = PAPER_EDGE;
  se.fillRect(0, 0, W, H);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    octx.drawImage(silEdge, Math.cos(a) * 12, Math.sin(a) * 12);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    octx.drawImage(silPaper, Math.cos(a) * 9, Math.sin(a) * 9);
  }
  octx.drawImage(silPaper, 0, 0);
  octx.drawImage(art, 0, 0);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  spriteCache.set(key, tex);
  return tex;
}

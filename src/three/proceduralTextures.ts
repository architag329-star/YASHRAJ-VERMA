import * as THREE from 'three';
import { ArchitecturalProject, MiniatureArchetype } from '../types/portfolio';

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(18, 34, 56, 0.36)');
  grad.addColorStop(0.55, 'rgba(18, 34, 56, 0.14)');
  grad.addColorStop(1, 'rgba(18, 34, 56, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodPlankTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d7b086';
  ctx.fillRect(0, 0, size, size);

  const planks = 10;
  const pw = size / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(155, 108, 64, 0.12)' : 'rgba(255, 244, 230, 0.08)';
    ctx.fillRect(i * pw, 0, pw - 1.5, size);
    ctx.fillStyle = 'rgba(102, 66, 34, 0.22)';
    ctx.fillRect(i * pw + pw - 1.5, 0, 1.5, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createGlassBlockTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e5f2fa';
  ctx.fillRect(0, 0, size, size);

  const cells = 6;
  const cell = size / cells;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const x = c * cell;
      const y = r * cell;
      const grad = ctx.createRadialGradient(
        x + cell * 0.5,
        y + cell * 0.5,
        2,
        x + cell * 0.5,
        y + cell * 0.5,
        cell * 0.65,
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.7, 'rgba(196,225,244,0.85)');
      grad.addColorStop(1, 'rgba(148,186,214,0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStripedBeddingTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e9f0f6';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#8cb2d4';
  for (let y = 0; y < size; y += 28) {
    ctx.fillRect(0, y, size, 10);
  }
  ctx.fillStyle = 'rgba(47, 117, 181, 0.25)';
  ctx.fillRect(0, 0, size, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHubArrowTexture(accentHex = '#2F75B5'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.65;

  // Curved rotational indicator arrow on left half of hub
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.36, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();

  // Arrowhead
  const ax = size / 2 + Math.cos(Math.PI * 1.28) * size * 0.36;
  const ay = size / 2 + Math.sin(Math.PI * 1.28) * size * 0.36;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax - 12, ay + 6);
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + 4, ay + 14);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Horizontal text strip designed to wrap seamlessly onto a polar-UV arc ring mesh
 * along the outer rim of each 3D wheel wedge.
 */
export function createArcLabelTexture(
  label: string,
  textColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 1024;
  const height = 160;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  ctx.font = '400 58px "Anton", Impact, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle shadow for high legibility on colored clay wedges
  ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;

  const text = label.toUpperCase();
  ctx.fillText(text, width / 2, height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createBoardConcreteTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dde2e7';
  ctx.fillRect(0, 0, size, size);

  const bands = 8;
  const bh = size / bands;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(130,145,160,0.08)';
    ctx.fillRect(0, i * bh, size, bh - 1);
    ctx.fillStyle = 'rgba(110,125,140,0.18)';
    ctx.fillRect(0, i * bh + bh - 1.5, size, 1.5);
  }

  // Subtle architectural tie-rod dots
  ctx.fillStyle = 'rgba(105,118,132,0.34)';
  for (let r = 1; r < bands; r += 2) {
    for (let x = 32; x < size; x += 64) {
      ctx.beginPath();
      ctx.arc(x, r * bh + bh * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createCurtainMullionTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'rgba(195, 228, 246, 0.72)');
  grad.addColorStop(0.5, 'rgba(235, 247, 255, 0.85)');
  grad.addColorStop(1, 'rgba(155, 200, 228, 0.76)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Slim architectural aluminum mullions & transoms
  ctx.fillStyle = 'rgba(42, 60, 78, 0.78)';
  const cols = 4;
  for (let c = 0; c <= cols; c++) {
    const x = Math.min(size - 4, (c * size) / cols);
    ctx.fillRect(x, 0, 4, size);
  }
  ctx.fillRect(0, 0, size, 5);
  ctx.fillRect(0, size * 0.48, size, 4);
  ctx.fillRect(0, size - 5, size, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Renders a clean flat circular line doodle with delicate pastel concentric rings
 * (peach-tan outer ring + curved arrow, blush ring, sage ring, lavender inner ring)
 * matching the center of the disc in the reference image.
 */
export function createCenterPastelDialTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const rad = size * 0.48;

  ctx.clearRect(0, 0, size, size);

  // Whisper-soft warm cream paper glow inside the doodle boundary
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rad);
  grad.addColorStop(0, 'rgba(255, 253, 248, 0.92)');
  grad.addColorStop(0.7, 'rgba(250, 241, 230, 0.72)');
  grad.addColorStop(1, 'rgba(247, 235, 222, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Outermost soft warm-peach circular doodle outline
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(224, 170, 118, 0.58)';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // 2. Curved directional rotational line doodle + arrowhead (upper-left quadrant)
  const arrowR = size * 0.365;
  const arcStart = Math.PI * 0.64;
  const arcEnd = Math.PI * 1.32;
  ctx.beginPath();
  ctx.arc(cx, cy, arrowR, arcStart, arcEnd);
  ctx.strokeStyle = 'rgba(202, 140, 86, 0.85)';
  ctx.lineWidth = 3.8;
  ctx.stroke();

  const ax = cx + Math.cos(arcEnd) * arrowR;
  const ay = cy + Math.sin(arcEnd) * arrowR;
  const tangentAngle = arcEnd + Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(
    ax - Math.cos(tangentAngle - 0.55) * 14,
    ay - Math.sin(tangentAngle - 0.55) * 14,
  );
  ctx.lineTo(ax, ay);
  ctx.lineTo(
    ax - Math.cos(tangentAngle + 0.55) * 14,
    ay - Math.sin(tangentAngle + 0.55) * 14,
  );
  ctx.stroke();

  // Complementary subtle dashed/broken arc completing the outer doodle circle
  ctx.beginPath();
  ctx.arc(cx, cy, arrowR, arcEnd + 0.28, arcStart - 0.22 + Math.PI * 2);
  ctx.strokeStyle = 'rgba(226, 180, 136, 0.45)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 3. Soft warm-tan concentric ring
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.28, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(230, 188, 146, 0.62)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Fresh sage-mint concentric doodle ring
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(148, 198, 124, 0.82)';
  ctx.lineWidth = 3.4;
  ctx.stroke();

  // 5. Soft lavender-violet innermost doodle ring
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.125, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(164, 138, 228, 0.84)';
  ctx.lineWidth = 3.4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws crisp white line-art architectural icons placed on the inner lobe of each rounded disc petal,
 * matching the reference wheel design.
 */
export function createWedgeIconTexture(archetype: string): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = size / 2;
  const cy = size / 2;

  switch (archetype) {
    case 'bedroom_suite': {
      // Crisp bed icon matching active purple petal
      ctx.strokeRect(cx - 42, cy - 10, 84, 34);
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 30);
      ctx.lineTo(cx - 42, cy + 36);
      ctx.moveTo(cx + 42, cy - 20);
      ctx.lineTo(cx + 42, cy + 36);
      ctx.moveTo(cx - 42, cy - 22);
      ctx.lineTo(cx + 22, cy - 22);
      ctx.stroke();
      ctx.strokeRect(cx - 32, cy - 18, 22, 10);
      ctx.strokeRect(cx - 4, cy - 18, 22, 10);
      break;
    }
    case 'kitchen_dining': {
      // Dining table icon matching cobalt blue petal
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 16);
      ctx.lineTo(cx + 46, cy - 16);
      ctx.lineTo(cx + 40, cy - 2);
      ctx.lineTo(cx - 40, cy - 2);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 2);
      ctx.lineTo(cx - 34, cy + 34);
      ctx.moveTo(cx + 30, cy - 2);
      ctx.lineTo(cx + 34, cy + 34);
      ctx.moveTo(cx - 26, cy + 12);
      ctx.lineTo(cx + 26, cy + 12);
      ctx.stroke();
      break;
    }
    case 'rooftop_terrace':
    case 'passive_housing': {
      // Pergola / bio-climatic leaf-pavilion icon
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 36, Math.PI * 0.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 4);
      ctx.quadraticCurveTo(cx, cy - 28, cx + 24, cy - 6);
      ctx.quadraticCurveTo(cx + 4, cy + 22, cx - 22, cy + 4);
      ctx.stroke();
      break;
    }
    case 'living_lounge':
    case 'community_hub':
    case 'sbi_alwar': {
      // Lounge armchair icon
      ctx.beginPath();
      ctx.roundRect(cx - 30, cy - 26, 60, 34, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 40, cy - 6, 14, 32, 6);
      ctx.roundRect(cx + 26, cy - 6, 14, 32, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 26);
      ctx.lineTo(cx - 28, cy + 36);
      ctx.moveTo(cx + 28, cy + 26);
      ctx.lineTo(cx + 28, cy + 36);
      ctx.stroke();
      break;
    }
    case 'bathroom_spa':
    case 'novanta_hospital': {
      // Sculptural soaking tub / spa vessel icon
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 2);
      ctx.lineTo(cx + 42, cy - 2);
      ctx.quadraticCurveTo(cx + 40, cy + 32, cx, cy + 32);
      ctx.quadraticCurveTo(cx - 40, cy + 32, cx - 42, cy - 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy - 2);
      ctx.lineTo(cx - 26, cy - 24);
      ctx.quadraticCurveTo(cx - 26, cy - 34, cx - 14, cy - 34);
      ctx.stroke();
      break;
    }
    default: {
      // Architectural pavilion / studio desk icon
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy + 28);
      ctx.lineTo(cx - 42, cy - 16);
      ctx.lineTo(cx, cy - 34);
      ctx.lineTo(cx + 42, cy - 16);
      ctx.lineTo(cx + 42, cy + 28);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(cx - 14, cy - 4, 28, 32);
      break;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates playful sketchbook curved line doodles, waves, loops, and tiny stars
 * positioned neatly inside the gaps between the 6 disc slices and around the outer rim.
 */
export function createDiscPlatterDoodleTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const gapColors = ['#E59A3C', '#E8846F', '#84B857', '#7E6EE2', '#38A89D', '#D98C45'];

  // Draw curved doodles along the 6 radial gaps between slices (at 0°, 60°, 120°, 180°, 240°, 300°)
  for (let i = 0; i < 6; i++) {
    const gapAngle = (i * Math.PI) / 3;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(gapAngle);

    // Playful squiggle wave sitting cleanly inside the margin gap between two neighboring petals
    ctx.strokeStyle = gapColors[i % gapColors.length];
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(size * 0.24, 0);
    ctx.bezierCurveTo(size * 0.27, -14, size * 0.30, 14, size * 0.33, 0);
    ctx.bezierCurveTo(size * 0.36, -14, size * 0.39, 12, size * 0.415, 0);
    ctx.stroke();

    // Small decorative burst/sparkle at the outer end of each gap
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(size * 0.445, -8);
    ctx.lineTo(size * 0.465, -14);
    ctx.moveTo(size * 0.452, 0);
    ctx.lineTo(size * 0.476, 0);
    ctx.moveTo(size * 0.445, 8);
    ctx.lineTo(size * 0.465, 14);
    ctx.stroke();

    ctx.restore();

    // Delicate curved arc & 4-point star along the outer platter rim centered near each wedge border
    const arcAngle = gapAngle + Math.PI / 6;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(arcAngle);

    ctx.strokeStyle = gapColors[(i + 2) % gapColors.length];
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.478, -0.14, 0.14);
    ctx.stroke();

    // Tiny open circle dot
    ctx.beginPath();
    ctx.arc(size * 0.475, 28, 4.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export interface DualSharpBlurTextures {
  sharpTex: THREE.CanvasTexture;
  blurTex: THREE.CanvasTexture;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function paintBlurredCopy(
  source: HTMLCanvasElement,
  target: HTMLCanvasElement,
  blurPx: number,
  alpha = 0.88,
) {
  const ctx = target.getContext('2d')!;
  ctx.clearRect(0, 0, target.width, target.height);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (typeof ctx.filter === 'string') {
    ctx.filter = `blur(${blurPx}px)`;
    ctx.drawImage(source, 0, 0, target.width, target.height);
    ctx.filter = 'none';
  } else {
    // Smooth downscale-upscale blur fallback
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(16, Math.round(target.width / 5));
    tmp.height = Math.max(16, Math.round(target.height / 5));
    const tCtx = tmp.getContext('2d')!;
    tCtx.drawImage(source, 0, 0, tmp.width, tmp.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tmp, 0, 0, target.width, target.height);
  }
  ctx.restore();
}

/**
 * Generates sharp + soft-blurred pill nameplate textures for a disc wedge:
 * e.g. [01] BEDROOM SUITE
 */
export function createSliceNameplateTextures(
  number: string,
  label: string,
  accentHex: string,
  maxAnisotropy = 4,
): DualSharpBlurTextures {
  const w = 512;
  const h = 152;
  const sharpCanvas = document.createElement('canvas');
  sharpCanvas.width = w;
  sharpCanvas.height = h;
  const ctx = sharpCanvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Subtle drop halo
  ctx.save();
  ctx.shadowColor = 'rgba(20, 14, 10, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  drawRoundedRectPath(ctx, 14, 18, w - 28, h - 36, 42);
  ctx.fillStyle = 'rgba(255, 253, 249, 0.97)';
  ctx.fill();
  ctx.restore();

  // Crisp colored border ring
  drawRoundedRectPath(ctx, 14, 18, w - 28, h - 36, 42);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.stroke();

  // Left number badge pill
  const badgeX = 28;
  const badgeY = 34;
  const badgeW = 72;
  const badgeH = h - 68;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 28);
  ctx.fillStyle = accentHex;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(number, badgeX + badgeW / 2, h / 2 + 1);

  // Auto-fitted bold project name
  const textMaxW = w - (badgeX + badgeW + 38);
  let fontSize = 33;
  const cleanLabel = label.toUpperCase();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  while (fontSize > 21 && ctx.measureText(cleanLabel).width > textMaxW) {
    fontSize -= 1.5;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  }

  ctx.fillStyle = '#1E1A17';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanLabel, badgeX + badgeW + 18, h / 2 + 1, textMaxW);

  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = w;
  blurCanvas.height = h;
  paintBlurredCopy(sharpCanvas, blurCanvas, 4.4, 0.82);

  const sharpTex = new THREE.CanvasTexture(sharpCanvas);
  sharpTex.colorSpace = THREE.SRGBColorSpace;
  sharpTex.anisotropy = Math.min(8, maxAnisotropy);
  sharpTex.needsUpdate = true;

  const blurTex = new THREE.CanvasTexture(blurCanvas);
  blurTex.colorSpace = THREE.SRGBColorSpace;
  blurTex.anisotropy = Math.min(8, maxAnisotropy);
  blurTex.needsUpdate = true;

  return { sharpTex, blurTex };
}

function drawArchetypeArtwork(
  ctx: CanvasRenderingContext2D,
  archetype: MiniatureArchetype,
  accentHex: string,
  paletteHexes: string[],
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const matA = paletteHexes[0] || '#DFC29B';
  const matB = paletteHexes[1] || '#F5EDE0';
  const matC = paletteHexes[2] || '#7B68EE';

  // Studio gradient backdrop
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.6, '#F7EFE4');
  bg.addColorStop(1, matB);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Diagonal architectural sunlight shafts
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * 0.56, y);
  ctx.lineTo(x + w * 0.28, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const cx = x + w * 0.5;
  const cy = y + h * 0.56;

  // Isometric floor diamond common to all cards
  ctx.save();
  ctx.fillStyle = matA;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx + 114, cy + 36);
  ctx.lineTo(cx, cy + 88);
  ctx.lineTo(cx - 114, cy + 36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,26,23,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Back-left and back-right studio walls
  ctx.fillStyle = '#F7F1E8';
  ctx.beginPath();
  ctx.moveTo(cx - 114, cy + 36);
  ctx.lineTo(cx - 114, cy - 58);
  ctx.lineTo(cx, cy - 110);
  ctx.lineTo(cx, cy - 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#EDE3D4';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx, cy - 110);
  ctx.lineTo(cx + 114, cy - 58);
  ctx.lineTo(cx + 114, cy + 36);
  ctx.closePath();
  ctx.fill();

  switch (archetype) {
    case 'bedroom_suite': {
      // Reeded glass block panel on left wall
      ctx.fillStyle = 'rgba(220, 238, 250, 0.85)';
      ctx.fillRect(cx - 86, cy - 64, 52, 62);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      for (let gx = 0; gx <= 4; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx - 86 + gx * 13, cy - 64);
        ctx.lineTo(cx - 86 + gx * 13, cy - 2);
        ctx.stroke();
      }
      // Isometric bed + pillows + pendant glow
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 6);
      ctx.lineTo(cx + 66, cy + 40);
      ctx.lineTo(cx + 14, cy + 64);
      ctx.lineTo(cx - 60, cy + 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accentHex;
      ctx.fillRect(cx - 14, cy + 28, 56, 22);
      ctx.fillStyle = '#FFE4A8';
      ctx.beginPath();
      ctx.arc(cx + 18, cy - 48, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rooftop_terrace': {
      // Pergola timber beams overhead
      ctx.strokeStyle = '#A46F3F';
      ctx.lineWidth = 6;
      for (let b = -4; b <= 4; b++) {
        ctx.beginPath();
        ctx.moveTo(cx - 82 + b * 18, cy - 66 + Math.abs(b) * 3);
        ctx.lineTo(cx + 60 + b * 12, cy - 18 + Math.abs(b) * 3);
        ctx.stroke();
      }
      // Sun loungers + planter green
      ctx.fillStyle = '#568B5B';
      ctx.beginPath();
      ctx.arc(cx - 62, cy + 16, 15, 0, Math.PI * 2);
      ctx.arc(cx + 68, cy + 22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 26, cy + 14, 48, 16);
      break;
    }
    case 'living_lounge': {
      // Curved sofa + feature frame + brass lamp
      ctx.fillStyle = '#5B7D9E';
      ctx.fillRect(cx + 22, cy - 72, 62, 46);
      ctx.fillStyle = '#FDFBF7';
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy + 28, 58, 26, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(cx - 6, cy + 44, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'kitchen_dining': {
      // Cabinetry block + circular dining table
      ctx.fillStyle = '#D7B28A';
      ctx.fillRect(cx - 94, cy - 28, 92, 52);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(cx - 94, cy - 34, 92, 10);
      ctx.fillStyle = '#C69464';
      ctx.beginPath();
      ctx.ellipse(cx + 38, cy + 38, 36, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bathroom_spa': {
      // Freestanding soaking tub + glass screen
      ctx.fillStyle = 'rgba(186, 224, 245, 0.72)';
      ctx.fillRect(cx + 18, cy - 68, 58, 76);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(cx - 26, cy + 28, 50, 24, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }
    case 'home_office': {
      // Cantilevered drafting desk + bookshelves
      ctx.fillStyle = '#8F5E38';
      ctx.fillRect(cx - 92, cy - 76, 78, 58);
      ctx.fillStyle = '#D6A979';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 4);
      ctx.lineTo(cx + 76, cy + 32);
      ctx.lineTo(cx + 52, cy + 56);
      ctx.lineTo(cx - 52, cy + 28);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'architag_library': {
      // Terraced sandstone colonnade pavilions
      ctx.fillStyle = '#D89F82';
      ctx.fillRect(cx - 88, cy - 26, 176, 62);
      ctx.fillStyle = '#F7EFE6';
      for (let p = -3; p <= 3; p++) {
        ctx.fillRect(cx + p * 24 - 4, cy - 20, 8, 44);
      }
      ctx.fillStyle = '#A83820';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 34, 48, 22, 0, Math.PI, 0);
      ctx.fill();
      break;
    }
    case 'novanta_hospital': {
      // Tropical pitched timber roof pavilions + deck
      ctx.fillStyle = '#6C9A6D';
      ctx.fillRect(cx - 102, cy + 28, 204, 34);
      ctx.fillStyle = '#9E582C';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 82);
      ctx.lineTo(cx + 96, cy - 18);
      ctx.lineTo(cx - 96, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F5EBDC';
      ctx.fillRect(cx - 64, cy - 18, 128, 52);
      break;
    }
    default: {
      // Contemporary multi-level atrium massing
      ctx.fillStyle = matC;
      ctx.fillRect(cx - 78, cy - 58, 72, 92);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 8, cy - 32, 86, 66);
      ctx.fillStyle = accentHex;
      ctx.fillRect(cx - 78, cy - 64, 156, 12);
      break;
    }
  }
  ctx.restore();
}

/**
 * Generates sharp + soft-blurred framed project preview image textures for each disc wedge.
 * Draws bespoke architectural scene immediately and upgrades asynchronously if a gallery JPG URL exists.
 */
export function createSliceProjectImageTextures(
  project: ArchitecturalProject,
  accentHex: string,
  maxAnisotropy = 4,
): DualSharpBlurTextures {
  const w = 384;
  const h = 264;
  const sharpCanvas = document.createElement('canvas');
  sharpCanvas.width = w;
  sharpCanvas.height = h;
  const ctx = sharpCanvas.getContext('2d')!;

  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = w;
  blurCanvas.height = h;

  const paintCardFrame = (drawInner: () => void) => {
    ctx.clearRect(0, 0, w, h);

    // Outer polaroid mat card shadow + cream frame
    ctx.save();
    ctx.shadowColor = 'rgba(20, 14, 10, 0.34)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    drawRoundedRectPath(ctx, 10, 10, w - 20, h - 20, 26);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.restore();

    // Inner clipped artwork/photo window
    ctx.save();
    drawRoundedRectPath(ctx, 20, 20, w - 40, h - 40, 18);
    ctx.clip();
    drawInner();
    ctx.restore();

    // Inner hairline highlight
    drawRoundedRectPath(ctx, 20, 20, w - 40, h - 40, 18);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(30, 26, 23, 0.14)';
    ctx.stroke();

    // Subtle colored ribbon accent at top-left
    drawRoundedRectPath(ctx, 28, 28, 56, 22, 11);
    ctx.fillStyle = accentHex;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(project.number, 56, 39.5);
  };

  paintCardFrame(() => {
    drawArchetypeArtwork(
      ctx,
      project.archetype,
      accentHex,
      project.materials.map((m) => m.hex),
      20,
      20,
      w - 40,
      h - 40,
    );
  });

  paintBlurredCopy(sharpCanvas, blurCanvas, 5.2, 0.84);

  const sharpTex = new THREE.CanvasTexture(sharpCanvas);
  sharpTex.colorSpace = THREE.SRGBColorSpace;
  sharpTex.anisotropy = Math.min(8, maxAnisotropy);
  sharpTex.needsUpdate = true;

  const blurTex = new THREE.CanvasTexture(blurCanvas);
  blurTex.colorSpace = THREE.SRGBColorSpace;
  blurTex.anisotropy = Math.min(8, maxAnisotropy);
  blurTex.needsUpdate = true;

  const heroPhotoUrl = project.galleryCards?.find((g) => Boolean(g.imageUrl))?.imageUrl;
  if (heroPhotoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = heroPhotoUrl;
    img.onload = () => {
      const ix = 20;
      const iy = 20;
      const iw = w - 40;
      const ih = h - 40;
      paintCardFrame(() => {
        // Object-cover crop into frame
        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const boxAspect = iw / ih;
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;
        if (imgAspect > boxAspect) {
          sw = img.naturalHeight * boxAspect;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / boxAspect;
          sy = (img.naturalHeight - sh) * 0.5;
        }
        ctx.drawImage(img, sx, sy, sw, sh, ix, iy, iw, ih);
      });
      paintBlurredCopy(sharpCanvas, blurCanvas, 5.2, 0.84);
      sharpTex.needsUpdate = true;
      blurTex.needsUpdate = true;
    };
  }

  return { sharpTex, blurTex };
}

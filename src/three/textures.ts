import * as THREE from 'three';
import type { DragonFamily, DragonVisualProfile } from '../data/dragons';

export interface DragonTextureSet {
  scaleMap: THREE.CanvasTexture;
  scaleBump: THREE.CanvasTexture;
  bellyMap: THREE.CanvasTexture;
  membraneMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createDragonTextures(
  family: DragonFamily,
  visual: DragonVisualProfile,
  maxAnisotropy: number,
): DragonTextureSet {
  const size = 256;
  const [albedoCanvas, aCtx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  const primary = new THREE.Color(visual.primaryColor);
  const secondary = new THREE.Color(visual.secondaryColor);
  const primaryHex = `#${primary.getHexString()}`;
  const secondaryHex = `#${secondary.getHexString()}`;
  const highlight = primary.clone().lerp(new THREE.Color(0xffffff), 0.25);
  const highlightHex = `#${highlight.getHexString()}`;

  // Fill base
  aCtx.fillStyle = secondaryHex;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#222222';
  bCtx.fillRect(0, 0, size, size);

  const isCrystalline = family === 'gem' || visual.isGemFloating;
  const isNinefold = visual.hornStyle === 'ninefold-crown';
  const isMetallicPlate = family === 'metallic' || (family === 'legendary' && !isCrystalline);

  if (isCrystalline) {
    // Faceted crystalline Voronoi-inspired shards (Gem Dragons + Fyrnanth)
    const cols = 6;
    const rows = 6;
    const cellW = size / cols;
    const cellH = size / rows;
    const pts: { x: number; y: number }[] = [];
    // Deterministic pseudo-random offsets for seamless crystalline tiling feel
    for (let r = -1; r <= rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const seed = Math.sin(((c + 10) * 12.9898 + (r + 10) * 78.233)) * 43758.5453;
        const fx = seed - Math.floor(seed);
        const seed2 = Math.sin(((c + 23) * 39.346 + (r + 17) * 11.135)) * 43758.5453;
        const fy = seed2 - Math.floor(seed2);
        pts.push({
          x: (c + 0.2 + fx * 0.6) * cellW,
          y: (r + 0.2 + fy * 0.6) * cellH,
        });
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cellW;
        const cy = (r + 0.5) * cellH;
        const shade = ((c * 7 + r * 13) % 5) / 5;
        const facetCol = primary.clone().lerp(highlight, shade * 0.7).lerp(secondary, (1 - shade) * 0.35);

        aCtx.beginPath();
        bCtx.beginPath();
        const sides = 6;
        const rad = cellW * 0.62;
        for (let i = 0; i < sides; i++) {
          const ang = (i / sides) * Math.PI * 2 + ((c + r) % 2) * 0.25;
          const jitter = 0.84 + (((i * 11 + c * 3 + r * 5) % 7) / 7) * 0.28;
          const px = cx + Math.cos(ang) * rad * jitter;
          const py = cy + Math.sin(ang) * rad * jitter;
          if (i === 0) {
            aCtx.moveTo(px, py);
            bCtx.moveTo(px, py);
          } else {
            aCtx.lineTo(px, py);
            bCtx.lineTo(px, py);
          }
        }
        aCtx.closePath();
        bCtx.closePath();

        const grad = aCtx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
        grad.addColorStop(0, `#${highlight.clone().lerp(facetCol, 0.4).getHexString()}`);
        grad.addColorStop(0.55, `#${facetCol.getHexString()}`);
        grad.addColorStop(1, secondaryHex);
        aCtx.fillStyle = grad;
        aCtx.fill();
        aCtx.strokeStyle = 'rgba(255,255,255,0.28)';
        aCtx.lineWidth = 1.4;
        aCtx.stroke();

        const bGrad = bCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        bGrad.addColorStop(0, '#ffffff');
        bGrad.addColorStop(0.75, '#aaaaaa');
        bGrad.addColorStop(1, '#333333');
        bCtx.fillStyle = bGrad;
        bCtx.fill();
        bCtx.strokeStyle = '#181818';
        bCtx.lineWidth = 2;
        bCtx.stroke();
      }
    }
  } else {
    // Overlapping dragon scales (Chromatic diamond-ridged, Metallic plate, or Ninefold cosmic shimmer)
    const rows = isMetallicPlate ? 8 : 10;
    const cols = isMetallicPlate ? 7 : 8;
    const stepX = size / cols;
    const stepY = size / rows;
    const ninefoldPalette = ['#38bdf8', '#d97706', '#a855f7', '#34d399', '#ef4444', '#facc15'];

    for (let r = -1; r <= rows + 1; r++) {
      const offsetX = (r % 2) * (stepX * 0.5);
      for (let c = -1; c <= cols + 1; c++) {
        const cx = c * stepX + offsetX;
        const cy = r * stepY;
        const w = stepX * 0.56;
        const h = stepY * 0.72;

        // Draw scale silhouette
        aCtx.beginPath();
        bCtx.beginPath();
        if (isMetallicPlate) {
          // Forged rounded shield plate scale
          aCtx.moveTo(cx, cy - h);
          aCtx.quadraticCurveTo(cx + w, cy - h * 0.3, cx + w * 0.85, cy + h * 0.55);
          aCtx.quadraticCurveTo(cx, cy + h * 1.15, cx - w * 0.85, cy + h * 0.55);
          aCtx.quadraticCurveTo(cx - w, cy - h * 0.3, cx, cy - h);

          bCtx.moveTo(cx, cy - h);
          bCtx.quadraticCurveTo(cx + w, cy - h * 0.3, cx + w * 0.85, cy + h * 0.55);
          bCtx.quadraticCurveTo(cx, cy + h * 1.15, cx - w * 0.85, cy + h * 0.55);
          bCtx.quadraticCurveTo(cx - w, cy - h * 0.3, cx, cy - h);
        } else {
          // Pointed armored reptilian diamond scale
          aCtx.moveTo(cx, cy - h);
          aCtx.lineTo(cx + w, cy);
          aCtx.quadraticCurveTo(cx + w * 0.4, cy + h * 0.85, cx, cy + h * 1.12);
          aCtx.quadraticCurveTo(cx - w * 0.4, cy + h * 0.85, cx - w, cy);
          aCtx.closePath();

          bCtx.moveTo(cx, cy - h);
          bCtx.lineTo(cx + w, cy);
          bCtx.quadraticCurveTo(cx + w * 0.4, cy + h * 0.85, cx, cy + h * 1.12);
          bCtx.quadraticCurveTo(cx - w * 0.4, cy + h * 0.85, cx - w, cy);
          bCtx.closePath();
        }

        const grad = aCtx.createLinearGradient(cx, cy - h, cx, cy + h);
        if (isNinefold) {
          const accent = new THREE.Color(ninefoldPalette[Math.abs(r * 3 + c * 5) % ninefoldPalette.length]);
          const blendedMid = primary.clone().lerp(accent, 0.32);
          const blendedEdge = highlight.clone().lerp(accent, 0.45);
          grad.addColorStop(0, secondaryHex);
          grad.addColorStop(0.48, `#${blendedMid.getHexString()}`);
          grad.addColorStop(0.86, `#${blendedEdge.getHexString()}`);
          grad.addColorStop(1, secondaryHex);
        } else {
          grad.addColorStop(0, secondaryHex);
          grad.addColorStop(0.45, primaryHex);
          grad.addColorStop(0.88, highlightHex);
          grad.addColorStop(1, secondaryHex);
        }
        aCtx.fillStyle = grad;
        aCtx.fill();
        aCtx.strokeStyle = 'rgba(0,0,0,0.45)';
        aCtx.lineWidth = 1.6;
        aCtx.stroke();

        // Central keel ridge for chromatic or brushed glint for metallic/ninefold
        aCtx.beginPath();
        aCtx.moveTo(cx, cy - h * 0.55);
        aCtx.lineTo(cx, cy + h * 0.85);
        aCtx.strokeStyle =
          isMetallicPlate ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.12)';
        aCtx.lineWidth = 1.2;
        aCtx.stroke();

        // Bump height
        const bGrad = bCtx.createRadialGradient(cx, cy + h * 0.15, 1, cx, cy, Math.max(w, h) * 1.1);
        bGrad.addColorStop(0, '#f5f5f5');
        bGrad.addColorStop(0.65, '#999999');
        bGrad.addColorStop(1, '#1a1a1a');
        bCtx.fillStyle = bGrad;
        bCtx.fill();
        bCtx.strokeStyle = '#0d0d0d';
        bCtx.lineWidth = 1.8;
        bCtx.stroke();
      }
    }
  }

  // Belly segmented armored scutes
  const [bellyCanvas, belCtx] = createCanvas(256);
  const bellyBase = new THREE.Color(visual.bellyColor);
  const bellyDark = bellyBase.clone().multiplyScalar(0.55);
  belCtx.fillStyle = `#${bellyBase.getHexString()}`;
  belCtx.fillRect(0, 0, 256, 256);
  const scutes = 10;
  const scuteH = 256 / scutes;
  for (let i = 0; i < scutes; i++) {
    const y = i * scuteH;
    const g = belCtx.createLinearGradient(0, y, 0, y + scuteH);
    g.addColorStop(0, `#${bellyDark.getHexString()}`);
    g.addColorStop(0.25, `#${bellyBase.getHexString()}`);
    g.addColorStop(0.85, `#${bellyBase.clone().lerp(new THREE.Color(0xffffff), 0.15).getHexString()}`);
    g.addColorStop(1, `#${bellyDark.getHexString()}`);
    belCtx.fillStyle = g;
    belCtx.fillRect(0, y, 256, scuteH);
    belCtx.fillStyle = 'rgba(0,0,0,0.35)';
    belCtx.fillRect(0, y + scuteH - 2, 256, 2);
  }

  // Wing membrane veined leather texture
  const [memCanvas, mCtx] = createCanvas(256);
  const memCol = new THREE.Color(visual.membraneColor);
  const memLight = memCol.clone().lerp(new THREE.Color(visual.primaryColor), 0.35);
  const memDark = memCol.clone().multiplyScalar(0.55);
  const mGrad = mCtx.createLinearGradient(0, 0, 256, 256);
  mGrad.addColorStop(0, `#${memDark.getHexString()}`);
  mGrad.addColorStop(0.5, `#${memCol.getHexString()}`);
  mGrad.addColorStop(1, `#${memLight.getHexString()}`);
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, 256, 256);

  // Subtle membrane stretch creases & veins
  mCtx.strokeStyle = 'rgba(0,0,0,0.22)';
  mCtx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const y = (i / 14) * 256;
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    mCtx.bezierCurveTo(85, y + 12, 170, y - 10, 256, y + 6);
    mCtx.stroke();
  }
  mCtx.strokeStyle = 'rgba(255,255,255,0.06)';
  mCtx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const x = (i / 10) * 256;
    mCtx.beginPath();
    mCtx.moveTo(x, 0);
    mCtx.lineTo(x + 18, 256);
    mCtx.stroke();
  }

  const scaleMap = configureTexture(albedoCanvas, true, maxAnisotropy, 5, 3);
  const scaleBump = configureTexture(bumpCanvas, false, maxAnisotropy, 5, 3);
  const bellyMap = configureTexture(bellyCanvas, true, maxAnisotropy, 1, 5);
  const membraneMap = configureTexture(memCanvas, true, maxAnisotropy, 2, 2);

  return {
    scaleMap,
    scaleBump,
    bellyMap,
    membraneMap,
    dispose: () => {
      scaleMap.dispose();
      scaleBump.dispose();
      bellyMap.dispose();
      membraneMap.dispose();
    },
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createParticleGlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

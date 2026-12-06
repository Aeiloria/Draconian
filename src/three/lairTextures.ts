import * as THREE from 'three';

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')!];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
  isColor = true,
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

export interface LairGroundTextures {
  map: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
  dispose: () => void;
}

export function createLairGroundTextures(
  dragonId: string,
  maxAnisotropy: number,
): LairGroundTextures {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  let emissiveTex: THREE.CanvasTexture | undefined;

  switch (dragonId) {
    case 'red': {
      // Cracked volcanic obsidian with glowing lava fissures
      const [emCanvas, eCtx] = makeCanvas(size);
      ctx.fillStyle = '#1b1718';
      ctx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);

      // Basalt surface grain
      for (let i = 0; i < 420; i++) {
        const x = ((i * 73) % size);
        const y = ((i * 137) % size);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(48,38,38,0.45)' : 'rgba(12,10,11,0.5)';
        ctx.fillRect(x, y, 4 + (i % 5), 3 + (i % 4));
      }

      // Glowing magma crack web
      const cracks = [
        [[0, 40], [65, 55], [130, 28], [200, 62], [256, 40]],
        [[40, 0], [65, 55], [95, 130], [72, 200], [40, 256]],
        [[185, 0], [200, 62], [175, 148], [215, 210], [185, 256]],
        [[0, 165], [95, 130], [175, 148], [256, 165]],
      ];
      for (const pts of cracks) {
        const drawPath = (c: CanvasRenderingContext2D, stroke: string, width: number) => {
          c.beginPath();
          pts.forEach(([x, y], idx) => (idx === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
          c.strokeStyle = stroke;
          c.lineWidth = width;
          c.lineCap = 'round';
          c.stroke();
        };
        drawPath(ctx, '#8a230b', 6);
        drawPath(ctx, '#ff6a1a', 2.4);
        drawPath(eCtx, '#b32d00', 7);
        drawPath(eCtx, '#ffae2b', 2.6);
      }
      emissiveTex = toTexture(emCanvas, 5, 5, maxAnisotropy, true);
      break;
    }

    case 'blue':
    case 'brass': {
      // Wind-rippled golden/ochre desert sand dunes
      const isBrass = dragonId === 'brass';
      ctx.fillStyle = isBrass ? '#9c7844' : '#7d5f3c';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const g = ctx.createLinearGradient(0, y, 0, y + 16);
        g.addColorStop(0, isBrass ? '#b89056' : '#96744c');
        g.addColorStop(0.45, isBrass ? '#8a6838' : '#6e5233');
        g.addColorStop(1, isBrass ? '#b89056' : '#96744c');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= size; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / size) * Math.PI * 2 + y * 0.1) * 4);
        }
        ctx.lineTo(size, y + 16);
        ctx.lineTo(0, y + 16);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'green': {
      // Primeval mossy forest floor with tangled roots & fallen needles
      ctx.fillStyle = '#1f2b1b';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 360; i++) {
        const x = (i * 59) % size;
        const y = (i * 97) % size;
        const r = 4 + (i % 9);
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(54, 82, 42, 0.45)'
            : i % 3 === 1
              ? 'rgba(38, 48, 30, 0.5)'
              : 'rgba(80, 108, 52, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'black': {
      // Murky acid-marbled swamp mire
      const [emCanvas, eCtx] = makeCanvas(size);
      ctx.fillStyle = '#101712';
      ctx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);

      for (let i = 0; i < 24; i++) {
        const x = (i * 83 + 20) % size;
        const y = (i * 113 + 30) % size;
        const r = 10 + (i % 18);
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, 'rgba(92, 138, 38, 0.35)');
        g.addColorStop(1, 'rgba(16, 23, 18, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        if (i % 4 === 0) {
          const eg = eCtx.createRadialGradient(x, y, 1, x, y, r * 0.7);
          eg.addColorStop(0, 'rgba(132, 204, 22, 0.55)');
          eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          eCtx.fillStyle = eg;
          eCtx.beginPath();
          eCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
          eCtx.fill();
        }
      }
      emissiveTex = toTexture(emCanvas, 4, 4, maxAnisotropy, true);
      break;
    }

    case 'white':
    case 'crystal':
    case 'fyrnanth': {
      // Fractured glacial ice & frost facets
      ctx.fillStyle =
        dragonId === 'fyrnanth' ? '#7d9ab8' : dragonId === 'crystal' ? '#637a94' : '#7390a8';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 45; i++) {
        const x = (i * 67) % size;
        const y = (i * 109) % size;
        ctx.strokeStyle = 'rgba(225, 245, 255, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + ((i * 29) % 70) - 35, y + ((i * 41) % 70) - 35);
        ctx.stroke();
      }
      break;
    }

    case 'gold': {
      // Polished obsidian marble inlaid with gold geometric temple tiles
      ctx.fillStyle = '#24211c';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(212, 160, 44, 0.55)';
      ctx.lineWidth = 2.5;
      const step = 64;
      for (let x = 0; x <= size; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, size);
        ctx.stroke();
      }
      for (let y = 0; y <= size; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
      }
      // Corner diamond filigree
      ctx.strokeStyle = 'rgba(235, 195, 95, 0.4)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < size; x += step) {
        for (let y = 0; y < size; y += step) {
          ctx.beginPath();
          ctx.moveTo(x + step / 2, y + 8);
          ctx.lineTo(x + step - 8, y + step / 2);
          ctx.lineTo(x + step / 2, y + step - 8);
          ctx.lineTo(x + 8, y + step / 2);
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    }

    case 'silver': {
      // Carved alabaster & silver alpine flagstone
      ctx.fillStyle = '#5f697a';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(220, 232, 245, 0.35)';
      ctx.lineWidth = 2;
      for (let y = 0; y < size; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
        const off = ((y / 32) % 2) * 32;
        for (let x = off; x < size; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 32);
          ctx.stroke();
        }
      }
      break;
    }

    case 'bronze': {
      // Stormy deep coastal sea swells
      ctx.fillStyle = '#14262e';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 60; i++) {
        const y = (i / 60) * size;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 168, 178, 0.28)' : 'rgba(12, 22, 28, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= size; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / size) * Math.PI * 4 + i) * 4);
        }
        ctx.stroke();
      }
      break;
    }

    case 'copper': {
      // Stratified terracotta red-rock canyon stone
      ctx.fillStyle = '#6b3b29';
      ctx.fillRect(0, 0, size, size);
      const bands = ['#7d4630', '#592e1f', '#8c5338', '#4f281b'];
      for (let y = 0; y < size; y += 12) {
        ctx.fillStyle = bands[(y / 12) % bands.length];
        ctx.fillRect(0, y, size, 12);
      }
      break;
    }

    case 'amethyst':
    case 'emerald':
    case 'sapphire':
    case 'topaz': {
      // Arcane planar stone etched with geometric glowing ley-lines
      const [emCanvas, eCtx] = makeCanvas(size);
      const runeColor =
        dragonId === 'amethyst'
          ? '#a855f7'
          : dragonId === 'emerald'
            ? '#10b981'
            : dragonId === 'sapphire'
              ? '#3b82f6'
              : '#d97706';
      ctx.fillStyle =
        dragonId === 'topaz' ? '#2c261c' : dragonId === 'emerald' ? '#131f1b' : '#181624';
      ctx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);

      // Hexagonal arcane ley-grid
      const hexR = 32;
      const drawHex = (c: CanvasRenderingContext2D, cx: number, cy: number, stroke: string, w: number) => {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * hexR;
          const py = cy + Math.sin(a) * hexR;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.strokeStyle = stroke;
        c.lineWidth = w;
        c.stroke();
      };
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = col * hexR * 1.5;
          const cy = row * hexR * 1.732 + (col % 2) * (hexR * 0.866);
          drawHex(ctx, cx, cy, 'rgba(255,255,255,0.08)', 1.5);
          if ((row + col) % 2 === 0) {
            drawHex(eCtx, cx, cy, runeColor, 1.8);
          }
        }
      }
      emissiveTex = toTexture(emCanvas, 5, 5, maxAnisotropy, true);
      break;
    }

    case 'io': {
      // Deep cosmic obsidian Outlands floor etched with luminous multi-hue Ninefold planar rings
      const [emCanvas, eCtx] = makeCanvas(size);
      ctx.fillStyle = '#0e1120';
      ctx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);

      const nineHues = ['#ef4444', '#f59e0b', '#facc15', '#34d399', '#38bdf8', '#6366f1', '#a855f7'];
      for (let r = 24; r <= 120; r += 24) {
        const hue = nineHues[(r / 24) % nineHues.length];
        ctx.strokeStyle = 'rgba(210, 225, 255, 0.14)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
        ctx.stroke();

        eCtx.strokeStyle = hue;
        eCtx.lineWidth = 2.0;
        eCtx.beginPath();
        eCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
        eCtx.stroke();
      }
      // Radial star spokes
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        eCtx.strokeStyle = nineHues[i % nineHues.length];
        eCtx.lineWidth = 1.2;
        eCtx.beginPath();
        eCtx.moveTo(size / 2 + Math.cos(a) * 24, size / 2 + Math.sin(a) * 24);
        eCtx.lineTo(size / 2 + Math.cos(a) * 124, size / 2 + Math.sin(a) * 124);
        eCtx.stroke();
      }
      emissiveTex = toTexture(emCanvas, 4, 4, maxAnisotropy, true);
      break;
    }

    case 'bahamut': {
      // Gleaming Mount Celestia mithral temple flagstones inlaid with radiant celestial platinum filigree
      const [emCanvas, eCtx] = makeCanvas(size);
      ctx.fillStyle = '#9aaec4';
      ctx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);

      const step = 64;
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.55)';
      ctx.lineWidth = 2.2;
      for (let x = 0; x <= size; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, size);
        ctx.stroke();
      }
      for (let y = 0; y <= size; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
      }
      // Subtle sapphire & gold gemstone inlays at tile centers
      const gemPalette = ['#38bdf8', '#fde047', '#a5f3fc', '#f472b6'];
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const cx = gx * step + step / 2;
          const cy = gy * step + step / 2;
          const col = gemPalette[(gx + gy) % gemPalette.length];
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
          eCtx.fillStyle = col;
          eCtx.beginPath();
          eCtx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          eCtx.fill();
        }
      }
      emissiveTex = toTexture(emCanvas, 5, 5, maxAnisotropy, true);
      break;
    }

    default: {
      ctx.fillStyle = '#202229';
      ctx.fillRect(0, 0, size, size);
    }
  }

  const map = toTexture(canvas, 6, 6, maxAnisotropy, true);
  return {
    map,
    emissiveMap: emissiveTex,
    dispose: () => {
      map.dispose();
      emissiveTex?.dispose();
    },
  };
}

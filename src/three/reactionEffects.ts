import * as THREE from 'three';

export type ReactionAuraKind = 'approval-shimmer' | 'warning-pulse';

const PARTICLE_COUNT = 72;

const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _tempColor = new THREE.Color();

function createSoftDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lightweight, zero-GC pooled VFX burst for dragon Do (approval shimmer)
 * and Don't (warning shockwave pulse) behavioral reactions.
 */
export class ReactionAuraSystem {
  public readonly group = new THREE.Group();

  private readonly points: THREE.Points;
  private readonly pointsGeom: THREE.BufferGeometry;
  private readonly pointsMat: THREE.PointsMaterial;
  private readonly dotTexture: THREE.CanvasTexture;

  private readonly ringOuter: THREE.Mesh;
  private readonly ringInner: THREE.Mesh;
  private readonly ringGeom: THREE.TorusGeometry;
  private readonly ringOuterMat: THREE.MeshBasicMaterial;
  private readonly ringInnerMat: THREE.MeshBasicMaterial;

  private readonly positions = new Float32Array(PARTICLE_COUNT * 3);
  private readonly colors = new Float32Array(PARTICLE_COUNT * 3);
  private readonly seeds = new Float32Array(PARTICLE_COUNT * 4); // angle, radius, speed, heightBias

  private active = false;
  private kind: ReactionAuraKind = 'approval-shimmer';
  private elapsed = 0;
  private duration = 2.1;

  constructor() {
    this.dotTexture = createSoftDotTexture();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.seeds[i * 4 + 0] = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 7) * 0.29;
      this.seeds[i * 4 + 1] = 0.75 + ((i * 19) % 100) / 55;
      this.seeds[i * 4 + 2] = 0.75 + ((i * 31) % 100) / 110;
      this.seeds[i * 4 + 3] = ((i * 13) % 100) / 100;
    }

    this.pointsGeom = new THREE.BufferGeometry();
    this.pointsGeom.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.pointsGeom.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.pointsMat = new THREE.PointsMaterial({
      size: 0.34,
      map: this.dotTexture,
      transparent: true,
      opacity: 0,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(this.pointsGeom, this.pointsMat);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    this.ringGeom = new THREE.TorusGeometry(1.35, 0.035, 10, 48);
    this.ringOuterMat = new THREE.MeshBasicMaterial({
      color: '#6ee7b7',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ringInnerMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.ringOuter = new THREE.Mesh(this.ringGeom, this.ringOuterMat);
    this.ringOuter.rotation.x = Math.PI * 0.5;
    this.group.add(this.ringOuter);

    this.ringInner = new THREE.Mesh(this.ringGeom, this.ringInnerMat);
    this.ringInner.rotation.x = Math.PI * 0.5;
    this.group.add(this.ringInner);

    this.group.visible = false;
  }

  public trigger(kind: ReactionAuraKind, origin: THREE.Vector3) {
    this.kind = kind;
    this.active = true;
    this.elapsed = 0;
    this.duration = kind === 'approval-shimmer' ? 2.25 : 1.55;
    this.group.position.copy(origin);
    this.group.visible = true;

    if (kind === 'approval-shimmer') {
      _colorA.set('#6ee7b7');
      _colorB.set('#fcd34d');
      this.ringOuterMat.color.set('#6ee7b7');
      this.ringInnerMat.color.set('#fcd34d');
      this.pointsMat.size = 0.32;
    } else {
      _colorA.set('#f87171');
      _colorB.set('#fb923c');
      this.ringOuterMat.color.set('#ef4444');
      this.ringInnerMat.color.set('#fb923c');
      this.pointsMat.size = 0.4;
    }

    const colorAttr = this.pointsGeom.getAttribute('color') as THREE.BufferAttribute;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      _tempColor.copy(_colorA).lerp(_colorB, (i % 9) / 8);
      this.colors[i * 3 + 0] = _tempColor.r;
      this.colors[i * 3 + 1] = _tempColor.g;
      this.colors[i * 3 + 2] = _tempColor.b;
    }
    colorAttr.needsUpdate = true;
  }

  public isActive(): boolean {
    return this.active;
  }

  public reset() {
    this.active = false;
    this.elapsed = 0;
    this.group.visible = false;
    this.pointsMat.opacity = 0;
    this.ringOuterMat.opacity = 0;
    this.ringInnerMat.opacity = 0;
  }

  public update(delta: number, origin: THREE.Vector3) {
    if (!this.active) return;

    this.elapsed += delta;
    const t = Math.min(1, this.elapsed / this.duration);
    if (t >= 1) {
      this.reset();
      return;
    }

    this.group.position.copy(origin);

    const fadeIn = Math.min(1, t / 0.16);
    const fadeOut = 1 - Math.max(0, (t - 0.55) / 0.45);
    const alpha = fadeIn * fadeOut;

    const posAttr = this.pointsGeom.getAttribute('position') as THREE.BufferAttribute;

    if (this.kind === 'approval-shimmer') {
      // Gentle rising harmonic spiral around the dragon
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const baseAngle = this.seeds[i * 4 + 0];
        const baseRad = this.seeds[i * 4 + 1];
        const speed = this.seeds[i * 4 + 2];
        const hBias = this.seeds[i * 4 + 3];

        const angle = baseAngle + this.elapsed * (1.25 * speed);
        const radius = baseRad * (0.95 + Math.sin(t * Math.PI) * 0.32);
        const y = 0.55 + hBias * 2.1 + t * 2.45 * speed;

        this.positions[i * 3 + 0] = Math.cos(angle) * radius;
        this.positions[i * 3 + 1] = y;
        this.positions[i * 3 + 2] = Math.sin(angle) * radius;
      }

      this.pointsMat.opacity = alpha * 0.9;

      const s1 = 0.9 + t * 1.45;
      this.ringOuter.scale.set(s1, s1, 1);
      this.ringOuter.position.y = 0.45 + t * 2.3;
      this.ringOuterMat.opacity = alpha * 0.52;

      const s2 = 0.65 + t * 1.15;
      this.ringInner.scale.set(s2, s2, 1);
      this.ringInner.position.y = 1.15 + t * 1.9;
      this.ringInnerMat.opacity = alpha * 0.45;
    } else {
      // Sharp outward threat pulse & crackling sparks
      const burst = 1 - Math.pow(1 - t, 3);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const baseAngle = this.seeds[i * 4 + 0];
        const baseRad = this.seeds[i * 4 + 1];
        const speed = this.seeds[i * 4 + 2];
        const hBias = this.seeds[i * 4 + 3];

        const angle = baseAngle + this.elapsed * 0.6;
        const radius = 0.45 + burst * (2.6 * baseRad * speed);
        const y = 1.35 + (hBias - 0.35) * 2.4 + Math.sin(t * Math.PI) * 0.65;

        this.positions[i * 3 + 0] = Math.cos(angle) * radius;
        this.positions[i * 3 + 1] = Math.max(0.15, y);
        this.positions[i * 3 + 2] = Math.sin(angle) * radius;
      }

      this.pointsMat.opacity = alpha * 0.95;

      const s1 = 0.75 + burst * 2.75;
      this.ringOuter.scale.set(s1, s1, 1);
      this.ringOuter.position.y = 0.85;
      this.ringOuterMat.opacity = (1 - t) * fadeIn * 0.75;

      const s2 = 0.55 + burst * 1.95;
      this.ringInner.scale.set(s2, s2, 1);
      this.ringInner.position.y = 1.55;
      this.ringInnerMat.opacity = (1 - t) * fadeIn * 0.55;
    }

    posAttr.needsUpdate = true;
  }

  public dispose() {
    this.pointsGeom.dispose();
    this.pointsMat.dispose();
    this.dotTexture.dispose();
    this.ringGeom.dispose();
    this.ringOuterMat.dispose();
    this.ringInnerMat.dispose();
  }
}

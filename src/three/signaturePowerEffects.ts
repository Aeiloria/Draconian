import * as THREE from 'three';
import type { SignatureEffectType, SignaturePowerSpec } from '../data/dragonCompendium';
import { createParticleGlowTexture } from './textures';

const PARTICLE_COUNT = 120;
const SHARD_COUNT = 16;
const PILLAR_COUNT = 6;
const ORB_COUNT = 8;

// Reusable module-scope vectors (zero GC in animation loop)
const _targetCenter = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _tmpColor = new THREE.Color();
const _boltDir = new THREE.Vector3();
const _beamEnd = new THREE.Vector3();
const _ninefoldColors = [
  new THREE.Color('#ef4444'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22c55e'),
  new THREE.Color('#f59e0b'),
  new THREE.Color('#e2e8f0'),
  new THREE.Color('#c084fc'),
  new THREE.Color('#f472b6'),
  new THREE.Color('#10b981'),
  new THREE.Color('#facc15'),
];

export class SignaturePowerSystem {
  public readonly group = new THREE.Group();

  private readonly effectLight: THREE.PointLight;
  private readonly primaryColor = new THREE.Color('#c084fc');
  private readonly secondaryColor = new THREE.Color('#f5d0fe');

  // Pooled 3D effect sub-groups
  private readonly projectileMesh: THREE.Mesh;
  private readonly shardMeshes: THREE.Mesh[] = [];
  private readonly shardDirs: THREE.Vector3[] = [];
  private readonly ring1: THREE.Mesh;
  private readonly ring2: THREE.Mesh;
  private readonly domeMesh: THREE.Mesh;
  private readonly pillars: THREE.Mesh[] = [];
  private readonly orbs: THREE.Mesh[] = [];
  private readonly boltSegments: THREE.Mesh[] = [];
  private readonly targetBlock: THREE.Mesh;

  // Shared materials (re-colored per dragon on configure)
  private readonly crystalMat: THREE.MeshPhysicalMaterial;
  private readonly glowMat: THREE.MeshBasicMaterial;
  private readonly ringMat: THREE.MeshBasicMaterial;
  private readonly domeMat: THREE.MeshBasicMaterial;
  private readonly pillarMat: THREE.MeshStandardMaterial;
  private readonly boltMat: THREE.MeshBasicMaterial;

  // Pooled additive particle system
  private readonly points: THREE.Points;
  private readonly particleGeo: THREE.BufferGeometry;
  private readonly particleMat: THREE.PointsMaterial;
  private readonly particleTex: THREE.CanvasTexture;
  private readonly pPos: Float32Array;
  private readonly pCol: Float32Array;
  private readonly pVel: Float32Array;
  private readonly pSeed: Float32Array;

  // Pooled geometries for clean disposal
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private effectType: SignatureEffectType = 'explosive-crystal';
  private active = false;
  private timer = 0;
  private duration = 3.0;
  private readonly anchorOrigin = new THREE.Vector3();
  private readonly anchorForward = new THREE.Vector3(0, 0, 1);

  constructor() {
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    this.crystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#c084fc',
        emissive: '#9333ea',
        emissiveIntensity: 1.35,
        roughness: 0.1,
        metalness: 0.25,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.96,
      }),
    );

    this.glowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#a7f3d0',
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    this.ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#c084fc',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    this.domeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        wireframe: false,
      }),
    );

    this.pillarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#3b4a6b',
        emissive: '#3b82f6',
        emissiveIntensity: 0.7,
        roughness: 0.5,
        metalness: 0.25,
        transparent: true,
        opacity: 0.95,
      }),
    );

    this.boltMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#e0f2fe',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    // 1. Explosive Crystal projectile + detonation shrapnel
    const projGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
    projGeo.scale(0.68, 1.45, 0.68);
    this.projectileMesh = new THREE.Mesh(projGeo, this.crystalMat);
    this.projectileMesh.visible = false;
    this.group.add(this.projectileMesh);

    const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
    shardGeo.scale(0.55, 1.75, 0.55);
    for (let i = 0; i < SHARD_COUNT; i++) {
      const m = new THREE.Mesh(shardGeo, this.crystalMat);
      m.visible = false;
      this.group.add(m);
      this.shardMeshes.push(m);
      const theta = (i / SHARD_COUNT) * Math.PI * 2 + (i % 3) * 0.28;
      const phi = 0.25 + (i % 4) * 0.28;
      this.shardDirs.push(
        new THREE.Vector3(
          Math.cos(theta) * Math.cos(phi),
          Math.sin(phi) * 0.95 + 0.15,
          Math.sin(theta) * Math.cos(phi),
        ).normalize(),
      );
    }

    // 2. Expanding Shockwave / Aura Rings
    const ringGeo = trackGeo(new THREE.TorusGeometry(1.0, 0.065, 8, 44));
    ringGeo.rotateX(Math.PI / 2);
    this.ring1 = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring2 = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring1.visible = false;
    this.ring2.visible = false;
    this.group.add(this.ring1, this.ring2);

    // 3. Radiant / Repulsion Dome
    const domeGeo = trackGeo(new THREE.IcosahedronGeometry(1.0, 2));
    this.domeMesh = new THREE.Mesh(domeGeo, this.domeMat);
    this.domeMesh.visible = false;
    this.group.add(this.domeMesh);

    // 4. Sculpted Stone / Ice / Thorn Pillars (Shape Stone, Glacial Wall, Entangling Thorns, Magma Geyser)
    const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.44, 2.8, 6));
    pillarGeo.translate(0, 1.4, 0);
    for (let i = 0; i < PILLAR_COUNT; i++) {
      const p = new THREE.Mesh(pillarGeo, this.pillarMat);
      p.visible = false;
      this.group.add(p);
      this.pillars.push(p);
    }

    // 5. Orbiting Flame / Mirage / Ember Wisps
    const orbGeo = trackGeo(new THREE.OctahedronGeometry(0.22, 1));
    for (let i = 0; i < ORB_COUNT; i++) {
      const o = new THREE.Mesh(orbGeo, this.glowMat);
      o.visible = false;
      this.group.add(o);
      this.orbs.push(o);
    }

    // 6. Jagged Lightning Bolt Segments
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.0, 6));
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(boltGeo, this.boltMat);
      seg.visible = false;
      this.group.add(seg);
      this.boltSegments.push(seg);
    }

    // 7. Crumbling Monolith Block for Topaz Essential Reduction
    const blockGeo = trackGeo(new THREE.DodecahedronGeometry(0.75, 0));
    this.targetBlock = new THREE.Mesh(blockGeo, this.pillarMat);
    this.targetBlock.visible = false;
    this.group.add(this.targetBlock);

    // 8. Pooled Additive Particles
    this.pPos = new Float32Array(PARTICLE_COUNT * 3);
    this.pCol = new Float32Array(PARTICLE_COUNT * 3);
    this.pVel = new Float32Array(PARTICLE_COUNT * 3);
    this.pSeed = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.pPos[i * 3 + 1] = -999;
      this.pSeed[i] = (i * 0.61803398875) % 1;
    }
    this.particleGeo = trackGeo(new THREE.BufferGeometry());
    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    this.particleGeo.setAttribute('color', new THREE.BufferAttribute(this.pCol, 3));

    this.particleTex = createParticleGlowTexture();
    this.particleMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.62,
        map: this.particleTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    );

    this.points = new THREE.Points(this.particleGeo, this.particleMat);
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.group.add(this.points);

    this.effectLight = new THREE.PointLight('#c084fc', 0, 14, 1.6);
    this.group.add(this.effectLight);
  }

  public configure(spec: SignaturePowerSpec) {
    this.effectType = spec.effectType;
    this.primaryColor.set(spec.primaryColor);
    this.secondaryColor.set(spec.secondaryColor);

    this.crystalMat.color.copy(this.primaryColor);
    this.crystalMat.emissive.copy(this.primaryColor);
    this.glowMat.color.copy(this.primaryColor);
    this.ringMat.color.copy(this.primaryColor);
    this.domeMat.color.copy(this.primaryColor);
    this.boltMat.color.copy(this.secondaryColor);
    this.effectLight.color.copy(this.primaryColor);

    if (spec.effectType === 'glacial-wall') {
      this.pillarMat.color.set('#d4f1ff');
      this.pillarMat.emissive.set('#38bdf8');
      this.pillarMat.emissiveIntensity = 0.55;
      this.pillarMat.roughness = 0.14;
    } else if (spec.effectType === 'entangling-thorns') {
      this.pillarMat.color.set('#14532d');
      this.pillarMat.emissive.set('#22c55e');
      this.pillarMat.emissiveIntensity = 0.65;
      this.pillarMat.roughness = 0.72;
    } else if (spec.effectType === 'magma-geyser') {
      this.pillarMat.color.set('#7c2d12');
      this.pillarMat.emissive.set('#ff4500');
      this.pillarMat.emissiveIntensity = 1.4;
      this.pillarMat.roughness = 0.4;
    } else if (spec.effectType === 'essential-reduction') {
      this.pillarMat.color.set('#6b5f4f');
      this.pillarMat.emissive.set('#d97706');
      this.pillarMat.emissiveIntensity = 0.7;
      this.pillarMat.roughness = 0.85;
    } else {
      this.pillarMat.color.set('#2b3654');
      this.pillarMat.emissive.copy(this.primaryColor);
      this.pillarMat.emissiveIntensity = 0.75;
      this.pillarMat.roughness = 0.45;
    }

    this.stop();
  }

  public trigger(origin: THREE.Vector3, forward: THREE.Vector3, durationSeconds = 3.0) {
    this.stop();
    this.active = true;
    this.duration = durationSeconds;
    this.timer = 0;
    this.anchorOrigin.copy(origin);
    this.anchorForward.copy(forward).normalize();
    if (this.anchorForward.lengthSq() < 0.01) {
      this.anchorForward.set(0, 0, 1);
    }

    // Seed deterministic-feeling radial particle velocities
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const ang = (i / PARTICLE_COUNT) * Math.PI * 2 * 5.0;
      const spd = 1.4 + this.pSeed[i] * 3.4;
      this.pVel[i3] = Math.cos(ang) * spd;
      this.pVel[i3 + 1] = 0.8 + ((i * 19) % 10) * 0.34;
      this.pVel[i3 + 2] = Math.sin(ang) * spd;
      this.pPos[i3 + 1] = -999;
    }
    this.points.visible = true;
  }

  public stop() {
    this.active = false;
    this.timer = 0;
    this.effectLight.intensity = 0;
    this.projectileMesh.visible = false;
    this.ring1.visible = false;
    this.ring2.visible = false;
    this.domeMesh.visible = false;
    this.targetBlock.visible = false;
    this.points.visible = false;
    for (let i = 0; i < this.shardMeshes.length; i++) this.shardMeshes[i].visible = false;
    for (let i = 0; i < this.pillars.length; i++) this.pillars[i].visible = false;
    for (let i = 0; i < this.orbs.length; i++) this.orbs[i].visible = false;
    for (let i = 0; i < this.boltSegments.length; i++) this.boltSegments[i].visible = false;
  }

  public isActive(): boolean {
    return this.active;
  }

  /** Normalized 0..1 casting surge intensity for animating dragon posture */
  public getIntensity(): number {
    if (!this.active) return 0;
    const u = Math.min(1, this.timer / this.duration);
    const rampIn = Math.min(1, u / 0.14);
    const rampOut = Math.min(1, (1 - u) / 0.25);
    return Math.max(0, Math.min(rampIn, rampOut));
  }

  public update(delta: number, dragonWorldPos: THREE.Vector3) {
    if (!this.active) return;

    this.timer += delta;
    const u = Math.min(1, this.timer / this.duration);
    if (u >= 1) {
      this.stop();
      return;
    }

    const fade = this.getIntensity();

    // Compute world-space focal point slightly in front of the dragon
    _targetCenter
      .copy(dragonWorldPos)
      .addScaledVector(this.anchorForward, 3.15);
    _targetCenter.y = Math.max(0.15, dragonWorldPos.y + 0.15);

    _right.crossVectors(_up, this.anchorForward).normalize();
    if (_right.lengthSq() < 0.01) _right.set(1, 0, 0);

    switch (this.effectType) {
      case 'explosive-crystal':
        this.updateExplosiveCrystal(u, fade, dragonWorldPos);
        break;
      case 'emerald-embers':
      case 'slowing-gas':
      case 'slumbering-mirage':
        this.updateOrbitingEmbers(u, fade);
        break;
      case 'shape-stone':
      case 'glacial-wall':
      case 'entangling-thorns':
        this.updateRisingPillars(u, fade);
        break;
      case 'essential-reduction':
        this.updateEssentialReduction(u, fade);
        break;
      case 'positive-radiance':
      case 'foresight-aura':
      case 'repulsion-wave':
      case 'blistering-gale':
        this.updateRadiantDome(u, fade, dragonWorldPos);
        break;
      case 'magma-geyser':
        this.updateMagmaGeyser(u, fade);
        break;
      case 'storm-bolt':
        this.updateStormBolt(u, fade);
        break;
      case 'corrosive-tide':
        this.updateCorrosiveTide(u, fade, dragonWorldPos);
        break;
      case 'fate-crystal-orb':
        this.updateFateCrystalOrb(u, fade);
        break;
      case 'ninefold-convergence':
        this.updateNinefoldConvergence(u, fade, dragonWorldPos);
        break;
      case 'disintegration-beam':
        this.updateDisintegrationBeam(u, fade);
        break;
    }

    (this.particleGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.particleGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  }

  private updateExplosiveCrystal(u: number, fade: number, dragonPos: THREE.Vector3) {
    const impactT = 0.34;
    const blastPosY = _targetCenter.y + 1.05;

    if (u < impactT) {
      // Phase 1: Dragon spits glowing amethyst crystal along an arc
      const f = u / impactT;
      this.projectileMesh.visible = true;
      this.projectileMesh.position.lerpVectors(this.anchorOrigin, _targetCenter, f);
      this.projectileMesh.position.y =
        THREE.MathUtils.lerp(this.anchorOrigin.y, blastPosY, f) + Math.sin(f * Math.PI) * 1.15;
      this.projectileMesh.rotation.set(f * 8, f * 12, f * 5);
      this.projectileMesh.scale.setScalar(0.85 + f * 0.55);

      this.effectLight.position.copy(this.projectileMesh.position);
      this.effectLight.intensity = 5.5;

      // Subtle dual-space violet shimmer ring around the dragon during launch
      this.ring2.visible = true;
      this.ring2.position.set(dragonPos.x, dragonPos.y + 1.4, dragonPos.z);
      this.ring2.scale.setScalar(1.8 + f * 1.1);
      this.ringMat.opacity = 0.45 * (1 - f * 0.4);

      this.hideParticles();
    } else {
      // Phase 2: Shattering 20-foot gravitational detonation!
      const b = (u - impactT) / (1 - impactT);
      const easeOut = 1 - Math.pow(1 - b, 3);
      this.projectileMesh.visible = false;

      this.ring1.visible = true;
      this.ring1.position.set(_targetCenter.x, blastPosY, _targetCenter.z);
      this.ring1.scale.setScalar(0.4 + easeOut * 4.2);

      this.ring2.visible = true;
      this.ring2.position.set(_targetCenter.x, blastPosY, _targetCenter.z);
      this.ring2.rotation.x = Math.PI * 0.32;
      this.ring2.rotation.y = b * 3.5;
      this.ring2.scale.setScalar(0.3 + easeOut * 3.4);
      this.ringMat.opacity = (1 - b) * 0.9;

      for (let i = 0; i < SHARD_COUNT; i++) {
        const s = this.shardMeshes[i];
        s.visible = b < 0.92;
        const dist = easeOut * (2.6 + (i % 3) * 0.75);
        s.position.set(
          _targetCenter.x + this.shardDirs[i].x * dist,
          Math.max(0.08, blastPosY + this.shardDirs[i].y * dist - b * b * 1.5),
          _targetCenter.z + this.shardDirs[i].z * dist,
        );
        s.rotation.set(b * 9 + i, b * 7 + i * 0.5, b * 5);
        s.scale.setScalar(Math.max(0.01, (1 - b) * 1.15));
      }

      this.effectLight.position.set(_targetCenter.x, blastPosY, _targetCenter.z);
      this.effectLight.intensity = (1 - b) * 14.0;

      // Expanding sparkling amethyst dust cloud
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        const spread = easeOut * (0.75 + this.pSeed[i] * 1.15);
        this.pPos[i3] = _targetCenter.x + this.pVel[i3] * spread;
        this.pPos[i3 + 1] = Math.max(0.05, blastPosY + (this.pVel[i3 + 1] - 1.6) * spread);
        this.pPos[i3 + 2] = _targetCenter.z + this.pVel[i3 + 2] * spread;
        this.writeParticleColor(i3, (1 - b) * fade, b);
      }
    }
  }

  private updateOrbitingEmbers(u: number, fade: number) {
    const centerY = _targetCenter.y + 1.35;
    const isEmbers = this.effectType === 'emerald-embers';
    const swirlSpeed = isEmbers ? 7.5 : 3.8;
    const radiusBase = isEmbers ? 1.55 * (1 - u * 0.45) + Math.sin(u * Math.PI * 3) * 0.25 : 2.1 * (0.5 + u * 0.7);

    this.ring1.visible = true;
    this.ring1.position.set(_targetCenter.x, _targetCenter.y + 0.12, _targetCenter.z);
    this.ring1.scale.setScalar(radiusBase * 1.15);
    this.ringMat.opacity = fade * 0.65;

    for (let i = 0; i < ORB_COUNT; i++) {
      const o = this.orbs[i];
      o.visible = true;
      const ang = (i / ORB_COUNT) * Math.PI * 2 + u * swirlSpeed;
      const yOff = Math.sin(u * 9 + i * 1.3) * 0.65 + (i % 2 === 0 ? 0.3 : -0.2);
      o.position.set(
        _targetCenter.x + Math.cos(ang) * radiusBase,
        centerY + yOff,
        _targetCenter.z + Math.sin(ang) * radiusBase,
      );
      o.rotation.set(u * 6 + i, u * 8, i);
      const pulse = 0.75 + Math.sin(u * 16 + i) * 0.35;
      o.scale.setScalar(fade * pulse * (isEmbers ? 1.05 : 1.35));
    }

    this.glowMat.opacity = fade * 0.9;
    this.effectLight.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.effectLight.intensity = fade * 9.5;

    // Swirling rising fire sparks / mist motes
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 1.9 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2 + u * 5.2 + tLocal * 2.5;
      const r = radiusBase * (0.35 + (1 - tLocal) * 0.85);
      this.pPos[i3] = _targetCenter.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = _targetCenter.y + 0.1 + tLocal * (isEmbers ? 3.2 : 2.3);
      this.pPos[i3 + 2] = _targetCenter.z + Math.sin(ang) * r;
      const sparkFade = Math.sin(tLocal * Math.PI) * fade;
      this.writeParticleColor(i3, sparkFade, tLocal);
    }
  }

  private updateRisingPillars(u: number, fade: number) {
    // Rise rapidly, hold firm as sculpted stone/ice/thorns, then recede smoothly
    const rise = u < 0.22 ? u / 0.22 : u > 0.78 ? (1 - u) / 0.22 : 1;
    const smoothRise = rise * rise * (3 - 2 * rise);
    const isThorns = this.effectType === 'entangling-thorns';

    for (let i = 0; i < PILLAR_COUNT; i++) {
      const p = this.pillars[i];
      p.visible = true;
      const frac = (i / (PILLAR_COUNT - 1)) * 2 - 1; // -1..1 arc across front
      const arcAng = frac * 0.95;
      const dist = 2.6 + Math.abs(frac) * 0.55;
      const px = _targetCenter.x + _right.x * Math.sin(arcAng) * dist - this.anchorForward.x * (1 - Math.cos(arcAng)) * 1.4;
      const pz = _targetCenter.z + _right.z * Math.sin(arcAng) * dist - this.anchorForward.z * (1 - Math.cos(arcAng)) * 1.4;
      const hScale = (0.72 + (1 - Math.abs(frac) * 0.45) * 0.6) * smoothRise;

      p.position.set(px, _targetCenter.y - 0.55, pz);
      p.scale.set(isThorns ? 0.48 : 0.95, Math.max(0.02, hScale), isThorns ? 0.48 : 0.95);
      p.rotation.set(
        isThorns ? frac * 0.35 : 0,
        arcAng * 0.7 + (i % 2) * 0.4,
        isThorns ? (i % 2 === 0 ? 0.22 : -0.22) : 0,
      );
    }

    this.ring1.visible = true;
    this.ring1.position.set(_targetCenter.x, _targetCenter.y - 0.15, _targetCenter.z);
    this.ring1.scale.setScalar(1.2 + smoothRise * 2.2);
    this.ringMat.opacity = fade * 0.7;

    this.effectLight.position.set(_targetCenter.x, _targetCenter.y + 1.4, _targetCenter.z);
    this.effectLight.intensity = fade * 8.5;

    // Ground dust / frost / rune sparks erupting around reshaped stone
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 2.0 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2;
      const r = 1.0 + ((i % 7) / 7) * 2.4;
      this.pPos[i3] = _targetCenter.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = _targetCenter.y - 0.2 + tLocal * 2.8 * smoothRise;
      this.pPos[i3 + 2] = _targetCenter.z + Math.sin(ang) * r;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private updateEssentialReduction(u: number, fade: number) {
    // Topaz Essential Reduction: a stone monolith hovers in front of the dragon and unravels into dry golden dust!
    const centerY = _targetCenter.y + 1.45;
    const shrink = Math.max(0.01, 1 - Math.pow(u, 1.35));

    this.targetBlock.visible = u < 0.88;
    this.targetBlock.position.set(_targetCenter.x, centerY + Math.sin(u * 18) * 0.05 * u, _targetCenter.z);
    this.targetBlock.rotation.set(u * 2.5, u * 3.8, u * 1.7);
    this.targetBlock.scale.setScalar(shrink * 1.15);

    // Imploding/unraveling golden rings around the disintegrating target
    this.ring1.visible = true;
    this.ring1.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.ring1.rotation.set(u * 4, u * 3, 0);
    this.ring1.scale.setScalar(2.4 * (1 - u * 0.65));

    this.ring2.visible = true;
    this.ring2.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.ring2.rotation.set(-u * 3, 0, u * 5);
    this.ring2.scale.setScalar(1.8 * (0.4 + u * 0.9));
    this.ringMat.opacity = fade * 0.85;

    // Crumbling fragments detaching & turning to dust
    for (let i = 0; i < SHARD_COUNT; i++) {
      const s = this.shardMeshes[i];
      s.visible = u > 0.12 && u < 0.94;
      const spread = Math.max(0, u - 0.12) * 2.8;
      s.position.set(
        _targetCenter.x + this.shardDirs[i].x * spread,
        Math.max(0.08, centerY + this.shardDirs[i].y * spread * 0.7 - spread * 0.35),
        _targetCenter.z + this.shardDirs[i].z * spread,
      );
      s.rotation.set(u * 8 + i, u * 6, i);
      s.scale.setScalar(Math.max(0.01, (1 - u) * 0.9));
    }

    this.effectLight.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.effectLight.intensity = fade * 10.5;

    // Golden-ash dust streaming away from the unraveling target
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const drift = u * (0.6 + this.pSeed[i] * 1.35);
      this.pPos[i3] = _targetCenter.x + this.pVel[i3] * drift * 0.7;
      this.pPos[i3 + 1] = Math.max(0.06, centerY + (this.pVel[i3 + 1] - 2.1) * drift * 0.55);
      this.pPos[i3 + 2] = _targetCenter.z + this.pVel[i3 + 2] * drift * 0.7;
      this.writeParticleColor(i3, fade * (1 - u * 0.45), u);
    }
  }

  private updateRadiantDome(u: number, fade: number, dragonPos: THREE.Vector3) {
    const easeOut = 1 - Math.pow(1 - u, 2.4);
    const centerY = dragonPos.y + 1.45;
    const maxRadius = this.effectType === 'repulsion-wave' || this.effectType === 'blistering-gale' ? 6.2 : 4.8;
    const rad = 0.8 + easeOut * maxRadius;

    this.domeMesh.visible = true;
    this.domeMesh.position.set(dragonPos.x, centerY, dragonPos.z);
    this.domeMesh.scale.setScalar(rad);
    this.domeMesh.rotation.y = u * 1.4;
    this.domeMat.opacity = fade * (this.effectType === 'positive-radiance' ? 0.28 : 0.22);

    this.ring1.visible = true;
    this.ring1.position.set(dragonPos.x, centerY - 0.6, dragonPos.z);
    this.ring1.rotation.set(Math.PI / 2, 0, u * 3);
    this.ring1.scale.setScalar(rad * 1.05);

    this.ring2.visible = true;
    this.ring2.position.set(dragonPos.x, centerY + 0.35, dragonPos.z);
    this.ring2.rotation.set(Math.PI * 0.35, u * 2.8, u * 1.8);
    this.ring2.scale.setScalar(rad * 0.85);
    this.ringMat.opacity = fade * 0.85;

    this.effectLight.position.set(dragonPos.x, centerY + 0.8, dragonPos.z);
    this.effectLight.intensity = fade * 11.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 1.6 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2 + u * (this.effectType === 'blistering-gale' ? 7.5 : 2.2);
      const r = 1.1 + tLocal * maxRadius * 0.92;
      this.pPos[i3] = dragonPos.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = dragonPos.y + 0.2 + Math.sin(tLocal * Math.PI) * 3.8;
      this.pPos[i3 + 2] = dragonPos.z + Math.sin(ang) * r;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private updateMagmaGeyser(u: number, fade: number) {
    const surge = Math.sin(u * Math.PI);
    // Central erupting lava column made from clustered glowing pillars
    for (let i = 0; i < 3; i++) {
      const p = this.pillars[i];
      p.visible = true;
      const ang = (i / 3) * Math.PI * 2 + u * 3;
      p.position.set(
        _targetCenter.x + Math.cos(ang) * 0.32,
        _targetCenter.y - 0.5,
        _targetCenter.z + Math.sin(ang) * 0.32,
      );
      p.scale.set(0.65, Math.max(0.05, surge * (1.8 + i * 0.22)), 0.65);
    }
    this.ring1.visible = true;
    this.ring1.position.set(_targetCenter.x, _targetCenter.y - 0.1, _targetCenter.z);
    this.ring1.scale.setScalar(0.8 + surge * 2.4);
    this.ringMat.opacity = fade * 0.85;

    this.effectLight.position.set(_targetCenter.x, _targetCenter.y + 2.2, _targetCenter.z);
    this.effectLight.intensity = fade * 13.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 2.4 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2;
      const spread = tLocal * (0.65 + (i % 5) * 0.25);
      this.pPos[i3] = _targetCenter.x + Math.cos(ang) * spread;
      this.pPos[i3 + 1] = _targetCenter.y + tLocal * 5.2 - tLocal * tLocal * 2.1;
      this.pPos[i3 + 2] = _targetCenter.z + Math.sin(ang) * spread;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private updateStormBolt(u: number, fade: number) {
    // Crackling jagged lightning arc leaping across the lair in front of the dragon
    const flicker = Math.sin(u * 48) > -0.35 ? 1 : 0.35;
    const jitterSeed = Math.floor(u * 24);
    let prevX = _targetCenter.x - _right.x * 3.2;
    let prevY = _targetCenter.y + 2.8;
    let prevZ = _targetCenter.z - _right.z * 3.2;

    for (let i = 0; i < this.boltSegments.length; i++) {
      const frac = (i + 1) / this.boltSegments.length;
      const j = Math.sin(jitterSeed * 7.3 + i * 4.1) * 0.65;
      const jy = Math.cos(jitterSeed * 5.1 + i * 3.7) * 0.55;
      const nextX = _targetCenter.x + _right.x * (-3.2 + frac * 6.4) + this.anchorForward.x * j;
      const nextY = _targetCenter.y + 2.6 - Math.sin(frac * Math.PI) * 1.1 + jy;
      const nextZ = _targetCenter.z + _right.z * (-3.2 + frac * 6.4) + this.anchorForward.z * j;

      const seg = this.boltSegments[i];
      seg.visible = true;
      seg.position.set((prevX + nextX) * 0.5, (prevY + nextY) * 0.5, (prevZ + nextZ) * 0.5);
      const dx = nextX - prevX;
      const dy = nextY - prevY;
      const dz = nextZ - prevZ;
      const len = Math.hypot(dx, dy, dz);
      seg.scale.set(1.25 * flicker, len, 1.25 * flicker);
      _boltDir.set(dx, dy, dz).normalize();
      seg.quaternion.setFromUnitVectors(_up, _boltDir);

      prevX = nextX;
      prevY = nextY;
      prevZ = nextZ;
    }

    this.boltMat.opacity = fade * flicker;
    this.effectLight.position.set(_targetCenter.x, _targetCenter.y + 2.0, _targetCenter.z);
    this.effectLight.intensity = fade * flicker * 14.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const frac = this.pSeed[i] * 2 - 1;
      this.pPos[i3] = _targetCenter.x + _right.x * frac * 3.2 + Math.sin(u * 20 + i) * 0.45;
      this.pPos[i3 + 1] = _targetCenter.y + 1.8 + Math.cos(u * 18 + i) * 0.9;
      this.pPos[i3 + 2] = _targetCenter.z + _right.z * frac * 3.2 + Math.cos(u * 22 + i) * 0.45;
      this.writeParticleColor(i3, fade * flicker, this.pSeed[i]);
    }
  }

  private updateCorrosiveTide(u: number, fade: number, dragonPos: THREE.Vector3) {
    const easeOut = 1 - Math.pow(1 - u, 2.2);
    this.ring1.visible = true;
    this.ring1.position.set(dragonPos.x, dragonPos.y + 0.14, dragonPos.z);
    this.ring1.scale.setScalar(1.2 + easeOut * 5.0);

    this.ring2.visible = true;
    this.ring2.position.set(dragonPos.x, dragonPos.y + 0.3, dragonPos.z);
    this.ring2.scale.setScalar(0.8 + easeOut * 3.8);
    this.ringMat.opacity = fade * 0.85;

    this.effectLight.position.set(dragonPos.x, dragonPos.y + 1.0, dragonPos.z);
    this.effectLight.intensity = fade * 9.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 1.8 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2;
      const r = 1.0 + easeOut * 4.8 * (0.45 + (i % 5) * 0.14);
      this.pPos[i3] = dragonPos.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = dragonPos.y + 0.08 + Math.sin(tLocal * Math.PI) * 1.85;
      this.pPos[i3 + 2] = dragonPos.z + Math.sin(ang) * r;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private updateFateCrystalOrb(u: number, fade: number) {
    // Fyrnanth: Conjures a luminous floating ice-blue prophetic crystal ball ringed by fate constellations
    const centerY = _targetCenter.y + 1.55;
    const grow = Math.min(1, u / 0.22);
    const smoothGrow = grow * grow * (3 - 2 * grow);

    this.domeMesh.visible = true;
    this.domeMesh.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.domeMesh.scale.setScalar((0.85 + Math.sin(u * Math.PI * 3) * 0.06) * smoothGrow * fade + 0.05);
    this.domeMesh.rotation.set(u * 0.8, u * 1.6, 0);
    this.domeMat.opacity = fade * 0.42;

    this.ring1.visible = true;
    this.ring1.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.ring1.rotation.set(0.55 + u * 2.2, u * 3.4, 0.2);
    this.ring1.scale.setScalar(1.38 * smoothGrow);

    this.ring2.visible = true;
    this.ring2.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.ring2.rotation.set(-0.65, -u * 2.8, u * 1.9);
    this.ring2.scale.setScalar(1.75 * smoothGrow);
    this.ringMat.opacity = fade * 0.88;

    for (let i = 0; i < ORB_COUNT; i++) {
      const o = this.orbs[i];
      o.visible = true;
      const ang = (i / ORB_COUNT) * Math.PI * 2 + u * 4.2;
      const rad = 1.65 * smoothGrow;
      o.position.set(
        _targetCenter.x + Math.cos(ang) * rad,
        centerY + Math.sin(ang * 2 + u * 6) * 0.42,
        _targetCenter.z + Math.sin(ang) * rad,
      );
      o.rotation.set(u * 5 + i, u * 7, i);
      o.scale.setScalar(fade * 0.85);
    }

    this.glowMat.opacity = fade * 0.85;
    this.effectLight.position.set(_targetCenter.x, centerY, _targetCenter.z);
    this.effectLight.intensity = fade * 12.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 1.5 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2 + u * 2.6;
      const r = 0.55 + tLocal * 2.2;
      this.pPos[i3] = _targetCenter.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = centerY - 0.65 + tLocal * 1.9;
      this.pPos[i3 + 2] = _targetCenter.z + Math.sin(ang) * r;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private updateNinefoldConvergence(u: number, fade: number, dragonPos: THREE.Vector3) {
    // Io: Reality-bending Ninefold Disk aura pulsing across all nine hues of dragonkind
    const easeOut = 1 - Math.pow(1 - u, 2.2);
    const centerY = dragonPos.y + 1.6;
    const rad = 1.1 + easeOut * 5.2;

    const hueIdx = Math.floor(u * 18) % _ninefoldColors.length;
    this.effectLight.color.copy(_ninefoldColors[hueIdx]);
    this.domeMat.color.copy(_ninefoldColors[(hueIdx + 2) % _ninefoldColors.length]);
    this.ringMat.color.copy(_ninefoldColors[(hueIdx + 4) % _ninefoldColors.length]);

    this.domeMesh.visible = true;
    this.domeMesh.position.set(dragonPos.x, centerY, dragonPos.z);
    this.domeMesh.scale.setScalar(rad * 0.85);
    this.domeMesh.rotation.y = u * 1.8;
    this.domeMat.opacity = fade * 0.24;

    this.ring1.visible = true;
    this.ring1.position.set(dragonPos.x, centerY, dragonPos.z);
    this.ring1.rotation.set(Math.PI * 0.42, u * 3.2, u * 1.4);
    this.ring1.scale.setScalar(rad * 1.05);

    this.ring2.visible = true;
    this.ring2.position.set(dragonPos.x, centerY, dragonPos.z);
    this.ring2.rotation.set(-Math.PI * 0.35, -u * 2.6, u * 2.2);
    this.ring2.scale.setScalar(rad * 0.92);
    this.ringMat.opacity = fade * 0.9;

    for (let i = 0; i < ORB_COUNT; i++) {
      const o = this.orbs[i];
      o.visible = true;
      const ang = (i / ORB_COUNT) * Math.PI * 2 + u * 5.5;
      const r = 1.6 + easeOut * 3.1;
      o.position.set(
        dragonPos.x + Math.cos(ang) * r,
        centerY + Math.sin(u * 8 + i) * 0.95,
        dragonPos.z + Math.sin(ang) * r,
      );
      o.rotation.set(u * 7, u * 9, i);
      o.scale.setScalar(fade * 1.25);
    }

    this.glowMat.color.copy(_ninefoldColors[(hueIdx + 5) % _ninefoldColors.length]);
    this.glowMat.opacity = fade * 0.92;
    this.effectLight.position.set(dragonPos.x, centerY + 0.6, dragonPos.z);
    this.effectLight.intensity = fade * 14.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 1.8 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2 + u * 3.4;
      const r = 1.2 + tLocal * 5.6;
      this.pPos[i3] = dragonPos.x + Math.cos(ang) * r;
      this.pPos[i3 + 1] = dragonPos.y + 0.25 + Math.sin(tLocal * Math.PI) * 4.1;
      this.pPos[i3 + 2] = dragonPos.z + Math.sin(ang) * r;

      const c = _ninefoldColors[i % _ninefoldColors.length];
      const alpha = Math.sin(tLocal * Math.PI) * fade;
      this.pCol[i3] = c.r * alpha;
      this.pCol[i3 + 1] = c.g * alpha;
      this.pCol[i3 + 2] = c.b * alpha;
    }
  }

  private updateDisintegrationBeam(u: number, fade: number) {
    // Bahamut: Devastating straight blue celestial light beam firing from mouth & disintegrating target into starlight
    const pulse = 0.88 + Math.sin(u * 38) * 0.14;
    const beamLen = 5.4;
    _beamEnd.copy(this.anchorOrigin).addScaledVector(this.anchorForward, beamLen);

    // Align pooled bolt segments cleanly along the straight mouth-to-target laser line
    const segCount = this.boltSegments.length;
    for (let i = 0; i < segCount; i++) {
      const t0 = i / segCount;
      const t1 = (i + 1) / segCount;
      const sx = THREE.MathUtils.lerp(this.anchorOrigin.x, _beamEnd.x, t0);
      const sy = THREE.MathUtils.lerp(this.anchorOrigin.y, _beamEnd.y, t0);
      const sz = THREE.MathUtils.lerp(this.anchorOrigin.z, _beamEnd.z, t0);
      const ex = THREE.MathUtils.lerp(this.anchorOrigin.x, _beamEnd.x, t1);
      const ey = THREE.MathUtils.lerp(this.anchorOrigin.y, _beamEnd.y, t1);
      const ez = THREE.MathUtils.lerp(this.anchorOrigin.z, _beamEnd.z, t1);

      const seg = this.boltSegments[i];
      seg.visible = true;
      seg.position.set((sx + ex) * 0.5, (sy + ey) * 0.5, (sz + ez) * 0.5);
      const dx = ex - sx;
      const dy = ey - sy;
      const dz = ez - sz;
      const len = Math.hypot(dx, dy, dz);
      const radiusScale = (2.15 + (i % 2) * 0.45) * fade * pulse;
      seg.scale.set(radiusScale, len + 0.06, radiusScale);
      _boltDir.set(dx, dy, dz).normalize();
      seg.quaternion.setFromUnitVectors(_up, _boltDir);
    }

    this.boltMat.color.set('#7dd3fc');
    this.boltMat.opacity = fade * 0.96;

    // Concentric celestial shock-rings firing outward along the blue beam
    this.ring1.visible = true;
    this.ring1.position.lerpVectors(this.anchorOrigin, _beamEnd, (u * 2.4) % 1);
    this.ring1.quaternion.setFromUnitVectors(_up, this.anchorForward);
    this.ring1.scale.setScalar((0.65 + ((u * 2.4) % 1) * 1.15) * fade);

    this.ring2.visible = true;
    this.ring2.position.copy(_beamEnd);
    this.ring2.quaternion.setFromUnitVectors(_up, this.anchorForward);
    this.ring2.scale.setScalar((0.8 + u * 2.1) * fade);
    this.ringMat.opacity = fade * 0.88;

    // Disintegrating impact sphere crumbling at beam terminus
    this.targetBlock.visible = u < 0.86;
    this.targetBlock.position.copy(_beamEnd);
    this.targetBlock.rotation.set(u * 5, u * 7, u * 3);
    this.targetBlock.scale.setScalar(Math.max(0.02, (1 - u) * 0.95));

    this.effectLight.position.copy(_beamEnd);
    this.effectLight.intensity = fade * pulse * 15.0;

    // Streaming azure disintegration sparks radiating from beam & impact point
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const tLocal = (u * 2.6 + this.pSeed[i]) % 1;
      const ang = this.pSeed[i] * Math.PI * 2 + u * 6.0;
      const along = (i % 3 === 0) ? tLocal : 0.72 + tLocal * 0.28;
      const spread = (i % 3 === 0) ? 0.38 : 0.2 + tLocal * 2.1;
      const bx = THREE.MathUtils.lerp(this.anchorOrigin.x, _beamEnd.x, along);
      const by = THREE.MathUtils.lerp(this.anchorOrigin.y, _beamEnd.y, along);
      const bz = THREE.MathUtils.lerp(this.anchorOrigin.z, _beamEnd.z, along);
      this.pPos[i3] = bx + Math.cos(ang) * spread;
      this.pPos[i3 + 1] = by + Math.sin(ang * 1.3) * spread;
      this.pPos[i3 + 2] = bz + Math.sin(ang) * spread;
      this.writeParticleColor(i3, Math.sin(tLocal * Math.PI) * fade, tLocal);
    }
  }

  private hideParticles() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.pPos[i * 3 + 1] = -999;
    }
  }

  private writeParticleColor(i3: number, alpha: number, mix: number) {
    _tmpColor.copy(this.secondaryColor).lerp(this.primaryColor, Math.min(1, mix * 1.2));
    this.pCol[i3] = _tmpColor.r * alpha;
    this.pCol[i3 + 1] = _tmpColor.g * alpha;
    this.pCol[i3 + 2] = _tmpColor.b * alpha;
  }

  public dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.particleTex.dispose();
  }
}

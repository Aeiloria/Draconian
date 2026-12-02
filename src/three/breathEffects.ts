import * as THREE from 'three';
import type { DragonVisualProfile } from '../data/dragons';
import { createParticleGlowTexture } from './textures';

const PARTICLE_COUNT = 160;

export class BreathWeaponSystem {
  public readonly group = new THREE.Group();
  private readonly points: THREE.Points;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly texture: THREE.CanvasTexture;
  private readonly mouthLight: THREE.PointLight;

  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly velocities: Float32Array;
  private readonly ages: Float32Array;
  private readonly lifetimes: Float32Array;

  private active = false;
  private activeTimer = 0;
  private duration = 2.6;
  private shape: 'cone' | 'line' = 'cone';
  private primaryColor = new THREE.Color('#ff5511');
  private secondaryColor = new THREE.Color('#ffdd44');
  private readonly tmpColor = new THREE.Color();

  constructor() {
    this.positions = new Float32Array(PARTICLE_COUNT * 3);
    this.colors = new Float32Array(PARTICLE_COUNT * 3);
    this.velocities = new Float32Array(PARTICLE_COUNT * 3);
    this.ages = new Float32Array(PARTICLE_COUNT);
    this.lifetimes = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.ages[i] = 99;
      this.lifetimes[i] = 0.7;
      this.positions[i * 3 + 1] = -999;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.texture = createParticleGlowTexture();
    this.material = new THREE.PointsMaterial({
      size: 0.75,
      map: this.texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.group.add(this.points);

    this.mouthLight = new THREE.PointLight('#ff6622', 0, 9, 1.8);
    this.group.add(this.mouthLight);
  }

  public configure(visual: DragonVisualProfile) {
    this.shape = visual.breathShape;
    this.primaryColor.set(visual.breathColor);
    this.secondaryColor.set(visual.breathSecondaryColor);
    this.mouthLight.color.set(visual.breathColor);
    this.material.size = this.shape === 'line' ? 0.56 : 0.82;
    this.stop();
  }

  public trigger(durationSeconds = 2.6) {
    this.active = true;
    this.activeTimer = durationSeconds;
    this.duration = durationSeconds;
    this.points.visible = true;
    // Stagger initial ages so particles stream smoothly from frame 1
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.ages[i] = -(i / PARTICLE_COUNT) * 0.55;
      this.lifetimes[i] = 0.55 + Math.random() * 0.45;
      this.positions[i * 3 + 1] = -999;
    }
  }

  public stop() {
    this.active = false;
    this.activeTimer = 0;
    this.mouthLight.intensity = 0;
    this.points.visible = false;
  }

  public isFiring(): boolean {
    return this.active;
  }

  public getIntensity(): number {
    if (!this.active) return 0;
    const elapsed = this.duration - this.activeTimer;
    const rampIn = Math.min(elapsed / 0.25, 1);
    const rampOut = Math.min(this.activeTimer / 0.45, 1);
    return Math.max(0, Math.min(rampIn, rampOut));
  }

  public update(delta: number, origin: THREE.Vector3, forward: THREE.Vector3) {
    if (!this.active) return;

    this.activeTimer -= delta;
    const intensity = this.getIntensity();
    this.mouthLight.position.copy(origin);
    this.mouthLight.intensity = intensity * 8.5;

    const spawning = this.activeTimer > 0.45;
    let aliveAny = false;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.ages[i] += delta;
      const age = this.ages[i];
      const life = this.lifetimes[i];
      const i3 = i * 3;

      if (age < 0) {
        this.positions[i3 + 1] = -999;
        aliveAny = true;
        continue;
      }

      if (age >= life) {
        if (spawning) {
          this.ages[i] = 0;
          this.lifetimes[i] = this.shape === 'line' ? 0.38 + Math.random() * 0.22 : 0.55 + Math.random() * 0.4;

          this.positions[i3] = origin.x + (Math.random() - 0.5) * 0.14;
          this.positions[i3 + 1] = origin.y + (Math.random() - 0.5) * 0.12;
          this.positions[i3 + 2] = origin.z + (Math.random() - 0.5) * 0.14;

          const spread = this.shape === 'line' ? 0.12 : 0.58;
          const speed = this.shape === 'line' ? 11.5 + Math.random() * 4.5 : 5.8 + Math.random() * 3.8;
          this.velocities[i3] = (forward.x + (Math.random() - 0.5) * spread) * speed;
          this.velocities[i3 + 1] = (forward.y + (Math.random() - 0.5) * spread * 0.85) * speed;
          this.velocities[i3 + 2] = (forward.z + (Math.random() - 0.5) * spread) * speed;
          aliveAny = true;
        } else {
          this.positions[i3 + 1] = -999;
        }
        continue;
      }

      aliveAny = true;
      const t = age / life;
      // Integrate position with mild turbulence & buoyant lift for cones
      const drag = this.shape === 'line' ? 1 - delta * 0.4 : 1 - delta * 1.1;
      this.velocities[i3] *= drag;
      this.velocities[i3 + 1] = this.velocities[i3 + 1] * drag + (this.shape === 'cone' ? delta * 0.9 : 0);
      this.velocities[i3 + 2] *= drag;

      this.positions[i3] += this.velocities[i3] * delta;
      this.positions[i3 + 1] += this.velocities[i3 + 1] * delta;
      this.positions[i3 + 2] += this.velocities[i3 + 2] * delta;

      // Color gradient: hot bright core -> primary elemental hue -> faded tail
      const fade = Math.sin(Math.min(t, 1) * Math.PI);
      this.tmpColor.copy(this.secondaryColor).lerp(this.primaryColor, Math.min(t * 1.4, 1));
      this.colors[i3] = this.tmpColor.r * fade;
      this.colors[i3 + 1] = this.tmpColor.g * fade;
      this.colors[i3 + 2] = this.tmpColor.b * fade;
    }

    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;

    if (!aliveAny && this.activeTimer <= 0) {
      this.stop();
    }
  }

  public dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
  }
}

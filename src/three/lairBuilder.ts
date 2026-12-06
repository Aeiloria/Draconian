import * as THREE from 'three';
import type { DragonSpec } from '../data/dragons';
import { createLairGroundTextures } from './lairTextures';
import {
  createRestingObject,
  REST_SPOT_POS,
  type RestingObjectAssembly,
} from './restingObjectBuilder';
import { createContactShadowTexture, createParticleGlowTexture } from './textures';

export interface LairAssembly {
  group: THREE.Group;
  restingObject: RestingObjectAssembly;
  update: (elapsed: number, delta: number, restHovered?: boolean, isResting?: boolean) => void;
  dispose: () => void;
}

type UpdatableFn = (elapsed: number, delta: number) => void;

/**
 * Deterministic pseudo-random helper for repeatable, art-directed lair layouts.
 */
function seeded(i: number, salt = 1): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Returns true if angle (radians from +X toward +Z) lies in the front-right
 * Hero camera sightline corridor so tall props don't block the viewer's initial angle.
 */
function isFrontCorridor(angle: number): boolean {
  const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return norm > 0.12 * Math.PI && norm < 0.48 * Math.PI;
}

function isNearRestSpot(x: number, z: number, minDist = 2.45): boolean {
  return Math.hypot(x - REST_SPOT_POS.x, z - REST_SPOT_POS.z) < minDist;
}

export function createDragonLair(spec: DragonSpec, maxAnisotropy: number): LairAssembly {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const updaters: UpdatableFn[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const groundTex = createLairGroundTextures(spec.id, maxAnisotropy);

  // =========================================================================
  // 1. BASE DAIS (top flush at y = 0) & EXTENDED HORIZON TERRAIN
  // =========================================================================
  const isWaterLair = spec.id === 'black' || spec.id === 'bronze' || spec.id === 'topaz';
  const isCloudLair = spec.id === 'silver' || spec.id === 'bahamut';
  const isCrystalLair =
    spec.id === 'white' ||
    spec.id === 'amethyst' ||
    spec.id === 'crystal' ||
    spec.id === 'emerald' ||
    spec.id === 'sapphire' ||
    spec.id === 'fyrnanth';

  // Sculpted central throne dais whose flat top rests cleanly at y = 0
  const daisTopRadius =
    spec.id === 'gold' || spec.id === 'brass' || spec.id === 'io' || spec.id === 'bahamut'
      ? 3.45
      : 3.25;
  const daisGeo = trackGeo(new THREE.CylinderGeometry(daisTopRadius, daisTopRadius + 0.65, 0.58, 32, 3));
  if (
    spec.id !== 'gold' &&
    spec.id !== 'silver' &&
    spec.id !== 'brass' &&
    spec.id !== 'sapphire' &&
    spec.id !== 'io' &&
    spec.id !== 'bahamut'
  ) {
    const pos = daisGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (Math.hypot(x, z) > 0.8) {
        const ang = Math.atan2(z, x);
        const crag = Math.sin(ang * 5) * 0.12 + Math.cos(ang * 9 + 1.1) * 0.07;
        const f = 1 + crag * (y < 0.2 ? 1 : 0.35);
        pos.setX(i, x * f);
        pos.setZ(i, z * f);
      }
    }
    daisGeo.computeVertexNormals();
  }

  const daisColorMap: Record<string, string> = {
    red: '#231e1f',
    blue: '#8c6943',
    green: '#2b3925',
    black: '#212620',
    white: '#96b4ca',
    gold: '#2d2820',
    silver: '#7a8496',
    bronze: '#31383c',
    copper: '#7a442f',
    brass: '#a3814c',
    amethyst: '#261d36',
    crystal: '#8aa5bd',
    emerald: '#182922',
    sapphire: '#1c243b',
    topaz: '#4a4132',
    fyrnanth: '#8eb2cf',
    io: '#161b2e',
    bahamut: '#b4c6db',
  };

  const daisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: daisColorMap[spec.id] || '#2a2b30',
      map:
        spec.id === 'gold' || spec.id === 'silver' || spec.id === 'bahamut'
          ? groundTex.map
          : null,
      roughness:
        spec.id === 'bahamut'
          ? 0.2
          : isCrystalLair
            ? 0.28
            : spec.id === 'gold' || spec.id === 'io'
              ? 0.32
              : 0.82,
      metalness:
        spec.id === 'bahamut'
          ? 0.72
          : spec.id === 'gold' || spec.id === 'silver' || spec.id === 'io'
            ? 0.38
            : isCrystalLair
              ? 0.22
              : 0.08,
    }),
  );
  const daisMesh = new THREE.Mesh(daisGeo, daisMat);
  daisMesh.position.y = -0.29;
  daisMesh.receiveShadow = true;
  daisMesh.castShadow = true;
  group.add(daisMesh);

  // Extended undulating outer terrain / sea / abyssal floor fading into horizon fog
  const outerFloorGeo = trackGeo(new THREE.PlaneGeometry(76, 76, 36, 36));
  outerFloorGeo.rotateX(-Math.PI / 2);
  if (!isWaterLair && !isCloudLair && spec.id !== 'gold') {
    const fPos = outerFloorGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const z = fPos.getZ(i);
      const dist = Math.hypot(x, z);
      if (dist > 4.2) {
        const rise = Math.min((dist - 4.2) / 14, 1);
        const h =
          (Math.sin(x * 0.28) * Math.cos(z * 0.28) * 0.85 +
            Math.sin(x * 0.62 + z * 0.45) * 0.35) *
          rise;
        fPos.setY(i, h);
      }
    }
    outerFloorGeo.computeVertexNormals();
  }

  const outerFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: groundTex.map,
      emissive: groundTex.emissiveMap ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
      emissiveMap: groundTex.emissiveMap || null,
      emissiveIntensity: groundTex.emissiveMap ? 1.15 : 0,
      roughness: isWaterLair ? 0.16 : isCrystalLair ? 0.34 : 0.88,
      metalness: isWaterLair ? 0.32 : spec.id === 'gold' ? 0.28 : 0.08,
    }),
  );
  const outerFloor = new THREE.Mesh(outerFloorGeo, outerFloorMat);
  outerFloor.position.y = isCloudLair ? -2.2 : -0.56;
  outerFloor.receiveShadow = true;
  group.add(outerFloor);

  // Contact shadow grounding directly beneath dragon at y = 0.015
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(5.8, 5.8));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, 0.015, 0.1);
  group.add(shadowPlane);

  // =========================================================================
  // 2. AMBIENT ATMOSPHERIC PARTICLE HELPER
  // =========================================================================
  const particleTex = trackTex(createParticleGlowTexture());
  const addAmbientParticles = (opts: {
    count: number;
    color: string;
    size: number;
    radius: number;
    minY: number;
    maxY: number;
    velY: number;
    swirl: number;
    opacity?: number;
  }) => {
    const pos = new Float32Array(opts.count * 3);
    const phases = new Float32Array(opts.count);
    for (let i = 0; i < opts.count; i++) {
      const r = 2.6 + seeded(i, 2) * opts.radius;
      const a = seeded(i, 3) * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = opts.minY + seeded(i, 4) * (opts.maxY - opts.minY);
      pos[i * 3 + 2] = Math.sin(a) * r;
      phases[i] = seeded(i, 5) * Math.PI * 2;
    }
    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = trackMat(
      new THREE.PointsMaterial({
        color: opts.color,
        size: opts.size,
        map: particleTex,
        transparent: true,
        opacity: opts.opacity ?? 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    );
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    group.add(pts);

    updaters.push((elapsed, delta) => {
      const arr = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < opts.count; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += opts.velY * delta;
        if (opts.velY > 0 && arr[i3 + 1] > opts.maxY) arr[i3 + 1] = opts.minY;
        if (opts.velY < 0 && arr[i3 + 1] < opts.minY) arr[i3 + 1] = opts.maxY;

        const sw = opts.swirl * delta;
        if (sw !== 0) {
          const x = arr[i3];
          const z = arr[i3 + 2];
          const c = Math.cos(sw);
          const s = Math.sin(sw);
          arr[i3] = x * c - z * s + Math.sin(elapsed + phases[i]) * 0.004;
          arr[i3 + 2] = x * s + z * c + Math.cos(elapsed + phases[i]) * 0.004;
        }
      }
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    });
  };

  // =========================================================================
  // 3. BESPOKE PERSONALITY-DRIVEN LAIR ARCHITECTURE PER DRAGON
  // =========================================================================
  const dummy = new THREE.Object3D();

  switch (spec.id) {
    // -----------------------------------------------------------------------
    // 1. RED DRAGON — THE OBSIDIAN CALDERA HOARD
    // Greedy, proud volcanic tyrant atop a gleaming sea of gold coins & magma crags
    // -----------------------------------------------------------------------
    case 'red': {
      const basaltMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1f191a', roughness: 0.88, metalness: 0.12 }),
      );
      const goldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e5ae32', roughness: 0.22, metalness: 0.92 }),
      );
      const rubyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#dc2626',
          emissive: '#7f1d1d',
          emissiveIntensity: 0.7,
          roughness: 0.15,
          metalness: 0.25,
        }),
      );
      const lavaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#ff5a14',
          emissive: '#ff4500',
          emissiveIntensity: 2.2,
          roughness: 0.3,
        }),
      );

      // Glowing magma moat ring around the dais base
      const moatGeo = trackGeo(new THREE.RingGeometry(3.55, 4.9, 48));
      moatGeo.rotateX(-Math.PI / 2);
      const moat = new THREE.Mesh(moatGeo, lavaMat);
      moat.position.y = -0.52;
      group.add(moat);

      // Flickering volcanic magma glow light
      const lavaLight = new THREE.PointLight('#ff5514', 4.5, 18, 1.6);
      lavaLight.position.set(0, 0.8, -1.5);
      group.add(lavaLight);
      updaters.push((t) => {
        lavaLight.intensity = 4.2 + Math.sin(t * 3.8) * 0.75 + Math.cos(t * 7.1) * 0.35;
      });

      // Towering treasure hoard coin mounds encircling the dais rim
      const moundGeo = trackGeo(new THREE.ConeGeometry(1.15, 0.75, 11));
      const moundCount = 12;
      for (let i = 0; i < moundCount; i++) {
        const ang = (i / moundCount) * Math.PI * 2 + 0.2;
        const lowFront = isFrontCorridor(ang);
        const r = lowFront ? 3.55 : 3.4 + seeded(i, 11) * 1.1;
        const m = new THREE.Mesh(moundGeo, goldMat);
        const sc = lowFront ? 0.55 : 0.85 + seeded(i, 12) * 0.75;
        m.position.set(Math.cos(ang) * r, -0.55 + sc * 0.32, Math.sin(ang) * r);
        m.scale.set(sc * 1.25, sc * 0.85, sc * 1.1);
        m.castShadow = true;
        m.receiveShadow = true;
        group.add(m);
      }

      // Instanced gleaming gold treasure coins & rubies strewn around hoard
      const coinGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 8));
      const coinCount = 80;
      const coins = new THREE.InstancedMesh(coinGeo, goldMat, coinCount);
      for (let i = 0; i < coinCount; i++) {
        const ang = seeded(i, 21) * Math.PI * 2;
        const r = 2.65 + seeded(i, 22) * 2.4;
        const onDais = r < 3.25;
        dummy.position.set(
          Math.cos(ang) * r,
          onDais ? 0.015 : -0.5 + seeded(i, 23) * 0.15,
          Math.sin(ang) * r,
        );
        dummy.rotation.set(seeded(i, 24) * 0.5, seeded(i, 25) * Math.PI, seeded(i, 26) * 0.5);
        dummy.scale.setScalar(0.75 + seeded(i, 27) * 0.8);
        dummy.updateMatrix();
        coins.setMatrixAt(i, dummy.matrix);
      }
      coins.instanceMatrix.needsUpdate = true;
      coins.computeBoundingSphere();
      group.add(coins);

      // Ornate plundered treasure chests (multi-part box + curved lid + gold trim + ruby gem)
      const chestBoxGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.42, 0.46));
      const chestLidGeo = trackGeo(new THREE.CylinderGeometry(0.23, 0.23, 0.7, 8, 1, false, 0, Math.PI));
      chestLidGeo.rotateZ(Math.PI / 2);
      const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: '#472515', roughness: 0.78 }));
      const gemGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));

      const chestAngles = [-0.55, 1.9, 3.85];
      chestAngles.forEach((ang, idx) => {
        const chest = new THREE.Group();
        const r = 3.6 + idx * 0.2;
        chest.position.set(Math.cos(ang) * r, -0.35, Math.sin(ang) * r);
        chest.rotation.y = -ang + 0.6;
        const body = new THREE.Mesh(chestBoxGeo, woodMat);
        const lid = new THREE.Mesh(chestLidGeo, goldMat);
        lid.position.y = 0.21;
        const gem = new THREE.Mesh(gemGeo, rubyMat);
        gem.position.set(0.18, 0.36, 0.08);
        chest.add(body, lid, gem);
        group.add(chest);
      });

      // Jagged volcanic basalt caldera crags ringing the perimeter
      const spireGeo = trackGeo(new THREE.ConeGeometry(1.1, 6.2, 6));
      const spireCount = 24;
      const spires = new THREE.InstancedMesh(spireGeo, basaltMat, spireCount);
      for (let i = 0; i < spireCount; i++) {
        const ang = (i / spireCount) * Math.PI * 2;
        const front = isFrontCorridor(ang);
        const r = front ? 12.5 : 7.8 + seeded(i, 31) * 5.2;
        const hScale = front ? 0.35 : 0.75 + seeded(i, 32) * 1.45;
        dummy.position.set(Math.cos(ang) * r, hScale * 2.4 - 0.6, Math.sin(ang) * r);
        dummy.rotation.set((seeded(i, 33) - 0.5) * 0.22, seeded(i, 34) * Math.PI, (seeded(i, 35) - 0.5) * 0.22);
        dummy.scale.set(0.8 + seeded(i, 36) * 0.9, hScale, 0.8 + seeded(i, 37) * 0.9);
        dummy.updateMatrix();
        spires.setMatrixAt(i, dummy.matrix);
      }
      spires.instanceMatrix.needsUpdate = true;
      spires.computeBoundingSphere();
      spires.castShadow = true;
      spires.receiveShadow = true;
      group.add(spires);

      addAmbientParticles({
        count: 90,
        color: '#ff7722',
        size: 0.22,
        radius: 9,
        minY: -0.2,
        maxY: 7.5,
        velY: 0.75,
        swirl: 0.14,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 2. BLUE DRAGON — THE STORM-GLASS SANDSTONE MESA
    // Vain desert sovereign ringed by lightning-fused fulgurite spires & ruins
    // -----------------------------------------------------------------------
    case 'blue': {
      const sandstoneMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#9c784c', roughness: 0.9, metalness: 0.04 }),
      );
      const fulguriteMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#38bdf8',
          emissive: '#0284c7',
          emissiveIntensity: 0.75,
          roughness: 0.14,
          metalness: 0.25,
          clearcoat: 1.0,
        }),
      );

      // Shattered sandstone mesa columns & desert obelisks
      const mesaGeo = trackGeo(new THREE.CylinderGeometry(1.0, 1.45, 5.2, 7));
      const mesaCount = 16;
      const mesas = new THREE.InstancedMesh(mesaGeo, sandstoneMat, mesaCount);
      for (let i = 0; i < mesaCount; i++) {
        const ang = (i / mesaCount) * Math.PI * 2 + 0.15;
        const front = isFrontCorridor(ang);
        const r = front ? 13.5 : 8.2 + seeded(i, 41) * 4.5;
        const hs = front ? 0.3 : 0.65 + seeded(i, 42) * 1.1;
        dummy.position.set(Math.cos(ang) * r, hs * 2.1 - 0.6, Math.sin(ang) * r);
        dummy.rotation.set(0, seeded(i, 43) * Math.PI, (seeded(i, 44) - 0.5) * 0.08);
        dummy.scale.set(0.9 + seeded(i, 45) * 0.7, hs, 0.9 + seeded(i, 46) * 0.7);
        dummy.updateMatrix();
        mesas.setMatrixAt(i, dummy.matrix);
      }
      mesas.instanceMatrix.needsUpdate = true;
      mesas.computeBoundingSphere();
      mesas.castShadow = true;
      group.add(mesas);

      // Jagged lightning-fused fulgurite glass spires around the middle ring
      const fulgSpireGeo = trackGeo(new THREE.ConeGeometry(0.32, 3.2, 5));
      const spireTips: THREE.Vector3[] = [];
      const fulgAngles = [1.8, 2.55, 3.3, 4.15, 5.05, 5.8];
      fulgAngles.forEach((ang, idx) => {
        const r = 5.2 + (idx % 2) * 1.2;
        const h = 2.6 + (idx % 3) * 0.9;
        const spire = new THREE.Group();
        spire.position.set(Math.cos(ang) * r, -0.55, Math.sin(ang) * r);

        const baseRock = new THREE.Mesh(
          trackGeo(new THREE.DodecahedronGeometry(0.75, 0)),
          sandstoneMat,
        );
        baseRock.scale.set(1.2, 0.5, 1.2);
        const glass = new THREE.Mesh(fulgSpireGeo, fulguriteMat);
        glass.position.y = h * 0.45;
        glass.scale.set(1, h / 3.2, 1);
        glass.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.14;
        spire.add(baseRock, glass);
        group.add(spire);
        spireTips.push(new THREE.Vector3(Math.cos(ang) * r, h - 0.4, Math.sin(ang) * r));
      });

      // Crackling animated blue lightning arc line pulsing between two rear fulgurite spires
      const arcPts = 14;
      const arcPositions = new Float32Array(arcPts * 3);
      const arcGeo = trackGeo(new THREE.BufferGeometry());
      arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
      const arcMat = trackMat(
        new THREE.LineBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.9 }),
      );
      const arcLine = new THREE.Line(arcGeo, arcMat);
      group.add(arcLine);

      const stormLight = new THREE.PointLight('#38bdf8', 0, 14, 1.6);
      stormLight.position.set(0, 3.5, -4.5);
      group.add(stormLight);

      updaters.push((elapsed) => {
        const cycle = (elapsed * 0.7) % 1;
        const active = cycle < 0.22;
        arcLine.visible = active;
        stormLight.intensity = active ? 5.5 * (1 - cycle / 0.22) : 0.4;
        if (active) {
          const aIdx = Math.floor(elapsed * 0.7) % (spireTips.length - 1);
          const p0 = spireTips[aIdx];
          const p1 = spireTips[aIdx + 1];
          const arr = arcGeo.attributes.position.array as Float32Array;
          for (let i = 0; i < arcPts; i++) {
            const t = i / (arcPts - 1);
            const jitter = i === 0 || i === arcPts - 1 ? 0 : 0.32;
            arr[i * 3] = THREE.MathUtils.lerp(p0.x, p1.x, t) + (Math.random() - 0.5) * jitter;
            arr[i * 3 + 1] = THREE.MathUtils.lerp(p0.y, p1.y, t) + (Math.random() - 0.5) * jitter;
            arr[i * 3 + 2] = THREE.MathUtils.lerp(p0.z, p1.z, t) + (Math.random() - 0.5) * jitter;
          }
          (arcGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        }
      });

      addAmbientParticles({
        count: 80,
        color: '#d9b57e',
        size: 0.18,
        radius: 10,
        minY: -0.2,
        maxY: 5.5,
        velY: 0.12,
        swirl: 0.28,
        opacity: 0.45,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 3. GREEN DRAGON — THE WHISPERING PRIMEVAL HOLLOW
    // Manipulative forest schemer wrapped in gnarled ancient trees & elven ruins
    // -----------------------------------------------------------------------
    case 'green': {
      const barkMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#33281f', roughness: 0.92, metalness: 0.02 }),
      );
      const canopyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1b4725', roughness: 0.82, metalness: 0.04 }),
      );
      const ruinMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#5b6658', roughness: 0.85, metalness: 0.05 }),
      );

      // Intertwined gnarled tree roots radiating from the dais
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + 0.1;
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ang) * 2.9, -0.1, Math.sin(ang) * 2.9),
          new THREE.Vector3(Math.cos(ang + 0.12) * 4.4, 0.22, Math.sin(ang + 0.12) * 4.4),
          new THREE.Vector3(Math.cos(ang - 0.06) * 6.5, -0.58, Math.sin(ang - 0.06) * 6.5),
        ]);
        const rGeo = trackGeo(new THREE.TubeGeometry(c, 12, 0.19, 7, false));
        const rootMesh = new THREE.Mesh(rGeo, barkMat);
        rootMesh.castShadow = true;
        group.add(rootMesh);
      }

      // Multi-part primeval gnarled trees encircling the hollow
      const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.62, 6.5, 8));
      const foliageGeo = trackGeo(new THREE.DodecahedronGeometry(1.75, 1));
      const treeAngles = [1.75, 2.35, 2.95, 3.65, 4.35, 5.1, 5.85, 0.05];
      treeAngles.forEach((ang, idx) => {
        const r = 7.4 + (idx % 3) * 1.6;
        const tree = new THREE.Group();
        tree.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        const hScale = 0.85 + (idx % 3) * 0.28;

        const trunk = new THREE.Mesh(trunkGeo, barkMat);
        trunk.position.y = 3.1 * hScale;
        trunk.scale.set(1, hScale, 1);
        trunk.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.07;
        trunk.castShadow = true;

        const crown1 = new THREE.Mesh(foliageGeo, canopyMat);
        crown1.position.set(0, 6.2 * hScale, 0);
        crown1.scale.set(1.35, 0.85, 1.35);

        const crown2 = new THREE.Mesh(foliageGeo, canopyMat);
        crown2.position.set(0.95, 5.4 * hScale, 0.55);
        crown2.scale.set(0.9, 0.65, 0.9);

        tree.add(trunk, crown1, crown2);
        group.add(tree);
      });

      // Moss-draped broken elven archway behind the dragon (trophies of fallen woods)
      const archGroup = new THREE.Group();
      archGroup.position.set(-2.4, -0.56, -5.6);
      archGroup.rotation.y = 0.35;
      const pilGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 4.2, 10));
      const pL = new THREE.Mesh(pilGeo, ruinMat);
      pL.position.set(-1.7, 2.1, 0);
      const pR = new THREE.Mesh(pilGeo, ruinMat);
      pR.position.set(1.7, 1.6, 0);
      pR.scale.y = 0.76;
      const archCurve = new THREE.TorusGeometry(1.7, 0.28, 8, 18, Math.PI * 0.72);
      const arch = new THREE.Mesh(trackGeo(archCurve), ruinMat);
      arch.position.set(0, 3.8, 0);
      arch.rotation.z = 0.35;
      archGroup.add(pL, pR, arch);
      group.add(archGroup);

      addAmbientParticles({
        count: 90,
        color: '#6ee787',
        size: 0.26,
        radius: 9.5,
        minY: 0.1,
        maxY: 6.2,
        velY: 0.22,
        swirl: 0.12,
        opacity: 0.65,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 4. BLACK DRAGON — THE SUNKEN ACIDIC NECROPOLIS
    // Sadistic ruin-dweller amid drowned Gothic columns & bubbling vitriol pools
    // -----------------------------------------------------------------------
    case 'black': {
      const ruinStoneMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#2b302b', roughness: 0.85, metalness: 0.08 }),
      );
      const acidMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#84cc16',
          emissive: '#65a30d',
          emissiveIntensity: 1.65,
          roughness: 0.18,
        }),
      );
      const deadwoodMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#211c18', roughness: 0.94 }),
      );

      // Bubbling glowing acid puddles across the swamp water
      const poolGeo = trackGeo(new THREE.CircleGeometry(1.1, 18));
      poolGeo.rotateX(-Math.PI / 2);
      const poolAngles = [-0.6, 1.35, 3.4, 4.65, 5.5];
      poolAngles.forEach((ang, idx) => {
        const r = 4.5 + (idx % 2) * 2.1;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        if (isNearRestSpot(px, pz)) return;
        const pool = new THREE.Mesh(poolGeo, acidMat);
        pool.position.set(px, -0.52, pz);
        pool.scale.setScalar(0.75 + (idx % 3) * 0.35);
        group.add(pool);
      });

      // Sunken crumbling Gothic temple pillars leaning out of the black mire
      const colGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 4.8, 8));
      const plinthGeo = trackGeo(new THREE.BoxGeometry(1.05, 0.35, 1.05));
      const colAngles = [1.85, 2.6, 3.25, 4.05, 4.9, 5.75];
      colAngles.forEach((ang, idx) => {
        const r = 6.2 + (idx % 2) * 1.9;
        const h = 0.55 + (idx % 3) * 0.32;
        const col = new THREE.Group();
        col.position.set(Math.cos(ang) * r, -0.55, Math.sin(ang) * r);
        col.rotation.z = (idx % 2 === 0 ? 1 : -1) * (0.08 + (idx % 3) * 0.05);

        const shaft = new THREE.Mesh(colGeo, ruinStoneMat);
        shaft.position.y = 2.2 * h;
        shaft.scale.y = h;
        shaft.castShadow = true;

        const base = new THREE.Mesh(plinthGeo, ruinStoneMat);
        base.position.y = 0.16;
        col.add(base, shaft);
        group.add(col);
      });

      // Gnarled dead swamp cypress stumps
      const stumpGeo = trackGeo(new THREE.ConeGeometry(0.55, 2.8, 6));
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.4;
        if (isFrontCorridor(ang)) continue;
        const r = 8.4 + seeded(i, 52) * 3.2;
        const stump = new THREE.Mesh(stumpGeo, deadwoodMat);
        stump.position.set(Math.cos(ang) * r, 0.6, Math.sin(ang) * r);
        stump.rotation.set(0.12, i, -0.15);
        group.add(stump);
      }

      const acidLight = new THREE.PointLight('#84cc16', 2.8, 16, 1.6);
      acidLight.position.set(-2, 0.6, -3);
      group.add(acidLight);
      updaters.push((t) => {
        acidLight.intensity = 2.5 + Math.sin(t * 2.7) * 0.5;
      });

      addAmbientParticles({
        count: 85,
        color: '#a3e635',
        size: 0.24,
        radius: 9,
        minY: -0.4,
        maxY: 4.5,
        velY: 0.45,
        swirl: 0.08,
        opacity: 0.68,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 5. WHITE DRAGON — THE GLACIAL TROPHY CAVERN
    // Feral arctic hunter ringed by translucent ice monoliths encasing frozen trophies
    // -----------------------------------------------------------------------
    case 'white': {
      const iceMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#bfe6ff',
          roughness: 0.12,
          metalness: 0.08,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.78,
        }),
      );
      const snowRockMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#d2e2ed', roughness: 0.65, metalness: 0.05 }),
      );
      const trophySteelMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#3b424c', roughness: 0.45, metalness: 0.75 }),
      );

      // Frozen trophy monoliths: tall faceted ice pillars with dark weapons/shields frozen inside!
      const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.78, 4.4, 6));
      const shieldGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 8));
      shieldGeo.rotateX(Math.PI / 2);
      const bladeGeo = trackGeo(new THREE.BoxGeometry(0.12, 1.55, 0.04));

      const monoAngles = [1.85, 2.75, 3.6, 4.55, 5.45];
      monoAngles.forEach((ang, idx) => {
        const r = 6.2 + (idx % 2) * 1.4;
        const monolith = new THREE.Group();
        monolith.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        monolith.rotation.y = -ang;

        const ice = new THREE.Mesh(pillarGeo, iceMat);
        ice.position.y = 2.1;
        ice.scale.set(1, 0.85 + (idx % 3) * 0.22, 1);

        // Encased ancient shield & greatsword silhouette inside the ice
        const shield = new THREE.Mesh(shieldGeo, trophySteelMat);
        shield.position.set(0, 1.85, 0);
        const blade = new THREE.Mesh(bladeGeo, trophySteelMat);
        blade.position.set(0.12, 2.2, 0.04);
        blade.rotation.z = 0.25;

        monolith.add(shield, blade, ice);
        group.add(monolith);
      });

      // Jagged glacial ridge spires ringing the far horizon
      const ridgeGeo = trackGeo(new THREE.ConeGeometry(1.35, 6.8, 5));
      const ridgeCount = 24;
      const ridges = new THREE.InstancedMesh(ridgeGeo, snowRockMat, ridgeCount);
      for (let i = 0; i < ridgeCount; i++) {
        const ang = (i / ridgeCount) * Math.PI * 2;
        const front = isFrontCorridor(ang);
        const r = front ? 14 : 9.2 + seeded(i, 61) * 4.5;
        const hs = front ? 0.32 : 0.75 + seeded(i, 62) * 1.3;
        dummy.position.set(Math.cos(ang) * r, hs * 2.5 - 0.6, Math.sin(ang) * r);
        dummy.rotation.set(0, seeded(i, 63) * Math.PI, (seeded(i, 64) - 0.5) * 0.25);
        dummy.scale.set(0.85 + seeded(i, 65) * 0.7, hs, 0.85 + seeded(i, 66) * 0.7);
        dummy.updateMatrix();
        ridges.setMatrixAt(i, dummy.matrix);
      }
      ridges.instanceMatrix.needsUpdate = true;
      ridges.computeBoundingSphere();
      group.add(ridges);

      // Swirling arctic blizzard snow
      addAmbientParticles({
        count: 130,
        color: '#e0f2fe',
        size: 0.2,
        radius: 11,
        minY: -0.3,
        maxY: 8.5,
        velY: -1.15,
        swirl: 0.48,
        opacity: 0.8,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 6. GOLD DRAGON — THE GILDED LOTUS SANCTUARY
    // Regal, serene marble colonnade, reflection pool & glowing golden braziers
    // -----------------------------------------------------------------------
    case 'gold': {
      const marbleMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#d8d0be', roughness: 0.36, metalness: 0.12 }),
      );
      const gildedMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#dfa834', roughness: 0.2, metalness: 0.92 }),
      );
      const waterMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#1b383e',
          roughness: 0.08,
          metalness: 0.55,
        }),
      );
      const flameMat = trackMat(
        new THREE.MeshBasicMaterial({ color: '#fde047' }),
      );

      // Serene circular golden-trimmed reflection pool encircling the dais
      const poolGeo = trackGeo(new THREE.RingGeometry(3.6, 6.2, 48));
      poolGeo.rotateX(-Math.PI / 2);
      const pool = new THREE.Mesh(poolGeo, waterMat);
      pool.position.y = -0.52;
      group.add(pool);

      const curbGeo = trackGeo(new THREE.TorusGeometry(6.25, 0.16, 8, 48));
      curbGeo.rotateX(Math.PI / 2);
      const curb = new THREE.Mesh(curbGeo, gildedMat);
      curb.position.y = -0.44;
      group.add(curb);

      // Symmetrical sacred colonnade of fluted marble pillars topped with flaming gold braziers
      const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 12));
      const capGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.26, 0.92));
      const bowlGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.22, 0.32, 12));
      const flameGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.65, 8));
      const flames: THREE.Mesh[] = [];

      const pillarAngles = [1.85, 2.38, 2.91, 3.44, 3.97, 4.5, 5.03, 5.56];
      pillarAngles.forEach((ang) => {
        const r = 6.9;
        const col = new THREE.Group();
        col.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);

        const base = new THREE.Mesh(capGeo, gildedMat);
        base.position.y = 0.13;
        const shaft = new THREE.Mesh(shaftGeo, marbleMat);
        shaft.position.y = 2.55;
        shaft.castShadow = true;
        const cap = new THREE.Mesh(capGeo, gildedMat);
        cap.position.y = 4.95;
        const bowl = new THREE.Mesh(bowlGeo, gildedMat);
        bowl.position.y = 5.24;
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.y = 5.65;
        flames.push(flame);

        col.add(base, shaft, cap, bowl, flame);
        group.add(col);
      });

      const sanctuaryLight = new THREE.PointLight('#fbbf24', 3.4, 20, 1.5);
      sanctuaryLight.position.set(0, 5.2, -5.5);
      group.add(sanctuaryLight);

      // Sparkling waterfall curtain & shimmering golden protective mists (compendium p. 83)
      const goldWaterfallMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#fef3c7',
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const goldMistMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#fde68a',
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const rearFall = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 5.4)), goldWaterfallMat);
      rearFall.position.set(0, 2.2, -7.85);
      group.add(rearFall);

      const mistRing = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(8.6, 8.8, 1.35, 32, 1, true)),
        goldMistMat,
      );
      mistRing.position.y = 0.2;
      group.add(mistRing);

      updaters.push((t) => {
        sanctuaryLight.intensity = 3.2 + Math.sin(t * 4.5) * 0.4;
        goldWaterfallMat.opacity = 0.3 + Math.sin(t * 4.2) * 0.07;
        mistRing.rotation.y = t * 0.08;
        flames.forEach((f, idx) => {
          f.scale.y = 0.85 + Math.sin(t * 7 + idx * 1.3) * 0.22;
        });
      });

      addAmbientParticles({
        count: 75,
        color: '#fde68a',
        size: 0.2,
        radius: 8.5,
        minY: 0.2,
        maxY: 6.8,
        velY: 0.32,
        swirl: 0.1,
        opacity: 0.72,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 7. SILVER DRAGON — THE CLOUD-STONE ALPINE CITADEL
    // Noble sky-watcher perched atop an alabaster citadel piercing a sea of clouds
    // -----------------------------------------------------------------------
    case 'silver': {
      const alabasterMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#ced7e3', roughness: 0.38, metalness: 0.25 }),
      );
      const silverTrimMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e2eaf5', roughness: 0.16, metalness: 0.92 }),
      );
      const bannerMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#2b4c7e', roughness: 0.75, side: THREE.DoubleSide }),
      );
      const cloudMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#dce6f2',
          roughness: 0.95,
          metalness: 0.0,
          transparent: true,
          opacity: 0.82,
        }),
      );

      // Sea of billowy 3D clouds drifting below the alpine plateau (InstancedMesh)
      const cloudGeo = trackGeo(new THREE.DodecahedronGeometry(1.65, 1));
      const cloudCount = 46;
      const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
      const cloudSeeds: { ang: number; r: number; y: number; sx: number; sy: number }[] = [];
      for (let i = 0; i < cloudCount; i++) {
        const ang = (i / cloudCount) * Math.PI * 2 + seeded(i, 71) * 0.2;
        const r = 4.6 + seeded(i, 72) * 11.5;
        const y = -1.65 + seeded(i, 73) * 1.1;
        const sx = 1.1 + seeded(i, 74) * 1.4;
        const sy = 0.42 + seeded(i, 75) * 0.32;
        cloudSeeds.push({ ang, r, y, sx, sy });
        dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
        dummy.scale.set(sx, sy, sx * 0.9);
        dummy.rotation.set(0, ang, 0);
        dummy.updateMatrix();
        clouds.setMatrixAt(i, dummy.matrix);
      }
      clouds.instanceMatrix.needsUpdate = true;
      clouds.computeBoundingSphere();
      group.add(clouds);

      // Graceful silver-capped Gothic citadel spires & heraldic banners around rear rim
      const spireBodyGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 4.4, 8));
      const spireRoofGeo = trackGeo(new THREE.ConeGeometry(0.42, 1.9, 8));
      const bannerGeo = trackGeo(new THREE.PlaneGeometry(0.65, 1.85));
      const banners: THREE.Mesh[] = [];

      const citadelAngles = [1.9, 2.75, 3.65, 4.55, 5.45];
      citadelAngles.forEach((ang, idx) => {
        const r = 6.4;
        const tower = new THREE.Group();
        tower.position.set(Math.cos(ang) * r, -1.2, Math.sin(ang) * r);
        tower.rotation.y = -ang + Math.PI / 2;

        const body = new THREE.Mesh(spireBodyGeo, alabasterMat);
        body.position.y = 2.2;
        body.castShadow = true;
        const roof = new THREE.Mesh(spireRoofGeo, silverTrimMat);
        roof.position.y = 5.3;
        const banner = new THREE.Mesh(bannerGeo, bannerMat);
        banner.position.set(0, 3.1, 0.46);
        banners.push(banner);

        tower.add(body, roof, banner);
        group.add(tower);

        // Keep unused idx referenced cleanly
        tower.scale.y = 0.92 + (idx % 2) * 0.16;
      });

      // Curated historical artifact pedestals honoring lost humanoid civilizations (compendium p. 85)
      const relicGoldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e5b94c', roughness: 0.22, metalness: 0.92 }),
      );
      const relicPedGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.4, 1.1, 8));
      const relicLocations: [number, number][] = [
        [4.55, -2.55],
        [-4.55, -3.45],
      ];
      relicLocations.forEach(([rx, rz], idx) => {
        const display = new THREE.Group();
        display.position.set(rx, -0.56, rz);
        const ped = new THREE.Mesh(relicPedGeo, alabasterMat);
        ped.position.y = 0.55;
        display.add(ped);
        if (idx === 0) {
          // Ancient ceremonial chalice
          const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.1, 0.34, 10)), relicGoldMat);
          cup.position.y = 1.3;
          display.add(cup);
        } else {
          // Inscribed ancient marble tablet
          const tab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.56, 0.08)), silverTrimMat);
          tab.position.y = 1.38;
          tab.rotation.y = 0.4;
          display.add(tab);
        }
        group.add(display);
      });

      updaters.push((t) => {
        banners.forEach((b, idx) => {
          b.rotation.x = Math.sin(t * 2.4 + idx) * 0.12;
        });
        for (let i = 0; i < cloudCount; i++) {
          const cs = cloudSeeds[i];
          const a = cs.ang + t * 0.025;
          dummy.position.set(Math.cos(a) * cs.r, cs.y + Math.sin(t * 0.7 + i) * 0.12, Math.sin(a) * cs.r);
          dummy.scale.set(cs.sx, cs.sy, cs.sx * 0.9);
          dummy.rotation.set(0, a, 0);
          dummy.updateMatrix();
          clouds.setMatrixAt(i, dummy.matrix);
        }
        clouds.instanceMatrix.needsUpdate = true;
      });

      addAmbientParticles({
        count: 85,
        color: '#e0f2fe',
        size: 0.18,
        radius: 10,
        minY: -0.5,
        maxY: 7.5,
        velY: -0.25,
        swirl: 0.2,
        opacity: 0.72,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 8. BRONZE DRAGON — THE TEMPEST SEA-STACK GROTTO
    // Maritime guardian perched on hexagonal coastal basalt beside sunken ship ribs
    // -----------------------------------------------------------------------
    case 'bronze': {
      const basaltMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#293035', roughness: 0.78, metalness: 0.14 }),
      );
      const driftwoodMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#4d3a2a', roughness: 0.88 }),
      );
      const bronzeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#b57b3d', roughness: 0.28, metalness: 0.88 }),
      );

      // Cluster of natural hexagonal basalt sea-stack columns rising out of dark surf
      const hexGeo = trackGeo(new THREE.CylinderGeometry(0.65, 0.72, 4.8, 6));
      const hexCount = 34;
      const stacks = new THREE.InstancedMesh(hexGeo, basaltMat, hexCount);
      for (let i = 0; i < hexCount; i++) {
        const ang = (i / hexCount) * Math.PI * 2;
        const front = isFrontCorridor(ang);
        const r = front ? 12.2 : 5.8 + seeded(i, 81) * 5.8;
        const hScale = front ? 0.25 : 0.4 + seeded(i, 82) * 1.15;
        dummy.position.set(Math.cos(ang) * r, hScale * 2.0 - 0.6, Math.sin(ang) * r);
        dummy.rotation.set(0, seeded(i, 83) * Math.PI, 0);
        dummy.scale.set(0.75 + seeded(i, 84) * 0.7, hScale, 0.75 + seeded(i, 85) * 0.7);
        dummy.updateMatrix();
        stacks.setMatrixAt(i, dummy.matrix);
      }
      stacks.instanceMatrix.needsUpdate = true;
      stacks.computeBoundingSphere();
      stacks.castShadow = true;
      group.add(stacks);

      // Salvaged sunken galleon hull ribs emerging from the sea behind the dais
      const wreckGroup = new THREE.Group();
      wreckGroup.position.set(-4.2, -0.58, -4.4);
      wreckGroup.rotation.y = 0.65;
      for (let r = 0; r < 6; r++) {
        const ribCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.3, 0, r * 0.55 - 1.4),
          new THREE.Vector3(-1.1, 1.5, r * 0.55 - 1.4),
          new THREE.Vector3(-0.3, 2.55, r * 0.55 - 1.4),
        ]);
        const rib = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(ribCurve, 8, 0.11, 6, false)),
          driftwoodMat,
        );
        wreckGroup.add(rib);
      }
      // Salvaged monumental antique bronze ship anchor leaning near the dais
      const anchor = new THREE.Group();
      anchor.position.set(3.8, 0.2, -2.9);
      anchor.rotation.set(0.28, -0.5, -0.22);
      const shank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.1, 8)), bronzeMat);
      const stock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.14, 0.14)), bronzeMat);
      stock.position.y = 0.65;
      const fluke = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.65, 0.09, 6, 14, Math.PI)), bronzeMat);
      fluke.position.y = -0.42;
      fluke.rotation.z = Math.PI;
      anchor.add(shank, stock, fluke);
      group.add(wreckGroup, anchor);

      // Surfaced colorful coastal coral reef outcrops & giant deep-sea pearls (compendium pp. 76-77)
      const coralColors = ['#fb7185', '#2dd4bf', '#f97316'];
      const coralBranchGeo = trackGeo(new THREE.ConeGeometry(0.24, 1.15, 6));
      const pearlMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#f8fafc',
          emissive: '#99f6e4',
          emissiveIntensity: 0.35,
          roughness: 0.08,
          metalness: 0.18,
          clearcoat: 1.0,
          iridescence: 0.9,
        }),
      );
      const reefSpots: [number, number][] = [
        [4.8, -1.2],
        [4.2, -4.6],
        [-2.8, -5.6],
        [-5.4, -2.2],
      ];
      reefSpots.forEach(([rx, rz], idx) => {
        if (isNearRestSpot(rx, rz)) return;
        const reef = new THREE.Group();
        reef.position.set(rx, -0.54, rz);
        const cMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: coralColors[idx % coralColors.length],
            roughness: 0.62,
            metalness: 0.08,
          }),
        );
        for (let b = 0; b < 4; b++) {
          const ba = (b / 4) * Math.PI * 2 + idx;
          const branch = new THREE.Mesh(coralBranchGeo, cMat);
          branch.position.set(Math.cos(ba) * 0.32, 0.45, Math.sin(ba) * 0.32);
          branch.rotation.set(Math.sin(ba) * 0.32, ba, -Math.cos(ba) * 0.32);
          branch.scale.setScalar(0.75 + (b % 2) * 0.32);
          reef.add(branch);
        }
        if (idx < 2) {
          const pearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 14)), pearlMat);
          pearl.position.set(0, 0.24, 0);
          reef.add(pearl);
        }
        group.add(reef);
      });

      addAmbientParticles({
        count: 90,
        color: '#99f6e4',
        size: 0.22,
        radius: 10,
        minY: -0.3,
        maxY: 4.5,
        velY: 0.35,
        swirl: 0.32,
        opacity: 0.55,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 9. COPPER DRAGON — THE RED-ROCK TRICKSTER'S AMPHITHEATER
    // Playful canyon bard surrounded by balancing rock hoodoos & turquoise geodes
    // -----------------------------------------------------------------------
    case 'copper': {
      const rockMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#8f4d32', roughness: 0.88, metalness: 0.06 }),
      );
      const rockLightMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#b56c49', roughness: 0.84, metalness: 0.06 }),
      );
      const turquoiseMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#2dd4bf',
          emissive: '#0f766e',
          emissiveIntensity: 0.65,
          roughness: 0.15,
          metalness: 0.22,
          clearcoat: 0.9,
        }),
      );

      // Stepped carved red-rock amphitheater seating rings curving behind the dragon
      for (let tier = 0; tier < 3; tier++) {
        const arcGeo = trackGeo(
          new THREE.TorusGeometry(5.2 + tier * 1.45, 0.42, 6, 28, Math.PI * 1.2),
        );
        arcGeo.rotateX(Math.PI / 2);
        const arc = new THREE.Mesh(arcGeo, tier % 2 === 0 ? rockMat : rockLightMat);
        arc.position.y = -0.35 + tier * 0.58;
        arc.rotation.y = -0.75;
        arc.receiveShadow = true;
        group.add(arc);
      }

      // Whimsical balancing canyon rock hoodoos (narrow pedestal + broad balanced capstone)
      const hoodooAngles = [2.05, 3.05, 4.15, 5.25];
      hoodooAngles.forEach((ang, idx) => {
        const r = 8.4 + (idx % 2) * 1.6;
        const hoodoo = new THREE.Group();
        hoodoo.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        const stem = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.42, 0.82, 3.6, 8)),
          rockMat,
        );
        stem.position.y = 1.8;
        const neck = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 0.9, 8)),
          rockLightMat,
        );
        neck.position.y = 3.9;
        const cap = new THREE.Mesh(
          trackGeo(new THREE.DodecahedronGeometry(1.15, 0)),
          rockLightMat,
        );
        cap.position.set(0.12, 4.75, 0);
        cap.scale.set(1.3, 0.52, 1.15);
        hoodoo.add(stem, neck, cap);
        group.add(hoodoo);
      });

      // Glowing turquoise crystal geode clusters tucked along the canyon amphitheater
      const geodeGeo = trackGeo(new THREE.OctahedronGeometry(0.24, 0));
      geodeGeo.scale(0.65, 1.9, 0.65);
      const geodeCount = 24;
      const geodes = new THREE.InstancedMesh(geodeGeo, turquoiseMat, geodeCount);
      for (let i = 0; i < geodeCount; i++) {
        const ang = (i / geodeCount) * Math.PI * 2;
        const r = 3.7 + seeded(i, 91) * 3.4;
        const gx = Math.cos(ang) * r;
        const gz = Math.sin(ang) * r;
        const blocked = isNearRestSpot(gx, gz);
        dummy.position.set(gx, blocked ? -99 : -0.35 + seeded(i, 92) * 0.4, gz);
        dummy.rotation.set(
          (seeded(i, 93) - 0.5) * 0.7,
          seeded(i, 94) * Math.PI,
          (seeded(i, 95) - 0.5) * 0.7,
        );
        dummy.scale.setScalar(blocked ? 0.001 : 0.65 + seeded(i, 96) * 0.85);
        dummy.updateMatrix();
        geodes.setMatrixAt(i, dummy.matrix);
      }
      geodes.instanceMatrix.needsUpdate = true;
      geodes.computeBoundingSphere();
      group.add(geodes);

      // Rune-warded secret treasure vault doorway carved into rear canyon cliff (compendium p. 79)
      const vaultGroup = new THREE.Group();
      vaultGroup.position.set(-0.6, -0.56, -7.25);
      const vaultFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 3.2, 0.72)), rockMat);
      vaultFrame.position.y = 1.6;
      const vaultDoor = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.75, 2.55, 0.78)),
        trackMat(new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.52, metalness: 0.55 })),
      );
      vaultDoor.position.y = 1.32;
      const wardSeal = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.58, 0.055, 8, 24)), turquoiseMat);
      wardSeal.position.set(0, 1.45, 0.43);
      vaultGroup.add(vaultFrame, vaultDoor, wardSeal);
      group.add(vaultGroup);

      // Friendly bard's guest alcove with golden lute & warm lantern beside amphitheater (compendium p. 79)
      const bardAlcove = new THREE.Group();
      bardAlcove.position.set(4.55, -0.52, -3.55);
      bardAlcove.rotation.y = -0.55;
      const luteMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#dfa442', roughness: 0.34, metalness: 0.65 }),
      );
      const lanternGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: '#fde68a' }));
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.42, 0.62)), rockLightMat);
      bench.position.y = 0.21;
      const luteBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 10, 10)), luteMat);
      luteBody.scale.set(0.9, 1.2, 0.55);
      luteBody.position.set(-0.22, 0.62, 0.14);
      luteBody.rotation.z = -0.25;
      const luteNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.65, 6)), luteMat);
      luteNeck.position.set(-0.1, 1.08, 0.14);
      luteNeck.rotation.z = -0.25;
      const lantern = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.16, 0)), lanternGlowMat);
      lantern.position.set(0.42, 0.62, 0);
      bardAlcove.add(bench, luteBody, luteNeck, lantern);
      group.add(bardAlcove);

      addAmbientParticles({
        count: 70,
        color: '#fdba74',
        size: 0.18,
        radius: 9,
        minY: 0.2,
        maxY: 6.0,
        velY: 0.18,
        swirl: 0.16,
        opacity: 0.58,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 10. BRASS DRAGON — THE SUN-DIAL OASIS PAVILION
    // Gregarious sun-loving storyteller with giant brass sundial ring & desert palms
    // -----------------------------------------------------------------------
    case 'brass': {
      const brassMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#d4ac4e', roughness: 0.24, metalness: 0.88 }),
      );
      const oasisMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1a6b6e', roughness: 0.1, metalness: 0.45 }),
      );
      const palmTrunkMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#6b4c32', roughness: 0.9 }),
      );
      const frondMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#3b6e34', roughness: 0.72, side: THREE.DoubleSide }),
      );
      const sandstoneMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#c49d64', roughness: 0.85 }),
      );

      // Giant inlaid brass astrolabe / sundial ring around the dais
      const dialRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(3.75, 0.09, 8, 48)),
        brassMat,
      );
      dialRing.rotation.x = Math.PI / 2;
      dialRing.position.y = -0.45;
      group.add(dialRing);

      // Shimmering emerald oasis pool curving along the flank
      const oasisGeo = trackGeo(new THREE.CircleGeometry(3.2, 24));
      oasisGeo.rotateX(-Math.PI / 2);
      const oasis = new THREE.Mesh(oasisGeo, oasisMat);
      oasis.position.set(-4.6, -0.52, -2.4);
      oasis.scale.set(1.25, 1, 0.85);
      group.add(oasis);

      // Sculpted desert palm trees arching around the oasis
      const palmPositions = [
        [-6.6, -3.8],
        [-5.8, 0.4],
        [-2.2, -6.2],
        [4.8, -5.6],
        [6.8, -2.4],
      ];
      const frondGeo = trackGeo(new THREE.ConeGeometry(0.45, 2.2, 4));
      frondGeo.scale(1, 1, 0.18);
      palmPositions.forEach(([px, pz], idx) => {
        const palm = new THREE.Group();
        palm.position.set(px, -0.56, pz);
        const h = 4.6 + (idx % 3) * 0.9;
        const leanX = -px * 0.12;
        const leanZ = -pz * 0.12;
        const trunkCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(leanX * 0.4, h * 0.55, leanZ * 0.4),
          new THREE.Vector3(leanX, h, leanZ),
        ]);
        const trunk = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(trunkCurve, 10, 0.18, 7, false)),
          palmTrunkMat,
        );
        trunk.castShadow = true;
        palm.add(trunk);

        const crown = new THREE.Group();
        crown.position.set(leanX, h, leanZ);
        for (let f = 0; f < 7; f++) {
          const ang = (f / 7) * Math.PI * 2;
          const frond = new THREE.Mesh(frondGeo, frondMat);
          frond.position.set(Math.cos(ang) * 0.95, -0.15, Math.sin(ang) * 0.95);
          frond.rotation.set(0, -ang, -1.15);
          crown.add(frond);
        }
        palm.add(crown);
        group.add(palm);
      });

      // Sunlit desert arch pavilion backdrop
      const archPillarGeo = trackGeo(new THREE.BoxGeometry(0.55, 4.2, 0.55));
      const archBeamGeo = trackGeo(new THREE.BoxGeometry(4.4, 0.45, 0.72));
      const pavilion = new THREE.Group();
      pavilion.position.set(0.8, -0.56, -6.8);
      const leftP = new THREE.Mesh(archPillarGeo, sandstoneMat);
      leftP.position.set(-1.8, 2.1, 0);
      const rightP = new THREE.Mesh(archPillarGeo, sandstoneMat);
      rightP.position.set(1.8, 2.1, 0);
      const beam = new THREE.Mesh(archBeamGeo, brassMat);
      beam.position.set(0, 4.3, 0);
      pavilion.add(leftP, rightP, beam);
      group.add(pavilion);

      // Ceiling-oculus golden sunlight shafts & glinting sand-buried treasure mounds (compendium pp. 74-75)
      const sunShaftMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#fde68a',
          transparent: true,
          opacity: 0.13,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.85, 2.35, 11.5, 16, 1, true));
      const shaft1 = new THREE.Mesh(shaftGeo, sunShaftMat);
      shaft1.position.set(-1.6, 5.1, -1.8);
      shaft1.rotation.set(0.18, 0, -0.28);
      const shaft2 = new THREE.Mesh(shaftGeo, sunShaftMat);
      shaft2.position.set(2.4, 5.3, -2.6);
      shaft2.rotation.set(0.14, 0, -0.24);
      shaft2.scale.setScalar(0.8);
      group.add(shaft1, shaft2);

      // Subtle glinting coins/chalices half-buried in outer desert sand mounds
      const buriedMoundGeo = trackGeo(new THREE.ConeGeometry(1.35, 0.72, 10));
      const buriedSpots: [number, number][] = [
        [5.2, -4.1],
        [-5.6, -5.2],
      ];
      buriedSpots.forEach(([mx, mz]) => {
        const mound = new THREE.Mesh(buriedMoundGeo, sandstoneMat);
        mound.position.set(mx, -0.24, mz);
        group.add(mound);
        for (let k = 0; k < 5; k++) {
          const glint = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.12, 0)), brassMat);
          glint.position.set(mx + Math.cos(k * 1.4) * 0.55, -0.05 + (k % 2) * 0.14, mz + Math.sin(k * 1.4) * 0.55);
          group.add(glint);
        }
      });

      addAmbientParticles({
        count: 75,
        color: '#fde047',
        size: 0.2,
        radius: 9.5,
        minY: 0.1,
        maxY: 6.2,
        velY: 0.26,
        swirl: 0.12,
        opacity: 0.62,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 11. AMETHYST DRAGON — THE SINGULARITY GRAVITY SPIRE
    // Cosmic philosopher ringed by levitating basalt chunks & rotating planar orrery
    // -----------------------------------------------------------------------
    case 'amethyst': {
      const obsidianMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1b1629', roughness: 0.65, metalness: 0.25 }),
      );
      const amethystMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#a855f7',
          emissive: '#581c87',
          emissiveIntensity: 0.75,
          roughness: 0.1,
          metalness: 0.25,
          clearcoat: 1.0,
          iridescence: 0.75,
        }),
      );
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#d8b4fe',
          emissive: '#9333ea',
          emissiveIntensity: 0.9,
          roughness: 0.2,
          metalness: 0.8,
        }),
      );

      // Giant rotating cosmic planar orrery behind the dragon
      const orrery = new THREE.Group();
      orrery.position.set(0, 3.6, -6.4);
      const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.2, 0.06, 8, 48)), ringMat);
      const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.3, 0.05, 8, 42)), ringMat);
      const core = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.65, 0)), amethystMat);
      orrery.add(ring1, ring2, core);
      group.add(orrery);

      // Levitating fractured rock & amethyst crystal obelisks defying gravity around the lair
      const floaters: { group: THREE.Group; baseY: number; phase: number; r: number; ang: number }[] = [];
      const rockGeo = trackGeo(new THREE.DodecahedronGeometry(0.7, 0));
      const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.38, 0));
      shardGeo.scale(0.65, 2.6, 0.65);

      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + 0.18;
        if (isFrontCorridor(ang)) continue;
        const r = 5.4 + (i % 3) * 1.45;
        const fg = new THREE.Group();
        const baseY = 1.1 + (i % 4) * 0.85;
        fg.position.set(Math.cos(ang) * r, baseY, Math.sin(ang) * r);
        const stone = new THREE.Mesh(rockGeo, obsidianMat);
        stone.scale.set(1.1, 0.75, 1.0);
        const gem = new THREE.Mesh(shardGeo, amethystMat);
        gem.position.y = 0.95;
        fg.add(stone, gem);
        group.add(fg);
        floaters.push({ group: fg, baseY, phase: i * 0.9, r, ang });
      }

      // Secluded crystalline lake pool & cascading waterfall ledge (compendium pp. 54-57)
      const lakeMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#1f546b',
          emissive: '#1e1b4b',
          emissiveIntensity: 0.35,
          roughness: 0.08,
          metalness: 0.45,
          clearcoat: 1.0,
        }),
      );
      const waterfallMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#a5f3fc',
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const lakePoolGeo = trackGeo(new THREE.RingGeometry(3.85, 7.2, 40, 1, Math.PI * 0.72, Math.PI * 1.48));
      lakePoolGeo.rotateX(-Math.PI / 2);
      const lakePool = new THREE.Mesh(lakePoolGeo, lakeMat);
      lakePool.position.y = -0.52;
      group.add(lakePool);

      // Cliff ledge & shimmering waterfall curtain behind the rear crystal shore
      const cliffGeo = trackGeo(new THREE.CylinderGeometry(2.4, 3.1, 4.2, 7));
      const cliff = new THREE.Mesh(cliffGeo, obsidianMat);
      cliff.position.set(4.9, 1.5, -5.8);
      cliff.rotation.y = -0.5;
      cliff.castShadow = true;
      group.add(cliff);

      const fallGeo = trackGeo(new THREE.PlaneGeometry(1.55, 4.1));
      const waterfall = new THREE.Mesh(fallGeo, waterfallMat);
      waterfall.position.set(3.85, 1.45, -4.45);
      waterfall.rotation.y = -0.68;
      group.add(waterfall);

      const foamGeo = trackGeo(new THREE.RingGeometry(0.35, 1.15, 20));
      foamGeo.rotateX(-Math.PI / 2);
      const foam = new THREE.Mesh(foamGeo, waterfallMat);
      foam.position.set(3.55, -0.49, -4.15);
      group.add(foam);

      updaters.push((t) => {
        ring1.rotation.x = t * 0.25;
        ring1.rotation.y = t * 0.35;
        ring2.rotation.y = -t * 0.48;
        ring2.rotation.z = t * 0.22;
        core.rotation.y = t * 0.6;
        waterfallMat.opacity = 0.44 + Math.sin(t * 5.2) * 0.1;
        foam.scale.setScalar(0.92 + Math.sin(t * 4.5) * 0.12);
        for (const f of floaters) {
          f.group.position.y = f.baseY + Math.sin(t * 1.3 + f.phase) * 0.32;
          f.group.rotation.y = t * 0.3 + f.phase;
        }
      });

      addAmbientParticles({
        count: 95,
        color: '#d8b4fe',
        size: 0.22,
        radius: 10,
        minY: -0.3,
        maxY: 7.8,
        velY: 0.42,
        swirl: 0.22,
        opacity: 0.78,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 12. CRYSTAL DRAGON — THE AURORA QUARTZ OBSERVATORY
    // Stargazer terrace with towering quartz prism pillars & overhead aurora arcs
    // -----------------------------------------------------------------------
    case 'crystal': {
      const prismMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#e0f2fe',
          emissive: '#38bdf8',
          emissiveIntensity: 0.32,
          roughness: 0.06,
          metalness: 0.2,
          clearcoat: 1.0,
          iridescence: 1.0,
          transparent: true,
          opacity: 0.85,
        }),
      );
      const auroraMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#f0abfc',
          transparent: true,
          opacity: 0.26,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );

      // Ring of tall hexagonal faceted quartz observatory prisms
      const prismGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.58, 5.2, 6));
      const prismAngles = [1.8, 2.45, 3.1, 3.75, 4.4, 5.05, 5.7];
      prismAngles.forEach((ang, idx) => {
        const r = 6.2 + (idx % 2) * 1.4;
        const h = 0.72 + (idx % 3) * 0.28;
        const p = new THREE.Mesh(prismGeo, prismMat);
        p.position.set(Math.cos(ang) * r, h * 2.2 - 0.56, Math.sin(ang) * r);
        p.scale.set(1, h, 1);
        p.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.1;
        group.add(p);
      });

      // Shimmering translucent aurora ribbons arcing overhead
      const ribbon1Geo = trackGeo(new THREE.TorusGeometry(6.8, 0.45, 6, 36, Math.PI * 0.9));
      const ribbon1 = new THREE.Mesh(ribbon1Geo, auroraMat);
      ribbon1.position.set(0, 4.6, -4.5);
      ribbon1.rotation.set(0.28, 0.15, 0.1);
      ribbon1.scale.set(1.2, 0.6, 0.35);
      group.add(ribbon1);

      const starRingMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#fef08a',
          emissive: '#facc15',
          emissiveIntensity: 0.8,
          roughness: 0.15,
          metalness: 0.8,
        }),
      );
      const astrolabe = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.4, 0.04, 6, 48)), starRingMat);
      astrolabe.position.set(0, 5.2, -3.2);
      astrolabe.rotation.x = Math.PI * 0.36;
      group.add(astrolabe);

      // Sculpted glittering ice-and-snow castle battlements & starlit archways (compendium p. 59)
      const castleIceMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#e8f6ff',
          emissive: '#60a5fa',
          emissiveIntensity: 0.22,
          roughness: 0.12,
          metalness: 0.15,
          clearcoat: 1.0,
          iridescence: 0.85,
        }),
      );
      const turretGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.56, 3.8, 8));
      const spireCapGeo = trackGeo(new THREE.ConeGeometry(0.54, 1.9, 8));
      const merlonGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.52, 0.36));
      const wallSpanGeo = trackGeo(new THREE.BoxGeometry(2.5, 1.65, 0.42));

      const castleAngles = [2.15, 3.15, 4.15, 5.15];
      castleAngles.forEach((ang, idx) => {
        const r = 7.45;
        const keep = new THREE.Group();
        keep.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        keep.rotation.y = -ang + Math.PI / 2;

        const turret = new THREE.Mesh(turretGeo, castleIceMat);
        turret.position.y = 1.9;
        turret.castShadow = true;
        const spire = new THREE.Mesh(spireCapGeo, prismMat);
        spire.position.y = 4.75;
        keep.add(turret, spire);

        if (idx < castleAngles.length - 1) {
          const wall = new THREE.Mesh(wallSpanGeo, castleIceMat);
          wall.position.set(1.5, 0.82, 0);
          keep.add(wall);
          for (let m = 0; m < 3; m++) {
            const merlon = new THREE.Mesh(merlonGeo, castleIceMat);
            merlon.position.set(0.75 + m * 0.75, 1.88, 0);
            keep.add(merlon);
          }
        }
        group.add(keep);
      });

      updaters.push((t) => {
        astrolabe.rotation.z = t * 0.18;
        ribbon1.position.y = 4.6 + Math.sin(t * 0.85) * 0.35;
      });

      addAmbientParticles({
        count: 110,
        color: '#fef9c3',
        size: 0.22,
        radius: 10.5,
        minY: 0.1,
        maxY: 8.2,
        velY: 0.16,
        swirl: 0.15,
        opacity: 0.85,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 13. EMERALD DRAGON — THE HIDDEN JADE-OBSIDIAN ARCHIVE
    // Reclusive historian surrounded by rune-etched basalt library tablets & floating jade sentinels
    // -----------------------------------------------------------------------
    case 'emerald': {
      const obsidianMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#141c18', roughness: 0.55, metalness: 0.25 }),
      );
      const jadeMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#10b981',
          emissive: '#059669',
          emissiveIntensity: 0.85,
          roughness: 0.12,
          metalness: 0.25,
          clearcoat: 1.0,
        }),
      );

      // Tall monolithic basalt archive tablets inlaid with glowing emerald rune-strips
      const tabletGeo = trackGeo(new THREE.BoxGeometry(1.15, 4.4, 0.36));
      const runeStripGeo = trackGeo(new THREE.BoxGeometry(0.14, 3.3, 0.4));
      const tabletAngles = [1.9, 2.55, 3.2, 3.85, 4.5, 5.15, 5.8];
      tabletAngles.forEach((ang, idx) => {
        const r = 6.5 + (idx % 2) * 1.2;
        const tab = new THREE.Group();
        tab.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        tab.rotation.y = -ang + Math.PI / 2;

        const stone = new THREE.Mesh(tabletGeo, obsidianMat);
        stone.position.y = 2.15;
        stone.castShadow = true;
        const stripL = new THREE.Mesh(runeStripGeo, jadeMat);
        stripL.position.set(-0.24, 2.2, 0);
        const stripR = new THREE.Mesh(runeStripGeo, jadeMat);
        stripR.position.set(0.24, 2.2, 0);
        tab.add(stone, stripL, stripR);
        group.add(tab);
      });

      // Orbiting floating emerald sentinel crystals patrolling the archive perimeter
      const sentinels: { mesh: THREE.Mesh; ang: number; r: number; baseY: number }[] = [];
      const sentGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
      sentGeo.scale(0.6, 2.1, 0.6);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(sentGeo, jadeMat);
        group.add(m);
        sentinels.push({ mesh: m, ang, r: 4.8, baseY: 2.2 + (i % 2) * 0.9 });
      }

      // Warm volcanic lava channels & raw emerald gemstone veins (compendium pp. 60-61)
      const volcanicLavaMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#ff6b1a',
        }),
      );
      const greenEmberMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#4ade80',
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );

      // Twisted lava fissures snaking behind and around the subterranean cavern
      for (let v = 0; v < 4; v++) {
        const ang = 2.05 + v * 1.1;
        const veinCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ang) * 3.7, -0.52, Math.sin(ang) * 3.7),
          new THREE.Vector3(Math.cos(ang + 0.14) * 5.6, -0.52, Math.sin(ang + 0.14) * 5.6),
          new THREE.Vector3(Math.cos(ang - 0.1) * 8.2, -0.52, Math.sin(ang - 0.1) * 8.2),
        ]);
        const veinMesh = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(veinCurve, 12, 0.19, 6, false)),
          volcanicLavaMat,
        );
        veinMesh.scale.y = 0.22;
        group.add(veinMesh);
      }

      // Dancing green flame embers hovering beside the archive tablets
      const emberGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
      const dancingEmbers: { mesh: THREE.Mesh; bx: number; bz: number; phase: number }[] = [];
      [2.25, 3.55, 4.85].forEach((ang, idx) => {
        const ex = Math.cos(ang) * 5.5;
        const ez = Math.sin(ang) * 5.5;
        const em = new THREE.Mesh(emberGeo, greenEmberMat);
        em.position.set(ex, 1.5, ez);
        group.add(em);
        dancingEmbers.push({ mesh: em, bx: ex, bz: ez, phase: idx * 2.1 });
      });

      const volcanicGlow = new THREE.PointLight('#ff6b1a', 2.2, 16, 1.6);
      volcanicGlow.position.set(0, 0.5, -5.2);
      group.add(volcanicGlow);

      updaters.push((t) => {
        volcanicGlow.intensity = 2.0 + Math.sin(t * 3.6) * 0.4;
        for (const s of sentinels) {
          const a = s.ang + t * 0.22;
          s.mesh.position.set(
            Math.cos(a) * s.r,
            s.baseY + Math.sin(t * 2 + s.ang) * 0.25,
            Math.sin(a) * s.r,
          );
          s.mesh.rotation.y = -a;
        }
        for (const em of dancingEmbers) {
          em.mesh.position.set(
            em.bx + Math.sin(t * 2.6 + em.phase) * 0.42,
            1.6 + Math.cos(t * 3.1 + em.phase) * 0.45,
            em.bz + Math.cos(t * 2.2 + em.phase) * 0.42,
          );
          em.mesh.rotation.y = t * 3.2;
        }
      });

      addAmbientParticles({
        count: 85,
        color: '#34d399',
        size: 0.22,
        radius: 9.5,
        minY: 0.1,
        maxY: 6.8,
        velY: 0.24,
        swirl: 0.18,
        opacity: 0.72,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 14. SAPPHIRE DRAGON — THE UNDERDARK TACTICAL BASTION
    // Militaristic strategist surrounded by angular sapphire ramparts & giant war-spear trophies
    // -----------------------------------------------------------------------
    case 'sapphire': {
      const slateMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1b2236', roughness: 0.62, metalness: 0.35 }),
      );
      const sapphireMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#3b82f6',
          emissive: '#1d4ed8',
          emissiveIntensity: 0.8,
          roughness: 0.12,
          metalness: 0.3,
          clearcoat: 1.0,
        }),
      );
      const steelMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#8fa1c2', roughness: 0.25, metalness: 0.9 }),
      );

      // Glowing blue holographic/psionic tactical command ring inlaid around the dais
      const cmdRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(3.65, 0.055, 8, 6)),
        sapphireMat,
      );
      cmdRing.rotation.x = Math.PI / 2;
      cmdRing.position.y = -0.02;
      group.add(cmdRing);

      // Fortified angular bastion rampart walls + monumental war-spear trophies
      const wallGeo = trackGeo(new THREE.BoxGeometry(2.2, 2.8, 0.65));
      const spearShaftGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 5.4, 8));
      const spearTipGeo = trackGeo(new THREE.ConeGeometry(0.22, 1.05, 4));

      const bastionAngles = [1.95, 2.8, 3.65, 4.5, 5.35];
      bastionAngles.forEach((ang) => {
        const r = 6.8;
        const fort = new THREE.Group();
        fort.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        fort.rotation.y = -ang + Math.PI / 2;

        const wall = new THREE.Mesh(wallGeo, slateMat);
        wall.position.y = 1.4;
        wall.castShadow = true;

        // Crossed ceremonial war-spears mounted behind each rampart
        for (const s of [-1, 1]) {
          const spear = new THREE.Group();
          spear.position.set(s * 0.4, 2.7, -0.35);
          spear.rotation.z = s * 0.32;
          const shaft = new THREE.Mesh(spearShaftGeo, steelMat);
          const tip = new THREE.Mesh(spearTipGeo, sapphireMat);
          tip.position.y = 3.1;
          spear.add(shaft, tip);
          fort.add(spear);
        }

        fort.add(wall);
        group.add(fort);
      });

      // Glistening giant spiderweb silk canopies & curated shield trophies (compendium pp. 64-65)
      const silkMat = trackMat(
        new THREE.LineBasicMaterial({
          color: '#cbd5e1',
          transparent: true,
          opacity: 0.36,
        }),
      );
      const shieldGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.38, 0.08, 6));
      shieldGeo.rotateX(Math.PI / 2);

      for (let i = 0; i < bastionAngles.length - 1; i++) {
        const a1 = bastionAngles[i];
        const a2 = bastionAngles[i + 1];
        const r = 6.8;
        const p1 = new THREE.Vector3(Math.cos(a1) * r, 2.55, Math.sin(a1) * r);
        const p2 = new THREE.Vector3(Math.cos(a2) * r, 2.55, Math.sin(a2) * r);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y = 1.65;

        const webPts: THREE.Vector3[] = [];
        // Radial anchor strands + concentric silk arcs
        webPts.push(p1, mid, p2, mid, new THREE.Vector3(mid.x, 0.1, mid.z), mid);
        for (let ring = 1; ring <= 3; ring++) {
          const frac = ring / 3.2;
          const q1 = mid.clone().lerp(p1, frac);
          const q2 = mid.clone().lerp(p2, frac);
          const sag = q1.clone().add(q2).multiplyScalar(0.5);
          sag.y -= 0.18 * frac;
          webPts.push(q1, sag, sag, q2);
        }
        const webGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(webPts));
        group.add(new THREE.LineSegments(webGeo, silkMat));
      }

      // Mounted military shields along the front face of each sapphire rampart
      bastionAngles.forEach((ang) => {
        const r = 6.38;
        const shield = new THREE.Mesh(shieldGeo, steelMat);
        shield.position.set(Math.cos(ang) * r, 1.05, Math.sin(ang) * r);
        shield.rotation.y = -ang + Math.PI / 2;
        group.add(shield);
      });

      const sonicRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(4.2, 0.03, 6, 48)),
        sapphireMat,
      );
      sonicRing.rotation.x = Math.PI / 2;
      sonicRing.position.y = 0.05;
      group.add(sonicRing);

      updaters.push((t) => {
        const pulse = (t * 0.45) % 1;
        sonicRing.scale.setScalar(0.85 + pulse * 1.4);
        sonicRing.position.y = 0.05 + pulse * 0.35;
      });

      addAmbientParticles({
        count: 80,
        color: '#60a5fa',
        size: 0.2,
        radius: 9.5,
        minY: 0.1,
        maxY: 6.5,
        velY: 0.28,
        swirl: 0.24,
        opacity: 0.72,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 15. TOPAZ DRAGON — THE ENTROPY SEA-CAVE OSSUARY
    // Solitary coastal mystic amidst eroded limestone arches & jagged amber crystal clusters
    // -----------------------------------------------------------------------
    case 'topaz': {
      const limestoneMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#6b604e', roughness: 0.9, metalness: 0.05 }),
      );
      const topazMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#f59e0b',
          emissive: '#92400e',
          emissiveIntensity: 0.72,
          roughness: 0.14,
          metalness: 0.28,
          clearcoat: 1.0,
        }),
      );

      // Weathered coastal sea-cave stone arches framing the ossuary
      const archAngles = [2.2, 3.6, 5.1];
      archAngles.forEach((ang, idx) => {
        const r = 7.4 + (idx % 2) * 1.2;
        const archCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.1, -0.6, 0),
          new THREE.Vector3(-1.4, 3.2, 0.2),
          new THREE.Vector3(0, 4.4, 0),
          new THREE.Vector3(1.5, 2.8, -0.2),
          new THREE.Vector3(2.2, -0.6, 0),
        ]);
        const archGeo = trackGeo(new THREE.TubeGeometry(archCurve, 16, 0.48, 7, false));
        const arch = new THREE.Mesh(archGeo, limestoneMat);
        arch.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
        arch.rotation.y = -ang + Math.PI / 2;
        arch.castShadow = true;
        group.add(arch);
      });

      // Jagged asymmetric amber-topaz crystal clusters erupting from coastal ledges
      const clusterGeo = trackGeo(new THREE.ConeGeometry(0.32, 2.4, 5));
      const clusterCount = 32;
      const clusters = new THREE.InstancedMesh(clusterGeo, topazMat, clusterCount);
      for (let i = 0; i < clusterCount; i++) {
        const ang = (i / clusterCount) * Math.PI * 2;
        const front = isFrontCorridor(ang);
        const r = front ? 9.5 : 4.4 + seeded(i, 101) * 4.6;
        const cx = Math.cos(ang) * r;
        const cz = Math.sin(ang) * r;
        const blocked = isNearRestSpot(cx, cz);
        const sc = blocked ? 0.001 : front ? 0.4 : 0.65 + seeded(i, 102) * 1.15;
        dummy.position.set(cx, blocked ? -99 : sc * 0.85 - 0.56, cz);
        dummy.rotation.set(
          (seeded(i, 103) - 0.5) * 0.65,
          seeded(i, 104) * Math.PI,
          (seeded(i, 105) - 0.5) * 0.65,
        );
        dummy.scale.set(sc * 0.8, sc, sc * 0.8);
        dummy.updateMatrix();
        clusters.setMatrixAt(i, dummy.matrix);
      }
      clusters.instanceMatrix.needsUpdate = true;
      clusters.computeBoundingSphere();
      group.add(clusters);

      // Outer coastal saltwater barrier channel keeping the inner sea-cave completely dry (compendium p. 67)
      const seaBarrierMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#164654',
          emissive: '#0c2730',
          emissiveIntensity: 0.28,
          roughness: 0.1,
          metalness: 0.48,
          clearcoat: 0.9,
        }),
      );
      const moatGeo = trackGeo(new THREE.RingGeometry(8.2, 13.8, 48));
      moatGeo.rotateX(-Math.PI / 2);
      const seaMoat = new THREE.Mesh(moatGeo, seaBarrierMat);
      seaMoat.position.y = -0.53;
      group.add(seaMoat);

      // Dry inner stone curb separating the dry ossuary floor from the outer tidal water
      const dryCurbGeo = trackGeo(new THREE.TorusGeometry(8.25, 0.24, 7, 42));
      dryCurbGeo.rotateX(Math.PI / 2);
      const dryCurb = new THREE.Mesh(dryCurbGeo, limestoneMat);
      dryCurb.position.y = -0.44;
      group.add(dryCurb);

      // Slow descending golden-ash necrotic entropy motes
      addAmbientParticles({
        count: 90,
        color: '#f59e0b',
        size: 0.2,
        radius: 9.5,
        minY: -0.3,
        maxY: 6.8,
        velY: -0.35,
        swirl: 0.14,
        opacity: 0.68,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 16. FYRNANTH THE FATE-FINDER — THE SNOWLESS ICE CASTLE & GREAT FATE-ORB
    // Spine of the World peak with zero snowfall, refractive ice castle & giant scrying sphere (pp. 68-69)
    // -----------------------------------------------------------------------
    case 'fyrnanth': {
      const glacialWallMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#e0f2fe',
          emissive: '#38bdf8',
          emissiveIntensity: 0.24,
          roughness: 0.08,
          metalness: 0.12,
          clearcoat: 1.0,
          iridescence: 0.9,
          transparent: true,
          opacity: 0.82,
        }),
      );
      const darkCragMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1a202c', roughness: 0.85, metalness: 0.14 }),
      );
      const greatOrbMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#7dd3fc',
          emissive: '#38bdf8',
          emissiveIntensity: 1.1,
          roughness: 0.04,
          metalness: 0.1,
          clearcoat: 1.0,
          iridescence: 1.0,
          transparent: true,
          opacity: 0.84,
        }),
      );
      const orbRuneMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#f5d0fe',
          emissive: '#c084fc',
          emissiveIntensity: 0.95,
          roughness: 0.2,
          metalness: 0.8,
        }),
      );

      // Towering glacial ice castle towers & curtain walls encircling the rear peak
      const towerGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.72, 5.2, 8));
      const spireGeo = trackGeo(new THREE.ConeGeometry(0.68, 2.8, 8));
      const wallGeo = trackGeo(new THREE.BoxGeometry(3.1, 2.4, 0.48));
      const iceCastleAngles = [2.05, 2.85, 3.65, 4.45, 5.25];
      iceCastleAngles.forEach((ang, idx) => {
        const r = 7.9;
        const keep = new THREE.Group();
        keep.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        keep.rotation.y = -ang + Math.PI / 2;
        const body = new THREE.Mesh(towerGeo, glacialWallMat);
        body.position.y = 2.6;
        const roof = new THREE.Mesh(spireGeo, glacialWallMat);
        roof.position.y = 6.5;
        keep.add(body, roof);
        if (idx < iceCastleAngles.length - 1) {
          const wall = new THREE.Mesh(wallGeo, glacialWallMat);
          wall.position.set(1.8, 1.2, 0);
          keep.add(wall);
        }
        group.add(keep);
      });

      // Monumental Great Crystal Ball of Fate on an obsidian mountain altar directly behind the dais
      const orbShrine = new THREE.Group();
      orbShrine.position.set(0, -0.56, -5.85);
      const altarBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.65, 1.35, 7)), darkCragMat);
      altarBase.position.y = 0.68;
      const greatOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.25, 28, 28)), greatOrbMat);
      greatOrb.position.y = 2.55;
      // Inner miniature ice-castle vision gleaming inside the crystal ball (compendium p. 69)
      const visionSpire = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.28, 1.05, 6)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#f0f9ff' })),
      );
      visionSpire.position.y = 2.55;
      const fateRing1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.62, 0.04, 8, 42)), orbRuneMat);
      fateRing1.position.y = 2.55;
      const fateRing2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.92, 0.032, 8, 42)), orbRuneMat);
      fateRing2.position.y = 2.55;
      const orbLight = new THREE.PointLight('#38bdf8', 4.6, 18, 1.5);
      orbLight.position.set(0, 2.8, 0.5);
      orbShrine.add(altarBase, greatOrb, visionSpire, fateRing1, fateRing2, orbLight);
      group.add(orbShrine);

      updaters.push((t) => {
        fateRing1.rotation.set(0.45, t * 0.42, t * 0.25);
        fateRing2.rotation.set(-0.55, -t * 0.35, t * 0.18);
        orbLight.intensity = 4.2 + Math.sin(t * 2.4) * 0.6;
      });

      // Snowless peak! Strictly gentle upward-drifting starlight prism motes (zero falling snow)
      addAmbientParticles({
        count: 95,
        color: '#bae6fd',
        size: 0.2,
        radius: 10.5,
        minY: 0.2,
        maxY: 8.2,
        velY: 0.18,
        swirl: 0.12,
        opacity: 0.78,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 17. IO, THE NINEFOLD DRAGON — THE NINEFOLD DISK OF THE OUTLANDS (pp. 70-71)
    // Edge of reality framed by the colossal pearlescent Ninefold Disk containing all colors of dragonkind
    // -----------------------------------------------------------------------
    case 'io': {
      const obsidianMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#141829', roughness: 0.5, metalness: 0.45 }),
      );
      const goldHoopMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#f3cb68',
          emissive: '#a16207',
          emissiveIntensity: 0.55,
          roughness: 0.18,
          metalness: 0.94,
        }),
      );
      const pearlDiskMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#dbeafe',
          emissive: '#6366f1',
          emissiveIntensity: 0.45,
          roughness: 0.08,
          metalness: 0.28,
          clearcoat: 1.0,
          iridescence: 1.0,
          side: THREE.DoubleSide,
        }),
      );

      // Colossal Ninefold Disk of Io rising directly behind the Creator of Dragonkind (p. 70 artwork!)
      const diskShrine = new THREE.Group();
      diskShrine.position.set(0, 4.15, -7.2);

      const pearlCore = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.2, 48)), pearlDiskMat);
      diskShrine.add(pearlCore);

      // Nine luminous iridescent dragon-color arc segments ringing the Ninefold Disk
      const nineHues = [
        '#ef4444', '#38bdf8', '#22c55e', '#f59e0b', '#e2e8f0',
        '#c084fc', '#f472b6', '#10b981', '#facc15',
      ];
      const segAngle = (Math.PI * 2) / 9;
      for (let i = 0; i < 9; i++) {
        const segGeo = trackGeo(new THREE.RingGeometry(3.85, 4.45, 10, 1, i * segAngle, segAngle * 0.92));
        const segMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: nineHues[i],
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        const segMesh = new THREE.Mesh(segGeo, segMat);
        segMesh.position.z = 0.05;
        diskShrine.add(segMesh);
      }

      const outerHoop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.65, 0.07, 8, 60)), goldHoopMat);
      const innerHoop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.75, 0.05, 8, 52)), goldHoopMat);
      diskShrine.add(outerHoop, innerHoop);
      group.add(diskShrine);

      // Levitating Outlands planar monolith fragments tinted with chromatic, metallic & gem shards
      const monoliths: { group: THREE.Group; baseY: number; phase: number }[] = [];
      const monoGeo = trackGeo(new THREE.DodecahedronGeometry(0.72, 0));
      const crystalGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
      crystalGeo.scale(0.6, 2.2, 0.6);

      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + 0.3;
        if (isFrontCorridor(ang)) continue;
        const r = 6.2 + (i % 2) * 1.8;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        if (isNearRestSpot(px, pz)) continue;
        const fg = new THREE.Group();
        const baseY = 1.2 + (i % 3) * 1.1;
        fg.position.set(px, baseY, pz);
        const stone = new THREE.Mesh(monoGeo, obsidianMat);
        const gemMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: nineHues[i % nineHues.length],
            emissive: nineHues[i % nineHues.length],
            emissiveIntensity: 0.9,
            roughness: 0.14,
          }),
        );
        const crystal = new THREE.Mesh(crystalGeo, gemMat);
        crystal.position.y = 0.9;
        fg.add(stone, crystal);
        group.add(fg);
        monoliths.push({ group: fg, baseY, phase: i * 1.05 });
      }

      const diskLight = new THREE.PointLight('#a5b4fc', 4.5, 22, 1.4);
      diskLight.position.set(0, 4.2, -5.2);
      group.add(diskLight);

      updaters.push((t) => {
        outerHoop.rotation.z = t * 0.14;
        innerHoop.rotation.z = -t * 0.2;
        diskLight.intensity = 4.2 + Math.sin(t * 2.0) * 0.55;
        for (const m of monoliths) {
          m.group.position.y = m.baseY + Math.sin(t * 1.1 + m.phase) * 0.35;
          m.group.rotation.y = t * 0.25 + m.phase;
        }
      });

      addAmbientParticles({
        count: 110,
        color: '#c4b5fd',
        size: 0.22,
        radius: 11.5,
        minY: 0.1,
        maxY: 8.5,
        velY: 0.24,
        swirl: 0.18,
        opacity: 0.82,
      });
      break;
    }

    // -----------------------------------------------------------------------
    // 18. BAHAMUT, THE PLATINUM DRAGON — MITHRAL & GEMSTONE PALACE OF MOUNT CELESTIA (pp. 86-89)
    // Forged mithral walls, huge glowing gemstone cathedral windows & 7 circling golden canaries!
    // -----------------------------------------------------------------------
    case 'bahamut': {
      const mithralMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#dce8f5',
          roughness: 0.16,
          metalness: 0.92,
          clearcoat: 1.0,
          iridescence: 0.55,
        }),
      );
      const celestialGoldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#f3cb68', roughness: 0.18, metalness: 0.92 }),
      );
      const celestiaCloudMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          roughness: 0.92,
          transparent: true,
          opacity: 0.78,
        }),
      );

      // Luminous sea of Mount Celestia clouds drifting below the mithral sanctuary
      const cloudGeo = trackGeo(new THREE.DodecahedronGeometry(1.75, 1));
      const cloudCount = 38;
      const clouds = new THREE.InstancedMesh(cloudGeo, celestiaCloudMat, cloudCount);
      for (let i = 0; i < cloudCount; i++) {
        const ang = (i / cloudCount) * Math.PI * 2 + seeded(i, 121) * 0.2;
        const r = 4.8 + seeded(i, 122) * 11.5;
        const y = -1.75 + seeded(i, 123) * 0.95;
        const sx = 1.2 + seeded(i, 124) * 1.4;
        dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
        dummy.scale.set(sx, 0.45, sx * 0.9);
        dummy.rotation.set(0, ang, 0);
        dummy.updateMatrix();
        clouds.setMatrixAt(i, dummy.matrix);
      }
      clouds.instanceMatrix.needsUpdate = true;
      clouds.computeBoundingSphere();
      group.add(clouds);

      // Forged mithral palace colonnade arches framing colossal luminous gemstone cathedral windows (p. 87)
      const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 5.4, 12));
      const windowGemGeo = trackGeo(new THREE.OctahedronGeometry(0.95, 0));
      windowGemGeo.scale(0.85, 1.95, 0.28);
      const windowHues = ['#38bdf8', '#fde047', '#34d399', '#f472b6', '#60a5fa'];
      const palaceAngles = [2.05, 2.68, 3.31, 3.94, 4.57, 5.2];
      palaceAngles.forEach((ang, idx) => {
        const r = 7.4;
        const bay = new THREE.Group();
        bay.position.set(Math.cos(ang) * r, -0.56, Math.sin(ang) * r);
        bay.rotation.y = -ang + Math.PI / 2;

        const pil = new THREE.Mesh(pillarGeo, mithralMat);
        pil.position.y = 2.7;
        pil.castShadow = true;
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.28, 0.9)), celestialGoldMat);
        cap.position.y = 5.5;
        bay.add(pil, cap);

        if (idx < palaceAngles.length - 1) {
          const gCol = windowHues[idx % windowHues.length];
          const gemWindowMat = trackMat(
            new THREE.MeshPhysicalMaterial({
              color: gCol,
              emissive: gCol,
              emissiveIntensity: 0.72,
              roughness: 0.06,
              metalness: 0.15,
              clearcoat: 1.0,
              transparent: true,
              opacity: 0.86,
            }),
          );
          const windowGem = new THREE.Mesh(windowGemGeo, gemWindowMat);
          windowGem.position.set(1.9, 2.85, 0);
          bay.add(windowGem);
        }
        group.add(bay);
      });

      // Seven animated Golden Canaries (Bahamut's 7 Ancient Gold Dragon attendants in disguise! — pp. 88-89)
      const canaryMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#fde047',
          emissive: '#f59e0b',
          emissiveIntensity: 1.25,
          roughness: 0.2,
        }),
      );
      const canaryBodyGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 8));
      canaryBodyGeo.scale(0.85, 0.8, 1.4);
      const canaryWingGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.02, 0.12));
      const canaries: {
        group: THREE.Group;
        leftW: THREE.Mesh;
        rightW: THREE.Mesh;
        r: number;
        baseY: number;
        speed: number;
        phase: number;
      }[] = [];

      for (let i = 0; i < 7; i++) {
        const bird = new THREE.Group();
        const body = new THREE.Mesh(canaryBodyGeo, canaryMat);
        const leftW = new THREE.Mesh(canaryWingGeo, canaryMat);
        leftW.position.set(-0.15, 0.02, 0);
        const rightW = new THREE.Mesh(canaryWingGeo, canaryMat);
        rightW.position.set(0.15, 0.02, 0);
        bird.add(body, leftW, rightW);
        group.add(bird);
        canaries.push({
          group: bird,
          leftW,
          rightW,
          r: 3.8 + (i % 3) * 0.95,
          baseY: 2.8 + (i % 4) * 0.65,
          speed: 0.42 + (i % 3) * 0.08,
          phase: (i / 7) * Math.PI * 2,
        });
      }

      const celestiaLight = new THREE.PointLight('#7dd3fc', 4.6, 22, 1.4);
      celestiaLight.position.set(0, 5.2, -5.2);
      group.add(celestiaLight);

      updaters.push((t) => {
        celestiaLight.intensity = 4.3 + Math.sin(t * 2.2) * 0.5;
        for (const c of canaries) {
          const a = c.phase + t * c.speed;
          c.group.position.set(
            Math.cos(a) * c.r,
            c.baseY + Math.sin(t * 2.8 + c.phase) * 0.35,
            Math.sin(a) * c.r,
          );
          c.group.rotation.y = -a;
          const flap = Math.sin(t * 14 + c.phase) * 0.62;
          c.leftW.rotation.z = flap;
          c.rightW.rotation.z = -flap;
        }
      });

      addAmbientParticles({
        count: 105,
        color: '#bae6fd',
        size: 0.22,
        radius: 11,
        minY: 0.2,
        maxY: 8.5,
        velY: 0.26,
        swirl: 0.14,
        opacity: 0.84,
      });
      break;
    }
  }

  // Attach bespoke interactable resting object for this dragon
  const restingObject = createRestingObject(spec);
  group.add(restingObject.group);

  return {
    group,
    restingObject,
    update: (elapsed, delta, restHovered = false, isResting = false) => {
      for (let i = 0; i < updaters.length; i++) {
        updaters[i](elapsed, delta);
      }
      restingObject.update(elapsed, restHovered, isResting);
    },
    dispose: () => {
      restingObject.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      groundTex.dispose();
    },
  };
}

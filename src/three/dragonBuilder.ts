import * as THREE from 'three';
import type { DragonSpec, HornStyle, TailTipStyle } from '../data/dragons';
import { createDragonTextures } from './textures';

export interface FloatingShard {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  phase: number;
  amplitude: number;
  speed: number;
}

export interface DragonRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  mouthAnchor: THREE.Object3D;
  throatGlow: THREE.Mesh;
  leftWingGroup: THREE.Group;
  rightWingGroup: THREE.Group;
  tailGroup: THREE.Group;
  floatingShards: FloatingShard[];
  baseWingRotY: number;
  baseWingRotZ: number;
  dispose: () => void;
}

/**
 * Generates a smooth lofted organic tube along a 3D CatmullRomCurve3 using
 * parallel-transport / world-up stabilized frames (zero twisting).
 */
function createLoftedCurveGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  profileFn: (t: number) => { rx: number; ry: number; ridge?: number; bellyFlat?: number },
  capStart = true,
  capEnd = true,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const upWorld = new THREE.Vector3(0, 1, 0);
  const altUp = new THREE.Vector3(0, 0, 1);
  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent).normalize();

    const refUp = Math.abs(tangent.dot(upWorld)) > 0.94 ? altUp : upWorld;
    right.crossVectors(tangent, refUp).normalize();
    up.crossVectors(right, tangent).normalize();

    const { rx, ry, ridge = 0, bellyFlat = 0 } = profileFn(t);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let localX = cosT * rx;
      let localY = sinT * ry;

      // Subtle dorsal spine ridge at top (sinT > 0.6)
      if (ridge > 0 && sinT > 0.55) {
        const boost = Math.pow((sinT - 0.55) / 0.45, 2);
        localY += ridge * boost;
        localX *= 1 - 0.2 * boost;
      }

      // Slightly flattened armored belly on underside (sinT < -0.3)
      if (bellyFlat > 0 && sinT < -0.3) {
        localY *= 1 - bellyFlat * ((-sinT - 0.3) / 0.7);
      }

      const vx = point.x + right.x * localX + up.x * localY;
      const vy = point.y + right.y * localX + up.y * localY;
      const vz = point.z + right.z * localX + up.z * localY;

      positions.push(vx, vy, vz);
      uvs.push(v, t * 2.5);
    }
  }

  const ringStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  if (capStart) {
    curve.getPointAt(0, point);
    const centerIdx = positions.length / 3;
    positions.push(point.x, point.y, point.z);
    uvs.push(0.5, 0);
    for (let j = 0; j < radialSegments; j++) {
      indices.push(centerIdx, j, j + 1);
    }
  }

  if (capEnd) {
    curve.getPointAt(1, point);
    const centerIdx = positions.length / 3;
    positions.push(point.x, point.y, point.z);
    uvs.push(0.5, 1);
    const lastRingStart = tubularSegments * ringStride;
    for (let j = 0; j < radialSegments; j++) {
      indices.push(centerIdx, lastRingStart + j + 1, lastRingStart + j);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a tapered curved horn or claw along a 3D CatmullRomCurve3.
 */
function createTaperedHornGeometry(
  points: THREE.Vector3[],
  baseRadius: number,
  tipRadius: number,
  tubularSegs = 14,
  radialSegs = 8,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  return createLoftedCurveGeometry(
    curve,
    tubularSegs,
    radialSegs,
    (t) => {
      const r = THREE.MathUtils.lerp(baseRadius, tipRadius, Math.pow(t, 0.85));
      return { rx: r, ry: r };
    },
    true,
    true,
  );
}

/**
 * Creates a scalloped bat-wing membrane panel spanning between two 3D curves (finger A and finger B)
 * with a concave scalloped trailing edge between their tips.
 */
function createWingMembranePanel(
  curveA: THREE.CatmullRomCurve3,
  curveB: THREE.CatmullRomCurve3,
  uSteps = 10,
  vSteps = 8,
  scallopDepth = 0.24,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const p = new THREE.Vector3();
  const rootA = curveA.getPointAt(0);
  const rootB = curveB.getPointAt(0);
  const rootMid = rootA.clone().add(rootB).multiplyScalar(0.5);
  const dirToRoot = new THREE.Vector3();

  for (let iu = 0; iu <= uSteps; iu++) {
    const u = iu / uSteps; // 0 = root/wrist, 1 = trailing edge
    curveA.getPointAt(u, pA);
    curveB.getPointAt(u, pB);

    for (let iv = 0; iv <= vSteps; iv++) {
      const v = iv / vSteps; // 0 = curve A, 1 = curve B
      p.lerpVectors(pA, pB, v);

      // Parabolic trailing-edge scallop inward toward root
      const scallopFactor = Math.sin(v * Math.PI) * Math.pow(u, 2.1) * scallopDepth;
      dirToRoot.subVectors(rootMid, p).normalize();
      p.addScaledVector(dirToRoot, scallopFactor);

      // Gentle aerodynamic camber (slight upward arch in middle)
      p.y += Math.sin(v * Math.PI) * Math.sin(u * Math.PI) * 0.08;

      positions.push(p.x, p.y, p.z);
      uvs.push(v, u);
    }
  }

  const stride = vSteps + 1;
  for (let iu = 0; iu < uSteps; iu++) {
    for (let iv = 0; iv < vSteps; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to create a curved dorsal fin / spine blade using ExtrudeGeometry with bevels.
 */
function createDorsalSpineGeometry(height: number, baseLen: number, thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-baseLen * 0.5, 0);
  shape.quadraticCurveTo(-baseLen * 0.15, height * 0.55, -baseLen * 0.35, height);
  shape.quadraticCurveTo(baseLen * 0.25, height * 0.45, baseLen * 0.5, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.3,
    bevelSize: thickness * 0.25,
    bevelSegments: 2,
    steps: 1,
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Rotate so blade length aligns with +Z (spine tangent) and height with +Y
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function buildDragon3D(spec: DragonSpec, maxAnisotropy: number): DragonRig {
  const { visual, family } = spec;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const floatingShards: FloatingShard[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const textures = createDragonTextures(family, visual, maxAnisotropy);

  const isCrystalline = family === 'gem' || visual.isGemFloating;
  const scaleOpacity = visual.scaleOpacity ?? 1.0;

  // 1. Primary Armored Scale Material (Physical PBR with clearcoat/iridescence/metalness)
  const scaleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.scaleMap,
      bumpMap: textures.scaleBump,
      bumpScale: isCrystalline ? 0.09 : 0.065,
      metalness: visual.metalness,
      roughness: visual.roughness,
      clearcoat: visual.clearcoat,
      clearcoatRoughness: isCrystalline ? 0.06 : 0.22,
      iridescence: visual.iridescence,
      iridescenceIOR: 1.48,
      anisotropy: family === 'metallic' || (family === 'legendary' && !isCrystalline) ? 0.65 : 0,
      transparent: scaleOpacity < 1,
      opacity: scaleOpacity,
      emissive: new THREE.Color(visual.emissiveTint),
      emissiveIntensity: visual.emissiveIntensity,
    }),
  );

  // 2. Underbelly Scutes Material (higher roughness contrast >= 0.25 vs primary)
  const bellyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.bellyMap,
      metalness: Math.max(0, visual.metalness - 0.3),
      roughness: Math.min(0.88, visual.roughness + 0.3),
      transparent: scaleOpacity < 1,
      opacity: scaleOpacity < 1 ? Math.min(1, scaleOpacity + 0.14) : 1,
    }),
  );

  // 3. Wing Membrane Material (leathery matte contrast or translucent crystal)
  const memOpacity = visual.membraneOpacity ?? (isCrystalline ? 0.86 : 1.0);
  const membraneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.membraneMap,
      side: THREE.DoubleSide,
      metalness: family === 'metallic' ? 0.32 : isCrystalline ? 0.22 : 0.08,
      roughness: isCrystalline ? 0.14 : Math.min(0.85, visual.roughness + 0.35),
      clearcoat: isCrystalline ? 0.92 : family === 'legendary' ? 0.45 : 0.08,
      iridescence: isCrystalline ? 0.78 : family === 'legendary' ? 0.7 : 0,
      transparent: isCrystalline || memOpacity < 1,
      opacity: memOpacity,
      depthWrite: memOpacity >= 0.82,
      emissive: visual.membraneEmissiveTint
        ? new THREE.Color(visual.membraneEmissiveTint)
        : isCrystalline
          ? new THREE.Color(visual.emissiveTint)
          : new THREE.Color(0x000000),
      emissiveIntensity: visual.membraneEmissiveTint ? 0.42 : isCrystalline ? 0.35 : 0,
    }),
  );

  // 4. Horns, Claws & Dorsal Spines Material
  const hornMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: visual.hornColor,
      metalness: family === 'metallic' ? 0.72 : isCrystalline ? 0.32 : family === 'legendary' ? 0.75 : 0.15,
      roughness: isCrystalline ? 0.1 : 0.3,
      clearcoat: isCrystalline || family === 'legendary' ? 1.0 : 0.3,
      iridescence: isCrystalline || family === 'legendary' ? 0.85 : 0,
      emissive: isCrystalline ? new THREE.Color(visual.primaryColor) : new THREE.Color(0x000000),
      emissiveIntensity: isCrystalline ? 0.38 : 0,
    }),
  );

  // 5. Teeth Material (ivory bone)
  const toothMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ece6d8',
      roughness: 0.28,
      metalness: 0.05,
    }),
  );

  // 6. Luminous Eye Material
  const eyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: visual.eyeColor,
      emissive: new THREE.Color(visual.eyeColor),
      emissiveIntensity: 2.2,
      roughness: 0.1,
      metalness: 0.1,
    }),
  );

  // 7. Inner Throat Breath Glow Material
  const throatMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: visual.breathColor,
      transparent: true,
      opacity: 0.0,
    }),
  );

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bulk = visual.bulk;
  const nl = visual.neckLength;
  const ws = visual.wingspan;
  const ch = visual.crestHeight;

  // =========================================================================
  // A. SCULPTED TORSO & UNDERBELLY ARMOR
  // =========================================================================
  const torsoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.32, -1.12),
    new THREE.Vector3(0, 1.44, -0.35),
    new THREE.Vector3(0, 1.72, 0.45),
    new THREE.Vector3(0, 2.02, 1.08),
  ]);

  const torsoGeo = trackGeo(
    createLoftedCurveGeometry(torsoCurve, 26, 16, (t) => {
      // Muscular pelvis -> slim athletic waist -> powerful barrel chest -> neck collar
      const pelvis = Math.exp(-Math.pow((t - 0.08) / 0.24, 2)) * 0.24;
      const chest = Math.exp(-Math.pow((t - 0.74) / 0.28, 2)) * 0.42;
      const baseX = (0.34 + pelvis + chest) * bulk;
      const baseY = (0.32 + pelvis * 0.8 + chest * 1.05) * bulk;
      const taperEnd = t > 0.85 ? 1 - ((t - 0.85) / 0.15) * 0.25 : 1;
      return {
        rx: baseX * taperEnd,
        ry: baseY * taperEnd,
        ridge: 0.09,
        bellyFlat: 0.14,
      };
    }),
  );
  const torsoMesh = new THREE.Mesh(torsoGeo, scaleMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);

  // Ventral belly armor scutes strip
  const bellyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, -0.95),
    new THREE.Vector3(0, 1.15, -0.25),
    new THREE.Vector3(0, 1.24, 0.55),
    new THREE.Vector3(0, 1.66, 1.14),
  ]);
  const bellyGeo = trackGeo(
    createLoftedCurveGeometry(bellyCurve, 18, 10, (t) => {
      const mid = Math.sin(t * Math.PI);
      return { rx: (0.22 + mid * 0.26) * bulk, ry: (0.1 + mid * 0.08) * bulk };
    }),
  );
  const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
  bellyMesh.receiveShadow = true;
  bodyGroup.add(bellyMesh);

  // Dorsal spine plates along torso
  const torsoSpines = 9;
  const spineProtoGeo = trackGeo(createDorsalSpineGeometry(0.28 * ch, 0.24, 0.045));
  for (let i = 0; i < torsoSpines; i++) {
    const t = 0.08 + (i / (torsoSpines - 1)) * 0.84;
    const p = torsoCurve.getPointAt(t);
    const tan = torsoCurve.getTangentAt(t);
    const spine = new THREE.Mesh(spineProtoGeo, hornMat);
    const chestScale = 0.72 + Math.sin(t * Math.PI) * 0.55;
    spine.position.set(p.x, p.y + (0.38 + Math.sin(t * Math.PI) * 0.22) * bulk, p.z);
    spine.rotation.x = -Math.atan2(tan.y, tan.z) - 0.18;
    spine.scale.set(chestScale, chestScale, chestScale);
    spine.castShadow = true;
    bodyGroup.add(spine);
  }

  // =========================================================================
  // B. ARTICULATED SINUOUS NECK
  // =========================================================================
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.98, 1.04);
  bodyGroup.add(neckGroup);

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, -0.08),
    new THREE.Vector3(0, 0.36 * nl, 0.44 * nl),
    new THREE.Vector3(0, 0.96 * nl, 0.62 * nl),
    new THREE.Vector3(0, 1.32 * nl, 1.04 * nl),
  ]);

  const neckGeo = trackGeo(
    createLoftedCurveGeometry(neckCurve, 22, 14, (t) => {
      const rx = THREE.MathUtils.lerp(0.37 * bulk, 0.21, t);
      const ry = THREE.MathUtils.lerp(0.39 * bulk, 0.23, t);
      return { rx, ry, ridge: 0.06, bellyFlat: 0.1 };
    }),
  );
  const neckMesh = new THREE.Mesh(neckGeo, scaleMat);
  neckMesh.castShadow = true;
  neckMesh.receiveShadow = true;
  neckGroup.add(neckMesh);

  // Ventral throat scute strip
  const throatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.26, 0.08),
    new THREE.Vector3(0, 0.16 * nl, 0.56 * nl),
    new THREE.Vector3(0, 0.78 * nl, 0.76 * nl),
    new THREE.Vector3(0, 1.15 * nl, 1.06 * nl),
  ]);
  const throatScuteGeo = trackGeo(
    createLoftedCurveGeometry(throatCurve, 14, 8, (t) => ({
      rx: THREE.MathUtils.lerp(0.24 * bulk, 0.13, t),
      ry: THREE.MathUtils.lerp(0.1, 0.06, t),
    })),
  );
  neckGroup.add(new THREE.Mesh(throatScuteGeo, bellyMat));

  // Dorsal neck spines / frill
  const neckSpineCount = visual.hornStyle === 'dorsal-fin' ? 11 : 7;
  const neckSpineGeo = trackGeo(
    createDorsalSpineGeometry(
      (visual.hornStyle === 'dorsal-fin' ? 0.42 : 0.24) * ch,
      0.2,
      0.036,
    ),
  );
  for (let i = 0; i < neckSpineCount; i++) {
    const t = 0.12 + (i / (neckSpineCount - 1)) * 0.78;
    const p = neckCurve.getPointAt(t);
    const tan = neckCurve.getTangentAt(t);
    const sp = new THREE.Mesh(neckSpineGeo, hornMat);
    const sc = THREE.MathUtils.lerp(0.95, 0.65, t);
    const offsetR = THREE.MathUtils.lerp(0.34 * bulk, 0.2, t);
    // Offset perpendicular to neck upward-back
    const upX = 0;
    const upY = tan.z;
    const upZ = -tan.y;
    const len = Math.hypot(upY, upZ) || 1;
    sp.position.set(p.x + upX, p.y + (upY / len) * offsetR, p.z + (upZ / len) * offsetR);
    sp.rotation.x = -Math.atan2(tan.y, tan.z) - 0.12;
    sp.scale.setScalar(sc);
    sp.castShadow = true;
    neckGroup.add(sp);

    // Gem Dragons: hovering psychic crystal scales floating above neck dorsal ridge
    if (visual.isGemFloating && i % 2 === 0) {
      const hoverScaleGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
      hoverScaleGeo.scale(0.5, 1.9, 0.38);
      const hoverShard = new THREE.Mesh(hoverScaleGeo, hornMat);
      const basePos = new THREE.Vector3(
        p.x,
        p.y + (upY / len) * (offsetR + 0.24),
        p.z + (upZ / len) * (offsetR + 0.24),
      );
      hoverShard.position.copy(basePos);
      hoverShard.rotation.set(-Math.atan2(tan.y, tan.z) - 0.35, 0, 0);
      hoverShard.scale.setScalar(sc * 0.95);
      neckGroup.add(hoverShard);
      floatingShards.push({
        mesh: hoverShard,
        basePos,
        baseRot: hoverShard.rotation.clone(),
        phase: i * 1.15,
        amplitude: 0.055,
        speed: 2.3 + i * 0.15,
      });
    }
  }

  // =========================================================================
  // C. SCULPTED HEAD, JAW, FANGS & SPECIES-SPECIFIC HORN/CREST MORPHOLOGY
  // =========================================================================
  const headGroup = new THREE.Group();
  const neckTip = neckCurve.getPointAt(1);
  headGroup.position.copy(neckTip);
  headGroup.rotation.x = 0.14; // proud downward gaze toward viewer
  neckGroup.add(headGroup);

  // Upper skull & tapered snout (lofted along local +Z)
  const skullCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, -0.22),
    new THREE.Vector3(0, 0.1, 0.08),
    new THREE.Vector3(0, 0.05, 0.46),
    new THREE.Vector3(0, 0.01, 0.86),
  ]);
  const skullGeo = trackGeo(
    createLoftedCurveGeometry(skullCurve, 16, 12, (t) => {
      if (t < 0.35) {
        const k = t / 0.35;
        return {
          rx: THREE.MathUtils.lerp(0.24, 0.31, k),
          ry: THREE.MathUtils.lerp(0.22, 0.25, k),
          ridge: 0.04,
        };
      }
      const k = (t - 0.35) / 0.65;
      return {
        rx: THREE.MathUtils.lerp(0.31, 0.12, Math.pow(k, 0.8)),
        ry: THREE.MathUtils.lerp(0.24, 0.09, Math.pow(k, 0.85)),
        ridge: 0.035,
        bellyFlat: 0.45,
      };
    }),
  );
  const skullMesh = new THREE.Mesh(skullGeo, scaleMat);
  skullMesh.castShadow = true;
  skullMesh.receiveShadow = true;
  headGroup.add(skullMesh);

  // Sculpted angular brow ridges & flared nostrils
  const browGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.065, 0.28));
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(browGeo, scaleMat);
    brow.position.set(side * 0.21, 0.19, 0.16);
    brow.rotation.set(0.18, side * -0.24, side * -0.25);
    headGroup.add(brow);

    // Flared nostril ridge near snout tip
    const nostrilGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.12, 6));
    const nostril = new THREE.Mesh(nostrilGeo, scaleMat);
    nostril.position.set(side * 0.075, 0.09, 0.72);
    nostril.rotation.set(-0.6, 0, side * -0.45);
    headGroup.add(nostril);

    // Recessed fierce glowing eye
    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.055, 10, 10));
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.215, 0.135, 0.22);
    eye.scale.set(0.7, 0.85, 1.15);
    headGroup.add(eye);
  }

  // Upper fangs
  const fangGeo = trackGeo(new THREE.ConeGeometry(0.022, 0.11, 6));
  for (const side of [-1, 1]) {
    const f1 = new THREE.Mesh(fangGeo, toothMat);
    f1.position.set(side * 0.1, -0.06, 0.68);
    f1.rotation.x = Math.PI;
    headGroup.add(f1);

    const f2 = new THREE.Mesh(fangGeo, toothMat);
    f2.position.set(side * 0.145, -0.05, 0.48);
    f2.rotation.x = Math.PI;
    f2.scale.setScalar(0.8);
    headGroup.add(f2);
  }

  // Articulated Lower Jaw
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.05, 0.04);
  headGroup.add(jawGroup);

  const jawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.04),
    new THREE.Vector3(0, -0.04, 0.32),
    new THREE.Vector3(0, -0.02, 0.74),
  ]);
  const jawGeo = trackGeo(
    createLoftedCurveGeometry(jawCurve, 12, 10, (t) => ({
      rx: THREE.MathUtils.lerp(0.22, 0.09, t),
      ry: THREE.MathUtils.lerp(0.1, 0.055, t),
      bellyFlat: 0.2,
    })),
  );
  const jawMesh = new THREE.Mesh(jawGeo, scaleMat);
  jawMesh.castShadow = true;
  jawGroup.add(jawMesh);

  // Lower fangs
  for (const side of [-1, 1]) {
    const lf = new THREE.Mesh(fangGeo, toothMat);
    lf.position.set(side * 0.075, 0.04, 0.62);
    lf.scale.setScalar(0.82);
    jawGroup.add(lf);
  }

  // Mouth anchor & inner elemental throat glow
  const mouthAnchor = new THREE.Object3D();
  mouthAnchor.position.set(0, -0.02, 0.68);
  headGroup.add(mouthAnchor);

  const throatGlowGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 10));
  const throatGlow = new THREE.Mesh(throatGlowGeo, throatMat);
  throatGlow.position.set(0, -0.03, 0.36);
  headGroup.add(throatGlow);

  // Species-specific horn/crest/barbel/crystal head sculpt
  addSpeciesHeadFeatures(
    headGroup,
    jawGroup,
    visual.hornStyle,
    hornMat,
    scaleMat,
    trackGeo,
    floatingShards,
  );

  // =========================================================================
  // D. FOUR GROUNDED CLAWED LIMBS (Feet firmly planted at y = 0)
  // =========================================================================
  for (const side of [-1, 1]) {
    // --- FORELEG ---
    const fShoulder = new THREE.Vector3(side * 0.56 * bulk, 1.66, 0.66);
    const fElbow = new THREE.Vector3(side * 0.84 * bulk, 1.02, 0.42);
    const fWrist = new THREE.Vector3(side * 0.86 * bulk, 0.16, 0.86);

    const foreLegCurve = new THREE.CatmullRomCurve3([fShoulder, fElbow, fWrist]);
    const foreLegGeo = trackGeo(
      createLoftedCurveGeometry(foreLegCurve, 16, 10, (t) => {
        const r =
          t < 0.45
            ? THREE.MathUtils.lerp(0.32 * bulk, 0.18 * bulk, t / 0.45)
            : THREE.MathUtils.lerp(0.18 * bulk, 0.125, (t - 0.45) / 0.55);
        return { rx: r * 0.92, ry: r * 1.08 };
      }),
    );
    const foreLegMesh = new THREE.Mesh(foreLegGeo, scaleMat);
    foreLegMesh.castShadow = true;
    foreLegMesh.receiveShadow = true;
    bodyGroup.add(foreLegMesh);

    addClawedFoot(bodyGroup, fWrist.x, 0, fWrist.z, side * 0.16, scaleMat, hornMat, trackGeo, 1.0);

    // --- HINDLEG (Digitigrade haunch -> knee -> hock -> grounded foot) ---
    const hHip = new THREE.Vector3(side * 0.52 * bulk, 1.38, -0.94);
    const hKnee = new THREE.Vector3(side * 0.86 * bulk, 0.92, -0.42);
    const hHock = new THREE.Vector3(side * 0.9 * bulk, 0.5, -1.16);
    const hAnkle = new THREE.Vector3(side * 0.86 * bulk, 0.15, -0.78);

    const hindLegCurve = new THREE.CatmullRomCurve3([hHip, hKnee, hHock, hAnkle]);
    const hindLegGeo = trackGeo(
      createLoftedCurveGeometry(hindLegCurve, 20, 10, (t) => {
        if (t < 0.35) {
          const r = THREE.MathUtils.lerp(0.36 * bulk, 0.22 * bulk, t / 0.35);
          return { rx: r * 0.88, ry: r * 1.15 };
        }
        const r = THREE.MathUtils.lerp(0.21 * bulk, 0.12, (t - 0.35) / 0.65);
        return { rx: r, ry: r };
      }),
    );
    const hindLegMesh = new THREE.Mesh(hindLegGeo, scaleMat);
    hindLegMesh.castShadow = true;
    hindLegMesh.receiveShadow = true;
    bodyGroup.add(hindLegMesh);

    addClawedFoot(bodyGroup, hAnkle.x, 0, hAnkle.z, side * 0.22, scaleMat, hornMat, trackGeo, 1.08);
  }

  // =========================================================================
  // E. SWEEPING ARTICULATED WINGS (Bat Membranes + Gem Floating Vanes)
  // =========================================================================
  const buildWing = (side: -1 | 1): THREE.Group => {
    const wingGroup = new THREE.Group();
    wingGroup.position.set(side * 0.42 * bulk, 2.04, 0.52);

    // Wing arm: shoulder -> elbow -> towering wrist peak
    const pShoulder = new THREE.Vector3(0, 0, 0);
    const pElbow = new THREE.Vector3(side * 0.82 * ws, 0.62 * ws, -0.58 * ws);
    const pWrist = new THREE.Vector3(side * 1.88 * ws, 1.85 * ws, 0.16 * ws);

    const armCurve = new THREE.CatmullRomCurve3([pShoulder, pElbow, pWrist]);
    const armGeo = trackGeo(
      createLoftedCurveGeometry(armCurve, 16, 10, (t) => ({
        rx: THREE.MathUtils.lerp(0.16, 0.085, t),
        ry: THREE.MathUtils.lerp(0.16, 0.085, t),
      })),
    );
    const armMesh = new THREE.Mesh(armGeo, scaleMat);
    armMesh.castShadow = true;
    wingGroup.add(armMesh);

    // Iconic curved wing-thumb talon at the wrist apex
    const thumbGeo = trackGeo(
      createTaperedHornGeometry(
        [
          pWrist.clone(),
          pWrist.clone().add(new THREE.Vector3(side * 0.06, 0.24, 0.2)),
          pWrist.clone().add(new THREE.Vector3(side * 0.02, 0.36, 0.34)),
        ],
        0.055,
        0.008,
        8,
        6,
      ),
    );
    const thumbMesh = new THREE.Mesh(thumbGeo, hornMat);
    thumbMesh.castShadow = true;
    wingGroup.add(thumbMesh);

    // 4 Radiating curved finger spars from wrist
    const fingerCurves: THREE.CatmullRomCurve3[] = [
      // Leading edge primary spar (sweeps widest and highest)
      new THREE.CatmullRomCurve3([
        pWrist.clone(),
        new THREE.Vector3(side * 3.15 * ws, 2.15 * ws, -0.35 * ws),
        new THREE.Vector3(side * 4.15 * ws, 1.48 * ws, -1.25 * ws),
      ]),
      // Second spar
      new THREE.CatmullRomCurve3([
        pWrist.clone(),
        new THREE.Vector3(side * 2.85 * ws, 1.38 * ws, -0.82 * ws),
        new THREE.Vector3(side * 3.45 * ws, 0.35 * ws, -1.62 * ws),
      ]),
      // Third spar
      new THREE.CatmullRomCurve3([
        pWrist.clone(),
        new THREE.Vector3(side * 2.25 * ws, 0.78 * ws, -1.02 * ws),
        new THREE.Vector3(side * 2.38 * ws, -0.35 * ws, -1.78 * ws),
      ]),
      // Inner spar sweeping toward flank
      new THREE.CatmullRomCurve3([
        pWrist.clone(),
        new THREE.Vector3(side * 1.48 * ws, 0.32 * ws, -1.04 * ws),
        new THREE.Vector3(side * 1.25 * ws, -0.62 * ws, -1.65 * ws),
      ]),
    ];

    // Flank attachment edge curve (shoulder -> rear flank anchor)
    const flankCurve = new THREE.CatmullRomCurve3([
      pShoulder.clone(),
      new THREE.Vector3(side * 0.35, -0.25, -0.68),
      new THREE.Vector3(side * 0.14, -0.65, -1.42),
    ]);

    for (let f = 0; f < fingerCurves.length; f++) {
      const fGeo = trackGeo(
        createLoftedCurveGeometry(fingerCurves[f], 14, 7, (t) => ({
          rx: THREE.MathUtils.lerp(0.062, 0.016, t),
          ry: THREE.MathUtils.lerp(0.062, 0.016, t),
        })),
      );
      const fMesh = new THREE.Mesh(fGeo, scaleMat);
      fMesh.castShadow = true;
      wingGroup.add(fMesh);
    }

    // Scalloped membrane panels between fingers
    for (let f = 0; f < fingerCurves.length - 1; f++) {
      const memGeo = trackGeo(
        createWingMembranePanel(fingerCurves[f], fingerCurves[f + 1], 10, 8, 0.32),
      );
      const memMesh = new THREE.Mesh(memGeo, membraneMat);
      memMesh.castShadow = true;
      memMesh.receiveShadow = true;
      wingGroup.add(memMesh);
    }

    // Innermost membrane panel connecting 4th finger back to torso flank
    const innerMemGeo = trackGeo(
      createWingMembranePanel(fingerCurves[fingerCurves.length - 1], flankCurve, 10, 8, 0.28),
    );
    const innerMemMesh = new THREE.Mesh(innerMemGeo, membraneMat);
    innerMemMesh.castShadow = true;
    innerMemMesh.receiveShadow = true;
    wingGroup.add(innerMemMesh);

    // Gem Dragons: Levitating faceted crystalline wing-vanes hovering past spar tips!
    if (visual.isGemFloating) {
      const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.24, 0));
      shardGeo.scale(0.55, 2.3, 0.4);
      for (let f = 0; f < fingerCurves.length; f++) {
        const tip = fingerCurves[f].getPointAt(1);
        const dir = fingerCurves[f].getTangentAt(1);
        const shard = new THREE.Mesh(shardGeo, hornMat);
        const pos = tip.clone().addScaledVector(dir, 0.38);
        shard.position.copy(pos);
        shard.rotation.set(0.35, side * -0.4, side * (-0.85 - f * 0.25));
        shard.scale.setScalar(1.05 - f * 0.14);
        shard.castShadow = true;
        wingGroup.add(shard);
        floatingShards.push({
          mesh: shard,
          basePos: pos.clone(),
          baseRot: shard.rotation.clone(),
          phase: f * 1.4 + (side > 0 ? 0 : Math.PI),
          amplitude: 0.08,
          speed: 2.1 + f * 0.25,
        });
      }
    }

    return wingGroup;
  };

  const baseWingRotY = -0.18;
  const baseWingRotZ = 0.08;
  const leftWingGroup = buildWing(-1);
  leftWingGroup.rotation.set(0, -baseWingRotY, -baseWingRotZ);
  bodyGroup.add(leftWingGroup);

  const rightWingGroup = buildWing(1);
  rightWingGroup.rotation.set(0, baseWingRotY, baseWingRotZ);
  bodyGroup.add(rightWingGroup);

  // =========================================================================
  // F. SWEEPING SINUOUS TAIL WITH SPECIES-SPECIFIC TIP
  // =========================================================================
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 1.3, -1.08);
  bodyGroup.add(tailGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.28, -0.44, -1.05),
    new THREE.Vector3(1.18, -0.98, -1.68),
    new THREE.Vector3(2.15, -1.08, -0.95),
    new THREE.Vector3(2.38, -0.96, 0.15),
    new THREE.Vector3(1.98, -0.78, 0.92),
  ]);

  const tailGeo = trackGeo(
    createLoftedCurveGeometry(tailCurve, 34, 12, (t) => {
      const r = THREE.MathUtils.lerp(0.38 * bulk, 0.045, Math.pow(t, 0.72));
      return { rx: r, ry: r * 0.95, ridge: 0.04 * (1 - t) };
    }),
  );
  const tailMesh = new THREE.Mesh(tailGeo, scaleMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  tailGroup.add(tailMesh);

  // Dorsal tail spines
  const tailSpines = 14;
  const tailSpineGeo = trackGeo(createDorsalSpineGeometry(0.2 * ch, 0.18, 0.032));
  for (let i = 0; i < tailSpines; i++) {
    const t = 0.06 + (i / (tailSpines - 1)) * 0.86;
    const p = tailCurve.getPointAt(t);
    const tan = tailCurve.getTangentAt(t);
    const r = THREE.MathUtils.lerp(0.36 * bulk, 0.05, Math.pow(t, 0.72));
    const sp = new THREE.Mesh(tailSpineGeo, hornMat);
    sp.position.set(p.x, p.y + r * 0.9, p.z);
    sp.rotation.y = Math.atan2(tan.x, tan.z);
    sp.scale.setScalar(THREE.MathUtils.lerp(0.95, 0.25, t));
    tailGroup.add(sp);

    // Gem Dragons: floating crystalline tail shards orbiting gently along the tail ridge
    if (visual.isGemFloating && i % 3 === 1) {
      const tShardGeo = trackGeo(new THREE.OctahedronGeometry(0.1, 0));
      tShardGeo.scale(0.45, 1.85, 0.35);
      const tShard = new THREE.Mesh(tShardGeo, hornMat);
      const basePos = new THREE.Vector3(p.x, p.y + r * 0.9 + 0.26, p.z);
      tShard.position.copy(basePos);
      tShard.rotation.set(-0.25, Math.atan2(tan.x, tan.z), 0);
      tShard.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.45, t));
      tailGroup.add(tShard);
      floatingShards.push({
        mesh: tShard,
        basePos,
        baseRot: tShard.rotation.clone(),
        phase: i * 0.85,
        amplitude: 0.05,
        speed: 2.0 + i * 0.1,
      });
    }
  }

  addTailTip(tailGroup, tailCurve, visual.tailTip, hornMat, membraneMat, trackGeo, floatingShards);

  return {
    root,
    bodyGroup,
    neckGroup,
    headGroup,
    jawGroup,
    mouthAnchor,
    throatGlow,
    leftWingGroup,
    rightWingGroup,
    tailGroup,
    floatingShards,
    baseWingRotY,
    baseWingRotZ,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.dispose();
    },
  };
}

function addClawedFoot(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  yaw: number,
  scaleMat: THREE.Material,
  hornMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  sizeScale: number,
) {
  const foot = new THREE.Group();
  foot.position.set(x, y, z);
  foot.rotation.y = yaw;

  // Ankle pad seated flush on y = 0
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.15 * sizeScale, 0.2 * sizeScale, 0.14, 10));
  const pad = new THREE.Mesh(padGeo, scaleMat);
  pad.position.y = 0.07;
  pad.castShadow = true;
  pad.receiveShadow = true;
  foot.add(pad);

  // 3 front splayed toes + 1 rear stabilizing dewclaw
  const toeAngles = [-0.52, 0, 0.52, Math.PI];
  for (let i = 0; i < toeAngles.length; i++) {
    const isRear = i === 3;
    const ang = toeAngles[i];
    const toeLen = (isRear ? 0.22 : 0.34) * sizeScale;
    const toeGroup = new THREE.Group();
    toeGroup.rotation.y = ang;

    const toeGeo = trackGeo(new THREE.CapsuleGeometry(0.055 * sizeScale, toeLen * 0.55, 4, 8));
    toeGeo.rotateX(Math.PI / 2);
    const toe = new THREE.Mesh(toeGeo, scaleMat);
    toe.position.set(0, 0.055, toeLen * 0.55);
    toe.castShadow = true;
    toeGroup.add(toe);

    const clawGeo = trackGeo(
      createTaperedHornGeometry(
        [
          new THREE.Vector3(0, 0.065, toeLen * 0.82),
          new THREE.Vector3(0, 0.095, toeLen * 1.15),
          new THREE.Vector3(0, 0.008, toeLen * 1.42),
        ],
        0.048 * sizeScale,
        0.006,
        7,
        6,
      ),
    );
    const claw = new THREE.Mesh(clawGeo, hornMat);
    claw.castShadow = true;
    toeGroup.add(claw);

    foot.add(toeGroup);
  }

  parent.add(foot);
}

function addSpeciesHeadFeatures(
  headGroup: THREE.Group,
  jawGroup: THREE.Group,
  style: HornStyle,
  hornMat: THREE.Material,
  scaleMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  floatingShards: FloatingShard[],
) {
  const addHorn = (pts: THREE.Vector3[], baseR: number, tipR: number, mat = hornMat, target = headGroup) => {
    const geo = trackGeo(createTaperedHornGeometry(pts, baseR, tipR, 14, 8));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    target.add(mesh);
    return mesh;
  };

  switch (style) {
    case 'swept-twin': {
      // Red Dragon: Massive swept-back curved twin horns + nasal horn + cheek spikes
      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.18, 0.22, -0.02),
            new THREE.Vector3(s * 0.34, 0.44, -0.48),
            new THREE.Vector3(s * 0.46, 0.56, -1.08),
            new THREE.Vector3(s * 0.4, 0.72, -1.48),
          ],
          0.088,
          0.012,
        );
        // Cheek horn
        addHorn(
          [
            new THREE.Vector3(s * 0.25, 0.0, 0.04),
            new THREE.Vector3(s * 0.4, -0.04, -0.32),
            new THREE.Vector3(s * 0.44, -0.08, -0.62),
          ],
          0.048,
          0.008,
        );
      }
      // Iconic nasal horn
      addHorn(
        [
          new THREE.Vector3(0, 0.11, 0.62),
          new THREE.Vector3(0, 0.26, 0.68),
          new THREE.Vector3(0, 0.38, 0.6),
        ],
        0.045,
        0.008,
      );
      break;
    }

    case 'nasal-rhino': {
      // Blue Dragon: Towering curved rhinoceros nasal horn + broad swept frilled ears
      addHorn(
        [
          new THREE.Vector3(0, 0.1, 0.58),
          new THREE.Vector3(0, 0.42, 0.68),
          new THREE.Vector3(0, 0.78, 0.56),
          new THREE.Vector3(0, 0.96, 0.42),
        ],
        0.095,
        0.014,
      );
      // Broad frilled ears + secondary brow horns
      const earShape = new THREE.Shape();
      earShape.moveTo(0, 0);
      earShape.quadraticCurveTo(0.32, 0.22, 0.55, 0.1);
      earShape.quadraticCurveTo(0.42, -0.22, 0.06, -0.18);
      earShape.closePath();
      const earGeo = trackGeo(
        new THREE.ExtrudeGeometry(earShape, {
          depth: 0.035,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.015,
          bevelSegments: 2,
        }),
      );
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(earGeo, scaleMat);
        ear.position.set(s * 0.24, 0.12, -0.04);
        ear.rotation.set(0.15, s > 0 ? -0.85 : Math.PI + 0.85, 0.1);
        ear.castShadow = true;
        headGroup.add(ear);

        addHorn(
          [
            new THREE.Vector3(s * 0.17, 0.22, -0.05),
            new THREE.Vector3(s * 0.26, 0.32, -0.45),
            new THREE.Vector3(s * 0.28, 0.36, -0.78),
          ],
          0.055,
          0.01,
        );
      }
      break;
    }

    case 'dorsal-fin': {
      // Green Dragon: Sweeping tall serrated crest fin from brow down occiput
      const finShape = new THREE.Shape();
      finShape.moveTo(0.34, 0.14);
      finShape.lineTo(0.18, 0.48);
      finShape.lineTo(0.02, 0.36);
      finShape.lineTo(-0.18, 0.64);
      finShape.lineTo(-0.34, 0.45);
      finShape.lineTo(-0.62, 0.72);
      finShape.lineTo(-0.82, 0.32);
      finShape.lineTo(-0.45, 0.04);
      finShape.closePath();
      const finGeo = trackGeo(
        new THREE.ExtrudeGeometry(finShape, {
          depth: 0.04,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.015,
          bevelSegments: 2,
        }),
      );
      finGeo.translate(0, 0, -0.02);
      finGeo.rotateY(Math.PI / 2);
      const finMesh = new THREE.Mesh(finGeo, hornMat);
      finMesh.castShadow = true;
      headGroup.add(finMesh);

      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.2, 0.06, -0.02),
            new THREE.Vector3(s * 0.36, 0.12, -0.42),
            new THREE.Vector3(s * 0.4, 0.14, -0.72),
          ],
          0.045,
          0.008,
        );
      }
      break;
    }

    case 'forward-bull': {
      // Black Dragon: Iconic long twin horns sweeping FORWARD and up + chin spikes
      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.2, 0.2, -0.06),
            new THREE.Vector3(s * 0.44, 0.32, 0.18),
            new THREE.Vector3(s * 0.42, 0.34, 0.68),
            new THREE.Vector3(s * 0.28, 0.54, 1.08),
          ],
          0.082,
          0.012,
        );
        // Gaunt jaw spines
        addHorn(
          [
            new THREE.Vector3(s * 0.16, -0.04, 0.18),
            new THREE.Vector3(s * 0.24, -0.14, 0.02),
          ],
          0.032,
          0.006,
          hornMat,
          jawGroup,
        );
      }
      break;
    }

    case 'spiky-frill': {
      // White Dragon: Radiating spiky frost-frill crest + feral chin beard
      const spikeCount = 7;
      for (let i = 0; i < spikeCount; i++) {
        const frac = (i / (spikeCount - 1)) * 2 - 1; // -1 to 1
        const len = 0.72 - Math.abs(frac) * 0.18;
        addHorn(
          [
            new THREE.Vector3(frac * 0.22, 0.22 - Math.abs(frac) * 0.06, -0.02),
            new THREE.Vector3(frac * 0.48, 0.38 - Math.abs(frac) * 0.1, -len * 0.55),
            new THREE.Vector3(frac * 0.65, 0.44 - Math.abs(frac) * 0.14, -len),
          ],
          0.055,
          0.008,
        );
      }
      // Chin spikes
      for (const s of [-1, 0, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.08, -0.05, 0.45),
            new THREE.Vector3(s * 0.12, -0.22, 0.38),
          ],
          0.032,
          0.006,
          hornMat,
          jawGroup,
        );
      }
      break;
    }

    case 'whiskered-regal': {
      // Gold Dragon: Flowing twin horns + iconic long serpentine whiskers/barbels
      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.17, 0.22, -0.04),
            new THREE.Vector3(s * 0.26, 0.38, -0.58),
            new THREE.Vector3(s * 0.22, 0.46, -1.25),
            new THREE.Vector3(s * 0.18, 0.38, -1.62),
          ],
          0.072,
          0.012,
        );
        // Long flowing snout whisker/barbel
        addHorn(
          [
            new THREE.Vector3(s * 0.11, 0.0, 0.66),
            new THREE.Vector3(s * 0.34, -0.08, 0.52),
            new THREE.Vector3(s * 0.48, -0.24, 0.04),
            new THREE.Vector3(s * 0.38, -0.42, -0.52),
          ],
          0.026,
          0.006,
          scaleMat,
        );
        // Secondary cheek whisker
        addHorn(
          [
            new THREE.Vector3(s * 0.22, -0.04, 0.26),
            new THREE.Vector3(s * 0.42, -0.18, -0.12),
            new THREE.Vector3(s * 0.34, -0.34, -0.58),
          ],
          0.022,
          0.005,
          scaleMat,
        );
      }
      break;
    }

    case 'crested-noble': {
      // Silver Dragon: Swept-back noble metallic frill + sleek twin horns
      const crestShape = new THREE.Shape();
      crestShape.moveTo(0.28, 0.18);
      crestShape.quadraticCurveTo(0.05, 0.52, -0.55, 0.56);
      crestShape.lineTo(-0.88, 0.34);
      crestShape.lineTo(-0.35, 0.08);
      crestShape.closePath();
      const crestGeo = trackGeo(
        new THREE.ExtrudeGeometry(crestShape, {
          depth: 0.05,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.02,
          bevelSegments: 2,
        }),
      );
      crestGeo.translate(0, 0, -0.025);
      crestGeo.rotateY(Math.PI / 2);
      const crestMesh = new THREE.Mesh(crestGeo, scaleMat);
      crestMesh.castShadow = true;
      headGroup.add(crestMesh);

      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.19, 0.22, -0.02),
            new THREE.Vector3(s * 0.3, 0.42, -0.45),
            new THREE.Vector3(s * 0.36, 0.58, -1.04),
          ],
          0.07,
          0.01,
        );
      }
      break;
    }

    case 'coastal-ribbed': {
      // Bronze Dragon: Ribbed backward horns + wide aquatic cheek fins
      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.18, 0.22, -0.02),
            new THREE.Vector3(s * 0.32, 0.36, -0.52),
            new THREE.Vector3(s * 0.38, 0.28, -1.08),
          ],
          0.075,
          0.012,
        );
        // Coastal fin frills on cheeks
        for (let r = 0; r < 3; r++) {
          addHorn(
            [
              new THREE.Vector3(s * 0.24, 0.08 - r * 0.07, 0.05),
              new THREE.Vector3(s * (0.48 - r * 0.05), 0.06 - r * 0.09, -0.34),
              new THREE.Vector3(s * (0.58 - r * 0.08), 0.02 - r * 0.11, -0.68),
            ],
            0.036,
            0.007,
            scaleMat,
          );
        }
      }
      break;
    }

    case 'ridged-cheek': {
      // Copper Dragon: Long sweeping horns + layered terraced cheek plates
      const cheekGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.42));
      for (const s of [-1, 1]) {
        addHorn(
          [
            new THREE.Vector3(s * 0.17, 0.22, -0.02),
            new THREE.Vector3(s * 0.34, 0.46, -0.48),
            new THREE.Vector3(s * 0.48, 0.44, -1.16),
            new THREE.Vector3(s * 0.46, 0.34, -1.48),
          ],
          0.072,
          0.01,
        );
        const plate = new THREE.Mesh(cheekGeo, scaleMat);
        plate.position.set(s * 0.28, 0.02, -0.04);
        plate.rotation.set(0.08, s * 0.34, s * 0.18);
        plate.castShadow = true;
        headGroup.add(plate);
      }
      break;
    }

    case 'flared-plate': {
      // Brass Dragon: Iconic huge flared shield-like brow crest fanning back + chin horn
      const shieldShape = new THREE.Shape();
      shieldShape.moveTo(0, 0.18);
      shieldShape.quadraticCurveTo(0.45, 0.28, 0.72, -0.05);
      shieldShape.quadraticCurveTo(0.52, -0.35, 0.18, -0.25);
      shieldShape.lineTo(0, -0.15);
      shieldShape.lineTo(-0.18, -0.25);
      shieldShape.quadraticCurveTo(-0.52, -0.35, -0.72, -0.05);
      shieldShape.quadraticCurveTo(-0.45, 0.28, 0, 0.18);
      const shieldGeo = trackGeo(
        new THREE.ExtrudeGeometry(shieldShape, {
          depth: 0.045,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.02,
          bevelSegments: 2,
        }),
      );
      const shieldMesh = new THREE.Mesh(shieldGeo, scaleMat);
      shieldMesh.position.set(0, 0.22, -0.08);
      shieldMesh.rotation.x = -0.82;
      shieldMesh.castShadow = true;
      headGroup.add(shieldMesh);

      addHorn(
        [
          new THREE.Vector3(0, -0.06, 0.56),
          new THREE.Vector3(0, -0.24, 0.7),
        ],
        0.04,
        0.008,
        hornMat,
        jawGroup,
      );
      break;
    }

    case 'crystal-crown':
    case 'prism-halo':
    case 'orbital-spire':
    case 'spear-armored':
    case 'jagged-cluster': {
      // Gem Dragons: Faceted swept crystalline horns + levitating floating crystal crown shards!
      for (const s of [-1, 1]) {
        const hornSpread = style === 'spear-armored' ? 0.28 : 0.42;
        addHorn(
          [
            new THREE.Vector3(s * 0.18, 0.21, -0.02),
            new THREE.Vector3(s * hornSpread, 0.45, -0.45),
            new THREE.Vector3(s * (hornSpread + 0.08), 0.66, -1.02),
          ],
          0.072,
          0.012,
        );
      }

      const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
      shardGeo.scale(0.65, 2.35, 0.65);

      const count = style === 'prism-halo' ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const frac = (i / (count - 1)) * 2 - 1;
        const shard = new THREE.Mesh(shardGeo, hornMat);
        let pos: THREE.Vector3;
        if (style === 'prism-halo') {
          const ang = frac * 1.15;
          pos = new THREE.Vector3(Math.sin(ang) * 0.62, 0.42 + Math.cos(ang) * 0.34, -0.34);
          shard.rotation.set(-0.35, 0, -ang * 0.8);
        } else if (style === 'orbital-spire') {
          pos = new THREE.Vector3(frac * 0.55, 0.38 + (1 - Math.abs(frac)) * 0.28, -0.22 - Math.abs(frac) * 0.2);
          shard.rotation.set(-0.2, frac * 0.4, -frac * 0.35);
        } else if (style === 'spear-armored') {
          pos = new THREE.Vector3(frac * 0.48, 0.3 + (1 - Math.abs(frac)) * 0.32, -0.45);
          shard.rotation.set(-0.9, 0, -frac * 0.4);
        } else if (style === 'jagged-cluster') {
          pos = new THREE.Vector3(
            frac * 0.52 + (i % 2 ? 0.06 : -0.06),
            0.35 + ((i * 3) % 4) * 0.09,
            -0.18 - (i % 3) * 0.18,
          );
          shard.rotation.set(-0.55, frac * 0.6, -frac * 0.7);
        } else {
          // crystal-crown (Amethyst)
          pos = new THREE.Vector3(frac * 0.44, 0.52 - Math.abs(frac) * 0.14, -0.26 - Math.abs(frac) * 0.25);
          shard.rotation.set(-0.42, 0, -frac * 0.5);
        }
        shard.position.copy(pos);
        shard.scale.setScalar(1.05 - Math.abs(frac) * 0.25);
        shard.castShadow = true;
        headGroup.add(shard);
        floatingShards.push({
          mesh: shard,
          basePos: pos.clone(),
          baseRot: shard.rotation.clone(),
          phase: i * 1.15,
          amplitude: 0.055,
          speed: 2.4 + (i % 3) * 0.35,
        });
      }
      break;
    }

    case 'ninefold-crown': {
      // Io, the Ninefold Dragon: Towering lyre-curved cosmic twin horns + dramatic 7-spike royal thorn crown (compendium p. 70)
      for (const s of [-1, 1]) {
        // Colossal sweeping lyre-curved primary horns
        addHorn(
          [
            new THREE.Vector3(s * 0.18, 0.22, -0.02),
            new THREE.Vector3(s * 0.46, 0.56, -0.44),
            new THREE.Vector3(s * 0.62, 0.96, -0.96),
            new THREE.Vector3(s * 0.48, 1.38, -1.42),
          ],
          0.095,
          0.014,
        );
        // Secondary flared cheek horns
        addHorn(
          [
            new THREE.Vector3(s * 0.24, 0.04, 0.02),
            new THREE.Vector3(s * 0.54, 0.08, -0.34),
            new THREE.Vector3(s * 0.74, 0.02, -0.74),
          ],
          0.058,
          0.008,
        );
        // Lower jawline thorn spikes
        addHorn(
          [
            new THREE.Vector3(s * 0.2, -0.06, 0.06),
            new THREE.Vector3(s * 0.44, -0.14, -0.26),
            new THREE.Vector3(s * 0.52, -0.22, -0.54),
          ],
          0.04,
          0.006,
          hornMat,
          jawGroup,
        );
      }
      // Central radiating seven-point cosmic thorn crown between the great horns
      for (let i = 0; i < 5; i++) {
        const frac = (i / 4) * 2 - 1;
        const height = 0.88 - Math.abs(frac) * 0.22;
        addHorn(
          [
            new THREE.Vector3(frac * 0.16, 0.22, -0.08),
            new THREE.Vector3(frac * 0.28, 0.22 + height * 0.55, -0.45),
            new THREE.Vector3(frac * 0.34, 0.22 + height, -0.82),
          ],
          0.046,
          0.007,
        );
      }
      break;
    }

    case 'platinum-crest': {
      // Bahamut, the Platinum Dragon: Swept celestial fin-crest, twin imperial platinum horns & spiked jaw frills (compendium p. 86)
      for (const s of [-1, 1]) {
        // Sweeping royal platinum primary horns curving high & back
        addHorn(
          [
            new THREE.Vector3(s * 0.16, 0.21, -0.02),
            new THREE.Vector3(s * 0.34, 0.48, -0.44),
            new THREE.Vector3(s * 0.44, 0.72, -0.96),
            new THREE.Vector3(s * 0.38, 0.88, -1.36),
          ],
          0.082,
          0.012,
        );
        // Swept celestial cheek-fin spines (3 tiered swept blades per cheek)
        for (let k = 0; k < 3; k++) {
          const yOff = 0.08 - k * 0.095;
          const flare = 0.32 + k * 0.11;
          addHorn(
            [
              new THREE.Vector3(s * 0.22, yOff, -0.02),
              new THREE.Vector3(s * (0.32 + flare * 0.5), yOff - 0.02, -0.34 - k * 0.06),
              new THREE.Vector3(s * (0.28 + flare), yOff - 0.04, -0.74 - k * 0.08),
            ],
            0.042,
            0.007,
          );
        }
        // Sculpted lower chin / jaw beard spikes
        addHorn(
          [
            new THREE.Vector3(s * 0.14, -0.06, 0.14),
            new THREE.Vector3(s * 0.22, -0.2, -0.1),
            new THREE.Vector3(s * 0.26, -0.28, -0.34),
          ],
          0.032,
          0.006,
          hornMat,
          jawGroup,
        );
      }
      // Tall scalloped dorsal platinum head-crest running cleanly down the crown
      const crestShape = new THREE.Shape();
      crestShape.moveTo(0, 0.18);
      crestShape.lineTo(-0.22, 0.56);
      crestShape.quadraticCurveTo(-0.46, 0.48, -0.68, 0.74);
      crestShape.quadraticCurveTo(-0.92, 0.56, -1.16, 0.54);
      crestShape.lineTo(-0.88, 0.14);
      crestShape.closePath();
      const crestGeo = trackGeo(
        new THREE.ExtrudeGeometry(crestShape, {
          depth: 0.034,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
        }),
      );
      crestGeo.rotateY(Math.PI / 2);
      crestGeo.translate(-0.017, 0, 0);
      const crestMesh = new THREE.Mesh(crestGeo, hornMat);
      crestMesh.castShadow = true;
      headGroup.add(crestMesh);
      break;
    }
  }
}

function addTailTip(
  tailGroup: THREE.Group,
  tailCurve: THREE.CatmullRomCurve3,
  tipStyle: TailTipStyle,
  hornMat: THREE.Material,
  membraneMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  floatingShards: FloatingShard[],
) {
  const tipPos = tailCurve.getPointAt(1);
  const tipTan = tailCurve.getTangentAt(1);
  const tipHolder = new THREE.Group();
  tipHolder.position.copy(tipPos);
  tipHolder.rotation.y = Math.atan2(tipTan.x, tipTan.z);
  tailGroup.add(tipHolder);

  if (tipStyle === 'spade') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.24, 0.18, 0.14, 0.42);
    shape.lineTo(0, 0.72);
    shape.lineTo(-0.14, 0.42);
    shape.quadraticCurveTo(-0.24, 0.18, 0, 0);
    const geo = trackGeo(
      new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }),
    );
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, hornMat);
    mesh.castShadow = true;
    tipHolder.add(mesh);
  } else if (tipStyle === 'whip') {
    const geo = trackGeo(new THREE.ConeGeometry(0.06, 0.65, 6));
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, hornMat);
    mesh.position.z = 0.28;
    mesh.castShadow = true;
    tipHolder.add(mesh);
  } else if (tipStyle === 'club') {
    const maceGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
    const mace = new THREE.Mesh(maceGeo, hornMat);
    mace.position.z = 0.14;
    mace.castShadow = true;
    tipHolder.add(mace);
    const spikeGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.26, 6));
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const sp = new THREE.Mesh(spikeGeo, hornMat);
      sp.position.set(Math.cos(ang) * 0.16, Math.sin(ang) * 0.16, 0.14);
      sp.rotation.z = ang - Math.PI / 2;
      tipHolder.add(sp);
    }
  } else if (tipStyle === 'fin') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.28, 0.28, 0.04, 0.85);
    shape.quadraticCurveTo(-0.22, 0.35, 0, 0);
    const geo = trackGeo(new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }));
    geo.rotateY(Math.PI / 2);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, membraneMat);
    mesh.castShadow = true;
    tipHolder.add(mesh);
  } else if (tipStyle === 'crystal') {
    const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
    shardGeo.scale(0.65, 2.2, 0.65);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(shardGeo, hornMat);
      const pos = new THREE.Vector3((i - 1) * 0.18, i === 1 ? 0.08 : -0.02, 0.26 + (i === 1 ? 0.2 : 0));
      s.position.copy(pos);
      s.rotation.set(Math.PI / 2, 0, (i - 1) * 0.45);
      s.castShadow = true;
      tipHolder.add(s);
      floatingShards.push({
        mesh: s,
        basePos: pos.clone(),
        baseRot: s.rotation.clone(),
        phase: i * 1.8,
        amplitude: 0.045,
        speed: 2.6,
      });
    }
  }
}

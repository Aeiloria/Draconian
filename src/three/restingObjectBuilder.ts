import * as THREE from 'three';
import type { DragonSpec } from '../data/dragons';

export const REST_SPOT_POS = new THREE.Vector3(-4.15, 0, 2.65);

export interface RestingObjectAssembly {
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  hoverRing: THREE.Mesh;
  label: string;
  restWorldPos: THREE.Vector3;
  restYaw: number;
  update: (elapsed: number, hovered: boolean, isResting: boolean) => void;
  dispose: () => void;
}

export function getRestingObjectLabel(dragonId: string): string {
  const labels: Record<string, string> = {
    red: 'Molten Hoard Bed',
    blue: 'Fulgurite Storm Roost',
    green: 'Gnarled Canopy Cradle',
    black: 'Sunken Altar Slab',
    white: 'Glacial Ice Shelf',
    gold: 'Gilded Lotus Sanctuary Dais',
    silver: 'Cloud-Woven Alabaster Balcony',
    bronze: 'Salvaged Galleon Prow',
    copper: 'Balanced Canyon Perch',
    brass: 'Sunlit Oasis Carpet Dais',
    amethyst: 'Levitating Singularity Slab',
    crystal: 'Faceted Quartz Star-Cradle',
    emerald: 'Runic Jade Archive Slab',
    sapphire: 'Tactical Command Bastion',
    topaz: 'Driftwood & Amber Nest',
    fyrnanth: 'Scrying Crag & Fate-Orb',
    io: 'Ninefold Planar Disk',
    bahamut: 'Mithral & Gemstone Dais',
  };
  return labels[dragonId] || 'Dragon Perch';
}

export function createRestingObject(spec: DragonSpec): RestingObjectAssembly {
  const group = new THREE.Group();
  group.position.copy(REST_SPOT_POS);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const label = getRestingObjectLabel(spec.id);
  const isFloating =
    spec.id === 'amethyst' || spec.id === 'crystal' || spec.id === 'io' || spec.id === 'bahamut';
  let restHeight = 0.72;

  // Inner animated holder (allows levitating slabs for Gem dragons to hover gently)
  const contentGroup = new THREE.Group();
  group.add(contentGroup);

  // Subtle interactive halo ring around the base of the resting object
  const ringGeo = trackGeo(new THREE.RingGeometry(1.92, 2.12, 42));
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: spec.visual.rimLightColor,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const hoverRing = new THREE.Mesh(ringGeo, ringMat);
  hoverRing.position.y = -0.5;
  group.add(hoverRing);

  // Subtle upward beacon ring just below top surface that highlights on hover
  const rimHaloGeo = trackGeo(new THREE.TorusGeometry(1.68, 0.035, 8, 40));
  rimHaloGeo.rotateX(Math.PI / 2);
  const rimHaloMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: spec.visual.rimLightColor,
      emissive: new THREE.Color(spec.visual.rimLightColor),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.6,
      transparent: true,
      opacity: 0.65,
    }),
  );
  const rimHalo = new THREE.Mesh(rimHaloGeo, rimHaloMat);
  rimHalo.position.y = 0.2;
  contentGroup.add(rimHalo);

  // =========================================================================
  // BESPOKE MULTI-PART RESTING OBJECT PER DRAGON PERSONALITY
  // =========================================================================
  switch (spec.id) {
    case 'red': {
      // Molten Hoard Bed: Volcanic obsidian bowl overflowing with gold coins, rubies & a fallen crown
      restHeight = 0.78;
      const rockMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#21191a', roughness: 0.88, metalness: 0.12 }),
      );
      const goldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#eab32e', roughness: 0.2, metalness: 0.94 }),
      );
      const rubyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#ef4444',
          emissive: '#991b1b',
          emissiveIntensity: 0.8,
          roughness: 0.15,
        }),
      );

      const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.85, 2.25, 0.9, 12)), rockMat);
      base.position.y = -0.1;
      base.castShadow = true;
      base.receiveShadow = true;
      contentGroup.add(base);

      // Soft domed bed of gleaming gold coins
      const bed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.55, 1.8, 0.48, 16)), goldMat);
      bed.position.y = 0.54;
      bed.receiveShadow = true;
      contentGroup.add(bed);

      // Jeweled rim accents & tilted golden crown
      const gemGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const g = new THREE.Mesh(gemGeo, rubyMat);
        g.position.set(Math.cos(a) * 1.48, 0.74, Math.sin(a) * 1.48);
        contentGroup.add(g);
      }
      const crown = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.07, 6, 12)), goldMat);
      crown.position.set(1.25, 0.82, 0.7);
      crown.rotation.set(0.7, 0.3, 0.2);
      contentGroup.add(crown);
      break;
    }

    case 'blue': {
      // Fulgurite Storm Roost: Carved sandstone mesa throne ringed with lightning-fused blue glass spikes
      restHeight = 0.86;
      const sandMat = trackMat(new THREE.MeshStandardMaterial({ color: '#9c784c', roughness: 0.9 }));
      const glassMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#38bdf8',
          emissive: '#0284c7',
          emissiveIntensity: 0.85,
          roughness: 0.12,
          clearcoat: 1.0,
        }),
      );

      const tier1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.85, 2.2, 0.85, 8)), sandMat);
      tier1.position.y = -0.12;
      tier1.receiveShadow = true;
      const tier2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.55, 1.72, 0.56, 8)), sandMat);
      tier2.position.y = 0.58;
      tier2.receiveShadow = true;
      contentGroup.add(tier1, tier2);

      const spikeGeo = trackGeo(new THREE.ConeGeometry(0.16, 1.15, 5));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        const sp = new THREE.Mesh(spikeGeo, glassMat);
        sp.position.set(Math.cos(a) * 1.68, 0.72, Math.sin(a) * 1.68);
        sp.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
        contentGroup.add(sp);
      }
      break;
    }

    case 'green': {
      // Gnarled Canopy Cradle: Intertwined moss-covered ancient roots holding a soft fern-moss bed
      restHeight = 0.76;
      const barkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#33271e', roughness: 0.92 }));
      const mossMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b592e', roughness: 0.85 }));

      const mound = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.62, 2.1, 1.25, 14)), mossMat);
      mound.position.y = 0.12;
      mound.receiveShadow = true;
      contentGroup.add(mound);

      // Woven curving cradle roots wrapping around the rim
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 2.15, -0.5, Math.sin(a) * 2.15),
          new THREE.Vector3(Math.cos(a + 0.25) * 1.78, 0.65, Math.sin(a + 0.25) * 1.78),
          new THREE.Vector3(Math.cos(a + 0.55) * 1.6, 0.95, Math.sin(a + 0.55) * 1.6),
        ]);
        const rootMesh = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(c, 10, 0.15, 7, false)), barkMat);
        rootMesh.castShadow = true;
        contentGroup.add(rootMesh);
      }
      break;
    }

    case 'black': {
      // Sunken Altar Slab: Acid-etched ruined stone sarcophagus plinth emerging from the swamp
      restHeight = 0.74;
      const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: '#272c27', roughness: 0.85 }));
      const acidMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#84cc16',
          emissive: '#65a30d',
          emissiveIntensity: 1.4,
          roughness: 0.2,
        }),
      );

      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 1.15, 2.5)), stoneMat);
      base.position.y = 0.04;
      base.rotation.y = 0.45;
      base.receiveShadow = true;
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.35, 0.24, 2.72)), stoneMat);
      slab.position.y = 0.62;
      slab.rotation.y = 0.45;
      slab.receiveShadow = true;

      const runeStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.04, 0.12)), acidMat);
      runeStrip.position.set(0, 0.74, 0);
      runeStrip.rotation.y = 0.45;
      contentGroup.add(base, slab, runeStrip);
      break;
    }

    case 'white': {
      // Glacial Ice Shelf: Sculpted blue crystal ice ledge with snow blanket & icicle rim
      restHeight = 0.82;
      const iceMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#b4e0fc',
          roughness: 0.14,
          metalness: 0.08,
          clearcoat: 1.0,
        }),
      );
      const snowMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e6f1f8', roughness: 0.72 }));

      const block = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 2.15, 1.2, 7)), iceMat);
      block.position.y = 0.05;
      block.receiveShadow = true;
      const snowCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.66, 1.78, 0.24, 9)), snowMat);
      snowCap.position.y = 0.72;
      snowCap.receiveShadow = true;
      contentGroup.add(block, snowCap);

      const shardGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.95, 5));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.5;
        const ic = new THREE.Mesh(shardGeo, iceMat);
        ic.position.set(Math.cos(a) * 1.72, 0.72, Math.sin(a) * 1.72);
        ic.rotation.z = -Math.cos(a) * 0.25;
        contentGroup.add(ic);
      }
      break;
    }

    case 'gold': {
      // Gilded Lotus Sanctuary Dais: Marble meditation terrace with gold lotus petals & corner lanterns
      restHeight = 0.76;
      const marbleMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#d8d0be', roughness: 0.34, metalness: 0.15 }),
      );
      const goldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e0aa36', roughness: 0.18, metalness: 0.92 }),
      );
      const lanternMat = trackMat(new THREE.MeshBasicMaterial({ color: '#fef08a' }));

      const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.82, 2.08, 1.2, 24)), marbleMat);
      base.position.y = 0.08;
      base.receiveShadow = true;
      const topTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.78, 0.09, 8, 32)), goldMat);
      topTrim.rotation.x = Math.PI / 2;
      topTrim.position.y = 0.7;
      contentGroup.add(base, topTrim);

      // Lotus petals & warm sanctuary corner lanterns
      const lanternGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
      const postGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.65, 8));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(postGeo, goldMat);
        post.position.set(Math.cos(a) * 1.7, 0.92, Math.sin(a) * 1.7);
        const glow = new THREE.Mesh(lanternGeo, lanternMat);
        glow.position.set(Math.cos(a) * 1.7, 1.32, Math.sin(a) * 1.7);
        contentGroup.add(post, glow);
      }
      break;
    }

    case 'silver': {
      // Cloud-Woven Alabaster Balcony: Noble curved alabaster terrace nestled on cloud tufts
      restHeight = 0.84;
      const alabasterMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#d8e0ec', roughness: 0.3, metalness: 0.3 }),
      );
      const silverMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#eaf1fa', roughness: 0.15, metalness: 0.92 }),
      );
      const cloudMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e2ebf5', roughness: 0.95, transparent: true, opacity: 0.85 }),
      );

      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.45, 1.5, 12)), alabasterMat);
      col.position.y = -0.35;
      const deck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.85, 1.55, 0.42, 16)), alabasterMat);
      deck.position.y = 0.63;
      deck.receiveShadow = true;
      const rail = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.8, 0.07, 8, 32)), silverMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = 0.82;
      contentGroup.add(col, deck, rail);

      const puffGeo = trackGeo(new THREE.DodecahedronGeometry(0.65, 1));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set(Math.cos(a) * 1.45, 0.12, Math.sin(a) * 1.45);
        puff.scale.set(1.2, 0.55, 1.1);
        contentGroup.add(puff);
      }
      break;
    }

    case 'bronze': {
      // Salvaged Galleon Prow: Timber warship deck & bronze bow figurehead jutting from basalt
      restHeight = 0.78;
      const basaltMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b3238', roughness: 0.82 }));
      const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: '#593e28', roughness: 0.85 }));
      const bronzeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#c48642', roughness: 0.25, metalness: 0.88 }),
      );

      const rock = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 2.15, 0.95, 7)), basaltMat);
      rock.position.y = -0.08;
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.38, 2.3)), woodMat);
      deck.position.y = 0.59;
      deck.rotation.y = 0.45;
      deck.receiveShadow = true;
      const bow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.2, 1.5, 4)), woodMat);
      bow.rotation.set(0, 0.45 + Math.PI / 4, -Math.PI / 2);
      bow.position.set(1.6, 0.58, 0.75);
      const figurehead = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), bronzeMat);
      figurehead.position.set(2.25, 0.72, 1.05);
      contentGroup.add(rock, deck, bow, figurehead);
      break;
    }

    case 'copper': {
      // Balanced Canyon Perch: Sun-warmed red-rock tabletop hoodoo inlaid with turquoise crystals
      restHeight = 0.84;
      const redRockMat = trackMat(new THREE.MeshStandardMaterial({ color: '#9c5436', roughness: 0.86 }));
      const capMat = trackMat(new THREE.MeshStandardMaterial({ color: '#bf734d', roughness: 0.82 }));
      const turqMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#2dd4bf',
          emissive: '#0f766e',
          emissiveIntensity: 0.7,
          roughness: 0.15,
          clearcoat: 0.9,
        }),
      );

      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.5, 1.0, 8)), redRockMat);
      ped.position.y = -0.05;
      const table = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.88, 1.45, 0.45, 10)), capMat);
      table.position.y = 0.62;
      table.receiveShadow = true;
      contentGroup.add(ped, table);

      const cGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
      cGeo.scale(0.6, 1.9, 0.6);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const cr = new THREE.Mesh(cGeo, turqMat);
        cr.position.set(Math.cos(a) * 1.72, 0.74, Math.sin(a) * 1.72);
        cr.rotation.z = -Math.cos(a) * 0.35;
        contentGroup.add(cr);
      }
      break;
    }

    case 'brass': {
      // Sunlit Oasis Carpet Dais: Sandstone lounge platform draped with crimson-and-gold tapestry
      restHeight = 0.74;
      const sandMat = trackMat(new THREE.MeshStandardMaterial({ color: '#bd965c', roughness: 0.86 }));
      const carpetMat = trackMat(new THREE.MeshStandardMaterial({ color: '#8f241e', roughness: 0.78 }));
      const brassMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#ddb454', roughness: 0.22, metalness: 0.88 }),
      );

      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.2, 2.8)), sandMat);
      plinth.position.y = 0.04;
      plinth.rotation.y = 0.5;
      plinth.receiveShadow = true;
      const rug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.09, 2.45)), carpetMat);
      rug.position.y = 0.69;
      rug.rotation.y = 0.5;
      rug.receiveShadow = true;
      const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.96, 0.06, 2.56)), brassMat);
      trim.position.y = 0.66;
      trim.rotation.y = 0.5;
      contentGroup.add(plinth, trim, rug);
      break;
    }

    case 'amethyst':
    case 'crystal':
    case 'emerald':
    case 'sapphire':
    case 'topaz': {
      // Gem Dragon Rest Platforms: Faceted mineral slabs, floating runes & crystal corners
      restHeight = isFloating ? 1.02 : 0.78;
      const stoneColor =
        spec.id === 'crystal'
          ? '#8ca8c4'
          : spec.id === 'emerald'
            ? '#162921'
            : spec.id === 'sapphire'
              ? '#1b243e'
              : spec.id === 'topaz'
                ? '#594e3c'
                : '#231936';

      const baseMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: stoneColor,
          roughness: spec.id === 'crystal' ? 0.2 : 0.5,
          metalness: 0.28,
        }),
      );
      const gemMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: spec.visual.hornColor,
          emissive: new THREE.Color(spec.visual.primaryColor),
          emissiveIntensity: 0.75,
          roughness: 0.1,
          metalness: 0.25,
          clearcoat: 1.0,
          iridescence: 0.75,
        }),
      );

      const sides = spec.id === 'sapphire' || spec.id === 'amethyst' ? 6 : 8;
      const slab = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.78, isFloating ? 1.15 : 2.05, isFloating ? 0.65 : 1.28, sides)),
        baseMat,
      );
      slab.position.y = isFloating ? 0.68 : 0.1;
      slab.castShadow = true;
      slab.receiveShadow = true;
      contentGroup.add(slab);

      if (isFloating) {
        // Under-keel glowing levitation crystal beneath floating slab
        const keel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.75, 0.85, 6)), gemMat);
        keel.rotation.x = Math.PI;
        keel.position.y = -0.05;
        contentGroup.add(keel);
      }

      const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
      shardGeo.scale(0.65, 2.1, 0.65);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sh = new THREE.Mesh(shardGeo, gemMat);
        sh.position.set(Math.cos(a) * 1.65, restHeight + 0.05, Math.sin(a) * 1.65);
        sh.rotation.set(Math.sin(a) * 0.25, a, -Math.cos(a) * 0.25);
        contentGroup.add(sh);
      }
      break;
    }

    case 'fyrnanth': {
      // Scrying Crag & Fate-Orb: Dark frost-dusted basalt crag ledge with a luminous icy-blue crystal ball (compendium p. 68)
      restHeight = 0.84;
      const cragMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#1b2029', roughness: 0.86, metalness: 0.14 }),
      );
      const frostCapMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#cde8fa',
          roughness: 0.16,
          metalness: 0.1,
          clearcoat: 1.0,
        }),
      );
      const orbMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#7dd3fc',
          emissive: '#38bdf8',
          emissiveIntensity: 1.15,
          roughness: 0.05,
          metalness: 0.12,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.9,
        }),
      );
      const orbCoreMat = trackMat(new THREE.MeshBasicMaterial({ color: '#f0f9ff' }));

      const rockBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 2.25, 1.28, 7)), cragMat);
      rockBase.position.y = 0.1;
      rockBase.castShadow = true;
      rockBase.receiveShadow = true;
      const frostTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.68, 1.82, 0.18, 9)), frostCapMat);
      frostTop.position.y = 0.76;
      frostTop.receiveShadow = true;
      contentGroup.add(rockBase, frostTop);

      // Glowing Fate-Finder crystal ball nestled in a dark stone cradle on the rim
      const cradle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 8)), cragMat);
      cradle.position.set(1.38, 0.85, 0.82);
      const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.48, 20, 20)), orbMat);
      orb.position.set(1.38, 1.32, 0.82);
      const innerSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.42, 6)), orbCoreMat);
      innerSpire.position.set(1.38, 1.32, 0.82);
      const orbGlow = new THREE.PointLight('#38bdf8', 2.4, 8, 1.6);
      orbGlow.position.set(1.38, 1.4, 0.82);
      contentGroup.add(cradle, orb, innerSpire, orbGlow);
      break;
    }

    case 'io': {
      // Ninefold Planar Disk: Levitating obsidian-platinum disk ringed with 9 prismatic gemstones representing all dragon colors
      restHeight = 1.04;
      const diskMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#171d33', roughness: 0.24, metalness: 0.75 }),
      );
      const rimGoldMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#e5be67', roughness: 0.18, metalness: 0.94 }),
      );
      const keelMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#a5b4fc',
          emissive: '#6366f1',
          emissiveIntensity: 1.0,
          roughness: 0.1,
          clearcoat: 1.0,
        }),
      );

      const disk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.9, 1.45, 0.44, 36)), diskMat);
      disk.position.y = 0.82;
      disk.castShadow = true;
      disk.receiveShadow = true;
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.9, 0.075, 8, 36)), rimGoldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 1.0;
      const keel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.72, 0.85, 9)), keelMat);
      keel.rotation.x = Math.PI;
      keel.position.y = 0.15;
      contentGroup.add(disk, rim, keel);

      // Nine luminous gemstones of every dragon hue around the rim
      const nineColors = [
        '#ef4444', '#38bdf8', '#22c55e', '#f59e0b', '#e2e8f0',
        '#c084fc', '#f472b6', '#10b981', '#facc15',
      ];
      const gemGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const gMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: nineColors[i],
            emissive: nineColors[i],
            emissiveIntensity: 1.15,
            roughness: 0.12,
            metalness: 0.3,
          }),
        );
        const gem = new THREE.Mesh(gemGeo, gMat);
        gem.position.set(Math.cos(a) * 1.76, 1.12, Math.sin(a) * 1.76);
        contentGroup.add(gem);
      }
      break;
    }

    case 'bahamut': {
      // Mithral & Gemstone Dais: Levitating Mount Celestia terrace forged from gleaming mithral & huge radiant gemstones
      restHeight = 1.02;
      const mithralMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#dce8f5',
          roughness: 0.14,
          metalness: 0.94,
          clearcoat: 1.0,
          iridescence: 0.65,
        }),
      );
      const goldTrimMat = trackMat(
        new THREE.MeshStandardMaterial({ color: '#f3cb68', roughness: 0.18, metalness: 0.92 }),
      );
      const keelMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#7dd3fc',
          emissive: '#38bdf8',
          emissiveIntensity: 1.1,
          roughness: 0.08,
          clearcoat: 1.0,
        }),
      );

      const terrace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.9, 1.4, 0.48, 12)), mithralMat);
      terrace.position.y = 0.78;
      terrace.castShadow = true;
      terrace.receiveShadow = true;
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.88, 0.075, 8, 36)), goldTrimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.0;
      const keel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.75, 0.9, 8)), keelMat);
      keel.rotation.x = Math.PI;
      keel.position.y = 0.12;
      contentGroup.add(terrace, ring, keel);

      // Six radiant cathedral gemstones inlaid around the mithral terrace + golden canary perch orbs
      const jewelHues = ['#38bdf8', '#fde047', '#34d399', '#f472b6', '#60a5fa', '#fbbf24'];
      const jewelGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
      jewelGeo.scale(0.78, 1.65, 0.78);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const jMat = trackMat(
          new THREE.MeshPhysicalMaterial({
            color: jewelHues[i],
            emissive: jewelHues[i],
            emissiveIntensity: 0.95,
            roughness: 0.08,
            clearcoat: 1.0,
          }),
        );
        const j = new THREE.Mesh(jewelGeo, jMat);
        j.position.set(Math.cos(a) * 1.74, 1.14, Math.sin(a) * 1.74);
        contentGroup.add(j);
      }
      break;
    }
  }

  rimHalo.position.y = restHeight - 0.08;

  // Dedicated invisible hit proxy collider on Layer 1 for zero-cost raycasting
  const hitGeo = trackGeo(new THREE.CylinderGeometry(2.15, 2.25, 2.1, 14));
  const hitMat = trackMat(
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.position.y = 0.65;
  hitProxy.layers.set(1);
  hitProxy.userData.interactableType = 'rest-object';
  group.add(hitProxy);

  const restWorldPos = new THREE.Vector3(
    REST_SPOT_POS.x,
    restHeight,
    REST_SPOT_POS.z,
  );

  return {
    group,
    hitProxy,
    hoverRing,
    label,
    restWorldPos,
    restYaw: 0.68, // Angles dragon warmly toward viewer when curled up on perch
    update: (elapsed, hovered, isResting) => {
      if (isFloating) {
        const bob = Math.sin(elapsed * 1.7) * 0.08;
        contentGroup.position.y = bob;
        restWorldPos.y = restHeight + bob;
      }
      const targetOpacity = hovered ? 0.88 : isResting ? 0.58 : 0.34;
      ringMat.opacity += (targetOpacity - ringMat.opacity) * 0.15;
      const targetEmissive = hovered ? 1.55 : isResting ? 0.9 : 0.45;
      rimHaloMat.emissiveIntensity += (targetEmissive - rimHaloMat.emissiveIntensity) * 0.15;
      hoverRing.scale.setScalar(hovered ? 1.05 : 1.0);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

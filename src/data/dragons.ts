export type DragonFamily = 'chromatic' | 'metallic' | 'gem' | 'legendary';

export type HornStyle =
  | 'swept-twin'       // Red
  | 'nasal-rhino'      // Blue
  | 'dorsal-fin'       // Green
  | 'forward-bull'     // Black
  | 'spiky-frill'      // White
  | 'whiskered-regal'  // Gold
  | 'crested-noble'    // Silver
  | 'coastal-ribbed'   // Bronze
  | 'ridged-cheek'     // Copper
  | 'flared-plate'     // Brass
  | 'crystal-crown'    // Amethyst
  | 'prism-halo'       // Crystal / Fyrnanth
  | 'orbital-spire'    // Emerald
  | 'spear-armored'    // Sapphire
  | 'jagged-cluster'   // Topaz
  | 'ninefold-crown'   // Io
  | 'platinum-crest';  // Bahamut

export type TailTipStyle = 'spade' | 'whip' | 'club' | 'fin' | 'crystal';
export type BreathShape = 'cone' | 'line';
export type BiomeType =
  | 'volcanic'
  | 'desert'
  | 'forest'
  | 'swamp'
  | 'glacier'
  | 'sanctuary'
  | 'cloud'
  | 'coastal'
  | 'canyon'
  | 'arcane-crystal'
  | 'outlands'
  | 'celestia';

export interface DragonAction {
  name: string;
  description: string;
  attackBonus?: number;
  damageDice?: string;
  damageType?: string;
  saveDC?: number;
  saveAbility?: string;
  isBreathWeapon?: boolean;
  isSignaturePower?: boolean;
  recharge?: string;
}

export interface DragonTrait {
  name: string;
  description: string;
}

export interface DragonLegendaryAction {
  name: string;
  cost: number;
  description: string;
}

export interface DragonVisualProfile {
  primaryColor: string;
  secondaryColor: string;
  bellyColor: string;
  membraneColor: string;
  hornColor: string;
  eyeColor: string;
  breathColor: string;
  breathSecondaryColor: string;
  rimLightColor: string;
  bgTint: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  iridescence: number;
  emissiveTint: string;
  emissiveIntensity: number;
  hornStyle: HornStyle;
  tailTip: TailTipStyle;
  biome: BiomeType;
  breathShape: BreathShape;
  neckLength: number;   // multiplier around 1.0
  bulk: number;         // torso girth multiplier around 1.0
  wingspan: number;     // wing scale multiplier around 1.0
  crestHeight: number;  // dorsal spine scale multiplier around 1.0
  isGemFloating: boolean;
  scaleOpacity?: number;
  membraneOpacity?: number;
  membraneEmissiveTint?: string;
}

export interface DragonSpec {
  id: string;
  name: string;
  shortName: string;
  family: DragonFamily;
  epicTitle?: string;
  sizeScale?: string;
  size: string;
  alignment: string;
  element: string;
  habitat: string;
  lairTitle: string;
  armorClass: number;
  armorNote: string;
  hitPoints: number;
  hitDice: string;
  speed: string;
  abilities: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  savingThrows: { ability: 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA'; bonus: number }[];
  skills: string;
  damageImmunities: string;
  damageResistances?: string;
  conditionImmunities?: string;
  senses: string;
  languages: string;
  challengeRating: string;
  xp: string;
  proficiencyBonus: number;
  traits: DragonTrait[];
  actions: DragonAction[];
  legendaryActionIntro: string;
  legendaryActions: DragonLegendaryAction[];
  lairActions: string[];
  regionalEffects: string[];
  lore: string;
  visual: DragonVisualProfile;
}

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export const DRAGONS: DragonSpec[] = [
  // =========================================================================
  // CHROMATIC DRAGONS (5)
  // =========================================================================
  {
    id: 'red',
    name: 'Ancient Red Dragon',
    shortName: 'Red',
    family: 'chromatic',
    size: 'Gargantuan',
    alignment: 'Chaotic Evil',
    element: 'Fire',
    habitat: 'Volcanic Peaks & Caverns',
    lairTitle: 'The Obsidian Caldera Hoard',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 546,
    hitDice: '28d20 + 252',
    speed: '40 ft., climb 40 ft., fly 80 ft.',
    abilities: { str: 30, dex: 10, con: 29, int: 18, wis: 15, cha: 23 },
    savingThrows: [
      { ability: 'DEX', bonus: 7 },
      { ability: 'CON', bonus: 16 },
      { ability: 'WIS', bonus: 9 },
      { ability: 'CHA', bonus: 13 },
    ],
    skills: 'Perception +16, Stealth +7',
    damageImmunities: 'Fire',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 26',
    languages: 'Common, Draconic',
    challengeRating: '24',
    xp: '62,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 17,
        damageDice: '2d10 + 10 + 4d6',
        damageType: 'piercing + fire',
        description:
          'Melee Weapon Attack: +17 to hit, reach 15 ft., one target. Hit: 21 (2d10 + 10) piercing damage plus 14 (4d6) fire damage.',
      },
      {
        name: 'Claw',
        attackBonus: 17,
        damageDice: '2d6 + 10',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +17 to hit, reach 10 ft., one target. Hit: 17 (2d6 + 10) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 17,
        damageDice: '2d8 + 10',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +17 to hit, reach 20 ft., one target. Hit: 19 (2d8 + 10) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 21,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet and aware of it must succeed on a DC 21 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Fire Breath',
        recharge: 'Recharge 5–6',
        saveDC: 24,
        saveAbility: 'DEX',
        damageDice: '26d6',
        damageType: 'fire',
        isBreathWeapon: true,
        description:
          'The dragon exhales fire in a 90-foot cone. Each creature in that area must make a DC 24 Dexterity saving throw, taking 91 (26d6) fire damage on a failed save, or half as much on a successful one.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 25 Dexterity saving throw or take 17 (2d6 + 10) bludgeoning damage and be knocked prone. The dragon can then fly up to half its flying speed.',
      },
    ],
    lairActions: [
      'Magma erupts from a point on the ground within 120 feet, creating a 20-foot-high, 5-foot-radius geyser (DC 15 DEX save, 6d6 fire damage).',
      'A tremor shakes the lair in a 60-foot radius around the dragon (DC 15 DEX save or knocked prone; loose stone falls for 3d6 bludgeoning).',
      'Volcanic gases form a 20-foot-radius cloud within 120 feet; creatures starting their turn inside must succeed on a DC 13 CON save or be incapacitated.',
    ],
    regionalEffects: [
      'Small earthquakes are common within 6 miles of the dragon\'s lair.',
      'Water sources within 1 mile of the lair are supernaturally warm and tainted by sulfur.',
      'Rocky fissures within 1 mile form portals to the Elemental Plane of Fire, allowing fiery creatures into the world.',
    ],
    lore: 'The most covetous, tyrannical, and feared of all chromatic dragons. Crowned with sweeping scarlet-black horns and smelling eternally of sulfur and ash, an ancient red dragon rules volcanic calderas from atop towering beds of plundered gold.',
    visual: {
      primaryColor: '#9c1d18',
      secondaryColor: '#5c100d',
      bellyColor: '#b36b3c',
      membraneColor: '#4a1210',
      hornColor: '#1f1918',
      eyeColor: '#ffaa00',
      breathColor: '#ff5511',
      breathSecondaryColor: '#ffdd44',
      rimLightColor: '#ff6a2b',
      bgTint: '#140c0b',
      metalness: 0.2,
      roughness: 0.42,
      clearcoat: 0.25,
      iridescence: 0,
      emissiveTint: '#3a0800',
      emissiveIntensity: 0.18,
      hornStyle: 'swept-twin',
      tailTip: 'spade',
      biome: 'volcanic',
      breathShape: 'cone',
      neckLength: 1.0,
      bulk: 1.12,
      wingspan: 1.08,
      crestHeight: 1.15,
      isGemFloating: false,
    },
  },
  {
    id: 'blue',
    name: 'Ancient Blue Dragon',
    shortName: 'Blue',
    family: 'chromatic',
    size: 'Gargantuan',
    alignment: 'Lawful Evil',
    element: 'Lightning',
    habitat: 'Arid Deserts & Badlands',
    lairTitle: 'The Storm-Glass Sandstone Mesa',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 481,
    hitDice: '26d20 + 208',
    speed: '40 ft., burrow 40 ft., fly 80 ft.',
    abilities: { str: 29, dex: 10, con: 27, int: 18, wis: 17, cha: 21 },
    savingThrows: [
      { ability: 'DEX', bonus: 7 },
      { ability: 'CON', bonus: 15 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 12 },
    ],
    skills: 'Perception +17, Stealth +7',
    damageImmunities: 'Lightning',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 27',
    languages: 'Common, Draconic',
    challengeRating: '23',
    xp: '50,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 16,
        damageDice: '2d10 + 9 + 2d10',
        damageType: 'piercing + lightning',
        description:
          'Melee Weapon Attack: +16 to hit, reach 15 ft., one target. Hit: 20 (2d10 + 9) piercing damage plus 11 (2d10) lightning damage.',
      },
      {
        name: 'Claw',
        attackBonus: 16,
        damageDice: '2d6 + 9',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +16 to hit, reach 10 ft., one target. Hit: 16 (2d6 + 9) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 16,
        damageDice: '2d8 + 9',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +16 to hit, reach 20 ft., one target. Hit: 18 (2d8 + 9) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 20,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 20 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Lightning Breath',
        recharge: 'Recharge 5–6',
        saveDC: 23,
        saveAbility: 'DEX',
        damageDice: '16d10',
        damageType: 'lightning',
        isBreathWeapon: true,
        description:
          'The dragon exhales lightning in a 120-foot line that is 10 feet wide. Each creature in that line must make a DC 23 Dexterity saving throw, taking 88 (16d10) lightning damage on a failed save, or half as much on a successful one.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 24 Dexterity saving throw or take 16 (2d6 + 9) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'Part of the ceiling collapses above one creature within 120 feet (DC 15 DEX save, 3d6 bludgeoning damage, knocked prone and buried).',
      'A cloud of sand swirls about in a 20-foot-radius sphere within 120 feet; creatures must make a DC 15 CON save or be blinded for 1 minute.',
      'Lightning arcs in a 5-foot-wide line between two solid surfaces within 120 feet (DC 15 DEX save, 3d6 lightning damage).',
    ],
    regionalEffects: [
      'Thunderstorms rage within 6 miles of the lair.',
      'Dust devils scour the land within 6 miles of the lair, obscuring vision and shifting dunes.',
      'Hidden sinkholes form in and around the dragon\'s lair, dropping unwary travelers into caverns below.',
    ],
    lore: 'Vain, territorial overlords of sun-blasted mesas and storm-wracked deserts. Instantly recognized by their towering curved nasal horn and broad frilled ears, blue dragons burrow beneath dunes to ambush caravans with ozone-scented bolts of lightning.',
    visual: {
      primaryColor: '#1a4999',
      secondaryColor: '#0e285c',
      bellyColor: '#98a9c4',
      membraneColor: '#1b2d52',
      hornColor: '#d8ceb8',
      eyeColor: '#5ce1ff',
      breathColor: '#38bdf8',
      breathSecondaryColor: '#e0f2fe',
      rimLightColor: '#38bdf8',
      bgTint: '#0b0e17',
      metalness: 0.28,
      roughness: 0.36,
      clearcoat: 0.35,
      iridescence: 0.1,
      emissiveTint: '#031e42',
      emissiveIntensity: 0.2,
      hornStyle: 'nasal-rhino',
      tailTip: 'spade',
      biome: 'desert',
      breathShape: 'line',
      neckLength: 0.98,
      bulk: 1.06,
      wingspan: 1.04,
      crestHeight: 0.9,
      isGemFloating: false,
    },
  },
  {
    id: 'green',
    name: 'Ancient Green Dragon',
    shortName: 'Green',
    family: 'chromatic',
    size: 'Gargantuan',
    alignment: 'Lawful Evil',
    element: 'Poison',
    habitat: 'Ancient Primeval Forests',
    lairTitle: 'The Whispering Primeval Hollow',
    armorClass: 21,
    armorNote: 'natural armor',
    hitPoints: 385,
    hitDice: '22d20 + 154',
    speed: '40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 27, dex: 12, con: 25, int: 20, wis: 17, cha: 19 },
    savingThrows: [
      { ability: 'DEX', bonus: 8 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 11 },
    ],
    skills: 'Deception +11, Insight +10, Perception +17, Persuasion +11, Stealth +8',
    damageImmunities: 'Poison',
    conditionImmunities: 'Poisoned',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 27',
    languages: 'Common, Draconic',
    challengeRating: '22',
    xp: '41,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8 + 3d6',
        damageType: 'piercing + poison',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 10 (3d6) poison damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '4d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 22 (4d6 + 8) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 15,
        damageDice: '2d8 + 8',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +15 to hit, reach 20 ft., one target. Hit: 17 (2d8 + 8) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 19,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 19 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Poison Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'CON',
        damageDice: '22d6',
        damageType: 'poison',
        isBreathWeapon: true,
        description:
          'The dragon exhales poisonous gas in a 90-foot cone. Each creature in that area must make a DC 22 Constitution saving throw, taking 77 (22d6) poison damage on a failed save, or half as much on a successful one.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 23 Dexterity saving throw or take 15 (2d6 + 8) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'Grasping roots and vines erupt in a 20-foot radius centered on a point within 120 feet (DC 15 STR save or restrained).',
      'A wall of tangled brush springs into existence along a 30-foot-long, 10-foot-high barrier, providing three-quarters cover.',
      'Magical fog billows around one creature within 120 feet; it must succeed on a DC 15 WIS save or be charmed by the dragon until initiative count 20 next round.',
    ],
    regionalEffects: [
      'Thickets form labyrinthine passages within 1 mile of the dragon\'s lair, acting as difficult terrain for intruders.',
      'Within 1 mile of the lair, winds carry the faint, acrid scent of chlorine and whispered echoes.',
      'Rodents and birds within 1 mile serve as the dragon\'s eyes and ears, alerting it to trespassers.',
    ],
    lore: 'Cunning, silken-tongued manipulators draped in deep emerald scales and crowned with a sweeping serrated fin crest. Ancient green dragons collect secrets, broken oaths, and living pawns within lightless primeval woods.',
    visual: {
      primaryColor: '#1c6334',
      secondaryColor: '#0e361c',
      bellyColor: '#8ba365',
      membraneColor: '#1b3d24',
      hornColor: '#263322',
      eyeColor: '#b7ff29',
      breathColor: '#4ade80',
      breathSecondaryColor: '#bef264',
      rimLightColor: '#4ade80',
      bgTint: '#09120c',
      metalness: 0.18,
      roughness: 0.38,
      clearcoat: 0.3,
      iridescence: 0.15,
      emissiveTint: '#06240e',
      emissiveIntensity: 0.15,
      hornStyle: 'dorsal-fin',
      tailTip: 'whip',
      biome: 'forest',
      breathShape: 'cone',
      neckLength: 1.18,
      bulk: 0.92,
      wingspan: 1.02,
      crestHeight: 1.35,
      isGemFloating: false,
    },
  },
  {
    id: 'black',
    name: 'Ancient Black Dragon',
    shortName: 'Black',
    family: 'chromatic',
    size: 'Gargantuan',
    alignment: 'Chaotic Evil',
    element: 'Acid',
    habitat: 'Fetid Swamps & Sunken Ruins',
    lairTitle: 'The Sunken Acidic Necropolis',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 367,
    hitDice: '21d20 + 147',
    speed: '40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 27, dex: 14, con: 25, int: 16, wis: 15, cha: 19 },
    savingThrows: [
      { ability: 'DEX', bonus: 9 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 9 },
      { ability: 'CHA', bonus: 11 },
    ],
    skills: 'Perception +16, Stealth +9',
    damageImmunities: 'Acid',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 26',
    languages: 'Common, Draconic',
    challengeRating: '21',
    xp: '33,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8 + 2d8',
        damageType: 'piercing + acid',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 9 (2d8) acid damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 15,
        damageDice: '2d8 + 8',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +15 to hit, reach 20 ft., one target. Hit: 17 (2d8 + 8) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 19,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 19 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Acid Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'DEX',
        damageDice: '15d8',
        damageType: 'acid',
        isBreathWeapon: true,
        description:
          'The dragon exhales acid in a 90-foot line that is 10 feet wide. Each creature in that line must make a DC 22 Dexterity saving throw, taking 67 (15d8) acid damage on a failed save, or half as much on a successful one.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 23 Dexterity saving throw or take 15 (2d6 + 8) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'Pools of murky water within 120 feet surge outward in a grasping tide (DC 15 STR save or pulled 20 feet into the water and knocked prone).',
      'A swarm of biting insects fills a 20-foot-radius sphere within 120 feet, lightly obscuring it and dealing 1d6 piercing damage on a failed DC 15 CON save.',
      'Magical darkness spreads from a point within 120 feet in a 20-foot radius until initiative count 20 on the next round.',
    ],
    regionalEffects: [
      'The land within 6 miles of the lair takes twice as long as normal to traverse as bogs and mire swallow paths.',
      'Water sources within 1 mile of the lair are supernaturally fouled and acidic, unfit for drinking.',
      'Fog lightly obscures the land within 6 miles of the lair.',
    ],
    lore: 'Skull-faced harbingers of decay with twin forward-curving horns and acid-pitted obsidian scales. Black dragons delight in the collapse of empires, haunting drowned temples where they dissolve their prey with caustic streams.',
    visual: {
      primaryColor: '#25282c',
      secondaryColor: '#121417',
      bellyColor: '#454a42',
      membraneColor: '#1c241d',
      hornColor: '#c9c1a8',
      eyeColor: '#a3e635',
      breathColor: '#84cc16',
      breathSecondaryColor: '#d9f99d',
      rimLightColor: '#84cc16',
      bgTint: '#0b0e0a',
      metalness: 0.25,
      roughness: 0.34,
      clearcoat: 0.4,
      iridescence: 0.1,
      emissiveTint: '#0c1a04',
      emissiveIntensity: 0.14,
      hornStyle: 'forward-bull',
      tailTip: 'whip',
      biome: 'swamp',
      breathShape: 'line',
      neckLength: 1.08,
      bulk: 0.94,
      wingspan: 1.05,
      crestHeight: 1.05,
      isGemFloating: false,
    },
  },
  {
    id: 'white',
    name: 'Ancient White Dragon',
    shortName: 'White',
    family: 'chromatic',
    size: 'Gargantuan',
    alignment: 'Chaotic Evil',
    element: 'Cold',
    habitat: 'Arctic Glaciers & Frozen Peaks',
    lairTitle: 'The Glacial Trophy Cavern',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 333,
    hitDice: '18d20 + 144',
    speed: '40 ft., burrow 40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 26, dex: 10, con: 26, int: 10, wis: 13, cha: 14 },
    savingThrows: [
      { ability: 'DEX', bonus: 6 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 7 },
      { ability: 'CHA', bonus: 8 },
    ],
    skills: 'Perception +13, Stealth +6',
    damageImmunities: 'Cold',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 23',
    languages: 'Common, Draconic',
    challengeRating: '20',
    xp: '25,000 XP',
    proficiencyBonus: 6,
    traits: [
      {
        name: 'Ice Walk',
        description:
          'The dragon can move across and climb icy surfaces without needing to make an ability check. Difficult terrain composed of ice or snow doesn\'t cost it extra movement.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 14,
        damageDice: '2d10 + 8 + 2d8',
        damageType: 'piercing + cold',
        description:
          'Melee Weapon Attack: +14 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 9 (2d8) cold damage.',
      },
      {
        name: 'Claw',
        attackBonus: 14,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +14 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 14,
        damageDice: '2d8 + 8',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +14 to hit, reach 20 ft., one target. Hit: 17 (2d8 + 8) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 16,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 16 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Cold Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'CON',
        damageDice: '16d8',
        damageType: 'cold',
        isBreathWeapon: true,
        description:
          'The dragon exhales an icy blast in a 90-foot cone. Each creature in that area must make a DC 22 Constitution saving throw, taking 72 (16d8) cold damage on a failed save, or half as much on a successful one.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 22 Dexterity saving throw or take 15 (2d6 + 8) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'Freezing fog fills a 20-foot-radius sphere within 120 feet; creatures inside must make a DC 15 CON save or take 3d6 cold damage.',
      'Jagged ice shards fall from the ceiling, striking up to three creatures underneath (DC 15 DEX save, 3d6 piercing damage).',
      'The dragon creates an opaque wall of solid ice up to 30 feet long, 30 feet high, and 1 foot thick on a solid surface it can see.',
    ],
    regionalEffects: [
      'Chilly fog lightly obscures the land within 6 miles of the dragon\'s lair.',
      'Freezing precipitation falls within 6 miles of the lair, sometimes forming blizzard conditions.',
      'Icy walls block off areas in the dragon\'s lair, encasing frozen trophies of past hunts.',
    ],
    lore: 'Feral, relentless apex hunters of the endless tundra. Sporting a swept-back frill of icicle-like spines and frost-rimed white scales, white dragons remember every slight and freeze their greatest vanquished foes in glacial galleries.',
    visual: {
      primaryColor: '#d9e4ec',
      secondaryColor: '#9db4c4',
      bellyColor: '#eef5fa',
      membraneColor: '#8ba4b8',
      hornColor: '#a8c3d6',
      eyeColor: '#38d9ff',
      breathColor: '#bae6fd',
      breathSecondaryColor: '#ffffff',
      rimLightColor: '#7dd3fc',
      bgTint: '#0b1016',
      metalness: 0.12,
      roughness: 0.32,
      clearcoat: 0.55,
      iridescence: 0.2,
      emissiveTint: '#0b2236',
      emissiveIntensity: 0.14,
      hornStyle: 'spiky-frill',
      tailTip: 'club',
      biome: 'glacier',
      breathShape: 'cone',
      neckLength: 0.88,
      bulk: 1.15,
      wingspan: 0.96,
      crestHeight: 1.18,
      isGemFloating: false,
    },
  },

  // =========================================================================
  // METALLIC DRAGONS (5)
  // =========================================================================
  {
    id: 'gold',
    name: 'Ancient Gold Dragon',
    shortName: 'Gold',
    family: 'metallic',
    size: 'Gargantuan',
    alignment: 'Lawful Good',
    element: 'Fire & Weakening',
    habitat: 'Secluded Highland Sanctuaries',
    lairTitle: 'The Gilded Lotus Sanctuary',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 546,
    hitDice: '28d20 + 252',
    speed: '40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 30, dex: 14, con: 29, int: 18, wis: 17, cha: 28 },
    savingThrows: [
      { ability: 'DEX', bonus: 9 },
      { ability: 'CON', bonus: 16 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 16 },
    ],
    skills: 'Insight +10, Perception +17, Persuasion +16, Stealth +9',
    damageImmunities: 'Fire',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 27',
    languages: 'Common, Draconic',
    challengeRating: '24',
    xp: '62,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 17,
        damageDice: '2d10 + 10',
        damageType: 'piercing',
        description:
          'Melee Weapon Attack: +17 to hit, reach 15 ft., one target. Hit: 21 (2d10 + 10) piercing damage.',
      },
      {
        name: 'Claw',
        attackBonus: 17,
        damageDice: '2d6 + 10',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +17 to hit, reach 10 ft., one target. Hit: 17 (2d6 + 10) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 17,
        damageDice: '2d8 + 10',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +17 to hit, reach 20 ft., one target. Hit: 19 (2d8 + 10) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 24,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 24 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Fire Breath',
        recharge: 'Recharge 5–6',
        saveDC: 24,
        saveAbility: 'DEX',
        damageDice: '13d10',
        damageType: 'fire',
        isBreathWeapon: true,
        description:
          'Much like red dragons, their sworn enemies, the gold dragon exhales an intense gout of fire in a 90-foot cone hot enough to melt non-magical metal armor into slag (DC 24 Dexterity save, 71 [13d10] fire damage on a fail, or half on a success).',
      },
      {
        name: 'Weakening Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 24,
        saveAbility: 'STR',
        isBreathWeapon: true,
        isSignaturePower: true,
        description:
          'The dragon exhales powerful golden energy in a 90-foot cone that magically weakens foes in its path. Each creature in that area must succeed on a DC 24 Strength saving throw or have disadvantage on Strength-based attack rolls, ability checks, and saving throws for 1 minute.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically polymorphs into a humanoid or beast that has a challenge rating no higher than its own, or back into its true form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 25 Dexterity saving throw or take 17 (2d6 + 10) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'The dragon glimpses the future, gaining advantage on attack rolls, ability checks, and saving throws until initiative count 20 on the next round.',
      'One creature the dragon can see within 120 feet must succeed on a DC 15 CHA save or be banished to a harmless dream plane until the next initiative count 20.',
    ],
    regionalEffects: [
      'Whenever a creature with an intelligence of 3 or higher comes within 30 feet of a water source within 1 mile of the lair, the dragon becomes aware of its presence.',
      'Gems and pearls within 1 mile of the lair sparkle with unusual brilliance, and dreams within 6 miles are unusually prophetic.',
      'Banks of shimmering golden mist appear throughout regions under a gold dragon’s protection.',
    ],
    lore: 'The most powerful and majestic of all metallic dragons—wise, strong, and fervently opposing evil wherever it is found. Somber and aloof by nature, gold dragons prefer privacy and secrecy over mortal company, hiding their refuges on mist-shrouded islands, forgotten ruins, or caves behind sparkling waterfalls with hoards sealed behind powerful magical wards and traps.',
    visual: {
      primaryColor: '#dfa126',
      secondaryColor: '#7d4910',
      bellyColor: '#f2e0c4',
      membraneColor: '#5e2b18',
      hornColor: '#5c3410',
      eyeColor: '#fff5b8',
      breathColor: '#f59e0b',
      breathSecondaryColor: '#fef08a',
      rimLightColor: '#fbbf24',
      bgTint: '#14110a',
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 0.48,
      iridescence: 0.1,
      emissiveTint: '#362000',
      emissiveIntensity: 0.14,
      hornStyle: 'whiskered-regal',
      tailTip: 'fin',
      biome: 'sanctuary',
      breathShape: 'cone',
      neckLength: 1.24,
      bulk: 1.0,
      wingspan: 1.15,
      crestHeight: 1.24,
      isGemFloating: false,
    },
  },
  {
    id: 'silver',
    name: 'Ancient Silver Dragon',
    shortName: 'Silver',
    family: 'metallic',
    size: 'Gargantuan',
    alignment: 'Lawful Good',
    element: 'Cold & Paralyzing',
    habitat: 'Cloud-Wreathed Alpine Spires',
    lairTitle: 'The Cloud-Stone Alpine Citadel',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 487,
    hitDice: '25d20 + 225',
    speed: '40 ft., fly 80 ft.',
    abilities: { str: 30, dex: 10, con: 29, int: 18, wis: 15, cha: 23 },
    savingThrows: [
      { ability: 'DEX', bonus: 7 },
      { ability: 'CON', bonus: 16 },
      { ability: 'WIS', bonus: 9 },
      { ability: 'CHA', bonus: 13 },
    ],
    skills: 'Arcana +11, History +11, Perception +16, Stealth +7',
    damageImmunities: 'Cold',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 26',
    languages: 'Common, Draconic',
    challengeRating: '23',
    xp: '50,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 17,
        damageDice: '2d10 + 10',
        damageType: 'piercing',
        description:
          'Melee Weapon Attack: +17 to hit, reach 15 ft., one target. Hit: 21 (2d10 + 10) piercing damage.',
      },
      {
        name: 'Claw',
        attackBonus: 17,
        damageDice: '2d6 + 10',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +17 to hit, reach 10 ft., one target. Hit: 17 (2d6 + 10) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 17,
        damageDice: '2d8 + 10',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +17 to hit, reach 20 ft., one target. Hit: 19 (2d8 + 10) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 21,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 21 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Cold Breath',
        recharge: 'Recharge 5–6',
        saveDC: 24,
        saveAbility: 'CON',
        damageDice: '15d8',
        damageType: 'cold',
        isBreathWeapon: true,
        description:
          'Much like white dragons, their sworn enemies, the silver dragon exhales a terrifying icy blast in a 90-foot cone that freezes targets solid or shreds them with sharp ice (DC 24 Constitution save, 67 [15d8] cold damage on a fail, or half on a success).',
      },
      {
        name: 'Paralyzing Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 24,
        saveAbility: 'CON',
        isBreathWeapon: true,
        isSignaturePower: true,
        description:
          'The dragon exhales powerful paralyzing energy in a 90-foot cone that magically immobilizes everyone in its path. Each creature in that area must succeed on a DC 24 Constitution saving throw or be paralyzed for 1 minute.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically polymorphs into a humanoid or beast that has a challenge rating no higher than its own, or back into its true form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 25 Dexterity saving throw or take 17 (2d6 + 10) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'The dragon creates fog as if it had cast the fog cloud spell, lasting until initiative count 20 on the next round.',
      'A blistering wind blasts through the lair; creatures within 120 feet must succeed on a DC 15 STR save or be pushed 15 feet away and knocked prone.',
    ],
    regionalEffects: [
      'Once per day, the dragon can alter the weather in a 6-mile radius centered on its lair.',
      'High-altitude mist within 1 mile of the lair becomes solid enough to support creatures walking upon the clouds.',
      'Given days or longer to work, the dragon can make clouds and fog within its lair as solid as stone.',
    ],
    lore: 'The kindest and most socially aware of all metallic dragons, sporting shimmering silver-steel scales crowned by a striking crimson-tipped crest. Fascinated by mortal history and courage in the face of brief lifespans, silver dragons spend decades walking in humanoid form among townsfolk before returning to secluded cold mountain peaks, forgotten mines, or abandoned alpine fortresses.',
    visual: {
      primaryColor: '#c7d2e2',
      secondaryColor: '#5c6980',
      bellyColor: '#e8eef7',
      membraneColor: '#5e6685',
      hornColor: '#8c233a',
      eyeColor: '#a5f3fc',
      breathColor: '#e0f2fe',
      breathSecondaryColor: '#93c5fd',
      rimLightColor: '#cbd5e1',
      bgTint: '#0d1016',
      metalness: 0.92,
      roughness: 0.17,
      clearcoat: 0.52,
      iridescence: 0.16,
      emissiveTint: '#111827',
      emissiveIntensity: 0.12,
      hornStyle: 'crested-noble',
      tailTip: 'fin',
      biome: 'cloud',
      breathShape: 'cone',
      neckLength: 1.08,
      bulk: 1.02,
      wingspan: 1.12,
      crestHeight: 1.28,
      isGemFloating: false,
    },
  },
  {
    id: 'bronze',
    name: 'Ancient Bronze Dragon',
    shortName: 'Bronze',
    family: 'metallic',
    size: 'Gargantuan',
    alignment: 'Lawful Good',
    element: 'Lightning & Repulsion',
    habitat: 'Stormy Sea Cliffs & Coastal Caves',
    lairTitle: 'The Tempest Sea-Stack Grotto',
    armorClass: 22,
    armorNote: 'natural armor',
    hitPoints: 444,
    hitDice: '24d20 + 192',
    speed: '40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 29, dex: 10, con: 27, int: 18, wis: 17, cha: 21 },
    savingThrows: [
      { ability: 'DEX', bonus: 7 },
      { ability: 'CON', bonus: 15 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 12 },
    ],
    skills: 'Insight +10, Perception +17, Stealth +7',
    damageImmunities: 'Lightning',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 27',
    languages: 'Common, Draconic',
    challengeRating: '22',
    xp: '41,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 16,
        damageDice: '2d10 + 9',
        damageType: 'piercing',
        description:
          'Melee Weapon Attack: +16 to hit, reach 15 ft., one target. Hit: 20 (2d10 + 9) piercing damage.',
      },
      {
        name: 'Claw',
        attackBonus: 16,
        damageDice: '2d6 + 9',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +16 to hit, reach 10 ft., one target. Hit: 16 (2d6 + 9) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 16,
        damageDice: '2d8 + 9',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +16 to hit, reach 20 ft., one target. Hit: 18 (2d8 + 9) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 20,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 20 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Lightning Breath',
        recharge: 'Recharge 5–6',
        saveDC: 23,
        saveAbility: 'DEX',
        damageDice: '16d10',
        damageType: 'lightning',
        isBreathWeapon: true,
        description:
          'The dragon exhales lightning in a 120-foot line that is 10 feet wide. Each creature in that line must make a DC 23 Dexterity saving throw, taking 88 (16d10) lightning damage on a failed save, or half as much on a successful one.',
      },
      {
        name: 'Repulsion Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 23,
        saveAbility: 'STR',
        isBreathWeapon: true,
        isSignaturePower: true,
        description:
          'The dragon exhales powerful repulsion energy in a 30-foot cone. This force does not deal damage, but each creature in the area must succeed on a DC 23 Strength saving throw or be intensely pushed 60 feet away from the dragon.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically polymorphs into a humanoid or beast (often dolphins or seagulls to inspect ships and crews along its coast) that has a challenge rating no higher than its own, or back into its true form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 24 Dexterity saving throw or take 16 (2d6 + 9) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'The dragon creates fog as though it had cast the fog cloud spell, lasting until initiative count 20 on the next round.',
      'A thunderclap originates at a point within 120 feet; creatures within 20 feet must succeed on a DC 15 CON save or be stunned until the end of their next turn.',
    ],
    regionalEffects: [
      'Once per day, the dragon can alter the weather in a 6-mile radius centered on its lair, calling fair seas or squalls.',
      'Underwater plants and coral reefs within 6 miles of the lair take on dazzlingly brilliant hues.',
      'Within its territory, the dragon can set illusory sounds—such as rhythmic surf or distant war horns—to warn away raiders.',
    ],
    lore: 'Stalwart coastal guardians plated in burnished bronze fringed with verdigris-green aquatic crests. Claiming coastal caves, shipwrecks, and surfaced coral reefs, bronze dragons shape-change into dolphins or seagulls to inspect passing vessels, dive for sunken pearls, safeguard sinister relics from evil hands, and join mortal battles to test their might against armored soldiers and siege engines.',
    visual: {
      primaryColor: '#b87a38',
      secondaryColor: '#5e3d1c',
      bellyColor: '#d9b16c',
      membraneColor: '#2d6359',
      hornColor: '#2e6f56',
      eyeColor: '#34d399',
      breathColor: '#38bdf8',
      breathSecondaryColor: '#a5f3fc',
      rimLightColor: '#2dd4bf',
      bgTint: '#0b1213',
      metalness: 0.86,
      roughness: 0.25,
      clearcoat: 0.38,
      iridescence: 0.18,
      emissiveTint: '#122b24',
      emissiveIntensity: 0.14,
      hornStyle: 'coastal-ribbed',
      tailTip: 'fin',
      biome: 'coastal',
      breathShape: 'line',
      neckLength: 1.0,
      bulk: 1.08,
      wingspan: 1.06,
      crestHeight: 1.28,
      isGemFloating: false,
    },
  },
  {
    id: 'copper',
    name: 'Ancient Copper Dragon',
    shortName: 'Copper',
    family: 'metallic',
    size: 'Gargantuan',
    alignment: 'Chaotic Good',
    element: 'Acid & Slowing',
    habitat: 'Dry Rocky Uplands & Canyons',
    lairTitle: 'The Red-Rock Trickster Amphitheater',
    armorClass: 21,
    armorNote: 'natural armor',
    hitPoints: 350,
    hitDice: '20d20 + 140',
    speed: '40 ft., climb 40 ft., fly 80 ft.',
    abilities: { str: 27, dex: 12, con: 25, int: 20, wis: 17, cha: 19 },
    savingThrows: [
      { ability: 'DEX', bonus: 8 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 11 },
    ],
    skills: 'Deception +11, Perception +17, Stealth +8',
    damageImmunities: 'Acid',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 27',
    languages: 'Common, Draconic',
    challengeRating: '21',
    xp: '33,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8',
        damageType: 'piercing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 15,
        damageDice: '2d8 + 8',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +15 to hit, reach 20 ft., one target. Hit: 17 (2d8 + 8) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 19,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 19 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Acid Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'DEX',
        damageDice: '14d8',
        damageType: 'acid',
        isBreathWeapon: true,
        description:
          'The dragon exhales acid in a 90-foot line that is 10 feet wide. Each creature in that line must make a DC 22 Dexterity saving throw, taking 63 (14d8) acid damage on a failed save, or half as much on a successful one.',
      },
      {
        name: 'Slowing Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 22,
        saveAbility: 'CON',
        isBreathWeapon: true,
        isSignaturePower: true,
        description:
          'The dragon exhales powerful slowing energy in a 90-foot cone. Each creature in that area must succeed on a DC 22 Constitution saving throw or have its speed halved, lose reactions, and take only an action or bonus action on its turn for 1 minute—becoming an easy target.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically polymorphs into a humanoid or beast that has a challenge rating no higher than its own, or back into its true form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 23 Dexterity saving throw or take 15 (2d6 + 8) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'The dragon chooses a 20-foot-square patch of stone floor, turning it into sticky mud (DC 15 STR save or restrained).',
      'The dragon evokes a mocking, echoing laugh; each creature within 120 feet must succeed on a DC 15 WIS save or suffer disadvantage on attacks and ability checks until next round.',
    ],
    regionalEffects: [
      'Magical carvings of the dragon\'s likeness appear on canyon walls within 1 mile of the lair.',
      'Tiny beasts such as lizards and desert birds within 1 mile grow unusually playful and mimic speech.',
      'Intelligent creatures within 1 mile of the lair find their spirits lifted and become prone to witty banter.',
    ],
    lore: 'Bold, boisterous pranksters who love jokes, riddles, music, and poetry—sometimes welcoming friendly bards right into their narrow upland hilltop caves. Quick with a laugh yet fiercely protective of their prized treasures—which they seal inside secret antechambers behind traps and spells—copper dragons turn dangerously jealous if their tricks or attention are not properly appreciated.',
    visual: {
      primaryColor: '#cf6432',
      secondaryColor: '#732e15',
      bellyColor: '#ddd5cd',
      membraneColor: '#9c3e20',
      hornColor: '#542614',
      eyeColor: '#2dd4bf',
      breathColor: '#a3e635',
      breathSecondaryColor: '#34d399',
      rimLightColor: '#fb923c',
      bgTint: '#140e0b',
      metalness: 0.88,
      roughness: 0.23,
      clearcoat: 0.38,
      iridescence: 0.18,
      emissiveTint: '#2b1005',
      emissiveIntensity: 0.12,
      hornStyle: 'ridged-cheek',
      tailTip: 'whip',
      biome: 'canyon',
      breathShape: 'line',
      neckLength: 1.06,
      bulk: 0.94,
      wingspan: 1.1,
      crestHeight: 0.98,
      isGemFloating: false,
    },
  },
  {
    id: 'brass',
    name: 'Ancient Brass Dragon',
    shortName: 'Brass',
    family: 'metallic',
    size: 'Gargantuan',
    alignment: 'Chaotic Good',
    element: 'Fire & Sleep',
    habitat: 'Sun-Baked Deserts & Oasis Ruins',
    lairTitle: 'The Sun-Dial Oasis Pavilion',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 297,
    hitDice: '17d20 + 119',
    speed: '40 ft., burrow 40 ft., fly 80 ft.',
    abilities: { str: 27, dex: 10, con: 25, int: 16, wis: 15, cha: 19 },
    savingThrows: [
      { ability: 'DEX', bonus: 6 },
      { ability: 'CON', bonus: 13 },
      { ability: 'WIS', bonus: 8 },
      { ability: 'CHA', bonus: 10 },
    ],
    skills: 'History +9, Perception +14, Persuasion +10, Stealth +6',
    damageImmunities: 'Fire',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 24',
    languages: 'Common, Draconic',
    challengeRating: '20',
    xp: '25,000 XP',
    proficiencyBonus: 6,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description:
          'The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.',
      },
      {
        name: 'Bite',
        attackBonus: 14,
        damageDice: '2d10 + 8',
        damageType: 'piercing',
        description:
          'Melee Weapon Attack: +14 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage.',
      },
      {
        name: 'Claw',
        attackBonus: 14,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +14 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Tail',
        attackBonus: 14,
        damageDice: '2d8 + 8',
        damageType: 'bludgeoning',
        description:
          'Melee Weapon Attack: +14 to hit, reach 20 ft., one target. Hit: 17 (2d8 + 8) bludgeoning damage.',
      },
      {
        name: 'Frightful Presence',
        saveDC: 18,
        saveAbility: 'WIS',
        description:
          'Each creature of the dragon\'s choice within 120 feet must succeed on a DC 18 Wisdom saving throw or become frightened for 1 minute.',
      },
      {
        name: 'Fire Breath',
        recharge: 'Recharge 5–6',
        saveDC: 21,
        saveAbility: 'DEX',
        damageDice: '16d6',
        damageType: 'fire',
        isBreathWeapon: true,
        description:
          'The dragon exhales fire in a 90-foot line that is 10 feet wide. Each creature in that line must make a DC 21 Dexterity saving throw, taking 56 (16d6) fire damage on a failed save, or half as much on a successful one.',
      },
      {
        name: 'Sleep Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 21,
        saveAbility: 'CON',
        isBreathWeapon: true,
        isSignaturePower: true,
        description:
          'The dragon exhales a potent sleep gas in a 90-foot cone. Each creature in that area must succeed on a DC 21 Constitution saving throw or fall unconscious for 10 minutes, waking early only if injured or shaken awake.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically polymorphs into a humanoid or beast that has a challenge rating no higher than its own, or back into its true form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Detect', cost: 1, description: 'The dragon makes a Wisdom (Perception) check.' },
      { name: 'Tail Attack', cost: 1, description: 'The dragon makes a tail attack.' },
      {
        name: 'Wing Attack',
        cost: 2,
        description:
          'The dragon beats its wings. Each creature within 15 feet must succeed on a DC 22 Dexterity saving throw or take 15 (2d6 + 8) bludgeoning damage and be knocked prone.',
      },
    ],
    lairActions: [
      'A strong wind blows around the dragon; creatures within 60 feet must succeed on a DC 15 STR save or be pushed 15 feet away and knocked prone.',
      'A cloud of sand swirls in a 20-foot-radius sphere within 120 feet, heavily obscuring the area and blinding creatures on a failed DC 15 CON save.',
    ],
    regionalEffects: [
      'Tracks left in sand within 6 miles of the lair fade swiftly unless the dragon wills them to remain.',
      'Water springs and oases within 1 mile of the lair never run dry, sustaining desert travelers.',
      'Mirages within 6 miles guide lost wayfarers toward safe shade—or directly to the dragon for conversation.',
    ],
    lore: 'The most curious and conversational of all metallic dragons, craving scorching dry climates in desert ruins, canyons, and caves with ceiling holes that let sunlight pour inside. They conceal their treasure hoards beneath huge mounds of sand or distant secret chambers without maps, generously gifting visitors who share captivating tales—yet showing no mercy to thieves.',
    visual: {
      primaryColor: '#d9ad3c',
      secondaryColor: '#7a591c',
      bellyColor: '#f0dfab',
      membraneColor: '#4f241d',
      hornColor: '#8c6922',
      eyeColor: '#fde047',
      breathColor: '#fb923c',
      breathSecondaryColor: '#fef08a',
      rimLightColor: '#facc15',
      bgTint: '#14120b',
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.42,
      iridescence: 0.1,
      emissiveTint: '#2b2005',
      emissiveIntensity: 0.12,
      hornStyle: 'flared-plate',
      tailTip: 'fin',
      biome: 'desert',
      breathShape: 'line',
      neckLength: 1.04,
      bulk: 0.96,
      wingspan: 1.08,
      crestHeight: 0.95,
      isGemFloating: false,
    },
  },

  // =========================================================================
  // GEM DRAGONS (5 — Fizban's Treasury of Dragons)
  // =========================================================================
  {
    id: 'amethyst',
    name: 'Ancient Amethyst Dragon',
    shortName: 'Amethyst',
    family: 'gem',
    size: 'Gargantuan',
    alignment: 'Neutral',
    element: 'Force (Singularity)',
    habitat: 'Subterranean Crystal Lakes & Planar Rifts',
    lairTitle: 'The Singularity Gravity Spire',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 444,
    hitDice: '24d20 + 192',
    speed: '40 ft., fly 80 ft. (hover), swim 40 ft.',
    abilities: { str: 27, dex: 14, con: 27, int: 26, wis: 19, cha: 23 },
    savingThrows: [
      { ability: 'DEX', bonus: 9 },
      { ability: 'CON', bonus: 15 },
      { ability: 'WIS', bonus: 11 },
      { ability: 'CHA', bonus: 13 },
    ],
    skills: 'Arcana +22, Perception +18, Persuasion +13, Stealth +9',
    damageResistances: 'Psychic',
    damageImmunities: 'Force',
    conditionImmunities: 'Frightened, Prone',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 28',
    languages: 'Common, Draconic, Telepathy 120 ft.',
    challengeRating: '23',
    xp: '50,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Spellcasting (Psionics)',
        description:
          'Innate psionics (DC 23): At will — detect thoughts, mage hand; 1/day each — control water, dispel magic, globe of invulnerability, plane shift, telekinesis.',
      },
      {
        name: 'Dazzling Radiance',
        description:
          'As a gem dragon, the dragon can emit a blinding pulse of psionic radiance that dispels magical darkness and blinds nearby creatures.',
      },
      {
        name: 'Dual-Space Presence',
        description:
          'In addition to teleportation, the amethyst dragon can briefly exist in two different physical spaces at the same time, confusing and endangering foes in combat.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'The dragon makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8 + 3d8',
        damageType: 'piercing + force',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 13 (3d8) force damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Singularity Breath',
        recharge: 'Recharge 5–6',
        saveDC: 23,
        saveAbility: 'STR',
        damageDice: '11d12',
        damageType: 'force',
        isBreathWeapon: true,
        description:
          'The dragon exhales a cone of gravitational force in a 90-foot cone. Each creature in that area must make a DC 23 Strength saving throw, taking 71 (11d12) force damage, being battered and pulled 20 feet, knocked prone, and prevented from moving in any direction until its next turn.',
      },
      {
        name: 'Explosive Crystal',
        recharge: 'Special Power',
        saveDC: 23,
        saveAbility: 'DEX',
        damageDice: '6d8',
        damageType: 'force',
        isSignaturePower: true,
        description:
          'The dragon spits out a razor-faceted amethyst crystal that detonates on impact. Each creature within 20 feet of the blast must make a DC 23 Dexterity saving throw, taking 27 (6d8) force damage and being knocked off its feet on a failed save.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically shape-shifts to look like any Small or Medium creature it chooses, or back into its true draconic form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      {
        name: 'Tail',
        cost: 1,
        description:
          'The dragon makes one Tail attack (+15 to hit, reach 20 ft., 17 [2d8 + 8] bludgeoning damage).',
      },
      {
        name: 'Psionic Step',
        cost: 2,
        description:
          'The dragon magically teleports to an unoccupied space it can see within 60 feet, dealing 11 (2d10) force damage to creatures within 10 feet of its departure point.',
      },
      {
        name: 'Explosive Force',
        cost: 3,
        description:
          'The dragon unleashes a gravity wave; each creature within 20 feet must succeed on a DC 23 STR save or take 17 (2d6 + 10) force damage and be pushed 20 feet.',
      },
    ],
    lairActions: [
      'The dragon reverses gravity in a 20-foot-radius, 60-foot-high cylinder within 120 feet until initiative count 20 on the next round.',
      'A shimmering force barrier springs into existence, granting the dragon half cover and deflecting projectiles.',
    ],
    regionalEffects: [
      'Small pebbles, crystalline shards, and water droplets within 6 miles periodically hover inches above the ground.',
      'Portals to the Outer Planes and Far Realm stabilize within 1 mile of the lair under the dragon\'s scrutiny.',
      'Creatures resting within 6 miles experience lucid, mathematically vivid dreams of distant cosmos.',
    ],
    lore: 'The sovereign philosophers of gem dragonkind. Bearing levitating amethyst horn-crowns and telekinetically suspended crystalline wing-vanes, ancient amethyst dragons study the fundamental weave of gravity, time, and the multiverse.',
    visual: {
      primaryColor: '#7b3fa0',
      secondaryColor: '#3f1b5e',
      bellyColor: '#bfa1db',
      membraneColor: '#56297a',
      hornColor: '#c084fc',
      eyeColor: '#f0abfc',
      breathColor: '#a855f7',
      breathSecondaryColor: '#e9d5ff',
      rimLightColor: '#c084fc',
      bgTint: '#110b17',
      metalness: 0.3,
      roughness: 0.14,
      clearcoat: 1.0,
      iridescence: 0.72,
      emissiveTint: '#3b0764',
      emissiveIntensity: 0.35,
      hornStyle: 'crystal-crown',
      tailTip: 'crystal',
      biome: 'arcane-crystal',
      breathShape: 'cone',
      neckLength: 1.08,
      bulk: 1.0,
      wingspan: 1.1,
      crestHeight: 1.15,
      isGemFloating: true,
    },
  },
  {
    id: 'crystal',
    name: 'Ancient Crystal Dragon',
    shortName: 'Crystal',
    family: 'gem',
    size: 'Gargantuan',
    alignment: 'Chaotic Neutral',
    element: 'Radiant',
    habitat: 'High Polar Peaks & Starlit Caverns',
    lairTitle: 'The Aurora Quartz Observatory',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 222,
    hitDice: '12d20 + 96',
    speed: '40 ft., burrow 30 ft., climb 40 ft., fly 80 ft.',
    abilities: { str: 23, dex: 14, con: 23, int: 20, wis: 17, cha: 21 },
    savingThrows: [
      { ability: 'DEX', bonus: 8 },
      { ability: 'CON', bonus: 12 },
      { ability: 'WIS', bonus: 9 },
      { ability: 'CHA', bonus: 11 },
    ],
    skills: 'Perception +15, Stealth +8, Survival +9',
    damageResistances: 'Cold',
    damageImmunities: 'Radiant',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 25',
    languages: 'Common, Draconic, Telepathy 120 ft.',
    challengeRating: '19',
    xp: '22,000 XP',
    proficiencyBonus: 6,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Spellcasting (Psionics)',
        description:
          'Innate psionics (DC 19): At will — dancing lights, guidance; 1/day each — greater restoration, hypnotic pattern, lesser restoration, scrying.',
      },
      {
        name: 'Dazzling Radiance',
        description:
          'As a gem dragon, the dragon can emit a blinding radiance that dispels magical darkness and blinds nearby creatures.',
      },
      {
        name: 'Positive Energy Aura',
        description:
          'Reflecting its innate connection to life-sustaining forces, living creatures within range of the dragon’s lair flourish and recover from injuries far faster than usual.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'The dragon makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 12,
        damageDice: '2d10 + 6 + 2d8',
        damageType: 'piercing + radiant',
        description:
          'Melee Weapon Attack: +12 to hit, reach 15 ft., one target. Hit: 17 (2d10 + 6) piercing damage plus 9 (2d8) radiant damage.',
      },
      {
        name: 'Claw',
        attackBonus: 12,
        damageDice: '2d6 + 6',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +12 to hit, reach 10 ft., one target. Hit: 13 (2d6 + 6) slashing damage.',
      },
      {
        name: 'Scintillating Breath',
        recharge: 'Recharge 5–6',
        saveDC: 20,
        saveAbility: 'CON',
        damageDice: '13d8',
        damageType: 'radiant',
        isBreathWeapon: true,
        description:
          'The dragon exhales a burst of brilliant radiance in a 90-foot cone. Each creature in that area must make a DC 20 Constitution saving throw, taking 58 (13d8) radiant damage on a failed save, or half as much on a successful one. The dragon then gains 25 temporary hit points.',
      },
      {
        name: 'Positive Energy Radiance',
        recharge: 'Special Power',
        saveDC: 20,
        saveAbility: 'CON',
        damageDice: '4d6',
        damageType: 'radiant',
        isSignaturePower: true,
        description:
          'The dragon unleashes a shimmering wave of starlit positive energy that dispels magical darkness, blinds hostile creatures within 20 feet on a failed DC 20 Constitution save, and knits wounds of chosen allies.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically shape-shifts to look like any Small or Medium creature it chooses, or back into its true draconic form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      {
        name: 'Claw',
        cost: 1,
        description: 'The dragon makes one Claw attack.',
      },
      {
        name: 'Psionic Step',
        cost: 2,
        description:
          'The dragon teleports up to 60 feet to an unoccupied space it can see, leaving behind a flash of starlight.',
      },
      {
        name: 'Starlight Nova',
        cost: 3,
        description:
          'The dragon radiates blinding light; each creature within 20 feet must succeed on a DC 19 CON save or take 14 (4d6) radiant damage and be blinded until the end of its next turn.',
      },
    ],
    lairActions: [
      'Prismatic beams refract from the crystalline walls, blinding one target within 120 feet on a failed DC 15 CON save.',
      'A soothing wave of starlight restores 15 hit points to the dragon or an ally within 60 feet.',
    ],
    regionalEffects: [
      'Night skies within 6 miles of the lair shimmer with aurorae and unusually vivid starlight.',
      'Quartz formations within 1 mile softly hum with harmonic chimes when the wind blows.',
      'Creatures that finish a long rest within 1 mile of the lair gain a faint gleam of vitality and optimism.',
    ],
    lore: 'Luminous, prismatic stargazers whose translucent quartz scales refract moonlight into shifting rainbows. Friendly and deeply curious, ancient crystal dragons roost in open-roofed ice castles where they absorb radiant energy from the Positive Plane.',
    visual: {
      primaryColor: '#d9e8f5',
      secondaryColor: '#9fb8d4',
      bellyColor: '#f5f9ff',
      membraneColor: '#b9d1ea',
      hornColor: '#e2f1ff',
      eyeColor: '#fff6a1',
      breathColor: '#fef08a',
      breathSecondaryColor: '#ffffff',
      rimLightColor: '#f5d0fe',
      bgTint: '#0e1118',
      metalness: 0.28,
      roughness: 0.08,
      clearcoat: 1.0,
      iridescence: 0.95,
      emissiveTint: '#312e59',
      emissiveIntensity: 0.28,
      hornStyle: 'prism-halo',
      tailTip: 'crystal',
      biome: 'glacier',
      breathShape: 'cone',
      neckLength: 1.12,
      bulk: 0.9,
      wingspan: 1.08,
      crestHeight: 1.1,
      isGemFloating: true,
    },
  },
  {
    id: 'emerald',
    name: 'Ancient Emerald Dragon',
    shortName: 'Emerald',
    family: 'gem',
    size: 'Gargantuan',
    alignment: 'Lawful Neutral',
    element: 'Psychic',
    habitat: 'Dormant Volcanoes & Hidden Archive Vaults',
    lairTitle: 'The Hidden Jade-Obsidian Archive',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 332,
    hitDice: '19d20 + 133',
    speed: '40 ft., burrow 40 ft., fly 80 ft.',
    abilities: { str: 27, dex: 12, con: 25, int: 22, wis: 18, cha: 20 },
    savingThrows: [
      { ability: 'DEX', bonus: 8 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 11 },
      { ability: 'CHA', bonus: 12 },
    ],
    skills: 'Arcana +13, Deception +12, History +13, Perception +18, Stealth +8',
    damageResistances: 'Fire',
    damageImmunities: 'Psychic',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 28',
    languages: 'Common, Draconic, Telepathy 120 ft.',
    challengeRating: '21',
    xp: '33,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Spellcasting (Psionics)',
        description:
          'Innate psionics (DC 21): At will — minor illusion, prestidigitation; 1/day each — dispel magic, hallucinatory terrain, major image, nondetection, teleport.',
      },
      {
        name: 'Dazzling Radiance',
        description:
          'As a gem dragon, the dragon can emit a blinding radiance that dispels magical darkness and blinds nearby creatures.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'The dragon makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8 + 3d6',
        damageType: 'piercing + psychic',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 10 (3d6) psychic damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Disorienting Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'INT',
        damageDice: '14d8',
        damageType: 'psychic',
        isBreathWeapon: true,
        description:
          'The dragon exhales a wave of psychic dissonance in a 90-foot cone. Each creature in that area must make a DC 22 Intelligence saving throw, taking 63 (14d8) psychic damage on a failed save, and until the end of its next turn it must subtract 1d8 from attack rolls and ability checks.',
      },
      {
        name: 'Emerald Embers',
        recharge: 'Special Power',
        saveDC: 21,
        saveAbility: 'DEX',
        damageDice: '6d6',
        damageType: 'fire',
        isSignaturePower: true,
        description:
          'The dragon creates a dancing speck of green flame around a nearby creature it can see, engulfing its target in emerald fire (DC 21 Dexterity saving throw, 21 [6d6] fire damage).',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically shape-shifts to look like any Small or Medium creature it chooses—often infiltrating mortal communities to observe daily life—or back into its true draconic form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Claw', cost: 1, description: 'The dragon makes one Claw attack.' },
      {
        name: 'Psionic Step',
        cost: 2,
        description:
          'The dragon magically teleports up to 60 feet to an unoccupied space it can see, leaving behind an illusory afterimage.',
      },
      {
        name: 'Mind Shatter',
        cost: 3,
        description:
          'Each creature within 20 feet must make a DC 21 INT save or take 18 (4d8) psychic damage and have disadvantage on its next saving throw.',
      },
    ],
    lairActions: [
      'The dragon weaves an intricate phantom duplicate of itself or a terrain hazard within 120 feet to mislead foes.',
      'A pulse of mental static forces all hostile creatures within 60 feet to succeed on a DC 15 INT save or lose concentration.',
    ],
    regionalEffects: [
      'Illusory paths and shifting landmarks subtly steer curious travelers in circles within 6 miles of the lair.',
      'Whispered historical echoes drift across ancient stones within 1 mile of the dragon\'s vault.',
      'Firelight within the dragon\'s dormant volcanic chambers burns a serene emerald hue.',
    ],
    lore: 'Reclusive chroniclers of forgotten history, cloaked in faceted translucent-jade plates and orbiting emerald spires. Fiercely protective of their privacy, they layer their volcanic libraries in psychic illusions and watch civilizations rise and fall from afar.',
    visual: {
      primaryColor: '#12805b',
      secondaryColor: '#07402d',
      bellyColor: '#69c9a6',
      membraneColor: '#155440',
      hornColor: '#34d399',
      eyeColor: '#6ee7b7',
      breathColor: '#10b981',
      breathSecondaryColor: '#a7f3d0',
      rimLightColor: '#34d399',
      bgTint: '#081410',
      metalness: 0.32,
      roughness: 0.12,
      clearcoat: 1.0,
      iridescence: 0.65,
      emissiveTint: '#032b1d',
      emissiveIntensity: 0.32,
      hornStyle: 'orbital-spire',
      tailTip: 'crystal',
      biome: 'arcane-crystal',
      breathShape: 'cone',
      neckLength: 1.1,
      bulk: 0.96,
      wingspan: 1.05,
      crestHeight: 1.18,
      isGemFloating: true,
    },
  },
  {
    id: 'sapphire',
    name: 'Ancient Sapphire Dragon',
    shortName: 'Sapphire',
    family: 'gem',
    size: 'Gargantuan',
    alignment: 'Lawful Neutral',
    element: 'Thunder',
    habitat: 'Deep Subterranean Caverns & Strongholds',
    lairTitle: 'The Underdark Tactical Bastion',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 370,
    hitDice: '20d20 + 160',
    speed: '40 ft., burrow 40 ft., climb 40 ft., fly 80 ft.',
    abilities: { str: 27, dex: 14, con: 26, int: 20, wis: 19, cha: 21 },
    savingThrows: [
      { ability: 'DEX', bonus: 9 },
      { ability: 'CON', bonus: 15 },
      { ability: 'WIS', bonus: 11 },
      { ability: 'CHA', bonus: 12 },
    ],
    skills: 'History +12, Perception +18, Persuasion +12, Stealth +9',
    damageResistances: 'Lightning',
    damageImmunities: 'Thunder',
    conditionImmunities: 'Frightened',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 28',
    languages: 'Common, Draconic, Telepathy 120 ft.',
    challengeRating: '22',
    xp: '41,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Spider Climb',
        description:
          'The dragon can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Spellcasting (Psionics)',
        description:
          'Innate psionics (DC 20): At will — mage hand, thaumaturgy; 1/day each — dispel magic, passwall, scrying, teleportation circle.',
      },
      {
        name: 'Dazzling Radiance',
        description:
          'As a gem dragon, the dragon can emit a blinding radiance that dispels magical darkness and blinds nearby creatures.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'The dragon makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 15,
        damageDice: '2d10 + 8 + 3d6',
        damageType: 'piercing + thunder',
        description:
          'Melee Weapon Attack: +15 to hit, reach 15 ft., one target. Hit: 19 (2d10 + 8) piercing damage plus 10 (3d6) thunder damage.',
      },
      {
        name: 'Claw',
        attackBonus: 15,
        damageDice: '2d6 + 8',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +15 to hit, reach 10 ft., one target. Hit: 15 (2d6 + 8) slashing damage.',
      },
      {
        name: 'Debilitating Breath',
        recharge: 'Recharge 5–6',
        saveDC: 23,
        saveAbility: 'CON',
        damageDice: '14d8',
        damageType: 'thunder',
        isBreathWeapon: true,
        description:
          'The dragon exhales a pulse of high-pitched, nearly inaudible thunder in a 90-foot cone. Each creature in that area must make a DC 23 Constitution saving throw, taking 63 (14d8) thunder damage and being incapacitated until the end of its next turn on a failed save.',
      },
      {
        name: 'Shape Stone',
        recharge: 'Special Lair Power',
        isSignaturePower: true,
        description:
          'Within its lair, the dragon can touch a section of stone and magically transform it into any object, including creating an opening through any rock or wall less than five feet thick.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically shape-shifts to look like any Small or Medium creature it chooses, or back into its true draconic form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Claw', cost: 1, description: 'The dragon makes one Claw attack.' },
      {
        name: 'Psionic Step',
        cost: 2,
        description:
          'The dragon teleports up to 60 feet to an unoccupied space, creating a booming sonic crack.',
      },
      {
        name: 'Telekinetic Fling',
        cost: 3,
        description:
          'The dragon hurls one Large or smaller creature within 60 feet up to 30 feet (DC 20 STR save, 4d10 bludgeoning damage on impact).',
      },
    ],
    lairActions: [
      'A concussive tremor echoes through the cavern floor, knocking creatures prone on a failed DC 15 DEX save.',
      'The dragon commands subterranean stone to shift, sealing or opening a 15-foot-wide tactical choke point.',
    ],
    regionalEffects: [
      'Subterranean passages within 6 miles subtly resonate with a low, rhythmic thrum warning of approaching intruders.',
      'Giant spiders and subterranean beasts within 1 mile avoid trespassing inside the dragon\'s defensive perimeter.',
      'Weapons and armor forged within 1 mile of the lair ring with exceptional clarity.',
    ],
    lore: 'Militaristic strategists of the Underdark armored in deep royal-blue sapphire plates and hovering spear-like wing-tips. Ancient sapphire dragons hoard legendary weapons and tactical manuscripts, shattering aberrations with concussive thunder.',
    visual: {
      primaryColor: '#1f42b8',
      secondaryColor: '#102166',
      bellyColor: '#7698eb',
      membraneColor: '#1f327a',
      hornColor: '#60a5fa',
      eyeColor: '#93c5fd',
      breathColor: '#3b82f6',
      breathSecondaryColor: '#c7d2fe',
      rimLightColor: '#60a5fa',
      bgTint: '#090d1a',
      metalness: 0.35,
      roughness: 0.13,
      clearcoat: 1.0,
      iridescence: 0.68,
      emissiveTint: '#0b1952',
      emissiveIntensity: 0.34,
      hornStyle: 'spear-armored',
      tailTip: 'crystal',
      biome: 'arcane-crystal',
      breathShape: 'cone',
      neckLength: 0.96,
      bulk: 1.1,
      wingspan: 1.04,
      crestHeight: 1.12,
      isGemFloating: true,
    },
  },
  {
    id: 'topaz',
    name: 'Ancient Topaz Dragon',
    shortName: 'Topaz',
    family: 'gem',
    size: 'Gargantuan',
    alignment: 'Chaotic Neutral',
    element: 'Necrotic',
    habitat: 'Desolate Sea Caves & Weathered Coasts',
    lairTitle: 'The Entropy Sea-Cave Ossuary',
    armorClass: 20,
    armorNote: 'natural armor',
    hitPoints: 280,
    hitDice: '16d20 + 112',
    speed: '40 ft., fly 80 ft., swim 40 ft.',
    abilities: { str: 25, dex: 12, con: 24, int: 20, wis: 19, cha: 20 },
    savingThrows: [
      { ability: 'DEX', bonus: 7 },
      { ability: 'CON', bonus: 13 },
      { ability: 'WIS', bonus: 10 },
      { ability: 'CHA', bonus: 11 },
    ],
    skills: 'Intimidation +11, Perception +16, Stealth +7',
    damageResistances: 'Cold',
    damageImmunities: 'Necrotic',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Passive Perception 26',
    languages: 'Common, Draconic, Telepathy 120 ft.',
    challengeRating: '20',
    xp: '25,000 XP',
    proficiencyBonus: 6,
    traits: [
      {
        name: 'Amphibious',
        description: 'The dragon can breathe air and water.',
      },
      {
        name: 'Legendary Resistance (3/Day)',
        description: 'If the dragon fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Spellcasting (Psionics)',
        description:
          'Innate psionics (DC 19): At will — mage hand, toll the dead; 1/day each — bane, create or destroy water, control water, disintegrate.',
      },
      {
        name: 'Dazzling Radiance',
        description:
          'As a gem dragon, the dragon can emit a blinding radiance that dispels magical darkness and blinds nearby creatures.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'The dragon makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 13,
        damageDice: '2d10 + 7 + 3d6',
        damageType: 'piercing + necrotic',
        description:
          'Melee Weapon Attack: +13 to hit, reach 15 ft., one target. Hit: 18 (2d10 + 7) piercing damage plus 10 (3d6) necrotic damage.',
      },
      {
        name: 'Claw',
        attackBonus: 13,
        damageDice: '2d6 + 7',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +13 to hit, reach 10 ft., one target. Hit: 14 (2d6 + 7) slashing damage.',
      },
      {
        name: 'Desiccating Breath',
        recharge: 'Recharge 5–6',
        saveDC: 21,
        saveAbility: 'CON',
        damageDice: '14d8',
        damageType: 'necrotic',
        isBreathWeapon: true,
        description:
          'The dragon exhales malignant yellowish-gold necrotic energy in a 90-foot cone that destroys non-magical water on contact. Each creature in that area must make a DC 21 Constitution saving throw, taking 63 (14d8) necrotic damage and suffering weakened attacks on a failed save.',
      },
      {
        name: 'Essential Reduction',
        recharge: 'Special Lair Power',
        saveDC: 21,
        saveAbility: 'CON',
        damageDice: '10d6 + 40',
        damageType: 'necrotic',
        isSignaturePower: true,
        description:
          'While in its lair, the dragon magically unravels the existence of one creature or object within range (DC 21 Constitution save, 75 [10d6 + 40] necrotic damage), sometimes causing the target to instantly crumble into dust.',
      },
      {
        name: 'Change Shape',
        description:
          'The dragon magically shape-shifts to look like any Small or Medium creature it chooses, or back into its true draconic form.',
      },
    ],
    legendaryActionIntro:
      'The dragon can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Claw', cost: 1, description: 'The dragon makes one Claw attack.' },
      {
        name: 'Psionic Step',
        cost: 2,
        description:
          'The dragon teleports up to 60 feet to an unoccupied space it can see in a swirl of golden dust.',
      },
      {
        name: 'Wither',
        cost: 3,
        description:
          'One creature within 60 feet must make a DC 19 CON save or take 21 (6d6) necrotic damage and be unable to regain hit points until its next turn.',
      },
    ],
    lairActions: [
      'A surge of entropic force withers foliage and drains vitality in a 20-foot radius (DC 15 CON save, 3d8 necrotic damage).',
      'Saltwater pools evaporate instantly into scalding mist, heavily obscuring a 30-foot-radius zone.',
    ],
    regionalEffects: [
      'Vegetation within 6 miles of the lair turns dry, brittle, and pale amber, though it refuses to rot completely.',
      'Exposed stone cliffs within 1 mile fracture into sharp amber-veined crystalline spires.',
      'Creatures within 1 mile feel an acute, contemplative awareness of mortality and entropy, making rest feel less refreshing.',
    ],
    lore: 'Solitary, curmudgeonly guardians of entropy encrusted with jagged amber-topaz crystal clusters and luminous pale-blue translucent wings. Dwelling in bone-dry sea-cliff caves shielded by saltwater barriers, they loathe getting wet and channel desiccating necrotic energy that reduces stone and bone alike to dust.',
    visual: {
      primaryColor: '#d99518',
      secondaryColor: '#754808',
      bellyColor: '#f2c86b',
      membraneColor: '#c4e6ff',
      membraneOpacity: 0.72,
      membraneEmissiveTint: '#38bdf8',
      hornColor: '#fbbf24',
      eyeColor: '#fef08a',
      breathColor: '#eab308',
      breathSecondaryColor: '#78716c',
      rimLightColor: '#f59e0b',
      bgTint: '#141008',
      metalness: 0.34,
      roughness: 0.14,
      clearcoat: 1.0,
      iridescence: 0.65,
      emissiveTint: '#3b2402',
      emissiveIntensity: 0.3,
      hornStyle: 'jagged-cluster',
      tailTip: 'crystal',
      biome: 'coastal',
      breathShape: 'cone',
      neckLength: 1.0,
      bulk: 1.02,
      wingspan: 1.04,
      crestHeight: 1.25,
      isGemFloating: true,
    },
  },

  // =========================================================================
  // LEGENDARY DRAGONS (2 — Epic Compendium Pages 68–71)
  // =========================================================================
  {
    id: 'fyrnanth',
    name: 'Fyrnanth the Fate-Finder',
    shortName: 'Fyrnanth',
    family: 'legendary',
    epicTitle: 'Legendary Crystal Dragon · Epic',
    sizeScale:
      'Relatively small for an ancient dragon, yet still enormous by humanoid standards: nose to tail as long as a five-story building is tall, with an extended wingspan covering the width of a four-lane highway.',
    size: 'Gargantuan',
    alignment: 'Chaotic Neutral',
    element: 'Radiant & Divination',
    habitat: 'Snowless Peak of the Spine of the World',
    lairTitle: 'The Fate-Finder’s Ice Castle',
    armorClass: 21,
    armorNote: 'refractive clear crystal scales',
    hitPoints: 348,
    hitDice: '24d20 + 96',
    speed: '40 ft., burrow 30 ft., climb 40 ft., fly 80 ft.',
    abilities: { str: 24, dex: 16, con: 24, int: 24, wis: 25, cha: 24 },
    savingThrows: [
      { ability: 'DEX', bonus: 10 },
      { ability: 'CON', bonus: 14 },
      { ability: 'WIS', bonus: 14 },
      { ability: 'CHA', bonus: 14 },
    ],
    skills: 'Arcana +14, History +14, Insight +21, Perception +21, Stealth +17',
    damageResistances: 'Cold',
    damageImmunities: 'Radiant',
    senses: 'Blindsight 60 ft., Darkvision 120 ft., Truesight 120 ft., Passive Perception 31',
    languages: 'Common, Draconic, telepathy (continent-spanning with effort)',
    challengeRating: '23',
    xp: '50,000 XP',
    proficiencyBonus: 7,
    traits: [
      {
        name: 'Refracting Clear Scales',
        description:
          'With age, Fyrnanth’s crystalline scales have become perfectly clear, bending and refracting light to render her nearly invisible—especially against the glacial white walls of her ice castle (advantage on Dexterity [Stealth] checks in ice or snow).',
      },
      {
        name: 'Vast Telepathic Invitation',
        description:
          'With considerable effort, Fyrnanth can project clear telepathic messages across vast distances, inviting mortals whose weave of destiny she finds intriguing to journey to her peak.',
      },
      {
        name: 'Legendary Resistance (4/Day)',
        description: 'If Fyrnanth fails a saving throw, she can choose to succeed instead.',
      },
      {
        name: 'Foresight of Final Moments',
        description:
          'Fyrnanth continuously traces the weave of destiny; she cannot be surprised and has already glimpsed the ultimate fate of any mortal who enters her hall.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'Fyrnanth makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 14,
        damageDice: '2d10 + 7 + 3d8',
        damageType: 'piercing + radiant',
        description:
          'Melee Weapon Attack: +14 to hit, reach 15 ft., one target. Hit: 18 (2d10 + 7) piercing damage plus 13 (3d8) radiant damage.',
      },
      {
        name: 'Claw',
        attackBonus: 14,
        damageDice: '2d6 + 7',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +14 to hit, reach 10 ft., one target. Hit: 14 (2d6 + 7) slashing damage.',
      },
      {
        name: 'Scintillating Fate Breath',
        recharge: 'Recharge 5–6',
        saveDC: 22,
        saveAbility: 'CON',
        damageDice: '16d8',
        damageType: 'radiant',
        isBreathWeapon: true,
        description:
          'Fyrnanth exhales a blinding cascade of refracted starlight in a 90-foot cone. Each creature in the area must make a DC 22 Constitution saving throw, taking 72 (16d8) radiant damage on a failed save, or half on a success, while Fyrnanth gains 30 temporary hit points.',
      },
      {
        name: 'Ice Crystal Ball Divination',
        recharge: 'Special Legendary Power',
        saveDC: 22,
        saveAbility: 'WIS',
        damageDice: '6d8',
        damageType: 'psychic',
        isSignaturePower: true,
        description:
          'Fyrnanth sculpts living glacial ice into a wondrous scrying crystal ball that reveals flashes of the future. Hostile witnesses within 60 feet must make a DC 22 Wisdom saving throw or take 27 (6d8) psychic damage and have disadvantage on their next attack roll as their own doomed trajectory flashes before their eyes. Smaller gifted crystal balls begin to melt once carried outside her territory.',
      },
    ],
    legendaryActionIntro:
      'Fyrnanth can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Claw', cost: 1, description: 'Fyrnanth makes one Claw attack.' },
      {
        name: 'Refractive Vanish',
        cost: 2,
        description:
          'Fyrnanth bends light across her clear scales, turning invisible until the start of her next turn and teleporting up to 60 feet along her ice halls.',
      },
      {
        name: 'Glimpse of Destiny',
        cost: 2,
        description:
          'Fyrnanth gazes into her giant ice crystal ball, forcing one creature she can see within 120 feet to reroll an attack roll, ability check, or saving throw.',
      },
    ],
    lairActions: [
      'A ring of crystal-clear ice mirrors rises across the castle floor, refracting radiant light and concealing Fyrnanth’s true silhouette until initiative count 20.',
      'The giant crystal ball deep inside her ice castle pulses with glacial starlight, granting Fyrnanth truesight and advantage on all saving throws until the next round.',
    ],
    regionalEffects: [
      'The single Spine of the World peak where her castle stands never sees snowfall, leaving an impossibly clear canopy of stars overhead.',
      'Light refracts eerily through frozen peaks within 6 miles, creating shimmering mirages of past and future travelers.',
      'Smaller ice crystal balls gifted by Fyrnanth remain solid and clairvoyant within her territory, but begin to melt once carried beyond her mountain border.',
    ],
    lore: 'Deep in the icy north of Faerûn, atop the single Spine of the World peak where the sky never sees snowfall, Fyrnanth the Fate-Finder traces the weave of destiny. Kings and conquerors trek for weeks through treacherous mountains to seek her famed counsel—most finding no trace of her, for her scales have grown perfectly clear with age, bending light against her glacial castle walls. She speaks only to those whose destiny intrigues her, sculpting wondrous ice crystal balls that glimpse the future.',
    visual: {
      primaryColor: '#d9f0ff',
      secondaryColor: '#6b94b8',
      bellyColor: '#e6f8ff',
      membraneColor: '#8c3523',
      scaleOpacity: 0.72,
      membraneOpacity: 0.84,
      membraneEmissiveTint: '#38bdf8',
      hornColor: '#a8e4ff',
      eyeColor: '#7dd3fc',
      breathColor: '#e0f2fe',
      breathSecondaryColor: '#38bdf8',
      rimLightColor: '#7dd3fc',
      bgTint: '#09111c',
      metalness: 0.24,
      roughness: 0.06,
      clearcoat: 1.0,
      iridescence: 1.0,
      emissiveTint: '#0c4a6e',
      emissiveIntensity: 0.42,
      hornStyle: 'prism-halo',
      tailTip: 'crystal',
      biome: 'glacier',
      breathShape: 'cone',
      neckLength: 1.08,
      bulk: 0.92,
      wingspan: 1.12,
      crestHeight: 1.32,
      isGemFloating: true,
    },
  },
  {
    id: 'io',
    name: 'Io, the Ninefold Dragon',
    shortName: 'Io',
    family: 'legendary',
    epicTitle: 'Legendary Creator of Dragonkind · Epic',
    sizeScale:
      'Vast beyond all comprehension: a single one of Io’s scales is larger than any other dragon, yet he can manifest in the form of a dragon of any color and any size.',
    size: 'Gargantuan (Cosmic Aspect)',
    alignment: 'True Neutral',
    element: 'All Magic & Elemental Forces',
    habitat: 'The Outlands — Edge of Reality',
    lairTitle: 'The Ninefold Disk of the Outlands',
    armorClass: 25,
    armorNote: 'primordial ninefold scales',
    hitPoints: 676,
    hitDice: '33d20 + 330',
    speed: '60 ft., burrow 60 ft., fly 120 ft., swim 60 ft.',
    abilities: { str: 30, dex: 20, con: 30, int: 30, wis: 30, cha: 30 },
    savingThrows: [
      { ability: 'STR', bonus: 19 },
      { ability: 'DEX', bonus: 14 },
      { ability: 'CON', bonus: 19 },
      { ability: 'INT', bonus: 19 },
      { ability: 'WIS', bonus: 19 },
      { ability: 'CHA', bonus: 19 },
    ],
    skills: 'Arcana +28, History +28, Insight +28, Perception +28',
    damageResistances: 'Bludgeoning, Piercing, and Slashing from Nonmagical Attacks',
    damageImmunities: 'Acid, Cold, Fire, Force, Lightning, Necrotic, Poison, Psychic, Radiant, Thunder',
    conditionImmunities: 'Blinded, Charmed, Deafened, Exhaustion, Frightened, Paralyzed, Petrified, Poisoned, Stunned',
    senses: 'Blindsight 120 ft., Truesight 240 ft., Passive Perception 38',
    languages: 'All, telepathy 1 mile',
    challengeRating: '30',
    xp: '155,000 XP',
    proficiencyBonus: 9,
    traits: [
      {
        name: 'Master of All Magic & Elements',
        description:
          'One of the oldest gods in existence, Io commands every school of arcane and divine magic as well as every elemental and psionic force upon which any chromatic, metallic, or gem dragon can call.',
      },
      {
        name: 'Ninefold Form of Any Hue',
        description:
          'Whether Io possesses a single true appearance is debated across every plane; he can manifest in the shape, scale hue, and stature of any dragonkind.',
      },
      {
        name: 'Legendary Resistance (5/Day)',
        description: 'If Io’s aspect fails a saving throw, it can choose to succeed instead.',
      },
      {
        name: 'Cosmic Neutrality',
        description:
          'Io does not favor chromatic, metallic, or gem dragons over one another, and rarely notices mortals unless the survival of the entire draconic species is threatened.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'Io makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 19,
        damageDice: '4d10 + 10 + 4d8',
        damageType: 'piercing + force',
        description:
          'Melee Weapon Attack: +19 to hit, reach 20 ft., one target. Hit: 32 (4d10 + 10) piercing damage plus 18 (4d8) primordial force damage.',
      },
      {
        name: 'Claw',
        attackBonus: 19,
        damageDice: '4d6 + 10',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +19 to hit, reach 15 ft., one target. Hit: 24 (4d6 + 10) slashing damage.',
      },
      {
        name: 'Ninefold Elemental Breath',
        recharge: 'Recharge 5–6',
        saveDC: 27,
        saveAbility: 'DEX',
        damageDice: '24d10',
        damageType: 'prismatic elemental',
        isBreathWeapon: true,
        description:
          'Io exhales a torrent blending fire, lightning, frost, acid, force, and starlight in a 150-foot cone. Each creature in the area must make a DC 27 Dexterity saving throw, taking 132 (24d10) elemental damage of Io’s choice on a failed save, or half as much on a success.',
      },
      {
        name: 'Ninefold Convergence',
        recharge: 'Special Divine Power',
        saveDC: 27,
        saveAbility: 'CON',
        damageDice: '12d10',
        damageType: 'force',
        isSignaturePower: true,
        description:
          'Io invokes the symbol of the Ninefold Disk containing all the colors of dragonkind, bending reality in a 90-foot sphere around him. Hostile spells unravel immediately and enemies must make a DC 27 Constitution saving throw or take 66 (12d10) primordial force damage and be pushed to the edge of the sphere.',
      },
    ],
    legendaryActionIntro:
      'Io’s aspect can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Claw', cost: 1, description: 'Io makes one Claw attack.' },
      {
        name: 'Planar Shift Step',
        cost: 2,
        description:
          'Io steps cleanly across the fabric of the Outlands, teleporting up to 120 feet to an unoccupied space.',
      },
      {
        name: 'Command of the Ninefold',
        cost: 3,
        description:
          'Io speaks a single syllable of primordial Draconic; every spell of 6th level or lower within 120 feet ends instantly.',
      },
    ],
    lairActions: [
      'The cosmic Ninefold Disk behind Io rotates, nullifying one elemental damage type or school of magic for non-dragons until initiative count 20 on the next round.',
      'Gravity at the edge of reality fractures; creatures within 120 feet must succeed on a DC 22 Strength saving throw or float 30 feet skyward.',
    ],
    regionalEffects: [
      'The Outlands horizon shimmers with the iridescent hues of every chromatic, metallic, and gem dragon scale.',
      'All dragons within 10 miles feel an overwhelming urge to set aside ancient feuds between metallics and chromatics.',
      'Portals to worlds across the multiverse open briefly along the rim of the Ninefold Disk for planar travelers.',
    ],
    lore: 'Also known as Asgorath, the Ninefold Dragon, Swallower of Shades, and Creator of Dragonkind—said to be older than the universe itself, his blood forming the void from which the world was born. Legends differ on whether Bahamut and Tiamat were created as his children or split from his body when he fell to the King of Terror. Worshipped as the impartial god of all dragons, Io dwells in the Outlands at the edge of reality, his symbol a disk containing every color of dragonkind.',
    visual: {
      primaryColor: '#253352',
      secondaryColor: '#0e1424',
      bellyColor: '#9ec5e8',
      membraneColor: '#1f2438',
      hornColor: '#485570',
      eyeColor: '#bae6fd',
      breathColor: '#a78bfa',
      breathSecondaryColor: '#38bdf8',
      rimLightColor: '#93c5fd',
      bgTint: '#090a14',
      metalness: 0.78,
      roughness: 0.16,
      clearcoat: 1.0,
      iridescence: 1.0,
      emissiveTint: '#1e2952',
      emissiveIntensity: 0.34,
      hornStyle: 'ninefold-crown',
      tailTip: 'spade',
      biome: 'outlands',
      breathShape: 'cone',
      neckLength: 1.16,
      bulk: 1.14,
      wingspan: 1.22,
      crestHeight: 1.35,
      isGemFloating: false,
    },
  },
  {
    id: 'bahamut',
    name: 'Bahamut, the Platinum Dragon',
    shortName: 'Bahamut',
    family: 'legendary',
    epicTitle: 'Legendary Metallic Dragon · King of Good Dragons',
    sizeScale:
      'Approximately 60 feet long — one-third longer and taller than even the largest ancient metallic dragons; as long as a transport truck and almost twice as tall.',
    size: 'Gargantuan (Epic)',
    alignment: 'Lawful Good',
    element: 'Ice, Mist & Disintegration',
    habitat: 'Mount Celestia (Mithral & Gemstone Palace)',
    lairTitle: 'The Mithral & Gemstone Palace of Mount Celestia',
    armorClass: 24,
    armorNote: 'celestial platinum scales',
    hitPoints: 676,
    hitDice: '33d20 + 330',
    speed: '60 ft., fly 120 ft., swim 60 ft.',
    abilities: { str: 30, dex: 16, con: 30, int: 26, wis: 26, cha: 28 },
    savingThrows: [
      { ability: 'DEX', bonus: 12 },
      { ability: 'CON', bonus: 19 },
      { ability: 'WIS', bonus: 17 },
      { ability: 'CHA', bonus: 18 },
    ],
    skills: 'History +17, Insight +17, Perception +17, Persuasion +18',
    damageResistances: 'Bludgeoning, Piercing, and Slashing from Nonmagical Attacks',
    damageImmunities: 'Cold, Fire, Lightning, Poison, Radiant',
    conditionImmunities: 'Charmed, Deafened, Frightened, Paralyzed, Petrified, Poisoned, Stunned',
    senses: 'Blindsight 120 ft., Truesight 240 ft., Passive Perception 27',
    languages: 'All, telepathy 120 ft.',
    challengeRating: '30',
    xp: '155,000 XP',
    proficiencyBonus: 9,
    traits: [
      {
        name: 'The Old Man with the Canaries',
        description:
          'Bahamut often walks the mortal realm disguised as a humble, frail old man accompanied by seven yellow canaries—actually seven Ancient Gold Dragons. In this form he rarely fights directly, instead healing kind travelers, boosting their attacks, lifting curses, or transforming his canaries back into gold dragons if overwhelming evil strikes.',
      },
      {
        name: 'Aspects of Bahamut',
        description:
          'Bahamut rarely appears in his true form unless Tiamat or catastrophic evil threatens the realm. More often he manifests through a devoted follower as an Aspect of Bahamut—bearing only a portion of his power, yet still phenomenal.',
      },
      {
        name: 'Legendary Resistance (5/Day)',
        description: 'If Bahamut fails a saving throw, he can choose to succeed instead.',
      },
      {
        name: 'Emboldening Presence',
        description:
          'Just being in Bahamut’s presence terrifies forces of evil while emboldening armies of the just, granting good-aligned allies within 120 feet immunity to being frightened.',
      },
    ],
    actions: [
      {
        name: 'Multiattack',
        description: 'Bahamut makes one Bite attack and two Claw attacks.',
      },
      {
        name: 'Bite',
        attackBonus: 19,
        damageDice: '3d10 + 10 + 3d8',
        damageType: 'piercing + radiant',
        description:
          'Melee Weapon Attack: +19 to hit, reach 20 ft., one target. Hit: 26 (3d10 + 10) piercing damage plus 13 (3d8) radiant damage.',
      },
      {
        name: 'Claw',
        attackBonus: 19,
        damageDice: '3d6 + 10',
        damageType: 'slashing',
        description:
          'Melee Weapon Attack: +19 to hit, reach 15 ft., one target. Hit: 20 (3d6 + 10) slashing damage.',
      },
      {
        name: 'Ice Breath',
        recharge: 'Recharge 5–6',
        saveDC: 27,
        saveAbility: 'CON',
        damageDice: '22d8',
        damageType: 'cold',
        isBreathWeapon: true,
        description:
          'Bahamut exhales an incredibly cold blast of air in a 150-foot cone that extinguishes even dragon fire and freezes anything in its path (DC 27 Constitution save, 99 [22d8] cold damage on a fail, or half on a success).',
      },
      {
        name: 'Gaseous Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 27,
        saveAbility: 'CON',
        isBreathWeapon: true,
        description:
          'Bahamut exhales a shimmering magical mist in a 120-foot cone that briefly transforms creatures it reaches into harmless gas—shielding endangered allies from harm or peacefully preventing foes from attacking.',
      },
      {
        name: 'Disintegration Breath',
        recharge: 'Shares Breath Recharge',
        saveDC: 27,
        saveAbility: 'DEX',
        damageDice: '18d10 + 40',
        damageType: 'force',
        isSignaturePower: true,
        description:
          'Bahamut fires a devastating blue beam of pure celestial light in a 150-foot line that destroys everything it touches. Each creature in the line must make a DC 27 Dexterity saving throw, taking 139 (18d10 + 40) force damage on a failed save (reduced to dust if dropped to 0 HP), or half on a success.',
      },
    ],
    legendaryActionIntro:
      'Bahamut can take 3 legendary actions, choosing from the options below at the end of another creature\'s turn.',
    legendaryActions: [
      { name: 'Radiant Blessing', cost: 1, description: 'Bahamut heals one ally within 120 feet for 40 hit points and lifts one curse or condition affecting them.' },
      { name: 'Platinum Wing Surge', cost: 2, description: 'Bahamut beats his aurora-lit wings, dealing 21 (3d6 + 10) radiant bludgeoning damage to foes within 20 feet (DC 27 DEX save or knocked prone).' },
      { name: 'Summon the Seven Canaries', cost: 3, description: 'Golden starlight flares around Bahamut as his seven canary companions briefly manifest in draconic radiance, bolstering all allies’ attacks until his next turn.' },
    ],
    lairActions: [
      'Light refracts through the colossal gemstone windows of Mount Celestia, cleansing all hostile spells and curses in a 60-foot radius.',
      'The mithral walls resonate with celestial harmony; evil creatures within 120 feet must succeed on a DC 22 Wisdom saving throw or be stunned with awe until initiative count 20 next round.',
    ],
    regionalEffects: [
      'Clouds surrounding the palace of Mount Celestia shimmer with gentle platinum aurora and golden sunlight.',
      'Seven golden songbirds frequently perch near travelers of pure heart, guiding lost heroes toward sanctuary.',
      'Evil creatures approaching the platinum dragon’s sanctum feel an overwhelming urge to lay down their weapons.',
    ],
    lore: 'The legendary and majestic King of Good Dragons, revered by all metallic dragons and worshipped across worlds as the sworn nemesis of Tiamat. Dwelling in another dimension on Mount Celestia inside a palace forged entirely from his hoard—with mithral walls and colossal windows of pure gemstones—Bahamut often walks the mortal realm disguised as a frail old man accompanied by seven yellow canaries that are secretly Ancient Gold Dragons.',
    visual: {
      primaryColor: '#d8e3f0',
      secondaryColor: '#667a94',
      bellyColor: '#f5f9ff',
      membraneColor: '#4c5e78',
      hornColor: '#c0d6eb',
      eyeColor: '#38bdf8',
      breathColor: '#38bdf8',
      breathSecondaryColor: '#e0f2fe',
      rimLightColor: '#7dd3fc',
      bgTint: '#0b101a',
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1.0,
      iridescence: 0.85,
      emissiveTint: '#163554',
      emissiveIntensity: 0.28,
      hornStyle: 'platinum-crest',
      tailTip: 'fin',
      biome: 'celestia',
      breathShape: 'line',
      neckLength: 1.18,
      bulk: 1.12,
      wingspan: 1.24,
      crestHeight: 1.38,
      isGemFloating: false,
      membraneEmissiveTint: '#1b4a69',
    },
  },
];

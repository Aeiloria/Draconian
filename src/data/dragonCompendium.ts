export type SignatureEffectType =
  | 'explosive-crystal'
  | 'positive-radiance'
  | 'emerald-embers'
  | 'shape-stone'
  | 'essential-reduction'
  | 'magma-geyser'
  | 'storm-bolt'
  | 'entangling-thorns'
  | 'corrosive-tide'
  | 'glacial-wall'
  | 'foresight-aura'
  | 'blistering-gale'
  | 'repulsion-wave'
  | 'slowing-gas'
  | 'slumbering-mirage'
  | 'fate-crystal-orb'
  | 'ninefold-convergence'
  | 'disintegration-beam';

export interface SignaturePowerSpec {
  name: string;
  category: string;
  description: string;
  effectType: SignatureEffectType;
  primaryColor: string;
  secondaryColor: string;
  saveDC?: number;
  saveAbility?: string;
  damageDice?: string;
  damageType?: string;
}

export interface FieldGuideTip {
  title: string;
  detail: string;
}

export interface FieldGuideSpec {
  doThis: FieldGuideTip[];
  dontDoThis: FieldGuideTip[];
}

export interface EncounterChoice {
  id: string;
  label: string;
  approach: string;
  check?: {
    skill: string;
    dc: number;
    bonus: number;
  };
  successOutcome: string;
  failureOutcome?: string;
  stageReaction: 'power' | 'breath' | 'rest' | 'none';
}

export interface EncounterSpec {
  title: string;
  setting: string;
  paragraphs: string[];
  question: string;
  choices: EncounterChoice[];
}

export interface DragonCompendiumEntry {
  signaturePower: SignaturePowerSpec;
  fieldGuide: FieldGuideSpec;
  encounter: EncounterSpec;
}

export const DRAGON_COMPENDIUM: Record<string, DragonCompendiumEntry> = {
  // =========================================================================
  // CHROMATIC DRAGONS (5)
  // =========================================================================
  red: {
    signaturePower: {
      name: 'Magma Geyser',
      category: 'Signature Lair Power',
      description:
        'The dragon channels volcanic pressure beneath its caldera, erupting a 20-foot pillar of incandescent magma and basalt shards beneath intruders.',
      effectType: 'magma-geyser',
      primaryColor: '#ff4500',
      secondaryColor: '#ffd166',
      saveDC: 15,
      saveAbility: 'DEX',
      damageDice: '6d6',
      damageType: 'fire',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Appeal to vanity.',
          detail:
            'Red dragons crave grand flattery and tribute. Offering a rare historical treasure and praising their unrivaled majesty may buy you precious minutes to parley or escape.',
        },
        {
          title: 'Pack cold magic and fire protection.',
          detail:
            'Caldera air scorches unprotected travelers long before the dragon appears. Elemental warding and cold-forged gear can keep your party standing through the first barrage.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t touch a single coin.',
          detail:
            'A red dragon memorizes every goblet, blade, and copper piece in its hoard. Pocketing even one trinket triggers an immediate, relentless hunt across mountains.',
        },
        {
          title: 'Don’t show weakness or hesitation.',
          detail:
            'Treating a red dragon with trembling deference invites cruelty, while insulting its pride invites incineration. Speak firmly, concisely, and never turn your back.',
        },
      ],
    },
    encounter: {
      title: 'The Toll of Cinderpeak',
      setting: 'Obsidian bridge over a boiling volcanic vent · Night',
      paragraphs: [
        'Smoke curls from the bridge stones as your caravan halts before a towering wall of crimson scales. Two gilded war-chests bound for the border garrison sit behind your mule team—and the ancient red dragon Ignithar has already caught their scent.',
        '"A modest tribute," the wyrm rumbles, magma flaring along the caldera walls. "Leave the ironbound wagons and your finest blade, mortals, and I may permit you to keep your lives."',
      ],
      question:
        'Will you offer a calculated piece of tribute, flatter the dragon into a wager of pride, or trigger an ambush beneath the smoke?',
      choices: [
        {
          id: 'flatter-wager',
          label: 'Offer one jeweled heirloom and praise Ignithar’s legend',
          approach: 'Persuasion Check (DC 18)',
          check: { skill: 'Persuasion', dc: 18, bonus: 7 },
          successOutcome:
            'Ignithar’s eyes narrow with regal amusement. Pleased by the tribute and your theatrical reverence, the wyrm claims the single heirloom and settles back onto its molten hoard, waving your caravan across the ridge.',
          failureOutcome:
            'Ignithar scoffs at your transparent flattery and blasts a warning column of magma across the bridge stones, forcing your caravan to abandon half its supplies in a frantic sprint.',
          stageReaction: 'rest',
        },
        {
          id: 'defy-bridge',
          label: 'Hold the obsidian arch and unleash a counter-barrage',
          approach: 'Athletics Check (DC 17)',
          check: { skill: 'Athletics', dc: 17, bonus: 6 },
          successOutcome:
            'You brace behind a basalt buttress as magma erupts beside the bridge. The shockwave fractures the enemy footing long enough for your wagon drivers to race into the mountain pass.',
          failureOutcome:
            'A roaring pillar of molten rock erupts beneath your vanguard, scattering the pack mules and leaving the dragon roaring in fiery triumph above the bridge.',
          stageReaction: 'power',
        },
        {
          id: 'surrender-chests',
          label: 'Unhitch the tax chests to guarantee the civilians’ safe passage',
          approach: 'Tactical Sacrifice',
          successOutcome:
            'You cut the traces cleanly. Ignithar scoops the glittering chests in one talons’ sweep and lets out a rumbling, victorious exhale of sparks—honoring the unspoken bargain as every villager reaches safety.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  blue: {
    signaturePower: {
      name: 'Arcing Storm Bolt',
      category: 'Signature Lair Power',
      description:
        'The dragon snaps static pressure between fulgurite spires, unleashing jagged arcs of desert lightning that leap between solid surfaces.',
      effectType: 'storm-bolt',
      primaryColor: '#38bdf8',
      secondaryColor: '#f0f9ff',
      saveDC: 15,
      saveAbility: 'DEX',
      damageDice: '3d6',
      damageType: 'lightning',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Watch the dunes for silence.',
          detail:
            'Blue dragons love ambushing from beneath the sand. If desert beetles vanish and the air smells sharply of ozone, spread out immediately.',
        },
        {
          title: 'Bring gems and formal titles.',
          detail:
            'Lawful and status-obsessed, blue dragons respect disciplined hierarchies. Addressing them as sovereigns and offering sapphires earns a measured hearing.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t march in a straight line.',
          detail:
            'A blue dragon’s lightning breath strikes in a devastating 120-foot line. Tight columns along canyon trails are an invitation to be wiped out in one breath.',
        },
        {
          title: 'Don’t break a sworn compact.',
          detail:
            'Unlike chaotic wyrms, blue dragons enforce every clause of an oath. Reneging on a deal ensures lightning will find you miles beyond the desert.',
        },
      ],
    },
    encounter: {
      title: 'The Mirage at Glass-Spire Gorge',
      setting: 'Sun-blasted sandstone basin crackling with static · Midday',
      paragraphs: [
        'Your water skins are nearly dry when a cool oasis shimmers between jagged spires of lightning-fused glass. Yet the desert wind carries the sharp metallic tang of an approaching storm—and the sand ahead shifts in rhythmic swells.',
        'A curved horn breaches the dune crest as the blue dragon Vaelorith rises, eyes blazing electric cyan. "Trespassers in my domain. State your rank, or feed the storm."',
      ],
      question:
        'How will you navigate Vaelorith’s territorial pride without losing your expedition to the desert?',
      choices: [
        {
          id: 'formal-envoy',
          label: 'Present formal envoy credentials and request paid passage',
          approach: 'Persuasion Check (DC 17)',
          check: { skill: 'Persuasion', dc: 17, bonus: 6 },
          successOutcome:
            'Vaelorith approves of your disciplined protocol. In exchange for a sapphire signet and news of rival caravan routes, the dragon points out a real cistern hidden behind the fulgurite ridge.',
          failureOutcome:
            'Unimpressed by your modest rank, Vaelorith cracks an arc of blue lightning across the sand at your feet, demanding double tribute before granting safe conduct.',
          stageReaction: 'power',
        },
        {
          id: 'scatter-cover',
          label: 'Order the expedition to scatter behind sandstone pillars',
          approach: 'Stealth Check (DC 16)',
          check: { skill: 'Stealth', dc: 16, bonus: 5 },
          successOutcome:
            'Breaking formation denies the dragon an easy line of fire. Impressed by your battlefield discipline, Vaelorith lowers its crest and agrees to parley from its storm roost.',
          failureOutcome:
            'Loose scree betrays your flanking maneuver, drawing a blinding lance of lightning that fuses the sand behind your boots.',
          stageReaction: 'breath',
        },
        {
          id: 'offer-intel',
          label: 'Trade accurate maps of an ancient brass dragon’s nearby oasis',
          approach: 'Cunning Bargain',
          successOutcome:
            'Vaelorith’s frilled ears flare with cold fascination. Satisfied by intelligence on a hated desert rival, the dragon retreats to its fulgurite roost to plot its next campaign.',
          stageReaction: 'rest',
        },
      ],
    },
  },

  green: {
    signaturePower: {
      name: 'Entangling Thorns',
      category: 'Signature Lair Power',
      description:
        'The dragon commands the primeval forest floor to erupt in grasping emerald roots, razor vines, and beguiling chlorine mist.',
      effectType: 'entangling-thorns',
      primaryColor: '#22c55e',
      secondaryColor: '#bef264',
      saveDC: 15,
      saveAbility: 'STR',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Question every forest guide.',
          detail:
            'Green dragons keep networks of charmed rangers, birds, and woodland informants. Assume any stray squirrel or overly helpful woodsman reports directly to the wyrm.',
        },
        {
          title: 'Trade secrets instead of gold.',
          detail:
            'More than coins, green dragons prize political leverage, blackmail, and hidden alliances. A genuine court secret can open doors no bribe ever could.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t trust a painless victory.',
          detail:
            'If a green dragon yields quickly or offers generous aid, you are already a pawn in a deeper scheme. Inspect every promise for hidden hooks.',
        },
        {
          title: 'Don’t linger in stagnant mist.',
          detail:
            'Sweet-acrid chlorine fog marks both their poison breath and their charming lair magic. Stay upwind and keep antitoxins within reach.',
        },
      ],
    },
    encounter: {
      title: 'The Whispering Bough',
      setting: 'Canopy hollow cloaked in pale green mist · Twilight',
      paragraphs: [
        'For three hours the trail has looped back toward the same moss-draped monolith. Suddenly, soft chuckling echoes from the canopy above as Viridiana lowers her fin-crested head through the ferns.',
        '"Your baron sent you to find his missing treaty," she purrs, vines curling lazily around her claws. "I hold it safe. Deliver one sealed letter to his rival duke for me, and the treaty is yours—unburned."',
      ],
      question:
        'Will you play along with Viridiana’s political web, test her deception, or cut straight through the briar trap?',
      choices: [
        {
          id: 'read-scheme',
          label: 'Study her wording to expose the hidden trap in the letter',
          approach: 'Insight Check (DC 18)',
          check: { skill: 'Insight', dc: 18, bonus: 6 },
          successOutcome:
            'You notice the faint wax seal belongs to a forged truce meant to spark a border war. Caught in her own ruse, Viridiana laughs softly and offers a fairer exchange of true intelligence.',
          failureOutcome:
            'Her silken voice masks every tell. Grasping roots tighten around your ankles as she insists you accept the sealed letter before she lets the trail reopen.',
          stageReaction: 'power',
        },
        {
          id: 'counter-secret',
          label: 'Offer a genuine secret about a rival dragon’s movements instead',
          approach: 'Deception Check (DC 17)',
          check: { skill: 'Deception', dc: 17, bonus: 6 },
          successOutcome:
            'Intrigued by fresh leverage over another wyrm, Viridiana coils back into her gnarled canopy cradle and drops the intact treaty at your feet.',
          failureOutcome:
            'She sees through the half-truth immediately, exhaling a stinging veil of toxic mist across the clearing to remind you who rules these woods.',
          stageReaction: 'rest',
        },
        {
          id: 'burn-vines',
          label: 'Ignite a torch-line to clear the creeping vines and retreat',
          approach: 'Direct Defiance',
          successOutcome:
            'Flames shear back the encroaching briars as Viridiana hisses in fury, loosing a rolling green cloud behind you while your party breaks out onto the open road.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  black: {
    signaturePower: {
      name: 'Corrosive Tide',
      category: 'Signature Lair Power',
      description:
        'The dragon sends a surging wave of boiling acid-tainted bog water and creeping magical darkness across sunken temple stonework.',
      effectType: 'corrosive-tide',
      primaryColor: '#84cc16',
      secondaryColor: '#d9f99d',
      saveDC: 15,
      saveAbility: 'STR',
      damageDice: '4d8',
      damageType: 'acid',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Stay on high stonework.',
          detail:
            'Black dragons strike from beneath black bog pools where they breathe effortlessly. Keep to dry temple causeways and watch for ripples.',
        },
        {
          title: 'Bring relics of fallen empires.',
          detail:
            'Obsessed with decay and ruined glory, black dragons covet crowns and banners from vanished kingdoms above freshly minted coin.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t expect mercy after surrender.',
          detail:
            'Cruel and vindictive, black dragons savor prolonging suffering. Negotiation only works when they believe you can lead them to an even older ruin.',
        },
        {
          title: 'Don’t wade without acid protection.',
          detail:
            'Even standing water near a black dragon’s lair turns caustic, eating through leather boots and metal armor straps.',
        },
      ],
    },
    encounter: {
      title: 'The Drowned Crown of Oakhaven',
      setting: 'Half-submerged obsidian temple steps · Midnight fog',
      paragraphs: [
        'Bubbles hiss across the black lagoon as twin forward-swept horns slice the surface. Acid drips from the ancient black dragon Malakor’s skull-like snout onto the ruined altar.',
        '"Another band of grave-robbers," Malakor rasps. "Tell me why I shouldn’t dissolve your armor right here and add your bones to my marsh."',
      ],
      question:
        'How do you survive a parley with a creature that delights in ruin?',
      choices: [
        {
          id: 'offer-relic-map',
          label: 'Reveal the location of a forgotten emperor’s sunken tomb',
          approach: 'History Check (DC 16)',
          check: { skill: 'History', dc: 16, bonus: 6 },
          successOutcome:
            'Malakor’s neon-green eyes gleam with dark relish. Coveting the dead dynasty’s relics, the wyrm slinks back onto its sunken altar slab and grants you until dawn to leave the swamp.',
          failureOutcome:
            'Malakor already plundered that tomb a century ago! Enraged at the insult, the dragon sends a corrosive surge splashing across the causeway.',
          stageReaction: 'rest',
        },
        {
          id: 'hold-darkness',
          label: 'Raise magical daylight to pierce the dragon’s creeping gloom',
          approach: 'Arcana Check (DC 17)',
          check: { skill: 'Arcana', dc: 17, bonus: 5 },
          successOutcome:
            'Golden light burns away the swamp shadow, catching Malakor mid-ambush and forcing the dragon to recoil while your scouts recover the lost relic.',
          failureOutcome:
            'The bog erupts in a caustic wave that batters the stone steps, forcing a hasty retreat to dry ground.',
          stageReaction: 'power',
        },
        {
          id: 'create-distraction',
          label: 'Hurl a decoy satchel of tarnished silver into the far lagoon',
          approach: 'Quick Escape',
          successOutcome:
            'The splash draws a searing lance of acid across the opposite reeds, giving your party the crucial seconds needed to sprint past the drowned archway.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  white: {
    signaturePower: {
      name: 'Glacial Ice Wall',
      category: 'Signature Lair Power',
      description:
        'The dragon flash-freezes blizzard mist into jagged translucent walls of solid glacial ice and plummeting icicle shards.',
      effectType: 'glacial-wall',
      primaryColor: '#bae6fd',
      secondaryColor: '#ffffff',
      saveDC: 15,
      saveAbility: 'DEX',
      damageDice: '3d6',
      damageType: 'cold',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Track fresh frost-burns and trophies.',
          detail:
            'White dragons display vanquished monsters encased in clear ice galleries. Seeing frozen yeti or giants means you have stepped inside its hunting preserve.',
        },
        {
          title: 'Offer worthy prey or clear-cut gems.',
          detail:
            'Instinctual hunters, white dragons prize diamonds that gleam like ice and huge fresh game far more than clever speeches.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t try to out-climb them on ice.',
          detail:
            'With natural Ice Walk, white dragons sprint effortlessly up sheer frozen cliffs and burrow straight through packed snowdrifts.',
        },
        {
          title: 'Don’t underestimate their memory.',
          detail:
            'Though bestial compared to other dragons, white dragons possess photographic recall of every insult and will stalk a slighted foe for decades.',
        },
      ],
    },
    encounter: {
      title: 'The Gallery of Frozen Foes',
      setting: 'Wind-scoured glacier shelf · Howling blizzard',
      paragraphs: [
        'Through driving snow, translucent monoliths loom on either side of the pass—each encasing a frost giant’s axe or a fallen explorer’s shield. Above you, a pale spiky frill rises from a snowdrift.',
        'The ancient white dragon Rimefang lets out a rattling snarl, ice crystals crunching beneath its massive claws as it blocks the narrow ridge.',
      ],
      question:
        'How will you pass Rimefang’s hunting grounds without becoming the next frozen trophy?',
      choices: [
        {
          id: 'offer-caribou',
          label: 'Leave fresh provisions and a fist-sized diamond in the snow',
          approach: 'Animal Handling / Survival (DC 15)',
          check: { skill: 'Survival', dc: 15, bonus: 6 },
          successOutcome:
            'Rimefang sniffs the offering, scoops the glittering diamond into its jaws, and retreats heavily to its glacial ice shelf—leaving the pass clear while it feasts.',
          failureOutcome:
            'Rimefang views your offering as cowardice and slams a jagged wall of solid ice across the trail to box you in.',
          stageReaction: 'rest',
        },
        {
          id: 'shatter-ice',
          label: 'Use fire magic to melt a flanking ledge through the drift',
          approach: 'Arcana Check (DC 16)',
          check: { skill: 'Arcana', dc: 16, bonus: 5 },
          successOutcome:
            'Steam billows across the canyon as your flames carve a shortcut, disrupting the dragon’s ice wall and letting your climbing team slip over the crest.',
          failureOutcome:
            'Jagged icicles plummet from the overhang in a roaring cascade, forcing your team to dive behind glacial boulders.',
          stageReaction: 'power',
        },
        {
          id: 'stand-ground',
          label: 'Sound warhorns and meet the predator’s charge head-on',
          approach: 'Fearless Stand',
          successOutcome:
            'A white-out cone of freezing breath sweeps the cliffside, yet your steadfast stand earns Rimefang’s grudging predatory caution as it circles high into the storm.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  // =========================================================================
  // METALLIC DRAGONS (5)
  // =========================================================================
  gold: {
    signaturePower: {
      name: 'Weakening Breath',
      category: 'Compendium Special Power',
      description:
        'In addition to fire hot enough to melt metal into slag, gold dragons exhale powerful golden energy that magically weakens everyone in their path, making it hard for foes to fight back against their majestic might.',
      effectType: 'foresight-aura',
      primaryColor: '#fbbf24',
      secondaryColor: '#fef9c3',
      saveDC: 24,
      saveAbility: 'STR',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Look for the mists.',
          detail:
            'Shimmering mists tend to appear in regions where gold dragons have built a lair. It’s a beautiful display and also a subtle hint that an area is under the dragon’s protection.',
        },
        {
          title: 'Gift them with wealth.',
          detail:
            'Gold dragons can eat just about anything, but their preferred diet consists of gems and pearls. A large enough offering may gain their favor, if you absolutely need it.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t try to surprise them.',
          detail:
            'Older gold dragons can see glimpses of the future, so it’s almost impossible to sneak up or ambush them.',
        },
        {
          title: 'Don’t expect them to be your ally.',
          detail:
            'Gold dragons are a positive force in the world, but they rarely team up with others, preferring to go about their virtuous tasks in secret. Leave them to their mission and know that it is being done for the greater good.',
        },
      ],
    },
    encounter: {
      title: 'Behind the Sparkling Waterfall',
      setting: 'Mist-shrouded highland sanctuary behind a shimmering waterfall · Golden dawn',
      paragraphs: [
        'Banks of shimmering golden mist drift across the hidden lagoon—an unmistakable sign of a gold dragon’s protected territory. Beyond the sparkling waterfall curtain, an elderly pilgrim in modest robes steps aside as molten radiance reveals the solemn, whiskered majesty of Aurion, an ancient gold dragon.',
        '"You did not stumble upon this secret refuge by chance," Aurion speaks softly, eyes already knowing the questions you came to ask. "I wage my war against the shadow cult alone. Tell me swiftly why mortals seek my hidden sanctuary."',
      ],
      question:
        'How will you petition this somber, secretive guardian?',
      choices: [
        {
          id: 'gift-pearls',
          label: 'Present an offering of gleaming pearls and gems, asking only for guidance rather than an alliance',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Respecting both your generous gift and your understanding of his solitary mission, Aurion settles serenely onto his gilded lotus dais and reveals the exact hour the cult’s ritual falters.',
          failureOutcome:
            'Aurion accepts your courtesy with quiet dignity, warning you to keep his lair’s location secret while granting you safe passage through the golden mists.',
          stageReaction: 'rest',
        },
        {
          id: 'honor-foresight',
          label: 'Speak plainly without hiding your motives, honoring his prophetic sight',
          approach: 'Insight Check (DC 16)',
          check: { skill: 'Insight', dc: 16, bonus: 5 },
          successOutcome:
            'Golden rings flare across the sanctuary as Aurion channels Weakening Breath in a demonstration of restrained might—then quietly clears the cult’s outer wards from afar so your party can save the prisoners.',
          failureOutcome:
            'Aurion calmly reminds you that he works in secret for the greater good, urging you to trust your own courage while he handles the deeper threat.',
          stageReaction: 'power',
        },
        {
          id: 'sneak-hoard',
          label: 'Try to slip quietly past the waterfall toward his magically warded treasure vault',
          approach: 'Terrible Idea',
          successOutcome:
            'Having foreseen your ambush minutes ago, Aurion turns effortlessly and unleashes a warning blast of metal-melting Fire Breath across the cavern arch—leaving your party scrambling back into the mist empty-handed.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  silver: {
    signaturePower: {
      name: 'Paralyzing Breath',
      category: 'Compendium Special Power',
      description:
        'In addition to freezing icy blasts, silver dragons exhale powerful energy that magically paralyzes everyone in their path, turning aggressors into helpless targets without taking lives unnecessarily.',
      effectType: 'blistering-gale',
      primaryColor: '#e0f2fe',
      secondaryColor: '#93c5fd',
      saveDC: 24,
      saveAbility: 'CON',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Bring them historical items.',
          detail:
            'Silver dragons are fascinated by humanoid history, especially from civilizations that no longer exist. Bring them something from a culture they haven’t seen before and you may be able to gain their favor.',
        },
        {
          title: 'Appeal to their good nature.',
          detail:
            'Silver dragons believe in justice for all creatures and instinctively want to protect the innocent. A compelling plea may sway them to aid you.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t expect them to stick around.',
          detail:
            'Even if a silver dragon helps you, they go through long periods building their hoards or raising their young and easily lose track of time over centuries—many mortals pass on before conversing with the same silver dragon twice.',
        },
        {
          title: 'Don’t command them.',
          detail:
            'Silver dragons want to help, but that doesn’t mean they’re at your beck and call. These ancient creatures are powerful enough to destroy an entire city and make decisions for themselves.',
        },
      ],
    },
    encounter: {
      title: 'The Cloud-Walkers’ Vigil',
      setting: 'Abandoned mountaintop fortress above a sea of clouds · Crisp twilight',
      paragraphs: [
        'Banners snap in the alpine wind as the silver dragon Argentia lands lightly on the cloud-stone terrace, frost gleaming along her striking crimson-tipped crest and curated pedestals of lost mortal relics.',
        '"A dark storm marches toward the valley below," she says, eyes alight with concern. "My weather-craft can hold the blizzard back for one hour, or I can carry a strike team across the peaks—but not both."',
      ],
      question:
        'How will you coordinate with Argentia before the storm breaks?',
      choices: [
        {
          id: 'shield-valley',
          label: 'Ask Argentia to hold the storm while your party climbs to the beacon',
          approach: 'Athletics Check (DC 15)',
          check: { skill: 'Athletics', dc: 15, bonus: 6 },
          successOutcome:
            'Argentia sweeps her wings in a commanding alpine gale, solidifying a cloud bridge straight to the watchtower so your party lights the signal pyres in time.',
          failureOutcome:
            'High winds slow your ascent, yet Argentia’s cloud-craft cushions your slip and buys enough precious minutes for the valley bells to ring.',
          stageReaction: 'power',
        },
        {
          id: 'share-lore',
          label: 'Recall an old dwarven tunnel under the peak from historical chronicles',
          approach: 'History Check (DC 16)',
          check: { skill: 'History', dc: 16, bonus: 6 },
          successOutcome:
            'Argentia beams with delight at your historical memory. Knowing the forgotten pass exists lets her shelter the town while your party moves safely underground.',
          failureOutcome:
            'The tunnel’s eastern seal has collapsed over the centuries, so Argentia perches on her alabaster balcony to guide you along a safer ridge.',
          stageReaction: 'rest',
        },
        {
          id: 'airlift-strike',
          label: 'Fly directly into the vanguard atop Argentia’s back',
          approach: 'Heroic Charge',
          successOutcome:
            'Silver wings cut through the clouds as Argentia unleashes a shimmering breath of paralyzing frost, halting the raiders without spilling unnecessary blood.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  bronze: {
    signaturePower: {
      name: 'Repulsion Breath',
      category: 'Compendium Special Power',
      description:
        'In addition to bolts of scorching lightning, bronze dragons exhale powerful repulsion energy that does not hurt targets directly but intensely pushes back anything in its path.',
      effectType: 'repulsion-wave',
      primaryColor: '#38bdf8',
      secondaryColor: '#f59e0b',
      saveDC: 23,
      saveAbility: 'STR',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Stay calm!',
          detail:
            'Bronze dragons like to inspect travelers on the water—sometimes shape-changing into dolphins or seagulls to watch ships and crews. If you can keep your composure, they probably won’t attack.',
        },
        {
          title: 'Give them military items.',
          detail:
            'Bronze dragons are fascinated by warfare and the way humanoids gather and armor themselves for battle. Books on military history or ceremonial treasures from a great battle can help befriend them.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t gather your navy.',
          detail:
            'Large fleets of ships and military operations at sea quickly attract the attention of curious bronze dragons who may join the fray just to test themselves against armored soldiers or siege weapons.',
        },
        {
          title: 'Don’t shortchange them.',
          detail:
            'Bronze dragons can sometimes be convinced to help in exchange for treasure, but make sure the terms of your barter are clearly defined and pay every coin you owe.',
        },
      ],
    },
    encounter: {
      title: 'The Corsair’s Reckoning',
      setting: 'Coastal cave, shipwreck ribs & surfaced coral reef · Stormy dawn',
      paragraphs: [
        'A pod of unusually watchful dolphins vanishes beneath the surf, and moments later lightning crackles off verdigris-fringed bronze scales as Captain Thalassor rises beside a salvaged galleon prow and surfaced coral reef. Three pirate sloops have cornered a merchant convoy outside the cove.',
        '"I noticed your fleet assembling at dawn," the bronze dragon rumbles, eyeing your ship’s naval ballistae with keen interest. "State your terms plainly, captain—if we strike a bargain to test my mettle against those raiders, I expect exact payment when the sea clears."',
      ],
      question:
        'How will you stay composed and win Thalassor’s alliance for the battle at the harbor mouth?',
      choices: [
        {
          id: 'honorable-capture',
          label: 'Stay calm, define clear barter terms, and ask him to push raiders back with Repulsion Breath',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Thalassor roars with maritime approval! Unleashing a booming cone of Repulsion Breath across the surf, the dragon drives the corsairs harmlessly onto a sandbar where your crew captures them cleanly.',
          failureOutcome:
            'A sailor panics and fires a stray signal bolt, prompting Thalassor to sweep a cautionary wave of repulsion energy across your bow until your crew regains composure.',
          stageReaction: 'power',
        },
        {
          id: 'military-gift',
          label: 'Offer an illustrated tome of naval tactics and a ceremonial war-pennant',
          approach: 'History Check (DC 16)',
          check: { skill: 'History', dc: 16, bonus: 5 },
          successOutcome:
            'Fascinated by your military chronicle and ceremonial banner, Thalassor settles proudly atop his salvaged galleon prow afterward to debate siege formations and guard your harbor.',
          failureOutcome:
            'Thalassor inspects the tome closely, pointing out three flaws in the admiral’s formation before agreeing to patrol the reef anyway.',
          stageReaction: 'rest',
        },
        {
          id: 'lightning-warning',
          label: 'Challenge Thalassor to showcase his lightning against the corsair flagship’s mast',
          approach: 'Show of Force',
          successOutcome:
            'A blinding 120-foot bolt of coastal lightning splits the storm clouds inches ahead of the corsair figurehead—and all three pirate captains immediately strike their colors.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  copper: {
    signaturePower: {
      name: 'Slowing Breath',
      category: 'Compendium Special Power',
      description:
        'In addition to burning acid, copper dragons exhale powerful slowing energy that magically slows everyone in their path, turning humorless foes into easy targets.',
      effectType: 'slowing-gas',
      primaryColor: '#fb923c',
      secondaryColor: '#2dd4bf',
      saveDC: 22,
      saveAbility: 'CON',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Bring them music and art.',
          detail:
            'Copper dragons love music, poetry, and all forms of art. Some have even become close friends with bards and made room for them to stay in their upland caves to be regaled with stories and songs.',
        },
        {
          title: 'Have a good sense of humor.',
          detail:
            'If a copper dragon plays a trick on you, it expects you to accept it and laugh. Respond with sour anger and you will quickly see how fiercely this prankster shifts to hostility.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t get burned.',
          detail:
            'Protect exposed flesh from nasty acid burns. Wear a heavy cloak and stay ready to take cover if a copper dragon unleashes its scorching acid breath.',
        },
        {
          title: 'Don’t lose your patience.',
          detail:
            'Copper dragons believe their time and attention is valuable to everyone they encounter. Show them proper respect and appreciation, or they will play even nastier tricks in the future!',
        },
      ],
    },
    encounter: {
      title: 'The Canyon Riddle-Off',
      setting: 'Narrow hilltop red-rock cave & secret warded antechamber · Sunset',
      paragraphs: [
        'Your boots are suddenly tied together by an unseen canyon prank, and a burst of boisterous laughter bounces off the red-rock hoodoos as Pyrrha—an ancient copper dragon—slides down beside her warded treasure vault.',
        '"Ha! Look at your faces!" she grins, coppery wings gleaming against the canyon wall. "No need to peek behind my sealed antechamber doors, travelers—bring me a song, a poem, or a fresh riddle, and prove you appreciate good company!"',
      ],
      question:
        'How will you respond to Pyrrha’s prank and earn passage through her upland amphitheater?',
      choices: [
        {
          id: 'bardic-song',
          label: 'Laugh at the boot prank and perform an original ballad on your lute',
          approach: 'Performance Check (DC 15)',
          check: { skill: 'Performance', dc: 15, bonus: 6 },
          successOutcome:
            'Delighted by your good humor and music, Pyrrha applauds thunderously! Hopping onto her balanced canyon perch, she invites your party to rest in her guest bard’s alcove and gifts you a glowing turquoise geode.',
          failureOutcome:
            'A string snaps mid-chorus—yet because you laugh it off warmly, Pyrrha cackles along and points out a safe canyon trail.',
          stageReaction: 'rest',
        },
        {
          id: 'riddle-duel',
          label: 'Trade a witty riddle while respecting her time and attention',
          approach: 'Insight / Performance (DC 16)',
          check: { skill: 'Performance', dc: 16, bonus: 6 },
          successOutcome:
            'Pyrrha tilts her ridged cheeks with delight at your clever wordplay, swirling a playful golden-teal Slowing Breath ribbon harmlessly overhead to applaud your wit.',
          failureOutcome:
            'Pyrrha guesses the answer halfway through and engulfs your boots in Slowing Breath so you have extra time to invent a sharper jest.',
          stageReaction: 'power',
        },
        {
          id: 'lose-patience',
          label: 'Snap at her for wasting your time and demand to inspect her vault',
          approach: 'Foolish Impatience',
          successOutcome:
            'Instantly stung by your disrespect, Pyrrha’s mirth vanishes. You barely throw up your heavy cloaks in time as a searing spray of Acid Breath scorches the canyon rock beside your heels!',
          stageReaction: 'breath',
        },
      ],
    },
  },

  brass: {
    signaturePower: {
      name: 'Sleep Breath',
      category: 'Compendium Special Power',
      description:
        'In addition to scorching fire capable of melting armor, brass dragons exhale potent sleep gas that knocks targets unconscious for ten minutes unless injured or shaken awake.',
      effectType: 'slumbering-mirage',
      primaryColor: '#facc15',
      secondaryColor: '#fb923c',
      saveDC: 21,
      saveAbility: 'CON',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Bring information.',
          detail:
            'Brass dragons are the most curious and conversational of metallic dragons. Engaging them with fascinating news, history, or discoveries can win their admiration and even generous gifts.',
        },
        {
          title: 'Bring a gift.',
          detail:
            'Brass dragons love treasures that have a story of their own. Presenting an intriguing keepsake with an accompanying tale goes a long way toward gaining their trust.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t try to trick them.',
          detail:
            'Just because brass dragons are talkative does not mean they are gullible. They are very smart, memorize every hidden sand-buried hoard without maps, and react poorly to manipulation or theft.',
        },
        {
          title: 'Don’t cut conversation short.',
          detail:
            'Brass dragons love to talk and live a very long time, so they are rarely in a rush. Seek one out only when you can give it your unhurried time and full attention.',
        },
      ],
    },
    encounter: {
      title: 'Sunbeams in the Desert Ruin',
      setting: 'Sun-shafted desert cave & sundial oasis pavilion · Late afternoon',
      paragraphs: [
        'Warm shafts of sunlight pour through ceiling openings onto burnished brass scales as Solarius glides down beside his carpet dais. Beneath the outer dunes lie treasure mounds only he can find—yet right now his sharp eyes are fixed on the curious compass hanging from your belt.',
        '"Ah, travelers from beyond the canyon! Sit, sit—don’t dream of leaving yet! Tell me the history of that brass compass, and share whatever news is stirring in the northern kingdoms!"',
      ],
      question:
        'How will you satisfy Solarius’s boundless curiosity without offending his sharp intellect?',
      choices: [
        {
          id: 'gift-with-story',
          label: 'Gift an antique traveler’s compass and tell the full, honest tale behind it',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Enthralled by both the gift and its genuine story, Solarius settles happily onto his sunlit carpet dais and gifts you a desert star-map from a secret sand-buried cache.',
          failureOutcome:
            'Solarius asks twenty pointed follow-up questions about the compass-maker’s family tree, keeping you comfortably entertained until dusk before letting you depart.',
          stageReaction: 'rest',
        },
        {
          id: 'share-information',
          label: 'Share fresh news of distant kingdoms and stay patiently for his stories',
          approach: 'History Check (DC 14)',
          check: { skill: 'History', dc: 14, bonus: 5 },
          successOutcome:
            'Impressed by your fascinating tidbits and patience, Solarius demonstrates his Sleep Breath harmlessly over a prowling desert scorpion and escorts you safely across the canyon.',
          failureOutcome:
            'You accidentally rush the ending of your tale—so Solarius puffs a shimmering cloud of Sleep Breath to ensure you stay ten more minutes to hear his rebuttal.',
          stageReaction: 'power',
        },
        {
          id: 'try-to-trick',
          label: 'Invent a fake legend about the compass and try to sneak off toward a buried mound',
          approach: 'Risky Deception',
          successOutcome:
            'Talkative never means gullible! Seeing straight through your trick and spotting your glance at his sand-buried hoard, Solarius unleashes a scorching line of Fire Breath across the dunes to drive you back.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  // =========================================================================
  // GEM DRAGONS (5 — Exact Compendium Details from Pages 55–67)
  // =========================================================================
  amethyst: {
    signaturePower: {
      name: 'Explosive Crystal',
      category: 'Compendium Special Power',
      description:
        'The dragon spits out a razor-faceted amethyst crystal that detonates in a 20-foot gravitational shockwave, damaging nearby creatures and knocking opponents off their feet while the dragon briefly flickers across two physical spaces at once.',
      effectType: 'explosive-crystal',
      primaryColor: '#c084fc',
      secondaryColor: '#f5d0fe',
      saveDC: 23,
      saveAbility: 'DEX',
      damageDice: '6d8',
      damageType: 'force',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Go fish.',
          detail:
            'Fish and other aquatic life-forms thrive up to six miles around an amethyst dragon’s crystal-lined lakes. If you pull in twice your normal catch, you may be near a lair.',
        },
        {
          title: 'Ask for advice.',
          detail:
            'Amethyst dragons take pride in their wisdom, cosmic lore, and skill at mediating disputes fairly. Approached with respect, they are an unmatched source of counsel.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t ignore their counsel.',
          detail:
            'Nothing offends an amethyst dragon faster than wasting its time. If you ask one for help, be sure you are willing to follow its advice—or at least pretend to in its presence.',
        },
        {
          title: 'Don’t linger near lakes.',
          detail:
            'Amethyst dragons can magically see through any body of water near their lairs. Stick to dry spots if you don’t want every whisper observed.',
        },
      ],
    },
    encounter: {
      title: 'The Mirror of the Crystal Pool',
      setting: 'Secluded waterfall cavern studded with purple geodes · Starlit evening',
      paragraphs: [
        'Your fishing nets come up impossibly heavy beside the amethyst-rimmed lake. Before you can pack camp, the waterfall parts—and a majestic amethyst dragon steps onto the cliff ledge, hovering purple shards shifting calmly with its mood.',
        'For a heartbeat, the dragon seems to stand both atop the cliff and right beside the water’s edge at once. "You have debated your factions’ border treaty beside my waters for an hour," its voice resonates telepathically. "Will you hear a cosmic perspective, or cling to short-sighted pride?"',
      ],
      question:
        'How will you respond to the amethyst dragon’s offer of mediation?',
      choices: [
        {
          id: 'heed-counsel',
          label: 'Listen respectfully and commit to the dragon’s balanced mediation',
          approach: 'Persuasion Check (DC 16)',
          check: { skill: 'Persuasion', dc: 16, bonus: 6 },
          successOutcome:
            'The hovering crystal crown aligns in serene symmetry. Pleased by your humility, the dragon settles upon its levitating singularity slab and drafts an equitable accord neither side can fault.',
          failureOutcome:
            'The dragon detects hidden stubbornness behind your polite nod, projecting a brief dual-space image to remind you that half-measures unravel in time.',
          stageReaction: 'rest',
        },
        {
          id: 'debate-cosmos',
          label: 'Challenge its premises with a question about planar balance',
          approach: 'Arcana Check (DC 17)',
          check: { skill: 'Arcana', dc: 17, bonus: 7 },
          successOutcome:
            'Delighted by an intellectually worthy interlocutor, the amethyst dragon demonstrates its gravitational mastery with a controlled crystalline burst and shares rare astral lore.',
          failureOutcome:
            'Your theory misses a fundamental planar constant; the dragon spits an explosive amethyst crystal into the waterfall to illustrate the sheer weight of gravity.',
          stageReaction: 'power',
        },
        {
          id: 'dismiss-advice',
          label: 'Politely reject its counsel and declare the dispute a mortal affair',
          approach: 'Risky Refusal',
          successOutcome:
            'Offended that you wasted its time beside its own scrying waters, the dragon unleashes a thundering cone of Singularity Breath over the lake, halting your boots in place until you bow and withdraw.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  crystal: {
    signaturePower: {
      name: 'Positive Energy Radiance',
      category: 'Compendium Special Power',
      description:
        'The dragon channels dazzling positive-plane starlight across its crystalline scales, dispelling magical darkness, blinding hostile foes, and accelerating the healing of every living creature nearby.',
      effectType: 'positive-radiance',
      primaryColor: '#fef08a',
      secondaryColor: '#f5d0fe',
      saveDC: 20,
      saveAbility: 'CON',
      damageDice: '4d6',
      damageType: 'radiant',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Seek your future.',
          detail:
            'Perhaps the friendliest of all dragonkind, crystal dragons are talented fortune-tellers who study omens written in the stars and gladly predict your fate when approached with sincerity.',
        },
        {
          title: 'Offer favored gifts.',
          detail:
            'Along with sparkling diamonds, crystal dragons fill their hoards with star charts, astronomical books, and items related to divination.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t brag about violence.',
          detail:
            'As creatures of positive, nurturing energy, crystal dragons oppose all forms of destruction and are deeply unimpressed by boastful tales of bloodshed.',
        },
        {
          title: 'Don’t rely on sunglasses.',
          detail:
            'Even the darkest lenses cannot block the searing light or dazzling radiance of a crystal dragon’s radiant attacks.',
        },
      ],
    },
    encounter: {
      title: 'Omens Beneath the Ice Castle',
      setting: 'Glittering snow-and-quartz observatory under a crystal-clear starry sky',
      paragraphs: [
        'Though a blizzard raged three miles below, the sky above this sculpted ice castle is impossibly clear. Inside the starlit quartz arches, a shimmering crystal dragon peers through a floating prism—and your party’s wounded scout feels his bruised ribs knitting faster already.',
        '"Welcome, stargazers!" the dragon chimes warmly in your minds. "The constellations shifted sharply tonight. Have you brought charts from the southern observatories, or stories of the road?"',
      ],
      question:
        'How will you greet this radiant stargazer?',
      choices: [
        {
          id: 'gift-starchart',
          label: 'Offer an heirloom brass astrolabe and ask for a reading of your fate',
          approach: 'Persuasion Check (DC 14)',
          check: { skill: 'Persuasion', dc: 14, bonus: 6 },
          successOutcome:
            'Overjoyed by the astronomical gift, the crystal dragon bathes your party in Positive Energy Radiance—fully restoring your vitality and revealing a clear starlit omen for your quest ahead.',
          failureOutcome:
            'The astrolabe is slightly out of calibration, yet the friendly dragon cheerfully adjusts it and shares a gentle warning about an upcoming crossroads.',
          stageReaction: 'power',
        },
        {
          id: 'admire-aurora',
          label: 'Sit quietly under the quartz prisms and discuss the constellations',
          approach: 'Nature / Insight (DC 15)',
          check: { skill: 'Insight', dc: 15, bonus: 5 },
          successOutcome:
            'Pleased by your peaceful reverence for life and the cosmos, the dragon curls gracefully onto its quartz star-cradle and invites your party to shelter safely until dawn.',
          failureOutcome:
            'You misname a winter constellation, earning an amused prismatic shimmer as the dragon happily teaches you the true draconic star-lore.',
          stageReaction: 'rest',
        },
        {
          id: 'boast-battles',
          label: 'Boast loudly about the monsters you slew climbing the peak',
          approach: 'Misguided Bravado',
          successOutcome:
            'The dragon’s radiant aura turns cool and stern. Disappointed by your glorification of violence, it flashes a dazzling burst of scintillating starlight that forces you to shield your eyes and reconsider your path.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  emerald: {
    signaturePower: {
      name: 'Emerald Embers',
      category: 'Compendium Special Power',
      description:
        'The dragon conjures a dancing speck of vivid emerald flame that orbits a nearby creature it can see before erupting to engulf its target in green fire.',
      effectType: 'emerald-embers',
      primaryColor: '#10b981',
      secondaryColor: '#a7f3d0',
      saveDC: 21,
      saveAbility: 'DEX',
      damageDice: '6d6',
      damageType: 'fire',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Give them time.',
          detail:
            'Shy and observant, emerald dragons prefer to watch newcomers from afar before making a connection—so don’t be upset if you realize one has been spying on you.',
        },
        {
          title: 'Be kind to strangers.',
          detail:
            'Older emerald dragons shape-shift to infiltrate communities and study daily life. A quiet traveler or curious child on the road might just be a shy emerald dragon in disguise!',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t believe your eyes.',
          detail:
            'Emerald dragons are masters of illusion and psychic misdirection. Stay alert to magic, shifting landmarks, or tricks designed to fool your senses.',
        },
        {
          title: 'Don’t forget the reptiles.',
          detail:
            'Wildlife thrives in their warm volcanic tunnels—especially giant lizards. They may not match a dragon, but they do bite, and plenty lurk near an emerald dragon’s lair.',
        },
      ],
    },
    encounter: {
      title: 'The Ruins of Jithanni',
      setting: 'Mossy forest ruins above the village of Odstone · Late afternoon',
      paragraphs: [
        'Something had been tracking Relonya since she left her hiding spot above the goblin camp that morning. At the ruins of Jithanni, her shadow finally stepped into her path: a human boy far too young to keep pace with a skilled half-elf ranger, ordinary aside from his brilliant green eyes.',
        '"You need to come with me, half-elf," the boy said. When Relonya stepped past to warn Odstone of tonight’s goblin raid, a strange rippling sound filled the glade—and mighty wings beat overhead as a young dragon with dazzling green scales landed atop the nearest ruin.',
        '"Let’s try this again," the emerald dragon said. "Goblins are nothing compared to the danger I’ve seen, so come with me now."',
      ],
      question:
        'Should Relonya continue her mission to save the villagers of Odstone, follow the emerald dragon, or find a compromise that accomplishes both goals?',
      choices: [
        {
          id: 'forge-compromise',
          label: 'Propose sending a swift illusory messenger to Odstone while following the dragon',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Impressed by Relonya’s quick thinking and compassion, the emerald dragon weaves an illusion beacon visible from Odstone’s watchtower—alerting the militia while guiding Relonya straight to the greater occult threat.',
          failureOutcome:
            'The shy dragon hesitates to reveal its illusions to mortals, conjuring dancing Emerald Embers as a distraction while urging Relonya to hurry before both dangers strike.',
          stageReaction: 'power',
        },
        {
          id: 'follow-dragon',
          label: 'Trust the disguised observer and follow it into the volcanic tunnels',
          approach: 'Insight Check (DC 14)',
          check: { skill: 'Insight', dc: 14, bonus: 6 },
          successOutcome:
            'Sensing complete sincerity behind its brilliant green eyes, Relonya follows the dragon to its jade archive—discovering an encroaching planar rift that would have doomed Odstone far worse than goblins, and earning a loyal guardian.',
          failureOutcome:
            'Shifting gravel and a startled giant lizard slow the descent, yet the emerald dragon settles calmly on its jade slab and reveals the hidden map of the real threat.',
          stageReaction: 'rest',
        },
        {
          id: 'insist-odstone',
          label: 'Stand firm and sprint toward Odstone to defend the villagers first',
          approach: 'Resolute Duty',
          successOutcome:
            'Refusing to abandon the townsfolk, Relonya races down the ridge. A wave of Disorienting Breath shimmers across the ruin arch as a desperate warning—yet the dragon respects her courage and shadows her silently toward the village.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  sapphire: {
    signaturePower: {
      name: 'Shape Stone',
      category: 'Compendium Special Power',
      description:
        'Within its subterranean lair, the dragon touches natural stone and magically reshapes it into any tactical object, rampart, or passage—carving clean openings through rock walls up to five feet thick.',
      effectType: 'shape-stone',
      primaryColor: '#3b82f6',
      secondaryColor: '#93c5fd',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Watch for webs.',
          detail:
            'Giant spiders are naturally drawn to the subterranean caverns around a sapphire dragon’s lair, so watch overhead tunnels for unusual clusters of silk webbing.',
        },
        {
          title: 'Brag about battles.',
          detail:
            'Territorial military strategists, sapphire dragons study famous and obscure campaigns alike and make an engaged audience for sharp stories about fighting tactics.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t show off your rare weapons.',
          detail:
            'Sapphire dragons keep a meticulous inventory of every weapon and suit of armor they own. Flash a magical blade they lack, and they may decide it belongs in their hoard.',
        },
        {
          title: 'Don’t try to sneak through stone tunnels.',
          detail:
            'Sapphire dragons can magically observe through nearby natural stone and enjoy boosted telepathy underground—making ambush nearly impossible.',
        },
      ],
    },
    encounter: {
      title: 'The Labyrinth of the Armory',
      setting: 'Deep Underdark sapphire bastion strung with giant spider silk',
      paragraphs: [
        'Thick silk strands glisten above the subterranean choke point as solid granite suddenly flows like clay—sealing the tunnel behind you. Deep royal-blue plates gleam between crossed ceremonial war-spears as the sapphire dragon Valdris steps onto the bastion floor.',
        '"You survived the spider nests with admirable flanking discipline," Valdris notes telepathically, eyes flicking toward the ancient runed greatsword strapped to your fighter’s back. "Before I reopen that wall, tell me how you held the pass—and where you found that blade."',
      ],
      question:
        'How will you navigate Valdris’s tactical curiosity without forfeiting your party’s enchanted weaponry?',
      choices: [
        {
          id: 'discuss-tactics',
          label: 'Break down your shield-wall formation and ask Valdris to critique it',
          approach: 'History / Tactics (DC 15)',
          check: { skill: 'History', dc: 15, bonus: 6 },
          successOutcome:
            'Thoroughly engrossed in battlefield geometry, Valdris touches the granite wall—using Shape Stone to sculpt a grand archway straight to the surface while sharing a counter-tactic against Underdark raiders.',
          failureOutcome:
            'Valdris spots a flank weakness in your plan and reshapes two stone pillars to lecture you on choke-point defense before letting you pass.',
          stageReaction: 'power',
        },
        {
          id: 'conceal-weapon',
          label: 'Downplay the blade as an ordinary heirloom and share news of planar threats',
          approach: 'Deception Check (DC 17)',
          check: { skill: 'Deception', dc: 17, bonus: 5 },
          successOutcome:
            'Intrigued by intelligence on aberrant forces threatening the material realm, Valdris settles onto its tactical command bastion and marks safe subterranean routes on your map.',
          failureOutcome:
            'Valdris’s sharp eye recognizes the rare forging immediately, demanding a full sketch and history of the weapon for its military archive before lowering its guard.',
          stageReaction: 'rest',
        },
        {
          id: 'draw-steel',
          label: 'Draw the enchanted blade and refuse to be boxed in',
          approach: 'Defiant Stance',
          successOutcome:
            'A high-pitched, bone-rattling pulse of Debilitating Breath echoes through the cavern as Valdris tests your resolve—halting just short of lethal force once it sees you hold formation.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  topaz: {
    signaturePower: {
      name: 'Essential Reduction',
      category: 'Compendium Special Power',
      description:
        'While in its lair, the dragon channels entropic negative energy to unravel the physical existence of one creature or object within range—sometimes causing the target to instantly crumble into dry golden dust.',
      effectType: 'essential-reduction',
      primaryColor: '#f59e0b',
      secondaryColor: '#d6d3d1',
      saveDC: 21,
      saveAbility: 'CON',
      damageDice: '10d6 + 40',
      damageType: 'necrotic',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Bring swim trunks.',
          detail:
            'Topaz dragons live where sea meets cliff and use saltwater channels as a protective barrier around their completely dry inner caverns. Expect watery obstacles on the way in.',
        },
        {
          title: 'Listen patiently.',
          detail:
            'Notorious curmudgeons who love to grumble—especially about getting wet while hunting giant squid—topaz dragons become surprisingly loyal allies if you patiently hear them out.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t try to cheer them up.',
          detail:
            'Connected to the negative energy of entropy, topaz dragons fixate on decay and renewal. Forced optimism will never overcome their natural grumpiness.',
        },
        {
          title: 'Don’t use any water balloons.',
          detail:
            'Topaz dragons loathe being wet. Splash one on purpose and it may hit you with its water-destroying Desiccating Breath just to dry off!',
        },
      ],
    },
    encounter: {
      title: 'Low Tide at the Dry Cavern',
      setting: 'Eroded sea-cliff cave behind a saltwater moat · Overcast coast',
      paragraphs: [
        'After swimming through an icy tidal channel (and dodging a curious giant squid), you haul yourselves onto bone-dry limestone. Inside, amber topaz spires gleam beneath pale-blue translucent wings as the ancient topaz dragon Cindergloom shakes saltwater off one claw with an irritated huff.',
        '"Dreadful weather. Soggy tunnels. And now dripping mortals tracking seawater onto my dry flagstones," the dragon grumbles telepathically. "Everything rots eventually, yet here you are interrupting my peace. State your complaint and make it brief."',
      ],
      question:
        'How will you win over this famously grumpy coastal curmudgeon?',
      choices: [
        {
          id: 'listen-patiently',
          label: 'Wring out your cloaks outside and listen patiently to its grumbling',
          approach: 'Insight Check (DC 14)',
          check: { skill: 'Insight', dc: 14, bonus: 6 },
          successOutcome:
            'Appreciating both your dry courtesy and your willingness to endure a thorough rant about wet giant squid, Cindergloom settles onto its driftwood and amber nest—grudgingly offering a shortcut past the coastal reefs.',
          failureOutcome:
            'A stray puddle still irritates the dragon, who sighs loudly and warns you that resting near its entropic cave won’t feel refreshing anyway, though it lets you stay dry until high tide.',
          stageReaction: 'rest',
        },
        {
          id: 'discuss-entropy',
          label: 'Agree that old empires must crumble so new things can emerge',
          approach: 'Persuasion Check (DC 16)',
          check: { skill: 'Persuasion', dc: 16, bonus: 5 },
          successOutcome:
            'For once, someone understands! Cindergloom demonstrates Essential Reduction on a rusted shipwreck anchor, turning it to clean golden dust, and pledges its loyal aid against an undead plague defying natural decay.',
          failureOutcome:
            'The dragon scoffs at your amateur philosophy and unravels a nearby driftwood beam into dust to prove its point before letting you speak again.',
          stageReaction: 'power',
        },
        {
          id: 'cheerful-joke',
          label: 'Flash a bright smile and toss a playful splash of seawater to lighten the mood',
          approach: 'Terrible Idea',
          successOutcome:
            'Big mistake! Outraged at being splashed, Cindergloom unleashes a malignant yellow-gold cone of Desiccating Breath that instantly vaporizes every drop of water in the cavern—leaving you thoroughly dry and scrambling for the exit.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  // =========================================================================
  // LEGENDARY DRAGONS (2 — Exact Compendium Pages 68–71)
  // =========================================================================
  fyrnanth: {
    signaturePower: {
      name: 'Fate-Weaver’s Crystal Ball',
      category: 'Legendary Special Power',
      description:
        'Fyrnanth sculpts living glacial ice into a wondrous magical crystal ball that reveals crystal-clear glimpses of the future—and can project telepathic invitations across vast distances.',
      effectType: 'fate-crystal-orb',
      primaryColor: '#7dd3fc',
      secondaryColor: '#f5d0fe',
      saveDC: 22,
      saveAbility: 'WIS',
      damageDice: '6d8',
      damageType: 'psychic',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Wait for her telepathic invitation.',
          detail:
            'Kings and conquerors trek weeks through the Spine of the World in vain—Fyrnanth speaks only to those whose weave of destiny intrigues her, politely announcing her arrival telepathically before appearing.',
        },
        {
          title: 'Use gifted ice crystal balls before leaving her peaks.',
          detail:
            'Fyrnanth sometimes gifts smaller prophetic crystal balls forged from ice to honored guests, though they begin to melt as soon as they are carried beyond her snowy territory.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t assume the ice castle is empty.',
          detail:
            'Fyrnanth’s scales have grown perfectly clear with age, bending and refracting light to make her nearly invisible against the glacial white walls of her lair.',
        },
        {
          title: 'Don’t let her mournful sighs unnerve you.',
          detail:
            'Despite her genuine hospitality and politeness, many mortals struggle in her company—her wistful glances make it impossible to forget she has already foreseen the final moments of their lives.',
        },
      ],
    },
    encounter: {
      title: 'Audience on the Snowless Peak',
      setting: 'Glacial ice castle atop the Spine of the World · Clear starlit night',
      paragraphs: [
        'Three weeks after an unmistakable telepathic voice echoed across the continent inviting your party north, you stand beneath the only peak in the Spine of the World where snow never falls. Inside the silent ice castle, light bends across a dark rocky crag—and a luminous, nearly translucent crystal dragon steps out of thin air beside a massive glowing blue crystal ball.',
        '"Welcome, travelers," Fyrnanth greets you politely, though a wistful sigh escapes her crystalline throat as her gaze lingers gently upon each of you. "Your threads cross a rare nexus of fate. Ask your question—before the ice melts."',
      ],
      question:
        'How will you engage Fyrnanth the Fate-Finder during this rare audience?',
      choices: [
        {
          id: 'gaze-orb',
          label: 'Accept her hospitality respectfully and ask to glimpse the crisis ahead in her crystal ball',
          approach: 'Insight Check (DC 17)',
          check: { skill: 'Insight', dc: 17, bonus: 6 },
          successOutcome:
            'Fyrnanth nods graciously and conjures a radiant ice crystal ball between you. Swirls of aurora light reveal the exact hour an ancient seal will break, and she gifts you a pocket-sized ice orb to study before you descend the mountain.',
          failureOutcome:
            'The vision shows a fleeting shadow of your own final battle, leaving your party shaken—yet Fyrnanth gently steadies your minds and explains how the choice remains yours.',
          stageReaction: 'power',
        },
        {
          id: 'honor-destiny',
          label: 'Acknowledge her sorrow calmly and promise to face your fate with courage',
          approach: 'Persuasion Check (DC 16)',
          check: { skill: 'Persuasion', dc: 16, bonus: 6 },
          successOutcome:
            'Touched that mortals met her mournful foresight without panic, Fyrnanth settles serenely onto her scrying crag beside the fate-orb and shares secret mountain passes down to Faerûn.',
          failureOutcome:
            'Fyrnanth offers a sad, polite smile and retreats to her rocky crag, reminding you gently that destiny bends only for those who act before winter turns.',
          stageReaction: 'rest',
        },
        {
          id: 'demand-tribute',
          label: 'Demand that she alter the prophecy and command her to hand over the great orb',
          approach: 'Foolish Arrogance',
          successOutcome:
            'Fyrnanth’s warm courtesy vanishes in a flash of refracted light. Unleashing a blinding cascade of Scintillating Fate Breath across the ice hall, she bends light around her clear scales and vanishes completely from your sight.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  io: {
    signaturePower: {
      name: 'Ninefold Convergence',
      category: 'Divine Legendary Power',
      description:
        'One of the oldest gods in existence, Io channels mastery over all forms of magic and every elemental force upon which chromatic, metallic, and gem dragons can call.',
      effectType: 'ninefold-convergence',
      primaryColor: '#93c5fd',
      secondaryColor: '#f59e0b',
      saveDC: 27,
      saveAbility: 'CON',
      damageDice: '12d10',
      damageType: 'force',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Show absolute reverence for all dragonkind.',
          detail:
            'Io favors neither chromatic nor metallic dragons above one another; his greatest wish is for dragonkind to end their ancient feuds and unite.',
        },
        {
          title: 'Watch for his mortal agents.',
          detail:
            'Io rarely intervenes directly in mortal affairs. Instead, his will is carried out by dragonborn, kobolds, lizardfolk, and dragon clerics bearing the symbol of the multi-colored Ninefold Disk.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t expect him to notice you.',
          detail:
            'Vast beyond comprehension—a single scale larger than any dragon—Io maintains cosmic neutrality and cares nothing for non-dragons. Even if you glimpse him in the Outlands, he will likely not notice you exist.',
        },
        {
          title: 'Don’t threaten the draconic species.',
          detail:
            'Offending Io or endangering dragonkind as a whole invites swift retribution—first from his reptilian followers across the mortal realm, and ultimately from the Creator of Dragonkind himself.',
        },
      ],
    },
    encounter: {
      title: 'Before the Ninefold Disk',
      setting: 'The Outlands at the edge of reality · Timeless planar horizon',
      paragraphs: [
        'Stepping through a shimmering planar rift at the edge of reality, your party halts on floating obsidian flagstones. Before you looms a colossal pearlescent disk containing every hue of dragonkind—and soaring silently across its face is an aspect of Io, scales shifting effortlessly from midnight indigo to molten gold and amethyst starlight.',
        'At first the Ninefold Dragon gives no sign that he perceives your mortal presence at all. Then a single pale-blue eye turns toward the shattered dragon-slaying relic carried in your pack, and a chorus of a thousand draconic voices vibrates through your bones.',
      ],
      question:
        'How will you stand before the Creator of Dragonkind at the edge of reality?',
      choices: [
        {
          id: 'surrender-relic',
          label: 'Lay down the dragon-slaying weapon and swear to protect the balance of dragonkind',
          approach: 'Religion Check (DC 18)',
          check: { skill: 'Religion', dc: 18, bonus: 7 },
          successOutcome:
            'The Ninefold Disk hums in resonant approval. Io settles peacefully upon his levitating planar disk, turning the cursed relic to harmless stardust and opening a safe portal home—watched thereafter with quiet respect by his dragonborn agents.',
          failureOutcome:
            'Io barely registers your mortal oath, yet the mere act of casting away the weapon spares you from his agents’ wrath as the Outlands rift closes behind you.',
          stageReaction: 'rest',
        },
        {
          id: 'invoke-ninefold',
          label: 'Present the Disk symbol of all dragon colors and ask to mend a chromatic-metallic war',
          approach: 'Arcana Check (DC 20)',
          check: { skill: 'Arcana', dc: 20, bonus: 8 },
          successOutcome:
            'For a breathtaking instant, Io channels Ninefold Convergence—bathing the horizon in all nine elemental hues and imbuing your envoy standard with an aura of draconic truce.',
          failureOutcome:
            'The sheer weight of primordial magic overwhelms your senses as rainbow elemental rings pulse outward from Io, leaving you humbled at the edge of reality.',
          stageReaction: 'power',
        },
        {
          id: 'raise-weapon',
          label: 'Raise the dragon-slaying relic and challenge the god of dragons directly',
          approach: 'Hubris Beyond Measure',
          successOutcome:
            'With effortless cosmic majesty, Io exhales a sweeping torrent of Ninefold Elemental Breath that unmakes the weapon in an instant and hurls your party cleanly back through the planar gate.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  bahamut: {
    signaturePower: {
      name: 'Disintegration Breath',
      category: 'Legendary Platinum Breath',
      description:
        'A devastating blue beam of pure celestial light that fires out from Bahamut’s mouth and destroys everything it touches—one of three legendary breaths alongside his fire-extinguishing Ice Breath and protective Gaseous Breath.',
      effectType: 'disintegration-beam',
      primaryColor: '#38bdf8',
      secondaryColor: '#f0f9ff',
      saveDC: 27,
      saveAbility: 'DEX',
      damageDice: '18d10 + 40',
      damageType: 'force',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Treat the frail old man with kindness.',
          detail:
            'Bahamut often walks the mortal realm disguised as a humble old man accompanied by seven yellow canaries (actually seven Ancient Gold Dragons). Even if courtesy is not in your nature, showing kindness costs nothing and may earn his healing or rescue against overpowering foes.',
        },
        {
          title: 'Watch for Aspects of Bahamut.',
          detail:
            'Only the most legendary heroes ever glimpse the Platinum Dragon directly; you are far more likely to encounter a devoted follower serving as an Aspect of Bahamut—bearing only a portion of his power, yet still phenomenal.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t offend or abuse the old man on the road.',
          detail:
            'There are almost no stories told about travelers who mistreated the old man with the canaries—perhaps because the wrath of his seven Ancient Gold Dragons rarely leaves anyone to tell such a tale!',
        },
        {
          title: 'Don’t expect him to fight every mortal battle.',
          detail:
            'Bahamut prefers to level the playing field between heroes and monsters rather than overshadow mortal courage, appearing in his true platinum form mainly when Tiamat or catastrophic darkness threatens the world.',
        },
      ],
    },
    encounter: {
      title: 'The Old Man with the Canaries',
      setting: 'Misty highland road before a celestial mirage of Mount Celestia · Golden dusk',
      paragraphs: [
        'As storm clouds gather over the mountain pass, a frail old man in travel-worn robes approaches leaning on a wooden staff. Seven bright yellow canaries flutter calmly around his shoulders, unfazed by the howling wind—and for a fleeting heartbeat, the clouds behind him take the colossal winged silhouette of a sixty-foot Platinum Dragon.',
        '"Evening, travelers," the old man says warmly, offering a gentle smile while his golden birds chirp softly. "The fiendish raiders ahead outnumber you ten to one. Might you spare a crust of bread and share your campfire before the night grows dark?"',
      ],
      question:
        'How will you treat the frail old man and his seven golden canaries?',
      choices: [
        {
          id: 'share-camp',
          label: 'Welcome him warmly, share your best provisions, and offer him the shelter of your cloak',
          approach: 'Kindness & Humility',
          successOutcome:
            'The old man’s eyes twinkle with serene cerulean light. Without a word, your wounds mend, curses vanish, and your blades glow with platinum blessing. On the ridge behind him, Bahamut’s celestial silhouette settles calmly onto his Mithral & Gemstone Dais as seven golden canaries soar ahead to scatter the raiders.',
          stageReaction: 'rest',
        },
        {
          id: 'ask-blessing',
          label: 'Kneel respectfully, recognizing the King of Good Dragons, and pledge to stand against Tiamat’s agents',
          approach: 'Religion Check (DC 17)',
          check: { skill: 'Religion', dc: 17, bonus: 6 },
          successOutcome:
            'With a quiet nod, celestial aurora blooms across the sky. A dazzling azure lance of Disintegration Breath streaks across the distant mountain pass to shatter the cult’s dark altar, leveling the playing field for your heroic charge.',
          failureOutcome:
            'The old man chuckles softly—neither confirming nor denying your guess—yet his gentle blessing still lifts your spirits and strengthens your resolve for the coming battle.',
          stageReaction: 'power',
        },
        {
          id: 'shove-aside',
          label: 'Scowl at the stranger, shoo the annoying birds away, and tell him to find his own fire',
          approach: 'Grave Mistake',
          successOutcome:
            'The warmth vanishes from the pass in an instant. Seven yellow canaries erupt in blinding golden fire as a frigid gale of Bahamut’s Ice Breath extinguishes your campfire completely—leaving you trembling in awe and scrambling to apologize before seven Ancient Gold Dragons descend.',
          stageReaction: 'breath',
        },
      ],
    },
  },
};

export function getDragonCompendium(dragonId: string): DragonCompendiumEntry {
  return DRAGON_COMPENDIUM[dragonId] || DRAGON_COMPENDIUM.red;
}

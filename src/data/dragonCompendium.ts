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
  | 'slumbering-mirage';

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
      name: 'Foresight Aura',
      category: 'Signature Lair Power',
      description:
        'The dragon parts the veil of time in shimmering golden rings, granting prophetic clarity while banishing hostile threats into serene golden mist.',
      effectType: 'foresight-aura',
      primaryColor: '#fbbf24',
      secondaryColor: '#fef9c3',
      saveDC: 15,
      saveAbility: 'CHA',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Speak with utter honesty.',
          detail:
            'Gold dragons sense deceit effortlessly and value truth above flattery. State your quest plainly, even when your own past holds mistakes.',
        },
        {
          title: 'Bring pearls or worthy causes.',
          detail:
            'Gold dragons dine on pearls and gems, and they gladly lend counsel or protection to heroes opposing genuine tyranny or fiendish corruption.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t assume the hermit is mortal.',
          detail:
            'Gold dragons frequently walk among mortals in humble disguises to test their character. Treating strangers with contempt ruins your audience before it begins.',
        },
        {
          title: 'Don’t waste their counsel on petty feuds.',
          detail:
            'Reserved and contemplative, gold dragons guard the realm against existential evil and have little patience for greedy mercenaries.',
        },
      ],
    },
    encounter: {
      title: 'The Lotus Pool Audience',
      setting: 'Mist-veiled highland marble colonnade · Golden sunrise',
      paragraphs: [
        'Golden ripples spread across the still reflection pool as the elderly monk who guided you up the mountain dissolves into blinding light—revealing the whiskered majesty of Aurion, an ancient gold dragon.',
        '"You seek my blessing to break the siege of Highwatch," Aurion speaks softly, golden mist drifting over the braziers. "Yet the lord you serve hoards grain while his borders starve. Tell me truly: whom do you really fight for?"',
      ],
      question:
        'How will you answer Aurion’s test of character?',
      choices: [
        {
          id: 'swear-people',
          label: 'Pledge to protect the townsfolk—and hold the lord accountable after',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Aurion’s golden rings flare with prophetic approval. Bestowing a blessing of foresight upon your banner, the dragon settles serenely onto its lotus dais and promises to shatter the fiendish siege engines at dawn.',
          failureOutcome:
            'Aurion senses unresolved doubt in your oath. The dragon grants you a ward of safe travel, but urges you to examine your heart before calling upon draconic fire.',
          stageReaction: 'power',
        },
        {
          id: 'present-pearls',
          label: 'Offer a string of sea pearls and ask for strategic prophecy',
          approach: 'Insight Check (DC 16)',
          check: { skill: 'Insight', dc: 16, bonus: 5 },
          successOutcome:
            'Accepting the gesture of respect, Aurion gazes into the reflection pool and reveals a secret mountain postern that lets your party evacuate every citizen without bloodshed.',
          failureOutcome:
            'Aurion gently refuses the gift, reminding you that wisdom is earned through righteous intent rather than payment.',
          stageReaction: 'rest',
        },
        {
          id: 'request-fire',
          label: 'Ask Aurion to rain fire directly on the invading camp',
          approach: 'Bold Petition',
          successOutcome:
            'Aurion inhales a warning flare of golden radiance to show the terrible cost of unleashed wrath—then agrees to weaken the enemy vanguard non-lethally so mortal courage can decide the peace.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  silver: {
    signaturePower: {
      name: 'Blistering Gale',
      category: 'Signature Lair Power',
      description:
        'The dragon weaves alpine cloud-mist into a roaring tempest ring that sweeps foes off their feet and solidifies cloud banks underfoot.',
      effectType: 'blistering-gale',
      primaryColor: '#e0f2fe',
      secondaryColor: '#93c5fd',
      saveDC: 15,
      saveAbility: 'STR',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Share stories of mortal history.',
          detail:
            'Silver dragons adore mortal culture, lineage, and heroism. Sharing well-told chronicles or family histories quickly turns a wary guardian into a lifelong friend.',
        },
        {
          title: 'Step boldly onto their cloud-stone.',
          detail:
            'Near a silver dragon’s alpine citadel, mist becomes solid enough to walk upon. Trust the footing they sculpt for invited guests.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t bully the powerless in town.',
          detail:
            'Silver dragons spend decades living in mortal cities in disguise. Cruelty toward an innocent villager may be witnessed directly by a silver dragon standing three paces away.',
        },
        {
          title: 'Don’t mistake kindness for weakness.',
          detail:
            'Though gentle and sociable, silver dragons are formidable champions who will paralyze aggressors in a heartbeat to defend their allies.',
        },
      ],
    },
    encounter: {
      title: 'The Cloud-Walkers’ Vigil',
      setting: 'Alabaster citadel spire above a sea of clouds · Crisp twilight',
      paragraphs: [
        'Banners snap in the alpine wind as the silver dragon Argentia lands lightly on the cloud-stone terrace, frost gleaming along her sculpted metallic crest.',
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
      name: 'Repulsion Wave',
      category: 'Signature Lair Power',
      description:
        'The dragon unleashes an expanding dome of kinetic ocean-storm force that drives hostile vessels and attackers back without lethal harm.',
      effectType: 'repulsion-wave',
      primaryColor: '#38bdf8',
      secondaryColor: '#f59e0b',
      saveDC: 23,
      saveAbility: 'STR',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Recruit them for just maritime causes.',
          detail:
            'Bronze dragons are fascinated by honorable warfare and despise pirates and tyrants. Offer fair terms and a noble cause, and they may join your fleet.',
        },
        {
          title: 'Watch for unusually curious sea creatures.',
          detail:
            'Bronze dragons often patrol shipping lanes polymorphed into dolphins, gulls, or seals to watch passing crews before revealing themselves.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t loot shipwrecks in their cove.',
          detail:
            'They salvage sunken relics to preserve maritime history. Plundering a wreck near basalt sea-stacks draws swift coastal justice.',
        },
        {
          title: 'Don’t propose dishonorable tactics.',
          detail:
            'Lawful to the core, bronze dragons abandon allies who ambush civilians or break the rules of honorable combat.',
        },
      ],
    },
    encounter: {
      title: 'The Corsair’s Reckoning',
      setting: 'Basalt sea-stack grotto amidst rolling surf · Stormy dawn',
      paragraphs: [
        'Lightning flickers off ribbed bronze scales as Captain Thalassor—an ancient bronze dragon—surfaces beside the salvaged prow of an antique galleon. Three pirate sloops have cornered a merchant convoy outside the cove.',
        '"I have watched those corsairs raid helpless fishing villages all season," the dragon rumbles. "Speak quickly, sailors: do you mean to capture them under maritime law, or merely sink them for plunder?"',
      ],
      question:
        'How will you win Thalassor’s alliance for the battle at the harbor mouth?',
      choices: [
        {
          id: 'honorable-capture',
          label: 'Propose disabling their rudders with repulsion waves to take prisoners',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Thalassor roars with maritime approval! Unleashing a booming repulsion wave across the surf, the dragon drives the corsairs onto a safe sandbar where your crew arrests them cleanly.',
          failureOutcome:
            'The corsairs turn broadside early, forcing Thalassor to shield your hull with a sweeping shockwave before driving the raiders back out to sea.',
          stageReaction: 'power',
        },
        {
          id: 'salvage-share',
          label: 'Offer the bronze dragon first pick of any historical navigation charts',
          approach: 'History Check (DC 16)',
          check: { skill: 'History', dc: 16, bonus: 5 },
          successOutcome:
            'Delighted by the prospect of lost star-charts, Thalassor settles proudly atop the salvaged galleon prow afterward to trade tales of ancient fleets.',
          failureOutcome:
            'Thalassor waves off the charts until the innocent merchants are safe, demanding action before rewards.',
          stageReaction: 'rest',
        },
        {
          id: 'lightning-warning',
          label: 'Signal Thalassor to fire a warning bolt across the flagship’s bow',
          approach: 'Show of Force',
          successOutcome:
            'A blinding 120-foot lance of sea-lightning splits the air inches ahead of the corsair figurehead—and all three pirate captains immediately strike their colors.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  copper: {
    signaturePower: {
      name: 'Shattering Ridicule',
      category: 'Signature Lair Power',
      description:
        'The dragon releases a swirling cloud of golden-teal slowing mist and resonant canyon acoustics that leave stiff-necked foes stumbling in slow motion.',
      effectType: 'slowing-gas',
      primaryColor: '#fb923c',
      secondaryColor: '#2dd4bf',
      saveDC: 21,
      saveAbility: 'CON',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Bring your best riddles and jokes.',
          detail:
            'Copper dragons live for clever wordplay, ballads, and pranks. A genuinely funny riddle earns hospitality, directions, and unexpected gifts.',
        },
        {
          title: 'Be a good sport about harmless pranks.',
          detail:
            'If your boots are suddenly tied together or your canyon path echoes back your own footsteps, laugh along—taking it gracefully wins their heart.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t lose your temper or lecture them.',
          detail:
            'Nothing bores or annoys a copper dragon faster than pompous speeches. Humorless travelers soon find themselves stuck in slowing gas on a steep ledge.',
        },
        {
          title: 'Don’t repeat an old joke.',
          detail:
            'Having lived for centuries, copper dragons have heard every tavern pun twice. Bring fresh wit or an original song.',
        },
      ],
    },
    encounter: {
      title: 'The Canyon Riddle-Off',
      setting: 'Red-rock amphitheater lined with glowing turquoise geodes · Sunset',
      paragraphs: [
        'A burst of infectious laughter bounces between balancing stone hoodoos as Pyrrha, an ancient copper dragon, slides playfully down a sandstone ridge to block the canyon exit.',
        '"Toll time, travelers! No gold accepted—only wit. Best me in a riddle, make me genuinely laugh, or endure my slowing mist until you think of something cleverer!"',
      ],
      question:
        'How will you win passage through Pyrrha’s red-rock amphitheater?',
      choices: [
        {
          id: 'original-riddle',
          label: 'Challenge Pyrrha with a fresh riddle about shifting desert shadows',
          approach: 'Performance Check (DC 16)',
          check: { skill: 'Performance', dc: 16, bonus: 6 },
          successOutcome:
            'Pyrrha tilts her ridged cheeks, pauses a beat—and erupts in delighted applause! Hopping onto her balanced canyon perch, she tosses you a glowing turquoise geode as a prize.',
          failureOutcome:
            'Pyrrha solves it before you finish the second line and playfully puffs a golden-teal slowing cloud over your boots until you tell a better jest.',
          stageReaction: 'rest',
        },
        {
          id: 'prank-reversal',
          label: 'Use illusion magic to turn her own echo into a comical bardic duet',
          approach: 'Deception / Performance (DC 15)',
          check: { skill: 'Performance', dc: 15, bonus: 6 },
          successOutcome:
            'Tears of mirth sparkle in Pyrrha’s eyes as the canyon rings with music. She unveils a hidden shortcut through the mesa wall that saves three days of marching.',
          failureOutcome:
            'Your timing slips slightly, prompting Pyrrha to swirl a playful slowing mist around your party while offering lively theatrical critique.',
          stageReaction: 'power',
        },
        {
          id: 'dramatic-dare',
          label: 'Dare her to show off her flashiest canyon fireworks display',
          approach: 'Playful Bravado',
          successOutcome:
            'Never one to refuse an audience, Pyrrha rears back and paints the canyon sky with a crackling stream of emerald-gold breath—safe above your heads—before waving you onward.',
          stageReaction: 'breath',
        },
      ],
    },
  },

  brass: {
    signaturePower: {
      name: 'Slumbering Mirage',
      category: 'Signature Lair Power',
      description:
        'The dragon exhales shimmering desert heat-haze and golden soporific petals that lull hostile travelers into a peaceful, harmless sleep.',
      effectType: 'slumbering-mirage',
      primaryColor: '#facc15',
      secondaryColor: '#fb923c',
      saveDC: 21,
      saveAbility: 'CON',
    },
    fieldGuide: {
      doThis: [
        {
          title: 'Settle in for a long conversation.',
          detail:
            'Brass dragons adore gossip, news from distant kingdoms, and spirited debate. Sitting by their oasis fire to chat for an hour makes an enthusiastic ally.',
        },
        {
          title: 'Offer exotic tea, spices, or travel journals.',
          detail:
            'Anything that sparks a good story—rare travelogues, foreign recipes, or curiosities—excites a brass dragon far more than plain bullion.',
        },
      ],
      dontDoThis: [
        {
          title: 'Don’t try to walk away mid-story.',
          detail:
            'Rude departures deeply offend brass dragons, who may bury reluctant listeners up to their necks in warm sand or use sleep gas just to finish their tale.',
        },
        {
          title: 'Don’t dismiss their desert wisdom.',
          detail:
            'Beneath their chatter, brass dragons know every hidden well, shifting dune, and buried ruin for a hundred miles.',
        },
      ],
    },
    encounter: {
      title: 'Tea Under the Sundial Arch',
      setting: 'Palm-fringed desert oasis and inlaid brass astrolabe · Late afternoon',
      paragraphs: [
        'Warm sunshine glints off Solarius’s broad brass head-plate as the dragon happily unrolls a woven desert carpet beside the oasis pool. Your party is racing the sunset to reach the oasis town of Khemra—yet Solarius has spotted your foreign cloaks.',
        '"Travelers from the northern coast! Wonderful! Sit, sit—tell me everything about the new harbor festival before you go a step further!"',
      ],
      question:
        'How will you satisfy Solarius’s boundless curiosity without missing your deadline in Khemra?',
      choices: [
        {
          id: 'riveting-summary',
          label: 'Weave a thrilling ten-minute tale and promise to return with letters',
          approach: 'Persuasion Check (DC 15)',
          check: { skill: 'Persuasion', dc: 15, bonus: 6 },
          successOutcome:
            'Enthralled by your storytelling, Solarius settles happily onto his sunlit carpet dais and reveals a moonlit dune trail that cuts your journey to Khemra in half.',
          failureOutcome:
            'Solarius demands three more chapters! Golden slumber-mist drifts lazily across the oasis as the dragon insists you rest through the cool evening first.',
          stageReaction: 'rest',
        },
        {
          id: 'trade-journal',
          label: 'Gift your richly illustrated navigator’s logbook in exchange for directions',
          approach: 'Insight Check (DC 14)',
          check: { skill: 'Insight', dc: 14, bonus: 5 },
          successOutcome:
            'Solarius gasps with delight at the maps and sketches, conjuring a helpful mirage beacon over the dunes that guides you straight to Khemra’s gates.',
          failureOutcome:
            'Solarius loves the journal so much he starts reading passages aloud, gently shimmering the air with golden heat-haze until you annotate the margins.',
          stageReaction: 'power',
        },
        {
          id: 'sprint-away',
          label: 'Make a polite excuse and hurry straight back onto the dunes',
          approach: 'Hasty Departure',
          successOutcome:
            'Offended by the abrupt brush-off, Solarius lets out a dramatic warning burst of warm desert flame across the sky above you—before sheepishly calling out the safest waterhole anyway.',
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
};

export function getDragonCompendium(dragonId: string): DragonCompendiumEntry {
  return DRAGON_COMPENDIUM[dragonId] || DRAGON_COMPENDIUM.red;
}

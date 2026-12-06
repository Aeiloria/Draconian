import { getDragonCompendium } from './dragonCompendium';

export type DragonMood =
  | 'Neutral'
  | 'Pleased'
  | 'Intrigued'
  | 'Serene'
  | 'Honored'
  | 'Wary'
  | 'Provoked'
  | 'Enraged'
  | 'Dismissive';

export type ReactionPoseId =
  | 'gracious-bow'
  | 'attentive-tilt'
  | 'serene-settle'
  | 'proud-flourish'
  | 'roar-breath'
  | 'arcane-backlash'
  | 'snarl-snap'
  | 'aloof-withdrawal';

export type ReactionVfxId =
  | 'approval-shimmer'
  | 'warning-pulse'
  | 'breath'
  | 'signature-power'
  | 'none';

export type ReactionPerchAction = 'none' | 'rest' | 'wake';

export interface FieldInteractionMeta {
  id: string;
  dockLabel: string;
  pose: ReactionPoseId;
  vfx: ReactionVfxId;
  perchAction: ReactionPerchAction;
  mood: Exclude<DragonMood, 'Neutral'>;
  reactionCaption: string;
}

export interface DragonFieldInteraction extends FieldInteractionMeta {
  kind: 'do' | 'dont';
  index: number;
  shortcut: '1' | '2' | '3' | '4';
  title: string;
  detail: string;
}

interface DragonInteractionSet {
  doThis: [FieldInteractionMeta, FieldInteractionMeta];
  dontDoThis: [FieldInteractionMeta, FieldInteractionMeta];
}

export const POSITIVE_MOODS: ReadonlySet<DragonMood> = new Set([
  'Pleased',
  'Intrigued',
  'Serene',
  'Honored',
]);

export const DRAGON_FIELD_INTERACTIONS: Record<string, DragonInteractionSet> = {
  // =========================================================================
  // CHROMATIC DRAGONS (5)
  // =========================================================================
  red: {
    doThis: [
      {
        id: 'red-do-1',
        dockLabel: 'Appeal to vanity',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Pleased',
        reactionCaption:
          'The red dragon swells its chest and spreads crimson wings in regal vanity, basking in your praise while sparing you a moment to speak.',
      },
      {
        id: 'red-do-2',
        dockLabel: 'Bring cold wards',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Noticing the frost-forged wards gleaming against the caldera heat, the wyrm tilts its horned head in calculating respect for a prepared visitor.',
      },
    ],
    dontDoThis: [
      {
        id: 'red-dont-1',
        dockLabel: 'Touch a hoard coin',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'One shifting coin is all it takes! The red dragon surges upright in fury and unleashes a blistering cone of Fire Breath across the volcanic dais.',
      },
      {
        id: 'red-dont-2',
        dockLabel: 'Show hesitation',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Sensing trembling weakness, the tyrant sneers and channels volcanic pressure beneath the stone, erupting a searing Magma Geyser to assert total dominance.',
      },
    ],
  },

  blue: {
    doThis: [
      {
        id: 'blue-do-1',
        dockLabel: 'Watch the dunes',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Spotting the ozone hush before the ambush springs, you scatter smoothly—earning a sharp, grudging nod from the blue dragon’s horned crest.',
      },
      {
        id: 'blue-do-2',
        dockLabel: 'Offer gems & titles',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'Addressed as sovereign and presented with crisp sapphires, the lawful wyrm sweeps its wings grandly and glides to its fulgurite roost to grant audience.',
      },
    ],
    dontDoThis: [
      {
        id: 'blue-dont-1',
        dockLabel: 'March in a straight line',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Seeing a tight column lined up like targets, the blue dragon snaps its jaws wide and cracks a blinding 120-foot lance of Lightning Breath down the ridge.',
      },
      {
        id: 'blue-dont-2',
        dockLabel: 'Break a sworn compact',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Oathbreakers earn no mercy in the desert. Static arcs violently between the glass spires as the blue dragon calls down an Arcing Storm Bolt.',
      },
    ],
  },

  green: {
    doThis: [
      {
        id: 'green-do-1',
        dockLabel: 'Question forest guides',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'You spot the charmed jay perched above the trail. Amused by a mortal sharp enough to see through her woodland spies, the green dragon leans in with feline curiosity.',
      },
      {
        id: 'green-do-2',
        dockLabel: 'Trade court secrets',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'Gold bores her, but true political leverage delights her completely. Purring softly, the green dragon glides back onto her gnarled canopy perch to savor the intrigue.',
      },
    ],
    dontDoThis: [
      {
        id: 'green-dont-1',
        dockLabel: 'Trust a painless deal',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Accepting her suspiciously generous truce springs the snare—emerald briars and Entangling Thorns erupt from the moss to claim a new pawn.',
      },
      {
        id: 'green-dont-2',
        dockLabel: 'Linger in stagnant mist',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Remaining downwind inside the sweet-acrid fog invites disaster as the green dragon exhales a rolling green tide of Poison Breath across the glade.',
      },
    ],
  },

  black: {
    doThis: [
      {
        id: 'black-do-1',
        dockLabel: 'Stay on high stone',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Holding the dry temple causeway denies its favorite submerged strike. The black dragon narrows its acid-green eyes, forced to size you up above the bog.',
      },
      {
        id: 'black-do-2',
        dockLabel: 'Offer fallen relics',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'A tarnished crown from a dead empire captures its cruel fascination. Satisfied, the black dragon slinks onto its sunken altar slab to gloat over the ruin.',
      },
    ],
    dontDoThis: [
      {
        id: 'black-dont-1',
        dockLabel: 'Beg for mercy',
        pose: 'snarl-snap',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Pleading for clemency only whets its cruelty. The black dragon coils low with a rasping snarl, lashing its barbed tail as acidic shadows surge around the stones.',
      },
      {
        id: 'black-dont-2',
        dockLabel: 'Wade into the bog',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Stepping off dry stone triggers an instant ambush—the black dragon rears up and sends a boiling Corrosive Tide crashing across the drowned steps.',
      },
    ],
  },

  white: {
    doThis: [
      {
        id: 'white-do-1',
        dockLabel: 'Read frost trophies',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Recognizing its frozen trophy gallery and respecting the boundary earns a low, watchful rumble from the pale hunter rather than an immediate charge.',
      },
      {
        id: 'white-do-2',
        dockLabel: 'Offer prey & diamonds',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'Skipping clever speeches for fresh game and clear-cut diamonds hits the mark. The white dragon claims the prize and settles heavily onto its glacial ice shelf.',
      },
    ],
    dontDoThis: [
      {
        id: 'white-dont-1',
        dockLabel: 'Try to out-climb on ice',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Fleeing up the sheer glacier only amuses a natural ice-climber. The white dragon slams a jagged Glacial Ice Wall across the ridge to trap its quarry.',
      },
      {
        id: 'white-dont-2',
        dockLabel: 'Mock its memory',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'A white dragon never forgets an insult! Rearing with a feral screech, it blasts a blinding blizzard of Cold Breath straight across the frost shelf.',
      },
    ],
  },

  // =========================================================================
  // METALLIC DRAGONS (5)
  // =========================================================================
  gold: {
    doThis: [
      {
        id: 'gold-do-1',
        dockLabel: 'Follow golden mists',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Approaching peacefully through the shimmering mists of its protected sanctuary earns a solemn, dignified incline of the ancient gold dragon’s whiskered head.',
      },
      {
        id: 'gold-do-2',
        dockLabel: 'Gift gems & pearls',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'Honored by your offering of gleaming pearls and rare gems, the gold dragon radiates tranquil warmth and settles gracefully onto its gilded sanctuary dais.',
      },
    ],
    dontDoThis: [
      {
        id: 'gold-dont-1',
        dockLabel: 'Try to ambush it',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Wary',
        reactionCaption:
          'Having already glimpsed your stealthy approach in the future, the gold dragon turns effortlessly and exhales golden rings of Weakening Breath to disarm the ambush.',
      },
      {
        id: 'gold-dont-2',
        dockLabel: 'Demand an alliance',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'none',
        mood: 'Dismissive',
        reactionCaption:
          'The somber guardian lifts its golden crest and turns away, folding its gleaming wings—reminding you quietly that it wages its virtuous battles alone.',
      },
    ],
  },

  silver: {
    doThis: [
      {
        id: 'silver-do-1',
        dockLabel: 'Gift ancient relics',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Pleased',
        reactionCaption:
          'Delighted by an artifact from a forgotten mortal civilization, the silver dragon sweeps its frost-bright wings open in genuine fascination and warmth.',
      },
      {
        id: 'silver-do-2',
        dockLabel: 'Plea for the innocent',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Honored',
        reactionCaption:
          'Your heartfelt appeal for justice moves the noble wyrm deeply. Lowering its crimson-tipped crest in solemn pledge, the silver dragon aligns itself with your cause.',
      },
    ],
    dontDoThis: [
      {
        id: 'silver-dont-1',
        dockLabel: 'Expect it to linger',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'rest',
        mood: 'Dismissive',
        reactionCaption:
          'Centuries pass like seasons to silver dragons. With a wistful glance toward the clouds, it withdraws to its high alabaster perch, already lost in timeless concerns.',
      },
      {
        id: 'silver-dont-2',
        dockLabel: 'Try to command it',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Kindness is not subservience! Offended by your imperious orders, the silver dragon sweeps forward in a commanding gale of Paralyzing Breath to halt your hubris.',
      },
    ],
  },

  bronze: {
    doThis: [
      {
        id: 'bronze-do-1',
        dockLabel: 'Stay calm at sea',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Keeping steady nerves under the bronze dragon’s coastal inspection wins immediate respect—its verdigris crest dips calmly as sea-mist shimmers around the reef.',
      },
      {
        id: 'bronze-do-2',
        dockLabel: 'Gift military history',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'Fascinated by your ceremonial war-pennant and tactical chronicle, the bronze dragon flares its wings proudly before settling atop its salvaged galleon prow to talk strategy.',
      },
    ],
    dontDoThis: [
      {
        id: 'bronze-dont-1',
        dockLabel: 'Gather a war fleet',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Massing warships along its coast draws an eager tactical test! The bronze dragon surges forth with a booming Repulsion Breath to shove the fleet back from shore.',
      },
      {
        id: 'bronze-dont-2',
        dockLabel: 'Shortchange payment',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Trying to cheat a lawful bronze dragon on a sworn barter sparks immediate thunder—it rears back and sends scorching Lightning Breath crackling across the cove.',
      },
    ],
  },

  copper: {
    doThis: [
      {
        id: 'copper-do-1',
        dockLabel: 'Share music & art',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'A lively melody echoes off the red canyon walls! Delighted by the performance, the copper dragon flourishes its wings and hops contentedly onto its balanced canyon perch.',
      },
      {
        id: 'copper-do-2',
        dockLabel: 'Laugh at its prank',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Taking its canyon trick in cheerful stride earns a booming chuckle—the copper dragon tilts its ridged snout brightly, already plotting a friendly riddle in return.',
      },
    ],
    dontDoThis: [
      {
        id: 'copper-dont-1',
        dockLabel: 'Leave flesh exposed',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Without a heavy cloak or cover, you invite a harsh lesson—the copper dragon snaps forward and sprays a scorching stream of Acid Breath across the red rock.',
      },
      {
        id: 'copper-dont-2',
        dockLabel: 'Lose your patience',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Snapping at a copper dragon wastes its prized hospitality! Its grin turns sharp as a swirling ribbon of Slowing Breath engulfs you for a much nastier prank.',
      },
    ],
  },

  brass: {
    doThis: [
      {
        id: 'brass-do-1',
        dockLabel: 'Bring fresh news',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'The brass dragon’s crest perks upright the instant you mention distant kingdoms, leaning in eagerly to soak up every rumor, name, and discovery.',
      },
      {
        id: 'brass-do-2',
        dockLabel: 'Gift a storied item',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'Enthralled by a keepsake with a genuine tale behind it, the brass dragon gleams in the sunbeams and settles warmly onto its sunlit carpet dais for a long chat.',
      },
    ],
    dontDoThis: [
      {
        id: 'brass-dont-1',
        dockLabel: 'Try to trick it',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Talkative never means gullible! Spotting your sleight of hand immediately, the brass dragon flares upright and blasts a scorching line of Fire Breath across the sand.',
      },
      {
        id: 'brass-dont-2',
        dockLabel: 'Cut the chat short',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Walking out mid-story is unforgivable! The brass dragon exhales a shimmering cloud of Sleep Breath to ensure you stay put until its tale is finished.',
      },
    ],
  },

  // =========================================================================
  // GEM DRAGONS (5)
  // =========================================================================
  amethyst: {
    doThis: [
      {
        id: 'amethyst-do-1',
        dockLabel: 'Cast a fishing line',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Your heavy catch beside the crystal-lined lake draws a serene psionic hum; floating amethyst shards align symmetrically as the dragon observes you calmly.',
      },
      {
        id: 'amethyst-do-2',
        dockLabel: 'Ask for wise counsel',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'Approached with genuine humility for cosmic mediation, the amethyst dragon inclines its crystalline crown and glides gracefully to its levitating singularity slab.',
      },
    ],
    dontDoThis: [
      {
        id: 'amethyst-dont-1',
        dockLabel: 'Ignore its counsel',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Wasting an amethyst dragon’s wisdom is a grave slight—it flickers across space and launches a detonating Explosive Crystal that shakes the cavern with gravity.',
      },
      {
        id: 'amethyst-dont-2',
        dockLabel: 'Whisper by the lake',
        pose: 'snarl-snap',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Wary',
        reactionCaption:
          'Every word spoken near its scrying waters echoes straight into its mind. The dragon whips its head toward you with a sharp psionic pulse—nothing escaped its gaze.',
      },
    ],
  },

  crystal: {
    doThis: [
      {
        id: 'crystal-do-1',
        dockLabel: 'Ask for a star omen',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Delighted to read the constellations for a sincere traveler, the crystal dragon dips its prismatic head warmly as gentle positive starlight washes over the terrace.',
      },
      {
        id: 'crystal-do-2',
        dockLabel: 'Gift star charts',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Pleased',
        reactionCaption:
          'Sparkling diamonds and astronomical charts are its greatest joy! Shimmering brightly, the crystal dragon sweeps its translucent wings and curls onto its quartz star-cradle.',
      },
    ],
    dontDoThis: [
      {
        id: 'crystal-dont-1',
        dockLabel: 'Brag about bloodshed',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Dismissive',
        reactionCaption:
          'Boastful tales of violence chill the starlit air. Turning its prismatic gaze coldly upward, the nurturing dragon withdraws behind folded crystalline wings.',
      },
      {
        id: 'crystal-dont-2',
        dockLabel: 'Trust dark sunglasses',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'No tinted lenses on earth can shield you here! The crystal dragon flares brilliant white-gold and unleashes a dazzling burst of Scintillating Breath.',
      },
    ],
  },

  emerald: {
    doThis: [
      {
        id: 'emerald-do-1',
        dockLabel: 'Give it space & time',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Serene',
        reactionCaption:
          'Respecting its shy curiosity instead of rushing forward puts the emerald dragon at ease—it glides quietly to its jade slab while watching you with warm green eyes.',
      },
      {
        id: 'emerald-do-2',
        dockLabel: 'Be kind to strangers',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Pleased',
        reactionCaption:
          'Your quiet kindness to a disguised traveler on the road was not forgotten. Floating emerald facets drift harmoniously as the dragon bows in rare, heartfelt trust.',
      },
    ],
    dontDoThis: [
      {
        id: 'emerald-dont-1',
        dockLabel: 'Trust shifting sights',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Wary',
        reactionCaption:
          'Falling blindly for its psychic misdirection triggers a dazzling counter-trick—dancing Emerald Embers erupt in a ring of green illusion fire around you.',
      },
      {
        id: 'emerald-dont-2',
        dockLabel: 'Ignore tunnel reptiles',
        pose: 'snarl-snap',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Stumbling straight into the volcanic nest startles both giant lizards and their watchful guardian! The emerald dragon snaps forward with a sharp psychic warning wave.',
      },
    ],
  },

  sapphire: {
    doThis: [
      {
        id: 'sapphire-do-1',
        dockLabel: 'Watch for spider webs',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Spotting the silk clusters above the Underdark choke point earns a sharp tactical appraisal from the sapphire dragon’s horned helm.',
      },
      {
        id: 'sapphire-do-2',
        dockLabel: 'Share battle tactics',
        pose: 'proud-flourish',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'A sharp breakdown of shield-wall campaigns captures its full strategic attention! Flourishing its royal-blue wings, the sapphire dragon settles onto its command bastion.',
      },
    ],
    dontDoThis: [
      {
        id: 'sapphire-dont-1',
        dockLabel: 'Flash a rare weapon',
        pose: 'snarl-snap',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Provoked',
        reactionCaption:
          'Brandishing an enchanted blade missing from its meticulous armory triggers instant territorial hunger—the sapphire dragon lunges low with a bone-rattling snarl.',
      },
      {
        id: 'sapphire-dont-2',
        dockLabel: 'Sneak through stone',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Wary',
        reactionCaption:
          'It saw every footstep straight through solid granite! Rising tall, the sapphire dragon channels Shape Stone to seal the subterranean passage before you.',
      },
    ],
  },

  topaz: {
    doThis: [
      {
        id: 'topaz-do-1',
        dockLabel: 'Bring swim trunks',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Intrigued',
        reactionCaption:
          'Arriving prepared for the saltwater moat—and keeping water off its bone-dry cavern flagstones—earns a rare, approving grunt from the coastal curmudgeon.',
      },
      {
        id: 'topaz-do-2',
        dockLabel: 'Listen patiently',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Serene',
        reactionCaption:
          'Patiently hearing out a full grumble about soggy giant squid wins genuine loyalty. The topaz dragon exhales softly and curls onto its driftwood and amber nest.',
      },
    ],
    dontDoThis: [
      {
        id: 'topaz-dont-1',
        dockLabel: 'Try to cheer it up',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Dismissive',
        reactionCaption:
          'Forced cheerfulness clashes horribly with its entropic nature. Turning its amber snout high in irritation, the topaz dragon folds its translucent wings in stony disgust.',
      },
      {
        id: 'topaz-dont-2',
        dockLabel: 'Use water balloons',
        pose: 'roar-breath',
        vfx: 'breath',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Splashing a topaz dragon on purpose is madness! Outraged at getting wet, it unleashes a malignant gold-yellow cone of Desiccating Breath to vaporize every drop.',
      },
    ],
  },

  // =========================================================================
  // LEGENDARY DRAGONS (3)
  // =========================================================================
  fyrnanth: {
    doThis: [
      {
        id: 'fyrnanth-do-1',
        dockLabel: 'Await her invitation',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Honored',
        reactionCaption:
          'Answering her telepathic summons with quiet respect parts the glacial light; Fyrnanth inclines her clear crystalline head in warm, courteous welcome.',
      },
      {
        id: 'fyrnanth-do-2',
        dockLabel: 'Use ice orb on peak',
        pose: 'proud-flourish',
        vfx: 'signature-power',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Consulting her gifted ice crystal ball before leaving the snowy peaks pleases the Fate-Finder—aurora visions swirl vividly inside her Fate-Weaver’s Crystal Ball.',
      },
    ],
    dontDoThis: [
      {
        id: 'fyrnanth-dont-1',
        dockLabel: 'Assume castle is empty',
        pose: 'snarl-snap',
        vfx: 'warning-pulse',
        perchAction: 'wake',
        mood: 'Wary',
        reactionCaption:
          'Refracted light snaps sharply into focus right before you! Fyrnanth steps out of near-invisibility against the glacial walls, startling unwary trespassers.',
      },
      {
        id: 'fyrnanth-dont-2',
        dockLabel: 'Flinch at her sighs',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'rest',
        mood: 'Dismissive',
        reactionCaption:
          'Unable to endure her mournful foresight, you recoil—and Fyrnanth turns sadly away, retreating silently to her scrying crag beneath the snowless sky.',
      },
    ],
  },

  io: {
    doThis: [
      {
        id: 'io-do-1',
        dockLabel: 'Revere all dragonkind',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'Honoring chromatic, metallic, and gem dragons as one resonates across the Outlands. Io inclines his ninefold crown serenely and glides onto his planar disk.',
      },
      {
        id: 'io-do-2',
        dockLabel: 'Heed his mortal agents',
        pose: 'attentive-tilt',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Recognizing the Ninefold Disk borne by his dragonborn and kobold clerics brings the Creator’s cosmic gaze into brief, tranquil harmony.',
      },
    ],
    dontDoThis: [
      {
        id: 'io-dont-1',
        dockLabel: 'Expect cosmic attention',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'none',
        mood: 'Dismissive',
        reactionCaption:
          'Vast beyond mortal comprehension, the Ninefold Dragon barely registers your existence—drifting indifferently above the Outlands as prismatic wings fold inward.',
      },
      {
        id: 'io-dont-2',
        dockLabel: 'Threaten dragonkind',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Endangering the draconic species invokes primordial wrath! Io rears across the horizon and channels Ninefold Convergence in all nine elemental forces at once.',
      },
    ],
  },

  bahamut: {
    doThis: [
      {
        id: 'bahamut-do-1',
        dockLabel: 'Be kind to the old man',
        pose: 'serene-settle',
        vfx: 'approval-shimmer',
        perchAction: 'rest',
        mood: 'Honored',
        reactionCaption:
          'Warm kindness shown to the frail traveler and his seven golden canaries reveals platinum radiance—Bahamut settles peacefully upon his mithral dais in blessing.',
      },
      {
        id: 'bahamut-do-2',
        dockLabel: 'Watch for his Aspects',
        pose: 'gracious-bow',
        vfx: 'approval-shimmer',
        perchAction: 'none',
        mood: 'Serene',
        reactionCaption:
          'Recognizing the quiet nobility of his mortal Aspects earns a serene cerulean shimmer as the Platinum Dragon bows his crowned head in quiet approval.',
      },
    ],
    dontDoThis: [
      {
        id: 'bahamut-dont-1',
        dockLabel: 'Offend the old man',
        pose: 'arcane-backlash',
        vfx: 'signature-power',
        perchAction: 'wake',
        mood: 'Enraged',
        reactionCaption:
          'Abusing the humble traveler with the seven canaries invites celestial reckoning! Bahamut rises in blinding platinum majesty and fires a lance of Disintegration Breath.',
      },
      {
        id: 'bahamut-dont-2',
        dockLabel: 'Demand he fight for you',
        pose: 'aloof-withdrawal',
        vfx: 'warning-pulse',
        perchAction: 'none',
        mood: 'Dismissive',
        reactionCaption:
          'The King of Good Dragons draws his platinum wings inward with solemn restraint—reminding you that he levels the field so mortal heroes may prove their own courage.',
      },
    ],
  },
};

export function getDragonFieldInteractions(dragonId: string): DragonFieldInteraction[] {
  const compendium = getDragonCompendium(dragonId);
  const set = DRAGON_FIELD_INTERACTIONS[dragonId] || DRAGON_FIELD_INTERACTIONS.red;

  const doItems: DragonFieldInteraction[] = compendium.fieldGuide.doThis.slice(0, 2).map((tip, idx) => ({
    ...set.doThis[idx],
    kind: 'do',
    index: idx,
    shortcut: (idx === 0 ? '1' : '2') as '1' | '2',
    title: tip.title,
    detail: tip.detail,
  }));

  const dontItems: DragonFieldInteraction[] = compendium.fieldGuide.dontDoThis
    .slice(0, 2)
    .map((tip, idx) => ({
      ...set.dontDoThis[idx],
      kind: 'dont',
      index: idx,
      shortcut: (idx === 0 ? '3' : '4') as '3' | '4',
      title: tip.title,
      detail: tip.detail,
    }));

  return [...doItems, ...dontItems];
}

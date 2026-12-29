export type VersionEraId = 'pre-alpha' | 'alpha' | 'v1' | 'v2' | 'v3';
export type VersionMenuTier = 'burger-only' | 'classic-3' | 'early-5' | 'full';

export type PlayableGameVersionId =
  | '0.01'
  | '0.02'
  | '0.03'
  | '0.04'
  | '0.05'
  | '0.06'
  | '0.07'
  | '0.08'
  | '0.09'
  | '0.1'
  | '0.2'
  | '0.3'
  | '0.3.1'
  | '0.4'
  | '0.5'
  | '0.6'
  | '0.7'
  | '0.8'
  | '0.9'
  | '1.0'
  | '1.1'
  | '1.2'
  | '1.3'
  | '1.4'
  | '1.5'
  | '1.6'
  | '1.7'
  | '1.8'
  | '1.9'
  | '2.0'
  | '2.1'
  | '2.2'
  | '2.3'
  | '2.4'
  | '2.5'
  | '2.6'
  | '2.7'
  | '2.8'
  | '2.9'
  | '3.0'
  | '3.1'
  | '3.2'
  | '3.3'
  | '3.4'
  | '3.5'
  | '3.6'
  | '3.7'
  | '3.8';

export const LATEST_GAME_VERSION: PlayableGameVersionId = '3.8';
export const TIME_TRAVEL_DURATION_MS = 10 * 60 * 1000;
const VERSION_TRAVEL_STORAGE_KEY = 'arbish_version_travel_v1';

export interface VersionEraTab {
  id: VersionEraId | 'all';
  labelEn: string;
  labelAr: string;
}

export const VERSION_ERA_TABS: readonly VersionEraTab[] = [
  { id: 'all', labelEn: 'All (0.01–3.8)', labelAr: 'الكل (0.01–3.8)' },
  { id: 'pre-alpha', labelEn: '0.01–0.09', labelAr: '0.01–0.09' },
  { id: 'alpha', labelEn: '0.1–0.9', labelAr: '0.1–0.9' },
  { id: 'v1', labelEn: '1.0–1.9', labelAr: '1.0–1.9' },
  { id: 'v2', labelEn: '2.0–2.9', labelAr: '2.0–2.9' },
  { id: 'v3', labelEn: '3.0–3.8', labelAr: '3.0–3.8' },
];

export interface PlayableVersionMeta {
  id: PlayableGameVersionId;
  numericOrder: number;
  era: VersionEraId;
  eraBadgeTitle: string;
  eraSubtitle: string;
  label: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  menuTier: VersionMenuTier;
  allowOnlineDelivery: boolean;
  allowStaffHire: boolean;
  allowSprint: boolean;
  allowWeather: boolean;
  allowDailyChallenges: boolean;
  allowMultiplayer: boolean;
  allowBossEvents: boolean;
  allowCustomerVoices: boolean;
  retroFilterClass: string;
  accent: 'red' | 'amber' | 'sky' | 'emerald';
}

interface VersionSeed {
  id: PlayableGameVersionId;
  era: VersionEraId;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
}

const PRE_ALPHA_SEEDS: VersionSeed[] = [
  {
    id: '0.01',
    era: 'pre-alpha',
    tag: 'First Spark',
    title: 'Prototype Blockout — Burger Grill Test',
    description:
      'The very first kitchen build: single-patty Arbish Classic burgers only, walk-in guests, static noon sun, no delivery apps, no sprint, no staff.',
    highlights: [
      'Arbish Classic burger-only menu',
      'Heavy vintage prototype screen tint',
      'Walk-in counter orders only — barebones test loop',
    ],
  },
  {
    id: '0.02',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'Counter Queue & Deep Fryer Test',
    description:
      'Added basic deep fryer baskets for Loaded Fries alongside classic burgers and a single walk-in queue line.',
    highlights: [
      'Classic Burgers + Loaded Fries unlocked',
      'Basic walk-in queue ordering',
      'Retro sepia-grayscale dev camera look',
    ],
  },
  {
    id: '0.03',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'Pepsi Fountain & Cup Pouring',
    description:
      'Introduced the classic 3-item prototype trio: Arbish Classic, Loaded Fries, and cold Pepsi fountain cups.',
    highlights: [
      'Classic 3-item prototype menu (Burger, Fries, Pepsi)',
      'Cup dispenser prototype at drinks counter',
      'No delivery tablets, no workers, no sprint',
    ],
  },
  {
    id: '0.04',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'Prep Board Assembly Stacker',
    description:
      'Wired bun-bottom, seared patty, cheese, lettuce, tomato, and bun-crown layering on the wooden prep board.',
    highlights: [
      'Hands-on layer-by-layer burger assembly',
      'Classic 3-item prototype menu',
      'Locked sunny sky & quiet guests',
    ],
  },
  {
    id: '0.05',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'First Cash Register & SAR Tips',
    description:
      'Added Saudi Riyal cash payouts, streak multiplier tests, and early receipt sound chimes.',
    highlights: [
      'SAR counter payments & early streak counter',
      'Classic 3-item walk-in menu',
      'Monochrome-warm dev look',
    ],
  },
  {
    id: '0.06',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'Seating Tables & Dining Patrols',
    description:
      'Customers now walk from the register to numbered dining tables instead of vanishing at the counter.',
    highlights: [
      'Seated dining table paths added',
      'Classic 3-item walk-in menu',
      'No staff hiring or delivery apps yet',
    ],
  },
  {
    id: '0.07',
    era: 'pre-alpha',
    tag: 'Prototype',
    title: 'Exterior Plaza & Street Sidewalk',
    description:
      'Built the exterior Naseem Square pavement and glass entrance doors so guests arrive from the street.',
    highlights: [
      'Street-to-door customer spawning',
      'Classic 3-item prototype menu',
      'No sprint or weather transitions',
    ],
  },
  {
    id: '0.08',
    era: 'pre-alpha',
    tag: 'Pre-Alpha',
    title: 'Second Floor Mezzanine Shell',
    description:
      'Added the staircase and Floor 2 mezzanine framing with early rooftop view over Makkah.',
    highlights: [
      'Walkable stairs & Floor 2 lounge framing',
      'Classic 3-item walk-in menu',
      'Pre-alpha prototype balance',
    ],
  },
  {
    id: '0.09',
    era: 'pre-alpha',
    tag: 'Pre-Alpha',
    title: 'Pre-Alpha Stability & Lighting',
    description:
      'Last milestone before v0.1 Alpha: smoother grill hitboxes, brighter counter lamps, and cleaner tray plating.',
    highlights: [
      'Improved grill/prep raycast targeting',
      'Classic 3-item menu · walk-in only',
      'Final pre-alpha build before v0.1',
    ],
  },
];

const ALPHA_SEEDS: VersionSeed[] = [
  {
    id: '0.1',
    era: 'alpha',
    tag: 'Alpha 0.1',
    title: 'Original Alpha Prototype',
    description:
      'Landmark first public Alpha: classic 3-item menu (Arbish Classic, Fries, Pepsi), walk-in guests only, sunny weather locked, no sprint, no staff hiring.',
    highlights: [
      'Walk-in counter orders (Burger, Fries, Pepsi)',
      'No delivery apps, no staff hiring, no sprint',
      'Warm classic Alpha screen tone',
    ],
  },
  {
    id: '0.2',
    era: 'alpha',
    tag: 'Alpha 0.2',
    title: 'Alpha — Kitchen Station Shortcuts',
    description:
      'Added quick station jump keys (1–8), faster tray plating feedback, and smoother WASD walking.',
    highlights: [
      'Station quick-jump hotkeys (Counter/Grill/Fryer/Prep)',
      'Classic 3-item Alpha menu',
      'No delivery apps or staff yet',
    ],
  },
  {
    id: '0.3',
    era: 'alpha',
    tag: 'Alpha 0.3',
    title: 'Alpha — Storage Supply Crates',
    description:
      'Added backroom supply stock tracking for buns, patties, fries, and cold drink cups.',
    highlights: [
      'Ingredient stock counts & Storage Room crates',
      'Classic 3-item Alpha menu',
      'Walk-in shifts without weather or sprint',
    ],
  },
  {
    id: '0.3.1',
    era: 'alpha',
    tag: 'Hotfix 0.3.1',
    title: 'Alpha Hotfix — Tray Collision & Crisp Sizzle',
    description:
      'Patched early prep-board tray drop glitches, tuned grill sear timing, and cleaned up counter queue spacing.',
    highlights: [
      'Fixed prep-board plating & queue spacing bug',
      'Classic 3-item Alpha menu (Burger, Fries, Pepsi)',
      'Classic Alpha retro look & silent guests',
    ],
  },
  {
    id: '0.4',
    era: 'alpha',
    tag: 'Alpha 0.4',
    title: 'Alpha — Double Smash & Chicken Bites',
    description:
      'Expanded the early kitchen from 3 items to 5 signature favorites with Double Smash Burgers and Chicken Bites.',
    highlights: [
      'Early 5-item menu (+Double Smash & Chicken Bites)',
      'Still walk-in only (pre-Delivery Apps)',
      'Warm classic Alpha grading',
    ],
  },
  {
    id: '0.5',
    era: 'alpha',
    tag: 'Alpha 0.5',
    title: 'Alpha — Day-to-Night Sky Progression',
    description:
      'Introduced shift clock progression from noon brightness into golden Makkah sunset and evening neon.',
    highlights: [
      'Shift clock lighting from 12 PM to night',
      'Early 5-item counter menu',
      'Pre-delivery, pre-staff prototype',
    ],
  },
  {
    id: '0.6',
    era: 'alpha',
    tag: 'Beta 0.6',
    title: 'Beta — Customer Star Ratings & Reviews',
    description:
      'Customers started leaving 1-to-5 star accuracy reviews after tasting your plated burgers.',
    highlights: [
      'Order accuracy & 5-star review system',
      'Early 5-item walk-in menu',
      'Sunny weather locked, silent guests',
    ],
  },
  {
    id: '0.7',
    era: 'alpha',
    tag: 'Beta 0.7',
    title: 'Beta — Family Dining & Kids Tables',
    description:
      'Added multi-person family dining groups and booth seating upstairs on Floor 2.',
    highlights: [
      'Family groups & Floor 2 booth dining',
      'Early 5-item menu',
      'Pre-Delivery App & pre-Staff build',
    ],
  },
  {
    id: '0.8',
    era: 'alpha',
    tag: 'Beta 0.8',
    title: 'Beta — Blue Sedan & Parking Lot',
    description:
      'Parked the player’s signature blue sedan outside Arbish Bites and added drop-off cars on the road.',
    highlights: [
      'Exterior parking plaza & passing traffic',
      'Early 5-item menu',
      'Final features locking in ahead of v1.0',
    ],
  },
  {
    id: '0.9',
    era: 'alpha',
    tag: 'Release Candidate',
    title: 'Beta 0.9 — Pre-Launch Kitchen Polish',
    description:
      'Final pre-launch release candidate polishing 3D storefront glass, audio cues, and shift targets before v1.0.',
    highlights: [
      'Pre-v1.0 storefront & audio polish',
      'Early 5-item walk-in menu',
      'Last stop before full v1.0 Makkah Launch',
    ],
  },
];

const V1_SEEDS: VersionSeed[] = [
  {
    id: '1.0',
    era: 'v1',
    tag: 'Makkah Launch',
    title: 'v1.0 — Arbish Bites 3D Launch',
    description:
      'Full 12+ item restaurant with Floor 2, HungerStation / Jahez / Arbish App deliveries, and 8 hireable staff—before Sprint and Weather.',
    highlights: [
      'Full menu + Delivery Apps + 8 Staff roles',
      'Locked sunny sky, no Sprint, no Boss events',
      'Warm v1.0 launch lighting',
    ],
  },
  {
    id: '1.1',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.1 — 10-Step Kitchen Tutorial',
    description:
      'Added the guided step-by-step interactive Shift 1 Tutorial for grilling, toasting, plating, and dispatching.',
    highlights: [
      'Interactive 10-step Tutorial mode',
      'Full v1.0 kitchen, staff & delivery apps',
      'Pre-Sprint & pre-Weather era',
    ],
  },
  {
    id: '1.2',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.2 — 5 Signature Dipping Sauces',
    description:
      'Added Cheese, Spicy, Classic, Maple, and Cherry dipping sauce cups to the prep station and menu.',
    highlights: [
      '5 signature sauce cups unlocked',
      'Delivery apps & hireable staff active',
      'Classic sunny v1.x atmosphere',
    ],
  },
  {
    id: '1.3',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.3 — Supply Market & Emergency Restock',
    description:
      'Added bulk Supply Market ordering packs and low-stock emergency restocks inside the Storage tablet.',
    highlights: [
      'Kitchen Supply Market & emergency packs',
      'Full menu, staff & online couriers',
      'No Sprint or Boss events yet',
    ],
  },
  {
    id: '1.4',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.4 — Kids Meal, Combos & Loaded Sides',
    description:
      'Expanded the menu with Kids Meals, Bites Combos, Brisket Fries, Nashville Fries, and Mozzarella Sticks.',
    highlights: [
      'Combo Meals & loaded specialty fries',
      'Full v1.x kitchen & delivery flow',
      'Sunny weather locked',
    ],
  },
  {
    id: '1.5',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.5 — Truffle Smash & Crispy Chicken',
    description:
      'Added gourmet Truffle Smash burgers and golden Crispy Chicken fillets to the fryer and prep line.',
    highlights: [
      'Truffle Smash & Crispy Chicken Burgers',
      '8 staff roles & courier dispatches',
      'Pre-Sprint v1.x gameplay',
    ],
  },
  {
    id: '1.6',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.6 — Bilingual EN / AR Interface',
    description:
      'Added Arabic RTL menu labels, station chips, and bilingual HUD localization.',
    highlights: [
      'Full English / Arabic switching',
      'Full v1.x kitchen & online orders',
      'Pre-weather sunny build',
    ],
  },
  {
    id: '1.7',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.7 — Spatial Sizzle & Courier Ring',
    description:
      'Added procedural WebAudio grill sizzling, fryer oil crackle, door chimes, and tablet notification rings.',
    highlights: [
      'Procedural kitchen sound engine',
      'Delivery apps & 8 hireable staff',
      'No Sprint or Daily Challenges yet',
    ],
  },
  {
    id: '1.8',
    era: 'v1',
    tag: 'Launch Update',
    title: 'v1.8 — Mobile Touch Controls & Joystick',
    description:
      'Added on-screen thumb joystick, touch camera swipe, and quick-serve tap actions for phones and tablets.',
    highlights: [
      'Mobile thumbpad & quick action buttons',
      'Full v1.x restaurant & staff',
      'Classic sunny v1.x camera',
    ],
  },
  {
    id: '1.9',
    era: 'v1',
    tag: 'Pre-v2.0',
    title: 'v1.9 — Shift Quota Balancing & Rush Tweaks',
    description:
      'Tuned shift goals up to Shift 100 and polished walk-in vs. delivery order pacing ahead of v2.0.',
    highlights: [
      'Refined shift progression & tips balance',
      'Last classic v1.x build before v2.0 Sprint',
      'No Sprint, Weather, or Boss events',
    ],
  },
];

const V2_SEEDS: VersionSeed[] = [
  {
    id: '2.0',
    era: 'v2',
    tag: 'World & HUD',
    title: 'v2.0 — Sprint, Dynamic Weather & Challenges',
    description:
      'Introduced Sprint mode (Shift), Sunny/Cloudy/Rainy Makkah weather, and timed Daily Challenges.',
    highlights: [
      'Sprint mode & Sunny/Cloudy/Rainy weather',
      'Timed Daily Challenges with SAR rewards',
      'Solo world before Multiplayer arrived',
    ],
  },
  {
    id: '2.1',
    era: 'v2',
    tag: 'v2.x Update',
    title: 'v2.1 — AFK Kitchen Autopilot (K)',
    description:
      'Added one-click AFK Mode (K) so an AI assistant cooks, plates, and serves while you watch.',
    highlights: [
      'AFK Autopilot kitchen mode',
      'Sprint, Weather & Daily Challenges active',
      'Pre-Multiplayer era',
    ],
  },
  {
    id: '2.2',
    era: 'v2',
    tag: 'v2.x Update',
    title: 'v2.2 — Career Statistics & Badges',
    description:
      'Added lifetime career tracking, shift milestones, and achievement badges inside the Report modal.',
    highlights: [
      'Career stats & unlockable badges',
      'Weather, Sprint & Daily Challenges',
      'Before online co-op rooms',
    ],
  },
  {
    id: '2.3',
    era: 'v2',
    tag: 'v2.x Update',
    title: 'v2.3 — Wet Road Reflections & Rain Audio',
    description:
      'Added glossy wet asphalt reflections during Makkah rainstorms and indoor/outdoor rain dampening.',
    highlights: [
      'Wet asphalt reflections & rain acoustics',
      'Sprint, Weather & Daily Challenges',
      'Before online co-op multiplayer',
    ],
  },
  {
    id: '2.4',
    era: 'v2',
    tag: 'Pre-Multiplayer',
    title: 'v2.4 — Drivable Blue Sedan & Drive-Home Shift End',
    description:
      'Let players drive their Blue Sedan home after shifts and sleep to start the next day.',
    highlights: [
      'Drivable car & home bedroom loop',
      'Dynamic Weather & Sprint active',
      'Last solo build before v2.5 Multiplayer',
    ],
  },
  {
    id: '2.5',
    era: 'v2',
    tag: 'Multiplayer',
    title: 'v2.5 — Public Online & Private Parties',
    description:
      'Launched Public Online Makkah and Private Party rooms (ARB-XXXX), party chat, and synced kitchen teams.',
    highlights: [
      'Public Online & ARB-XXXX Private Parties',
      'Synced 3D coworkers & shared kitchen economy',
      'Pre-Boss & pre-Voice era',
    ],
  },
  {
    id: '2.6',
    era: 'v2',
    tag: 'Visuals',
    title: 'v2.6 — Realistic 512px Faces & Anatomy',
    description:
      'Upgraded all 3D customers, staff, and teammates with detailed eyes, brows, hair strands, and curved aprons.',
    highlights: [
      'High-detail 3D faces & clothing textures',
      'Multiplayer, Weather & Sprint active',
      'Before Sheru Bhai & Boss events',
    ],
  },
  {
    id: '2.7',
    era: 'v2',
    tag: 'Accounts',
    title: 'v2.7 — Locked Usernames & Update Log',
    description:
      'Added unique saved player usernames, Owner Crown badge for Raed020160, and the in-game Update Log.',
    highlights: [
      'Unique locked usernames & Owner Crown badge',
      'Interactive Update Log modal',
      'Multiplayer, Weather & Daily Challenges',
    ],
  },
  {
    id: '2.8',
    era: 'v2',
    tag: 'UI & Lobby',
    title: 'v2.8 — Upgraded Mobile HUD & Bold Storefront',
    description:
      'Enlarged the Arbish Bites storefront sign, cleaned the ground-floor lobby, and streamlined mobile controls.',
    highlights: [
      'Sleek mobile dock & larger fascia sign',
      'Multiplayer & full weather active',
      'Pre-Console era',
    ],
  },
  {
    id: '2.9',
    era: 'v2',
    tag: 'Pre-Console',
    title: 'v2.9 — Neighbor Restaurants & Street Plaza',
    description:
      'Opened neighboring Makkah plaza restaurants so players could explore the square and earn buff perks.',
    highlights: [
      'Neighbor plaza restaurants & buffs',
      'Multiplayer, Weather & Sprint active',
      'Final v2.x build before v3.0 Console',
    ],
  },
];

const V3_SEEDS: VersionSeed[] = [
  {
    id: '3.0',
    era: 'v3',
    tag: 'Console Edition',
    title: 'v3.0 — PS5 / Xbox Free Play & Role Uniforms',
    description:
      'Added PlayStation 5 / Xbox Edge console mode, D-Pad navigation, and custom Role Uniforms (Chef, Rider, Barista, Manager).',
    highlights: [
      'PS5 / Xbox Controller UI & Role Uniforms',
      'Multiplayer, Weather, Sprint & Challenges',
      'Pre-Businessman Deal & pre-Sheru Bhai era',
    ],
  },
  {
    id: '3.1',
    era: 'v3',
    tag: '3D Audio & QR',
    title: 'v3.1 — Positional 3D Grill Audio & Live QR',
    description:
      'Upgraded grill/fryer sound attenuation in 3D space and added instant QR Share & TV Cast posters.',
    highlights: [
      'True 3D positional audio + QR Sharing',
      'Console Mode & Multiplayer active',
      'Pre-Boss events era',
    ],
  },
  {
    id: '3.2',
    era: 'v3',
    tag: 'Shift 5 Deal',
    title: 'v3.2 — Businessman Anas Azad & Kids Meal Card',
    description:
      'Introduced suited Businessman Anas Azad on Shift 5 with +200 Credits and the flippable Kids Meal Card.',
    highlights: [
      'Shift 5 Businessman Deal & Collectible Card',
      'Console Mode, Multiplayer & Weather active',
      'Pre-Sheru Bhai Takeover era',
    ],
  },
  {
    id: '3.3',
    era: 'v3',
    tag: 'Sheru Takeover',
    title: 'v3.3 — Sheru Bhai Shift 25 & SHERU BITES',
    description:
      'Added the Shift 25 Sheru Bhai lion convoy cutscene, 10,000 ATD buyout offer, and SHERU BITES takeover.',
    highlights: [
      'Shift 25 Sheru Bhai cutscene & takeover',
      'Boss events, Console & Multiplayer active',
      'Classic silent customer speech bubbles',
    ],
  },
  {
    id: '3.4',
    era: 'v3',
    tag: 'Sheru Farewell',
    title: 'v3.4 — Sheru Bhai Farewell Cutscene',
    description:
      'Added the Say Goodbye cutscene restoring ARBISH BITES permanently, while keeping classic silent customer speech bubbles.',
    highlights: [
      'Sheru Bhai Farewell cutscene & Boss Desk',
      'Full uniforms, multiplayer & console mode',
      'Before spoken customer voices & 105+ languages',
    ],
  },
  {
    id: '3.5',
    era: 'v3',
    tag: 'Royal & Recipes',
    title: 'v3.5 — Owner Royal Uniform & Recipe Book',
    description:
      'Added the Royal Crimson & 24k Gold Owner Uniform and step-by-step Interactive Recipe Book inside the Guide.',
    highlights: [
      'Owner Royal Uniform & Interactive Recipe Book',
      'Boss events, Console & Multiplayer active',
      'Final stop before 105+ languages & voices (v3.6)',
    ],
  },
  {
    id: '3.6',
    era: 'v3',
    tag: 'Languages & Studio',
    title: 'v3.6 — Burger’s Studio · 105+ Languages & Voices',
    description:
      'Expanded the game with 105+ languages, spoken customers, in-game accounts, Profile Picture Studio, and Burger’s studio branding.',
    highlights: [
      '105+ languages with live translation & spoken customers',
      'In-game username/password accounts & Profile Picture Studio',
      'Burger’s studio & Dev: Raed’s studio + Time Machine',
    ],
  },
  {
    id: '3.7',
    era: 'v3',
    tag: 'Final Release',
    title: 'v3.7 — Final Release · Delivery Rider, Friends & Discord',
    description:
      'Complete final edition featuring Delivery Rider home drops, custom moped horns & unique bike plates, Urban Spice menu QR, fast delivery tip multipliers, dynamic traffic lights & collisions, verified real-game links/QR codes, fixed public share links, Friends with live solo/party invites, and the official Discord server.',
    highlights: [
      'Delivery Rider mode, home drops, unique bike plates & tip bonuses',
      'Bigger Makkah city, traffic lights, crosswalks & real collisions',
      'Friends invites, fixed public links, verified QR & official Discord',
    ],
  },
  {
    id: '3.8',
    era: 'v3',
    tag: 'New Update',
    title: 'v3.8 — 100 Solo Burgers 15% Coupon & Owner Update Gate',
    description:
      'Preserves every existing feature and look while adding the Solo Burger Century achievement (+250 Credits & foldable 15% OFF burger coupon card — click closed card to open!) and the Owner Admin Panel Pending Update Center (preview on owner server only or publish to all servers).',
    highlights: [
      'Serve 100 burgers in 1 solo game → Achievement + 15% OFF foldable coupon card',
      'Owner Admin Panel Updates tab: test on my server or publish to all servers',
      'All prior visuals, Delivery Rider, Makkah city, Friends & Discord preserved',
    ],
  },
];

function hydrateVersionSeed(seed: VersionSeed): PlayableVersionMeta {
  const numericOrder =
    seed.era === 'pre-alpha'
      ? Number(seed.id) // 0.01 .. 0.09
      : seed.id === '0.3.1'
        ? 0.31
        : Number(seed.id);

  let menuTier: VersionMenuTier = 'full';
  if (seed.id === '0.01') menuTier = 'burger-only';
  else if (numericOrder <= 0.31) menuTier = 'classic-3';
  else if (numericOrder < 1.0) menuTier = 'early-5';

  let retroFilterClass = '';
  if (seed.era === 'pre-alpha') {
    retroFilterClass = 'grayscale-[.6] sepia-[.45] contrast-125 brightness-90 saturate-[.7]';
  } else if (seed.era === 'alpha') {
    retroFilterClass = 'sepia-[.3] contrast-115 saturate-[.8] brightness-95';
  } else if (seed.era === 'v1') {
    retroFilterClass = 'contrast-105 saturate-95 sepia-[.08]';
  }

  let eraBadgeTitle = 'FINAL RELEASE';
  let eraSubtitle = 'Delivery Rider, Friends, Makkah City & 105+ Languages';
  if (seed.era === 'pre-alpha') {
    eraBadgeTitle = 'PRE-ALPHA PROTOTYPE';
    eraSubtitle = 'Early Kitchen Blockout · Classic Counter Loop Only';
  } else if (seed.era === 'alpha') {
    eraBadgeTitle = numericOrder >= 0.6 ? 'CLASSIC BETA ERA' : 'CLASSIC ALPHA ERA';
    eraSubtitle =
      numericOrder >= 0.8
        ? 'Early 5-Item Menu · Exterior Sedan & Walk-In Guests'
        : numericOrder >= 0.4
          ? 'Early 5-Item Menu · Walk-In Counter Only'
          : 'Classic 3-Item Counter (Burger, Fries, Pepsi) · No Delivery/Staff';
  } else if (seed.era === 'v1') {
    eraBadgeTitle = 'MAKKAH LAUNCH ERA';
    eraSubtitle = 'Full Kitchen, Delivery Apps & Staff · Pre-Sprint & Pre-Weather';
  } else if (seed.era === 'v2') {
    eraBadgeTitle = numericOrder >= 2.5 ? 'WORLD & CO-OP ERA' : 'WORLD & WEATHER ERA';
    eraSubtitle =
      numericOrder >= 2.5
        ? 'Sprint, Weather, Daily Challenges & Online Parties'
        : 'Sprint, Weather & Daily Challenges · Solo Restaurant';
  } else if (seed.id !== '3.6' && seed.id !== '3.7') {
    eraBadgeTitle = 'CONSOLE & BOSS ERA';
    eraSubtitle = 'PS5/Xbox Console UI, Role Uniforms & Classic Silent Guests';
  }

  let accent: PlayableVersionMeta['accent'] = 'emerald';
  if (seed.era === 'pre-alpha' || seed.era === 'alpha') accent = 'red';
  else if (seed.era === 'v1') accent = 'amber';
  else if (seed.era === 'v2') accent = 'sky';
  else if (numericOrder >= 3.2 && numericOrder <= 3.4) accent = 'amber';

  return {
    id: seed.id,
    numericOrder,
    era: seed.era,
    eraBadgeTitle,
    eraSubtitle,
    label: `v${seed.id}`,
    tag: seed.tag,
    title: seed.title,
    description: seed.description,
    highlights: seed.highlights,
    menuTier,
    allowOnlineDelivery: numericOrder >= 1.0,
    allowStaffHire: numericOrder >= 1.0,
    allowSprint: numericOrder >= 2.0,
    allowWeather: numericOrder >= 2.0,
    allowDailyChallenges: numericOrder >= 2.0,
    allowMultiplayer: numericOrder >= 2.5,
    allowBossEvents: numericOrder >= 3.2,
    allowCustomerVoices: false,
    retroFilterClass,
    accent,
  };
}

export const PLAYABLE_VERSIONS: readonly PlayableVersionMeta[] = [
  ...PRE_ALPHA_SEEDS,
  ...ALPHA_SEEDS,
  ...V1_SEEDS,
  ...V2_SEEDS,
  ...V3_SEEDS,
].map(hydrateVersionSeed);

export function getPlayableVersionMeta(version: string): PlayableVersionMeta {
  return (
    PLAYABLE_VERSIONS.find((v) => v.id === version) ??
    PLAYABLE_VERSIONS[PLAYABLE_VERSIONS.length - 1]
  );
}

export function getAllowedMenuIdsForVersion(version: string): string[] | null {
  const meta = getPlayableVersionMeta(version);
  if (meta.menuTier === 'burger-only') {
    return ['classic-burger'];
  }
  if (meta.menuTier === 'classic-3') {
    return version === '0.02'
      ? ['classic-burger', 'loaded-fries']
      : ['classic-burger', 'loaded-fries', 'soft-drink'];
  }
  if (meta.menuTier === 'early-5') {
    return ['classic-burger', 'double-burger', 'loaded-fries', 'chicken-bites', 'soft-drink'];
  }
  return null;
}

export interface VersionTravelState {
  activeVersion: PlayableGameVersionId;
  windowStartedAt: number | null;
  windowExpired: boolean;
}

export function isValidPlayableVersion(val: unknown): val is PlayableGameVersionId {
  return PLAYABLE_VERSIONS.some((v) => v.id === val);
}

export function getVersionTravelRemainingMs(
  state: VersionTravelState,
  now = Date.now()
): number {
  if (state.windowExpired || state.windowStartedAt === null) return 0;
  return Math.max(0, state.windowStartedAt + TIME_TRAVEL_DURATION_MS - now);
}

export function formatCountdownMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function saveVersionTravelState(state: VersionTravelState): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(VERSION_TRAVEL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage issues
  }
}

export function loadVersionTravelState(now = Date.now()): VersionTravelState {
  const fallback: VersionTravelState = {
    activeVersion: LATEST_GAME_VERSION,
    windowStartedAt: null,
    windowExpired: false,
  };
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(VERSION_TRAVEL_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<VersionTravelState>;
    const windowExpired = Boolean(parsed.windowExpired);
    const windowStartedAt =
      typeof parsed.windowStartedAt === 'number' && Number.isFinite(parsed.windowStartedAt)
        ? parsed.windowStartedAt
        : null;
    const activeVersion = isValidPlayableVersion(parsed.activeVersion)
      ? parsed.activeVersion
      : LATEST_GAME_VERSION;

    if (
      windowExpired ||
      (windowStartedAt !== null && now >= windowStartedAt + TIME_TRAVEL_DURATION_MS)
    ) {
      const expiredState: VersionTravelState = {
        activeVersion: LATEST_GAME_VERSION,
        windowStartedAt,
        windowExpired: true,
      };
      saveVersionTravelState(expiredState);
      return expiredState;
    }

    return {
      activeVersion,
      windowStartedAt,
      windowExpired: false,
    };
  } catch {
    return fallback;
  }
}

export function switchPlayableVersion(
  current: VersionTravelState,
  targetVersion: PlayableGameVersionId,
  now = Date.now(),
  unlimitedAccess = false
): { ok: boolean; expired: boolean; state: VersionTravelState } {
  if (unlimitedAccess) {
    const next: VersionTravelState = {
      activeVersion: targetVersion,
      windowStartedAt: null,
      windowExpired: false,
    };
    saveVersionTravelState(next);
    return { ok: true, expired: false, state: next };
  }

  const remaining =
    current.windowStartedAt !== null
      ? getVersionTravelRemainingMs(current, now)
      : TIME_TRAVEL_DURATION_MS;

  if (current.windowExpired || (current.windowStartedAt !== null && remaining <= 0)) {
    const expiredState: VersionTravelState = {
      activeVersion: LATEST_GAME_VERSION,
      windowStartedAt: current.windowStartedAt,
      windowExpired: true,
    };
    saveVersionTravelState(expiredState);
    if (targetVersion === LATEST_GAME_VERSION) {
      return { ok: true, expired: true, state: expiredState };
    }
    return { ok: false, expired: true, state: expiredState };
  }

  if (targetVersion === LATEST_GAME_VERSION) {
    const next: VersionTravelState = {
      activeVersion: LATEST_GAME_VERSION,
      windowStartedAt: current.windowStartedAt,
      windowExpired: false,
    };
    saveVersionTravelState(next);
    return { ok: true, expired: false, state: next };
  }

  const next: VersionTravelState = {
    activeVersion: targetVersion,
    windowStartedAt: current.windowStartedAt ?? now,
    windowExpired: false,
  };
  saveVersionTravelState(next);
  return { ok: true, expired: false, state: next };
}

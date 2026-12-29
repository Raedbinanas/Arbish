import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SpatialAudioPos, soundEngine } from './audio';
import {
  CAREER_BADGES,
  COUPON_CREDIT_MILESTONE,
  COUPON_DISCOUNT_RATE,
  CREDIT_PACK_AMOUNT,
  CREDIT_PACK_SAR_COST,
  CREDIT_PERKS,
  calculateShiftCompletionCredits,
  generateCoupon25Code,
  syncBadgesForCareer,
} from './badges';
import { CastRemoteInput } from './cast';
import { detectConsolePlatform } from './console';
import {
  applyAnalogDeadzone,
  detectControllerBrand,
  listConnectedControllers,
  loadControllerSettings,
  playGamepadRumble,
  resolvePromptStyle,
} from './controller';
import {
  buildCustomerOrderPhrase,
  buildCustomerPhrase,
  CustomerSpeechMood,
  prewarmCustomerPhrases,
  speakCustomerUtterance,
} from './customerVoice';
import { Language, MENU_LOCALIZED } from './i18n';
import {
  LATEST_GAME_VERSION,
  PlayableGameVersionId,
  getPlayableVersionMeta,
} from './gameVersions';
import { isRtlLanguage } from './languages';
import {
  BuildingRefs,
  CustomerRig,
  InteractiveTarget,
  KitchenAndDiningRefs,
  RemotePlayerRig,
  buildArbishEnvironment,
  buildBodyguardRig,
  buildBroomMesh,
  buildCustomerRig,
  buildDeliveryBagMesh,
  buildDeliveryCourierRig,
  buildFloorFootprintDustMesh,
  buildFoodMesh,
  buildKitchenAndDining,
  buildLeftoverFoodMessMesh,
  buildPlatedTrayMesh,
  buildRemotePlayerRig,
  buildSheruBhaiRig,
  buildAnasAzadOwnerRig,
  buildWorkerRig,
  tagInteractive,
} from './models';
import {
  createCustomerSpeechBubbleTexture,
  createSheruBladeSignTexture,
  createSheruFacadeSignTexture,
  createSheruSignEmissiveTexture,
  createStaffRespectBubbleTexture,
  setTextureQualityScale,
} from './textures';
import {
  ARBISH_MENU,
  AnasInspectionCheckpointId,
  AnasInspectionPhase,
  AnasInspectionSnapshot,
  ApronStyleId,
  BOSS_UNLOCK_COST,
  BusinessmanDealSnapshot,
  CapStyleId,
  CareerBadgeId,
  CareerStats,
  ClaimedCouponVoucher,
  ControllerSettings,
  CreditPerkId,
  CustomerReview,
  DEFAULT_APRON_STYLE,
  DEFAULT_CAP_STYLE,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_PANTS_COLOR,
  DEFAULT_PLAYER_ROLE,
  DEFAULT_UNIFORM_COLOR,
  DailyChallengeId,
  DailyChallengeSnapshot,
  DailyMissionId,
  DailyMissionSnapshot,
  DriveHomePhase,
  DrinkSlotSnapshot,
  FestivalThemeId,
  FryerSlotSnapshot,
  GameHudSnapshot,
  GameSettings,
  GraphicsQualityMode,
  GrillSlotSnapshot,
  HAND_ITEM_LABELS,
  HandItemType,
  IngredientId,
  BURGER_100_TARGET,
  Burger100RewardCard,
  KidsMealRewardCard,
  MenuItemId,
  NEIGHBOR_RESTAURANTS,
  NeighborBuffState,
  NeighborRestaurantId,
  OmniToolMode,
  OmniToolSpawnKind,
  OnlinePlayerSnapshot,
  OrderTicket,
  DeliveryBikeConfig,
  PLAYER_ROLE_LIST,
  PlayerCarConfig,
  PlayerRoleId,
  RandomEventId,
  SHERU_BHAI_OFFER_AMOUNT,
  SUPPLY_CATALOG,
  SharedGameStatePayload,
  ServePayoutBreakdown,
  SheruBhaiEventSnapshot,
  SheruBhaiPhase,
  ShiftEndMode,
  STAT_UPGRADE_CATALOG,
  StaffAdminActionId,
  StatUpgradeId,
  StationId,
  SupplyItemId,
  SupplyStock,
  WORKER_CATALOG,
  WeatherType,
  DeliveryRouteSnapshot,
  GpsCustomerDot,
  GpsDeliveryStop,
  GpsLandmark,
  GpsMapSnapshot,
  GpsTrafficSignal,
  TrafficLightColor,
  WorkerProgressState,
  WorkerRole,
  WorkerShiftSchedule,
  activateSheruThemePass,
  detectMobileOrTablet,
  expireSheruThemePass,
  findNeighborRestaurantAt,
  getNextStatUpgradeCost,
  getSheruThemePassStatus,
  isOwnerUsername,
  isValidApronStyle,
  isValidCapStyle,
  isValidPlayerRole,
  loadApronStyle,
  loadCapStyle,
  loadDeliveryBikeConfig,
  loadGameSettings,
  loadGraphicsQuality,
  loadPlayerCarConfig,
  saveDeliveryBikeConfig,
  saveGameSettings,
  saveGraphicsQuality,
  savePlayerCarConfig,
} from './types';

// GTA 6 Cinematic Post-Processing Grade (sharper clarity, richer vibrance, warm/cool split-tone)
const GTA6CinematicShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uTime: { value: 0 },
    uWarmth: { value: 0.45 },
    uRainFactor: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uWarmth;
    uniform float uRainFactor;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 center = vUv - 0.5;
      float dist2 = dot(center, center);

      // Fast micro-clarity sample + subtle corner optical dispersion
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec2 caOffset = center * dist2 * 0.0022;
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      float r = texture2D(tDiffuse, clamp(vUv + caOffset, 0.001, 0.999)).r;
      float b = texture2D(tDiffuse, clamp(vUv - caOffset, 0.001, 0.999)).b;
      vec3 blur = (
        texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb +
        texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb
      ) * 0.25;
      vec3 col = mix(vec3(r, base.g, b), base + (base - blur) * 0.35, 0.65);

      // Subtle vibrance lift so food, signs, and Makkah sky pop naturally
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, 1.09);

      // Filmic S-curve contrast + warm highlight / cool shadow split-tone
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.14);
      vec3 shadowTint = mix(vec3(0.95, 0.98, 1.04), vec3(0.91, 0.96, 1.05), uRainFactor);
      vec3 highTint = mix(vec3(1.03, 1.01, 0.97), vec3(1.06, 1.01, 0.94), uWarmth);
      col *= mix(shadowTint, highTint, smoothstep(0.16, 0.84, luma));

      // Gentle optical vignette + clean micro grain
      float vig = 1.0 - dist2 * 0.32;
      col *= clamp(vig, 0.78, 1.0);
      float grain = (rand(vUv * uResolution + fract(uTime) * 31.0) - 0.5) * 0.009;
      col = clamp(col + grain, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

// Pre-allocated math & color helpers outside loop (Zero GC)
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _mouseNdc = new THREE.Vector2();
const _omniRayOrigin = new THREE.Vector3();
const _omniRayDir = new THREE.Vector3();
const _omniWorldPos = new THREE.Vector3();
const _omniTargetWorldPos = new THREE.Vector3();
const _omniLocalPos = new THREE.Vector3();
const _audioForward = new THREE.Vector3();
const _audioUp = new THREE.Vector3();
const _audioGrillSlots: SpatialAudioPos[] = [];
const _audioFryerSlots: SpatialAudioPos[] = [];
const _omniBox = new THREE.Box3();
const _omniSize = new THREE.Vector3();
const _cZenithA = new THREE.Color();
const _cZenithB = new THREE.Color();
const _cHorizonA = new THREE.Color();
const _cHorizonB = new THREE.Color();
const _cGroundA = new THREE.Color();
const _cGroundB = new THREE.Color();
const _cFogA = new THREE.Color();
const _cFogB = new THREE.Color();
const _cKeyA = new THREE.Color();
const _cKeyB = new THREE.Color();
const _cHemiA = new THREE.Color();
const _cHemiB = new THREE.Color();

interface GrillSlotState {
  state: 'empty' | 'raw' | 'seared' | 'ready' | 'burnt';
  timer: number;
  warned: boolean;
  mesh: THREE.Group | null;
  flipTimer?: number;
}

interface BunToasterState {
  state: 'empty' | 'toasting' | 'ready';
  timer: number;
  mesh: THREE.Group | null;
}

interface FryerSlotState {
  kind: 'fries' | 'chicken' | 'sides';
  state: 'idle' | 'frying' | 'ready' | 'burnt';
  timer: number;
  warned: boolean;
}

interface DrinkState {
  state: 'empty' | 'filling' | 'ready';
  flavor: 'Cola' | 'Diet' | 'Citrus' | 'Berry';
  timer: number;
}

interface SeatSlot {
  id: string;
  seatPos: THREE.Vector3;
  approachZ: number;
  tableTrayPos: THREE.Vector3;
  facingYaw: number;
  label: string;
}

interface CustomerActor {
  id: string;
  name: string;
  rig: CustomerRig;
  phase: 'entering' | 'queuing' | 'walking-seat' | 'waiting-food' | 'eating' | 'leaving';
  targetPos: THREE.Vector3;
  waypoints: THREE.Vector3[];
  orderItem: MenuItemId;
  orderItems: MenuItemId[];
  remainingItems: MenuItemId[];
  servedItems: MenuItemId[];
  accuracyScores: number[];
  wrongAttempts: number;
  ticketId: number;
  patience: number;
  maxPatience: number;
  eatTimer: number;
  walkPhase: number;
  stepDistAccum?: number;
  footprintsStamped?: number;
  seatSlot: SeatSlot | null;
  tableTrayMesh: THREE.Group | null;
  servedWhileWalking?: boolean;
  isVip?: boolean;
  isKid?: boolean;
  isFamily?: boolean;
  isBusinessman?: boolean;
  dealRewardCredits?: number;
  familyGroupId?: string;
  familyLabel?: string;
  speechSprite?: THREE.Sprite;
  speechTimer?: number;
  warnedImpatient?: boolean;
  spokenArrival?: boolean;
  greetedByHost?: boolean;
  dirtyLobbyWarned?: boolean;
  waveCooldown?: number;
  happyExitLook?: boolean;
  menuPauseTimer?: number;
}

interface OnlineOrder {
  id: number;
  customerName: string;
  platform: 'HungerStation' | 'Jahez' | 'Arbish App';
  neighborhood: string;
  driverName: string;
  payout: number;
  status: 'pending' | 'accepted';
  orderItem: MenuItemId;
  patience: number;
  maxPatience: number;
}

interface OnlineCourierActor {
  id: string;
  orderId: number;
  platform: 'HungerStation' | 'Jahez' | 'Arbish App';
  driverName: string;
  rig: CustomerRig;
  phase: 'entering' | 'waiting' | 'leaving';
  targetPos: THREE.Vector3;
  waypoints: THREE.Vector3[];
  walkPhase: number;
  stepDistAccum?: number;
  footprintsStamped?: number;
}

interface TableMessEntry {
  id: string;
  seatId: string;
  seatLabel: string;
  itemId: MenuItemId;
  mesh: THREE.Group;
  pos: THREE.Vector3;
}

interface FloorMessEntry {
  id: string;
  floor: 1 | 2;
  mesh: THREE.Group;
  pos: THREE.Vector3;
}

interface SteamParticle {
  mesh: THREE.Mesh;
  active: boolean;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  vz: number;
}

interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface RemotePlayerActor {
  id: string;
  name: string;
  shirtColor: number;
  pantsColor: number;
  role: PlayerRoleId;
  apronStyle: ApronStyleId;
  capStyle: CapStyleId;
  customClothesUrl?: string | null;
  customFaceUrl?: string | null;
  isOwner: boolean;
  rig: RemotePlayerRig;
  targetPos: THREE.Vector3;
  targetYaw: number;
  heldItem: HandItemType | null;
  heldMesh: THREE.Group | null;
  sprinting: boolean;
  flying: boolean;
  frozen: boolean;
  walkPhase: number;
}

const VIP_CUSTOMER_NAMES = [
  'Raed',
  'Muhammad',
  'Nuh',
  'Marwa',
  'Saud',
  'Hattan',
  'Owais',
  'Fatima',
  'Sudais',
  'Khola',
  'Anas',
  'Arsad',
  'Hud',
  'Zunaira',
];

const CUSTOMER_NAMES = [
  'Faisal',
  'Tariq',
  'Riffat',
  'Nuh',
  'Reem',
  'Khalid',
  'Sana',
  'Maya',
  'Harris',
  'Nazeem',
  'Omar',
  'Layla',
  'Youssef',
  'Sara',
  'Zaid',
  'Amal',
  'Huda',
  'Hassan',
  'Nora',
  'Sami',
  'Lana',
  'Ibrahim',
  'Yasmin',
  'Kareem',
  'Salma',
  'Rami',
  'Dina',
  'Adel',
  'Jana',
  'Ziyad',
  'Faris',
  'Hessa',
  'Marwan',
  'Malak',
  'Salman',
  'Lubna',
  'Saad',
  'Nada',
  'Majed',
  'Rawan',
  'Hamza',
  'Shahad',
  'Anas',
  'Farah',
  'Mansour',
  'Ghada',
  'Waleed',
  'Leen',
  'Tamer',
  'Yara',
  'Sulaiman',
  'Amina',
  'Nawaf',
  'Maha',
  'Rayan',
  'Dalal',
];

const FAMILY_SURNAMES = [
  'Al-Harbi',
  'Al-Qahtani',
  'Al-Otaibi',
  'Al-Zahrani',
  'Al-Ghamdi',
  'Al-Dossari',
  'Al-Subaie',
  'Al-Sharif',
];

const KID_FIRST_NAMES = [
  'Little Omar',
  'Little Nora',
  'Little Youssef',
  'Little Lina',
  'Little Rayan',
  'Little Jana',
  'Little Anas',
  'Little Maya',
  'Little Hamza',
  'Little Farah',
];

const KID_MENU_POOL: MenuItemId[] = [
  'kids-meal',
  'kids-meal',
  'chicken-bites',
  'loaded-fries',
  'mozzarella-sticks',
  'sun-top',
  'soft-drink',
];

const ADULT_EXTRA_MENU_POOL: MenuItemId[] = [
  'loaded-fries',
  'arbish-fries',
  'chicken-bites',
  'onion-rings',
  'mozzarella-sticks',
  'jalapeno-bites',
  'cheesy-bites',
  'soft-drink',
  'diet-soda',
  'water-bottle',
];

const STATION_ORDER: StationId[] = [
  'counter',
  'grill',
  'fryer',
  'prep',
  'drinks',
  'storefront',
  'loft',
  'storage',
];

const ONLINE_PLATFORMS: Array<'HungerStation' | 'Jahez' | 'Arbish App'> = [
  'HungerStation',
  'HungerStation',
  'HungerStation',
  'Jahez',
  'Arbish App',
];

const MAKKAH_NEIGHBORHOODS = [
  'Al-Naseem Square',
  'Al-Awali',
  'Al-Jamiah',
  'Ar-Rawabi',
  'Al-Naseem',
  'Al-Kakiyah',
];

const DELIVERY_DROP_COORDS: Record<string, { x: number; z: number }> = {
  'Al-Naseem Square': { x: 46, z: 18 },
  'Al-Awali': { x: 96, z: 22 },
  'Al-Jamiah': { x: -58, z: 18 },
  'Ar-Rawabi': { x: -102, z: 20 },
  'Al-Naseem': { x: 74, z: 15 },
  'Al-Kakiyah': { x: 132, z: 22 },
};

const TRAFFIC_CROSSING_CONFIGS: Array<{
  id: string;
  label: string;
  x: number;
  z: number;
  phaseOffset: number;
}> = [
  { id: 'ar-rawabi-xing', label: 'Ar-Rawabi', x: -78.5, z: 18.0, phaseOffset: 0.0 },
  { id: 'al-jamiah-xing', label: 'Al-Jamiah', x: -36.0, z: 18.0, phaseOffset: 6.5 },
  { id: 'arbish-sq-xing', label: 'Arbish Square', x: 28.0, z: 18.0, phaseOffset: 12.5 },
  { id: 'al-naseem-xing', label: 'Al-Naseem', x: 78.5, z: 18.0, phaseOffset: 18.0 },
  { id: 'al-awali-xing', label: 'Al-Awali', x: 118.0, z: 18.0, phaseOffset: 4.0 },
];

const TRAFFIC_GREEN_SEC = 11.0;
const TRAFFIC_YELLOW_SEC = 3.0;
const TRAFFIC_RED_SEC = 8.0;
const TRAFFIC_CYCLE_SEC = TRAFFIC_GREEN_SEC + TRAFFIC_YELLOW_SEC + TRAFFIC_RED_SEC;

const WORKER_PROGRESS_KEY = 'arbish_worker_progress_v1';

const ONLINE_DRIVERS = [
  'Abdulhadi',
  'Raed',
  'Alamin',
  'Ahmed',
  'Bader',
  'Fahad',
  'Mazen',
  'Turki',
  'Sultan',
  'Wael',
];

const TUTORIAL_STEPS: Array<{ title: string; hint: string }> = [
  {
    title: 'Accept Walk-In Guest',
    hint: 'Click "Accept" on the guest card (top-right) or click the guest at the Front Counter.',
  },
  {
    title: 'Grab a Raw Smash Patty',
    hint: 'Open the Left Cold Fridge (or press 8 Storage) and click the glowing Blue Patty Crate.',
  },
  {
    title: 'Sear on the Flat-Top Grill',
    hint: 'Press 2 (Grill) and click an empty grill plate to sear your patty until green, then pick it up.',
  },
  {
    title: 'Toast a Brioche Bun',
    hint: 'Grab a Brioche Bun from the Fridge, toast it on the grill-side Toaster Plate, then pick it up.',
  },
  {
    title: 'Plate the Arbish Classic',
    hint: 'Press 4 (Prep): add Toasted Bun + Seared Patty + Cheese + Lettuce + Top Bun, then click Plate!',
  },
  {
    title: 'Serve at 2nd Floor Chair',
    hint: 'Guests walk upstairs & sit on 2nd-floor chairs after ordering! Go up the stairs (or press 7) and click your guest.',
  },
  {
    title: 'Fry & Top Loaded Fries',
    hint: 'Accept the app order (top-right), drop fries in 3 (Fryer), collect & add Cheese Sauce + Jalapeño + Plate at 4 (Prep)!',
  },
  {
    title: 'Dispatch the Delivery Rider',
    hint: 'Press 1 (Counter) or click "Dispatch" on the accepted online order ticket to send the rider!',
  },
  {
    title: 'Pour a Pepsi',
    hint: 'Accept the new drink guest, press 5 (Drinks), click Pepsi, and serve them upstairs on Floor 2!',
  },
  {
    title: 'Staff, AFK Mode & Floor 2',
    hint: 'Open Staff (top-right) to hire Alamin or Riffat, press K for AFK Autopilot, or visit Floor 2 upstairs!',
  },
];

const DAILY_CHALLENGES: Array<{
  id: DailyChallengeId;
  target: number;
  timeLimit: number | null;
  reward: number;
}> = [
  { id: 'burgers-rush', target: 5, timeLimit: 120, reward: 45 },
  { id: 'fries-blitz', target: 4, timeLimit: 90, reward: 35 },
  { id: 'delivery-sprint', target: 4, timeLimit: 120, reward: 40 },
  { id: 'drinks-refresh', target: 4, timeLimit: 90, reward: 28 },
  { id: 'combo-streak', target: 5, timeLimit: null, reward: 35 },
  { id: 'shift-orders', target: 7, timeLimit: 180, reward: 50 },
  { id: 'tips-hustle', target: 45, timeLimit: null, reward: 40 },
];

const BURGER_CHALLENGE_ITEMS = new Set<MenuItemId>([
  'classic-burger',
  'double-burger',
  'truffle-smash',
  'crispy-chicken-burger',
  'double-smash-meal',
  'kids-meal',
  'spicy-chicken-meal',
]);

const DAILY_MISSION_KEY = 'arbish_daily_mission_v1';
const DAILY_MISSIONS: Array<{
  id: DailyMissionId;
  target: number;
  reward: number;
  label: string;
}> = [
  { id: 'serve-10-customers', target: 10, reward: 100, label: 'Serve 10 customers' },
  { id: 'serve-6-burgers', target: 6, reward: 90, label: 'Serve 6 burgers or meals' },
  { id: 'dispatch-5-deliveries', target: 5, reward: 95, label: 'Complete 5 delivery app orders' },
  { id: 'serve-6-sides', target: 6, reward: 85, label: 'Serve 6 fries or crispy sides' },
  { id: 'serve-5-drinks', target: 5, reward: 75, label: 'Serve 5 cold drinks' },
  { id: 'earn-180-riyal', target: 180, reward: 110, label: 'Earn 180 SAR in sales & tips' },
  { id: 'reach-6-streak', target: 6, reward: 95, label: 'Reach a 6x order streak' },
];

const CAREER_STATS_KEY = 'arbish_career_stats_v1';
const CAREER_BURGER_ITEMS = new Set<MenuItemId>([
  'classic-burger',
  'double-burger',
  'truffle-smash',
  'bites-combo',
  'double-smash-meal',
  'kids-meal',
]);

const FRIES_SIDES_CHALLENGE_ITEMS = new Set<MenuItemId>([
  'loaded-fries',
  'brisket-fries',
  'nashville-fries',
  'arbish-fries',
  'jalapeno-bites',
  'cheesy-bites',
  'mozzarella-sticks',
  'onion-rings',
  'chicken-bites',
  'bites-combo',
]);

const DRINK_CHALLENGE_ITEMS = new Set<MenuItemId>([
  'soft-drink',
  'diet-soda',
  'water-bottle',
  'sun-top',
]);

const MAX_CUSTOMER_LINE = 8;

const SHIRT_COLORS = [
  0x2c353d, // washed slate charcoal
  0x4f5d48, // muted olive drab
  0x9a4a35, // sun-faded terracotta
  0xc8bfb0, // warm sand cream
  0x283e56, // Vice navy
  0x6b2c39, // oxblood burgundy
  0x3f4c59, // steel denim
  0x7c5c3e, // desert espresso
  0x365954, // seafoam pine
  0xa88a64, // camel linen
];
const VIP_SUIT_COLORS = [0x11141a, 0x162033, 0x1c1e24, 0x262124, 0x0f172a];
const PANTS_COLORS = [0x1a202c, 0x262a33, 0x2d3748, 0x1c1917, 0x4b4237, 0x3b4859];
const SKIN_COLORS = [0xf2c9ac, 0xdeb08c, 0xc78f65, 0xa16b47, 0x7a4b30, 0xebd3bf];
const HAIR_COLORS = [0x161414, 0x2e1f16, 0x4a3121, 0x6b4b32, 0x222024, 0x524c48];

const STATION_PRESETS: Record<StationId, { pos: [number, number, number]; yaw: number; pitch: number }> = {
  counter: { pos: [-1.85, 1.66, -0.35], yaw: Math.PI, pitch: -0.14 },
  grill: { pos: [-2.85, 1.66, -3.5], yaw: 0, pitch: -0.22 },
  fryer: { pos: [-0.65, 1.66, -3.5], yaw: 0, pitch: -0.22 },
  prep: { pos: [-1.12, 1.66, -1.05], yaw: 0, pitch: -0.25 },
  drinks: { pos: [-3.05, 1.66, -0.85], yaw: Math.PI * 0.5, pitch: -0.15 },
  storefront: { pos: [0.0, 3.25, 18.2], yaw: 0, pitch: 0.04 },
  loft: { pos: [1.85, 5.91, 0.25], yaw: Math.PI * 0.32, pitch: -0.1 },
  storage: { pos: [1.25, 1.66, -6.2], yaw: 0.55, pitch: -0.15 },
};

const STAIR_STRINGER_GUARD: AABB = { minX: 3.12, maxX: 3.34, minZ: 0.55, maxZ: 4.65 };
const UNDER_STAIR_WALL_BOX: AABB = { minX: 3.18, maxX: 4.72, minZ: 0.42, maxZ: 0.68 };

const COLLISION_BOXES: AABB[] = [
  // Front Order & Pickup Counter (X = -4.58..+1.24, Z = 0.20..1.10; staff gate X = +1.26..+2.28 walkable)
  { minX: -4.62, maxX: 1.26, minZ: 0.2, maxZ: 1.1 },
  // Under-Stair Divider Wall + Arched Mirror (X = 3.18..4.72, Z = 0.42..0.68) & Sealed Extension to Back Kitchen Divider
  UNDER_STAIR_WALL_BOX,
  { minX: 2.38, maxX: 3.22, minZ: 0.42, maxZ: 0.68 },
  // Concrete Structural Pillar beside Right Staircase (X = 3.16, Z = 2.85)
  { minX: 2.96, maxX: 3.36, minZ: 2.65, maxZ: 3.05 },
  // Left-Wall Concrete High Bar + 6 Alternating Stools (Z = 1.65..7.65)
  { minX: -4.68, maxX: -3.62, minZ: 1.62, maxZ: 7.68 },
  // Inner-End Dracaena Plant next to Pickup Counter (X = -4.24, Z = 1.38)
  { minX: -4.55, maxX: -3.95, minZ: 1.14, maxZ: 1.62 },
  // Front-Right Potted Ficus Tree (X = 3.86, Z = 7.15)
  { minX: 3.52, maxX: 4.22, minZ: 6.8, maxZ: 7.5 },
  // Front Kitchen Centered Stainless Prep Island (X = -1.12, Z = -2.00)
  { minX: -2.74, maxX: 0.5, minZ: -2.42, maxZ: -1.58 },
  // Back Kitchen Partition Wall closed cleanly down to gate post (X = 2.36, Z = -3.45..+0.72) & Front Alcove Return
  { minX: 2.24, maxX: 2.48, minZ: -3.48, maxZ: 0.74 },
  { minX: 2.34, maxX: 3.52, minZ: -0.46, maxZ: -0.24 },
  // Front Kitchen Trash Bin & Fire Extinguisher Stand along Divider (X = 2.04, Z = -2.95..-2.35)
  { minX: 1.8, maxX: 2.28, minZ: -3.22, maxZ: -2.14 },
  // Front Kitchen Back-Wall 6-Zone Grill (X = -2.85, Z = -4.62) & 4-Vat Deep Fryer (X = -0.65, Z = -4.62)
  { minX: -4.0, maxX: -1.7, minZ: -5.08, maxZ: -4.14 },
  { minX: -1.62, maxX: 0.32, minZ: -5.08, maxZ: -4.16 },
  // Front Kitchen Left Row (Pepsi Beverage Fridge & Compact Cold Fridge/Bun Rack)
  { minX: -4.62, maxX: -3.68, minZ: -2.85, maxZ: 0.05 },
  // Back Kitchen Right-Wall Lineup: Water Dispenser, Black Trash Bin, Commercial Double Wash Sink, Centra Fridge & Prep Table
  { minX: 4.04, maxX: 4.62, minZ: -5.14, maxZ: -4.7 },
  { minX: 4.0, maxX: 4.62, minZ: -4.52, maxZ: -3.94 },
  { minX: 3.92, maxX: 4.62, minZ: -3.76, maxZ: -2.14 },
  { minX: 3.9, maxX: 4.62, minZ: -2.04, maxZ: -1.32 },
  { minX: 4.0, maxX: 4.62, minZ: -1.27, maxZ: -0.57 },
  // Back Kitchen Divider Wall Opposite Lineup: Wire Rack, Utility Bucket & Chest Freezer (leaves X = 2.95..3.90 walkable)
  { minX: 2.42, maxX: 2.95, minZ: -3.58, maxZ: -1.26 },
  // Back Office (مكتب) Partition Wall at Z = -5.30 (rear corridor open X > +2.83)
  { minX: -4.72, maxX: 2.84, minZ: -5.42, maxZ: -5.18 },
  // Office East Wall around Open Doorway (Z = -6.70..-5.55 open)
  { minX: 2.7, maxX: 2.94, minZ: -8.65, maxZ: -6.7 },
  { minX: 2.7, maxX: 2.94, minZ: -5.58, maxZ: -5.28 },
  // Ground-Floor Back Wall split for Back-Right Emergency Exit (X = +3.05..+4.35 open)
  { minX: -4.85, maxX: 3.05, minZ: -8.78, maxZ: -8.46 },
  { minX: 4.35, maxX: 4.85, minZ: -8.78, maxZ: -8.46 },
  // Office Interior Furniture: Desk + Swivel Chair, Round Table + Guest Chair, Back Storage Racks/Cooler
  { minX: -4.26, maxX: -2.8, minZ: -7.88, maxZ: -6.22 },
  { minX: -2.48, maxX: -1.76, minZ: -7.4, maxZ: -6.08 },
  { minX: -4.35, maxX: 2.42, minZ: -8.52, maxZ: -7.84 },
  // Rear Loading Apron Flanking Bollards, Dumpster, Signpost, Streetlamps & Rear Parked Cars (including Player Blue SUV)
  { minX: 2.28, maxX: 2.62, minZ: -11.02, maxZ: -10.68 },
  { minX: 4.78, maxX: 5.12, minZ: -11.02, maxZ: -10.68 },
  { minX: -4.2, maxX: -2.2, minZ: -10.4, maxZ: -9.1 },
  { minX: 5.9, maxX: 6.6, minZ: -12.3, maxZ: -11.7 },
  { minX: -7.5, maxX: -6.9, minZ: -18.8, maxZ: -18.2 },
  { minX: 6.9, maxX: 7.5, minZ: -18.8, maxZ: -18.2 },
  { minX: -5.65, maxX: -3.35, minZ: -17.1, maxZ: -12.5 },
  { minX: 0.35, maxX: 2.65, minZ: -17.1, maxZ: -12.5 },
  { minX: -9.75, maxX: -5.25, minZ: -23.55, maxZ: -21.25 },
  // Exterior Classical Column Pedestals (storefrontZ = 8.2, X = ±4.65)
  { minX: -5.18, maxX: -4.12, minZ: 7.78, maxZ: 8.75 },
  { minX: 4.12, maxX: 5.18, minZ: 7.78, maxZ: 8.75 },
  // Exterior Sidewalk Bistro Patio Tables (storefrontZ + 1.15 = 9.35, X = ±2.95)
  { minX: -3.65, maxX: -2.25, minZ: 8.8, maxZ: 9.95 },
  { minX: 2.25, maxX: 3.65, minZ: 8.8, maxZ: 9.95 },
  // Naseem Square Delivery Scooters & 11 Colonnade Bay Patios
  { minX: -6.85, maxX: -5.65, minZ: 10.55, maxZ: 12.25 },
  { minX: -62.2, maxX: -60.8, minZ: 9.8, maxZ: 13.0 },
  { minX: -55.2, maxX: -50.8, minZ: 8.9, maxZ: 10.0 },
  { minX: -44.9, maxX: -40.5, minZ: 8.9, maxZ: 10.0 },
  { minX: -34.6, maxX: -30.2, minZ: 8.9, maxZ: 10.0 },
  { minX: -24.3, maxX: -19.9, minZ: 8.9, maxZ: 10.0 },
  { minX: -15.5, maxX: -7.5, minZ: 8.9, maxZ: 10.0 },
  { minX: 7.2, maxX: 15.0, minZ: 8.9, maxZ: 10.0 },
  { minX: 19.9, maxX: 24.3, minZ: 8.9, maxZ: 10.0 },
  { minX: 30.2, maxX: 34.6, minZ: 8.9, maxZ: 10.0 },
  { minX: 40.5, maxX: 44.9, minZ: 8.9, maxZ: 10.0 },
  { minX: 50.8, maxX: 55.2, minZ: 8.9, maxZ: 10.0 },
  // Expanded Front Curbside Drop-Off Bollards & Customer Parking Lot (X = -24.5..+24.5, Z = 17.8..47.5)
  { minX: -4.45, maxX: -3.95, minZ: 13.5, maxZ: 13.95 },
  { minX: 3.95, maxX: 4.45, minZ: 13.5, maxZ: 13.95 },
  { minX: 8.05, maxX: 8.75, minZ: 18.45, maxZ: 19.15 },
  // Center Median Curb Island (X = -21.4..+21.4, Z = 35.2..35.8)
  { minX: -21.5, maxX: 21.5, minZ: 35.15, maxZ: 35.85 },
  // Row 1 Parked Cars (Z = 18.8..23.4)
  { minX: -22.1, maxX: -19.9, minZ: 18.8, maxZ: 23.4 },
  { minX: -16.1, maxX: -13.9, minZ: 18.8, maxZ: 23.4 },
  { minX: -13.1, maxX: -10.9, minZ: 18.8, maxZ: 23.4 },
  { minX: -7.1, maxX: -4.9, minZ: 18.8, maxZ: 23.4 },
  { minX: 4.9, maxX: 7.1, minZ: 18.8, maxZ: 23.4 },
  { minX: 13.9, maxX: 16.1, minZ: 18.8, maxZ: 23.4 },
  { minX: 19.9, maxX: 22.1, minZ: 18.8, maxZ: 23.4 },
  // Row 2 Parked Cars (Z = 30.4..35.0)
  { minX: -17.6, maxX: -15.4, minZ: 30.4, maxZ: 35.0 },
  { minX: -11.6, maxX: -9.4, minZ: 30.4, maxZ: 35.0 },
  { minX: -2.6, maxX: -0.4, minZ: 30.4, maxZ: 35.0 },
  { minX: 6.4, maxX: 8.6, minZ: 30.4, maxZ: 35.0 },
  { minX: 15.4, maxX: 17.6, minZ: 30.4, maxZ: 35.0 },
  // Row 3 Parked Cars (Z = 36.0..40.6)
  { minX: -14.6, maxX: -12.4, minZ: 36.0, maxZ: 40.6 },
  { minX: 3.4, maxX: 5.6, minZ: 36.0, maxZ: 40.6 },
  // West Parking Lot Cars (X = -70.8)
  { minX: -73.0, maxX: -68.6, minZ: 15.0, maxZ: 17.2 },
  { minX: -73.0, maxX: -68.6, minZ: 19.2, maxZ: 21.4 },
  { minX: -73.0, maxX: -68.6, minZ: 23.4, maxZ: 25.6 },
  { minX: -73.0, maxX: -68.6, minZ: 31.8, maxZ: 34.0 },
  { minX: -73.0, maxX: -68.6, minZ: 36.0, maxZ: 38.2 },
  // East Oasis Pergola Bistro Tables
  { minX: 66.8, maxX: 68.2, minZ: 25.0, maxZ: 26.2 },
  { minX: 66.8, maxX: 68.2, minZ: 28.0, maxZ: 29.2 },
  { minX: 66.8, maxX: 68.2, minZ: 31.0, maxZ: 32.2 },
  // Boulevard, Parking Perimeter & Park Palm Planters
  { minX: -55.8, maxX: -54.2, minZ: 11.4, maxZ: 13.0 },
  { minX: -35.8, maxX: -34.2, minZ: 11.4, maxZ: 13.0 },
  { minX: -17.2, maxX: -15.6, minZ: 11.4, maxZ: 13.0 },
  { minX: 15.6, maxX: 17.2, minZ: 11.4, maxZ: 13.0 },
  { minX: 34.2, maxX: 35.8, minZ: 11.4, maxZ: 13.0 },
  { minX: 54.2, maxX: 55.8, minZ: 11.4, maxZ: 13.0 },
  { minX: -26.6, maxX: -25.0, minZ: 18.7, maxZ: 20.3 },
  { minX: -26.6, maxX: -25.0, minZ: 29.2, maxZ: 30.8 },
  { minX: -26.6, maxX: -25.0, minZ: 41.2, maxZ: 42.8 },
  { minX: 25.0, maxX: 26.6, minZ: 18.7, maxZ: 20.3 },
  { minX: 25.0, maxX: 26.6, minZ: 29.2, maxZ: 30.8 },
  { minX: 25.0, maxX: 26.6, minZ: 41.2, maxZ: 42.8 },
  { minX: -62.3, maxX: -60.7, minZ: 27.2, maxZ: 28.8 },
  { minX: -62.3, maxX: -60.7, minZ: 41.2, maxZ: 42.8 },
  { minX: 61.2, maxX: 62.8, minZ: 18.7, maxZ: 20.3 },
  { minX: 71.7, maxX: 73.3, minZ: 18.7, maxZ: 20.3 },
  { minX: 61.2, maxX: 62.8, minZ: 37.7, maxZ: 39.3 },
  { minX: 71.7, maxX: 73.3, minZ: 37.7, maxZ: 39.3 },
  // Highway Guardrails & Center Concrete Jersey Barrier (Z = 53.5..78.5)
  { minX: -140, maxX: 140, minZ: 53.25, maxZ: 53.65 },
  { minX: -145, maxX: 145, minZ: 65.45, maxZ: 66.55 },
  { minX: -140, maxX: 140, minZ: 78.35, maxZ: 78.75 },
  // Right Staircase side stringer guard (must remain inspectable above Y=2.6)
  STAIR_STRINGER_GUARD,
];

const FLOOR2_COLLISION_BOXES: AABB[] = [
  // Front Mezzanine Balcony Railing (Z = +3.10) + Stairwell Side Guard (X = +3.18)
  { minX: -4.62, maxX: 3.25, minZ: 3.0, maxZ: 3.2 },
  { minX: 3.08, maxX: 3.28, minZ: 0.55, maxZ: 3.15 },
  // Concrete Structural Pillar beside Right Staircase (X = 3.16, Z = 2.85)
  { minX: 2.96, maxX: 3.36, minZ: 2.65, maxZ: 3.05 },
  // Front Balcony Greenery Planters
  { minX: -4.55, maxX: -3.9, minZ: 2.35, maxZ: 3.0 },
  { minX: 2.4, maxX: 3.02, minZ: 2.35, maxZ: 3.0 },
  // Top-Right Restroom Enclosure Partition Walls (X = +2.82, Front Entrance Open Doorway X = 2.94..3.94, Z = -4.66)
  { minX: 2.74, maxX: 2.9, minZ: -8.62, maxZ: -4.56 },
  { minX: 3.93, maxX: 4.68, minZ: -4.76, maxZ: -4.56 },
  // Restroom Right-Wall 3-Basin Quartz Vanity Counter (X = 4.26, Z = -6.70..-5.00)
  { minX: 3.96, maxX: 4.6, minZ: -6.75, maxZ: -4.96 },
  // Restroom Rear WC Stall Wall, Ceramic Toilet & Corner Plant
  { minX: 3.84, maxX: 4.62, minZ: -7.02, maxZ: -6.88 },
  { minX: 3.15, maxX: 3.72, minZ: -8.45, maxZ: -7.8 },
  { minX: 4.0, maxX: 4.55, minZ: -8.45, maxZ: -7.85 },
  // Restroom Entrance Corridor Props (Rolling Towel Cart, Palm Pot, Folding Privacy Screen/Ladder/Bin)
  { minX: 2.1, maxX: 2.58, minZ: -5.32, maxZ: -4.6 },
  { minX: 3.77, maxX: 4.19, minZ: -4.43, maxZ: -4.01 },
  { minX: 4.08, maxX: 4.64, minZ: -4.46, maxZ: -2.9 },
  // Back Concrete & Burgundy Leather Banquette Sofas + Center Flowering Pot (Z = -8.12)
  { minX: -4.46, maxX: -1.44, minZ: -8.5, maxZ: -7.74 },
  { minX: -1.25, maxX: -0.65, minZ: -8.36, maxZ: -7.76 },
  { minX: -0.46, maxX: 2.56, minZ: -8.5, maxZ: -7.74 },
  // 2 Concrete-Top Banquette Tables (Z = -7.22)
  { minX: -3.8, maxX: -2.1, minZ: -7.58, maxZ: -6.86 },
  { minX: 0.2, maxX: 1.9, minZ: -7.58, maxZ: -6.86 },
  // 4 Diagonal (45°) Square Dining Tables (0.98m x 0.98m)
  { minX: -3.3, maxX: -2.0, minZ: -4.8, maxZ: -3.5 },
  { minX: -3.3, maxX: -2.0, minZ: -2.1, maxZ: -0.8 },
  { minX: -3.3, maxX: -2.0, minZ: 0.7, maxZ: 2.0 },
  { minX: 0.5, maxX: 1.8, minZ: 0.7, maxZ: 2.0 },
];

export class ArbishEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: GameHudSnapshot) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private composer: EffectComposer | null = null;
  private cinematicPass: ShaderPass | null = null;
  private flashlightSpot: THREE.SpotLight | null = null;
  private isSoftwareGl = false;
  private isMobileDevice = false;
  private maxAnisotropy = 4;

  private building!: BuildingRefs;
  private kitchen!: KitchenAndDiningRefs;
  private staticInteractiveMeshes: THREE.Object3D[] = [];
  private raycastTargets: THREE.Object3D[] = [];
  private handMount = new THREE.Group();
  private handItemMesh: THREE.Group | null = null;
  private fpSleeveGroup = new THREE.Group();
  private fpSleeveMat!: THREE.MeshStandardMaterial;
  private fpCuffTrimMat!: THREE.MeshStandardMaterial;
  private fpCuffTrimMesh!: THREE.Mesh;
  private localPlayerName = 'Chef';
  private localUniformColor = DEFAULT_UNIFORM_COLOR;
  private localPantsColor = DEFAULT_PANTS_COLOR;
  private localPlayerRole: PlayerRoleId = DEFAULT_PLAYER_ROLE;
  private localApronStyle: ApronStyleId = loadApronStyle();
  private localCapStyle: CapStyleId = loadCapStyle();
  private localCustomClothesUrl: string | null = null;
  private localCustomAvatarFace: string | null = null;
  private localCustomAvatarBody: string | null = null;
  private localIsOwner = false;
  private localBodyRig: RemotePlayerRig | null = null;
  private localBodyHeldItem: HandItemType | null = null;
  private localBodyHeldMesh: THREE.Group | null = null;
  private freeCamAnchorPos = new THREE.Vector3(0, 0, 0);
  private freeCamAnchorYaw = 0;
  private gameSettings: GameSettings = loadGameSettings();
  private currentLanguage: Language = 'en';
  private sheruThemeExpiryCheckTimer = 0;
  private graphicsQuality: GraphicsQualityMode = loadGraphicsQuality();
  private lastHudDigest = '';

  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Player & Camera State
  private playerPos = new THREE.Vector3(0, 3.25, 18.2);
  private targetPlayerPos = new THREE.Vector3(0, 3.25, 18.2);
  private playerFloor: 1 | 2 = 1;
  private yaw = 0;
  private pitch = 0.04;
  private targetYaw = 0;
  private targetPitch = 0.04;
  private autoMoveActive = false;
  private activeStation: StationId | null = null;
  private freeCam = false;
  private thirdPersonCam = this.gameSettings.defaultThirdPerson;
  private flashlightOn = false;
  private cruiseWalk = false;
  private activeEmote: 'wave' | 'thumbs-up' | 'cheer' | null = null;
  private emoteTimer = 0;
  private emoteIndex = 0;
  private freeMouseLook = false;
  private speedBoost = false;
  private sprintToggle = false;
  private crouchToggle = false;
  private focusZoomToggle = false;
  private freezeClock = false;
  private godMode = false;
  private afkMode = false;
  private flyMode = false;
  private noclip = false;
  private superSpeed = false;
  private superJump = false;
  private brightLights = false;
  private neonOverdrive = false;
  private freezeCustomers = false;
  private infinitePatience = false;
  private weatherLocked = false;
  private partyLights = false;
  private lowGravity = false;
  private adminSpeedMult = 1;
  private perfSlowTimer = 0;
  private frozenByAdmin = false;
  private mutedByAdmin = false;
  private playerVelocityY = 0;
  private prevAirborne = false;
  private landingDip = 0;
  private moveVelX = 0;
  private moveVelZ = 0;
  private cameraRoll = 0;
  private lastNightFactor = 0.35;
  private autoServeMode = false;
  private infiniteSupplies = false;
  private doublePayoutMode = false;
  private turboKitchen = false;
  private autoServeTimer = 0;
  private stepAccumulator = 0;
  private targetFov = this.gameSettings.cameraBaseFov;
  private remotePlayers = new Map<string, RemotePlayerActor>();
  private localOnlinePlayerId: string | null = null;
  private sharedSyncVersion = 0;
  private onlinePartyPlayerCount = 1;
  private soloRunActive = true;
  private soloBurgersServedThisRun = 0;
  private solo100CouponAwardedThisRun = false;

  // Input State
  private keys: Record<string, boolean> = {};
  private isDragging = false;
  private dragMoved = false;
  private dragDistance = 0;
  private activeLookPointerId: number | null = null;
  private activeLookPointerType = 'mouse';
  private lastPointerX = 0;
  private lastPointerY = 0;
  private lastFreeX: number | null = null;
  private lastFreeY: number | null = null;
  private hoverPointerX = 0;
  private hoverPointerY = 0;
  private hasMouseMoved = false;
  private lastHoverCheck = 0;
  private hoveredTarget: InteractiveTarget | null = null;
  private isPointerLocked = false;

  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private kitchenFill!: THREE.PointLight;
  private diningFill!: THREE.PointLight;
  private loftFill!: THREE.PointLight;
  private atriumFill!: THREE.PointLight;
  private bathroomFill!: THREE.PointLight;
  private facadeRedLight!: THREE.PointLight;
  private facadeBlueLight!: THREE.PointLight;
  private facadeRedSpot!: THREE.SpotLight;
  private facadeBlueSpot!: THREE.SpotLight;
  private sidewalkRedLight!: THREE.PointLight;
  private sidewalkBlueLight!: THREE.PointLight;
  private kitchenRearFill!: THREE.PointLight;
  private storageFill!: THREE.PointLight;
  private loftRedLeft!: THREE.PointLight;
  private westHubLight!: THREE.PointLight;
  private eastParkLight!: THREE.PointLight;
  private overlookLight!: THREE.PointLight;
  private homeLivingLight!: THREE.PointLight;
  private homeBedroomLight!: THREE.PointLight;
  private secondaryLights: THREE.Object3D[] = [];
  private mobileCoreSecondaryLights: THREE.Object3D[] = [];

  // Dynamic Weather State
  private weather: WeatherType = 'sunny';
  private weatherTimer = 46;
  private cloudFactor = 0;
  private rainFactor = 0;

  // Gameplay State
  private phase: 'title' | 'playing' | 'shift-end' | 'game-complete' = 'title';
  private shiftNumber = 1;
  private shiftDuration = 180;
  private shiftTimeLeft = 180;
  private closingOvertimeNotified = false;
  private overtimeActive = false;
  private overtimeTimeLeft = 0;
  private shiftFailed = false;
  private unlimitedShiftMode = false;
  private unlimitedElapsed = 0;
  private money = 0;
  private tips = 0;
  private ordersServed = 0;
  private shiftOrdersServed = 0;
  private shiftOrderTarget = 4;
  private shiftItemCounts: Partial<Record<MenuItemId, number>> = {};
  private lastShiftCreditsEarned = 0;
  private ordersMissed = 0;
  private streak = 0;
  private bestStreak = 0;
  private rating = 5.0;
  private customerReviews: CustomerReview[] = [];
  private reviewSeq = 0;
  private reviewStarsSum = 0;
  private reviewStarsCount = 0;
  private totalReviewsCount = 0;
  private familySeq = 0;
  private tutorialMode = false;
  private tutorialStep = 0;
  private tutorialWalkInServed = false;
  private tutorialOnlineDispatched = false;
  private tutorialDrinkServed = false;
  private tutorialAfkToggled = false;
  private dailyChallenge: DailyChallengeSnapshot = {
    id: 'burgers-rush',
    progress: 0,
    target: 5,
    timeLeft: 120,
    timeLimit: 120,
    reward: 45,
    status: 'active',
    completedCount: 0,
  };
  private dailyChallengeCooldown = 0;
  private careerStats: CareerStats = this.loadCareerStats();
  private dailyMission: DailyMissionSnapshot = this.loadOrAssignDailyMission();
  private dailyMissionAnnouncedThisSession = false;
  private dispatchBagAnim = 0;
  private heldItem: HandItemType | null = null;
  private nextTicketId = 101;
  private spawnTimer = 2.0;

  private grillSlots: GrillSlotState[] = Array.from({ length: 6 }, () => ({
    state: 'empty',
    timer: 0,
    warned: false,
    mesh: null,
  }));
  private bunToaster: BunToasterState = { state: 'empty', timer: 0, mesh: null };
  private fryerSlots: FryerSlotState[] = [
    { kind: 'fries', state: 'idle', timer: 0, warned: false },
    { kind: 'chicken', state: 'idle', timer: 0, warned: false },
    { kind: 'sides', state: 'idle', timer: 0, warned: false },
    { kind: 'fries', state: 'idle', timer: 0, warned: false },
  ];
  private drinkState: DrinkState = { state: 'empty', flavor: 'Cola', timer: 0 };
  private assemblyLayers: IngredientId[] = [];
  private assemblyMeshes: THREE.Group[] = [];
  private customers: CustomerActor[] = [];
  private onlineCouriers: OnlineCourierActor[] = [];
  private onlineOrders: OnlineOrder[] = [];
  private onlineOrdersEnabled = true;
  private playableVersion: PlayableGameVersionId = LATEST_GAME_VERSION;
  private onlineSpawnTimer = 5.0;
  private onlineDispatched = 0;
  private ticketSlipMeshes: Map<number, THREE.Mesh> = new Map();
  private isRushShift = false;
  private activeRandomEvent: {
    id: RandomEventId;
    timeLeft: number;
    duration: number;
  } | null = null;
  private randomEventNextTimer = 0;
  private shiftDepartureReady = false;
  private shiftDepartureReason: 'quota' | 'time' = 'quota';
  private boardingCarTimer = 0;
  private drivingCar = false;
  private carSpeed = 0;
  private carHeading = Math.PI;
  private carSteerAngle = 0;
  private carBodyRoll = 0;
  private carBodyPitch = 0;
  private carHeadlightsOn = false;
  private carCamOrbitYaw = 0;
  private carHornCooldown = 0;
  private carBumpCooldown = 0;
  private ridingBike = false;
  private bikeSpeed = 0;
  private bikeHeading = Math.PI * 0.34;
  private bikeBodyRoll = 0;
  private bikeBodyPitch = 0;
  private bikeHeadlightsOn = false;
  private bikeCamOrbitYaw = 0;
  private bikeHornCooldown = 0;
  private bikeBumpCooldown = 0;
  private riderDeliveriesCompleted = 0;
  private driveHomePhase: DriveHomePhase = 'none';
  private sleepTimer = 0;
  private pendingNextShiftNumber = 2;
  private pendingNextUnlimited = false;
  private homeDoorOpenAmount = 0;
  private driveHomeArrivalNoticeShown = false;
  private lastRandomEventId: RandomEventId | null = null;
  private shift5BusinessmanSpawned = false;
  private shift5BusinessmanDelayTimer = 0;
  private businessmanDealCompletedThisShift = false;
  private completedBusinessmanSnapshot: BusinessmanDealSnapshot | null = null;
  private sheruShift25Spawned = false;
  private sheruShift25DelayTimer = 0;
  private soldToSheruBhai = false;
  private restaurantBrandMode: 'arbish' | 'sheru' = 'arbish';
  private arbishFacadeTex: THREE.Texture | null = null;
  private arbishFacadeEmissiveTex: THREE.Texture | null = null;
  private arbishBladeTex: THREE.Texture | null = null;
  private sheruFacadeTex: THREE.CanvasTexture | null = null;
  private sheruFacadeEmissiveTex: THREE.CanvasTexture | null = null;
  private sheruBladeTex: THREE.CanvasTexture | null = null;
  private sheruTakeoverFlashTimer = 0;
  private sheruEntourage: {
    sheruRig: CustomerRig;
    guardLeftRig: CustomerRig;
    guardRightRig: CustomerRig;
    phase: SheruBhaiPhase;
    cutsceneTimer: number;
    cutsceneStep: number;
    decision: 'pending' | 'accepted' | 'declined';
    songActive: boolean;
    doorTriggered: boolean;
    exitTimer: number;
  } | null = null;
  private sheruResident: {
    sheruRig: CustomerRig;
    guardLeftRig: CustomerRig;
    guardRightRig: CustomerRig;
    assistTimer: number;
    serveCycle: number;
    phase: number;
  } | null = null;
  private sheruFarewellOriginPhase: 'title' | 'shift-end' | null = null;
  private onThemeChangeCallback: ((theme: FestivalThemeId) => void) | null = null;
  private lastAnasInspectionShift = 0;
  private anasInspector: {
    rig: CustomerRig;
    shiftMilestone: number;
    phase: AnasInspectionPhase;
    checkpointId: AnasInspectionCheckpointId;
    waypoints: Array<{
      x: number;
      y: number;
      z: number;
      checkpointId: AnasInspectionCheckpointId;
      pause?: number;
    }>;
    waypointIndex: number;
    pauseTimer: number;
    verdictTimer: number;
    ratingAwarded: boolean;
    fastForward: boolean;
    frontDoorTriggered: boolean;
    counterGateTriggered: boolean;
    backExitTriggered: boolean;
    snapshot: AnasInspectionSnapshot;
    pendingDepartureReason: 'quota' | 'time' | null;
  } | null = null;

  private anasStaffGreetNotified = false;

  private hiredWorkers: Set<WorkerRole> = new Set();
  private workerActors: Array<{
    role: WorkerRole;
    rig: CustomerRig;
    basePos: THREE.Vector3;
    baseYaw: number;
    phase: number;
    cleanAnimTimer?: number;
    cleanBroomMesh?: THREE.Group;
    respectSprite?: THREE.Sprite;
    respectMode?: 'anas' | 'boss' | null;
    respectText?: string;
    respectSpeechTimer?: number;
    workTargetPos?: THREE.Vector3;
    workTargetYaw?: number;
    workTaskTimer?: number;
    workTaskLabel?: string;
    workLabelTimer?: number;
    walkPhase?: number;
    patrolTimer?: number;
  }> = [];
  private workerPrepTimer = 0;
  private workerGrillTimer = 0;
  private workerRiderTimer = 0;
  private workerFryTimer = 0;
  private workerBaristaTimer = 0;
  private workerSupplyTimer = 0;
  private workerAlaminCleanTimer = 0;
  private workerHarrisCleanTimer = 0;
  private workerHostCleanTimer = 0;
  private workerPrepCleanTimer = 0;
  private workerVipCleanTimer = 0;
  private workerVipTimer = 0;
  private workerVipRiderTimer = 0;
  private afkWalkInTimer = 0;
  private afkOnlineTimer = 0;
  private playerCarConfig: PlayerCarConfig = loadPlayerCarConfig();
  private deliveryBikeConfig: DeliveryBikeConfig = loadDeliveryBikeConfig();
  private bossMode = false;

  private stock: SupplyStock = {
    buns: 12,
    cheese: 14,
    patties: 12,
    chicken: 10,
    fries: 12,
    sides: 10,
    veggies: 14,
    sauces: 16,
    drinks: 14,
  };
  private mobileMoveX = 0;
  private mobileMoveZ = 0;
  private onOpenSupplyMarket: (() => void) | null = null;
  private onToggleGuideCallback: (() => void) | null = null;
  private onToggleConsoleMenuCallback: (() => void) | null = null;
  private onOpenCarCustomizeCallback: (() => void) | null = null;
  private onOpenBikeCustomizeCallback: (() => void) | null = null;
  private onOpenBossDeskCallback: (() => void) | null = null;
  private onOpenCompetitorsCallback: ((focusId?: NeighborRestaurantId) => void) | null = null;
  private activeNeighborBuff: NeighborBuffState | null = null;
  private currentNeighborRestaurantId: NeighborRestaurantId | null = null;
  private currentNearbyNeighborCounterId: NeighborRestaurantId | null = null;
  private isConsoleBrowser = false;

  // Gamepad / PS5 DualSense / Accessories State
  private controllerSettings: ControllerSettings = loadControllerSettings();
  private controllerInputPaused = false;
  private controllerMoveX = 0;
  private controllerMoveZ = 0;
  private controllerLookX = 0;
  private controllerLookY = 0;
  private controllerZoomHeld = false;
  private controllerAscendHeld = false;
  private controllerDescendHeld = false;
  private controllerConnectedCount = 0;
  private primaryControllerName: string | null = null;
  private primaryControllerPromptStyle: 'ps5' | 'xbox' | 'generic' = 'ps5';
  private prevGamepadButtons = new Map<number, boolean[]>();

  private doorOpenAmount = 0;
  private counterGateOpenAmount = 0;
  private bathroomDoorOpenAmount = 0;
  private storageExitOpenAmount = 0;
  private dropOffPhase: 'idle' | 'approaching' | 'stopped' | 'departing' = 'idle';
  private dropOffTimer = 0;
  private dropOffSpeed = 0;
  private dropOffTargetX = 0.2;
  private dropOffSpawnCount = 1;
  private dropOffSpawned = false;
  private steamPool: SteamParticle[] = [];
  private dustPool: SteamParticle[] = [];
  private sizzlePool: SteamParticle[] = [];
  private deliveryBeaconGroup!: THREE.Group;
  private deliveryBeaconArrow!: THREE.Mesh;
  private deliveryBeaconRing!: THREE.Mesh;
  private activeDeliveryRoute: DeliveryRouteSnapshot | null = null;
  private cachedGpsLandmarks: GpsLandmark[] | null = null;
  private trafficCrossings: Array<{
    id: string;
    label: string;
    x: number;
    z: number;
    phaseOffset: number;
    state: TrafficLightColor;
    timeLeft: number;
    redMats: THREE.MeshStandardMaterial[];
    yellowMats: THREE.MeshStandardMaterial[];
    greenMats: THREE.MeshStandardMaterial[];
    pedLightMat: THREE.MeshStandardMaterial;
    pedestrians: Array<{
      rig: ReturnType<typeof buildCustomerRig>;
      laneOffsetX: number;
      zMin: number;
      zMax: number;
      progress: number;
      dir: 1 | -1;
      walking: boolean;
      speed: number;
    }>;
    violationCooldown: number;
    safeStopCooldown: number;
    playerWaitedOnRed: boolean;
  }> = [];
  private trafficViolations = 0;
  private workerProgressMap: Map<WorkerRole, WorkerProgressState> = new Map();
  private workerProgressSaveTimer = 0;
  private tableMesses: TableMessEntry[] = [];
  private floorMesses: FloorMessEntry[] = [];
  private nextMessSeq = 1;
  private shiftCleanupsCount = 0;
  private broomSweepTimer = 0;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private heldTrayAccuracy = 100;
  private accuracySum = 0;
  private accuracyCount = 0;
  private serveBreakdownSeq = 0;
  private lastServeBreakdown: ServePayoutBreakdown | null = null;
  private lastServeBreakdownTimer = 0;
  private hudSyncTimer = 0;
  private dynamicDprScale = 1.0;
  private perfSampleAccum = 0;
  private perfSampleFrames = 0;
  private perfHighStreak = 0;
  private perfLowStreak = 0;
  private perfPostFxSuspended = false;
  private shadowFrameCounter = 0;

  // Hold-W 3s Auto-Sprint & Owner-Only Omni-Tool State
  private holdWTimer = 0;
  private holdWAutoSprinted = false;
  private omniToolActive = false;
  private omniToolMode: OmniToolMode = 'grab';
  private omniToolSpawnKind: OmniToolSpawnKind = 'burger';
  private omniDistance = 5.5;
  private omniGrabbedObj: THREE.Object3D | null = null;
  private omniGrabbedLabel: string | null = null;
  private omniUndoStack: Array<() => void> = [];
  private omniSpawnedProps: THREE.Object3D[] = [];
  private omniLaunchedProps: Array<{
    obj: THREE.Object3D;
    vx: number;
    vy: number;
    vz: number;
    rotSpeed: number;
    life: number;
  }> = [];
  private omniBeamLine: THREE.Line | null = null;
  private omniTargetRing: THREE.Mesh | null = null;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: GameHudSnapshot) => void,
    onOpenSupplyMarket?: () => void,
    onToggleGuide?: () => void,
    onToggleConsoleMenu?: () => void,
    onOpenCarCustomize?: () => void,
    onOpenBossDesk?: () => void
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onOpenSupplyMarket = onOpenSupplyMarket ?? null;
    this.onToggleGuideCallback = onToggleGuide ?? null;
    this.onToggleConsoleMenuCallback = onToggleConsoleMenu ?? null;
    this.onOpenCarCustomizeCallback = onOpenCarCustomize ?? null;
    this.onOpenBossDeskCallback = onOpenBossDesk ?? null;
    this.initScene();
    this.bindEvents();
    this.emitHud(true);
    this.tick();
  }

  public setOnOpenCompetitors(cb: ((focusId?: NeighborRestaurantId) => void) | null) {
    this.onOpenCompetitorsCallback = cb;
  }

  public setOnOpenBikeCustomize(cb: (() => void) | null) {
    this.onOpenBikeCustomizeCallback = cb;
  }

  public setOnThemeChange(cb: ((theme: FestivalThemeId) => void) | null) {
    this.onThemeChangeCallback = cb;
  }

  private detectSoftwareGl(): boolean {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initScene() {
    this.isSoftwareGl = this.detectSoftwareGl();
    this.isConsoleBrowser = detectConsolePlatform().isConsoleBrowser;
    this.isMobileDevice = !this.isConsoleBrowser && detectMobileOrTablet();

    if (this.isSoftwareGl) {
      this.graphicsQuality = 'performance';
    }
    const isPerf = this.graphicsQuality === 'performance';
    const isBal = this.graphicsQuality === 'balanced';
    setTextureQualityScale(
      isPerf ? (this.isMobileDevice ? 0.35 : 0.5) : isBal ? (this.isMobileDevice ? 0.6 : 0.75) : 1.0
    );

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !isPerf && !this.isMobileDevice && isBal,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(
      this.isSoftwareGl || isPerf
        ? 1
        : this.isMobileDevice
          ? Math.min(window.devicePixelRatio, isBal ? 1.05 : 1.25)
          : isBal
            ? Math.min(window.devicePixelRatio, 1.25)
            : this.isConsoleBrowser
              ? Math.min(window.devicePixelRatio, 1.35)
              : Math.min(window.devicePixelRatio, 1.5)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && !isPerf;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.shadowMap.type =
      isBal || this.isMobileDevice || this.isConsoleBrowser
        ? THREE.PCFShadowMap
        : THREE.PCFSoftShadowMap;
    this.maxAnisotropy = isPerf
      ? 1
      : isBal || this.isMobileDevice || this.isConsoleBrowser
        ? Math.min(this.renderer.capabilities.getMaxAnisotropy(), this.isMobileDevice ? 2 : 4)
        : Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);

    const canvas = this.renderer.domElement;
    canvas.style.touchAction = 'none';
    canvas.style.outline = 'none';
    canvas.tabIndex = 0;
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1320);
    this.scene.fog = new THREE.FogExp2(0x131a29, 0.0021);

    this.camera = new THREE.PerspectiveCamera(this.targetFov, width / height, 0.08, 1200);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Camera-mounted personal flashlight (kept at intensity 0 when off so no shader recompile stutter)
    this.flashlightSpot = new THREE.SpotLight(0xfff3d6, 0, 26, 0.44, 0.65, 1.35);
    this.flashlightSpot.position.set(0.18, -0.08, -0.1);
    this.flashlightSpot.target.position.set(0, -0.15, -10);
    this.camera.add(this.flashlightSpot);
    this.camera.add(this.flashlightSpot.target);

    // First-person held item mount attached to camera + subtle role-styled sleeve/cuff
    this.handMount.position.set(0.32, -0.28, -0.52);
    this.fpSleeveMat = new THREE.MeshStandardMaterial({
      color: this.localUniformColor,
      roughness: 0.72,
      metalness: 0.05,
    });
    this.fpCuffTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
      metalness: 0.14,
    });
    const fpSkinMat = new THREE.MeshStandardMaterial({
      color: 0xe0ac88,
      roughness: 0.68,
      metalness: 0.02,
    });
    const fpSleeveMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.058, 0.28, 12),
      this.fpSleeveMat
    );
    fpSleeveMesh.rotation.set(Math.PI * 0.44, 0, -0.2);
    fpSleeveMesh.position.set(0.055, -0.095, 0.185);
    this.fpSleeveGroup.add(fpSleeveMesh);

    this.fpCuffTrimMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.052, 0.032, 12),
      this.fpCuffTrimMat
    );
    this.fpCuffTrimMesh.rotation.set(Math.PI * 0.44, 0, -0.2);
    this.fpCuffTrimMesh.position.set(0.028, -0.068, 0.068);
    this.fpSleeveGroup.add(this.fpCuffTrimMesh);

    const fpWristHand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.04, 0.075, 10),
      fpSkinMat
    );
    fpWristHand.rotation.set(Math.PI * 0.44, 0, -0.2);
    fpWristHand.position.set(0.016, -0.055, 0.022);
    this.fpSleeveGroup.add(fpWristHand);

    this.fpSleeveGroup.visible = false;
    this.handMount.add(this.fpSleeveGroup);
    this.camera.add(this.handMount);
    this.refreshFirstPersonSleeveStyle();

    // Studio Environment Reflection (RoomEnvironment) generated lazily only outside Performance mode
    this.scene.environment = null;
    this.scene.environmentIntensity = isPerf ? 0.35 : isBal ? 0.58 : 0.68;
    if (!isPerf) {
      this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envRT.texture;
      this.pmremGenerator.dispose();
      this.pmremGenerator = null;
    }

    // Dynamic Day-Night Makkah Lighting Rig (only 1 shadow caster for speed)
    this.hemiLight = new THREE.HemisphereLight(0x96b8ee, 0x2b2017, isPerf ? 0.42 : 0.32);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffebd0, 0.78);
    this.keyLight.position.set(6, 12, 10);
    this.keyLight.castShadow = !this.isSoftwareGl && !isPerf;
    const shadowSize = isBal && this.isMobileDevice ? 512 : isBal || this.isMobileDevice ? 1024 : 1536;
    this.keyLight.shadow.mapSize.width = shadowSize;
    this.keyLight.shadow.mapSize.height = shadowSize;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 42;
    const d = 13;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.018;
    this.keyLight.shadow.radius = isBal || this.isMobileDevice ? 1.5 : 2.0;
    this.scene.add(this.keyLight);

    // Cool sky rim light from back-left (no shadow casting)
    this.rimLight = new THREE.DirectionalLight(0x82b2ff, 0.30);
    this.rimLight.position.set(-10, 9, -8);
    this.scene.add(this.rimLight);

    // Core interior & facade lights (always active across all quality modes)
    this.kitchenFill = new THREE.PointLight(0xffedd5, 0.56, 13, 1.5);
    this.kitchenFill.position.set(-0.4, 3.6, -2.5);
    this.scene.add(this.kitchenFill);

    this.diningFill = new THREE.PointLight(0xffe4b5, 0.44, 15, 1.45);
    this.diningFill.position.set(-0.2, 3.4, 4.2);
    this.scene.add(this.diningFill);

    this.facadeRedLight = new THREE.PointLight(0xff1e1e, 1.95, 16, 1.25);
    this.facadeRedLight.position.set(4.65, 4.6, 9.2);
    this.scene.add(this.facadeRedLight);

    // Secondary accent & outer plaza lights (detached from scene in Performance mode to keep PBR shader tiny)
    this.facadeBlueLight = new THREE.PointLight(0x3b68ff, 2.15, 16, 1.25);
    this.facadeBlueLight.position.set(-4.65, 4.6, 9.2);

    this.facadeBlueSpot = new THREE.SpotLight(0x3b82f6, 3.8, 12.5, 0.36, 0.72, 1.0);
    this.facadeBlueSpot.position.set(-4.65, 1.22, 8.7);
    this.facadeBlueSpot.target.position.set(-4.65, 8.1, 8.32);

    this.facadeRedSpot = new THREE.SpotLight(0xff2222, 3.8, 12.5, 0.36, 0.72, 1.0);
    this.facadeRedSpot.position.set(4.65, 1.22, 8.7);
    this.facadeRedSpot.target.position.set(4.65, 8.1, 8.32);

    this.sidewalkRedLight = new THREE.PointLight(0xff2626, 1.45, 12, 1.35);
    this.sidewalkRedLight.position.set(4.35, 1.6, 9.45);

    this.sidewalkBlueLight = new THREE.PointLight(0x3656ff, 1.45, 12, 1.35);
    this.sidewalkBlueLight.position.set(-4.35, 1.6, 9.45);

    this.loftFill = new THREE.PointLight(0xff2a2a, 0.95, 16, 1.35);
    this.loftFill.position.set(-0.3, 6.25, -2.4);

    this.loftRedLeft = new THREE.PointLight(0xef231a, 0.82, 13, 1.4);
    this.loftRedLeft.position.set(-3.1, 6.15, -3.2);

    this.atriumFill = new THREE.PointLight(0xffd699, 0.36, 14, 1.45);
    this.atriumFill.position.set(-0.1, 5.8, 4.1);

    this.kitchenRearFill = new THREE.PointLight(0xffedd5, 0.6, 13, 1.45);
    this.kitchenRearFill.position.set(2.0, 3.6, -3.6);

    this.storageFill = new THREE.PointLight(0xfff1d6, 0.95, 16, 1.3);
    this.storageFill.position.set(-0.6, 3.45, -7.0);

    this.bathroomFill = new THREE.PointLight(0xfffbeb, 0.7, 13, 1.4);
    this.bathroomFill.position.set(3.7, 6.85, -6.5);

    this.westHubLight = new THREE.PointLight(0xfde68a, 1.15, 28, 1.25);
    this.westHubLight.position.set(-64.5, 5.6, 22.0);

    this.eastParkLight = new THREE.PointLight(0xffd28a, 1.15, 28, 1.25);
    this.eastParkLight.position.set(67.5, 4.8, 28.5);

    this.overlookLight = new THREE.PointLight(0x38bdf8, 1.1, 32, 1.3);
    this.overlookLight.position.set(0, 5.2, 74.0);

    this.homeLivingLight = new THREE.PointLight(0xffedd5, 1.05, 18, 1.3);
    this.homeLivingLight.position.set(182.5, 3.1, 28.5);
    this.scene.add(this.homeLivingLight);

    this.homeBedroomLight = new THREE.PointLight(0xfde68a, 1.05, 16, 1.3);
    this.homeBedroomLight.position.set(191.5, 3.1, 28.5);
    this.scene.add(this.homeBedroomLight);

    this.secondaryLights = [
      this.facadeBlueLight,
      this.facadeBlueSpot,
      this.facadeBlueSpot.target,
      this.facadeRedSpot,
      this.facadeRedSpot.target,
      this.sidewalkRedLight,
      this.sidewalkBlueLight,
      this.loftFill,
      this.loftRedLeft,
      this.atriumFill,
      this.kitchenRearFill,
      this.storageFill,
      this.bathroomFill,
      this.westHubLight,
      this.eastParkLight,
      this.overlookLight,
    ];
    this.mobileCoreSecondaryLights = [
      this.loftFill,
      this.kitchenRearFill,
      this.storageFill,
      this.facadeBlueLight,
    ];

    // Build Arbish Bites Building + Kitchen + Steam Pool
    const isLightEnv = isPerf || this.isMobileDevice;
    this.building = buildArbishEnvironment(this.maxAnisotropy, this.isSoftwareGl, isLightEnv);
    this.building.playerCar.applyCarConfig(this.playerCarConfig);
    this.building.deliveryBikes.forEach((b) => b.applyBikeConfig(this.deliveryBikeConfig));
    this.scene.add(this.building.group);

    this.kitchen = buildKitchenAndDining(this.maxAnisotropy, isLightEnv);
    this.scene.add(this.kitchen.group);

    // Freeze static world matrices once so Three.js skips 1,500+ unnecessary matrix updates per frame
    const animatedRoots = new Set<THREE.Object3D>([
      this.building.leftDoorPivot,
      this.building.rightDoorPivot,
      this.building.bathroomDoorPivot,
      this.building.storageExitDoorPivot,
      this.building.sunDisc,
      this.building.moonDisc,
      this.building.cloudGroup,
      this.building.rainSystem,
      this.building.festivalParticleSystem,
      this.building.dropOffCar.group,
      this.building.playerCar.group,
      ...this.building.deliveryBikes.map((b) => b.group),
      this.building.homeDoorPivot,
      this.building.homeParkingBeacon,
      this.building.homeParkingArrow,
      this.building.homeBedBeacon,
      this.building.homeBedArrow,
      this.building.workParkingBeacon,
      this.building.workParkingArrow,
      this.kitchen.counterGatePivot,
      this.kitchen.assemblyAnchor,
      this.kitchen.ticketRailGroup,
      this.kitchen.onlineDeliveryBag,
      ...this.kitchen.fryerBaskets,
      ...this.kitchen.grillProgressBars,
      ...this.kitchen.fryerProgressBars,
      ...this.building.trafficCars.map((c) => c.group),
      ...this.building.neighborDoors.map((d) => d.pivot),
    ]);
    const freezeStaticSubtree = (obj: THREE.Object3D) => {
      if (animatedRoots.has(obj)) return;
      obj.updateMatrix();
      obj.matrixAutoUpdate = false;
      for (let i = 0; i < obj.children.length; i++) {
        freezeStaticSubtree(obj.children[i]);
      }
    };
    freezeStaticSubtree(this.building.group);
    freezeStaticSubtree(this.kitchen.group);

    // Collect static interactive meshes once for fast targeted raycasting (eliminates full-scene lag on mobile)
    this.staticInteractiveMeshes = [];
    const collectInteractive = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj.userData?.interactive) {
          this.staticInteractiveMeshes.push(obj);
        }
      });
    };
    collectInteractive(this.building.group);
    collectInteractive(this.kitchen.group);

    // Pre-allocate steam particle pool
    const steamGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const steamCount = isPerf || this.isMobileDevice ? 14 : 28;
    for (let i = 0; i < steamCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf4f4f5,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(steamGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.steamPool.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 1.2,
        vx: 0,
        vy: 0.45,
        vz: 0,
      });
    }

    // Pre-allocate sandy dust puff particle pool for customer footsteps & sweeping
    const dustGeo = new THREE.SphereGeometry(0.068, 7, 7);
    const dustCount = isPerf || this.isMobileDevice ? 14 : 26;
    for (let i = 0; i < dustCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xd8c3a5,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(dustGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.dustPool.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.75,
        vx: 0,
        vy: 0.3,
        vz: 0,
      });
    }

    // Pre-allocate sizzling golden spark pool for flat-top grill & deep fryers
    const sizzleGeo = new THREE.SphereGeometry(0.024, 5, 5);
    const sizzleCount = isPerf || this.isMobileDevice ? 10 : 18;
    for (let i = 0; i < sizzleCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfbbf24 : 0xf97316,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sizzleGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.sizzlePool.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.45,
        vx: 0,
        vy: 0.9,
        vz: 0,
      });
    }

    // Lightweight 3D Delivery Route Beacon (only visible while driving with an active delivery order)
    this.deliveryBeaconGroup = new THREE.Group();
    this.deliveryBeaconGroup.visible = false;
    const beaconRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.deliveryBeaconRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.6, 28),
      beaconRingMat
    );
    this.deliveryBeaconRing.rotation.x = -Math.PI / 2;
    this.deliveryBeaconRing.position.y = 0.08;
    this.deliveryBeaconGroup.add(this.deliveryBeaconRing);

    const beaconPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 2.2, 16, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beaconPillar.position.y = 8;
    this.deliveryBeaconGroup.add(beaconPillar);

    this.deliveryBeaconArrow = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.4, 4),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    this.deliveryBeaconArrow.rotation.x = Math.PI;
    this.deliveryBeaconArrow.position.y = 5.4;
    this.deliveryBeaconGroup.add(this.deliveryBeaconArrow);
    this.scene.add(this.deliveryBeaconGroup);

    this.buildTrafficSystems();
    this.loadWorkerProgressState();
    this.applyQualityProfile(true);
    this.applyFestivalTheme(this.gameSettings.festivalTheme, false);
    this.setRestaurantBrandMode(
      this.gameSettings.festivalTheme === 'sheru' ? 'sheru' : 'arbish'
    );
    this.syncSheruResident();
    this.applyLightLevel();
  }

  private applyQualityProfile(initial = false) {
    const mode: GraphicsQualityMode = this.isSoftwareGl ? 'performance' : this.graphicsQuality;
    const isPerf = mode === 'performance';
    const isBal = mode === 'balanced';

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);

    const basePixelRatio = isPerf
      ? 1
      : this.isMobileDevice
        ? Math.min(window.devicePixelRatio, isBal ? 1.05 : 1.25)
        : isBal
          ? Math.min(window.devicePixelRatio, 1.25)
          : this.isConsoleBrowser
            ? Math.min(window.devicePixelRatio, 1.35)
            : Math.min(window.devicePixelRatio, 1.5);
    const effectiveRatio = Math.max(0.78, basePixelRatio * this.dynamicDprScale);
    this.renderer.setPixelRatio(effectiveRatio);
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !isPerf;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.keyLight.castShadow = !isPerf;
    this.scene.environmentIntensity = isPerf ? 0.35 : isBal ? 0.58 : 0.68;

    if (isPerf) {
      this.secondaryLights.forEach((l) => {
        if (l.parent === this.scene) this.scene.remove(l);
      });
      this.scene.environment = null;
    } else {
      if (!this.envRT) {
        this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
        this.pmremGenerator.dispose();
        this.pmremGenerator = null;
      }
      if (this.isMobileDevice) {
        this.secondaryLights.forEach((l) => {
          if (l.parent === this.scene) this.scene.remove(l);
        });
        this.mobileCoreSecondaryLights.forEach((l) => {
          if (l.parent !== this.scene) this.scene.add(l);
        });
      } else {
        this.secondaryLights.forEach((l) => {
          if (l.parent !== this.scene) this.scene.add(l);
        });
      }
      if (this.envRT) this.scene.environment = this.envRT.texture;
    }

    // Strip or restore clearcoat/sheen/shadows on physical world & actor materials
    const updateGroupMaterials = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        if (mesh.userData.__origCastShadow === undefined) {
          mesh.userData.__origCastShadow = mesh.castShadow;
          mesh.userData.__origReceiveShadow = mesh.receiveShadow;
        }
        mesh.castShadow = isPerf ? false : Boolean(mesh.userData.__origCastShadow);
        mesh.receiveShadow = isPerf ? false : Boolean(mesh.userData.__origReceiveShadow);

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
          const phys = m as THREE.MeshPhysicalMaterial;
          if (phys.isMeshPhysicalMaterial && !phys.transparent) {
            if (phys.userData.__origClearcoat === undefined) {
              phys.userData.__origClearcoat = phys.clearcoat;
              phys.userData.__origSheen = phys.sheen;
            }
            phys.clearcoat = isPerf ? 0 : (phys.userData.__origClearcoat as number);
            phys.sheen = isPerf ? 0 : (phys.userData.__origSheen as number);
          }
        }
      });
    };
    updateGroupMaterials(this.building.group);
    updateGroupMaterials(this.kitchen.group);
    for (const c of this.customers) updateGroupMaterials(c.rig.group);
    for (const oc of this.onlineCouriers) updateGroupMaterials(oc.rig.group);
    for (const w of this.workerActors) updateGroupMaterials(w.rig.group);
    if (this.localBodyRig) updateGroupMaterials(this.localBodyRig.group);
    for (const rp of this.remotePlayers.values()) updateGroupMaterials(rp.rig.group);

    // Fast half-res bloom + crisp filmic color grade (no expensive MSAA resolve)
    const usePostFx =
      (mode === 'high' || mode === 'balanced') &&
      !this.isSoftwareGl &&
      !this.isMobileDevice &&
      !this.isConsoleBrowser &&
      this.gameSettings.cinematicPostFx;
    if (usePostFx) {
      const bloomW = Math.max(1, Math.floor(width * 0.5));
      const bloomH = Math.max(1, Math.floor(height * 0.5));
      if (!this.composer) {
        const renderTarget = new THREE.WebGLRenderTarget(width, height, {
          type: THREE.HalfFloatType,
          samples: 0,
        });
        this.composer = new EffectComposer(this.renderer, renderTarget);
        this.composer.setPixelRatio(effectiveRatio);
        this.composer.setSize(width, height);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.composer.addPass(
          new UnrealBloomPass(
            new THREE.Vector2(bloomW, bloomH),
            mode === 'high' ? 0.24 : 0.18,
            0.38,
            0.86
          )
        );
        this.composer.addPass(new OutputPass());
        this.cinematicPass = new ShaderPass(GTA6CinematicShader);
        this.cinematicPass.uniforms.uResolution.value.set(width, height);
        this.composer.addPass(this.cinematicPass);
      } else {
        this.composer.setPixelRatio(effectiveRatio);
        this.composer.setSize(width, height);
        this.cinematicPass?.uniforms.uResolution.value.set(width, height);
      }
    } else if (this.composer) {
      this.composer.dispose();
      this.composer = null;
      this.cinematicPass = null;
    }

    if (!this.isSoftwareGl && initial) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private applyLightLevel() {
    if (!this.renderer) return;
    const lvl = THREE.MathUtils.clamp(this.gameSettings.lightLevel ?? 1.0, 0.5, 1.8);
    const baseExp = this.brightLights ? 1.16 : 0.94;
    const expScale = lvl <= 1.0 ? 0.55 + 0.45 * lvl : 1.0 + (lvl - 1.0) * 0.45;
    this.renderer.toneMappingExposure = THREE.MathUtils.clamp(baseExp * expScale, 0.48, 1.65);
    const mult = (this.brightLights ? 2.15 : 1.0) * lvl;
    this.kitchenFill.intensity = 0.56 * mult;
    this.diningFill.intensity = 0.44 * mult;
    this.loftFill.intensity = 0.95 * mult;
    this.loftRedLeft.intensity = 0.82 * mult;
    this.atriumFill.intensity = 0.36 * mult;
    this.kitchenRearFill.intensity = 0.6 * mult;
    this.storageFill.intensity = 0.95 * mult;
    this.bathroomFill.intensity = 0.7 * mult;
    this.westHubLight.intensity = 1.15 * lvl;
    this.eastParkLight.intensity = 1.15 * lvl;
    this.overlookLight.intensity = 1.1 * lvl;
    this.homeLivingLight.intensity = 1.05 * lvl;
    this.homeBedroomLight.intensity = 1.05 * lvl;
  }

  public getGameSettings(): GameSettings {
    return { ...this.gameSettings };
  }

  public getPlayableVersion(): PlayableGameVersionId {
    return this.playableVersion;
  }

  public setPlayableVersion(version: PlayableGameVersionId) {
    const prev = this.playableVersion;
    const prevMeta = getPlayableVersionMeta(prev);
    const nextMeta = getPlayableVersionMeta(version);
    this.playableVersion = version;

    if (!nextMeta.allowSprint) {
      this.sprintToggle = false;
      this.holdWAutoSprinted = false;
    }
    if (!nextMeta.allowWeather && this.weather !== 'sunny') {
      this.setWeather('sunny', false);
    }
    if (!nextMeta.allowOnlineDelivery) {
      this.onlineOrdersEnabled = false;
      this.onlineOrders = this.onlineOrders.filter((o) => o.status !== 'pending');
    } else if (!prevMeta.allowOnlineDelivery) {
      this.onlineOrdersEnabled = true;
    }

    const showVehicles = nextMeta.numericOrder >= 0.8;
    for (const tc of this.building.trafficCars) {
      tc.group.visible = showVehicles;
    }
    this.building.playerCar.group.visible = showVehicles;
    if (!showVehicles && this.drivingCar) {
      this.exitDrivingCar();
    }
    if (!showVehicles && this.ridingBike) {
      this.exitRidingBike();
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density =
        nextMeta.era === 'pre-alpha'
          ? 0.0058
          : nextMeta.era === 'alpha'
            ? 0.004
            : 0.0026;
    }
    this.emitHud(true);
  }

  public setLanguage(lang: Language) {
    this.currentLanguage = lang;
    prewarmCustomerPhrases(lang);
  }

  private showCustomerSpeech(
    cust: CustomerActor,
    mood: CustomerSpeechMood,
    text: string,
    opts?: { speak?: boolean; priority?: boolean }
  ) {
    const clean = text.trim();
    if (!clean) return;
    const rtl = isRtlLanguage(this.currentLanguage);
    const tex = createCustomerSpeechBubbleTexture(clean, mood, rtl);

    if (!cust.speechSprite) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: 1,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(0, cust.isKid ? 2.12 : 2.52, 0);
      sprite.scale.set(1.62, 0.56, 1);
      sprite.renderOrder = 22;
      cust.rig.group.add(sprite);
      cust.speechSprite = sprite;
    } else {
      const mat = cust.speechSprite.material as THREE.SpriteMaterial;
      mat.map = tex;
      mat.opacity = 1;
      mat.needsUpdate = true;
      cust.speechSprite.visible = true;
    }
    cust.speechTimer = 3.8;
    void opts;
  }

  public setGameSettings(next: GameSettings) {
    const prev = this.gameSettings;
    let validTheme: FestivalThemeId =
      next.festivalTheme === 'eid' ||
      next.festivalTheme === 'ramadan' ||
      next.festivalTheme === 'sheru'
        ? next.festivalTheme
        : 'normal';
    if (validTheme === 'sheru' && (this.careerStats.sheruBhaiDeparted || !activateSheruThemePass())) {
      validTheme = 'normal';
      this.showToast(
        this.careerStats.sheruBhaiDeparted
          ? 'Sheru Bhai left Arbish Bites — there is no Sheru Bhai anymore!'
          : 'Sheru Bhai 1-day theme expired — cannot be activated again!'
      );
      this.onThemeChangeCallback?.('normal');
    }
    const validShiftEndMode: ShiftEndMode =
      next.shiftEndMode === 'normal' ? 'normal' : 'drive-home';
    this.gameSettings = {
      ...next,
      festivalTheme: validTheme,
      shiftEndMode: validShiftEndMode,
    };
    saveGameSettings(this.gameSettings);
    soundEngine.setSfxEnabled(this.gameSettings.sfxEnabled);
    if (prev.cameraBaseFov !== next.cameraBaseFov) {
      this.targetFov = THREE.MathUtils.clamp(next.cameraBaseFov, 44, 86);
    }
    if (prev.defaultThirdPerson !== next.defaultThirdPerson && !this.freeCam) {
      this.toggleThirdPersonCam(next.defaultThirdPerson);
    }
    if (prev.cinematicPostFx !== next.cinematicPostFx) {
      this.applyQualityProfile(false);
    }
    if (prev.festivalTheme !== validTheme) {
      this.applyFestivalTheme(validTheme, true);
    }
    if (prev.lightLevel !== next.lightLevel) {
      this.applyLightLevel();
    }
    if (prev.shiftEndMode !== validShiftEndMode && validShiftEndMode === 'normal' && this.phase === 'playing') {
      if (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside') {
        this.drivingCar = false;
        this.carSpeed = 0;
        this.finishCurrentShift(this.shiftDepartureReason);
        return;
      }
      if (this.driveHomePhase === 'drive-to-work') {
        this.arriveAndStartNextShift();
        return;
      }
    }
    this.emitHud(true);
  }

  private applyFestivalTheme(theme: FestivalThemeId, announce: boolean) {
    if (!this.building) return;
    const validTheme: FestivalThemeId =
      theme === 'eid' || theme === 'ramadan' || theme === 'sheru' ? theme : 'normal';
    const fg = this.building.festivalGroups;
    (Object.keys(fg) as FestivalThemeId[]).forEach((k) => {
      if (fg[k]) fg[k].visible = k === validTheme;
    });

    this.setRestaurantBrandMode(validTheme === 'sheru' ? 'sheru' : 'arbish');

    // Update exterior glow materials & accent lights (unless Owner partyLights is active)
    if (validTheme === 'eid') {
      this.building.exteriorRedGlowMat.color.setHex(0xfacc15);
      this.building.exteriorRedGlowMat.emissive.setHex(0xd97706);
      this.building.exteriorBlueGlowMat.color.setHex(0x10b981);
      this.building.exteriorBlueGlowMat.emissive.setHex(0x059669);
      this.building.canopyLedMat.color.setHex(0x34d399);
      this.building.canopyLedMat.emissive.setHex(0x10b981);
      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xfacc15);
        this.facadeBlueLight.color.setHex(0x10b981);
        this.loftFill.color.setHex(0x10b981);
        this.diningFill.color.setHex(0xfff1d0);
      }
    } else if (validTheme === 'ramadan') {
      this.building.exteriorRedGlowMat.color.setHex(0xf59e0b);
      this.building.exteriorRedGlowMat.emissive.setHex(0xd97706);
      this.building.exteriorBlueGlowMat.color.setHex(0x818cf8);
      this.building.exteriorBlueGlowMat.emissive.setHex(0x4f46e5);
      this.building.canopyLedMat.color.setHex(0xfde68a);
      this.building.canopyLedMat.emissive.setHex(0xf59e0b);
      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xf59e0b);
        this.facadeBlueLight.color.setHex(0x4f46e5);
        this.loftFill.color.setHex(0xf59e0b);
        this.diningFill.color.setHex(0xffdfad);
      }
    } else if (validTheme === 'sheru') {
      this.building.exteriorRedGlowMat.color.setHex(0xfacc15);
      this.building.exteriorRedGlowMat.emissive.setHex(0xf59e0b);
      this.building.exteriorBlueGlowMat.color.setHex(0xf8fafc);
      this.building.exteriorBlueGlowMat.emissive.setHex(0xd97706);
      this.building.canopyLedMat.color.setHex(0xfef08a);
      this.building.canopyLedMat.emissive.setHex(0xeab308);
      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xfacc15);
        this.facadeBlueLight.color.setHex(0xf59e0b);
        this.loftFill.color.setHex(0xfacc15);
        this.diningFill.color.setHex(0xfff8e1);
      }
    } else {
      // Restore original Naseem Square Arbish Bites palette
      this.building.exteriorRedGlowMat.color.setHex(0xff3838);
      this.building.exteriorRedGlowMat.emissive.setHex(0xff1818);
      this.building.exteriorBlueGlowMat.color.setHex(0x6d8cff);
      this.building.exteriorBlueGlowMat.emissive.setHex(0x4f46e5);
      this.building.canopyLedMat.color.setHex(0x8ba8ff);
      this.building.canopyLedMat.emissive.setHex(0x4f6bff);
      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xff1e1e);
        this.facadeBlueLight.color.setHex(0x3b68ff);
        this.loftFill.color.setHex(0xff2a2a);
        this.diningFill.color.setHex(0xffe4b5);
      }
    }

    // Seed festival particle colors once per theme change
    const fpSys = this.building.festivalParticleSystem;
    fpSys.visible = validTheme !== 'normal';
    if (validTheme !== 'normal') {
      const colArr = this.building.festivalParticleColors;
      const palette: Array<[number, number, number]> =
        validTheme === 'eid'
          ? [
              [0.99, 0.82, 0.24],
              [0.16, 0.82, 0.52],
              [1.0, 0.96, 0.8],
            ]
          : validTheme === 'sheru'
            ? [
                [0.98, 0.82, 0.22],
                [1.0, 0.98, 0.92],
                [0.88, 0.65, 0.14],
              ]
            : [
                [0.98, 0.72, 0.2],
                [0.99, 0.88, 0.45],
                [0.55, 0.52, 0.96],
              ];
      for (let i = 0; i < colArr.length; i += 3) {
        const c = palette[(i / 3) % palette.length];
        colArr[i] = c[0];
        colArr[i + 1] = c[1];
        colArr[i + 2] = c[2];
      }
      const colAttr = fpSys.geometry.getAttribute('color') as THREE.BufferAttribute;
      colAttr.needsUpdate = true;
      this.building.festivalParticleMat.size = 0.21;
    }

    // Update all people in the restaurant to wear the chosen theme attire
    for (const c of this.customers) c.rig.setFestivalTheme?.(validTheme);
    for (const oc of this.onlineCouriers) oc.rig.setFestivalTheme?.(validTheme);
    for (const w of this.workerActors) w.rig.setFestivalTheme?.(validTheme);
    for (const rp of this.remotePlayers.values()) rp.rig.setFestivalTheme?.(validTheme);
    this.localBodyRig?.setFestivalTheme?.(validTheme);
    this.refreshFirstPersonSleeveStyle();

    if (announce) {
      const names: Record<FestivalThemeId, string> = {
        normal: 'Standard Makkah',
        eid: 'Eid Mubarak (Crescents & Lanterns)',
        ramadan: 'Ramadan Nights (Fanoos & Amber Glow)',
        sheru: 'Sheru Bites (Royal Gold & White Lion)',
      };
      this.showToast(`Theme: ${names[validTheme]}`);
    }
  }

  public setGraphicsQuality(mode: GraphicsQualityMode) {
    this.graphicsQuality = mode;
    saveGraphicsQuality(mode);
    setTextureQualityScale(
      mode === 'performance'
        ? this.isMobileDevice
          ? 0.35
          : 0.5
        : mode === 'balanced'
          ? this.isMobileDevice
            ? 0.6
            : 0.75
          : 1.0
    );
    this.applyQualityProfile(false);
    this.showToast(
      mode === 'performance'
        ? 'Graphics: Performance (60 FPS Mobile Mode)'
        : mode === 'balanced'
          ? 'Graphics: Balanced'
          : 'Graphics: High (Full Shadows & FX)'
    );
    this.emitHud(true);
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointercancel', this.onPointerCancel);
    canvas.addEventListener('contextmenu', this.onContextMenu);
    canvas.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerCancel);
    window.addEventListener('gamepadconnected', this.onGamepadConnected);
    window.addEventListener('gamepaddisconnected', this.onGamepadDisconnected);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
    this.refreshGamepadStatus(false);
  }

  private onGamepadConnected = (e: GamepadEvent) => {
    const brand = detectControllerBrand(e.gamepad.id);
    this.refreshGamepadStatus(true);
    if (this.controllerSettings.enabled) {
      this.showToast(`${brand.shortName} connected — Ready to play!`);
      this.triggerHaptic(0.32, 0.16, 95);
    } else {
      this.showToast(`${brand.shortName} detected — Enable Controller Mode to use it`);
    }
    this.emitHud(true);
  };

  private onGamepadDisconnected = (e: GamepadEvent) => {
    this.prevGamepadButtons.delete(e.gamepad.index);
    const brand = detectControllerBrand(e.gamepad.id);
    this.refreshGamepadStatus(true);
    this.showToast(`${brand.shortName} disconnected`);
    this.emitHud(true);
  };

  private refreshGamepadStatus(emitToastOnDiscover: boolean) {
    const prevCount = this.controllerConnectedCount;
    const list = listConnectedControllers();
    this.controllerConnectedCount = list.length;
    if (list.length > 0) {
      const preferred = list.find((c) => c.isDualSense || c.isPlayStation) ?? list[0];
      const brand = detectControllerBrand(preferred.id);
      this.primaryControllerName = brand.shortName;
      this.primaryControllerPromptStyle = resolvePromptStyle(this.controllerSettings.promptStyle, list);
      if (emitToastOnDiscover && prevCount === 0 && this.controllerSettings.enabled) {
        this.showToast(`${brand.shortName} connected`);
      }
    } else {
      this.primaryControllerName = null;
      this.primaryControllerPromptStyle = resolvePromptStyle(this.controllerSettings.promptStyle, []);
      this.controllerMoveX = 0;
      this.controllerMoveZ = 0;
      this.controllerLookX = 0;
      this.controllerLookY = 0;
      this.controllerZoomHeld = false;
      this.controllerAscendHeld = false;
      this.controllerDescendHeld = false;
    }
  }

  public setControllerSettings(settings: ControllerSettings) {
    this.controllerSettings = { ...settings };
    if (!settings.enabled) {
      this.controllerMoveX = 0;
      this.controllerMoveZ = 0;
      this.controllerLookX = 0;
      this.controllerLookY = 0;
      this.controllerZoomHeld = false;
      this.controllerAscendHeld = false;
      this.controllerDescendHeld = false;
      this.prevGamepadButtons.clear();
    }
    this.refreshGamepadStatus(false);
    this.emitHud(true);
  }

  public setControllerInputPaused(paused: boolean) {
    this.controllerInputPaused = paused;
    if (paused) {
      this.controllerMoveX = 0;
      this.controllerMoveZ = 0;
      this.controllerLookX = 0;
      this.controllerLookY = 0;
      this.controllerZoomHeld = false;
      this.controllerAscendHeld = false;
      this.controllerDescendHeld = false;
      this.prevGamepadButtons.clear();
    }
  }

  public testControllerRumble() {
    playGamepadRumble(0.55, 0.4, 220);
  }

  private triggerHaptic(weak: number, strong: number, durationMs: number) {
    if (!this.controllerSettings.enabled || !this.controllerSettings.vibration) return;
    if (this.controllerConnectedCount <= 0) return;
    playGamepadRumble(weak, strong, durationMs);
  }

  private isControllerActive(): boolean {
    return this.controllerSettings.enabled && this.controllerConnectedCount > 0;
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private onContextRestored = () => {
    this.emitHud(true);
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const mode: GraphicsQualityMode = this.isSoftwareGl ? 'performance' : this.graphicsQuality;
    const isPerf = mode === 'performance';
    const isBal = mode === 'balanced';
    this.renderer.setPixelRatio(
      isPerf
        ? 1
        : this.isMobileDevice
          ? Math.min(window.devicePixelRatio, isBal ? 1.15 : 1.35)
          : isBal
            ? Math.min(window.devicePixelRatio, 1.25)
            : this.isConsoleBrowser
              ? Math.min(window.devicePixelRatio, 1.5)
              : Math.min(window.devicePixelRatio, 2)
    );
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer?.setSize(width, height);
    this.cinematicPass?.uniforms.uResolution.value.set(width, height);
  };

  private onPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (this.isPointerLocked) {
      this.freeMouseLook = false;
    }
    this.emitHud(true);
  };

  private onPointerLockError = () => {
    // Sandboxed iframes often block Pointer Lock — fall back seamlessly to unlocked mouse-look
    this.isPointerLocked = false;
    this.freeMouseLook = true;
    this.lastFreeX = null;
    this.lastFreeY = null;
    this.showToast('Mouse Look enabled — move mouse to look, press L or Esc to stop');
    this.emitHud(true);
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onWheel = (e: WheelEvent) => {
    if (this.phase !== 'playing') return;
    e.preventDefault();
    if (this.omniToolActive && this.localIsOwner && this.omniGrabbedObj) {
      this.omniDistance = THREE.MathUtils.clamp(this.omniDistance - e.deltaY * 0.008, 2.0, 40.0);
      this.emitHud(false);
      return;
    }
    this.targetFov = THREE.MathUtils.clamp(this.targetFov + e.deltaY * 0.03, 38, 82);
    this.emitHud(false);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const activeTag = (e.target as HTMLElement | null)?.tagName;
    if (
      activeTag === 'INPUT' ||
      activeTag === 'TEXTAREA' ||
      activeTag === 'SELECT' ||
      (e.target as HTMLElement | null)?.isContentEditable
    ) {
      return;
    }

    this.keys[e.code] = true;
    if (this.phase !== 'playing') return;

    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space' ||
      e.code === 'Tab'
    ) {
      e.preventDefault();
    }

    if (e.code === 'Escape') {
      if (this.freeMouseLook) {
        this.freeMouseLook = false;
        this.lastFreeX = null;
        this.lastFreeY = null;
        this.emitHud(true);
      }
      return;
    }

    if (this.ridingBike) {
      if (e.code === 'KeyE') {
        this.exitRidingBike();
      } else if (e.code === 'KeyH') {
        this.honkBikeHorn();
      } else if (e.code === 'KeyU') {
        this.toggleBikeHeadlights();
      } else if (e.code === 'Digit0' || e.code === 'KeyR') {
        this.resetCameraView();
      } else if (e.code === 'KeyM') {
        const nextMuted = !soundEngine.isMuted();
        soundEngine.setMuted(nextMuted);
        this.showToast(nextMuted ? 'Audio Muted (M)' : 'Audio Unmuted (M)');
        this.emitHud(true);
      }
      return;
    }

    if (this.drivingCar) {
      if (e.code === 'KeyE') {
        if (this.driveHomePhase === 'drive-to-work' && this.isNearRestaurantWorkArrival()) {
          this.arriveAndStartNextShift();
        } else {
          this.exitDrivingCar();
        }
      } else if (e.code === 'KeyH') {
        this.honkCarHorn();
      } else if (e.code === 'KeyU') {
        this.toggleCarHeadlights();
      } else if (e.code === 'Digit0' || e.code === 'KeyR') {
        this.resetCameraView();
      } else if (e.code === 'KeyM') {
        const nextMuted = !soundEngine.isMuted();
        soundEngine.setMuted(nextMuted);
        this.showToast(nextMuted ? 'Audio Muted (M)' : 'Audio Unmuted (M)');
        this.emitHud(true);
      }
      return;
    }

    if (this.driveHomePhase === 'sleeping') {
      return;
    }

    if (e.code === 'KeyE') {
      if (
        (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside') &&
        this.isNearHomeBed()
      ) {
        this.startSleepInBedroom();
      } else if (this.driveHomePhase === 'drive-to-work' && this.isNearRestaurantWorkArrival()) {
        this.arriveAndStartNextShift();
      } else if (
        this.shiftDepartureReady &&
        this.gameSettings.shiftEndMode === 'normal' &&
        this.isNearPlayerBlueCar()
      ) {
        this.enterBlueCarToEndShift();
      } else if (
        this.isNearPlayerBlueCar() &&
        (!this.hoveredTarget || this.hoveredTarget.kind === 'player-car')
      ) {
        this.enterDrivingCar();
      } else if (
        this.isNearDeliveryBike() &&
        (!this.hoveredTarget || this.hoveredTarget.kind === 'delivery-bike')
      ) {
        this.enterRidingBike();
      } else if (this.hoveredTarget) {
        this.interactWithTarget(this.hoveredTarget);
      }
    } else if (e.code === 'Space' && !this.freeCam && !this.flyMode) {
      if (this.frozenByAdmin) return;
      this.triggerJump();
    } else if (e.code === 'KeyL') {
      this.togglePointerLock();
    } else if (e.code === 'KeyC') {
      this.toggleFreeCam();
    } else if (e.code === 'KeyO') {
      this.toggleThirdPersonCam();
    } else if (e.code === 'KeyU') {
      this.toggleFlashlight();
    } else if (e.code === 'KeyM') {
      const nextMuted = !soundEngine.isMuted();
      soundEngine.setMuted(nextMuted);
      this.showToast(nextMuted ? 'Audio Muted (M)' : 'Audio Unmuted (M)');
      this.emitHud(true);
    } else if (this.frozenByAdmin) {
      return;
    } else if (e.code === 'Digit1') {
      this.jumpToStation('counter');
    } else if (e.code === 'Digit2') {
      this.jumpToStation('grill');
    } else if (e.code === 'Digit3') {
      this.jumpToStation('fryer');
    } else if (e.code === 'Digit4') {
      this.jumpToStation('prep');
    } else if (e.code === 'Digit5') {
      this.jumpToStation('drinks');
    } else if (e.code === 'Digit6') {
      this.jumpToStation('storefront');
    } else if (e.code === 'Digit7') {
      this.jumpToStation('loft');
    } else if (e.code === 'Digit8') {
      this.jumpToStation('storage');
    } else if (e.code === 'BracketLeft') {
      this.cycleStation(-1);
    } else if (e.code === 'BracketRight') {
      this.cycleStation(1);
    } else if (e.code === 'Tab') {
      this.jumpToNextPendingStation();
    } else if (e.code === 'Backquote') {
      this.toggleCruiseWalk();
    } else if (e.code === 'KeyG') {
      this.triggerEmote();
    } else if (e.code === 'KeyJ') {
      this.quickAcceptNextOrder();
    } else if (e.code === 'KeyY') {
      this.quickServeOrDispatch();
    } else if (e.code === 'KeyX') {
      if (this.gameSettings.crouchHoldMode) {
        this.crouchToggle = true;
        this.sprintToggle = false;
      } else {
        this.toggleCrouch();
      }
    } else if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !this.gameSettings.sprintHoldMode) {
      if (!e.repeat) {
        this.toggleSprint();
      }
    } else if (e.code === 'KeyV') {
      this.quickTurn180();
    } else if (e.code === 'KeyZ') {
      this.toggleFocusZoom();
    } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
      if (this.omniToolActive && this.localIsOwner && this.omniGrabbedObj) {
        this.adjustOmniToolDistance(1);
      } else {
        this.targetFov = THREE.MathUtils.clamp(this.targetFov - 6, 38, 86);
        this.emitHud(false);
      }
    } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
      if (this.omniToolActive && this.localIsOwner && this.omniGrabbedObj) {
        this.adjustOmniToolDistance(-1);
      } else {
        this.targetFov = THREE.MathUtils.clamp(this.targetFov + 6, 38, 86);
        this.emitHud(false);
      }
    } else if (e.code === 'Digit0' || (e.code === 'KeyR' && !this.freeCam && !this.flyMode)) {
      this.resetCameraView();
    } else if (e.code === 'KeyF' && !this.freeCam && !this.flyMode) {
      this.plateFromHud();
    } else if (e.code === 'Backspace') {
      e.preventDefault();
      this.clearAssemblyFromHud();
    } else if (e.code === 'KeyB') {
      this.onOpenSupplyMarket?.();
    } else if (e.code === 'KeyK') {
      this.toggleAfkMode();
    } else if (e.code === 'KeyQ') {
      this.discardHeldItem();
    } else if (e.code === 'KeyT' && this.localIsOwner) {
      this.toggleOmniTool();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
    if (e.code === 'KeyX' && this.gameSettings.crouchHoldMode) {
      this.crouchToggle = false;
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing') return;
    this.renderer.domElement.focus({ preventScroll: true });

    if (this.isPointerLocked || this.freeMouseLook) {
      if (this.omniToolActive && this.localIsOwner) {
        this.handleOmniToolAction(e.shiftKey || e.button === 2);
        return;
      }
      this.updateRaycaster(true);
      if (this.hoveredTarget) {
        this.interactWithTarget(this.hoveredTarget);
      }
      return;
    }

    if (this.isDragging && this.activeLookPointerId !== null && this.activeLookPointerId !== e.pointerId) {
      return;
    }

    this.isDragging = true;
    this.activeLookPointerId = e.pointerId;
    this.activeLookPointerType = e.pointerType || 'mouse';
    this.dragMoved = false;
    this.dragDistance = 0;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.hoverPointerX = e.clientX;
    this.hoverPointerY = e.clientY;
    this.hasMouseMoved = true;
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.phase !== 'playing') return;

    const sensMult = this.gameSettings.mouseSensitivity;
    const ySign = this.gameSettings.invertMouseY ? -1 : 1;

    if (this.isPointerLocked) {
      this.autoMoveActive = false;
      if (this.drivingCar) {
        this.carCamOrbitYaw -= e.movementX * 0.0024 * sensMult;
      } else {
        this.yaw -= e.movementX * 0.0024 * sensMult;
      }
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - e.movementY * 0.0024 * sensMult * ySign,
        -Math.PI * 0.44,
        Math.PI * 0.44
      );
      return;
    }

    if (this.freeMouseLook) {
      this.autoMoveActive = false;
      if (this.lastFreeX !== null && this.lastFreeY !== null) {
        const dx = e.clientX - this.lastFreeX;
        const dy = e.clientY - this.lastFreeY;
        if (this.drivingCar) {
          this.carCamOrbitYaw -= dx * 0.0042 * sensMult;
        } else {
          this.yaw -= dx * 0.0042 * sensMult;
        }
        this.pitch = THREE.MathUtils.clamp(
          this.pitch - dy * 0.0042 * sensMult * ySign,
          -Math.PI * 0.44,
          Math.PI * 0.44
        );
      }
      this.lastFreeX = e.clientX;
      this.lastFreeY = e.clientY;
      return;
    }

    if (e.pointerType !== 'touch') {
      this.hoverPointerX = e.clientX;
      this.hoverPointerY = e.clientY;
      this.hasMouseMoved = true;
    }

    if (this.isDragging && (this.activeLookPointerId === null || this.activeLookPointerId === e.pointerId)) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.dragDistance += Math.hypot(dx, dy);
      const tapThreshold = this.activeLookPointerType === 'touch' ? 10 : 5;
      if (this.dragDistance > tapThreshold) {
        this.dragMoved = true;
      }
      this.autoMoveActive = false;
      const lookSens = (this.activeLookPointerType === 'touch' ? 0.0056 : 0.0045) * sensMult;
      if (this.drivingCar) {
        this.carCamOrbitYaw -= dx * lookSens;
      } else {
        this.yaw -= dx * lookSens;
      }
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - dy * lookSens * ySign,
        -Math.PI * 0.44,
        Math.PI * 0.44
      );
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.phase !== 'playing') {
      this.isDragging = false;
      this.activeLookPointerId = null;
      return;
    }

    if (this.activeLookPointerId !== null && this.activeLookPointerId !== e.pointerId) {
      return;
    }

    try {
      if (this.renderer.domElement.hasPointerCapture(e.pointerId)) {
        this.renderer.domElement.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (this.isDragging && !this.dragMoved && !this.isPointerLocked && !this.freeMouseLook) {
      this.hoverPointerX = e.clientX;
      this.hoverPointerY = e.clientY;
      this.hasMouseMoved = true;
      if (this.omniToolActive && this.localIsOwner) {
        this.handleOmniToolAction(e.shiftKey || e.button === 2);
      } else {
        this.updateRaycaster(false);
        if (this.hoveredTarget) {
          this.interactWithTarget(this.hoveredTarget);
        }
      }
    }
    this.isDragging = false;
    this.activeLookPointerId = null;
  };

  private onPointerCancel = (e: PointerEvent) => {
    if (this.activeLookPointerId !== null && this.activeLookPointerId !== e.pointerId) {
      return;
    }
    try {
      if (this.renderer.domElement.hasPointerCapture(e.pointerId)) {
        this.renderer.domElement.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    this.isDragging = false;
    this.activeLookPointerId = null;
  };

  private onWindowBlur = () => {
    this.keys = {};
    this.isDragging = false;
    this.activeLookPointerId = null;
    this.mobileMoveX = 0;
    this.mobileMoveZ = 0;
    this.holdWTimer = 0;
    this.crouchToggle = false;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.onWindowBlur();
    }
  };

  private getLocalDateKey(date = new Date()): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private diffDaysBetweenKeys(prevKey: string, nextKey: string): number {
    const m1 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(prevKey);
    const m2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nextKey);
    if (!m1 || !m2) return NaN;
    const t1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
    const t2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
    return Math.round((t2 - t1) / 86_400_000);
  }

  private loadCareerStats(): CareerStats {
    const empty: CareerStats = {
      credits: 0,
      creditedBadges: [],
      coupons25: 0,
      coupon25Codes: [],
      coupon10kTiersClaimed: 0,
      claimedCoupons: [],
      kidsMealCards: [],
      burger100Cards: [],
      bestSoloBurgersInOneGame: 0,
      totalBurgersServed: 0,
      totalBurgersGrilled: 0,
      totalOrdersServed: 0,
      totalMoneyEarned: 0,
      highestShiftScore: 0,
      highestStreak: 0,
      highestShiftReached: 1,
      shiftsCompleted: 0,
      challengesCompleted: 0,
      dailyMissionsCompleted: 0,
      unlockedBadges: [],
      dailyStreak: 0,
      bestDailyStreak: 0,
      lastActiveDay: null,
      visitedRestaurants: [],
      neighborOrdersCount: 0,
      sheruBhaiDealsAccepted: 0,
      sheruBhaiDeparted: false,
      totalCleanups: 0,
      statUpgrades: {},
    };
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(CAREER_STATS_KEY) : null;
      if (!raw) return empty;
      const parsed = JSON.parse(raw) as Partial<CareerStats>;
      const totalOrdersServed = Number(parsed.totalOrdersServed) || 0;
      const storedDay =
        typeof parsed.lastActiveDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDay)
          ? parsed.lastActiveDay
          : null;
      const storedDaily = Math.max(0, Math.round(Number(parsed.dailyStreak) || 0));
      const storedBestDaily = Math.max(storedDaily, Math.round(Number(parsed.bestDailyStreak) || 0));
      const today = this.getLocalDateKey();
      const dayDelta = storedDay ? this.diffDaysBetweenKeys(storedDay, today) : NaN;
      const activeDaily =
        storedDay && (dayDelta === 0 || dayDelta === 1) ? storedDaily : 0;
      const validIds = new Set<CareerBadgeId>(CAREER_BADGES.map((b) => b.id));
      const validNeighborIds = new Set<NeighborRestaurantId>(
        NEIGHBOR_RESTAURANTS.map((r) => r.id)
      );
      const hasExplicitCredited = Array.isArray(parsed.creditedBadges);
      const parsedCredited = hasExplicitCredited
        ? (parsed.creditedBadges as unknown[]).filter(
            (id): id is CareerBadgeId => typeof id === 'string' && validIds.has(id as CareerBadgeId)
          )
        : [];
      const parsedVisited = Array.isArray(parsed.visitedRestaurants)
        ? Array.from(
            new Set(
              (parsed.visitedRestaurants as unknown[]).filter(
                (id): id is NeighborRestaurantId =>
                  typeof id === 'string' && validNeighborIds.has(id as NeighborRestaurantId)
              )
            )
          )
        : [];
      const parsedCodes = Array.isArray(parsed.coupon25Codes)
        ? (parsed.coupon25Codes as unknown[]).filter(
            (c): c is string => typeof c === 'string' && c.trim().length > 0
          )
        : [];
      const parsedClaimedCoupons: ClaimedCouponVoucher[] = Array.isArray(parsed.claimedCoupons)
        ? (parsed.claimedCoupons as unknown[])
            .filter(
              (v): v is ClaimedCouponVoucher =>
                Boolean(v && typeof v === 'object') &&
                typeof (v as ClaimedCouponVoucher).code === 'string' &&
                typeof (v as ClaimedCouponVoucher).claimedAt === 'string'
            )
            .slice(-25)
        : [];
      const parsedKidsCards: KidsMealRewardCard[] = Array.isArray(parsed.kidsMealCards)
        ? (parsed.kidsMealCards as unknown[])
            .filter(
              (v): v is KidsMealRewardCard =>
                Boolean(v && typeof v === 'object') &&
                typeof (v as KidsMealRewardCard).code === 'string' &&
                typeof (v as KidsMealRewardCard).unlockedAt === 'string'
            )
            .slice(-25)
        : [];
      const parsedBurger100Cards: Burger100RewardCard[] = Array.isArray(parsed.burger100Cards)
        ? (parsed.burger100Cards as unknown[])
            .filter(
              (v): v is Burger100RewardCard =>
                Boolean(v && typeof v === 'object') &&
                typeof (v as Burger100RewardCard).code === 'string' &&
                typeof (v as Burger100RewardCard).unlockedAt === 'string'
            )
            .slice(-25)
        : [];
      const stats: CareerStats = {
        credits: Math.max(0, Math.round(Number(parsed.credits) || 0)),
        creditedBadges: parsedCredited,
        coupons25: Math.max(0, Math.round(Number(parsed.coupons25) || 0)),
        coupon25Codes: parsedCodes,
        coupon10kTiersClaimed: Math.max(0, Math.round(Number(parsed.coupon10kTiersClaimed) || 0)),
        claimedCoupons: parsedClaimedCoupons,
        kidsMealCards: parsedKidsCards,
        burger100Cards: parsedBurger100Cards,
        bestSoloBurgersInOneGame: Math.max(
          0,
          Math.round(Number(parsed.bestSoloBurgersInOneGame) || 0)
        ),
        totalBurgersServed: Number(parsed.totalBurgersServed) || 0,
        totalBurgersGrilled: Number(parsed.totalBurgersGrilled) || 0,
        totalOrdersServed,
        totalMoneyEarned: Number(parsed.totalMoneyEarned) || 0,
        highestShiftScore: Number(parsed.highestShiftScore) || 0,
        highestStreak: Number(parsed.highestStreak) || 0,
        highestShiftReached: Math.max(1, Number(parsed.highestShiftReached) || 1),
        shiftsCompleted: Number(parsed.shiftsCompleted) || 0,
        challengesCompleted: Number(parsed.challengesCompleted) || 0,
        dailyMissionsCompleted: Number(parsed.dailyMissionsCompleted) || 0,
        unlockedBadges: [],
        dailyStreak: activeDaily,
        bestDailyStreak: storedBestDaily,
        lastActiveDay: storedDay,
        visitedRestaurants: parsedVisited,
        neighborOrdersCount: Math.max(0, Math.round(Number(parsed.neighborOrdersCount) || 0)),
        sheruBhaiDealsAccepted: Math.max(
          0,
          Math.round(Number(parsed.sheruBhaiDealsAccepted) || 0)
        ),
        sheruBhaiDeparted: Boolean(parsed.sheruBhaiDeparted),
        totalCleanups: Math.max(0, Math.round(Number(parsed.totalCleanups) || 0)),
        statUpgrades: (() => {
          const out: Partial<Record<StatUpgradeId, number>> = {};
          const rawMap =
            parsed.statUpgrades && typeof parsed.statUpgrades === 'object'
              ? (parsed.statUpgrades as Record<string, unknown>)
              : {};
          for (const cfg of STAT_UPGRADE_CATALOG) {
            const val = Math.floor(Number(rawMap[cfg.id]) || 0);
            if (val > 0) {
              out[cfg.id] = Math.min(cfg.maxLevel, val);
            }
          }
          return out;
        })(),
      };
      stats.unlockedBadges = syncBadgesForCareer(stats, parsed.unlockedBadges);
      const creditedSet = new Set<CareerBadgeId>(stats.creditedBadges ?? []);
      let backfillCredits = 0;
      for (const badgeId of stats.unlockedBadges) {
        if (!creditedSet.has(badgeId)) {
          const def = CAREER_BADGES.find((b) => b.id === badgeId);
          if (def) backfillCredits += def.creditReward;
          creditedSet.add(badgeId);
        }
      }
      if (backfillCredits > 0) {
        stats.credits += backfillCredits;
      }
      stats.creditedBadges = CAREER_BADGES.filter((b) => creditedSet.has(b.id)).map((b) => b.id);
      const earnedTiers = Math.floor(stats.credits / COUPON_CREDIT_MILESTONE);
      if (earnedTiers > (stats.coupon10kTiersClaimed ?? 0)) {
        const delta = earnedTiers - (stats.coupon10kTiersClaimed ?? 0);
        stats.coupons25 = (stats.coupons25 ?? 0) + delta;
        stats.coupon10kTiersClaimed = earnedTiers;
        const nextCodes = [...(stats.coupon25Codes ?? [])];
        for (let i = 0; i < delta; i++) {
          nextCodes.push(generateCoupon25Code());
        }
        stats.coupon25Codes = nextCodes;
      }
      return stats;
    } catch {
      return empty;
    }
  }

  private touchDailyStreak(announceUnlock = true): boolean {
    const today = this.getLocalDateKey();
    const prevDay = this.careerStats.lastActiveDay;
    const prevBest = this.careerStats.bestDailyStreak || 0;
    let changed = false;

    if (prevDay === today) {
      if ((this.careerStats.dailyStreak || 0) < 1) {
        this.careerStats.dailyStreak = 1;
        changed = true;
      }
      if ((this.careerStats.bestDailyStreak || 0) < this.careerStats.dailyStreak) {
        this.careerStats.bestDailyStreak = this.careerStats.dailyStreak;
        changed = true;
      }
    } else if (prevDay && this.diffDaysBetweenKeys(prevDay, today) === 1) {
      const nextStreak = Math.max(1, this.careerStats.dailyStreak || 0) + 1;
      this.careerStats.dailyStreak = nextStreak;
      this.careerStats.bestDailyStreak = Math.max(prevBest, nextStreak);
      this.careerStats.lastActiveDay = today;
      changed = true;
      if (announceUnlock && prevBest < 7 && this.careerStats.bestDailyStreak >= 7) {
        soundEngine.playChallengeWin();
        this.showToast('7-Day Streak Badge Unlocked! Check the Leaderboard.');
      }
    } else {
      this.careerStats.dailyStreak = 1;
      this.careerStats.bestDailyStreak = Math.max(prevBest, 1);
      this.careerStats.lastActiveDay = today;
      changed = true;
    }

    return changed;
  }

  private saveCareerStats() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(CAREER_STATS_KEY, JSON.stringify(this.careerStats));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  private getStatUpgradeLevel(id: StatUpgradeId): number {
    const cfg = STAT_UPGRADE_CATALOG.find((item) => item.id === id);
    const maxLvl = cfg ? cfg.maxLevel : 5;
    const raw = Number(this.careerStats.statUpgrades?.[id] ?? 0);
    return Math.min(maxLvl, Math.max(0, Math.floor(raw)));
  }

  private getCustomerPayMult(): number {
    return 1 + this.getStatUpgradeLevel('customer-pay') * 0.18;
  }

  private getStaffCapacityBonus(): number {
    return this.getStatUpgradeLevel('staff-capacity');
  }

  private getStaffSpeedMult(): number {
    return 1 + this.getStatUpgradeLevel('staff-speed') * 0.22;
  }

  private getPlayerMoveSpeedMult(): number {
    return 1 + this.getStatUpgradeLevel('player-speed') * 0.12;
  }

  private getKitchenCookSpeedMult(): number {
    return 1 + this.getStatUpgradeLevel('kitchen-speed') * 0.18;
  }

  private getCustomerPatienceDrainMult(): number {
    return Math.max(0.45, 1 - this.getStatUpgradeLevel('customer-patience') * 0.1);
  }

  public upgradeStat(id: StatUpgradeId): boolean {
    const cfg = STAT_UPGRADE_CATALOG.find((item) => item.id === id);
    if (!cfg) return false;
    const current = this.getStatUpgradeLevel(id);
    const cost = getNextStatUpgradeCost(id, current);
    if (cost === null) {
      this.showToast('Stat is already at MAX level!');
      return false;
    }
    if (this.money < cost) {
      soundEngine.playBurnWarn();
      this.showToast(`Need ${cost} SAR to upgrade this stat!`);
      return false;
    }

    this.money = Number((this.money - cost).toFixed(2));
    this.careerStats.statUpgrades = {
      ...(this.careerStats.statUpgrades ?? {}),
      [id]: current + 1,
    };
    this.saveCareerStats();
    soundEngine.playChallengeWin();
    soundEngine.playCashRegister();
    this.triggerHaptic(0.3, 0.2, 70);
    const labelMap: Record<StatUpgradeId, string> = {
      'customer-pay': 'Customer Pays More',
      'staff-capacity': 'Staff Do More',
      'staff-speed': 'Staff Work Faster',
      'player-speed': 'Player Speed',
      'kitchen-speed': 'Pro Grill & Fryer',
      'customer-patience': 'Hospitality Aura',
    };
    this.showToast(`Upgraded ${labelMap[id]} to Lv ${current + 1}/${cfg.maxLevel}!`);
    this.emitHud(true);
    return true;
  }

  private pickDailyMissionForDay(
    today: string,
    previousId?: DailyMissionId | null
  ): (typeof DAILY_MISSIONS)[number] {
    if (!previousId) {
      return DAILY_MISSIONS[0];
    }
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
      hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    }
    const pool = DAILY_MISSIONS.filter((m) => m.id !== previousId);
    const list = pool.length > 0 ? pool : DAILY_MISSIONS;
    return list[hash % list.length];
  }

  private saveDailyMission(mission: DailyMissionSnapshot = this.dailyMission) {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          DAILY_MISSION_KEY,
          JSON.stringify({
            id: mission.id,
            dateKey: mission.dateKey,
            progress: mission.progress,
            completed: mission.completed,
          })
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  private loadOrAssignDailyMission(): DailyMissionSnapshot {
    const today = this.getLocalDateKey();
    let previousId: DailyMissionId | null = null;

    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(DAILY_MISSION_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DailyMissionSnapshot>;
        const matchedDef = DAILY_MISSIONS.find((m) => m.id === parsed.id);
        if (matchedDef) {
          previousId = matchedDef.id;
          if (parsed.dateKey === today) {
            const clampedProgress = Math.max(
              0,
              Math.min(matchedDef.target, Number(parsed.progress) || 0)
            );
            const completed = Boolean(parsed.completed) || clampedProgress >= matchedDef.target;
            return {
              id: matchedDef.id,
              dateKey: today,
              progress: completed ? matchedDef.target : clampedProgress,
              target: matchedDef.target,
              reward: matchedDef.reward,
              completed,
              assignedOnFirstLoginToday: false,
            };
          }
        }
      }
    } catch {
      // Ignore malformed mission storage
    }

    const picked = this.pickDailyMissionForDay(today, previousId);
    const fresh: DailyMissionSnapshot = {
      id: picked.id,
      dateKey: today,
      progress: 0,
      target: picked.target,
      reward: picked.reward,
      completed: false,
      assignedOnFirstLoginToday: true,
    };
    this.saveDailyMission(fresh);
    return fresh;
  }

  private ensureDailyMissionForToday(): boolean {
    const today = this.getLocalDateKey();
    if (this.dailyMission.dateKey === today) return false;
    const picked = this.pickDailyMissionForDay(today, this.dailyMission.id);
    this.dailyMission = {
      id: picked.id,
      dateKey: today,
      progress: 0,
      target: picked.target,
      reward: picked.reward,
      completed: false,
      assignedOnFirstLoginToday: true,
    };
    this.dailyMissionAnnouncedThisSession = false;
    this.saveDailyMission(this.dailyMission);
    return true;
  }

  private grantMissingBadgeCredits(): number {
    const creditedSet = new Set<CareerBadgeId>(this.careerStats.creditedBadges ?? []);
    let creditsGranted = 0;
    for (const id of this.careerStats.unlockedBadges) {
      if (!creditedSet.has(id)) {
        const badgeDef = CAREER_BADGES.find((b) => b.id === id);
        if (badgeDef) creditsGranted += badgeDef.creditReward;
        creditedSet.add(id);
      }
    }
    this.careerStats.creditedBadges = CAREER_BADGES.filter((b) => creditedSet.has(b.id)).map(
      (b) => b.id
    );
    if (creditsGranted > 0) {
      this.careerStats.credits = Math.max(0, (this.careerStats.credits || 0) + creditsGranted);
      if (this.phase === 'playing') {
        this.lastShiftCreditsEarned += creditsGranted;
      }
      this.syncCouponMilestones(false);
    }
    return creditsGranted;
  }

  private refreshCareerBadges(announce = true) {
    const prevBadges = new Set(this.careerStats.unlockedBadges);
    const nextBadges = syncBadgesForCareer(
      this.careerStats,
      this.careerStats.unlockedBadges
    );
    this.careerStats.unlockedBadges = nextBadges;
    const creditsGranted = this.grantMissingBadgeCredits();

    if (!announce) return;
    const newlyUnlocked = nextBadges.filter((id) => !prevBadges.has(id));
    if (newlyUnlocked.length > 0) {
      const latestId = newlyUnlocked[newlyUnlocked.length - 1];
      const badgeDef = CAREER_BADGES.find((b) => b.id === latestId);
      if (badgeDef) {
        soundEngine.playChallengeWin();
        this.triggerHaptic(0.65, 0.45, 220);
        const countLabel =
          newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : '';
        const creditsLabel =
          creditsGranted > 0 ? ` · +${creditsGranted.toLocaleString()} Credits` : '';
        this.showToast(
          `Badge Unlocked: ${badgeDef.nameEn} (${badgeDef.target} ${badgeDef.unitEn})${countLabel}${creditsLabel}!`
        );
      }
    }
  }

  private recordCareerMoney(amount: number) {
    this.touchDailyStreak(true);
    if (amount > 0) {
      this.careerStats.totalMoneyEarned = Number(
        (this.careerStats.totalMoneyEarned + amount).toFixed(2)
      );
    }
    this.careerStats.highestShiftScore = Math.max(
      this.careerStats.highestShiftScore,
      Number(this.money.toFixed(2))
    );
    this.careerStats.highestStreak = Math.max(this.careerStats.highestStreak, this.bestStreak);
    this.careerStats.highestShiftReached = Math.max(
      this.careerStats.highestShiftReached,
      this.shiftNumber
    );
    this.refreshCareerBadges(true);
    this.saveCareerStats();
  }

  private recordShiftItemServed(menuId: MenuItemId, count = 1) {
    const safeCount = Math.max(1, Math.round(count));
    this.shiftItemCounts[menuId] = (this.shiftItemCounts[menuId] ?? 0) + safeCount;
  }

  private syncCouponMilestones(announce = true): number {
    const earnedTiers = Math.floor(
      Math.max(0, this.careerStats.credits || 0) / COUPON_CREDIT_MILESTONE
    );
    const claimed = Math.max(0, Math.round(this.careerStats.coupon10kTiersClaimed ?? 0));
    if (earnedTiers <= claimed) return 0;

    const newlyEarned = earnedTiers - claimed;
    this.careerStats.coupons25 = Math.max(0, this.careerStats.coupons25 ?? 0) + newlyEarned;
    this.careerStats.coupon10kTiersClaimed = earnedTiers;
    const nextCodes = Array.isArray(this.careerStats.coupon25Codes)
      ? [...this.careerStats.coupon25Codes]
      : [];
    let latestCode = '';
    for (let i = 0; i < newlyEarned; i++) {
      latestCode = generateCoupon25Code();
      nextCodes.push(latestCode);
    }
    this.careerStats.coupon25Codes = nextCodes;
    this.saveCareerStats();

    if (announce && latestCode) {
      soundEngine.playChallengeWin();
      this.triggerHaptic(0.65, 0.45, 200);
      this.showToast(
        `${(earnedTiers * COUPON_CREDIT_MILESTONE).toLocaleString()} Credits Milestone! Unlocked ${
          newlyEarned > 1 ? `${newlyEarned}x ` : ''
        }15% Off Coupon (${latestCode})!`
      );
    }
    return newlyEarned;
  }

  private addCreditsInternal(amount: number, trackShift = false) {
    const safe = Math.max(0, Math.round(amount));
    if (safe <= 0) return;
    this.careerStats.credits = Math.max(0, (this.careerStats.credits || 0) + safe);
    if (trackShift && this.phase === 'playing') {
      this.lastShiftCreditsEarned += safe;
    }
    this.syncCouponMilestones(true);
    this.saveCareerStats();
  }

  public grantAdminAbuseCredits(amount: number, toast?: string) {
    const safe = Math.max(1, Math.min(1_000_000, Math.round(amount)));
    this.addCreditsInternal(safe, this.phase === 'playing');
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.55, 0.35, 160);
    this.showToast(toast || `Admin Abuse Drop: +${safe.toLocaleString()} Credits!`);
    this.emitHud(true);
  }

  public grantAdminAbuseCoupon25(count = 1, toast?: string) {
    const safeCount = Math.max(1, Math.min(10, Math.round(count)));
    this.careerStats.coupons25 = Math.max(0, this.careerStats.coupons25 ?? 0) + safeCount;
    const nextCodes = Array.isArray(this.careerStats.coupon25Codes)
      ? [...this.careerStats.coupon25Codes]
      : [];
    let latestCode = '';
    for (let i = 0; i < safeCount; i++) {
      latestCode = generateCoupon25Code();
      nextCodes.push(latestCode);
    }
    this.careerStats.coupon25Codes = nextCodes;
    this.saveCareerStats();
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.6, 0.4, 180);
    this.showToast(
      toast || `Admin Abuse Gift: ${safeCount}× 15% Off Coupon (${latestCode})!`
    );
    this.emitHud(true);
  }

  public claimOfficialCoupon(): ClaimedCouponVoucher | null {
    const available = Math.max(0, Math.round(this.careerStats.coupons25 ?? 0));
    if (available <= 0) {
      soundEngine.playTrash();
      this.showToast('Reach 10,000 Credits to unlock a 15% Off Coupon first!');
      return null;
    }

    this.careerStats.coupons25 = available - 1;
    const existingCodes = Array.isArray(this.careerStats.coupon25Codes)
      ? [...this.careerStats.coupon25Codes]
      : [];
    const poppedCode = existingCodes.pop() || generateCoupon25Code();
    this.careerStats.coupon25Codes = existingCodes;

    const voucher: ClaimedCouponVoucher = {
      id: `voucher-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      code: poppedCode,
      claimedAt: new Date().toISOString(),
      discountPct: 15,
    };

    const nextClaimed = Array.isArray(this.careerStats.claimedCoupons)
      ? [...this.careerStats.claimedCoupons, voucher].slice(-25)
      : [voucher];
    this.careerStats.claimedCoupons = nextClaimed;

    this.saveCareerStats();
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.65, 0.45, 200);
    this.showToast(
      `15% Official Coupon Claimed (${voucher.code})! Take a screenshot and show it at Arbish Bites!`
    );
    this.emitHud(true);
    return voucher;
  }

  private completeBusinessmanKidsMealDeal(customer: CustomerActor): KidsMealRewardCard | null {
    const rewardCredits = Math.max(200, customer.dealRewardCredits ?? 200);
    const totalReq = Math.max(10, customer.orderItems.length);
    this.businessmanDealCompletedThisShift = true;
    this.completedBusinessmanSnapshot = {
      ticketId: customer.ticketId,
      customerName: customer.name,
      phase: 'completed',
      servedCount: totalReq,
      totalRequired: totalReq,
      rewardCredits,
      patience: customer.maxPatience,
      maxPatience: customer.maxPatience,
      taken: true,
    };

    const card: KidsMealRewardCard = {
      id: `kidscard-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      code: `ARBKIDS-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      unlockedAt: new Date().toISOString(),
      shiftNumber: this.shiftNumber,
      creditsAwarded: rewardCredits,
    };
    const nextCards = Array.isArray(this.careerStats.kidsMealCards)
      ? [...this.careerStats.kidsMealCards, card].slice(-25)
      : [card];
    this.careerStats.kidsMealCards = nextCards;

    this.addCreditsInternal(rewardCredits, true);
    this.saveCareerStats();
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.75, 0.5, 240);
    this.showToast(
      `Businessman Anas Azad Deal Complete! +${rewardCredits} Credits & Kids Meal Card Unlocked — tap the Card to open!`
    );
    this.emitHud(true);
    return card;
  }

  public setMultiplayerPlayerCount(playerCount: number, inPartyRoom = false): void {
    const safeCount = Math.max(1, Math.round(Number(playerCount) || 1));
    this.onlinePartyPlayerCount = safeCount;
    // If another player joins mid-game, this run is no longer a solo game.
    if (safeCount > 1 || (inPartyRoom && this.remotePlayers.size > 0)) {
      if (this.soloRunActive) {
        this.soloRunActive = false;
        this.emitHud(true);
      }
    }
  }

  private awardBurger100CouponCard(): Burger100RewardCard {
    const rewardCredits = 250;
    const card: Burger100RewardCard = {
      id: `burg100-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      code: `ARBBURG-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      unlockedAt: new Date().toISOString(),
      burgersServed: this.soloBurgersServedThisRun,
      shiftNumber: this.shiftNumber,
      discountPct: 15,
      creditsAwarded: rewardCredits,
    };
    const nextCards = Array.isArray(this.careerStats.burger100Cards)
      ? [...this.careerStats.burger100Cards, card].slice(-25)
      : [card];
    this.careerStats.burger100Cards = nextCards;
    this.addCreditsInternal(rewardCredits, true);
    this.refreshCareerBadges(true);
    this.saveCareerStats();
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.85, 0.55, 280);
    this.showToast(
      `Achievement Unlocked: 100 Solo Burgers! +${rewardCredits} Credits & 15% OFF Foldable Burger Coupon (${card.code}) — tap the burger card to open!`
    );
    this.emitHud(true);
    return card;
  }

  public applyServerAbuse(abuse: {
    action: string;
    startedBy?: string;
    scope?: 'my' | 'all';
    amount?: number;
    count?: number;
    item?: string;
    toast?: string;
  }) {
    const sender = abuse.startedBy || 'raed020160';
    const scopeSuffix = abuse.scope === 'all' ? ' (Every Server)' : '';
    const count = Math.max(1, Math.min(15, Math.round(abuse.count ?? 1)));
    const amount = Math.max(1, Math.min(1_000_000, Math.round(abuse.amount ?? 1000)));
    const playing = this.phase === 'playing';

    switch (abuse.action) {
      case 'spawn-customer': {
        if (playing) {
          for (let i = 0; i < count; i++) {
            this.spawnCustomer(
              undefined,
              new THREE.Vector3(-0.3 + ((i % 4) - 1.5) * 0.45, 0, 11.4 + Math.floor(i / 4) * 0.5),
              undefined,
              false,
              { bypassCap: true }
            );
          }
          soundEngine.playDoorChime();
        }
        this.showToast(
          abuse.toast || `${sender} spawned ${count} guest(s)${scopeSuffix}!`
        );
        break;
      }
      case 'spawn-vip': {
        if (playing) {
          for (let i = 0; i < count; i++) {
            this.spawnCustomer(
              undefined,
              new THREE.Vector3(-0.35 + ((i % 4) - 1.5) * 0.5, 0, 12.1 + Math.floor(i / 4) * 0.55),
              undefined,
              true,
              { bypassCap: true }
            );
          }
          soundEngine.playOnlineRing();
        }
        this.showToast(
          abuse.toast || `${sender} spawned ${count} VIP Guest(s)${scopeSuffix}!`
        );
        break;
      }
      case 'spawn-vip-convoy': {
        if (playing) {
          if (this.dropOffPhase === 'idle') {
            this.triggerDropOffCar(3);
          } else {
            for (let i = 0; i < 3; i++) {
              this.spawnCustomer(
                undefined,
                new THREE.Vector3(-0.7 + i * 0.65, 0, 11.8),
                undefined,
                true,
                { bypassCap: true }
              );
            }
          }
          soundEngine.playOnlineRing();
        }
        this.showToast(
          abuse.toast || `${sender} summoned VIP Rolls-Royce Convoy${scopeSuffix}!`
        );
        break;
      }
      case 'spawn-online': {
        if (playing) {
          for (let i = 0; i < count; i++) {
            this.spawnOnlineOrder();
          }
          soundEngine.playOnlineRing();
        }
        this.showToast(
          abuse.toast || `${sender} dropped ${count} Delivery App Order(s)${scopeSuffix}!`
        );
        break;
      }
      case 'mega-rush': {
        if (playing) {
          for (let i = 0; i < 4; i++) {
            this.spawnCustomer(
              undefined,
              new THREE.Vector3(-0.6 + i * 0.4, 0, 11.4),
              undefined,
              i % 2 === 0,
              { bypassCap: true }
            );
          }
          for (let i = 0; i < 3; i++) this.spawnOnlineOrder();
          soundEngine.playOnlineRing();
        }
        this.showToast(
          abuse.toast || `${sender} launched MEGA RUSH WAVE${scopeSuffix}!`
        );
        break;
      }
      case 'give-cash': {
        this.money = Number((this.money + amount).toFixed(2));
        this.recordCareerMoney(amount);
        soundEngine.playCashRegister();
        this.showToast(
          abuse.toast || `${sender} dropped +${amount.toLocaleString()} SAR${scopeSuffix}!`
        );
        break;
      }
      case 'instant-cook': {
        if (playing) {
          this.grillSlots.forEach((slot, idx) => {
            if (slot.state === 'raw' || slot.state === 'seared') {
              slot.state = 'ready';
              slot.timer = 6.2;
              this.careerStats.totalBurgersGrilled = (this.careerStats.totalBurgersGrilled ?? 0) + 1;
              if (slot.mesh) this.scene.remove(slot.mesh);
              slot.mesh = buildFoodMesh('cooked-patty', this.maxAnisotropy);
              slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
              this.scene.add(slot.mesh);
              const bar = this.kitchen.grillProgressBars[idx];
              bar.visible = true;
              bar.scale.x = 1;
              (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            }
          });
          this.saveCareerStats();
          if (this.bunToaster.state === 'toasting') {
            this.bunToaster.state = 'ready';
            this.bunToaster.timer = 2.5;
            if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
            this.bunToaster.mesh = buildFoodMesh('toasted-bun', this.maxAnisotropy);
            this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
            this.scene.add(this.bunToaster.mesh);
          }
          this.fryerSlots.forEach((slot, idx) => {
            if (slot.state === 'frying') {
              slot.state = 'ready';
              slot.timer = 6.2;
              const bar = this.kitchen.fryerProgressBars[idx];
              bar.visible = true;
              bar.scale.x = 1;
              (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            }
          });
          soundEngine.playReadyDing(1);
        }
        this.showToast(abuse.toast || `${sender} triggered Instant Cook All${scopeSuffix}!`);
        break;
      }
      case 'serve-all': {
        if (playing) {
          for (const c of this.customers) {
            if (
              c.phase === 'entering' ||
              c.phase === 'queuing' ||
              c.phase === 'walking-seat' ||
              c.phase === 'waiting-food'
            ) {
              this.autoFulfillWalkInOrder(c);
            }
          }
          while (this.onlineOrders.length > 0 && this.phase === 'playing') {
            this.onlineOrders[0].status = 'accepted';
            this.autoDispatchOnlineOrder(0);
          }
          soundEngine.playCashRegister();
        }
        this.showToast(abuse.toast || `${sender} served all orders${scopeSuffix}!`);
        break;
      }
      case 'refill-patience': {
        if (playing) {
          for (const c of this.customers) {
            c.patience = c.maxPatience;
          }
          for (const o of this.onlineOrders) {
            o.patience = o.maxPatience;
          }
          soundEngine.playReadyDing(1);
        }
        this.showToast(abuse.toast || `${sender} refilled 100% patience${scopeSuffix}!`);
        break;
      }
      case 'max-stock': {
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = Math.max(this.stock[k], 99);
        });
        soundEngine.playPlop();
        this.showToast(abuse.toast || `${sender} restocked all kitchens to 99×${scopeSuffix}!`);
        break;
      }
      case 'clean-kitchen': {
        this.ordersMissed = 0;
        this.restoreMaxRatingState();
        this.grillSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            if (slot.mesh) this.scene.remove(slot.mesh);
            slot.mesh = null;
            slot.state = 'empty';
            slot.timer = 0;
            this.kitchen.grillProgressBars[idx].visible = false;
          }
        });
        this.fryerSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            slot.state = 'idle';
            slot.timer = 0;
            this.kitchen.fryerProgressBars[idx].visible = false;
          }
        });
        soundEngine.playChallengeWin();
        this.showToast(abuse.toast || `${sender} cleaned kitchens & restored 5.0★${scopeSuffix}!`);
        break;
      }
      case 'weather-sunny':
        this.setWeather('sunny', true);
        break;
      case 'weather-cloudy':
        this.setWeather('cloudy', true);
        break;
      case 'weather-rainy':
        this.setWeather('rainy', true);
        break;
      case 'set-noon':
        this.shiftTimeLeft = this.shiftDuration;
        soundEngine.playUiClick();
        this.showToast(`${sender} set Sky to Noon${scopeSuffix}`);
        break;
      case 'set-sunset':
        this.shiftTimeLeft = this.shiftDuration * (9 / 15);
        soundEngine.playUiClick();
        this.showToast(`${sender} set Sky to Makkah Sunset${scopeSuffix}`);
        break;
      case 'set-night':
        this.shiftTimeLeft = this.shiftDuration * (4 / 15);
        soundEngine.playUiClick();
        this.showToast(`${sender} set Sky to Late Night${scopeSuffix}`);
        break;
      case 'party-lights':
        this.partyLights = !this.partyLights;
        if (!this.partyLights) {
          this.applyFestivalTheme(this.gameSettings.festivalTheme, false);
        }
        soundEngine.playChallengeWin();
        this.showToast(
          this.partyLights
            ? `${sender} started Party Neon Lights${scopeSuffix}!`
            : `${sender} restored standard lighting${scopeSuffix}`
        );
        break;
      case 'low-gravity':
        this.lowGravity = !this.lowGravity;
        soundEngine.playJumpWhoosh();
        this.showToast(
          this.lowGravity
            ? `${sender} enabled Low Gravity Moon Jump${scopeSuffix}!`
            : `${sender} restored Earth gravity${scopeSuffix}`
        );
        break;
      case 'turbo-kitchen':
        this.turboKitchen = !this.turboKitchen;
        soundEngine.playUiClick();
        this.showToast(
          this.turboKitchen
            ? `${sender} activated 3x Turbo Kitchen${scopeSuffix}!`
            : `${sender} ended Turbo Kitchen${scopeSuffix}`
        );
        break;
      case 'double-payout':
        this.doublePayoutMode = !this.doublePayoutMode;
        soundEngine.playCashRegister();
        this.showToast(
          this.doublePayoutMode
            ? `${sender} activated 2x Order Payouts${scopeSuffix}!`
            : `${sender} restored 1x Order Payouts${scopeSuffix}`
        );
        break;
    }
    this.emitHud(true);
  }

  public redeemCreditsPerk(perkId: CreditPerkId): boolean {
    const perk = CREDIT_PERKS.find((p) => p.id === perkId);
    if (!perk) return false;
    const balance = this.careerStats.credits || 0;
    if (balance < perk.cost) {
      this.showToast(`Need ${perk.cost} Credits (you have ${balance.toLocaleString()}).`);
      return false;
    }
    this.careerStats.credits = balance - perk.cost;

    switch (perkId) {
      case 'cash-500':
        this.money = Number((this.money + 500).toFixed(2));
        this.recordCareerMoney(500);
        this.showToast(`Redeemed +500 SAR Register Boost (-${perk.cost} Credits)!`);
        break;
      case 'max-stock':
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = Math.max(this.stock[k], 99);
        });
        this.saveCareerStats();
        this.showToast(`Redeemed 99x Pantry Restock (-${perk.cost} Credits)!`);
        break;
      case 'double-pay':
        this.doublePayoutMode = true;
        this.saveCareerStats();
        this.showToast(`Redeemed 2x Order Payouts (-${perk.cost} Credits)!`);
        break;
      case 'hire-saud':
        this.hireWorker('vip-saud', true);
        this.saveCareerStats();
        this.showToast(`Recruited VIP Chef Saud (-${perk.cost} Credits)!`);
        break;
      case 'skip-shift':
        this.careerStats.highestShiftReached = Math.max(1, this.careerStats.highestShiftReached) + 1;
        this.refreshCareerBadges(true);
        this.saveCareerStats();
        this.showToast(
          `Unlocked Shift #${this.careerStats.highestShiftReached} (-${perk.cost} Credits)!`
        );
        break;
    }

    soundEngine.playChallengeWin();
    this.emitHud(true);
    return true;
  }

  public buyCreditsWithMoney(packs = 1): boolean {
    const safePacks = Math.max(1, Math.min(100, Math.round(packs)));
    const sarCost = CREDIT_PACK_SAR_COST * safePacks;
    const creditsGain = CREDIT_PACK_AMOUNT * safePacks;
    if (this.money < sarCost) {
      soundEngine.playTrash();
      this.showToast(
        `Need ${sarCost.toLocaleString()} SAR to buy ${creditsGain.toLocaleString()} Credits (you have ${this.money.toLocaleString()} SAR).`
      );
      return false;
    }
    this.money = Number((this.money - sarCost).toFixed(2));
    this.addCreditsInternal(creditsGain, this.phase === 'playing');
    soundEngine.playChallengeWin();
    this.triggerHaptic(0.55, 0.35, 150);
    this.showToast(
      `Purchased +${creditsGain.toLocaleString()} Credits for ${sarCost.toLocaleString()} SAR!`
    );
    this.emitHud(true);
    return true;
  }

  private recordCareerServe(menuId: MenuItemId, earnedAmount: number) {
    this.careerStats.totalOrdersServed += 1;
    if (CAREER_BURGER_ITEMS.has(menuId)) {
      this.careerStats.totalBurgersServed += 1;
      if (this.soloRunActive && this.onlinePartyPlayerCount <= 1 && this.remotePlayers.size === 0) {
        this.soloBurgersServedThisRun += 1;
        this.careerStats.bestSoloBurgersInOneGame = Math.max(
          this.careerStats.bestSoloBurgersInOneGame ?? 0,
          this.soloBurgersServedThisRun
        );
        if (
          this.soloBurgersServedThisRun >= BURGER_100_TARGET &&
          !this.solo100CouponAwardedThisRun
        ) {
          this.solo100CouponAwardedThisRun = true;
          this.awardBurger100CouponCard();
        }
      }
    }
    this.recordCareerMoney(earnedAmount);
    this.triggerHaptic(0.45, 0.25, 110);
  }

  private restoreMaxRatingState() {
    this.rating = 5.0;
    this.reviewStarsSum = this.reviewStarsCount * 5.0;
    this.emitHud(true);
  }

  private recordCustomerReview(params: {
    customerName: string;
    isVip?: boolean;
    isFamily?: boolean;
    isKid?: boolean;
    familyLabel?: string;
    channel: 'walk-in' | 'online';
    platform?: 'HungerStation' | 'Jahez' | 'Arbish App';
    itemIds: MenuItemId[];
    patienceRatio: number;
    waitSeconds: number;
    accuracyPct: number;
    wrongAttempts: number;
    outcome: 'served' | 'timeout';
  }): CustomerReview {
    const safeItems: MenuItemId[] =
      params.itemIds.length > 0 ? params.itemIds : ['classic-burger'];
    const itemNames = safeItems.map((id) => ARBISH_MENU[id].shortName);
    const dishListEn = itemNames.join(' + ');
    const dishListAr = safeItems
      .map((id) => MENU_LOCALIZED.ar[id]?.shortName ?? ARBISH_MENU[id].shortName)
      .join(' + ');

    const clampedRatio = THREE.MathUtils.clamp(params.patienceRatio, 0, 1);
    const speedTier: CustomerReview['speedTier'] =
      params.outcome === 'timeout' || clampedRatio <= 0
        ? 'timeout'
        : clampedRatio >= 0.72
          ? 'lightning'
          : clampedRatio >= 0.45
            ? 'fast'
            : clampedRatio >= 0.22
              ? 'standard'
              : 'late';

    let timeRating = 1.0;
    if (params.outcome !== 'timeout') {
      if (clampedRatio >= 0.72) {
        timeRating = 4.7 + ((clampedRatio - 0.72) / 0.28) * 0.3;
      } else if (clampedRatio >= 0.45) {
        timeRating = 4.0 + ((clampedRatio - 0.45) / 0.27) * 0.7;
      } else if (clampedRatio >= 0.22) {
        timeRating = 3.0 + ((clampedRatio - 0.22) / 0.23) * 1.0;
      } else {
        timeRating = 1.6 + (clampedRatio / 0.22) * 1.4;
      }
      timeRating = Number(THREE.MathUtils.clamp(timeRating, 1.0, 5.0).toFixed(1));
    }

    let orderRating = 1.0;
    const wrongCount = Math.max(0, params.wrongAttempts || 0);
    if (params.outcome !== 'timeout') {
      const clampedAcc = THREE.MathUtils.clamp(params.accuracyPct, 40, 100);
      const accScore = 1.0 + ((clampedAcc - 40) / 60) * 4.0;
      orderRating = Number(
        THREE.MathUtils.clamp(accScore - wrongCount * 0.75, 1.0, 5.0).toFixed(1)
      );
    }

    const criticBoost =
      params.outcome !== 'timeout' && this.activeRandomEvent?.id === 'mystery-critic' ? 0.2 : 0;
    const stars =
      params.outcome === 'timeout'
        ? 1.0
        : Number(
            THREE.MathUtils.clamp(
              timeRating * 0.45 + orderRating * 0.55 + criticBoost,
              1.0,
              5.0
            ).toFixed(1)
          );

    const waitSec = Math.max(1, Math.round(params.waitSeconds));
    const accRounded = Math.round(params.accuracyPct);
    let commentEn: string;
    let commentAr: string;

    if (params.outcome === 'timeout') {
      commentEn = `Waited ${waitSec}s for ${dishListEn} and left before getting served.`;
      commentAr = `انتظر ${waitSec} ثانية لطلب (${dishListAr}) وغادر قبل استلام الطلب.`;
    } else if (wrongCount > 0) {
      commentEn = `Wrong dish brought ${wrongCount}x before ${dishListEn} (${accRounded}% match · ${waitSec}s wait).`;
      commentAr = `تم تقديم طبق خاطئ ${wrongCount} مرة قبل استلام (${dishListAr}) (دقة ${accRounded}% · ${waitSec} ث).`;
    } else if (accRounded < 90) {
      commentEn = `${dishListEn} arrived in ${waitSec}s, missing ingredients (${accRounded}% match).`;
      commentAr = `وصل (${dishListAr}) خلال ${waitSec} ثانية لكنه ينقصه مكونات (دقة ${accRounded}%).`;
    } else if (speedTier === 'late') {
      commentEn = `${dishListEn} was right (${accRounded}% match), though the wait took ${waitSec}s.`;
      commentAr = `طلب (${dishListAr}) كان مضبوطاً (${accRounded}%) لكن الانتظار طال (${waitSec} ثانية).`;
    } else if (params.isKid) {
      commentEn = `Awesome ${dishListEn}! Got my food fast in ${waitSec}s!`;
      commentAr = `رائع! أحببت (${dishListAr}) ووصل بسرعة خلال ${waitSec} ثانية!`;
    } else if (params.isFamily) {
      commentEn = `Great family order (${dishListEn})! Hot and ${accRounded}% accurate in ${waitSec}s.`;
      commentAr = `طلب عائلي ممتاز (${dishListAr})! ساخن وبدقة ${accRounded}% خلال ${waitSec} ثانية.`;
    } else if (speedTier === 'lightning') {
      commentEn = `Super fast ${dishListEn} in ${waitSec}s with ${accRounded}% accuracy!`;
      commentAr = `خدمة سريعة جداً لـ (${dishListAr}) خلال ${waitSec} ثانية بدقة ${accRounded}%!`;
    } else {
      commentEn = `Fresh ${dishListEn} served in ${waitSec}s (${accRounded}% order accuracy).`;
      commentAr = `طلب (${dishListAr}) طازج خلال ${waitSec} ثانية (دقة ${accRounded}%).`;
    }

    const review: CustomerReview = {
      id: ++this.reviewSeq,
      customerName: params.customerName,
      isVip: params.isVip,
      isFamily: params.isFamily,
      isKid: params.isKid,
      familyLabel: params.familyLabel,
      channel: params.channel,
      platform: params.platform,
      itemIds: safeItems,
      itemNames,
      stars,
      timeRating,
      orderRating,
      speedTier,
      waitSeconds: waitSec,
      accuracyPct: accRounded,
      wrongDishAttempted: wrongCount > 0,
      outcome: params.outcome,
      commentEn,
      commentAr,
      shiftNumber: this.shiftNumber,
      clockLabel: this.getShiftClockLabel(),
      ts: Date.now(),
    };

    this.customerReviews = [review, ...this.customerReviews].slice(0, 60);
    this.totalReviewsCount += 1;
    this.reviewStarsCount += 1;
    this.reviewStarsSum += stars;
    // Prior weight of 2x 5.0★ keeps early rating smooth while reflecting every customer review
    this.rating = Number(
      THREE.MathUtils.clamp(
        (10.0 + this.reviewStarsSum) / (2 + this.reviewStarsCount),
        1.0,
        5.0
      ).toFixed(2)
    );
    return review;
  }

  private getShiftCustomerTarget(shiftNum: number): number {
    if (shiftNum <= 10) {
      return 4 + (shiftNum - 1) * 2;
    }
    return 22 + Math.min(38, shiftNum - 10);
  }

  private getPendingShiftOrderCount(): number {
    let count = 0;
    for (let i = 0; i < this.customers.length; i++) {
      const ph = this.customers[i].phase;
      if (ph === 'entering' || ph === 'queuing' || ph === 'walking-seat' || ph === 'waiting-food') {
        count++;
      }
    }
    for (let i = 0; i < this.onlineOrders.length; i++) {
      if (this.onlineOrders[i].status === 'accepted') {
        count++;
      }
    }
    return count;
  }

  private hasRemainingCustomersToServe(): boolean {
    return this.getPendingShiftOrderCount() > 0;
  }

  private hasEarnedKidsMealCard(): boolean {
    return (this.careerStats.kidsMealCards?.length ?? 0) > 0;
  }

  private hasCompletedSheruBhaiDeal(): boolean {
    return (
      !this.careerStats.sheruBhaiDeparted &&
      (this.careerStats.sheruBhaiDealsAccepted ?? 0) > 0
    );
  }

  private checkShiftGoalCompletion() {
    if (
      this.phase !== 'playing' ||
      this.tutorialMode ||
      this.unlimitedShiftMode ||
      this.shiftDepartureReady ||
      this.boardingCarTimer > 0 ||
      this.driveHomePhase !== 'none'
    ) {
      return;
    }
    if (
      this.shiftOrdersServed >= this.shiftOrderTarget &&
      !this.hasRemainingCustomersToServe()
    ) {
      this.overtimeActive = false;
      this.overtimeTimeLeft = 0;
      this.closingOvertimeNotified = false;
      this.beginShiftDeparture('quota');
    }
  }

  private resetPlayerBlueCar(parkAtHome = false) {
    const pc = this.building.playerCar;
    if (parkAtHome) {
      pc.group.position.set(180.5, 0.0, 44.5);
      pc.group.rotation.set(0, 0, 0);
      this.carHeading = 0;
    } else {
      pc.group.position.set(1.5, 0.0, -14.8);
      pc.group.rotation.set(0, Math.PI, 0);
      this.carHeading = Math.PI;
    }
    this.drivingCar = false;
    this.carSpeed = 0;
    this.carSteerAngle = 0;
    this.carBodyRoll = 0;
    this.carBodyPitch = 0;
    this.carHeadlightsOn = false;
    this.carCamOrbitYaw = 0;
    this.ridingBike = false;
    this.bikeSpeed = 0;
    this.bikeBodyRoll = 0;
    this.bikeBodyPitch = 0;
    this.bikeHeadlightsOn = false;
    this.bikeCamOrbitYaw = 0;
    const primaryBike = this.building?.deliveryBikes?.[0];
    if (primaryBike) {
      primaryBike.group.rotation.x = 0;
      primaryBike.group.rotation.z = 0;
      primaryBike.taillightMat.emissiveIntensity = 0.45;
      if (primaryBike.headPool) primaryBike.headPool.visible = false;
    }
    pc.beaconGroup.visible = false;
    pc.hazardMat.emissiveIntensity = 0;
    pc.brakeMat.emissiveIntensity = 0.25;
    if (pc.headPool) pc.headPool.visible = false;
    if (pc.tailPool) pc.tailPool.visible = false;
    this.building.homeParkingBeacon.visible = false;
    this.building.homeBedBeacon.visible = false;
    this.building.workParkingBeacon.visible = false;
  }

  private isNearPlayerBlueCar(): boolean {
    if (this.playerFloor !== 1 || this.drivingCar) return false;
    const pcPos = this.building.playerCar.group.position;
    const dx = this.playerPos.x - pcPos.x;
    const dz = this.playerPos.z - pcPos.z;
    return dx * dx + dz * dz <= 4.6 * 4.6;
  }

  private isNearHomeDoor(): boolean {
    if (this.playerFloor !== 1 || this.drivingCar) return false;
    const dx = this.playerPos.x - 182.5;
    const dz = this.playerPos.z - 36.0;
    return dx * dx + dz * dz <= 3.6 * 3.6;
  }

  private isNearHomeBed(): boolean {
    if (this.playerFloor !== 1 || this.drivingCar) return false;
    const dx = this.playerPos.x - 191.5;
    const dz = this.playerPos.z - 25.4;
    return dx * dx + dz * dz <= 3.9 * 3.9;
  }

  private isNearRestaurantWorkArrival(): boolean {
    if (this.driveHomePhase !== 'drive-to-work') return false;
    const px = this.drivingCar ? this.building.playerCar.group.position.x : this.playerPos.x;
    const pz = this.drivingCar ? this.building.playerCar.group.position.z : this.playerPos.z;
    const nearFrontPlaza = Math.abs(px) <= 18 && pz >= 9.0 && pz <= 28.0;
    const nearBackLot = Math.abs(px) <= 10.5 && pz >= -25.0 && pz <= -10.5;
    const insideRestaurant = Math.abs(px) <= 4.4 && pz >= -8.5 && pz <= 8.5;
    return nearFrontPlaza || nearBackLot || insideRestaurant;
  }

  private getDriveTargetDistance(): number | null {
    if (this.driveHomePhase === 'drive-to-home') {
      const ref = this.drivingCar ? this.building.playerCar.group.position : this.playerPos;
      return Math.max(0, Math.round(Math.hypot(ref.x - 180.5, ref.z - 44.5)));
    }
    if (this.driveHomePhase === 'at-home-outside') {
      return Math.max(0, Math.round(Math.hypot(this.playerPos.x - 192.2, this.playerPos.z - 24.8)));
    }
    if (this.driveHomePhase === 'drive-to-work') {
      const ref = this.drivingCar ? this.building.playerCar.group.position : this.playerPos;
      return Math.max(0, Math.round(Math.hypot(ref.x - 0, ref.z - 15.0)));
    }
    return null;
  }

  private carCollidesAt(x: number, z: number): boolean {
    const r = 1.45;
    if (x - r < -450 || x + r > 580 || z - r < -58.0 || z + r > 92.2) {
      return true;
    }
    // Main Plaza building row + sidewalk overhang (X = -60.2..60.2, Z = -9.0..11.2)
    if (x + r > -60.2 && x - r < 60.2 && z + r > -9.0 && z - r < 11.2) {
      return true;
    }
    // Rear Waste Dumpster (X = -3.2, Z = -9.75)
    if (x + r > -4.5 && x - r < -1.9 && z + r > -10.6 && z - r < -8.9) {
      return true;
    }
    // Rear Parked Staff Cars
    if (x + r > -5.7 && x - r < -3.3 && z + r > -17.3 && z - r < -12.3) {
      return true;
    }
    if (x + r > -10.0 && x - r < -5.0 && z + r > -23.6 && z - r < -21.2) {
      return true;
    }
    // East Garden Pergola Pavilion (X = 63.5..71.5, Z = 24.5..32.5)
    if (x + r > 63.5 && x - r < 71.5 && z + r > 24.5 && z - r < 32.5) {
      return true;
    }
    // West Parking Lot Staff Fleet (X = -70.8, Z = 16.1, 20.3, 24.5, 32.9, 37.1)
    if (x + r > -73.2 && x - r < -68.4) {
      if ((z + r > 14.8 && z - r < 25.8) || (z + r > 31.6 && z - r < 38.4)) {
        return true;
      }
    }
    // Noor Al-Makkah Apartment Building Structure (X = 176.8..195.2, Z = 20.8..36.4)
    if (x + r > 176.8 && x - r < 195.2 && z + r > 20.8 && z - r < 36.4) {
      return true;
    }
    // Standalone Makkah Boulevard Competitor Restaurant Buildings
    for (let i = 0; i < NEIGHBOR_RESTAURANTS.length; i++) {
      const comp = NEIGHBOR_RESTAURANTS[i];
      if (comp.category !== 'competitor') continue;
      const hw = comp.bayWidth * 0.5;
      if (
        x + r > comp.bx - hw &&
        x - r < comp.bx + hw &&
        z + r > comp.backZ - 0.3 &&
        z - r < comp.frontZ + 0.3
      ) {
        return true;
      }
    }
    // All parked front-lot cars & side-to-side city apartments/buildings
    const cityCols = this.building.cityColliders;
    for (let i = 0; i < cityCols.length; i++) {
      const b = cityCols[i];
      if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        return true;
      }
    }
    // Makkah Boulevard 8-Lane Highway North Guardrail (Z = 53.45) & Center Median Barrier (Z = 73.5)
    // Open ramp/crossover gaps including outer west/east avenues
    const inHighwayGap =
      (x > -271.2 && x < -258.8) ||
      (x > -165.2 && x < -150.8) ||
      (x > -45.2 && x < -34.8) ||
      (x > 32.8 && x < 47.2) ||
      (x > 73.8 && x < 83.2) ||
      (x > 172.8 && x < 195.2) ||
      (x > 250.8 && x < 267.2) ||
      (x > 328.8 && x < 341.2);
    if (!inHighwayGap) {
      if (z + r > 52.9 && z - r < 54.0) return true;
      if (z + r > 72.7 && z - r < 74.3) return true;
    }
    return false;
  }

  public enterDrivingCar() {
    if (
      this.phase !== 'playing' ||
      this.drivingCar ||
      this.boardingCarTimer > 0 ||
      this.driveHomePhase === 'sleeping' ||
      this.frozenByAdmin
    ) {
      return;
    }
    this.playerFloor = 1;
    this.freeCam = false;
    this.flyMode = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.cruiseWalk = false;
    this.focusZoomToggle = false;
    this.activeEmote = null;
    this.autoMoveActive = false;
    this.drivingCar = true;
    this.carSpeed = 0;
    this.carSteerAngle = 0;
    this.carBodyRoll = 0;
    this.carBodyPitch = 0;
    this.carHeading = this.building.playerCar.group.rotation.y;
    this.carCamOrbitYaw = 0;
    this.carHeadlightsOn = this.lastNightFactor > 0.35;
    this.handMount.visible = false;
    if (this.localBodyRig) {
      this.localBodyRig.group.visible = false;
    }
    const pc = this.building.playerCar;
    pc.beaconGroup.visible = false;
    if (pc.headPool) pc.headPool.visible = this.carHeadlightsOn;
    if (pc.tailPool) pc.tailPool.visible = this.carHeadlightsOn;
    pc.brakeMat.emissiveIntensity = 1.4;
    soundEngine.playCarStart();
    if (this.driveHomePhase === 'drive-to-home') {
      this.showToast('Drive East on Makkah Highway to Noor Al-Makkah Residences (Apartment)!');
    } else if (this.driveHomePhase === 'drive-to-work') {
      const brandLabel =
        this.restaurantBrandMode === 'sheru'
          ? 'SHERU BITES Restaurant'
          : 'Arbish Bites Restaurant';
      this.showToast(`Drive West on Makkah Highway back to ${brandLabel}!`);
    } else {
      this.showToast('Driving your SUV! W/S Drive · A/D Steer · U Lights · H Horn · E Exit');
    }
    this.emitHud(true);
  }

  public exitDrivingCar() {
    if (!this.drivingCar) return;
    const pcPos = this.building.playerCar.group.position;
    const sinH = Math.sin(this.carHeading);
    const cosH = Math.cos(this.carHeading);
    const candidates: Array<[number, number]> = [
      [pcPos.x - cosH * 1.95, pcPos.z + sinH * 1.95],
      [pcPos.x + cosH * 1.95, pcPos.z - sinH * 1.95],
      [pcPos.x - sinH * 2.9, pcPos.z - cosH * 2.9],
      [pcPos.x + sinH * 2.9, pcPos.z + cosH * 2.9],
      [pcPos.x, pcPos.z],
    ];
    let exitX = pcPos.x;
    let exitZ = pcPos.z;
    for (let i = 0; i < candidates.length; i++) {
      const cx = candidates[i][0];
      const cz = candidates[i][1];
      if (!this.collidesAt(cx, cz)) {
        exitX = cx;
        exitZ = cz;
        break;
      }
    }
    this.drivingCar = false;
    this.carSpeed = 0;
    this.carBodyRoll = 0;
    this.carBodyPitch = 0;
    this.building.playerCar.group.rotation.x = 0;
    this.building.playerCar.group.rotation.z = 0;
    this.building.playerCar.brakeMat.emissiveIntensity = 0.25;
    this.playerFloor = 1;
    this.playerPos.set(exitX, 1.66, exitZ);
    this.yaw = this.carHeading + Math.PI;
    this.pitch = -0.04;
    this.handMount.visible = !(this.thirdPersonCam && !this.freeCam);
    if (
      this.driveHomePhase === 'drive-to-home' &&
      Math.hypot(exitX - 182.5, exitZ - 36.0) <= 28
    ) {
      this.driveHomePhase = 'at-home-outside';
      this.showToast('Walk inside the Apartment Entrance Door to your Bedroom to sleep!');
    } else if (
      this.driveHomePhase === 'drive-to-work' &&
      this.isNearRestaurantWorkArrival()
    ) {
      this.arriveAndStartNextShift();
      return;
    } else {
      this.showToast('Exited car — press E near your SUV anytime to drive');
    }
    soundEngine.playPlop();
    this.emitHud(true);
  }

  public toggleCarHeadlights() {
    if (!this.drivingCar) return;
    this.carHeadlightsOn = !this.carHeadlightsOn;
    const pc = this.building.playerCar;
    if (pc.headPool) pc.headPool.visible = this.carHeadlightsOn;
    if (pc.tailPool) pc.tailPool.visible = this.carHeadlightsOn;
    soundEngine.playUiClick();
    this.showToast(this.carHeadlightsOn ? 'Headlights ON (U)' : 'Headlights OFF (U)');
    this.emitHud(true);
  }

  public honkCarHorn() {
    if (!this.drivingCar || this.carHornCooldown > 0) return;
    this.carHornCooldown = 0.45;
    soundEngine.playCarHorn();
    const pc = this.building.playerCar;
    pc.hazardMat.emissiveIntensity = 2.4;
  }

  private getDeliveryBikeDistance(): number | null {
    const bike = this.building?.deliveryBikes?.[0];
    if (!bike || this.playerFloor !== 1 || this.drivingCar || this.ridingBike) {
      return null;
    }
    return Math.max(
      0,
      Math.round(
        Math.hypot(
          this.playerPos.x - bike.group.position.x,
          this.playerPos.z - bike.group.position.z
        )
      )
    );
  }

  private isNearDeliveryBike(): boolean {
    const bike = this.building?.deliveryBikes?.[0];
    if (!bike || this.playerFloor !== 1 || this.drivingCar || this.ridingBike) {
      return false;
    }
    return (
      Math.hypot(
        this.playerPos.x - bike.group.position.x,
        this.playerPos.z - bike.group.position.z
      ) <= 4.4
    );
  }

  private ensureActiveHomeDeliveryOrder() {
    const hasAccepted = this.onlineOrders.some((o) => o.status === 'accepted');
    if (hasAccepted) return;
    const pending = this.onlineOrders.find((o) => o.status === 'pending');
    if (pending) {
      this.acceptOnlineOrder(pending);
      return;
    }
    this.spawnOnlineOrder();
    const spawned = this.onlineOrders[this.onlineOrders.length - 1];
    if (spawned && spawned.status === 'pending') {
      this.acceptOnlineOrder(spawned);
    }
  }

  public enterRidingBike() {
    const bike = this.building?.deliveryBikes?.[0];
    if (
      !bike ||
      this.phase !== 'playing' ||
      this.ridingBike ||
      this.drivingCar ||
      this.boardingCarTimer > 0 ||
      this.driveHomePhase === 'sleeping' ||
      this.frozenByAdmin
    ) {
      return;
    }
    this.playerFloor = 1;
    this.freeCam = false;
    this.flyMode = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.cruiseWalk = false;
    this.focusZoomToggle = false;
    this.activeEmote = null;
    this.autoMoveActive = false;
    this.localPlayerRole = 'delivery';
    if (this.localBodyRig) {
      this.localBodyRig.setPlayerRole('delivery');
    }
    this.ridingBike = true;
    this.bikeSpeed = 0;
    this.bikeBodyRoll = 0;
    this.bikeBodyPitch = 0;
    this.bikeHeading = bike.group.rotation.y;
    this.bikeCamOrbitYaw = 0;
    this.bikeHeadlightsOn = this.lastNightFactor > 0.35;
    this.handMount.visible = false;
    if (this.localBodyRig) {
      this.localBodyRig.group.visible = false;
    }
    if (bike.headPool) bike.headPool.visible = this.bikeHeadlightsOn;
    bike.taillightMat.emissiveIntensity = this.bikeHeadlightsOn ? 2.2 : 1.0;
    this.ensureActiveHomeDeliveryOrder();
    soundEngine.playBikeHorn(this.deliveryBikeConfig.hornSound);
    this.showToast(
      'Delivery Rider mode! Follow the GPS to the customer home · W/S Ride · A/D Lean · H Horn/Bell · U Lights · E Exit'
    );
    this.emitHud(true);
  }

  public becomeDeliveryRider() {
    if (this.phase !== 'playing') return;
    if (this.drivingCar) {
      this.exitDrivingCar();
    }
    this.localPlayerRole = 'delivery';
    if (this.localBodyRig) {
      this.localBodyRig.setPlayerRole('delivery');
    }
    if (this.ridingBike) {
      this.ensureActiveHomeDeliveryOrder();
      this.showToast('You are on duty as an Urban Spice Delivery Rider! Check your GPS for the next home drop.');
      this.emitHud(true);
      return;
    }
    this.enterRidingBike();
  }

  public exitRidingBike() {
    if (!this.ridingBike) return;
    const bike = this.building.deliveryBikes[0];
    const bPos = bike.group.position;
    const sinH = Math.sin(this.bikeHeading);
    const cosH = Math.cos(this.bikeHeading);
    const candidates: Array<[number, number]> = [
      [bPos.x - cosH * 1.45, bPos.z + sinH * 1.45],
      [bPos.x + cosH * 1.45, bPos.z - sinH * 1.45],
      [bPos.x - sinH * 1.85, bPos.z - cosH * 1.85],
      [bPos.x + sinH * 1.85, bPos.z + cosH * 1.85],
      [bPos.x, bPos.z],
    ];
    let exitX = bPos.x;
    let exitZ = bPos.z;
    for (let i = 0; i < candidates.length; i++) {
      const cx = candidates[i][0];
      const cz = candidates[i][1];
      if (!this.collidesAt(cx, cz)) {
        exitX = cx;
        exitZ = cz;
        break;
      }
    }
    this.ridingBike = false;
    this.bikeSpeed = 0;
    this.bikeBodyRoll = 0;
    this.bikeBodyPitch = 0;
    bike.group.rotation.x = 0;
    bike.group.rotation.z = 0;
    bike.taillightMat.emissiveIntensity = 0.45;
    this.playerFloor = 1;
    this.playerPos.set(exitX, 1.66, exitZ);
    this.yaw = this.bikeHeading + Math.PI;
    this.pitch = -0.04;
    this.handMount.visible = !(this.thirdPersonCam && !this.freeCam);
    soundEngine.playPlop();
    this.showToast('Parked your delivery bike — press E near it anytime to ride!');
    this.emitHud(true);
  }

  public toggleBikeHeadlights() {
    if (!this.ridingBike) return;
    this.bikeHeadlightsOn = !this.bikeHeadlightsOn;
    const bike = this.building.deliveryBikes[0];
    if (bike?.headPool) bike.headPool.visible = this.bikeHeadlightsOn;
    if (bike) bike.taillightMat.emissiveIntensity = this.bikeHeadlightsOn ? 2.4 : 0.9;
    soundEngine.playUiClick();
    this.showToast(this.bikeHeadlightsOn ? 'Bike Headlight ON (U)' : 'Bike Headlight OFF (U)');
    this.emitHud(true);
  }

  public honkBikeHorn() {
    if (!this.ridingBike || this.bikeHornCooldown > 0) return;
    this.bikeHornCooldown = 0.42;
    soundEngine.playBikeHorn(this.deliveryBikeConfig.hornSound);
  }

  private beginShiftDeparture(reason: 'quota' | 'time') {
    if (
      this.phase !== 'playing' ||
      this.shiftDepartureReady ||
      this.boardingCarTimer > 0 ||
      this.driveHomePhase !== 'none'
    ) {
      return;
    }
    if (
      !this.tutorialMode &&
      !this.unlimitedShiftMode &&
      this.shiftNumber > 0 &&
      this.shiftNumber % 20 === 0 &&
      this.lastAnasInspectionShift !== this.shiftNumber
    ) {
      if (!this.anasInspector) {
        this.startAnasInspection(this.shiftNumber, reason);
      }
      return;
    }
    this.shiftDepartureReady = true;
    this.shiftDepartureReason = reason;
    this.shiftTimeLeft = 0;
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = false;
    this.driveHomeArrivalNoticeShown = false;
    // Clear unaccepted online offers when work ends so player can leave freely
    this.onlineOrders = this.onlineOrders.filter((o) => {
      if (o.status === 'pending') {
        this.releaseOnlineCourier(o.id, false);
        return false;
      }
      return true;
    });
    this.activeRandomEvent = null;
    this.randomEventNextTimer = 0;
    const pc = this.building.playerCar;
    pc.beaconGroup.visible = true;
    pc.brakeMat.emissiveIntensity = 1.6;
    if (pc.headPool) pc.headPool.visible = true;
    if (pc.tailPool) pc.tailPool.visible = true;
    soundEngine.playChallengeWin();

    if (this.gameSettings.shiftEndMode === 'drive-home') {
      this.driveHomePhase = 'drive-to-home';
      this.pendingNextShiftNumber = this.shiftNumber + 1;
      this.building.homeParkingBeacon.visible = true;
      this.building.homeBedBeacon.visible = true;
      this.showToast(
        'Shift work done! Get in your car (Back Lot), drive the Highway East to your Apartment, and sleep in your Bedroom!'
      );
    } else {
      this.driveHomePhase = 'none';
      this.showToast(
        'Shift work complete! Walk out the back exit to the rear parking lot and get in your Blue SUV!'
      );
    }
    this.emitHud(true);
  }

  private enterBlueCarToEndShift() {
    if (this.phase !== 'playing' || !this.shiftDepartureReady || this.boardingCarTimer > 0) return;
    if (this.gameSettings.shiftEndMode === 'drive-home') {
      this.enterDrivingCar();
      return;
    }
    this.boardingCarTimer = 1.45;
    this.freeCam = false;
    this.flyMode = false;
    this.freeMouseLook = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.cruiseWalk = false;
    this.focusZoomToggle = false;
    this.activeEmote = null;
    this.setHeldItem(null);
    this.handMount.visible = false;
    if (this.localBodyRig) {
      this.localBodyRig.group.visible = false;
    }
    this.building.playerCar.beaconGroup.visible = false;
    soundEngine.playCarStart();
    this.showToast('Getting into your Blue Car — Shift complete!');
    this.emitHud(true);
  }

  public enterBlueCarFromProximity() {
    if (this.drivingCar) {
      if (this.driveHomePhase === 'drive-to-work' && this.isNearRestaurantWorkArrival()) {
        this.arriveAndStartNextShift();
      } else {
        this.exitDrivingCar();
      }
      return;
    }
    if (!this.isNearPlayerBlueCar()) return;
    if (this.shiftDepartureReady && this.gameSettings.shiftEndMode === 'normal') {
      this.enterBlueCarToEndShift();
    } else {
      this.enterDrivingCar();
    }
  }

  public startSleepInBedroom() {
    if (
      this.phase !== 'playing' ||
      (this.driveHomePhase !== 'drive-to-home' && this.driveHomePhase !== 'at-home-outside')
    ) {
      return;
    }
    this.drivingCar = false;
    this.carSpeed = 0;
    this.ridingBike = false;
    this.bikeSpeed = 0;
    this.driveHomePhase = 'sleeping';
    this.sleepTimer = 2.1;
    this.freeCam = false;
    this.flyMode = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.cruiseWalk = false;
    this.autoMoveActive = false;
    this.setHeldItem(null);
    this.building.homeBedBeacon.visible = false;
    this.building.homeParkingBeacon.visible = false;
    soundEngine.playSleepChime();
    this.showToast('Sleeping in your Apartment Bedroom... Resting up for tomorrow!');
    this.emitHud(true);
  }

  public startDriveBackToRestaurant(nextShiftNum = 2, unlimited = false) {
    const clampedNext = Math.max(1, Math.round(nextShiftNum));
    const useSheruBrand = this.gameSettings.festivalTheme === 'sheru';
    this.soldToSheruBhai = false;
    this.setRestaurantBrandMode(useSheruBrand ? 'sheru' : 'arbish');
    this.syncSheruResident();
    soundEngine.unlock();
    soundEngine.startMusic();
    soundEngine.playDoorChime();
    this.phase = 'playing';
    this.driveHomePhase = 'drive-to-work';
    this.shiftDepartureReady = false;
    this.boardingCarTimer = 0;
    this.pendingNextShiftNumber = clampedNext;
    this.pendingNextUnlimited = unlimited;
    this.unlimitedShiftMode = unlimited;
    this.sleepTimer = 0;
    this.shiftTimeLeft = this.shiftDuration;
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = false;
    this.freeCam = false;
    this.flyMode = false;
    this.freeMouseLook = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.cruiseWalk = false;
    this.focusZoomToggle = false;
    this.activeEmote = null;
    this.autoMoveActive = false;
    this.setHeldItem(null);
    this.clearKitchenState();
    this.clearAllCustomers();
    this.dropOffPhase = 'idle';
    this.building.dropOffCar.group.visible = false;
    this.resetPlayerBlueCar(true);
    this.building.workParkingBeacon.visible = true;
    this.playerFloor = 1;
    this.playerPos.set(190.4, 1.66, 25.6);
    this.yaw = Math.PI * 0.65;
    this.pitch = -0.05;
    this.handMount.visible = !(this.thirdPersonCam && !this.freeCam);
    const brandName = useSheruBrand ? 'SHERU BITES' : 'Arbish Bites';
    this.showToast(
      `Good morning! Walk out to your car and drive West to ${brandName} to start Shift ${clampedNext}!`
    );
    this.emitHud(true);
  }

  public arriveAndStartNextShift() {
    if (this.phase !== 'playing' || this.driveHomePhase !== 'drive-to-work') return;
    const targetShift = this.pendingNextShiftNumber;
    const isUnlimited = this.pendingNextUnlimited;
    this.driveHomePhase = 'none';
    this.drivingCar = false;
    this.carSpeed = 0;
    this.ridingBike = false;
    this.bikeSpeed = 0;
    this.building.workParkingBeacon.visible = false;
    this.startShift(targetShift, false, isUnlimited, false);
    const brandName =
      this.restaurantBrandMode === 'sheru'
        ? 'SHERU BITES'
        : 'Arbish Bites';
    this.showToast(`Arrived at ${brandName} — Shift ${targetShift} started!`);
    this.emitHud(true);
  }

  private finishCurrentShift(reason: 'quota' | 'time') {
    if (this.phase !== 'playing') return;
    this.shiftTimeLeft = 0;
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = false;
    this.shiftDepartureReady = false;
    this.boardingCarTimer = 0;
    this.driveHomePhase = 'none';
    this.sleepTimer = 0;
    this.resetPlayerBlueCar(false);
    // Clear any unaccepted online offers when the shift concludes
    this.onlineOrders = this.onlineOrders.filter((o) => {
      if (o.status === 'pending') {
        this.releaseOnlineCourier(o.id, false);
        return false;
      }
      return true;
    });
    this.activeRandomEvent = null;
    this.randomEventNextTimer = 0;
    this.careerStats.shiftsCompleted += 1;
    const shiftCreditReward = calculateShiftCompletionCredits(
      this.shiftNumber,
      this.careerStats.shiftsCompleted,
      this.shiftOrdersServed
    );
    this.careerStats.credits = Math.max(
      0,
      (this.careerStats.credits || 0) + shiftCreditReward.totalCredits
    );
    this.lastShiftCreditsEarned += shiftCreditReward.totalCredits;
    this.syncCouponMilestones(false);
    this.recordCareerMoney(0);
    soundEngine.playChallengeWin();
    this.phase = 'shift-end';
    const creditNote = shiftCreditReward.milestoneLabelEn
      ? ` +${shiftCreditReward.totalCredits} Credits (${shiftCreditReward.milestoneLabelEn}!)`
      : ` +${shiftCreditReward.totalCredits} Credits`;
    if (this.soldToSheruBhai) {
      this.showToast(
        `Sold to Sheru Bhai! Restaurant renamed to SHERU BITES (+10,000 SAR) — Start again from Shift 1!${creditNote}`
      );
    } else if (this.unlimitedShiftMode) {
      this.showToast(
        `Unlimited Shift Ended — served ${this.shiftOrdersServed} customers!${creditNote}`
      );
    } else if (this.shiftNumber === 100) {
      this.showToast(
        `Shift 100 Milestone Complete (${this.shiftOrdersServed}/${this.shiftOrderTarget}) — Unlimited shifts continue!${creditNote}`
      );
    } else {
      this.showToast(
        reason === 'quota'
          ? `Shift ${this.shiftNumber} Complete — served all ${this.shiftOrdersServed} customers!${creditNote}`
          : `Closing time! Shift ${this.shiftNumber} Complete (${this.shiftOrdersServed}/${this.shiftOrderTarget} served)${creditNote}`
      );
    }
    if (this.isPointerLocked) {
      document.exitPointerLock?.();
    }
    this.emitHud(true);
  }

  private failCurrentShift() {
    if (this.phase !== 'playing') return;
    this.shiftTimeLeft = 0;
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = true;
    this.shiftDepartureReady = false;
    this.boardingCarTimer = 0;
    this.driveHomePhase = 'none';
    this.sleepTimer = 0;
    this.resetPlayerBlueCar(false);
    for (let i = 0; i < this.onlineOrders.length; i++) {
      this.releaseOnlineCourier(this.onlineOrders[i].id, false);
    }
    this.onlineOrders = [];
    this.activeRandomEvent = null;
    this.randomEventNextTimer = 0;
    this.clearAllCustomers();
    this.markTutorialSeen();
    soundEngine.playErrorBuzz();
    this.phase = 'shift-end';
    this.showToast(
      `Shift ${this.shiftNumber} Failed — 1:00 overtime expired (${this.shiftOrdersServed}/${this.shiftOrderTarget} served). Restart shift!`
    );
    if (this.isPointerLocked) {
      document.exitPointerLock?.();
    }
    this.emitHud(true);
  }

  // =========================================================================
  // PUBLIC CONTROLS FOR REACT HUD
  // =========================================================================
  public endUnlimitedShift() {
    if (this.phase !== 'playing' || !this.unlimitedShiftMode) return;
    if (this.shiftDepartureReady) {
      this.showToast(
        this.gameSettings.shiftEndMode === 'drive-home'
          ? 'Drive your car home on the highway and sleep in your apartment bedroom to finish the shift!'
          : 'Walk out the back exit to the rear parking lot and get in your Blue SUV!'
      );
      return;
    }
    this.beginShiftDeparture('quota');
  }

  public returnToTitleLobby() {
    this.phase = 'title';
    this.tutorialMode = false;
    this.unlimitedShiftMode = false;
    this.isRushShift = false;
    this.activeRandomEvent = null;
    this.randomEventNextTimer = 0;
    this.shift5BusinessmanSpawned = false;
    this.shift5BusinessmanDelayTimer = 0;
    this.businessmanDealCompletedThisShift = false;
    this.completedBusinessmanSnapshot = null;
    this.sheruShift25Spawned = false;
    this.sheruShift25DelayTimer = 0;
    this.soldToSheruBhai = false;
    this.sheruTakeoverFlashTimer = 0;
    this.setRestaurantBrandMode(
      this.gameSettings.festivalTheme === 'sheru' ? 'sheru' : 'arbish'
    );
    this.clearSheruEntourage();
    this.clearAnasInspector();
    this.lastAnasInspectionShift = 0;
    this.syncSheruResident();
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = false;
    this.shiftDepartureReady = false;
    this.boardingCarTimer = 0;
    this.driveHomePhase = 'none';
    this.sleepTimer = 0;
    this.resetPlayerBlueCar(false);
    this.freeCam = false;
    this.freeMouseLook = false;
    this.flyMode = false;
    this.sprintToggle = false;
    this.crouchToggle = false;
    this.focusZoomToggle = false;
    this.setHeldItem(null);
    this.heldTrayAccuracy = 100;
    this.accuracySum = 0;
    this.accuracyCount = 0;
    this.lastServeBreakdown = null;
    this.lastServeBreakdownTimer = 0;
    this.customerReviews = [];
    this.reviewSeq = 0;
    this.reviewStarsSum = 0;
    this.reviewStarsCount = 0;
    this.totalReviewsCount = 0;
    this.rating = 5.0;
    this.clearKitchenState();
    this.clearAllCustomers();
    soundEngine.updateWeatherAudio(0, true);
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    this.emitHud(true);
  }

  private hasSeenTutorial(): boolean {
    try {
      if (window.localStorage.getItem('arbish-tutorial-seen-v1') === '1') return true;
    } catch {
      // Ignore storage read issues
    }
    return (
      this.careerStats.totalOrdersServed > 0 ||
      this.careerStats.shiftsCompleted > 0 ||
      this.careerStats.highestShiftReached > 1
    );
  }

  private markTutorialSeen() {
    try {
      window.localStorage.setItem('arbish-tutorial-seen-v1', '1');
    } catch {
      // Ignore storage write issues
    }
  }

  public startShift(
    shiftNum = 1,
    tutorial = false,
    unlimited = false,
    allowAutoTutorial = true
  ) {
    const clampedShift = Math.max(1, Math.round(shiftNum));
    const shouldAutoTutorial =
      allowAutoTutorial && !tutorial && !unlimited && clampedShift === 1 && !this.hasSeenTutorial();
    const effectiveTutorial = tutorial || shouldAutoTutorial;
    if (effectiveTutorial) {
      this.markTutorialSeen();
    }

    soundEngine.unlock();
    soundEngine.startMusic();
    soundEngine.playShiftStart();
    this.shiftNumber = clampedShift;
    this.touchDailyStreak(true);
    this.ensureDailyMissionForToday();
    this.careerStats.highestShiftReached = Math.max(
      this.careerStats.highestShiftReached,
      clampedShift
    );
    this.saveCareerStats();
    this.phase = 'playing';
    this.tutorialMode = effectiveTutorial;
    this.unlimitedShiftMode = !effectiveTutorial && unlimited;
    this.isRushShift = !effectiveTutorial && clampedShift % 10 === 0;
    this.activeRandomEvent = null;
    this.randomEventNextTimer = this.isRushShift ? 4.5 : 0;
    this.unlimitedElapsed = 0;
    this.tutorialStep = 0;
    this.tutorialWalkInServed = false;
    this.tutorialOnlineDispatched = false;
    this.tutorialDrinkServed = false;
    this.tutorialAfkToggled = false;
    // 5x faster clock: 12:00 PM -> 3:00 AM (900 in-game minutes) over 180 real seconds
    this.shiftDuration = 180;
    this.shiftTimeLeft = this.shiftDuration;
    this.closingOvertimeNotified = false;
    this.overtimeActive = false;
    this.overtimeTimeLeft = 0;
    this.shiftFailed = false;
    this.shiftDepartureReady = false;
    this.boardingCarTimer = 0;
    this.driveHomePhase = 'none';
    this.sleepTimer = 0;
    this.resetPlayerBlueCar(false);
    this.shiftOrdersServed = 0;
    this.shiftOrderTarget = this.getShiftCustomerTarget(clampedShift);
    this.shiftItemCounts = {};
    this.lastShiftCreditsEarned = 0;
    this.freeCam = false;
    this.freeMouseLook = false;
    this.targetFov = 62;
    this.heldTrayAccuracy = 100;
    this.lastServeBreakdown = null;
    this.lastServeBreakdownTimer = 0;
    if (clampedShift === 1) {
      this.money = 0;
      this.tips = 0;
      this.ordersServed = 0;
      this.ordersMissed = 0;
      this.onlineDispatched = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.soloBurgersServedThisRun = 0;
      this.solo100CouponAwardedThisRun = false;
      this.soloRunActive = this.onlinePartyPlayerCount <= 1 && this.remotePlayers.size === 0;
      this.rating = 5.0;
      this.customerReviews = [];
      this.reviewSeq = 0;
      this.reviewStarsSum = 0;
      this.reviewStarsCount = 0;
      this.totalReviewsCount = 0;
      this.accuracySum = 0;
      this.accuracyCount = 0;
      this.dailyChallenge.completedCount = 0;
      this.shiftCleanupsCount = 0;
      this.clearAllWorkers();
      this.stock = {
        buns: 12,
        cheese: 14,
        patties: 12,
        chicken: 10,
        fries: 12,
        sides: 10,
        veggies: 14,
        sauces: 16,
        drinks: 14,
      };
    }
    this.rollDailyChallenge(false);
    this.clearKitchenState();
    this.clearAllCustomers();
    this.dropOffPhase = 'idle';
    this.dropOffTimer = 0;
    this.dropOffSpeed = 0;
    this.dropOffSpawned = false;
    this.building.dropOffCar.group.visible = false;
    this.building.dropOffCar.group.position.x = -75;
    this.weather = 'sunny';
    this.weatherTimer = 42 + Math.random() * 18;
    this.cloudFactor = 0;
    this.rainFactor = 0;
    this.sprintToggle = false;
    soundEngine.updateWeatherAudio(0, true);
    this.spawnTimer = effectiveTutorial ? 999 : 0.4;
    this.onlineSpawnTimer = effectiveTutorial ? 999 : Math.max(2.2, 4.5 - clampedShift * 0.04);
    const shouldSpawnBiz = !effectiveTutorial && clampedShift === 5 && !this.hasEarnedKidsMealCard();
    const shouldSpawnSheru =
      !effectiveTutorial &&
      clampedShift === 25 &&
      !this.hasCompletedSheruBhaiDeal() &&
      !this.careerStats.sheruBhaiDeparted;
    this.shift5BusinessmanSpawned = false;
    this.businessmanDealCompletedThisShift = false;
    this.completedBusinessmanSnapshot = null;
    this.shift5BusinessmanDelayTimer = shouldSpawnBiz ? 2.0 : 0;
    this.sheruShift25Spawned = false;
    this.soldToSheruBhai = false;
    this.sheruTakeoverFlashTimer = 0;
    this.setRestaurantBrandMode(
      this.gameSettings.festivalTheme === 'sheru' ? 'sheru' : 'arbish'
    );
    this.clearSheruEntourage();
    this.clearAnasInspector();
    if (clampedShift === 1 || this.lastAnasInspectionShift !== clampedShift) {
      this.lastAnasInspectionShift = 0;
    }
    this.syncSheruResident();
    this.sheruShift25DelayTimer = shouldSpawnSheru ? 2.6 : 0;
    this.jumpToStation('counter');
    this.renderer.domElement.focus({ preventScroll: true });

    if (effectiveTutorial) {
      this.spawnCustomer('classic-burger');
      this.showToast('Tutorial Mode — follow the top guide to cook & dispatch!');
    } else if (this.unlimitedShiftMode) {
      this.showToast(
        shouldSpawnSheru
          ? 'Shift 25 VIP Alert: Sheru Bhai & his bodyguards are coming with a 10,000 Arban Tarban Dollar buyout offer!'
          : shouldSpawnBiz
            ? 'Shift 5 Unlimited! Businessman Anas Azad will arrive soon with a 10× Kids Meal (+200 Credits & Card) deal!'
            : 'Unlimited Shift Mode active — play as long as you want!'
      );
    } else if (shouldSpawnSheru) {
      this.showToast(
        'Shift 25 VIP Alert: Sheru Bhai & his bodyguards are arriving with a 10,000 Arban Tarban Dollar buyout offer!'
      );
    } else if (this.isRushShift) {
      this.showToast(
        `RUSH SHIFT ${clampedShift}! Heavy HungerStation & dining rush + live Random Events!`
      );
    } else if (shouldSpawnBiz) {
      this.showToast(
        'Shift 5 Special: Businessman Anas Azad is coming with a 200 Credits + Card offer for 10 Kids Meals!'
      );
    } else if (this.dailyMission.assignedOnFirstLoginToday && !this.dailyMission.completed && !this.dailyMissionAnnouncedThisSession) {
      this.dailyMissionAnnouncedThisSession = true;
      const missionMeta = DAILY_MISSIONS.find((m) => m.id === this.dailyMission.id);
      this.showToast(
        `Daily Mission Assigned: ${missionMeta?.label ?? 'Complete goal'} (+${this.dailyMission.reward} SAR bonus)!`
      );
    } else {
      this.showToast(
        `Shift ${clampedShift} started — serve ${this.shiftOrderTarget} customers!`
      );
    }
    this.emitHud(true);
  }

  public skipTutorial() {
    if (!this.tutorialMode) return;
    this.markTutorialSeen();
    this.tutorialMode = false;
    const hasActiveCustomer = this.customers.some(
      (c) =>
        c.phase === 'entering' ||
        c.phase === 'queuing' ||
        c.phase === 'walking-seat' ||
        c.phase === 'waiting-food'
    );
    this.spawnTimer = hasActiveCustomer ? 8.0 : 1.5;
    this.onlineSpawnTimer = 4.5;
    this.showToast(`Tutorial skipped — serve ${this.shiftOrderTarget} customers for Shift ${this.shiftNumber}!`);
    this.emitHud(true);
  }

  public finishTutorial() {
    if (!this.tutorialMode) return;
    this.markTutorialSeen();
    this.tutorialMode = false;
    this.shiftOrdersServed = 0;
    this.shiftItemCounts = {};
    this.lastShiftCreditsEarned = 0;
    this.money = Number((this.money + 25).toFixed(2));
    this.recordCareerMoney(25);
    const hasActiveCustomer = this.customers.some(
      (c) =>
        c.phase === 'entering' ||
        c.phase === 'queuing' ||
        c.phase === 'walking-seat' ||
        c.phase === 'waiting-food'
    );
    this.spawnTimer = hasActiveCustomer ? 8.0 : 2.0;
    this.onlineSpawnTimer = 5.0;
    soundEngine.playChallengeWin();
    this.showToast(`Tutorial Complete! +25 SAR bonus — serve ${this.shiftOrderTarget} customers to finish Shift 1!`);
    this.emitHud(true);
  }

  public rollDailyChallenge(userTriggered = false, force = false) {
    if (!getPlayableVersionMeta(this.playableVersion).allowDailyChallenges) {
      if (userTriggered) {
        this.showToast(`Daily Challenges arrived in v2.0 (currently playing v${this.playableVersion})`);
      }
      return;
    }
    if (userTriggered && !force && this.dailyChallenge.status === 'active') {
      this.showToast('Finish or wait out the current Daily Challenge before changing it!');
      return;
    }
    const candidates = DAILY_CHALLENGES.filter((c) => c.id !== this.dailyChallenge.id);
    const pool = candidates.length > 0 ? candidates : DAILY_CHALLENGES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    this.dailyChallenge = {
      id: picked.id,
      progress: 0,
      target: picked.target,
      timeLeft: picked.timeLimit,
      timeLimit: picked.timeLimit,
      reward: picked.reward,
      status: 'active',
      completedCount: this.dailyChallenge.completedCount,
    };
    this.dailyChallengeCooldown = 0;
    if (userTriggered) {
      soundEngine.playReadyDing();
      this.showToast(`New Daily Challenge active (+${picked.reward} SAR bonus)!`);
    }
    this.emitHud(true);
  }

  private recordChallengeServe(
    menuId: MenuItemId,
    source: 'walkin' | 'online',
    tipEarned: number
  ) {
    if (this.dailyChallenge.status !== 'active') return;
    let nextProgress = this.dailyChallenge.progress;
    const id = this.dailyChallenge.id;

    if (id === 'burgers-rush') {
      if (BURGER_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'fries-blitz') {
      if (FRIES_SIDES_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'delivery-sprint') {
      if (source === 'online') nextProgress += 1;
    } else if (id === 'drinks-refresh') {
      if (DRINK_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'combo-streak') {
      nextProgress = Math.max(nextProgress, this.streak);
    } else if (id === 'shift-orders') {
      nextProgress += 1;
    } else if (id === 'tips-hustle') {
      nextProgress = Number((nextProgress + tipEarned).toFixed(1));
    }

    if (nextProgress === this.dailyChallenge.progress) return;
    this.dailyChallenge.progress = Math.min(this.dailyChallenge.target, nextProgress);

    if (this.dailyChallenge.progress >= this.dailyChallenge.target) {
      this.dailyChallenge.status = 'completed';
      this.dailyChallenge.completedCount += 1;
      this.dailyChallengeCooldown = 7.0;
      this.money = Number((this.money + this.dailyChallenge.reward).toFixed(2));
      this.careerStats.challengesCompleted += 1;
      this.recordCareerMoney(this.dailyChallenge.reward);
      soundEngine.playChallengeWin();
      this.showToast(
        `Daily Challenge Complete! +${this.dailyChallenge.reward} SAR bonus earned!`
      );
    }
  }

  private recordDailyMissionServe(
    menuId: MenuItemId,
    source: 'walkin' | 'online',
    earnedAmount: number
  ) {
    this.ensureDailyMissionForToday();
    if (this.dailyMission.completed) return;

    let nextProgress = this.dailyMission.progress;
    const id = this.dailyMission.id;

    if (id === 'serve-10-customers') {
      nextProgress += 1;
    } else if (id === 'serve-6-burgers') {
      if (BURGER_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'dispatch-5-deliveries') {
      if (source === 'online') nextProgress += 1;
    } else if (id === 'serve-6-sides') {
      if (FRIES_SIDES_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'serve-5-drinks') {
      if (DRINK_CHALLENGE_ITEMS.has(menuId)) nextProgress += 1;
    } else if (id === 'earn-180-riyal') {
      nextProgress = Number((nextProgress + Math.max(0, earnedAmount)).toFixed(1));
    } else if (id === 'reach-6-streak') {
      nextProgress = Math.max(nextProgress, this.streak);
    }

    if (nextProgress === this.dailyMission.progress) return;
    this.dailyMission.progress = Math.min(this.dailyMission.target, nextProgress);

    if (this.dailyMission.progress >= this.dailyMission.target) {
      this.dailyMission.completed = true;
      this.money = Number((this.money + this.dailyMission.reward).toFixed(2));
      this.careerStats.dailyMissionsCompleted = (this.careerStats.dailyMissionsCompleted ?? 0) + 1;
      this.recordCareerMoney(this.dailyMission.reward);
      soundEngine.playChallengeWin();
      this.triggerHaptic(0.65, 0.45, 200);
      const missionMeta = DAILY_MISSIONS.find((m) => m.id === id);
      this.showToast(
        `Daily Mission Complete (${missionMeta?.label ?? id})! +${this.dailyMission.reward} SAR bonus!`
      );
    }

    this.saveDailyMission();
  }

  public acceptCustomerOrderFromHud(ticketId: number) {
    if (this.phase !== 'playing') return;
    const cust = this.customers.find((c) => c.ticketId === ticketId && c.phase === 'queuing');
    if (cust) {
      this.takeCustomerOrder(cust);
      this.emitHud(true);
    }
  }

  public declineCustomerOrderFromHud(ticketId: number) {
    if (this.phase !== 'playing') return;
    const cust = this.customers.find((c) => c.ticketId === ticketId && c.phase === 'queuing');
    if (!cust) return;
    cust.rig.statusHalo.visible = false;
    cust.phase = 'leaving';
    cust.waypoints = [];
    cust.targetPos.set((Math.random() - 0.5) * 1.4, 0, 11.8);
    this.rebalanceCounterQueue();
    soundEngine.playTrash();
    this.showToast(`Declined walk-in guest ${cust.name}`);
    if (this.tutorialMode && (this.tutorialStep <= 5 || this.tutorialStep === 8)) {
      const neededItem: MenuItemId = this.tutorialStep === 8 ? 'soft-drink' : 'classic-burger';
      this.spawnCustomer(neededItem);
    } else {
      this.spawnTimer = Math.min(this.spawnTimer, 2.5);
    }
    this.emitHud(true);
  }

  public acceptOnlineOrderFromHud(ticketId: number) {
    if (this.phase !== 'playing') return;
    const ord = this.onlineOrders.find((o) => o.id === ticketId && o.status === 'pending');
    if (!ord) return;
    this.acceptOnlineOrder(ord);
    this.emitHud(true);
  }

  public declineOnlineOrderFromHud(ticketId: number) {
    if (this.phase !== 'playing') return;
    const idx = this.onlineOrders.findIndex((o) => o.id === ticketId && o.status === 'pending');
    if (idx === -1) return;
    const ord = this.onlineOrders[idx];
    this.onlineOrders.splice(idx, 1);
    this.releaseOnlineCourier(ord.id, false);
    soundEngine.playTrash();
    this.showToast(`Declined ${ord.platform} #${ord.id} (${ord.neighborhood})`);
    if (this.tutorialMode && (this.tutorialStep === 6 || this.tutorialStep === 7) && this.onlineOrders.length === 0) {
      this.spawnOnlineOrder('loaded-fries');
    }
    this.emitHud(true);
  }

  public jumpToStation(station: StationId) {
    if (this.frozenByAdmin) {
      this.showToast('You are frozen by Owner Admin!');
      return;
    }
    const preset = STATION_PRESETS[station];
    this.playerFloor = station === 'loft' ? 2 : 1;
    this.targetPlayerPos.set(...preset.pos);
    this.targetYaw = preset.yaw;
    this.targetPitch = preset.pitch;
    this.playerVelocityY = 0;
    this.autoMoveActive = true;
    this.activeStation = station;
    this.freeCam = false;
    soundEngine.playJumpWhoosh();
    this.emitHud(true);
  }

  public togglePointerLock() {
    if (this.isPointerLocked) {
      document.exitPointerLock?.();
      return;
    }
    if (this.freeMouseLook) {
      this.freeMouseLook = false;
      this.lastFreeX = null;
      this.lastFreeY = null;
      this.showToast('Mouse Look paused — drag or use Arrow keys to look');
      this.emitHud(true);
      return;
    }

    const req = this.renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
    if (req && typeof req.catch === 'function') {
      req.catch(() => {
        this.onPointerLockError();
      });
    } else if (!this.renderer.domElement.requestPointerLock) {
      this.onPointerLockError();
    }
  }

  public toggleFreeCam() {
    this.freeCam = !this.freeCam;
    if (this.freeCam) {
      this.flyMode = false;
      this.freeCamAnchorPos.set(
        this.playerPos.x,
        Math.max(0, this.playerPos.y - 1.66),
        this.playerPos.z
      );
      this.freeCamAnchorYaw = this.yaw;
      this.ensureLocalBodyRig();
      if (this.localBodyRig) {
        this.localBodyRig.group.position.copy(this.freeCamAnchorPos);
        this.localBodyRig.group.rotation.y = this.freeCamAnchorYaw + Math.PI;
        this.localBodyRig.group.visible = true;
        this.syncLocalBodyHeldMesh();
      }
    } else if (this.localBodyRig) {
      this.localBodyRig.group.visible = false;
    }
    this.playerVelocityY = 0;
    this.autoMoveActive = false;
    this.activeStation = null;
    this.showToast(
      this.freeCam
        ? 'Free Cam ON — WASD fly, Space/R up, Shift/F down, Arrows/Drag look'
        : 'Walk Mode ON'
    );
    this.emitHud(true);
  }

  private ensureLocalBodyRig() {
    if (this.localBodyRig) return;
    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const rig = buildRemotePlayerRig(
      'local-self',
      this.localPlayerName,
      this.localUniformColor,
      this.maxAnisotropy,
      this.localPantsColor,
      this.localIsOwner,
      this.localPlayerRole,
      isLight,
      this.gameSettings.festivalTheme,
      this.localApronStyle,
      this.localCapStyle
    );
    rig.setCustomClothesTexture?.(this.localCustomClothesUrl || this.localCustomAvatarBody || null);
    rig.setCustomFaceTexture?.(this.localCustomAvatarFace || null);
    rig.nameSprite.visible = false;
    rig.group.visible = false;
    this.scene.add(rig.group);
    this.localBodyRig = rig;
  }

  private syncLocalBodyHeldMesh() {
    if (!this.localBodyRig) return;
    this.localBodyRig.rightArmPivot.rotation.x = this.heldItem ? -0.85 : 0;
    if (this.localBodyHeldItem === this.heldItem) return;
    this.localBodyHeldItem = this.heldItem;
    if (this.localBodyHeldMesh) {
      this.localBodyRig.heldTrayAnchor.remove(this.localBodyHeldMesh);
      this.localBodyHeldMesh = null;
    }
    if (!this.heldItem) return;
    let mesh: THREE.Group;
    if (this.heldItem.startsWith('tray-')) {
      const menuId = this.heldItem.replace('tray-', '') as MenuItemId;
      mesh = buildPlatedTrayMesh(menuId, this.maxAnisotropy);
      mesh.scale.setScalar(0.68);
    } else if (this.heldItem === 'fries-basket-raw') {
      mesh = buildFoodMesh('fries-cup', this.maxAnisotropy);
      mesh.scale.setScalar(0.88);
    } else if (this.heldItem === 'empty-cup') {
      mesh = buildFoodMesh('soda-cup', this.maxAnisotropy);
      mesh.scale.setScalar(0.88);
    } else if (this.heldItem === 'broom') {
      mesh = buildBroomMesh();
      mesh.scale.setScalar(0.68);
      mesh.rotation.set(-0.42, 0.12, 0.18);
      mesh.position.set(0.05, -0.35, -0.06);
    } else {
      mesh = buildFoodMesh(
        this.heldItem as Exclude<HandItemType, `tray-${string}` | 'fries-basket-raw' | 'empty-cup' | 'broom'>,
        this.maxAnisotropy
      );
      mesh.scale.setScalar(0.88);
    }
    this.localBodyRig.heldTrayAnchor.add(mesh);
    this.localBodyHeldMesh = mesh;
  }

  private refreshFirstPersonSleeveStyle() {
    if (!this.fpSleeveMat || !this.fpCuffTrimMat || !this.fpCuffTrimMesh) return;
    const fest = this.gameSettings.festivalTheme;
    const festPalette: Partial<Record<FestivalThemeId, { sleeve: number; cuff: number }>> = {
      eid: { sleeve: 0xf8fafc, cuff: 0xfacc15 },
      ramadan: { sleeve: 0x1e1b4b, cuff: 0xf59e0b },
      sheru: { sleeve: 0xf8fafc, cuff: 0xfacc15 },
    };
    const fp = festPalette[fest];
    if (fp) {
      this.fpSleeveMat.color.setHex(fp.sleeve);
      this.fpCuffTrimMat.color.setHex(fp.cuff);
      this.fpCuffTrimMat.emissive.setHex(0x000000);
      this.fpCuffTrimMat.emissiveIntensity = 0;
      this.fpCuffTrimMesh.visible = true;
      return;
    }
    this.fpSleeveMat.color.setHex(this.localUniformColor);
    if (this.localApronStyle !== 'role-default') {
      this.fpCuffTrimMat.color.setHex(0xfacc15);
      this.fpCuffTrimMat.emissive.setHex(0xca8a04);
      this.fpCuffTrimMat.emissiveIntensity = 0.25;
      this.fpCuffTrimMesh.visible = true;
      return;
    }
    const isStaffUniformMode =
      this.localPlayerRole === 'staff' &&
      this.localUniformColor === 0x09090b &&
      (this.localCapStyle === 'arbish-staff-cap' || this.localCapStyle === 'role-default') &&
      this.localApronStyle === 'role-default';
    if (this.localIsOwner && !isStaffUniformMode) {
      this.fpCuffTrimMat.color.setHex(0xfbbf24);
      this.fpCuffTrimMat.emissive.setHex(0xb45309);
      this.fpCuffTrimMat.emissiveIntensity = 0.42;
      this.fpCuffTrimMesh.visible = true;
      return;
    }
    this.fpCuffTrimMat.emissiveIntensity = 0;
    this.fpCuffTrimMat.emissive.setHex(0x000000);
    switch (this.localPlayerRole) {
      case 'delivery':
        this.fpCuffTrimMat.color.setHex(0xfacc15);
        this.fpCuffTrimMat.emissive.setHex(0xca8a04);
        this.fpCuffTrimMat.emissiveIntensity = 0.25;
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'chef':
        this.fpCuffTrimMat.color.setHex(0xdc2626);
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'waiter':
        this.fpCuffTrimMat.color.setHex(0xf8fafc);
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'manager':
        this.fpCuffTrimMat.color.setHex(0xf59e0b);
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'barista':
        this.fpCuffTrimMat.color.setHex(0x92400e);
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'fry-cook':
        this.fpCuffTrimMat.color.setHex(0xf97316);
        this.fpCuffTrimMesh.visible = true;
        break;
      case 'staff':
        this.fpCuffTrimMat.color.setHex(0x991b1b);
        this.fpCuffTrimMesh.visible = true;
        break;
      default:
        this.fpCuffTrimMat.color.setHex(0x0f172a);
        this.fpCuffTrimMesh.visible = true;
        break;
    }
  }

  public setLocalPlayerAppearance(
    name: string,
    shirtColor: number,
    pantsColor: number,
    role: PlayerRoleId,
    isOwner: boolean,
    apronStyle?: ApronStyleId,
    capStyle?: CapStyleId,
    customClothesDataUrl?: string | null,
    customAvatarFace?: string | null,
    customAvatarBody?: string | null
  ) {
    this.localPlayerName = name.trim() || 'Chef';
    this.localUniformColor = Math.max(0, Math.min(0xffffff, Math.round(shirtColor)));
    this.localPantsColor = Math.max(0, Math.min(0xffffff, Math.round(pantsColor)));
    this.localPlayerRole = isValidPlayerRole(role) ? role : DEFAULT_PLAYER_ROLE;
    this.localIsOwner = Boolean(isOwner);
    if (apronStyle !== undefined && isValidApronStyle(apronStyle)) {
      this.localApronStyle = apronStyle;
    }
    if (capStyle !== undefined && isValidCapStyle(capStyle)) {
      this.localCapStyle = capStyle;
    }
    if (customClothesDataUrl !== undefined) {
      this.localCustomClothesUrl = customClothesDataUrl;
    }
    if (customAvatarFace !== undefined) {
      this.localCustomAvatarFace = customAvatarFace;
    }
    if (customAvatarBody !== undefined) {
      this.localCustomAvatarBody = customAvatarBody;
    }
    if (!this.localIsOwner && this.omniToolActive) {
      this.omniGrabbedObj = null;
      this.omniGrabbedLabel = null;
      this.omniToolActive = false;
      if (this.omniBeamLine) this.omniBeamLine.visible = false;
      if (this.omniTargetRing) this.omniTargetRing.visible = false;
    }
    this.refreshFirstPersonSleeveStyle();
    if (this.localBodyRig) {
      this.localBodyRig.updateShirtColor(this.localUniformColor);
      this.localBodyRig.updatePantsColor(this.localPantsColor);
      this.localBodyRig.setPlayerRole(this.localPlayerRole);
      this.localBodyRig.setOwnerAttire(this.localIsOwner);
      this.localBodyRig.setApronStyle(this.localApronStyle);
      this.localBodyRig.setCapStyle(this.localCapStyle);
      this.localBodyRig.setCustomClothesTexture?.(
        this.localCustomClothesUrl || this.localCustomAvatarBody || null
      );
      this.localBodyRig.setCustomFaceTexture?.(this.localCustomAvatarFace || null);
    }
  }

  public toggleSprint(force?: boolean) {
    if (!getPlayableVersionMeta(this.playableVersion).allowSprint) {
      this.sprintToggle = false;
      this.holdWAutoSprinted = false;
      this.showToast(`Sprint arrived in v2.0 (playing classic v${this.playableVersion})`);
      this.emitHud(true);
      return;
    }
    this.holdWAutoSprinted = false;
    this.sprintToggle = typeof force === 'boolean' ? force : !this.sprintToggle;
    if (this.sprintToggle) this.crouchToggle = false;
    soundEngine.playUiClick();
    this.showToast(this.sprintToggle ? 'Sprint ON — fast kitchen & plaza stride' : 'Sprint OFF');
    this.emitHud(true);
  }

  private isCurrentlySprinting(): boolean {
    if (!getPlayableVersionMeta(this.playableVersion).allowSprint) {
      return false;
    }
    return (
      !this.freeCam &&
      !this.flyMode &&
      !this.isCurrentlyCrouched() &&
      (this.sprintToggle ||
        (this.gameSettings.sprintHoldMode &&
          Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight'])))
    );
  }

  public triggerJump() {
    if (this.phase !== 'playing' || this.frozenByAdmin) return;
    if (this.freeCam || this.flyMode) return;
    if (this.playerVelocityY !== 0) return;
    this.crouchToggle = false;
    this.autoMoveActive = false;
    const gravJumpBoost = this.lowGravity ? 1.18 : 1.0;
    this.playerVelocityY = (this.superJump ? 10.5 : 6.2) * gravJumpBoost;
    soundEngine.playJumpWhoosh();
    this.triggerHaptic(0.18, 0.08, 55);
    this.emitHud(true);
  }

  public toggleCrouch(force?: boolean) {
    this.crouchToggle = typeof force === 'boolean' ? force : !this.crouchToggle;
    if (this.crouchToggle) this.sprintToggle = false;
    soundEngine.playUiClick();
    this.showToast(this.crouchToggle ? 'Crouched (X)' : 'Standing');
    this.emitHud(true);
  }

  private isCurrentlyCrouched(): boolean {
    return (
      !this.freeCam &&
      !this.flyMode &&
      (this.crouchToggle || Boolean(this.keys['ControlLeft'] || this.keys['ControlRight']))
    );
  }

  public quickTurn180() {
    if (this.phase !== 'playing' || this.frozenByAdmin) return;
    this.autoMoveActive = false;
    this.yaw += Math.PI;
    this.pitch = THREE.MathUtils.clamp(this.pitch, -0.35, 0.35);
    soundEngine.playUiClick();
    this.emitHud(true);
  }

  public toggleFocusZoom(force?: boolean) {
    this.focusZoomToggle = typeof force === 'boolean' ? force : !this.focusZoomToggle;
    soundEngine.playUiClick();
    this.emitHud(true);
  }

  private isFocusZoomed(): boolean {
    return this.focusZoomToggle || this.controllerZoomHeld;
  }

  public resetCameraView() {
    this.targetFov = this.gameSettings.cameraBaseFov;
    this.focusZoomToggle = false;
    this.pitch = 0.04;
    this.carCamOrbitYaw = 0;
    this.showToast('Camera view & zoom reset');
    this.emitHud(true);
  }

  public toggleThirdPersonCam(force?: boolean) {
    this.thirdPersonCam = typeof force === 'boolean' ? force : !this.thirdPersonCam;
    if (this.thirdPersonCam) {
      this.ensureLocalBodyRig();
    }
    soundEngine.playUiClick();
    this.showToast(
      this.thirdPersonCam
        ? '3rd-Person GTA Camera ON (Press O for 1st-Person)'
        : '1st-Person Camera ON (Press O for 3rd-Person)'
    );
    this.emitHud(true);
  }

  public toggleFlashlight(force?: boolean) {
    this.flashlightOn = typeof force === 'boolean' ? force : !this.flashlightOn;
    if (this.flashlightSpot) {
      this.flashlightSpot.intensity = this.flashlightOn ? 4.5 : 0;
    }
    soundEngine.playUiClick();
    this.showToast(this.flashlightOn ? 'Flashlight ON (U)' : 'Flashlight OFF (U)');
    this.emitHud(true);
  }

  public toggleCruiseWalk(force?: boolean) {
    this.cruiseWalk = typeof force === 'boolean' ? force : !this.cruiseWalk;
    if (this.cruiseWalk) this.autoMoveActive = false;
    soundEngine.playUiClick();
    this.showToast(this.cruiseWalk ? 'Auto-Walk Cruise ON (~) — press S to cancel' : 'Auto-Walk OFF');
    this.emitHud(true);
  }

  public triggerEmote(requested?: 'wave' | 'thumbs-up' | 'cheer') {
    const list: Array<'wave' | 'thumbs-up' | 'cheer'> = ['wave', 'thumbs-up', 'cheer'];
    const emote = requested ?? list[this.emoteIndex++ % list.length];
    this.activeEmote = emote;
    this.emoteTimer = 1.65;
    this.ensureLocalBodyRig();
    soundEngine.playUiClick();
    this.showToast(
      emote === 'wave' ? 'Emote: Wave!' : emote === 'thumbs-up' ? 'Emote: Thumbs Up!' : 'Emote: Cheer!'
    );
    this.emitHud(true);
  }

  public quickAcceptNextOrder() {
    this.acceptNextPendingOrderFromController();
  }

  public quickServeOrDispatch() {
    if (this.phase !== 'playing') return;
    const heldMenu = this.getHeldMenuItem();
    if (!heldMenu) {
      this.showToast('Hold a plated Tray or Sides first, then press Y to serve/dispatch');
      this.emitHud(true);
      return;
    }
    const cust = this.customers.find(
      (c) =>
        (c.phase === 'waiting-food' || c.phase === 'walking-seat') &&
        c.remainingItems.includes(heldMenu)
    );
    if (cust) {
      this.interactWithTarget({
        id: `customer-${cust.id}`,
        kind: 'customer',
        customerId: cust.id,
        label: cust.name,
      });
      return;
    }
    const ord = this.onlineOrders.find((o) => o.status === 'accepted' && o.orderItem === heldMenu);
    if (ord) {
      this.tryDispatchOnlineOrder(ord.id);
      this.emitHud(true);
      return;
    }
    this.showToast(`No active guest or delivery order waiting for ${ARBISH_MENU[heldMenu].shortName}`);
    this.emitHud(true);
  }

  public jumpToNextPendingStation() {
    if (this.phase !== 'playing' || this.frozenByAdmin) return;
    if (this.customers.some((c) => c.phase === 'queuing') || this.onlineOrders.some((o) => o.status === 'pending')) {
      this.jumpToStation('counter');
      return;
    }
    if (this.grillSlots.some((s) => s.state === 'ready')) {
      this.jumpToStation('grill');
      return;
    }
    if (this.fryerSlots.some((s) => s.state === 'ready')) {
      this.jumpToStation('fryer');
      return;
    }
    if (this.heldItem === null && (this.customers.some((c) => c.phase === 'waiting-food') || this.onlineOrders.some((o) => o.status === 'accepted'))) {
      this.jumpToStation('prep');
      return;
    }
    this.cycleStation(1);
  }

  public cycleStation(dir: -1 | 1) {
    if (this.phase !== 'playing' || this.frozenByAdmin) return;
    const idx = this.activeStation ? STATION_ORDER.indexOf(this.activeStation) : -1;
    const nextIdx =
      idx === -1
        ? dir > 0
          ? 0
          : STATION_ORDER.length - 1
        : (idx + dir + STATION_ORDER.length) % STATION_ORDER.length;
    this.jumpToStation(STATION_ORDER[nextIdx]);
  }

  public toggleAfkMode(force?: boolean) {
    this.afkMode = typeof force === 'boolean' ? force : !this.afkMode;
    if (this.tutorialMode && this.tutorialStep === 9) {
      this.tutorialAfkToggled = true;
    }
    this.afkWalkInTimer = 0;
    this.afkOnlineTimer = 0;
    soundEngine.playReadyDing();
    this.showToast(
      this.afkMode
        ? 'AFK Mode ON — Kitchen Autopilot active (press K or click Resume anytime)'
        : 'AFK Mode OFF — Manual control restored'
    );
    this.emitHud(true);
  }

  public discardHeldItem() {
    if (!this.heldItem) return;
    if (this.heldItem === 'broom') {
      this.setHeldItem(null);
      soundEngine.playPlop();
      this.triggerHaptic(0.15, 0.15, 50);
      this.showToast('Returned Broom to Storage Room');
      this.emitHud(true);
      return;
    }
    this.setHeldItem(null);
    soundEngine.playTrash();
    this.triggerHaptic(0.25, 0.4, 90);
    this.showToast('Item discarded');
    this.emitHud(true);
  }

  public addIngredientFromHud(ing: IngredientId) {
    if (this.phase !== 'playing') return;
    this.addAssemblyLayer(ing);
  }

  public plateFromHud() {
    if (this.phase !== 'playing') return;
    this.completeAssemblyToTray();
  }

  public clearAssemblyFromHud() {
    if (this.phase !== 'playing') return;
    this.clearAssemblyBoard();
    soundEngine.playTrash();
    this.showToast('Prep board cleared');
    this.emitHud(true);
  }

  public triggerOnlineOrder() {
    if (this.phase !== 'playing') return;
    if (!getPlayableVersionMeta(this.playableVersion).allowOnlineDelivery) {
      this.showToast(`Online Delivery Apps arrived in v1.0 (playing v${this.playableVersion})`);
      return;
    }
    if (this.onlineOrders.length >= 4) {
      this.showToast('Online tablet queue full — dispatch one first!');
      return;
    }
    this.spawnOnlineOrder();
    this.emitHud(true);
  }

  public toggleOnlineOrders() {
    if (this.phase !== 'playing') return;
    if (!getPlayableVersionMeta(this.playableVersion).allowOnlineDelivery) {
      this.onlineOrdersEnabled = false;
      this.showToast(`Online Delivery Apps arrived in v1.0 (playing v${this.playableVersion})`);
      this.emitHud(true);
      return;
    }
    this.onlineOrdersEnabled = !this.onlineOrdersEnabled;
    this.showToast(
      this.onlineOrdersEnabled
        ? 'Online Delivery Apps OPEN (HungerStation / Jahez / Arbish App)'
        : 'Online Delivery Apps PAUSED'
    );
    this.emitHud(true);
  }

  public dispatchOnlineOrderFromHud(ticketId: number) {
    if (this.phase !== 'playing') return;
    this.tryDispatchOnlineOrder(ticketId);
    this.emitHud(true);
  }

  public interactGrillSlotFromHud(slotIndex: number) {
    if (this.phase !== 'playing') return;
    const slot = this.grillSlots[slotIndex];
    if (!slot) return;
    if (slot.state === 'empty') {
      if (this.heldItem === 'raw-patty') {
        this.setHeldItem(null);
      } else if (this.heldItem) {
        this.showToast('Hands full — free your hands or drop held item first');
        return;
      } else if (!this.consumeStock('patties', 'Smash Patties')) {
        this.emitHud(true);
        return;
      }
      slot.state = 'raw';
      slot.timer = 0;
      slot.warned = false;
      slot.mesh = buildFoodMesh('raw-patty', this.maxAnisotropy);
      slot.mesh.position.copy(this.kitchen.grillSlotAnchors[slotIndex]);
      this.scene.add(slot.mesh);
      const anchor = this.kitchen.grillSlotAnchors[slotIndex];
      soundEngine.playSizzle(this.getStationAudioProximity(anchor.x, anchor.z), anchor);
      this.showToast(`Grill Slot ${slotIndex + 1}: Patty searing!`);
    } else if (slot.state === 'ready') {
      if (this.heldItem) {
        this.showToast('Hands full — plate or discard held item first');
        return;
      }
      if (slot.mesh) this.scene.remove(slot.mesh);
      slot.mesh = null;
      slot.state = 'empty';
      this.kitchen.grillProgressBars[slotIndex].visible = false;
      this.setHeldItem('cooked-patty');
      soundEngine.playPlop();
      this.showToast('Picked up Seared Patty — place on Prep Board');
    } else if (slot.state === 'burnt') {
      if (slot.mesh) this.scene.remove(slot.mesh);
      slot.mesh = null;
      slot.state = 'empty';
      this.kitchen.grillProgressBars[slotIndex].visible = false;
      soundEngine.playTrash();
      this.showToast(`Cleared burnt patty from Grill Slot ${slotIndex + 1}`);
    } else {
      this.showToast('Patty still searing...');
    }
    this.emitHud(true);
  }

  public interactFryerSlotFromHud(slotIndex: number) {
    if (this.phase !== 'playing') return;
    const slot = this.fryerSlots[slotIndex];
    if (!slot) return;
    this.interactWithTarget({
      id: `hud-fryer-${slotIndex}`,
      kind: 'fryer-slot',
      slotIndex,
      label: slot.kind,
    });
  }

  public pourDrinkFromHud(drink: 'soda' | 'diet' | 'water' | 'suntop') {
    if (this.phase !== 'playing') return;
    if (this.heldItem) {
      this.showToast('Hands full — place on Prep Board or serve first');
      return;
    }
    if (!this.consumeStock('drinks', 'Drinks')) {
      this.emitHud(true);
      return;
    }
    if (drink === 'diet') {
      this.setHeldItem('diet-soda-cup');
      soundEngine.playPour();
      this.showToast('Poured Diet Pepsi (4 SAR)');
    } else if (drink === 'water') {
      this.setHeldItem('water-bottle');
      soundEngine.playPlop();
      this.showToast('Grabbed Bottled Water (1 SAR)');
    } else if (drink === 'suntop') {
      this.setHeldItem('sun-top');
      soundEngine.playPlop();
      this.showToast('Grabbed Sun Top (3 SAR)');
    } else {
      this.setHeldItem('soda-cup');
      soundEngine.playPour();
      this.showToast('Poured Pepsi (4 SAR)');
    }
    this.emitHud(true);
  }

  public acceptNextOrderFromHud() {
    if (this.phase !== 'playing') return;
    const queuing = this.customers.find((c) => c.phase === 'queuing');
    if (queuing) {
      this.takeCustomerOrder(queuing);
      this.emitHud(true);
      return;
    }
    const pendingOnline = this.onlineOrders.find((o) => o.status === 'pending');
    if (pendingOnline) {
      this.acceptOnlineOrder(pendingOnline);
      this.emitHud(true);
      return;
    }
    this.showToast('No pending walk-in or online orders waiting');
  }

  public serveWalkInFromHud() {
    if (this.phase !== 'playing') return;
    this.tryServeHeldOrder();
    this.emitHud(true);
  }

  public dispatchNextOnlineFromHud() {
    if (this.phase !== 'playing') return;
    this.tryDispatchOnlineOrder();
    this.emitHud(true);
  }

  public orderSupplyPack(id: SupplyItemId, emergency = false, useCoupon = false) {
    const item = SUPPLY_CATALOG.find((s) => s.id === id);
    if (!item) return;
    if (emergency) {
      if (this.stock[id] > 3) return;
      this.stock[id] += 4;
      soundEngine.playPlop();
      this.showToast(`Emergency restock: +4 ${id} delivered!`);
      this.emitHud(true);
      return;
    }
    const hasCoupon = useCoupon && (this.careerStats.coupons25 ?? 0) > 0;
    const finalCost = hasCoupon
      ? Math.max(1, Math.round(item.cost * (1 - COUPON_DISCOUNT_RATE)))
      : item.cost;
    if (this.money < finalCost) {
      soundEngine.playTrash();
      this.showToast(`Need ${finalCost} SAR to order ${id} pack`);
      return;
    }
    this.money = Number((this.money - finalCost).toFixed(2));
    this.stock[id] += item.packSize;
    if (hasCoupon) {
      this.careerStats.coupons25 = Math.max(0, (this.careerStats.coupons25 ?? 0) - 1);
      if (Array.isArray(this.careerStats.coupon25Codes) && this.careerStats.coupon25Codes.length > 0) {
        this.careerStats.coupon25Codes = this.careerStats.coupon25Codes.slice(0, -1);
      }
      this.saveCareerStats();
      soundEngine.playCashRegister();
      this.showToast(
        `Ordered +${item.packSize} ${id} with 15% Coupon (-${finalCost} SAR, saved ${item.cost - finalCost} SAR)!`
      );
    } else {
      soundEngine.playCashRegister();
      this.showToast(`Ordered +${item.packSize} ${id} (-${finalCost} SAR)!`);
    }
    this.emitHud(true);
  }

  public setMobileMoveInput(x: number, z: number) {
    this.mobileMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.mobileMoveZ = THREE.MathUtils.clamp(z, -1, 1);
  }

  public triggerPrimaryInteract() {
    if (this.phase !== 'playing') return;
    if (this.drivingCar) {
      this.triggerHaptic(0.2, 0.1, 45);
      if (this.driveHomePhase === 'drive-to-work' && this.isNearRestaurantWorkArrival()) {
        this.arriveAndStartNextShift();
      } else {
        this.exitDrivingCar();
      }
      return;
    }
    if (
      (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside') &&
      this.isNearHomeBed()
    ) {
      this.triggerHaptic(0.25, 0.15, 60);
      this.startSleepInBedroom();
      return;
    }
    if (this.driveHomePhase === 'drive-to-work' && this.isNearRestaurantWorkArrival()) {
      this.triggerHaptic(0.25, 0.15, 60);
      this.arriveAndStartNextShift();
      return;
    }
    if (
      this.shiftDepartureReady &&
      this.gameSettings.shiftEndMode === 'normal' &&
      this.isNearPlayerBlueCar()
    ) {
      this.triggerHaptic(0.25, 0.15, 60);
      this.enterBlueCarToEndShift();
      return;
    }
    if (this.isNearPlayerBlueCar()) {
      this.triggerHaptic(0.25, 0.15, 60);
      this.enterDrivingCar();
      return;
    }
    this.updateRaycaster(true);
    if (this.hoveredTarget) {
      this.triggerHaptic(0.2, 0.1, 45);
      this.interactWithTarget(this.hoveredTarget);
    } else {
      this.showToast('Look at a counter, grill, fridge, or guest to interact');
      this.emitHud(true);
    }
  }

  public applyCastRemoteInput(input: CastRemoteInput) {
    if (input.startShift && this.phase !== 'playing') {
      const nextNum =
        this.phase === 'shift-end'
          ? this.soldToSheruBhai
            ? 1
            : this.shiftNumber + 1
          : Math.max(1, this.careerStats.highestShiftReached || 1);
      this.startShift(nextNum, false, false);
      return;
    }
    if (typeof input.moveX === 'number' || typeof input.moveZ === 'number') {
      this.setMobileMoveInput(input.moveX ?? 0, input.moveZ ?? 0);
    }
    if (typeof input.lookDeltaX === 'number') {
      this.yaw -= THREE.MathUtils.clamp(input.lookDeltaX, -0.45, 0.45);
      this.targetYaw = this.yaw;
    }
    if (typeof input.lookDeltaY === 'number') {
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - THREE.MathUtils.clamp(input.lookDeltaY, -0.35, 0.35),
        -1.25,
        1.25
      );
      this.targetPitch = this.pitch;
    }
    if (input.station) this.jumpToStation(input.station);
    if (input.interact) this.triggerPrimaryInteract();
    if (input.jump) this.triggerJump();
    if (input.crouch) this.toggleCrouch();
    if (input.sprint) this.toggleSprint();
    if (input.turn180) this.quickTurn180();
    if (input.acceptNext) this.acceptNextPendingOrderFromController();
    if (input.dispatchOrder) this.tryDispatchOnlineOrder();
    if (input.toggleAfk) this.toggleAfkMode();
  }

  private acceptNextPendingOrderFromController() {
    if (this.phase !== 'playing') return;
    const cust = this.customers.find((c) => c.phase === 'queuing');
    if (cust) {
      this.takeCustomerOrder(cust);
      this.triggerHaptic(0.24, 0.12, 65);
      this.emitHud(true);
      return;
    }
    const ord = this.onlineOrders.find((o) => o.status === 'pending');
    if (ord) {
      this.acceptOnlineOrder(ord);
      this.triggerHaptic(0.24, 0.12, 65);
      this.emitHud(true);
      return;
    }
    this.showToast('No pending walk-in or delivery orders right now');
    this.emitHud(true);
  }

  private dispatchOrCrouchFromController() {
    if (this.phase !== 'playing') return;
    if (this.heldItem && this.heldItem.startsWith('tray-')) {
      const menuId = this.heldItem.replace('tray-', '') as MenuItemId;
      const ord = this.onlineOrders.find(
        (o) => o.status === 'accepted' && o.orderItem === menuId
      );
      if (ord) {
        this.tryDispatchOnlineOrder(ord.id);
        this.triggerHaptic(0.35, 0.2, 95);
        this.emitHud(true);
        return;
      }
    }
    this.resetCameraView();
  }

  private getDefaultWorkerProgress(): WorkerProgressState {
    return { level: 1, xp: 0, energy: 100, schedule: 'all', resting: false };
  }

  private getWorkerProgress(role: WorkerRole): WorkerProgressState {
    let p = this.workerProgressMap.get(role);
    if (!p) {
      p = this.getDefaultWorkerProgress();
      this.workerProgressMap.set(role, p);
    }
    return p;
  }

  private loadWorkerProgressState() {
    try {
      const raw = localStorage.getItem(WORKER_PROGRESS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Record<WorkerRole, WorkerProgressState>>;
      for (const item of WORKER_CATALOG) {
        const entry = parsed[item.role];
        if (entry && typeof entry.level === 'number') {
          this.workerProgressMap.set(item.role, {
            level: Math.max(1, Math.min(5, Math.round(entry.level))),
            xp: Math.max(0, Number(entry.xp) || 0),
            energy: Math.max(0, Math.min(100, Number(entry.energy) || 100)),
            schedule:
              entry.schedule === 'day' || entry.schedule === 'night' || entry.schedule === 'all'
                ? entry.schedule
                : 'all',
            resting: Boolean(entry.resting),
          });
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private saveWorkerProgressState() {
    try {
      const obj: Partial<Record<WorkerRole, WorkerProgressState>> = {};
      this.workerProgressMap.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(WORKER_PROGRESS_KEY, JSON.stringify(obj));
    } catch {
      // ignore storage errors
    }
  }

  public upgradeWorkerLevel(role: WorkerRole): boolean {
    if (!this.hiredWorkers.has(role)) return false;
    const p = this.getWorkerProgress(role);
    if (p.level >= 5) {
      this.showToast('Worker is already Max Level 5!');
      return false;
    }
    const cost = 45 * p.level;
    if (this.money < cost) {
      soundEngine.playTrash();
      this.showToast(`Need ${cost} SAR to promote staff to Lv.${p.level + 1}`);
      return false;
    }
    this.money = Number((this.money - cost).toFixed(2));
    p.level += 1;
    p.xp = 0;
    p.energy = 100;
    p.resting = false;
    this.saveWorkerProgressState();
    soundEngine.playCashRegister();
    this.showToast(`Promoted ${role} to Level ${p.level}! Faster shifts & higher tips!`);
    this.emitHud(true);
    return true;
  }

  public boostWorkerEnergy(role: WorkerRole): boolean {
    if (!this.hiredWorkers.has(role)) return false;
    const p = this.getWorkerProgress(role);
    const cost = p.energy <= 15 ? 0 : 10;
    if (this.money < cost) {
      soundEngine.playTrash();
      this.showToast(`Need ${cost} SAR for a Coffee Break!`);
      return false;
    }
    this.money = Number((this.money - cost).toFixed(2));
    p.energy = 100;
    p.resting = false;
    this.saveWorkerProgressState();
    soundEngine.playUiClick();
    this.showToast(cost === 0 ? 'Free recovery break — back at 100% energy!' : 'Coffee break! Staff energy restored to 100%!');
    this.emitHud(true);
    return true;
  }

  public cycleWorkerShiftSchedule(role: WorkerRole): WorkerShiftSchedule {
    const p = this.getWorkerProgress(role);
    p.schedule = p.schedule === 'all' ? 'day' : p.schedule === 'day' ? 'night' : 'all';
    if (p.schedule === 'all') p.resting = false;
    this.saveWorkerProgressState();
    soundEngine.playUiClick();
    const label = p.schedule === 'all' ? 'All Shifts' : p.schedule === 'day' ? 'Day Shift' : 'Night Shift';
    this.showToast(`${role} schedule set to ${label}`);
    this.emitHud(true);
    return p.schedule;
  }

  private awardWorkerXp(role: WorkerRole, amount: number) {
    const p = this.getWorkerProgress(role);
    if (p.level >= 5) return;
    p.xp += amount;
    if (p.xp >= 100) {
      p.xp -= 100;
      p.level += 1;
      p.energy = Math.min(100, p.energy + 30);
      this.saveWorkerProgressState();
      this.showToast(`Staff Level Up! ${role} reached Lv.${p.level}!`);
    }
  }

  public hireWorker(role: WorkerRole, free = false): boolean {
    if (!free && !getPlayableVersionMeta(this.playableVersion).allowStaffHire) {
      this.showToast(`Staff hiring arrived in v1.0 (playing Alpha v${this.playableVersion})`);
      return false;
    }
    if (this.hiredWorkers.has(role)) {
      this.showToast('Worker is already on shift!');
      return false;
    }
    const item = WORKER_CATALOG.find((w) => w.role === role);
    if (!item) return false;
    if (!free && this.money < item.cost) {
      soundEngine.playTrash();
      this.showToast(`Need ${item.cost} SAR to hire ${role}`);
      return false;
    }
    if (!free) {
      this.money = Number((this.money - item.cost).toFixed(2));
    }
    this.hiredWorkers.add(role);

    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const rig = buildWorkerRig(
      role,
      role,
      SKIN_COLORS[(this.hiredWorkers.size + 1) % SKIN_COLORS.length],
      this.maxAnisotropy,
      isLight,
      this.gameSettings.festivalTheme
    );
    let basePos = new THREE.Vector3(-2.45, 0, -0.18);
    let baseYaw = 0;
    if (role === 'cashier') {
      basePos = new THREE.Vector3(-2.45, 0, -0.18);
      baseYaw = 0;
    } else if (role === 'barista') {
      basePos = new THREE.Vector3(-3.22, 0, -0.58);
      baseYaw = -Math.PI * 0.5;
    } else if (role === 'fry-cook') {
      basePos = new THREE.Vector3(-0.65, 0, -3.5);
      baseYaw = Math.PI;
    } else if (role === 'floor-host') {
      basePos = new THREE.Vector3(-1.85, 0, 4.65);
      baseYaw = 0;
    } else if (role === 'grill-chef') {
      basePos = new THREE.Vector3(-2.85, 0, -3.5);
      baseYaw = Math.PI;
    } else if (role === 'supply-manager') {
      basePos = new THREE.Vector3(0.65, 0, -6.95);
      baseYaw = Math.PI;
    } else if (role === 'prep-runner') {
      basePos = new THREE.Vector3(-1.12, 0, -1.05);
      baseYaw = Math.PI;
    } else if (role === 'delivery-rider') {
      basePos = new THREE.Vector3(-3.95, 0, -0.15);
      baseYaw = 0;
    } else if (role === 'vip-saud') {
      basePos = new THREE.Vector3(-1.8, 0, -1.65);
      baseYaw = 0;
    }
    rig.group.position.copy(basePos);
    rig.group.rotation.y = baseYaw;
    let cleanBroomMesh: THREE.Group | undefined;
    if (
      role === 'cashier' ||
      role === 'fry-cook' ||
      role === 'floor-host' ||
      role === 'prep-runner' ||
      role === 'vip-saud'
    ) {
      cleanBroomMesh = buildBroomMesh();
      cleanBroomMesh.scale.setScalar(0.62);
      cleanBroomMesh.rotation.set(-0.42, 0.12, 0.18);
      cleanBroomMesh.position.set(0.04, -0.34, -0.05);
      cleanBroomMesh.visible = false;
      rig.heldTrayAnchor.add(cleanBroomMesh);
    }
    const respectSpriteMat = new THREE.SpriteMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const respectSprite = new THREE.Sprite(respectSpriteMat);
    respectSprite.position.set(0, 2.08, 0);
    respectSprite.scale.set(1.5, 0.34, 1);
    respectSprite.visible = false;
    rig.group.add(respectSprite);

    this.scene.add(rig.group);
    this.workerActors.push({
      role,
      rig,
      basePos,
      baseYaw,
      phase: Math.random() * Math.PI * 2,
      cleanAnimTimer: 0,
      cleanBroomMesh,
      respectSprite,
      respectMode: null,
    });

    const workerNames: Record<WorkerRole, string> = {
      cashier: 'Alamin',
      barista: 'Riffat',
      'fry-cook': 'Harris',
      'floor-host': 'Nazeem',
      'grill-chef': 'Bilal',
      'supply-manager': 'Nuh',
      'prep-runner': 'Raed',
      'delivery-rider': 'Abdulhadi',
      'vip-saud': 'Saud VIP',
    };
    const workerName = workerNames[role];

    soundEngine.playCashRegister();
    this.showToast(
      free
        ? `Hired ${workerName} on duty!`
        : role === 'vip-saud'
          ? `👑 Hired Saud VIP (-${item.cost} SAR)! Elite Kitchen, Delivery & +50% Payout Boost active!`
          : role === 'cashier' || role === 'fry-cook' || role === 'floor-host' || role === 'prep-runner'
            ? `Hired ${workerName} (-${item.cost} SAR)! Kitchen work & fast dining cleaning active`
            : `Hired ${workerName} (-${item.cost} SAR)! Kitchen automation active`
    );
    this.emitHud(true);
    return true;
  }

  public setPlayerCarConfig(config: PlayerCarConfig) {
    this.playerCarConfig = { ...config };
    savePlayerCarConfig(this.playerCarConfig);
    this.building?.playerCar.applyCarConfig(this.playerCarConfig);
  }

  public setDeliveryBikeConfig(config: DeliveryBikeConfig) {
    this.deliveryBikeConfig = { ...config };
    saveDeliveryBikeConfig(this.deliveryBikeConfig);
    this.building?.deliveryBikes.forEach((b) => b.applyBikeConfig(this.deliveryBikeConfig));
  }

  public unlockBossMode(): boolean {
    if (this.bossMode) {
      this.emitHud(true);
      return true;
    }
    if (this.money < BOSS_UNLOCK_COST) {
      soundEngine.playTrash();
      const needed = Math.max(1, Math.ceil(BOSS_UNLOCK_COST - this.money));
      this.showToast(`Need ${needed.toLocaleString()} more SAR to become Boss!`);
      this.emitHud(true);
      return false;
    }
    this.money = Number((this.money - BOSS_UNLOCK_COST).toFixed(2));
    this.bossMode = true;
    this.superSpeed = true;
    this.speedBoost = false;
    this.superJump = true;
    this.turboKitchen = true;
    this.infiniteSupplies = true;
    this.doublePayoutMode = true;
    this.autoServeMode = true;
    this.godMode = true;
    soundEngine.playCashRegister();
    soundEngine.playReadyDing(1);
    this.showToast('👑 BOSS MODE UNLOCKED! Super Speed 3.5x & Everything Automated!');
    this.emitHud(true);
    return true;
  }

  public applyBossCommand(
    action:
      | 'toggle-speed'
      | 'toggle-auto'
      | 'toggle-fly'
      | 'toggle-turbo'
      | 'toggle-stock'
      | 'toggle-double'
      | 'serve-all'
      | 'cook-all'
      | 'hire-all'
  ) {
    if (!this.bossMode && !this.localIsOwner) return;
    switch (action) {
      case 'toggle-speed':
        this.superSpeed = !this.superSpeed;
        if (this.superSpeed) this.speedBoost = false;
        soundEngine.playUiClick();
        this.showToast(this.superSpeed ? 'Boss: 3.5x Super Speed ON!' : 'Boss: Normal Walk Speed');
        break;
      case 'toggle-auto':
        this.autoServeMode = !this.autoServeMode;
        soundEngine.playUiClick();
        this.showToast(this.autoServeMode ? 'Boss: Auto-Do Everything ON!' : 'Boss: Auto-Serve OFF');
        break;
      case 'toggle-fly':
        this.flyMode = !this.flyMode;
        if (this.flyMode) this.freeCam = false;
        this.playerVelocityY = 0;
        this.autoMoveActive = false;
        soundEngine.playUiClick();
        this.showToast(
          this.flyMode ? 'Boss: Fly Mode ON (Space ascend, Shift descend)' : 'Boss: Fly Mode OFF'
        );
        break;
      case 'toggle-turbo':
        this.turboKitchen = !this.turboKitchen;
        soundEngine.playUiClick();
        this.showToast(
          this.turboKitchen ? 'Boss: 3x Turbo No-Burn Kitchen ON!' : 'Boss: Normal Kitchen Speed'
        );
        break;
      case 'toggle-stock':
        this.infiniteSupplies = !this.infiniteSupplies;
        soundEngine.playUiClick();
        this.showToast(this.infiniteSupplies ? 'Boss: Infinite Free Stock ON!' : 'Boss: Standard Stock');
        break;
      case 'toggle-double':
        this.doublePayoutMode = !this.doublePayoutMode;
        soundEngine.playUiClick();
        this.showToast(this.doublePayoutMode ? 'Boss: 2x Revenue & Tips ON!' : 'Boss: Standard Payouts');
        break;
      case 'serve-all': {
        let count = 0;
        for (const c of [...this.customers]) {
          if (c.phase === 'queuing') {
            this.takeCustomerOrder(c);
          }
          if (c.phase === 'waiting-food' || c.phase === 'walking-seat') {
            this.autoFulfillWalkInOrder(c);
            count += 1;
          }
        }
        for (const o of [...this.onlineOrders]) {
          if (o.status === 'pending') {
            this.acceptOnlineOrder(o);
          }
        }
        while (this.onlineOrders.some((o) => o.status === 'accepted')) {
          const idx = this.onlineOrders.findIndex((o) => o.status === 'accepted');
          if (idx === -1) break;
          this.autoDispatchOnlineOrder(idx);
          count += 1;
        }
        if (count > 0) soundEngine.playChallengeWin();
        this.showToast(count > 0 ? `👑 Boss: Instantly served ${count} order(s)!` : '👑 Boss: All orders already served!');
        break;
      }
      case 'cook-all': {
        let cooked = 0;
        this.grillSlots.forEach((slot, idx) => {
          if (slot.state === 'raw' || slot.state === 'seared') {
            slot.state = 'ready';
            slot.timer = 6.2;
            this.careerStats.totalBurgersGrilled = (this.careerStats.totalBurgersGrilled ?? 0) + 1;
            if (slot.mesh) this.scene.remove(slot.mesh);
            slot.mesh = buildFoodMesh('cooked-patty', this.maxAnisotropy);
            slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
            this.scene.add(slot.mesh);
            const bar = this.kitchen.grillProgressBars[idx];
            bar.visible = true;
            bar.scale.x = 1;
            (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            cooked += 1;
          }
        });
        if (cooked > 0) this.saveCareerStats();
        if (this.bunToaster.state === 'toasting') {
          this.bunToaster.state = 'ready';
          this.bunToaster.timer = 2.5;
          if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
          this.bunToaster.mesh = buildFoodMesh('toasted-bun', this.maxAnisotropy);
          this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
          this.scene.add(this.bunToaster.mesh);
          cooked += 1;
        }
        this.fryerSlots.forEach((slot, idx) => {
          if (slot.state === 'frying') {
            slot.state = 'ready';
            slot.timer = 6.2;
            const bar = this.kitchen.fryerProgressBars[idx];
            bar.visible = true;
            bar.scale.x = 1;
            (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            cooked += 1;
          }
        });
        if (cooked > 0) soundEngine.playReadyDing(1);
        this.showToast(cooked > 0 ? `👑 Boss: Instantly cooked ${cooked} item(s)!` : '👑 Boss: Nothing cooking right now!');
        break;
      }
      case 'hire-all':
        WORKER_CATALOG.forEach((w) => {
          if (!this.hiredWorkers.has(w.role)) {
            this.hireWorker(w.role, true);
          }
        });
        soundEngine.playChallengeWin();
        this.showToast('👑 Boss: Hired all staff free (including Saud VIP)!');
        break;
    }
    this.emitHud(true);
  }

  public applyStaffAdminCommand(_action: StaffAdminActionId) {
    // Staff Admin delegation disabled — all game tools & admin powers belong exclusively to raed020160
    return;
  }

  public applyAdminCommand(action: string, value?: number) {
    if (!this.localIsOwner) return;
    switch (action) {
      case 'add-100':
        this.money = Number((this.money + 100).toFixed(2));
        this.recordCareerMoney(100);
        soundEngine.playCashRegister();
        this.showToast('Admin: +100 SAR added');
        break;
      case 'add-1000':
        this.money = Number((this.money + 1000).toFixed(2));
        this.recordCareerMoney(1000);
        soundEngine.playCashRegister();
        this.showToast('Admin: +1,000 SAR added');
        break;
      case 'add-10000':
        this.money = Number((this.money + 10000).toFixed(2));
        this.recordCareerMoney(10000);
        soundEngine.playCashRegister();
        this.showToast('Admin: +10,000 SAR added');
        break;
      case 'add-50000':
        this.money = Number((this.money + 50000).toFixed(2));
        this.recordCareerMoney(50000);
        soundEngine.playCashRegister();
        this.showToast('Admin: +50,000 SAR added');
        break;
      case 'add-tips-500':
        this.tips = Number((this.tips + 500).toFixed(2));
        this.money = Number((this.money + 500).toFixed(2));
        this.recordCareerMoney(500);
        soundEngine.playCashRegister();
        this.showToast('Admin: +500 SAR Tips added');
        break;
      case 'double-money': {
        const added = Math.max(0, Number(this.money.toFixed(2)));
        this.money = Number((this.money * 2).toFixed(2));
        this.recordCareerMoney(added);
        soundEngine.playCashRegister();
        this.showToast(`Admin: Cash doubled to ${this.money.toFixed(2)} SAR`);
        break;
      }
      case 'custom-cash': {
        const amt = Math.max(1, Math.min(1_000_000, Math.round(value ?? 500)));
        this.money = Number((this.money + amt).toFixed(2));
        this.recordCareerMoney(amt);
        soundEngine.playCashRegister();
        this.showToast(`Admin: +${amt.toLocaleString()} SAR added`);
        break;
      }
      case 'add-credits': {
        const creditAmt = Math.max(1, Math.min(1_000_000, Math.round(value ?? 500)));
        this.grantAdminAbuseCredits(
          creditAmt,
          `Owner Admin Abuse: +${creditAmt.toLocaleString()} Credits granted!`
        );
        return;
      }
      case 'reset-money':
        this.money = 0;
        this.tips = 0;
        soundEngine.playTrash();
        this.showToast('Admin: Cash & tips reset to 0 SAR');
        break;
      case 'max-stock':
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = Math.max(this.stock[k], 50);
        });
        soundEngine.playPlop();
        this.showToast('Admin: All supplies restocked to 50+');
        break;
      case 'infinite-stock':
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = 999;
        });
        soundEngine.playPlop();
        this.showToast('Admin: All supplies filled to 999');
        break;
      case 'restock-item': {
        const stockKeys = Object.keys(this.stock) as SupplyItemId[];
        const targetKey = stockKeys[Math.max(0, Math.min(stockKeys.length - 1, Math.round(value ?? 0)))];
        if (targetKey) {
          this.stock[targetKey] = Math.min(999, this.stock[targetKey] + 25);
          soundEngine.playPlop();
          this.showToast(`Admin: +25 ${targetKey} stocked`);
        }
        break;
      }
      case 'jump-shift': {
        const s = Math.max(1, Math.min(999999, Math.round(value ?? 1)));
        this.startShift(s, false);
        this.showToast(`Admin: Jumped to Shift ${s}`);
        break;
      }
      case 'skip-time':
        this.shiftTimeLeft = Math.max(2, this.shiftTimeLeft - this.shiftDuration * (2 / 15));
        soundEngine.playUiClick();
        this.showToast('Admin: Advanced +2 in-game hours');
        break;
      case 'set-noon':
        this.shiftTimeLeft = this.shiftDuration;
        this.overtimeActive = false;
        this.overtimeTimeLeft = 0;
        this.closingOvertimeNotified = false;
        soundEngine.playUiClick();
        this.showToast('Admin: Sky set to Makkah Opening (12:00 PM)');
        break;
      case 'set-sunset':
        this.shiftTimeLeft = this.shiftDuration * (9 / 15);
        this.overtimeActive = false;
        this.overtimeTimeLeft = 0;
        this.closingOvertimeNotified = false;
        soundEngine.playUiClick();
        this.showToast('Admin: Sky set to Makkah Sunset (6:00 PM)');
        break;
      case 'set-rush':
        this.shiftTimeLeft = this.shiftDuration * (7 / 15);
        this.overtimeActive = false;
        this.overtimeTimeLeft = 0;
        this.closingOvertimeNotified = false;
        soundEngine.playUiClick();
        this.showToast('Admin: Sky set to Dinner Rush (8:00 PM)');
        break;
      case 'set-night':
        this.shiftTimeLeft = this.shiftDuration * (4 / 15);
        this.overtimeActive = false;
        this.overtimeTimeLeft = 0;
        this.closingOvertimeNotified = false;
        soundEngine.playUiClick();
        this.showToast('Admin: Sky set to Late Night (11:00 PM)');
        break;
      case 'set-weather-sunny':
        this.setWeather('sunny', true);
        break;
      case 'set-weather-cloudy':
        this.setWeather('cloudy', true);
        break;
      case 'set-weather-rainy':
        this.setWeather('rainy', true);
        break;
      case 'cycle-weather': {
        const order: WeatherType[] = ['sunny', 'cloudy', 'rainy'];
        const next = order[(order.indexOf(this.weather) + 1) % order.length];
        this.setWeather(next, true);
        break;
      }
      case 'complete-shift':
        this.shiftTimeLeft = 0;
        this.finishCurrentShift('quota');
        this.showToast('Admin: Shift completed!');
        break;
      case 'spawn-customer':
        if (this.phase === 'playing') {
          if (this.spawnCustomer()) {
            this.showToast('Admin: Walk-in guest arrived');
          } else {
            this.showToast(`Admin: Counter line full (${MAX_CUSTOMER_LINE}/${MAX_CUSTOMER_LINE})`);
          }
        }
        break;
      case 'spawn-online':
        if (this.phase === 'playing') {
          this.spawnOnlineOrder();
        }
        break;
      case 'party-rush':
        if (this.phase === 'playing') {
          for (let i = 0; i < 3; i++) this.spawnCustomer();
          for (let i = 0; i < 2; i++) this.spawnOnlineOrder();
          soundEngine.playOnlineRing();
          this.showToast('Admin: VIP Rush Wave spawned (3 guests + 2 app orders)!');
        }
        break;
      case 'serve-all': {
        let count = 0;
        for (const c of this.customers) {
          if (this.phase !== 'playing') break;
          if (
            c.phase === 'entering' ||
            c.phase === 'queuing' ||
            c.phase === 'walking-seat' ||
            c.phase === 'waiting-food'
          ) {
            this.autoFulfillWalkInOrder(c);
            count += 1;
          }
        }
        while (this.onlineOrders.length > 0 && this.phase === 'playing') {
          this.onlineOrders[0].status = 'accepted';
          this.autoDispatchOnlineOrder(0);
          count += 1;
        }
        if (count > 0) {
          soundEngine.playCashRegister();
          if (this.phase === 'playing') {
            this.showToast(`Admin: Instantly served ${count} active order(s)`);
          }
        } else {
          this.showToast('Admin: No active orders waiting');
        }
        break;
      }
      case 'accept-ticket': {
        const tid = Math.round(value ?? 0);
        const cust = this.customers.find((c) => c.ticketId === tid && c.phase === 'queuing');
        if (cust) {
          this.takeCustomerOrder(cust);
          break;
        }
        const ord = this.onlineOrders.find((o) => o.id === tid && o.status === 'pending');
        if (ord) {
          this.acceptOnlineOrder(ord);
        }
        break;
      }
      case 'serve-ticket': {
        const tid = Math.round(value ?? 0);
        const cust = this.customers.find(
          (c) =>
            c.ticketId === tid &&
            (c.phase === 'entering' ||
              c.phase === 'queuing' ||
              c.phase === 'walking-seat' ||
              c.phase === 'waiting-food')
        );
        if (cust) {
          this.autoFulfillWalkInOrder(cust);
          break;
        }
        const oIdx = this.onlineOrders.findIndex((o) => o.id === tid);
        if (oIdx !== -1) {
          this.onlineOrders[oIdx].status = 'accepted';
          this.autoDispatchOnlineOrder(oIdx);
        }
        break;
      }
      case 'cancel-ticket': {
        const tid = Math.round(value ?? 0);
        const cIdx = this.customers.findIndex((c) => c.ticketId === tid);
        if (cIdx !== -1) {
          const c = this.customers[cIdx];
          const slip = this.ticketSlipMeshes.get(c.ticketId);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(c.ticketId);
          }
          if (c.tableTrayMesh) {
            this.scene.remove(c.tableTrayMesh);
            c.tableTrayMesh = null;
          }
          this.scene.remove(c.rig.group);
          this.customers.splice(cIdx, 1);
          this.rebalanceCounterQueue();
          this.rebalanceGroundPickupQueue();
          soundEngine.playTrash();
          this.showToast(`Admin: Cancelled ticket #${tid}`);
          break;
        }
        const oIdx = this.onlineOrders.findIndex((o) => o.id === tid);
        if (oIdx !== -1) {
          const slip = this.ticketSlipMeshes.get(tid);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(tid);
          }
          this.onlineOrders.splice(oIdx, 1);
          soundEngine.playTrash();
          this.showToast(`Admin: Cancelled ticket #${tid}`);
        }
        break;
      }
      case 'clear-orders': {
        for (let i = this.customers.length - 1; i >= 0; i--) {
          const c = this.customers[i];
          const slip = this.ticketSlipMeshes.get(c.ticketId);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(c.ticketId);
          }
          if (
            c.phase === 'entering' ||
            c.phase === 'queuing' ||
            c.phase === 'walking-seat' ||
            c.phase === 'waiting-food'
          ) {
            if (c.tableTrayMesh) {
              this.scene.remove(c.tableTrayMesh);
              c.tableTrayMesh = null;
            }
            this.scene.remove(c.rig.group);
            this.customers.splice(i, 1);
          }
        }
        for (const o of this.onlineOrders) {
          const slip = this.ticketSlipMeshes.get(o.id);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(o.id);
          }
        }
        this.onlineOrders = [];
        this.rebalanceCounterQueue();
        this.rebalanceGroundPickupQueue();
        soundEngine.playTrash();
        this.showToast('Admin: Cleared all active tickets');
        break;
      }
      case 'clean-burnt': {
        let cleaned = 0;
        this.grillSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            if (slot.mesh) this.scene.remove(slot.mesh);
            slot.mesh = null;
            slot.state = 'empty';
            slot.timer = 0;
            this.kitchen.grillProgressBars[idx].visible = false;
            cleaned += 1;
          }
        });
        this.fryerSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            slot.state = 'idle';
            slot.timer = 0;
            this.kitchen.fryerProgressBars[idx].visible = false;
            cleaned += 1;
          }
        });
        if (this.heldItem === 'burnt-patty') {
          this.setHeldItem(null);
          cleaned += 1;
        }
        soundEngine.playTrash();
        this.showToast(
          cleaned > 0 ? `Admin: Cleaned ${cleaned} burnt item(s)` : 'Admin: No burnt items to clean'
        );
        break;
      }
      case 'instant-cook': {
        let cooked = 0;
        this.grillSlots.forEach((slot, idx) => {
          if (slot.state === 'raw' || slot.state === 'seared') {
            slot.state = 'ready';
            slot.timer = 6.2;
            this.careerStats.totalBurgersGrilled = (this.careerStats.totalBurgersGrilled ?? 0) + 1;
            if (slot.mesh) this.scene.remove(slot.mesh);
            slot.mesh = buildFoodMesh('cooked-patty', this.maxAnisotropy);
            slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
            this.scene.add(slot.mesh);
            const bar = this.kitchen.grillProgressBars[idx];
            bar.visible = true;
            bar.scale.x = 1;
            (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            cooked += 1;
          }
        });
        if (cooked > 0) this.saveCareerStats();
        if (this.bunToaster.state === 'toasting') {
          this.bunToaster.state = 'ready';
          this.bunToaster.timer = 2.5;
          if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
          this.bunToaster.mesh = buildFoodMesh('toasted-bun', this.maxAnisotropy);
          this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
          this.scene.add(this.bunToaster.mesh);
          cooked += 1;
        }
        this.fryerSlots.forEach((slot, idx) => {
          if (slot.state === 'frying') {
            slot.state = 'ready';
            slot.timer = 6.2;
            const bar = this.kitchen.fryerProgressBars[idx];
            bar.visible = true;
            bar.scale.x = 1;
            (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
            cooked += 1;
          }
        });
        if (cooked > 0) soundEngine.playReadyDing(1);
        this.showToast(`Admin: Instantly finished ${cooked} cooking item(s)`);
        break;
      }
      case 'max-rating':
        this.restoreMaxRatingState();
        this.streak += 10;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.recordCareerMoney(0);
        soundEngine.playChallengeWin();
        this.showToast(`Admin: 5.0★ rating & +10 streak (${this.streak}x)`);
        break;
      case 'complete-challenge':
        if (this.dailyChallenge.status === 'active') {
          this.dailyChallenge.progress = this.dailyChallenge.target;
          this.dailyChallenge.status = 'completed';
          this.dailyChallenge.completedCount += 1;
          this.dailyChallengeCooldown = 6.0;
          this.money = Number((this.money + this.dailyChallenge.reward).toFixed(2));
          this.careerStats.challengesCompleted += 1;
          this.recordCareerMoney(this.dailyChallenge.reward);
          soundEngine.playChallengeWin();
          this.showToast(`Admin: Daily Challenge completed (+${this.dailyChallenge.reward} SAR)!`);
        } else {
          this.rollDailyChallenge(true, true);
        }
        break;
      case 'roll-challenge':
        this.rollDailyChallenge(true, true);
        break;
      case 'toggle-online-pause':
        this.toggleOnlineOrders();
        break;
      case 'hire-all-workers':
        WORKER_CATALOG.forEach((w) => {
          if (!this.hiredWorkers.has(w.role)) {
            this.hireWorker(w.role, true);
          }
        });
        break;
      case 'fire-all-workers':
        this.clearAllWorkers();
        soundEngine.playTrash();
        this.showToast('Admin: Dismissed all hired staff');
        break;
      case 'hire-worker': {
        const w = WORKER_CATALOG[Math.max(0, Math.min(WORKER_CATALOG.length - 1, Math.round(value ?? 0)))];
        if (w && !this.hiredWorkers.has(w.role)) {
          this.hireWorker(w.role, true);
        }
        break;
      }
      case 'fire-worker': {
        const w = WORKER_CATALOG[Math.max(0, Math.min(WORKER_CATALOG.length - 1, Math.round(value ?? 0)))];
        if (w && this.hiredWorkers.has(w.role)) {
          this.removeWorker(w.role);
        }
        break;
      }
      case 'toggle-godmode':
        this.godMode = !this.godMode;
        soundEngine.playUiClick();
        this.showToast(
          this.godMode
            ? 'Admin: God Mode ON (No patience loss & no burning)'
            : 'Admin: God Mode OFF'
        );
        break;
      case 'toggle-auto-serve':
        this.autoServeMode = !this.autoServeMode;
        soundEngine.playUiClick();
        this.showToast(
          this.autoServeMode
            ? 'Admin: Turbo Auto-Serve ON!'
            : 'Admin: Turbo Auto-Serve OFF'
        );
        break;
      case 'toggle-freeze-clock':
        this.freezeClock = !this.freezeClock;
        soundEngine.playUiClick();
        this.showToast(
          this.freezeClock ? 'Admin: Shift Clock FROZEN' : 'Admin: Shift Clock RESUMED'
        );
        break;
      case 'toggle-speed':
        this.speedBoost = !this.speedBoost;
        if (this.speedBoost) this.superSpeed = false;
        soundEngine.playUiClick();
        this.showToast(this.speedBoost ? 'Admin: 2x Speed Boost ON' : 'Admin: Normal Walk Speed');
        break;
      case 'toggle-super-speed':
        this.superSpeed = !this.superSpeed;
        if (this.superSpeed) this.speedBoost = false;
        soundEngine.playUiClick();
        this.showToast(this.superSpeed ? 'Admin: 4x Super Speed ON!' : 'Admin: Normal Walk Speed');
        break;
      case 'toggle-super-jump':
        this.superJump = !this.superJump;
        soundEngine.playUiClick();
        this.showToast(
          this.superJump
            ? 'Admin: Super Jump ON — Press Space anywhere to leap!'
            : 'Admin: Super Jump OFF'
        );
        break;
      case 'toggle-fly':
        this.flyMode = !this.flyMode;
        if (this.flyMode) this.freeCam = false;
        this.playerVelocityY = 0;
        this.autoMoveActive = false;
        soundEngine.playUiClick();
        this.showToast(
          this.flyMode
            ? 'Admin: Fly Mode ON — Space/R ascend, Shift/F descend'
            : 'Admin: Fly Mode OFF'
        );
        break;
      case 'toggle-noclip':
        this.noclip = !this.noclip;
        soundEngine.playUiClick();
        this.showToast(
          this.noclip
            ? 'Admin: Noclip ON — Walk & fly through all walls!'
            : 'Admin: Noclip OFF'
        );
        break;
      case 'toggle-bright-lights': {
        this.brightLights = !this.brightLights;
        this.applyLightLevel();
        soundEngine.playUiClick();
        this.showToast(
          this.brightLights ? 'Admin: Full Bright Lights ON' : 'Admin: Standard Restaurant Lighting'
        );
        break;
      }
      case 'spawn-car': {
        this.dropOffPhase = 'approaching';
        this.dropOffTimer = 0;
        this.dropOffSpeed = 7.5;
        this.dropOffTargetX = -1.2 + Math.random() * 2.4;
        this.dropOffSpawnCount = 2;
        this.dropOffSpawned = false;
        this.building.dropOffCar.group.visible = true;
        this.building.dropOffCar.group.position.x = -38;
        soundEngine.playDoorChime();
        this.showToast('Admin: VIP Drop-Off Car arriving at Naseem Square!');
        break;
      }
      case 'clear-hands':
        this.setHeldItem(null);
        soundEngine.playTrash();
        this.showToast('Admin: Cleared held item');
        break;
      case 'toggle-afk':
        this.toggleAfkMode();
        break;
      case 'toggle-freecam':
        this.toggleFreeCam();
        break;
      case 'tp-counter':
        this.jumpToStation('counter');
        break;
      case 'tp-grill':
        this.jumpToStation('grill');
        break;
      case 'tp-prep':
        this.jumpToStation('prep');
        break;
      case 'tp-storage':
        this.jumpToStation('storage');
        break;
      case 'tp-loft':
        this.jumpToStation('loft');
        break;
      case 'tp-bathroom':
        this.playerFloor = 2;
        this.activeStation = null;
        this.playerVelocityY = 0;
        this.targetPlayerPos.set(3.44, 5.91, -3.65);
        this.targetYaw = 0;
        this.targetPitch = -0.14;
        this.autoMoveActive = true;
        this.showToast('Teleported to 2nd Floor Restrooms');
        break;
      case 'tp-plaza':
        this.jumpToStation('storefront');
        break;
      case 'tp-drinks':
        this.jumpToStation('drinks');
        break;
      case 'tp-roof':
        this.teleportTo(0, 9.6, 2.5, Math.PI, 'Teleported to Arbish Bites Rooftop!');
        break;
      case 'add-100000':
        this.money = Number((this.money + 100000).toFixed(2));
        this.recordCareerMoney(100000);
        soundEngine.playCashRegister();
        this.showToast('Owner: +100,000 SAR added!');
        break;
      case 'max-tips':
        this.tips = Number((this.tips + 5000).toFixed(2));
        this.money = Number((this.money + 5000).toFixed(2));
        this.recordCareerMoney(5000);
        soundEngine.playCashRegister();
        this.showToast('Owner: +5,000 SAR Tip Jar Bonus added!');
        break;
      case 'mega-jackpot':
        this.money = Number((this.money + 250000).toFixed(2));
        this.recordCareerMoney(250000);
        this.streak += 50;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.restoreMaxRatingState();
        soundEngine.playChallengeWin();
        this.showToast('Owner: MEGA JACKPOT (+250,000 SAR, 5.0★ & +50 Streak)!');
        break;
      case 'extend-shift':
        this.shiftTimeLeft = Math.min(this.shiftDuration * 2, this.shiftTimeLeft + 180);
        soundEngine.playUiClick();
        this.showToast('Owner: +3 minutes added to active shift!');
        break;
      case 'finish-shift-goal':
        this.shiftOrdersServed = Math.max(this.shiftOrdersServed, this.shiftOrderTarget);
        soundEngine.playChallengeWin();
        this.showToast('Owner: Shift order goal instantly satisfied!');
        break;
      case 'mega-rush':
        if (this.phase === 'playing') {
          for (let i = 0; i < 6; i++) this.spawnCustomer();
          for (let i = 0; i < 4; i++) this.spawnOnlineOrder();
          soundEngine.playOnlineRing();
          this.showToast('Owner: MEGA RUSH WAVE spawned (6 guests + 4 app orders)!');
        }
        break;
      case 'auto-clean-kitchen': {
        this.grillSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            if (slot.mesh) this.scene.remove(slot.mesh);
            slot.mesh = null;
            slot.state = 'empty';
            slot.timer = 0;
            this.kitchen.grillProgressBars[idx].visible = false;
          }
        });
        this.fryerSlots.forEach((slot, idx) => {
          if (slot.state === 'burnt') {
            slot.state = 'idle';
            slot.timer = 0;
            this.kitchen.fryerProgressBars[idx].visible = false;
          }
        });
        if (this.heldItem === 'burnt-patty') this.setHeldItem(null);
        this.clearAllMesses(true);
        this.ordersMissed = 0;
        this.restoreMaxRatingState();
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = Math.max(this.stock[k], 50);
        });
        soundEngine.playChallengeWin();
        this.showToast('Owner: Restaurant spotless, 5.0★ restored & stock topped up!');
        break;
      }
      case 'add-streak-25':
        this.streak += 25;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        soundEngine.playChallengeWin();
        this.showToast(`Owner: +25 Streak (${this.streak}x)!`);
        break;
      case 'toggle-neon-overdrive':
        this.neonOverdrive = !this.neonOverdrive;
        soundEngine.playUiClick();
        this.showToast(
          this.neonOverdrive ? 'Owner: Neon Overdrive MAX GLOW ON!' : 'Owner: Standard Neon Glow'
        );
        break;
      case 'toggle-wide-fov':
        this.targetFov = this.targetFov >= 80 ? 62 : 85;
        soundEngine.playUiClick();
        this.showToast(`Owner: Camera FOV set to ${Math.round(this.targetFov)}°`);
        break;
      case 'give-self-item': {
        const menuIds = Object.keys(ARBISH_MENU) as MenuItemId[];
        const idx = Math.max(0, Math.min(menuIds.length - 1, Math.round(value ?? 0)));
        const menuId = menuIds[idx];
        if (menuId) {
          this.grantItemFromAdmin(
            `tray-${menuId}` as HandItemType,
            `Owner: Spawned ${ARBISH_MENU[menuId].shortName}`
          );
        }
        break;
      }
      case 'toggle-infinite-supplies':
        this.infiniteSupplies = !this.infiniteSupplies;
        soundEngine.playUiClick();
        this.showToast(
          this.infiniteSupplies
            ? 'Owner: Infinite Ingredients ON (stock never drops!)'
            : 'Owner: Standard Ingredient Consumption'
        );
        break;
      case 'toggle-double-payout':
        this.doublePayoutMode = !this.doublePayoutMode;
        soundEngine.playCashRegister();
        this.showToast(
          this.doublePayoutMode
            ? 'Owner: 2x Revenue & Tips ON!'
            : 'Owner: Standard 1x Payouts'
        );
        break;
      case 'toggle-turbo-kitchen':
        this.turboKitchen = !this.turboKitchen;
        soundEngine.playUiClick();
        this.showToast(
          this.turboKitchen
            ? 'Owner: 3x Turbo Kitchen Cooking Speed ON!'
            : 'Owner: Standard Cooking Speed'
        );
        break;
      case 'toggle-unlimited-shift':
        this.unlimitedShiftMode = !this.unlimitedShiftMode;
        if (this.unlimitedShiftMode && this.phase === 'playing') {
          this.unlimitedElapsed = Math.max(0, this.shiftDuration - this.shiftTimeLeft);
        }
        soundEngine.playUiClick();
        this.showToast(
          this.unlimitedShiftMode
            ? 'Owner: Unlimited Endless Shift Mode ON — waves escalate every shift!'
            : `Owner: Timed Shift Mode restored (${Math.ceil(this.shiftTimeLeft)}s left)`
        );
        break;
      case 'spawn-vip-guest':
        if (this.phase === 'playing') {
          this.spawnCustomer(undefined, new THREE.Vector3(-0.3, 0, 12.2), undefined, true);
          this.showToast('Owner: VIP Suited Guest joined the counter line!');
        }
        break;
      case 'spawn-sheru-bhai':
        if (this.careerStats.sheruBhaiDeparted) {
          this.showToast('Sheru Bhai already left Arbish Bites — there is no Sheru Bhai anymore.');
        } else if (this.phase !== 'playing') {
          this.showToast('Start or resume a shift first to spawn Sheru Bhai!');
        } else {
          this.triggerSheruBhaiEvent(true);
        }
        break;
      case 'farewell-sheru-bhai':
        this.triggerSheruFarewellCutscene(true);
        break;
      case 'refill-patience':
        for (const c of this.customers) {
          if (
            c.phase === 'entering' ||
            c.phase === 'queuing' ||
            c.phase === 'walking-seat' ||
            c.phase === 'waiting-food'
          ) {
            c.patience = c.maxPatience;
          }
        }
        for (const o of this.onlineOrders) {
          o.patience = o.maxPatience;
        }
        soundEngine.playReadyDing(1);
        this.showToast('Owner: Refilled 100% patience for all active guests & app orders!');
        break;
      case 'clear-missed':
        this.ordersMissed = 0;
        this.restoreMaxRatingState();
        soundEngine.playChallengeWin();
        this.showToast('Owner: Missed orders cleared & 5.0★ rating restored!');
        break;
      case 'set-latenight':
        this.shiftTimeLeft = this.shiftDuration * (1 / 15);
        soundEngine.playUiClick();
        this.showToast('Owner: Sky set to Closing Rush (2:00 AM)');
        break;
      case 'tp-fryer':
        this.jumpToStation('fryer');
        break;
      case 'tp-street':
        this.teleportTo(0, 1.66, 17.8, Math.PI, 'Teleported to Naseem Square Boulevard!');
        break;
      case 'serve-walkins': {
        let count = 0;
        for (const c of this.customers) {
          if (this.phase !== 'playing') break;
          if (
            c.phase === 'entering' ||
            c.phase === 'queuing' ||
            c.phase === 'walking-seat' ||
            c.phase === 'waiting-food'
          ) {
            this.autoFulfillWalkInOrder(c);
            count += 1;
          }
        }
        if (count > 0) {
          soundEngine.playCashRegister();
          this.showToast(`Owner: Instantly served ${count} walk-in guest(s)`);
        } else {
          this.showToast('Owner: No walk-in guests waiting');
        }
        break;
      }
      case 'dispatch-online': {
        let count = 0;
        while (this.onlineOrders.length > 0 && this.phase === 'playing') {
          this.onlineOrders[0].status = 'accepted';
          this.autoDispatchOnlineOrder(0);
          count += 1;
        }
        if (count > 0) {
          soundEngine.playCashRegister();
          this.showToast(`Owner: Dispatched ${count} app order(s)`);
        } else {
          this.showToast('Owner: No app orders queued');
        }
        break;
      }
      case 'omni-toggle':
        this.toggleOmniTool();
        return;
      case 'add-1000000':
        this.money = Number((this.money + 1_000_000).toFixed(2));
        this.recordCareerMoney(1_000_000);
        soundEngine.playChallengeWin();
        this.showToast('Owner: +1,000,000 SAR Treasury Drop!');
        break;
      case 'add-tips-10000':
        this.tips = Number((this.tips + 10_000).toFixed(2));
        this.money = Number((this.money + 10_000).toFixed(2));
        this.recordCareerMoney(10_000);
        soundEngine.playCashRegister();
        this.showToast('Owner: +10,000 SAR Tips added!');
        break;
      case 'jump-shift-plus5': {
        const nextShift = Math.min(999999, this.shiftNumber + 5);
        this.startShift(nextShift, false, this.unlimitedShiftMode);
        this.showToast(`Owner: Advanced +5 shifts to Shift ${nextShift}!`);
        break;
      }
      case 'spawn-vip-wave-10':
        if (this.phase === 'playing') {
          for (let i = 0; i < 10; i++) {
            this.spawnCustomer(
              undefined,
              new THREE.Vector3((i % 5 - 2) * 0.9, 0, 12.2 + Math.floor(i / 5) * 0.9),
              undefined,
              true
            );
          }
          soundEngine.playOnlineRing();
          this.showToast('Owner: 10 VIP Guests arrived in formation!');
        }
        break;
      case 'make-all-vip': {
        let upgraded = 0;
        for (const c of this.customers) {
          if (!c.isVip) {
            c.isVip = true;
            if (!c.isBusinessman) {
              c.name = this.pickUniqueVipName();
              const orderLabel = c.orderItems.map((m) => ARBISH_MENU[m].shortName).join(' + ');
              tagInteractive(c.rig.group, {
                id: `customer-${c.id}`,
                kind: 'customer',
                customerId: c.id,
                label: `VIP ${c.name} — ${orderLabel}`,
              });
            }
            c.rig.setOutfitStyle?.('blazer', 0x0f172a);
            c.rig.updatePantsColor?.(0x0f172a);
            upgraded += 1;
          }
        }
        soundEngine.playChallengeWin();
        this.showToast(
          upgraded > 0
            ? `Owner: Upgraded ${upgraded} guest(s) to VIP (+20% Tips)!`
            : 'Owner: All active guests are already VIP!'
        );
        break;
      }
      case 'serve-25-instant': {
        this.ordersServed += 25;
        this.shiftOrdersServed += 25;
        this.streak += 25;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const instantSample: MenuItemId[] = [
          'classic-burger',
          'double-burger',
          'truffle-smash',
          'loaded-fries',
          'soft-drink',
        ];
        for (let i = 0; i < 25; i++) {
          this.recordShiftItemServed(instantSample[i % instantSample.length]);
        }
        const bonusPay = 1250;
        this.money = Number((this.money + bonusPay).toFixed(2));
        this.recordCareerMoney(bonusPay);
        soundEngine.playCashRegister();
        this.showToast('Owner: +25 Instant Orders Served (+1,250 SAR & +25 Streak)!');
        break;
      }
      case 'mega-kitchen':
        this.godMode = true;
        this.turboKitchen = true;
        this.infiniteSupplies = true;
        this.doublePayoutMode = true;
        this.autoServeMode = true;
        WORKER_CATALOG.forEach((w) => {
          if (!this.hiredWorkers.has(w.role)) {
            this.hireWorker(w.role, true);
          }
        });
        soundEngine.playChallengeWin();
        this.showToast('Owner: MEGA KITCHEN OVERDRIVE ENABLED (God + Turbo + Inf Stock + 2x Pay + Auto-Serve + Full Staff)!');
        break;
      case 'clear-traffic':
        for (const tc of this.building.trafficCars) {
          tc.group.visible = false;
        }
        soundEngine.playUiClick();
        this.showToast('Owner: Boulevard traffic cleared');
        break;
      case 'reset-traffic':
        for (const tc of this.building.trafficCars) {
          tc.group.visible = true;
        }
        soundEngine.playUiClick();
        this.showToast('Owner: Boulevard traffic restored');
        break;
      case 'reset-career':
        this.careerStats = {
          credits: 0,
          creditedBadges: [],
          coupons25: 0,
          coupon25Codes: [],
          coupon10kTiersClaimed: 0,
          claimedCoupons: [],
          kidsMealCards: [],
          burger100Cards: [],
          bestSoloBurgersInOneGame: 0,
          totalBurgersServed: 0,
          totalBurgersGrilled: 0,
          totalOrdersServed: 0,
          totalMoneyEarned: 0,
          highestShiftScore: 0,
          highestStreak: 0,
          highestShiftReached: 1,
          shiftsCompleted: 0,
          challengesCompleted: 0,
          dailyMissionsCompleted: 0,
          unlockedBadges: [],
          dailyStreak: 0,
          bestDailyStreak: 0,
          lastActiveDay: null,
          totalCleanups: 0,
        };
        this.saveCareerStats();
        soundEngine.playTrash();
        this.showToast('Admin: Career Statistics reset to 0');
        break;
      case 'toggle-freeze-customers':
        this.freezeCustomers = !this.freezeCustomers;
        soundEngine.playUiClick();
        this.showToast(
          this.freezeCustomers ? 'Owner: All Customers FROZEN in place' : 'Owner: Customers UNFROZEN'
        );
        break;
      case 'toggle-infinite-patience':
        this.infinitePatience = !this.infinitePatience;
        if (this.infinitePatience) {
          for (const c of this.customers) c.patience = c.maxPatience;
          for (const o of this.onlineOrders) o.patience = o.maxPatience;
        }
        soundEngine.playUiClick();
        this.showToast(
          this.infinitePatience
            ? 'Owner: Infinite Guest Patience ON'
            : 'Owner: Standard Guest Patience'
        );
        break;
      case 'toggle-weather-lock':
        this.weatherLocked = !this.weatherLocked;
        soundEngine.playUiClick();
        this.showToast(
          this.weatherLocked
            ? `Owner: Weather locked to ${this.weather.toUpperCase()}`
            : 'Owner: Dynamic Makkah Weather resumed'
        );
        break;
      case 'toggle-party-lights':
        this.partyLights = !this.partyLights;
        if (!this.partyLights) {
          this.applyFestivalTheme(this.gameSettings.festivalTheme, false);
        }
        soundEngine.playChallengeWin();
        this.showToast(
          this.partyLights ? 'Owner: Party Neon Light Show ON!' : 'Owner: Standard Lighting restored'
        );
        break;
      case 'toggle-low-gravity':
        this.lowGravity = !this.lowGravity;
        soundEngine.playJumpWhoosh();
        this.showToast(
          this.lowGravity ? 'Owner: Low Gravity Moon Jump ON!' : 'Owner: Standard Earth Gravity'
        );
        break;
      case 'set-speed-mult': {
        const nextMult = Math.max(1, Math.min(8, Math.round(value ?? 1)));
        this.adminSpeedMult = nextMult;
        soundEngine.playUiClick();
        this.showToast(`Owner: Movement Speed Multiplier set to ${nextMult}x`);
        break;
      }
      case 'set-clock-hour': {
        const hr = Math.max(12, Math.min(27, Number(value ?? 18)));
        const progress = (hr - 12) / 15;
        const dur = Math.max(1, this.shiftDuration);
        if (this.unlimitedShiftMode) {
          this.unlimitedElapsed = progress * dur;
        } else {
          this.shiftTimeLeft = Math.max(1, dur * (1 - progress));
        }
        soundEngine.playUiClick();
        this.showToast(`Owner: Shift Clock set to ${this.getShiftClockLabel()}`);
        break;
      }
      case 'seat-all-guests': {
        let seated = 0;
        for (const c of this.customers) {
          if (c.phase === 'queuing') {
            this.takeCustomerOrder(c);
            seated += 1;
          }
        }
        soundEngine.playUiClick();
        this.showToast(
          seated > 0 ? `Owner: Seated ${seated} queuing guest(s) upstairs` : 'Owner: No queuing guests to seat'
        );
        break;
      }
      case 'clear-guests': {
        for (let i = this.customers.length - 1; i >= 0; i--) {
          const c = this.customers[i];
          const slip = this.ticketSlipMeshes.get(c.ticketId);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(c.ticketId);
          }
          if (c.tableTrayMesh) {
            this.scene.remove(c.tableTrayMesh);
            c.tableTrayMesh = null;
          }
          this.scene.remove(c.rig.group);
        }
        this.customers = [];
        for (const o of this.onlineOrders) {
          const slip = this.ticketSlipMeshes.get(o.id);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(o.id);
          }
        }
        this.onlineOrders = [];
        this.clearAllMesses(false);
        soundEngine.playTrash();
        this.showToast('Owner: Cleared all guests, messes & active orders');
        break;
      }
      case 'reset-equipment': {
        this.grillSlots.forEach((slot, idx) => {
          if (slot.mesh) this.scene.remove(slot.mesh);
          slot.mesh = null;
          slot.state = 'empty';
          slot.timer = 0;
          slot.warned = false;
          this.kitchen.grillProgressBars[idx].visible = false;
        });
        if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
        this.bunToaster.mesh = null;
        this.bunToaster.state = 'empty';
        this.bunToaster.timer = 0;
        this.fryerSlots.forEach((slot, idx) => {
          slot.state = 'idle';
          slot.timer = 0;
          slot.warned = false;
          this.kitchen.fryerProgressBars[idx].visible = false;
        });
        this.drinkState = { state: 'empty', flavor: this.drinkState.flavor, timer: 0 };
        this.clearAssemblyBoard();
        soundEngine.playTrash();
        this.showToast('Owner: All kitchen stations & assembly reset');
        break;
      }
      case 'spawn-car-convoy':
        if (this.phase === 'playing') {
          this.dropOffPhase = 'approaching';
          this.dropOffTimer = 0;
          this.dropOffSpeed = 9.0;
          this.dropOffTargetX = 0;
          this.dropOffSpawnCount = 4;
          this.dropOffSpawned = false;
          this.building.dropOffCar.group.visible = true;
          this.building.dropOffCar.group.position.x = -38;
          for (let i = 0; i < 4; i++) {
            this.spawnCustomer(
              undefined,
              new THREE.Vector3((i - 1.5) * 0.9, 0, 12.6),
              undefined,
              true
            );
          }
          soundEngine.playDoorChime();
          this.showToast('Owner: VIP Drop-Off Convoy + 4 VIP Guests arrived!');
        }
        break;
      case 'unlock-all-badges': {
        const allIds = CAREER_BADGES.map((b) => b.id);
        this.careerStats.unlockedBadges = Array.from(new Set([...this.careerStats.unlockedBadges, ...allIds]));
        const credited = this.grantMissingBadgeCredits();
        this.saveCareerStats();
        soundEngine.playChallengeWin();
        this.showToast(
          credited > 0
            ? `Owner: Unlocked all ${allIds.length} Career Badges (+${credited.toLocaleString()} Credits)!`
            : `Owner: Unlocked all ${allIds.length} Career Badges!`
        );
        break;
      }
      case 'boost-career-stats': {
        this.careerStats.shiftsCompleted += 10;
        this.careerStats.totalBurgersServed += 250;
        this.careerStats.totalBurgersGrilled = (this.careerStats.totalBurgersGrilled ?? 0) + 250;
        this.careerStats.totalOrdersServed += 500;
        this.careerStats.totalCleanups = (this.careerStats.totalCleanups ?? 0) + 25;
        this.careerStats.totalMoneyEarned = Number((this.careerStats.totalMoneyEarned + 15000).toFixed(2));
        this.careerStats.highestShiftScore = Math.max(this.careerStats.highestShiftScore, 15000);
        this.careerStats.unlockedBadges = syncBadgesForCareer(this.careerStats);
        const boostCredits = 250 + this.grantMissingBadgeCredits();
        this.addCreditsInternal(250, true);
        this.saveCareerStats();
        soundEngine.playChallengeWin();
        this.showToast(
          `Owner: +10 Shifts, +250 Burgers, +15,000 SAR & +${boostCredits.toLocaleString()} Credits added!`
        );
        break;
      }
      case 'boost-daily-streak':
        this.careerStats.dailyStreak += 7;
        this.careerStats.bestDailyStreak = Math.max(
          this.careerStats.bestDailyStreak,
          this.careerStats.dailyStreak
        );
        this.careerStats.lastActiveDay = this.getLocalDateKey();
        this.careerStats.unlockedBadges = syncBadgesForCareer(this.careerStats);
        this.grantMissingBadgeCredits();
        this.saveCareerStats();
        soundEngine.playChallengeWin();
        this.showToast(`Owner: Daily Streak boosted to ${this.careerStats.dailyStreak} Days!`);
        break;
      case 'skip-tutorial':
        if (this.tutorialMode) {
          this.finishTutorial();
        } else {
          this.showToast('Owner: Interactive Tutorial already finished');
        }
        break;
      case 'max-everything': {
        const addCash = Math.max(250_000, 1_000_000 - this.money);
        this.money = Number((this.money + addCash).toFixed(2));
        this.tips = Number((this.tips + 25_000).toFixed(2));
        this.restoreMaxRatingState();
        this.streak += 100;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
          this.stock[k] = 999;
        });
        WORKER_CATALOG.forEach((w) => {
          if (!this.hiredWorkers.has(w.role)) this.hireWorker(w.role, true);
        });
        this.godMode = true;
        this.turboKitchen = true;
        this.infiniteSupplies = true;
        this.doublePayoutMode = true;
        this.autoServeMode = true;
        this.infinitePatience = true;
        const allIds = CAREER_BADGES.map((b) => b.id);
        this.careerStats.unlockedBadges = Array.from(new Set([...this.careerStats.unlockedBadges, ...allIds]));
        this.grantMissingBadgeCredits();
        this.addCreditsInternal(5000, true);
        this.recordCareerMoney(addCash + 25_000);
        this.saveCareerStats();
        soundEngine.playChallengeWin();
        this.showToast('Owner: MAX EVERYTHING ACTIVATED (1M+ Cash, 5K+ Credits, 999 Stock, 30 Badges, All Staff & God Mode)!');
        break;
      }
    }
    this.emitHud(true);
  }

  // =========================================================================
  // OWNER OMNI-TOOL (Exclusive to raed020160 — Press T or Click Golden Tool)
  // =========================================================================
  public toggleOmniTool(force?: boolean) {
    if (!this.localIsOwner) return;
    const next = typeof force === 'boolean' ? force : !this.omniToolActive;
    if (next === this.omniToolActive) return;
    this.omniToolActive = next;
    if (!next) {
      this.omniGrabbedObj = null;
      this.omniGrabbedLabel = null;
      if (this.omniBeamLine) this.omniBeamLine.visible = false;
      if (this.omniTargetRing) this.omniTargetRing.visible = false;
    } else {
      this.ensureOmniToolVisuals();
      this.showToast(
        `Owner Omni-Tool ACTIVE (${this.omniToolMode.toUpperCase()}) — Click world objects or press T to stow`
      );
    }
    soundEngine.playUiClick();
    this.emitHud(true);
  }

  public setOmniToolMode(mode: OmniToolMode) {
    if (!this.localIsOwner) return;
    this.omniToolMode = mode;
    if (mode !== 'grab' && this.omniGrabbedObj) {
      this.omniGrabbedObj = null;
      this.omniGrabbedLabel = null;
    }
    soundEngine.playUiClick();
    this.showToast(`Omni-Tool Mode: ${mode.toUpperCase()}`);
    this.emitHud(true);
  }

  public setOmniToolSpawnKind(kind: OmniToolSpawnKind) {
    if (!this.localIsOwner) return;
    this.omniToolSpawnKind = kind;
    this.omniToolMode = 'spawn';
    soundEngine.playUiClick();
    this.showToast(`Omni-Tool Spawn Preset: ${kind.toUpperCase()}`);
    this.emitHud(true);
  }

  public adjustOmniToolDistance(deltaMeters: number) {
    if (!this.localIsOwner) return;
    this.omniDistance = THREE.MathUtils.clamp(this.omniDistance + deltaMeters, 2.0, 40.0);
    this.emitHud(true);
  }

  public undoOmniTool() {
    if (!this.localIsOwner) return;
    this.omniGrabbedObj = null;
    this.omniGrabbedLabel = null;
    const undo = this.omniUndoStack.pop();
    if (!undo) {
      this.showToast('Omni-Tool: Nothing to undo');
      this.emitHud(true);
      return;
    }
    undo();
    soundEngine.playPlop();
    this.showToast(`Omni-Tool: Undid last edit (${this.omniUndoStack.length} left)`);
    this.emitHud(true);
  }

  public resetOmniToolWorld() {
    if (!this.localIsOwner) return;
    this.omniGrabbedObj = null;
    this.omniGrabbedLabel = null;
    this.omniLaunchedProps = [];
    while (this.omniUndoStack.length > 0) {
      const fn = this.omniUndoStack.pop();
      try {
        fn?.();
      } catch {
        // Ignore stale object reference
      }
    }
    for (const prop of this.omniSpawnedProps) {
      prop.parent?.remove(prop);
    }
    this.omniSpawnedProps = [];
    for (const tc of this.building.trafficCars) {
      tc.group.visible = true;
    }
    soundEngine.playChallengeWin();
    this.showToast('Omni-Tool: All world props restored to original layout');
    this.emitHud(true);
  }

  private ensureOmniToolVisuals() {
    if (this.omniBeamLine && this.omniTargetRing) return;
    const beamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -5),
    ]);
    const beamMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
      depthTest: true,
    });
    this.omniBeamLine = new THREE.Line(beamGeo, beamMat);
    this.omniBeamLine.frustumCulled = false;
    this.omniBeamLine.userData.omniIgnore = true;
    this.omniBeamLine.visible = false;
    this.scene.add(this.omniBeamLine);

    const ringGeo = new THREE.RingGeometry(0.18, 0.27, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: true,
    });
    this.omniTargetRing = new THREE.Mesh(ringGeo, ringMat);
    this.omniTargetRing.userData.omniIgnore = true;
    this.omniTargetRing.visible = false;
    this.scene.add(this.omniTargetRing);
  }

  private pushOmniUndo(fn: () => void) {
    this.omniUndoStack.push(fn);
    if (this.omniUndoStack.length > 60) {
      this.omniUndoStack.shift();
    }
  }

  private unfreezeSubtree(obj: THREE.Object3D) {
    obj.traverse((child) => {
      child.matrixAutoUpdate = true;
      child.updateMatrix();
    });
    obj.updateMatrixWorld(true);
  }

  private isOmniIgnoredObject(obj: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (
        cur.userData?.omniIgnore ||
        cur === this.omniBeamLine ||
        cur === this.omniTargetRing ||
        cur === this.handMount ||
        cur === this.camera
      ) {
        return true;
      }
      cur = cur.parent;
    }
    return false;
  }

  private resolveMovableRoot(hitObj: THREE.Object3D): THREE.Object3D {
    for (const c of this.customers) {
      let cur: THREE.Object3D | null = hitObj;
      while (cur) {
        if (cur === c.rig.group) return c.rig.group;
        cur = cur.parent;
      }
    }
    for (const tc of this.building.trafficCars) {
      let cur: THREE.Object3D | null = hitObj;
      while (cur) {
        if (cur === tc.group) return tc.group;
        cur = cur.parent;
      }
    }
    for (const rp of this.remotePlayers.values()) {
      let cur: THREE.Object3D | null = hitObj;
      while (cur) {
        if (cur === rp.rig.group) return rp.rig.group;
        cur = cur.parent;
      }
    }

    let cur: THREE.Object3D = hitObj;
    while (cur.parent) {
      const p = cur.parent;
      if (
        p === this.scene ||
        p === this.building.group ||
        p === this.kitchen.group
      ) {
        // Keep moving up ONLY if parent is a small grouped prop/table/booth/counter unit inside building/kitchen
        if (cur.userData?.omniPropRoot) return cur;
        break;
      }
      if (cur.userData?.omniPropRoot) return cur;
      cur = p;
    }
    return cur;
  }

  private describeOmniTarget(obj: THREE.Object3D): string {
    const cust = this.customers.find((c) => c.rig.group === obj);
    if (cust) return `${cust.isVip ? 'VIP ' : ''}${cust.name}`;
    if (this.building.trafficCars.some((tc) => tc.group === obj)) return 'Boulevard Car';
    if (obj === this.building.dropOffCar.group) return 'VIP Drop-Off Car';
    if (typeof obj.userData?.omniLabel === 'string') return obj.userData.omniLabel;
    if (obj.userData?.interactive?.label) return String(obj.userData.interactive.label);
    if (obj.name) return obj.name;
    return 'World Object';
  }

  private pickOmniHit(allowLargeSurface: boolean): {
    hit: THREE.Intersection;
    target: THREE.Object3D;
  } | null {
    const useCenter = this.isPointerLocked || this.freeMouseLook || !this.hasMouseMoved;
    if (useCenter) {
      _mouseNdc.set(0, 0);
    } else {
      const rect = this.renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((this.hoverPointerX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((this.hoverPointerY - rect.top) / rect.height) * 2 + 1;
    }
    this.raycaster.setFromCamera(_mouseNdc, this.camera);
    this.raycaster.far = 65;

    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      if (this.isOmniIgnoredObject(hit.object)) continue;
      if ((hit.object as THREE.Points).isPoints) continue;

      const candidate = this.resolveMovableRoot(hit.object);
      if (!allowLargeSurface) {
        _omniBox.setFromObject(candidate);
        _omniBox.getSize(_omniSize);
        // Skip giant ground/plaza/sky slabs when grabbing or editing props
        if (_omniSize.x > 22 && _omniSize.z > 22 && _omniSize.y < 1.5) continue;
        if (_omniSize.x > 45 || _omniSize.z > 45) continue;
      }
      return { hit, target: candidate };
    }
    return null;
  }

  private createOmniSpawnProp(kind: OmniToolSpawnKind): {
    obj: THREE.Object3D;
    label: string;
  } {
    if (kind === 'burger') {
      const tray = buildPlatedTrayMesh('classic-burger', this.maxAnisotropy);
      tray.scale.setScalar(1.2);
      return { obj: tray, label: 'Spawned Arbish Burger' };
    }
    if (kind === 'fries') {
      const fries = buildFoodMesh('fries-cup', this.maxAnisotropy);
      fries.scale.setScalar(1.35);
      return { obj: fries, label: 'Spawned Fries Box' };
    }
    if (kind === 'car') {
      const carClone = this.building.dropOffCar.group.clone(true);
      carClone.visible = true;
      return { obj: carClone, label: 'Spawned Car' };
    }
    if (kind === 'table') {
      const tableGrp = new THREE.Group();
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.08, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.45, metalness: 0.1 })
      );
      top.position.y = 0.76;
      top.castShadow = true;
      top.receiveShadow = true;
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.11, 0.74, 12),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.7 })
      );
      leg.position.y = 0.38;
      leg.castShadow = true;
      tableGrp.add(top, leg);
      return { obj: tableGrp, label: 'Spawned Bistro Table' };
    }
    if (kind === 'crate') {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.85, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68, metalness: 0.08 })
      );
      crate.castShadow = true;
      crate.receiveShadow = true;
      return { obj: crate, label: 'Spawned Supply Crate' };
    }
    const isVip = kind === 'vip';
    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const vipName = isVip ? this.pickUniqueVipName() : null;
    const rig = buildCustomerRig(
      `omni-guest-${Date.now()}`,
      isVip ? 0x0f172a : 0xef4444,
      isVip ? 0x0f172a : 0x1e293b,
      0xe0ac88,
      0x1c1917,
      isVip ? `VIP ${vipName}` : 'Guest',
      !isVip,
      this.maxAnisotropy,
      isVip,
      undefined,
      isLight,
      this.gameSettings.festivalTheme
    );
    return { obj: rig.group, label: isVip ? `VIP ${vipName}` : 'Spawned Guest' };
  }

  private handleOmniToolAction(secondaryAction: boolean) {
    if (!this.localIsOwner || !this.omniToolActive) return;

    const mode = this.omniToolMode;
    if (mode === 'grab') {
      if (this.omniGrabbedObj) {
        const released = this.omniGrabbedObj;
        const label = this.omniGrabbedLabel || 'Object';
        this.omniGrabbedObj = null;
        this.omniGrabbedLabel = null;
        soundEngine.playPlop();
        this.showToast(`Placed ${label} (${released.position.x.toFixed(1)}, ${released.position.y.toFixed(1)}, ${released.position.z.toFixed(1)})`);
        this.emitHud(true);
        return;
      }
      const picked = this.pickOmniHit(false);
      if (!picked) {
        this.showToast('Aim at any object, prop, table, car, or customer to grab');
        return;
      }
      const obj = picked.target;
      this.unfreezeSubtree(obj);
      const prevPos = obj.position.clone();
      this.pushOmniUndo(() => {
        this.unfreezeSubtree(obj);
        obj.position.copy(prevPos);
      });
      this.omniGrabbedObj = obj;
      this.omniGrabbedLabel = this.describeOmniTarget(obj);
      this.omniDistance = THREE.MathUtils.clamp(picked.hit.distance, 2.2, 32.0);
      soundEngine.playReadyDing(1);
      this.showToast(`Grabbed ${this.omniGrabbedLabel} — move mouse & click to place (scroll for depth)`);
      this.emitHud(true);
      return;
    }

    if (mode === 'teleport') {
      const picked = this.pickOmniHit(true);
      if (!picked) {
        this.showToast('Aim at a surface to blink-teleport');
        return;
      }
      const prevPos = this.playerPos.clone();
      const prevFloor = this.playerFloor;
      this.pushOmniUndo(() => {
        this.playerPos.copy(prevPos);
        this.playerFloor = prevFloor;
        this.playerVelocityY = 0;
      });
      const pt = picked.hit.point;
      this.autoMoveActive = false;
      this.activeStation = null;
      this.playerVelocityY = 0;
      this.playerPos.set(pt.x, pt.y + 1.66, pt.z);
      this.targetPlayerPos.copy(this.playerPos);
      this.playerFloor = pt.y > 3.2 ? 2 : 1;
      soundEngine.playJumpWhoosh();
      this.showToast(`Omni-Teleported to (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}, ${pt.z.toFixed(1)})`);
      this.emitHud(true);
      return;
    }

    if (mode === 'spawn') {
      const picked = this.pickOmniHit(true);
      const spawnPt = picked
        ? picked.hit.point
        : _omniTargetWorldPos
            .copy(this.camera.position)
            .add(_omniRayDir.set(0, 0, -1).applyQuaternion(this.camera.quaternion).multiplyScalar(5));
      const { obj, label } = this.createOmniSpawnProp(this.omniToolSpawnKind);
      obj.userData.omniPropRoot = true;
      obj.userData.omniLabel = label;
      obj.position.set(spawnPt.x, Math.max(0, spawnPt.y), spawnPt.z);
      this.scene.add(obj);
      this.omniSpawnedProps.push(obj);
      this.pushOmniUndo(() => {
        obj.parent?.remove(obj);
        const idx = this.omniSpawnedProps.indexOf(obj);
        if (idx !== -1) this.omniSpawnedProps.splice(idx, 1);
      });
      soundEngine.playCashRegister();
      this.showToast(`${label} at cursor!`);
      this.emitHud(true);
      return;
    }

    const picked = this.pickOmniHit(false);
    if (!picked) {
      this.showToast('Aim at a prop, furniture, car, or guest first');
      return;
    }
    const obj = picked.target;
    const label = this.describeOmniTarget(obj);
    this.unfreezeSubtree(obj);

    if (mode === 'clone') {
      const clone = obj.clone(true);
      clone.userData.omniPropRoot = true;
      clone.userData.omniLabel = `${label} Copy`;
      obj.getWorldPosition(_omniWorldPos);
      const parent = obj.parent || this.scene;
      _omniLocalPos.set(_omniWorldPos.x + 1.25, _omniWorldPos.y, _omniWorldPos.z + 0.5);
      if (parent !== this.scene) {
        parent.worldToLocal(_omniLocalPos);
      }
      clone.position.copy(_omniLocalPos);
      parent.add(clone);
      this.omniSpawnedProps.push(clone);
      this.pushOmniUndo(() => {
        clone.parent?.remove(clone);
        const idx = this.omniSpawnedProps.indexOf(clone);
        if (idx !== -1) this.omniSpawnedProps.splice(idx, 1);
      });
      soundEngine.playReadyDing(1);
      this.showToast(`Cloned ${label}!`);
      this.emitHud(true);
      return;
    }

    if (mode === 'scale') {
      const prevScale = obj.scale.clone();
      const factor = secondaryAction ? 0.8 : 1.25;
      this.pushOmniUndo(() => {
        this.unfreezeSubtree(obj);
        obj.scale.copy(prevScale);
      });
      obj.scale.multiplyScalar(factor).clampScalar(0.18, 6.0);
      soundEngine.playUiClick();
      this.showToast(`Scaled ${label} (${obj.scale.x.toFixed(2)}x)`);
      this.emitHud(true);
      return;
    }

    if (mode === 'rotate') {
      const prevRotY = obj.rotation.y;
      const step = secondaryAction ? -Math.PI / 4 : Math.PI / 4;
      this.pushOmniUndo(() => {
        this.unfreezeSubtree(obj);
        obj.rotation.y = prevRotY;
      });
      obj.rotation.y += step;
      soundEngine.playUiClick();
      this.showToast(`Rotated ${label} (${Math.round((obj.rotation.y * 180) / Math.PI)}°)`);
      this.emitHud(true);
      return;
    }

    if (mode === 'paint') {
      const palette = [0xfbbf24, 0xef4444, 0x06b6d4, 0x10b981, 0xa855f7, 0xf8fafc, 0x18181b];
      const nextColor = palette[Math.floor(Math.random() * palette.length)];
      const meshChanges: Array<{ mesh: THREE.Mesh; prevMat: THREE.Material | THREE.Material[] }> = [];
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          meshChanges.push({ mesh: m, prevMat: m.material });
          const base = Array.isArray(m.material) ? m.material[0] : m.material;
          if (base) {
            const cloned = base.clone() as THREE.MeshStandardMaterial;
            if (cloned.color) cloned.color.setHex(nextColor);
            if ('emissive' in cloned && cloned.emissive) {
              cloned.emissive.setHex(nextColor);
              cloned.emissiveIntensity = 0.25;
            }
            m.material = cloned;
          }
        }
      });
      if (meshChanges.length > 0) {
        this.pushOmniUndo(() => {
          for (const rec of meshChanges) {
            rec.mesh.material = rec.prevMat;
          }
        });
        soundEngine.playPlop();
        this.showToast(`Painted ${label}!`);
      }
      this.emitHud(true);
      return;
    }

    if (mode === 'launch') {
      const prevPos = obj.position.clone();
      const prevRot = obj.rotation.clone();
      this.pushOmniUndo(() => {
        this.unfreezeSubtree(obj);
        obj.position.copy(prevPos);
        obj.rotation.copy(prevRot);
      });
      this.raycaster.ray.direction.normalize();
      this.omniLaunchedProps.push({
        obj,
        vx: this.raycaster.ray.direction.x * 11 + (Math.random() - 0.5) * 3,
        vy: 13 + Math.random() * 5,
        vz: this.raycaster.ray.direction.z * 11 + (Math.random() - 0.5) * 3,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 5),
        life: 3.5,
      });
      this.money = Number((this.money + 250).toFixed(2));
      this.recordCareerMoney(250);
      soundEngine.playJumpWhoosh();
      this.showToast(`Launched ${label} (+250 SAR Owner Bonus)!`);
      this.emitHud(true);
      return;
    }

    if (mode === 'delete') {
      const prevVisible = obj.visible;
      this.pushOmniUndo(() => {
        obj.visible = prevVisible;
      });
      obj.visible = false;
      soundEngine.playTrash();
      this.showToast(`Removed ${label} (click Undo anytime to restore)`);
      this.emitHud(true);
    }
  }

  private updateOmniTool(delta: number, elapsed: number) {
    // Advance any launched objects even if the tool was just stowed
    for (let i = this.omniLaunchedProps.length - 1; i >= 0; i--) {
      const lp = this.omniLaunchedProps[i];
      lp.life -= delta;
      lp.vy -= 18.5 * delta;
      lp.obj.position.x += lp.vx * delta;
      lp.obj.position.y += lp.vy * delta;
      lp.obj.position.z += lp.vz * delta;
      lp.obj.rotation.x += lp.rotSpeed * delta;
      lp.obj.rotation.z += lp.rotSpeed * 0.7 * delta;
      if (lp.obj.position.y < 0.05) {
        lp.obj.position.y = 0.05;
        lp.vy = Math.abs(lp.vy) * 0.42;
        lp.vx *= 0.7;
        lp.vz *= 0.7;
      }
      if (lp.life <= 0) {
        this.omniLaunchedProps.splice(i, 1);
      }
    }

    if (!this.localIsOwner || !this.omniToolActive || this.phase !== 'playing') {
      if (this.omniBeamLine) this.omniBeamLine.visible = false;
      if (this.omniTargetRing) this.omniTargetRing.visible = false;
      return;
    }

    this.ensureOmniToolVisuals();
    const beam = this.omniBeamLine!;
    const ring = this.omniTargetRing!;

    const useCenter = this.isPointerLocked || this.freeMouseLook || !this.hasMouseMoved;
    if (useCenter) {
      _mouseNdc.set(0, 0);
    } else {
      const rect = this.renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((this.hoverPointerX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((this.hoverPointerY - rect.top) / rect.height) * 2 + 1;
    }
    this.raycaster.setFromCamera(_mouseNdc, this.camera);
    _omniRayOrigin.copy(this.handMount.getWorldPosition(_omniWorldPos));
    _omniRayDir.copy(this.raycaster.ray.direction).normalize();

    if (this.omniGrabbedObj) {
      _omniTargetWorldPos
        .copy(this.camera.position)
        .addScaledVector(_omniRayDir, this.omniDistance);
      _omniTargetWorldPos.y = Math.max(0.05, _omniTargetWorldPos.y);
      const parent = this.omniGrabbedObj.parent;
      if (parent && parent !== this.scene) {
        _omniLocalPos.copy(_omniTargetWorldPos);
        parent.worldToLocal(_omniLocalPos);
        this.omniGrabbedObj.position.lerp(_omniLocalPos, Math.min(1, delta * 18));
      } else {
        this.omniGrabbedObj.position.lerp(_omniTargetWorldPos, Math.min(1, delta * 18));
      }
      this.omniGrabbedObj.updateMatrixWorld(true);
      ring.position.copy(_omniTargetWorldPos);
      ring.lookAt(this.camera.position);
      ring.visible = true;
    } else {
      const allowSurface = this.omniToolMode === 'teleport' || this.omniToolMode === 'spawn';
      const picked = this.pickOmniHit(allowSurface);
      if (picked) {
        _omniTargetWorldPos.copy(picked.hit.point);
        ring.position.copy(_omniTargetWorldPos);
        ring.position.y += 0.03;
        ring.lookAt(this.camera.position);
        ring.visible = true;
      } else {
        _omniTargetWorldPos.copy(this.camera.position).addScaledVector(_omniRayDir, 12);
        ring.visible = false;
      }
    }

    const posAttr = beam.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.setXYZ(0, _omniRayOrigin.x, _omniRayOrigin.y, _omniRayOrigin.z);
    posAttr.setXYZ(1, _omniTargetWorldPos.x, _omniTargetWorldPos.y, _omniTargetWorldPos.z);
    posAttr.needsUpdate = true;
    const beamHue =
      this.omniToolMode === 'delete'
        ? 0xef4444
        : this.omniToolMode === 'launch'
          ? 0xf97316
          : this.omniToolMode === 'paint'
            ? 0x22d3ee
            : 0xfbbf24;
    (beam.material as THREE.LineBasicMaterial).color.setHex(beamHue);
    (ring.material as THREE.MeshBasicMaterial).color.setHex(beamHue);
    ring.scale.setScalar(0.95 + Math.sin(elapsed * 8) * 0.12);
    beam.visible = true;
  }

  private clearKitchenState() {
    this.setHeldItem(null);
    this.grillSlots.forEach((slot, idx) => {
      if (slot.mesh) {
        this.scene.remove(slot.mesh);
        slot.mesh = null;
      }
      slot.state = 'empty';
      slot.timer = 0;
      slot.warned = false;
      this.kitchen.grillProgressBars[idx].visible = false;
    });

    if (this.bunToaster.mesh) {
      this.scene.remove(this.bunToaster.mesh);
      this.bunToaster.mesh = null;
    }
    this.bunToaster.state = 'empty';
    this.bunToaster.timer = 0;

    this.fryerSlots.forEach((slot, idx) => {
      slot.state = 'idle';
      slot.timer = 0;
      slot.warned = false;
      this.kitchen.fryerProgressBars[idx].visible = false;
      this.kitchen.fryerBaskets[idx].position.y = 1.02;
    });

    this.drinkState = { state: 'empty', flavor: 'Cola', timer: 0 };
    this.clearAssemblyBoard();
  }

  private removeWorker(role: WorkerRole) {
    this.hiredWorkers.delete(role);
    this.workerActors = this.workerActors.filter((w) => {
      if (w.role === role) {
        if (w.respectSprite) {
          (w.respectSprite.material as THREE.SpriteMaterial).dispose();
        }
        this.scene.remove(w.rig.group);
        return false;
      }
      return true;
    });
    soundEngine.playTrash();
    this.showToast(`Admin: Dismissed ${role} from shift`);
  }

  private clearAllWorkers() {
    this.workerActors.forEach((w) => {
      if (w.respectSprite) {
        (w.respectSprite.material as THREE.SpriteMaterial).dispose();
      }
      this.scene.remove(w.rig.group);
    });
    this.workerActors = [];
    this.hiredWorkers.clear();
    this.workerPrepTimer = 0;
    this.workerRiderTimer = 0;
    this.workerAlaminCleanTimer = 0;
    this.workerHarrisCleanTimer = 0;
    this.workerHostCleanTimer = 0;
    this.workerPrepCleanTimer = 0;
    this.workerVipCleanTimer = 0;
  }

  private clearAllCustomers() {
    this.customers.forEach((c) => {
      if (c.tableTrayMesh) {
        this.scene.remove(c.tableTrayMesh);
        c.tableTrayMesh = null;
      }
      this.scene.remove(c.rig.group);
    });
    this.customers = [];
    this.onlineCouriers.forEach((oc) => {
      this.scene.remove(oc.rig.group);
    });
    this.onlineCouriers = [];
    this.onlineOrders = [];
    if (this.kitchen?.onlineDeliveryBag) {
      this.kitchen.onlineDeliveryBag.visible = false;
    }
    this.ticketSlipMeshes.forEach((m) => this.kitchen.ticketRailGroup.remove(m));
    this.ticketSlipMeshes.clear();
    this.clearAllMesses(false);
    this.clearSheruEntourage();
  }

  private setHeldItem(item: HandItemType | null) {
    this.heldItem = item;
    this.fpSleeveGroup.visible = Boolean(item);
    if (this.building?.storageBroomMesh) {
      this.building.storageBroomMesh.visible = item !== 'broom';
    }
    if (this.handItemMesh) {
      this.handMount.remove(this.handItemMesh);
      this.handItemMesh = null;
    }
    if (!item) {
      this.broomSweepTimer = 0;
      this.heldTrayAccuracy = 100;
      if (this.localBodyRig?.group.visible) {
        this.syncLocalBodyHeldMesh();
      }
      return;
    }

    if (item.startsWith('tray-')) {
      const menuId = item.replace('tray-', '') as MenuItemId;
      this.handItemMesh = buildPlatedTrayMesh(menuId, this.maxAnisotropy);
      this.handItemMesh.scale.setScalar(0.75);
    } else if (item === 'fries-basket-raw') {
      this.handItemMesh = buildFoodMesh('fries-cup', this.maxAnisotropy);
    } else if (item === 'empty-cup') {
      this.handItemMesh = buildFoodMesh('soda-cup', this.maxAnisotropy);
    } else if (item === 'broom') {
      this.handItemMesh = buildBroomMesh();
      this.handItemMesh.scale.setScalar(0.56);
      this.handItemMesh.rotation.set(-0.34, 0.16, 0.24);
      this.handItemMesh.position.set(0.03, -0.44, -0.08);
    } else {
      this.handItemMesh = buildFoodMesh(
        item as Exclude<HandItemType, `tray-${string}` | 'fries-basket-raw' | 'empty-cup' | 'broom'>,
        this.maxAnisotropy
      );
    }
    this.handMount.add(this.handItemMesh);
    if (this.localBodyRig?.group.visible) {
      this.syncLocalBodyHeldMesh();
    }
  }

  public notifyToast(msg: string) {
    this.showToast(msg);
    this.emitHud(true);
  }

  private showToast(msg: string) {
    if (!this.gameSettings.showToastPopups) return;
    this.toastMessage = msg;
    this.toastTimer = 2.6;
  }

  private consumeStock(id: SupplyItemId, label: string): boolean {
    if (this.infiniteSupplies) {
      this.stock[id] = Math.max(1, this.stock[id]);
      return true;
    }
    if (this.stock[id] <= 0) {
      soundEngine.playTrash();
      this.showToast(`Out of ${label}! Open Supplies Market (B) to order more`);
      return false;
    }
    this.stock[id] -= 1;
    if (this.stock[id] === 2) {
      this.showToast(`Low stock: ${label} (${this.stock[id]} left) — Order Supplies soon!`);
    }
    return true;
  }

  // =========================================================================
  // INTERACTION HANDLER
  // =========================================================================
  private interactWithTarget(target: InteractiveTarget) {
    switch (target.kind) {
      case 'fridge-patty': {
        if (this.heldItem) {
          this.showToast('Hands full — place or trash your item first');
          return;
        }
        if (!this.consumeStock('patties', 'Smash Patties')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('raw-patty');
        soundEngine.playPlop();
        this.showToast('Grabbed Raw Beef Patty — place on Grill');
        break;
      }
      case 'fridge-bun': {
        if (this.heldItem) {
          this.showToast('Hands full — place or trash your item first');
          return;
        }
        if (!this.consumeStock('buns', 'Brioche Buns')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('raw-bun');
        soundEngine.playPlop();
        this.showToast('Grabbed Brioche Bun — toast on Bun Plate or add to Prep');
        break;
      }
      case 'grill-slot': {
        const idx = target.slotIndex ?? 0;
        const slot = this.grillSlots[idx];
        if (slot.state === 'empty') {
          if (this.heldItem === 'raw-patty') {
            this.setHeldItem(null);
            slot.state = 'raw';
            slot.timer = 0;
            slot.warned = false;
            slot.mesh = buildFoodMesh('raw-patty', this.maxAnisotropy);
            slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
            this.scene.add(slot.mesh);
            const gAnchor = this.kitchen.grillSlotAnchors[idx];
            soundEngine.playSizzle(this.getStationAudioProximity(gAnchor.x, gAnchor.z), gAnchor);
            this.showToast('Patty sizzling on flat-top!');
          } else {
            this.showToast('Grab a Raw Beef Patty from the Cold Fridge first');
          }
        } else if (slot.state === 'ready' || slot.state === 'seared') {
          if (this.heldItem) {
            this.showToast('Hands full — free your hands to pick up patty');
            return;
          }
          if (slot.state === 'seared') {
            this.showToast('Hold on — let it finish searing!');
            return;
          }
          if (slot.mesh) this.scene.remove(slot.mesh);
          slot.mesh = null;
          slot.state = 'empty';
          this.kitchen.grillProgressBars[idx].visible = false;
          this.setHeldItem('cooked-patty');
          soundEngine.playPlop(0, this.kitchen.grillSlotAnchors[idx]);
          this.showToast('Picked up Seared Patty — add to Prep Board');
        } else if (slot.state === 'burnt') {
          if (this.heldItem) return;
          if (slot.mesh) this.scene.remove(slot.mesh);
          slot.mesh = null;
          slot.state = 'empty';
          this.kitchen.grillProgressBars[idx].visible = false;
          this.setHeldItem('burnt-patty');
          soundEngine.playTrash(this.kitchen.grillSlotAnchors[idx]);
          this.showToast('Picked up charred patty — toss in Trash Bin');
        } else {
          this.showToast('Patty is searing...');
        }
        break;
      }
      case 'bun-toaster': {
        if (this.bunToaster.state === 'empty') {
          if (this.heldItem === 'raw-bun') {
            this.setHeldItem(null);
            this.bunToaster.state = 'toasting';
            this.bunToaster.timer = 0;
            this.bunToaster.mesh = buildFoodMesh('raw-bun', this.maxAnisotropy);
            this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
            this.scene.add(this.bunToaster.mesh);
            soundEngine.playSizzle(
              this.getStationAudioProximity(-2.17, -4.6),
              this.kitchen.bunToasterAnchor
            );
            this.showToast('Toasting Brioche Bun...');
          } else {
            this.showToast('Grab a Brioche Bun from the Fridge to toast');
          }
        } else if (this.bunToaster.state === 'ready') {
          if (this.heldItem) {
            this.showToast('Hands full — free your hands first');
            return;
          }
          if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
          this.bunToaster.mesh = null;
          this.bunToaster.state = 'empty';
          this.setHeldItem('toasted-bun');
          soundEngine.playPlop(0, this.kitchen.bunToasterAnchor);
          this.showToast('Picked up Toasted Bun — add to Prep Board');
        }
        break;
      }
      case 'fryer-slot': {
        const idx = target.slotIndex ?? 0;
        const slot = this.fryerSlots[idx];
        if (!slot) break;
        if (slot.state === 'idle') {
          const stockKey: SupplyItemId =
            slot.kind === 'fries' ? 'fries' : slot.kind === 'chicken' ? 'chicken' : 'sides';
          const stockLabel =
            slot.kind === 'fries' ? 'Fries' : slot.kind === 'chicken' ? 'Chicken Strips' : 'Sides';
          if (!this.consumeStock(stockKey, stockLabel)) {
            this.emitHud(true);
            return;
          }
          slot.state = 'frying';
          slot.timer = 0;
          slot.warned = false;
          const fAnchor = this.kitchen.fryerSlotAnchors[idx] ?? { x: -0.65, y: 1.0, z: -4.62 };
          soundEngine.playFryDrop(this.getStationAudioProximity(fAnchor.x, fAnchor.z), fAnchor);
          this.showToast(
            slot.kind === 'fries'
              ? 'Frying Spiced Fries...'
              : slot.kind === 'chicken'
                ? 'Frying Crispy Chicken Strips...'
                : 'Frying Crispy Sides (Rings / Mozz / Bites)...'
          );
        } else if (slot.state === 'ready') {
          if (this.heldItem) {
            this.showToast('Hands full — free your hands first');
            return;
          }
          slot.state = 'idle';
          this.kitchen.fryerProgressBars[idx].visible = false;
          this.setHeldItem(
            slot.kind === 'fries'
              ? 'fries-cup'
              : slot.kind === 'chicken'
                ? 'chicken-box'
                : 'sides-box'
          );
          soundEngine.playPlop();
          this.showToast(
            slot.kind === 'fries'
              ? 'Grabbed Fries — serve or add toppings on Prep Board!'
              : slot.kind === 'chicken'
                ? 'Grabbed Chicken Strips — serve or plate on Tray!'
                : 'Grabbed Crispy Sides — serve Onion Rings or add Cheese/Jalapeño/Mozz!'
          );
        } else if (slot.state === 'burnt') {
          slot.state = 'idle';
          this.kitchen.fryerProgressBars[idx].visible = false;
          soundEngine.playTrash();
          this.showToast('Dumped burnt batch — ready to fry again');
        } else {
          this.showToast('Basket still frying...');
        }
        break;
      }
      case 'soda-cup-stack': {
        if (this.heldItem) {
          this.showToast('Hands full — free your hands first');
          return;
        }
        if (!this.consumeStock('drinks', 'Drink Cups')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('empty-cup');
        soundEngine.playPlop();
        this.showToast('Grabbed Arbish Cup — click a Soda Nozzle to pour');
        break;
      }
      case 'soda-dispenser': {
        if (this.heldItem && this.heldItem !== 'empty-cup') {
          this.showToast('Hands full — click Prep Board or drop item first');
          return;
        }
        const flavor = target.flavor ?? 'Cola';
        if (this.heldItem === 'empty-cup') {
          this.setHeldItem(null);
        } else if (!this.consumeStock('drinks', 'Drinks')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem(flavor === 'Diet' ? 'diet-soda-cup' : 'soda-cup');
        soundEngine.playPour({ x: -1.65, y: 1.15, z: -4.6 });
        this.showToast(
          flavor === 'Diet'
            ? 'Grabbed Diet Pepsi (4 SAR)'
            : 'Grabbed Pepsi (4 SAR)'
        );
        break;
      }
      case 'water-cooler': {
        if (this.heldItem) {
          this.showToast('Hands full — free your hands first');
          return;
        }
        if (!this.consumeStock('drinks', 'Bottled Water')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('water-bottle');
        soundEngine.playPlop();
        this.showToast('Grabbed Bottled Water (1 SAR)');
        break;
      }
      case 'suntop-cooler': {
        if (this.heldItem) {
          this.showToast('Hands full — free your hands first');
          return;
        }
        if (!this.consumeStock('drinks', 'Sun Top')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('sun-top');
        soundEngine.playPlop();
        this.showToast('Grabbed Sun Top (3 SAR)');
        break;
      }
      case 'kids-box-bin': {
        if (this.heldItem) {
          this.showToast('Hands full — click Prep Board or drop item first');
          return;
        }
        if (!this.consumeStock('drinks', 'Kids Boxes')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('kids-box');
        soundEngine.playPlop();
        this.showToast('Grabbed Kids Meal Box — place on Prep Board');
        break;
      }
      case 'kids-toy-bin': {
        if (this.heldItem) {
          this.showToast('Hands full — click Prep Board or drop item first');
          return;
        }
        this.setHeldItem('kids-toy');
        soundEngine.playPlop();
        this.showToast('Grabbed Kids Surprise Toy — add to Kids Meal on Prep Board');
        break;
      }
      case 'prep-ingredient': {
        if (target.ingredient) {
          this.addAssemblyLayer(target.ingredient);
        }
        break;
      }
      case 'prep-plate': {
        if (this.heldItem === 'cooked-patty') {
          this.setHeldItem(null);
          this.addAssemblyLayer('cooked-patty', true);
        } else if (this.heldItem === 'toasted-bun' || this.heldItem === 'raw-bun') {
          this.setHeldItem(null);
          const hasBottom = this.assemblyLayers.includes('bottom-bun');
          this.addAssemblyLayer(hasBottom ? 'top-bun' : 'bottom-bun', true);
        } else if (this.heldItem === 'fries-cup') {
          this.setHeldItem(null);
          this.addAssemblyLayer('fries', true);
        } else if (this.heldItem === 'chicken-box') {
          this.setHeldItem(null);
          this.addAssemblyLayer('chicken-box', true);
        } else if (this.heldItem === 'sides-box') {
          this.setHeldItem(null);
          this.addAssemblyLayer('sides-box', true);
        } else if (this.heldItem === 'soda-cup') {
          this.setHeldItem(null);
          this.addAssemblyLayer('soda', true);
        } else if (this.heldItem === 'diet-soda-cup') {
          this.setHeldItem(null);
          this.addAssemblyLayer('diet-soda', true);
        } else if (this.heldItem === 'water-bottle') {
          this.setHeldItem(null);
          this.addAssemblyLayer('water-bottle', true);
        } else if (this.heldItem === 'sun-top') {
          this.setHeldItem(null);
          this.addAssemblyLayer('sun-top', true);
        } else if (this.heldItem === 'kids-box') {
          this.setHeldItem(null);
          this.addAssemblyLayer('kids-box', true);
        } else if (this.heldItem === 'kids-toy') {
          this.setHeldItem(null);
          this.addAssemblyLayer('kids-toy', true);
        } else {
          this.completeAssemblyToTray();
        }
        break;
      }
      case 'prep-clear': {
        this.clearAssemblyBoard();
        soundEngine.playTrash();
        this.showToast('Prep board cleared');
        break;
      }
      case 'trash': {
        this.discardHeldItem();
        break;
      }
      case 'register': {
        const queuingCustomer = this.customers.find((c) => c.phase === 'queuing');
        if (queuingCustomer) {
          this.takeCustomerOrder(queuingCustomer);
        } else {
          this.showToast('No customer waiting at the register yet');
        }
        break;
      }
      case 'serve-pass': {
        this.tryServeHeldOrder();
        break;
      }
      case 'online-tablet': {
        const pending = this.onlineOrders.find((o) => o.status === 'pending');
        if (pending) {
          this.acceptOnlineOrder(pending);
        } else {
          this.triggerOnlineOrder();
        }
        break;
      }
      case 'online-dispatch': {
        this.tryDispatchOnlineOrder();
        break;
      }
      case 'online-courier': {
        if (!target.orderId) return;
        const ord = this.onlineOrders.find((o) => o.id === target.orderId);
        if (!ord) {
          this.showToast('Courier is already heading out!');
          return;
        }
        const heldMenu = this.getHeldMenuItem();
        if (ord.status === 'pending') {
          this.acceptOnlineOrder(ord);
          if (heldMenu && heldMenu === ord.orderItem) {
            this.tryDispatchOnlineOrder(ord.id);
          }
        } else {
          this.tryDispatchOnlineOrder(ord.id);
        }
        break;
      }
      case 'customer': {
        const cust = this.customers.find((c) => c.id === target.customerId);
        if (!cust) return;
        if (cust.phase === 'queuing') {
          this.takeCustomerOrder(cust);
        } else if (cust.phase === 'waiting-food' || cust.phase === 'walking-seat') {
          this.tryServeHeldOrder(cust);
        }
        break;
      }
      case 'door': {
        this.doorOpenAmount = 1.35;
        soundEngine.playDoorChime({ x: -0.3, y: 1.8, z: 8.2 });
        break;
      }
      case 'counter-gate': {
        this.counterGateOpenAmount = this.counterGateOpenAmount > 0 ? 0 : 2.8;
        soundEngine.playPlop();
        break;
      }
      case 'bathroom-door': {
        this.bathroomDoorOpenAmount = this.bathroomDoorOpenAmount > 0 ? 0 : 3.2;
        soundEngine.playPlop();
        break;
      }
      case 'storage-exit': {
        this.storageExitOpenAmount = this.storageExitOpenAmount > 0 ? 0 : 3.4;
        soundEngine.playDoorChime();
        this.showToast('Storage Rear Service Exit Door — walk through onto rear alley pad!');
        break;
      }
      case 'storage-patty': {
        if (this.heldItem) {
          this.showToast('Hands full — place or trash your item first');
          return;
        }
        if (!this.consumeStock('patties', 'Smash Patties')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('raw-patty');
        soundEngine.playPlop();
        this.showToast('Restocked Fresh Smash Patty from Storage Crate!');
        break;
      }
      case 'storage-bun': {
        if (this.heldItem) {
          this.showToast('Hands full — place or trash your item first');
          return;
        }
        if (!this.consumeStock('buns', 'Brioche Buns')) {
          this.emitHud(true);
          return;
        }
        this.setHeldItem('raw-bun');
        soundEngine.playPlop();
        this.showToast('Grabbed Fresh Brioche Bun from Storage Rack!');
        break;
      }
      case 'storage-cooler': {
        soundEngine.playDoorChime();
        this.showToast('Walk-In Freezer (-18°C) — Stock frozen & ready!');
        break;
      }
      case 'storage-broom': {
        if (this.heldItem === 'broom') {
          this.setHeldItem(null);
          soundEngine.playPlop();
          this.showToast('Returned Broom to Storage Rack');
          break;
        }
        if (this.heldItem) {
          this.showToast('Hands full — place or trash your item first');
          return;
        }
        this.setHeldItem('broom');
        soundEngine.playPlop();
        this.showToast('Grabbed Broom from Storage Room! Go sweep dusty footprints!');
        break;
      }
      case 'supply-market': {
        this.onOpenSupplyMarket?.();
        break;
      }
      case 'bathroom-sink': {
        soundEngine.playWaterSplash({ x: -3.2, y: 1.0, z: -6.2 });
        this.showToast('Washed hands at marble sink — sparkling clean!');
        break;
      }
      case 'bathroom-dryer': {
        soundEngine.playAirDryer({ x: -3.2, y: 1.2, z: -6.2 });
        this.showToast('Jet Hand Dryer active — hands dry & grill-ready!');
        break;
      }
      case 'bathroom-toilet': {
        soundEngine.playWaterSplash({ x: -3.4, y: 0.7, z: -7.1 });
        this.showToast('Restroom stall flushed & sanitized!');
        break;
      }
      case 'bathroom-mirror': {
        soundEngine.playUiClick();
        this.showToast('Looking sharp, Boss! Uniform checked in mirror');
        break;
      }
      case 'player-car': {
        if (this.shiftDepartureReady && this.gameSettings.shiftEndMode === 'normal') {
          this.enterBlueCarToEndShift();
        } else {
          this.enterDrivingCar();
        }
        break;
      }
      case 'delivery-bike': {
        this.enterRidingBike();
        break;
      }
      case 'home-door': {
        this.homeDoorOpenAmount = this.homeDoorOpenAmount > 0 ? 0 : 3.5;
        soundEngine.playDoorChime({ x: 182.5, y: 1.8, z: 36.0 });
        this.showToast('Noor Al-Makkah Apartment Entrance — walk inside to your house & bedroom!');
        break;
      }
      case 'home-bed': {
        if (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside') {
          this.startSleepInBedroom();
        } else {
          soundEngine.playUiClick();
          this.showToast('Your cozy Bedroom Bed — finish your shift to come home and sleep here!');
        }
        break;
      }
      case 'boss-desk': {
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        }
        soundEngine.playUiClick();
        this.onOpenBossDeskCallback?.();
        break;
      }
      case 'neighbor-door': {
        const doorEntry = this.building.neighborDoors.find((d) => d.id === target.neighborId);
        const def = NEIGHBOR_RESTAURANTS.find((r) => r.id === target.neighborId);
        if (doorEntry) {
          doorEntry.openAmount = doorEntry.openAmount > 0 ? 0 : 2.6;
        }
        if (def) {
          soundEngine.playDoorChime({ x: def.bx, y: 1.6, z: def.frontZ });
          this.markNeighborVisited(def.id, false);
          this.showToast(`Welcome to ${def.nameEn}! Walk up to the counter to explore & order.`);
        }
        break;
      }
      case 'neighbor-counter': {
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        }
        soundEngine.playUiClick();
        if (target.neighborId) {
          this.markNeighborVisited(target.neighborId, false);
          this.onOpenCompetitorsCallback?.(target.neighborId);
        }
        break;
      }
      case 'table-mess': {
        if (target.messId) {
          this.cleanTableMess(target.messId);
        }
        break;
      }
      case 'floor-mess': {
        if (target.messId) {
          this.cleanFloorMessCluster(target.messId);
        }
        break;
      }
    }
    this.emitHud(true);
  }

  private addAssemblyLayer(ing: IngredientId, skipStockCheck = false) {
    if (this.assemblyLayers.length >= 11) {
      this.showToast('Prep tray is full — Plate or Clear it');
      return;
    }

    if (!skipStockCheck) {
      if (ing === 'cheese' || ing === 'mozzarella') {
        if (!this.consumeStock('cheese', 'Cheese')) {
          this.emitHud(true);
          return;
        }
      } else if (ing === 'lettuce' || ing === 'tomato' || ing === 'jalapeno') {
        if (!this.consumeStock('veggies', 'Fresh Veggies')) {
          this.emitHud(true);
          return;
        }
      } else if (ing === 'kids-box') {
        if (!this.consumeStock('drinks', 'Kids Boxes')) {
          this.emitHud(true);
          return;
        }
      } else if (
        ing === 'sauce' ||
        ing === 'classic-sauce' ||
        ing === 'cheese-sauce' ||
        ing === 'spicy-sauce' ||
        ing === 'maple-sauce' ||
        ing === 'cherry-sauce'
      ) {
        if (!this.consumeStock('sauces', 'Arbish Sauces')) {
          this.emitHud(true);
          return;
        }
      } else if (ing === 'bottom-bun' || ing === 'top-bun') {
        if (!this.consumeStock('buns', 'Brioche Buns')) {
          this.emitHud(true);
          return;
        }
      }
    }

    this.assemblyLayers.push(ing);
    soundEngine.playPlop(this.assemblyLayers.length);

    let mesh: THREE.Group;
    let x = 0;
    let z = 0;
    let y = 0.024;

    if (ing === 'fries') {
      mesh = buildFoodMesh('fries-cup', this.maxAnisotropy);
      x = 0.2;
      z = 0.07;
    } else if (ing === 'chicken-box') {
      mesh = buildFoodMesh('chicken-box', this.maxAnisotropy);
      x = -0.04;
      z = 0.0;
    } else if (ing === 'sides-box') {
      mesh = buildFoodMesh('sides-box', this.maxAnisotropy);
      x = -0.04;
      z = 0.0;
    } else if (ing === 'soda') {
      mesh = buildFoodMesh('soda-cup', this.maxAnisotropy);
      x = 0.2;
      z = -0.1;
    } else if (ing === 'diet-soda') {
      mesh = buildFoodMesh('diet-soda-cup', this.maxAnisotropy);
      x = 0.2;
      z = -0.1;
    } else if (ing === 'water-bottle') {
      mesh = buildFoodMesh('water-bottle', this.maxAnisotropy);
      x = 0.2;
      z = -0.1;
    } else if (ing === 'sun-top') {
      mesh = buildFoodMesh('sun-top', this.maxAnisotropy);
      x = 0.2;
      z = -0.1;
    } else if (ing === 'kids-box') {
      mesh = buildFoodMesh('kids-box', this.maxAnisotropy);
      x = -0.14;
      z = -0.08;
    } else if (ing === 'kids-toy') {
      mesh = buildFoodMesh('kids-toy', this.maxAnisotropy);
      x = -0.01;
      z = -0.1;
    } else if (
      (ing === 'sauce' ||
        ing === 'classic-sauce' ||
        ing === 'cheese-sauce' ||
        ing === 'spicy-sauce' ||
        ing === 'maple-sauce' ||
        ing === 'cherry-sauce') &&
      (this.assemblyLayers.includes('chicken-box') || this.assemblyLayers.includes('fries')) &&
      !this.assemblyLayers.includes('bottom-bun')
    ) {
      mesh = buildFoodMesh(ing, this.maxAnisotropy);
      x = this.assemblyLayers.includes('chicken-box') ? -0.04 : 0.2;
      y = this.assemblyLayers.includes('chicken-box') ? 0.105 : 0.175;
      z = this.assemblyLayers.includes('chicken-box') ? 0.0 : 0.07;
    } else {
      // Burger / side topping stack height
      const burgerCount =
        this.assemblyLayers.filter(
          (l) =>
            l !== 'fries' &&
            l !== 'chicken-box' &&
            l !== 'sides-box' &&
            l !== 'soda' &&
            l !== 'diet-soda' &&
            l !== 'water-bottle' &&
            l !== 'sun-top' &&
            l !== 'kids-box' &&
            l !== 'kids-toy'
        ).length - 1;
      y = 0.024 + Math.max(0, burgerCount) * 0.036;
      x = -0.06;
      mesh = buildFoodMesh(ing, this.maxAnisotropy);
    }

    mesh.position.set(x, y, z);
    this.kitchen.assemblyAnchor.add(mesh);
    this.assemblyMeshes.push(mesh);

    const matched = this.detectAssemblyMatch();
    if (matched) {
      this.showToast(`Ready to plate: ${ARBISH_MENU[matched].name}`);
    }
    this.emitHud(true);
  }

  private detectAssemblyMatch(): MenuItemId | null {
    const counts: Record<string, number> = {};
    this.assemblyLayers.forEach((l) => {
      counts[l] = (counts[l] || 0) + 1;
    });

    const hasBuns = (counts['bottom-bun'] ?? 0) >= 1 && (counts['top-bun'] ?? 0) >= 1;
    const patties = counts['cooked-patty'] ?? 0;
    const chicken = counts['chicken-box'] ?? 0;
    const sides = counts['sides-box'] ?? 0;
    const fries = counts['fries'] ?? 0;
    const soda = counts['soda'] ?? 0;
    const dietSoda = counts['diet-soda'] ?? 0;
    const waterBottle = counts['water-bottle'] ?? 0;
    const sunTop = counts['sun-top'] ?? 0;
    const kidsBox = counts['kids-box'] ?? 0;
    const kidsToy = counts['kids-toy'] ?? 0;
    const cheese = counts['cheese'] ?? 0;
    const jalapeno = counts['jalapeno'] ?? 0;
    const mozzarella = counts['mozzarella'] ?? 0;
    const sauceClassic = counts['classic-sauce'] ?? 0;
    const sauceCheese = counts['cheese-sauce'] ?? 0;
    const sauceSpicy = counts['spicy-sauce'] ?? 0;
    const sauceMaple = counts['maple-sauce'] ?? 0;
    const sauceCherry = counts['cherry-sauce'] ?? 0;
    const anySauce =
      (counts['sauce'] ?? 0) +
      sauceClassic +
      sauceCheese +
      sauceSpicy +
      sauceMaple +
      sauceCherry;

    if (
      kidsBox >= 1 &&
      kidsToy >= 1 &&
      ((hasBuns && patties >= 1) ||
        chicken >= 1 ||
        fries >= 1 ||
        soda >= 1 ||
        dietSoda >= 1 ||
        sunTop >= 1)
    ) {
      return 'kids-meal';
    }
    if (hasBuns && patties >= 2 && fries >= 1 && soda >= 1) {
      return 'double-smash-meal';
    }
    if (hasBuns && patties >= 1 && fries >= 1 && soda >= 1) {
      return 'bites-combo';
    }
    if (!hasBuns && chicken >= 1 && fries >= 1 && soda >= 1) {
      return 'spicy-chicken-meal';
    }
    if (hasBuns && patties >= 2) {
      return 'double-burger';
    }
    if (hasBuns && patties >= 1 && anySauce >= 1) {
      return 'truffle-smash';
    }
    if (hasBuns && patties >= 1) {
      return 'classic-burger';
    }
    if (fries >= 1 && patties >= 1 && (cheese >= 1 || anySauce >= 1)) {
      return 'brisket-fries';
    }
    if (fries >= 1 && chicken >= 1 && jalapeno >= 1) {
      return 'arbish-fries';
    }
    if (fries >= 1 && chicken >= 1 && anySauce >= 1) {
      return 'nashville-fries';
    }
    if (chicken >= 1 && anySauce >= 1) {
      return 'crispy-chicken-burger';
    }
    if (sides >= 1 && jalapeno >= 1) {
      return 'jalapeno-bites';
    }
    if (sides >= 1 && cheese >= 1) {
      return 'cheesy-bites';
    }
    if (sides >= 1 && mozzarella >= 1) {
      return 'mozzarella-sticks';
    }
    if (sides >= 1) {
      return 'onion-rings';
    }
    if (chicken >= 1) {
      return 'chicken-bites';
    }
    if (fries >= 1) {
      return 'loaded-fries';
    }
    if (sauceCheese >= 1) return 'cheese-sauce';
    if (sauceSpicy >= 1) return 'spicy-sauce';
    if (sauceClassic >= 1) return 'classic-sauce';
    if (sauceMaple >= 1) return 'maple-sauce';
    if (sauceCherry >= 1) return 'cherry-sauce';
    if ((counts['sauce'] ?? 0) >= 1) return 'classic-sauce';
    if (sunTop >= 1) return 'sun-top';
    if (dietSoda >= 1) return 'diet-soda';
    if (waterBottle >= 1) return 'water-bottle';
    if (soda >= 1) return 'soft-drink';
    return null;
  }

  private computeAssemblyAccuracy(itemId: MenuItemId, layers: IngredientId[]): number {
    const isAnySauce = (ing: IngredientId) =>
      ing === 'sauce' ||
      ing === 'classic-sauce' ||
      ing === 'cheese-sauce' ||
      ing === 'spicy-sauce' ||
      ing === 'maple-sauce' ||
      ing === 'cherry-sauce';

    const expectedMap: Record<MenuItemId, IngredientId[]> = {
      'classic-burger': ['bottom-bun', 'cooked-patty', 'cheese', 'lettuce', 'top-bun'],
      'double-burger': [
        'bottom-bun',
        'cooked-patty',
        'cooked-patty',
        'cheese',
        'cheese',
        'tomato',
        'top-bun',
      ],
      'truffle-smash': ['bottom-bun', 'cooked-patty', 'cheese', 'sauce', 'top-bun'],
      'crispy-chicken-burger': ['chicken-box', 'sauce'],
      'chicken-bites': ['chicken-box'],
      'brisket-fries': ['fries', 'cooked-patty', 'cheese', 'sauce'],
      'nashville-fries': ['fries', 'chicken-box', 'sauce'],
      'arbish-fries': ['fries', 'chicken-box', 'cheese', 'jalapeno'],
      'loaded-fries': ['fries'],
      'jalapeno-bites': ['sides-box', 'jalapeno'],
      'cheesy-bites': ['sides-box', 'cheese'],
      'mozzarella-sticks': ['sides-box', 'mozzarella'],
      'onion-rings': ['sides-box'],
      'cheese-sauce': ['cheese-sauce'],
      'spicy-sauce': ['spicy-sauce'],
      'classic-sauce': ['classic-sauce'],
      'maple-sauce': ['maple-sauce'],
      'cherry-sauce': ['cherry-sauce'],
      'soft-drink': ['soda'],
      'diet-soda': ['diet-soda'],
      'water-bottle': ['water-bottle'],
      'sun-top': ['sun-top'],
      'kids-meal': ['kids-box', 'kids-toy', 'fries', 'soda'],
      'bites-combo': ['bottom-bun', 'cooked-patty', 'cheese', 'lettuce', 'top-bun', 'fries', 'soda'],
      'spicy-chicken-meal': ['chicken-box', 'fries', 'soda'],
      'double-smash-meal': [
        'bottom-bun',
        'cooked-patty',
        'cooked-patty',
        'cheese',
        'cheese',
        'top-bun',
        'fries',
        'soda',
      ],
    };

    const expected = expectedMap[itemId] ?? [];
    if (expected.length === 0) return 100;

    const remaining = [...layers];
    let matchedCount = 0;

    for (const req of expected) {
      let idx = remaining.indexOf(req);
      if (idx === -1 && req === 'sauce') {
        idx = remaining.findIndex((l) => isAnySauce(l));
      }
      if (idx !== -1) {
        matchedCount += 1;
        remaining.splice(idx, 1);
      }
    }

    // Kids Meal accepts either burger+buns or chicken-box as its main entree
    if (itemId === 'kids-meal') {
      const hasMain =
        (remaining.includes('bottom-bun') && remaining.includes('cooked-patty')) ||
        remaining.includes('chicken-box');
      if (hasMain) {
        matchedCount += 1;
      }
    }

    const totalExpected = itemId === 'kids-meal' ? expected.length + 1 : expected.length;
    const baseRatio = matchedCount / totalExpected;
    const extraPenalty = Math.max(0, remaining.length - (itemId === 'kids-meal' ? 3 : 0)) * 5;
    return Math.round(THREE.MathUtils.clamp(baseRatio * 100 - extraPenalty, 55, 100));
  }

  private completeAssemblyToTray() {
    if (this.heldItem) {
      this.showToast('Hands full — serve or trash your current item first');
      return;
    }
    const match = this.detectAssemblyMatch();
    if (!match) {
      if (this.assemblyLayers.includes('kids-box') && !this.assemblyLayers.includes('kids-toy')) {
        this.showToast('Add a Kids Toy from the Toy Bin before plating the Kids Meal!');
      } else {
        this.showToast('Add ingredients (Burger, Fries, Chicken, Sides, or Sauce) first!');
      }
      return;
    }
    const accuracyPct = this.computeAssemblyAccuracy(match, this.assemblyLayers);
    this.clearAssemblyBoard();
    this.setHeldItem(`tray-${match}` as HandItemType);
    this.heldTrayAccuracy = accuracyPct;
    soundEngine.playReadyDing();
    this.showToast(
      `Plated ${ARBISH_MENU[match].name} (${accuracyPct}% Accuracy) — serve upstairs or Dispatch!`
    );
  }

  private clearAssemblyBoard() {
    this.assemblyLayers = [];
    this.assemblyMeshes.forEach((m) => this.kitchen.assemblyAnchor.remove(m));
    this.assemblyMeshes = [];
  }

  private takeCustomerOrder(cust: CustomerActor) {
    const familyQueuers = cust.familyGroupId
      ? this.customers.filter(
          (c) => c.familyGroupId === cust.familyGroupId && c.phase === 'queuing'
        )
      : [cust];
    const partyList = familyQueuers.length > 0 ? familyQueuers : [cust];
    const sharedSeats =
      partyList.length > 1
        ? this.getAvailableFloor2FamilySeats(partyList.length)
        : (() => {
            const s = this.getAvailableFloor2Seat();
            return s ? [s] : [];
          })();

    partyList.forEach((member, idx) => {
      const seat = sharedSeats[idx] ?? this.getAvailableFloor2Seat();
      member.seatSlot = seat;
      member.servedWhileWalking = false;
      const extraTime = member.isBusinessman
        ? 0
        : (member.orderItems.length - 1) * 28;
      if (member.isBusinessman) {
        member.maxPatience = Math.max(member.maxPatience, 440);
        member.patience = member.maxPatience;
      } else {
        member.maxPatience = Math.max(member.maxPatience, member.patience + 40 + extraTime);
        member.patience = Math.min(member.maxPatience, member.patience + 40 + extraTime);
      }

      if (seat) {
        member.phase = 'walking-seat';
        member.waypoints = this.buildFloor2SeatRoute(seat, false);
        member.targetPos.copy(member.waypoints.shift()!);
      } else {
        member.phase = 'waiting-food';
      }

      // Add visual paper slip on overhead ticket rail
      const slip = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.34),
        new THREE.MeshBasicMaterial({
          color: member.isBusinessman ? 0xfbbf24 : member.isFamily ? 0xfde68a : 0xfef3c7,
          side: THREE.DoubleSide,
        })
      );
      const slotCount = this.ticketSlipMeshes.size;
      slip.position.set(-1.4 + (slotCount % 6) * 0.45, -0.18, 0.04);
      this.kitchen.ticketRailGroup.add(slip);
      this.ticketSlipMeshes.set(member.ticketId, slip);
    });

    if (partyList.some((m) => !m.seatSlot)) {
      this.rebalanceGroundPickupQueue();
    }
    this.rebalanceCounterQueue();
    soundEngine.playOrderAccept();

    if (cust.isBusinessman) {
      const seat = sharedSeats[0];
      this.showCustomerSpeech(
        cust,
        'order',
        buildCustomerOrderPhrase(MENU_LOCALIZED[this.currentLanguage]['kids-meal'].shortName, this.currentLanguage, {
          isBusinessman: true,
        }),
        { priority: true }
      );
      this.showToast(
        `Deal Accepted (#${cust.ticketId} Businessman ${cust.name})! Serve 10× Kids Meals${seat ? ` at ${seat.label}` : ''} for +${cust.dealRewardCredits ?? 200} Credits & Card!`
      );
    } else if (partyList.length > 1) {
      const totalItems = partyList.reduce((acc, m) => acc + m.orderItems.length, 0);
      const tableLabel = sharedSeats[0]?.label.replace(/\s+[A-D]$/, '') ?? '2nd Floor';
      const itemLabel = MENU_LOCALIZED[this.currentLanguage][cust.orderItem].shortName;
      this.showCustomerSpeech(
        cust,
        'order',
        buildCustomerOrderPhrase(itemLabel, this.currentLanguage, { isVip: cust.isVip }),
        { priority: true }
      );
      this.showToast(
        `Accepted ${cust.familyLabel ?? 'Family'} (${partyList.length} guests · ${totalItems} items) — seating together at ${tableLabel}!`
      );
    } else {
      const seat = sharedSeats[0];
      const itemLabel = MENU_LOCALIZED[this.currentLanguage][cust.orderItem].shortName;
      this.showCustomerSpeech(
        cust,
        'order',
        buildCustomerOrderPhrase(itemLabel, this.currentLanguage, {
          isKid: cust.isKid,
          isVip: cust.isVip,
        }),
        { priority: true }
      );
      const itemSummary = cust.orderItems.map((id) => ARBISH_MENU[id].shortName).join(' + ');
      const dirtyHint =
        !seat && this.tableMesses.length > 0
          ? ' · Clean upstairs tables to free seats!'
          : '';
      this.showToast(
        `Accepted #${cust.ticketId} (${cust.name}): ${itemSummary}${seat ? ` · heading to ${seat.label}` : dirtyHint}`
      );
    }
  }

  private acceptOnlineOrder(ord: OnlineOrder) {
    ord.status = 'accepted';
    const cookMax = Math.max(65, 195 - (this.shiftNumber - 1) * 3.0);
    ord.maxPatience = cookMax;
    ord.patience = cookMax;

    // Add light-emerald paper delivery slip on overhead ticket rail
    const slip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.34),
      new THREE.MeshBasicMaterial({ color: 0xd1fae5, side: THREE.DoubleSide })
    );
    const slotCount = this.ticketSlipMeshes.size;
    slip.position.set(-1.4 + (slotCount % 6) * 0.45, -0.18, 0.04);
    this.kitchen.ticketRailGroup.add(slip);
    this.ticketSlipMeshes.set(ord.id, slip);

    soundEngine.playOrderAccept();
    this.showToast(
      `Accepted ${ord.platform} #${ord.id} · Rider ${ord.driverName} heading to pickup!`
    );
  }

  private getHeldMenuItem(): MenuItemId | null {
    if (this.heldItem?.startsWith('tray-')) {
      return this.heldItem.replace('tray-', '') as MenuItemId;
    }
    if (this.heldItem === 'fries-cup') {
      return 'loaded-fries';
    }
    if (this.heldItem === 'chicken-box') {
      return 'chicken-bites';
    }
    if (this.heldItem === 'sides-box') {
      return 'onion-rings';
    }
    if (this.heldItem === 'soda-cup') {
      return 'soft-drink';
    }
    if (this.heldItem === 'diet-soda-cup') {
      return 'diet-soda';
    }
    if (this.heldItem === 'water-bottle') {
      return 'water-bottle';
    }
    if (this.heldItem === 'sun-top') {
      return 'sun-top';
    }
    return null;
  }

  private tryDispatchOnlineOrder(specificTicketId?: number) {
    const servedMenuId = this.getHeldMenuItem();
    if (!servedMenuId) {
      this.showToast('Hold a plated Tray, Bucket Fries, or Chicken Strips to dispatch!');
      return;
    }
    const acceptedOrders = this.onlineOrders.filter((o) => o.status === 'accepted');
    if (acceptedOrders.length === 0) {
      const hasPending = this.onlineOrders.some((o) => o.status === 'pending');
      this.showToast(
        hasPending
          ? 'Accept the incoming Online Order first!'
          : 'No accepted online orders — click Online Tablet or + Order'
      );
      return;
    }

    const idx = specificTicketId
      ? this.onlineOrders.findIndex(
          (o) => o.id === specificTicketId && o.status === 'accepted' && o.orderItem === servedMenuId
        )
      : this.onlineOrders.findIndex(
          (o) => o.status === 'accepted' && o.orderItem === servedMenuId
        );

    if (idx === -1) {
      this.showToast(`No accepted online order waiting for ${ARBISH_MENU[servedMenuId].shortName}`);
      return;
    }

    const order = this.onlineOrders[idx];
    this.onlineOrders.splice(idx, 1);

    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const accuracyPct = this.heldItem?.startsWith('tray-') ? this.heldTrayAccuracy : 100;
    this.accuracySum += accuracyPct;
    this.accuracyCount += 1;

    const def = ARBISH_MENU[servedMenuId];
    const patienceRatio = THREE.MathUtils.clamp(order.patience / order.maxPatience, 0, 1);
    const speedTier: ServePayoutBreakdown['speedTier'] =
      patienceRatio >= 0.72
        ? 'lightning'
        : patienceRatio >= 0.45
          ? 'fast'
          : patienceRatio >= 0.22
            ? 'standard'
            : 'late';
    const vipSaudPayMult = this.hiredWorkers.has('vip-saud') ? 1.5 : 1.0;
    const buffPayMult = this.activeNeighborBuff?.buffKind === 'payout' ? 1.25 : 1.0;
    const adminPayMult =
      (this.doublePayoutMode ? 2.0 : 1.0) *
      vipSaudPayMult *
      buffPayMult *
      this.getCustomerPayMult();
    const tipEventMult = this.activeRandomEvent?.id === 'double-tips' ? 2.0 : 1.0;
    const surgeEventMult =
      this.activeRandomEvent?.id === 'hungerstation-surge' && order.platform === 'HungerStation'
        ? 1.4
        : 1.0;
    const criticBonus = this.activeRandomEvent?.id === 'mystery-critic' ? 25 : 0;
    const rainCourierBonus = this.weather === 'rainy' ? 2.5 : 0;
    const basePay = Number((def.price * adminPayMult).toFixed(2));
    const accuracyBonus = Number(
      (def.price * 0.22 * (Math.max(0, accuracyPct - 50) / 50) * adminPayMult * tipEventMult).toFixed(2)
    );
    const speedBonus = Number(
      (
        (6.0 + def.price * 0.2 * patienceRatio + rainCourierBonus) *
        adminPayMult *
        tipEventMult *
        surgeEventMult
      ).toFixed(2)
    );
    const streakBonus = Number(
      Math.min(10 * tipEventMult, this.streak * 1.0 * adminPayMult * tipEventMult).toFixed(2)
    );
    const totalBonus = Number((accuracyBonus + speedBonus + streakBonus + criticBonus).toFixed(2));
    const totalEarned = Number((basePay + totalBonus).toFixed(2));

    this.money = Number((this.money + totalEarned).toFixed(2));
    this.tips = Number((this.tips + totalBonus).toFixed(2));
    this.ordersServed += 1;
    this.shiftOrdersServed += 1;
    this.onlineDispatched += 1;
    const waitSeconds = Math.max(2, Math.round(order.maxPatience - order.patience));
    const review = this.recordCustomerReview({
      customerName: order.customerName,
      channel: 'online',
      platform: order.platform,
      itemIds: [servedMenuId],
      patienceRatio,
      waitSeconds,
      accuracyPct,
      wrongAttempts: 0,
      outcome: 'served',
    });
    this.dispatchBagAnim = 0.85;
    this.lastServeBreakdown = {
      id: ++this.serveBreakdownSeq,
      itemName: def.shortName,
      customerName: `${order.platform} #${order.id}`,
      channel: 'online',
      accuracyPct,
      speedRatio: patienceRatio,
      speedTier,
      basePay,
      accuracyBonus,
      speedBonus,
      streakBonus,
      totalEarned,
      starsGiven: review.stars,
    };
    this.lastServeBreakdownTimer = 4.2;
    this.recordShiftItemServed(servedMenuId);
    if (this.activeRandomEvent?.id === 'credit-rain') {
      this.addCreditsInternal(15, true);
    }
    this.recordChallengeServe(servedMenuId, 'online', totalBonus);
    this.recordDailyMissionServe(servedMenuId, 'online', totalEarned);
    this.recordCareerServe(servedMenuId, totalEarned);

    if (this.tutorialMode) {
      this.tutorialOnlineDispatched = true;
      if (
        servedMenuId === 'soft-drink' ||
        servedMenuId === 'diet-soda' ||
        servedMenuId === 'water-bottle' ||
        servedMenuId === 'sun-top'
      ) {
        this.tutorialDrinkServed = true;
      }
    }

    this.releaseOnlineCourier(order.id, true);
    this.setHeldItem(null);
    const dispatchPos = { x: 0.6, y: 1.15, z: -2.0 };
    soundEngine.playCashRegister(dispatchPos);
    soundEngine.playCustomerSatisfaction(review.stars, dispatchPos);

    const slip = this.ticketSlipMeshes.get(order.id);
    if (slip) {
      this.kitchen.ticketRailGroup.remove(slip);
      this.ticketSlipMeshes.delete(order.id);
    }

    const goalNote = this.unlimitedShiftMode
      ? `${this.shiftOrdersServed} served`
      : `${this.shiftOrdersServed}/${this.shiftOrderTarget} goal`;
    this.showToast(
      `Dispatched ${order.platform} #${order.id} (★${review.stars.toFixed(1)} · ${accuracyPct}% Acc · ${speedTier.toUpperCase()})! +${totalEarned.toFixed(2)} SAR (${goalNote})`
    );
    this.checkShiftGoalCompletion();
  }

  private tryServeHeldOrder(specificCustomer?: CustomerActor) {
    const servedMenuId = this.getHeldMenuItem();

    if (!servedMenuId) {
      this.showToast('Hold a plated Tray, Bucket Fries, or Chicken Strips to serve!');
      return;
    }

    const playerOnFloor2 = this.playerFloor === 2 || this.playerPos.y > 2.8;

    if (specificCustomer) {
      if (specificCustomer.phase !== 'waiting-food' && specificCustomer.phase !== 'walking-seat') {
        this.showToast(`${specificCustomer.name} is not waiting for an order.`);
        return;
      }
      if (specificCustomer.seatSlot && !playerOnFloor2) {
        this.showToast(
          `Go up to the 2nd Floor to serve ${specificCustomer.name} at ${specificCustomer.seatSlot.label}!`
        );
        return;
      }
      if (specificCustomer.phase === 'walking-seat' && specificCustomer.rig.group.position.y <= 3.6) {
        this.showToast(
          `${specificCustomer.name} is heading upstairs to ${specificCustomer.seatSlot?.label ?? 'their chair'} — meet them on Floor 2!`
        );
        return;
      }
      if (!specificCustomer.remainingItems.includes(servedMenuId)) {
        specificCustomer.wrongAttempts = (specificCustomer.wrongAttempts ?? 0) + 1;
        if (this.streak > 0) this.streak = 0;
        soundEngine.playCustomerUnhappy(specificCustomer.rig.group.position);
        this.showCustomerSpeech(
          specificCustomer,
          'angry',
          buildCustomerPhrase('angry', this.currentLanguage, specificCustomer.ticketId, {
            isWrongDish: true,
          }),
          { priority: true }
        );
        const neededNames = specificCustomer.remainingItems
          .map((id) => ARBISH_MENU[id].shortName)
          .join(' + ');
        this.showToast(
          `Wrong dish! ${specificCustomer.name} ordered ${neededNames}, not ${ARBISH_MENU[servedMenuId].shortName}! (-Rating)`
        );
        return;
      }
    }

    const candidates = specificCustomer
      ? [specificCustomer]
      : this.customers.filter(
          (c) =>
            c.phase === 'waiting-food' ||
            (c.phase === 'walking-seat' && c.rig.group.position.y > 3.6)
        );

    const match = candidates.find((c) => c.remainingItems.includes(servedMenuId));
    if (!match && !specificCustomer) {
      const walkingMatch = this.customers.find(
        (c) => c.phase === 'walking-seat' && c.remainingItems.includes(servedMenuId)
      );
      if (walkingMatch) {
        this.showToast(
          `Walk-in guests sit on the 2nd Floor! Carry ${ARBISH_MENU[servedMenuId].shortName} upstairs to ${walkingMatch.name} (${walkingMatch.seatSlot?.label ?? 'Floor 2'}).`
        );
        return;
      }
      this.showToast(`No accepted customer waiting for ${ARBISH_MENU[servedMenuId].shortName}`);
      return;
    }

    if (!match) {
      this.showToast(`No accepted customer waiting for ${ARBISH_MENU[servedMenuId].shortName}`);
      return;
    }

    if (match.seatSlot && !playerOnFloor2) {
      this.showToast(
        `Walk-in guests sit on the 2nd Floor! Carry ${ARBISH_MENU[servedMenuId].shortName} upstairs to ${match.name} (${match.seatSlot.label}).`
      );
      return;
    }

    const accuracyPct = this.heldItem?.startsWith('tray-') ? this.heldTrayAccuracy : 100;
    this.accuracySum += accuracyPct;
    this.accuracyCount += 1;
    match.accuracyScores.push(accuracyPct);

    const removeIdx = match.remainingItems.indexOf(servedMenuId);
    if (removeIdx !== -1) {
      match.remainingItems.splice(removeIdx, 1);
    }
    match.servedItems.push(servedMenuId);

    const def = ARBISH_MENU[servedMenuId];
    const patienceRatio = THREE.MathUtils.clamp(match.patience / match.maxPatience, 0, 1);
    const speedTier: ServePayoutBreakdown['speedTier'] =
      patienceRatio >= 0.72
        ? 'lightning'
        : patienceRatio >= 0.45
          ? 'fast'
          : patienceRatio >= 0.22
            ? 'standard'
            : 'late';
    const hostTipMult =
      (this.hiredWorkers.has('floor-host') ? 1.2 : 1.0) *
      (this.hasCompletedSheruBhaiDeal() ? 1.25 : 1.0);
    const vipTipMult = match.isVip ? 1.2 : 1.0;
    const familyTipMult = match.isFamily ? 1.15 : 1.0;
    const weatherTipMult = this.weather === 'rainy' ? 1.15 : this.weather === 'cloudy' ? 1.05 : 1.0;
    const vipSaudPayMult = this.hiredWorkers.has('vip-saud') ? 1.5 : 1.0;
    const buffPayMult = this.activeNeighborBuff?.buffKind === 'payout' ? 1.25 : 1.0;
    const adminPayMult =
      (this.doublePayoutMode ? 2.0 : 1.0) *
      vipSaudPayMult *
      buffPayMult *
      this.getCustomerPayMult();
    const tipEventMult = this.activeRandomEvent?.id === 'double-tips' ? 2.0 : 1.0;
    const criticBonus = this.activeRandomEvent?.id === 'mystery-critic' ? 25 : 0;
    const basePrice = Number((def.price * adminPayMult).toFixed(2));
    const accuracyBonus = Number(
      (def.price * 0.22 * (Math.max(0, accuracyPct - 50) / 50) * adminPayMult * tipEventMult).toFixed(2)
    );

    // Partial delivery on a multi-item / family / Businessman deal order!
    if (match.remainingItems.length > 0) {
      match.orderItem = match.remainingItems[0];
      match.patience = Math.min(match.maxPatience, match.patience + (match.isBusinessman ? 45 : 18));
      const cleanLabel = match.isBusinessman
        ? `Businessman ${match.name} — ${match.remainingItems.length}× Kids Meal left`
        : `${match.isVip ? 'VIP ' : match.isKid ? 'Kid ' : ''}${match.name} — ${match.remainingItems.map((id) => ARBISH_MENU[id].shortName).join(' + ')}`;
      tagInteractive(match.rig.group, {
        id: `customer-${match.id}`,
        kind: 'customer',
        customerId: match.id,
        label: cleanLabel,
      });

      const partialEarned = Number((basePrice + accuracyBonus).toFixed(2));
      this.money = Number((this.money + partialEarned).toFixed(2));
      this.tips = Number((this.tips + accuracyBonus).toFixed(2));
      this.lastServeBreakdown = {
        id: ++this.serveBreakdownSeq,
        itemName: `${def.shortName} (${match.servedItems.length}/${match.orderItems.length})`,
        customerName: `${match.isBusinessman ? 'Businessman ' : match.isVip ? 'VIP ' : ''}${match.name}`,
        channel: 'walk-in',
        accuracyPct,
        speedRatio: patienceRatio,
        speedTier,
        basePay: basePrice,
        accuracyBonus,
        speedBonus: 0,
        streakBonus: 0,
        totalEarned: partialEarned,
        isFamilyOrder: match.isFamily,
        itemCount: match.orderItems.length,
      };
      this.lastServeBreakdownTimer = 3.2;
      this.recordShiftItemServed(servedMenuId);
      this.recordCareerServe(servedMenuId, partialEarned);

      if (match.seatSlot && !match.tableTrayMesh) {
        const partialTray = buildPlatedTrayMesh(servedMenuId, this.maxAnisotropy);
        partialTray.scale.setScalar(0.74);
        partialTray.position.copy(match.seatSlot.tableTrayPos);
        this.scene.add(partialTray);
        match.tableTrayMesh = partialTray;
      }

      this.setHeldItem(null);
      soundEngine.playCashRegister(match.rig.group.position);
      soundEngine.playTableHappyChime(match.rig.group.position);
      if (match.isBusinessman) {
        this.showToast(
          `Kids Meal ${match.servedItems.length}/${match.orderItems.length} delivered to Businessman ${match.name}! (${match.remainingItems.length} left for +${match.dealRewardCredits ?? 200} Cr & Card)`
        );
      } else {
        const nextList = match.remainingItems.map((id) => ARBISH_MENU[id].shortName).join(' + ');
        this.showToast(
          `Delivered ${def.shortName} to ${match.name} (${match.servedItems.length}/${match.orderItems.length})! Still needs: ${nextList}`
        );
      }
      this.emitHud(true);
      return;
    }

    // Final item delivered — complete customer order, payout & rating!
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);

    const speedBonus = Number(
      (
        def.price *
        (0.06 + 0.22 * patienceRatio) *
        hostTipMult *
        vipTipMult *
        familyTipMult *
        weatherTipMult *
        adminPayMult *
        tipEventMult
      ).toFixed(2)
    );
    const streakBonus = Number(
      Math.min(10 * tipEventMult, this.streak * 1.0 * hostTipMult * vipTipMult * familyTipMult * adminPayMult * tipEventMult).toFixed(2)
    );
    const totalBonus = Number((accuracyBonus + speedBonus + streakBonus + criticBonus).toFixed(2));
    const totalEarned = Number((basePrice + totalBonus).toFixed(2));

    this.money = Number((this.money + totalEarned).toFixed(2));
    this.tips = Number((this.tips + totalBonus).toFixed(2));
    this.ordersServed += 1;
    this.shiftOrdersServed += 1;
    this.spawnTimer = Math.min(this.spawnTimer, 3.0);

    const avgOrderAccuracy =
      match.accuracyScores.length > 0
        ? Math.round(
            match.accuracyScores.reduce((sum, val) => sum + val, 0) / match.accuracyScores.length
          )
        : accuracyPct;
    const waitSeconds = Math.max(2, Math.round(match.maxPatience - match.patience));
    const review = this.recordCustomerReview({
      customerName: match.name,
      isVip: match.isVip,
      isFamily: match.isFamily,
      isKid: match.isKid,
      familyLabel: match.familyLabel,
      channel: 'walk-in',
      itemIds: match.orderItems,
      patienceRatio,
      waitSeconds,
      accuracyPct: avgOrderAccuracy,
      wrongAttempts: match.wrongAttempts,
      outcome: 'served',
    });

    this.lastServeBreakdown = {
      id: ++this.serveBreakdownSeq,
      itemName:
        match.orderItems.length > 1
          ? `${def.shortName} (${match.orderItems.length} items)`
          : def.shortName,
      customerName: `${match.isVip ? 'VIP ' : ''}${match.name}`,
      channel: 'walk-in',
      accuracyPct: avgOrderAccuracy,
      speedRatio: patienceRatio,
      speedTier,
      basePay: basePrice,
      accuracyBonus,
      speedBonus,
      streakBonus,
      totalEarned,
      starsGiven: review.stars,
      isFamilyOrder: match.isFamily,
      itemCount: match.orderItems.length,
    };
    this.lastServeBreakdownTimer = 4.2;
    this.recordShiftItemServed(servedMenuId);
    if (this.activeRandomEvent?.id === 'credit-rain') {
      this.addCreditsInternal(15, true);
    }
    this.recordChallengeServe(servedMenuId, 'walkin', totalBonus);
    this.recordDailyMissionServe(servedMenuId, 'walkin', totalEarned);
    this.recordCareerServe(servedMenuId, totalEarned);

    if (this.tutorialMode) {
      this.tutorialWalkInServed = true;
      if (
        servedMenuId === 'soft-drink' ||
        servedMenuId === 'diet-soda' ||
        servedMenuId === 'water-bottle' ||
        servedMenuId === 'sun-top'
      ) {
        this.tutorialDrinkServed = true;
      }
    }

    this.setHeldItem(null);
    soundEngine.playCashRegister(match.rig.group.position);
    soundEngine.playCustomerSatisfaction(review.stars, match.rig.group.position, {
      isVip: match.isVip,
      isFamily: match.isFamily,
    });
    this.showCustomerSpeech(
      match,
      'happy',
      buildCustomerPhrase('happy', this.currentLanguage, match.ticketId + this.ordersServed, {
        isKid: match.isKid,
        isVip: match.isVip,
      }),
      { priority: true }
    );

    // Remove ticket slip
    const slip = this.ticketSlipMeshes.get(match.ticketId);
    if (slip) {
      this.kitchen.ticketRailGroup.remove(slip);
      this.ticketSlipMeshes.delete(match.ticketId);
    }

    const tray = buildPlatedTrayMesh(servedMenuId, this.maxAnisotropy);
    match.rig.statusHalo.visible = false;

    if (match.phase === 'waiting-food' && match.seatSlot) {
      if (match.tableTrayMesh) {
        this.scene.remove(match.tableTrayMesh);
      }
      tray.scale.setScalar(0.78);
      tray.position.copy(match.seatSlot.tableTrayPos);
      this.scene.add(tray);
      match.tableTrayMesh = tray;
      match.phase = 'eating';
      match.eatTimer = 14 + Math.random() * 8;
    } else if (match.phase === 'walking-seat') {
      tray.scale.setScalar(0.8);
      match.rig.heldTrayAnchor.add(tray);
      match.servedWhileWalking = true;
    } else {
      tray.scale.setScalar(0.8);
      match.rig.heldTrayAnchor.add(tray);
      match.phase = 'leaving';
      match.waypoints = [new THREE.Vector3(-0.3, 0, 8.2)];
      match.targetPos.set(-0.3 + (Math.random() - 0.5) * 1.1, 0, 11.8);
      this.rebalanceGroundPickupQueue();
    }

    const serveGoalNote = this.unlimitedShiftMode
      ? `${this.shiftOrdersServed} served`
      : `${this.shiftOrdersServed}/${this.shiftOrderTarget} goal`;
    if (match.isBusinessman && !this.businessmanDealCompletedThisShift) {
      this.completeBusinessmanKidsMealDeal(match);
    } else {
      this.showToast(
        `Served ${match.isVip ? 'VIP ' : ''}${match.name} (★${review.stars.toFixed(1)} · ${avgOrderAccuracy}% Acc · ${speedTier.toUpperCase()})! +${totalEarned.toFixed(2)} SAR (${serveGoalNote})`
      );
    }
    this.checkShiftGoalCompletion();
  }

  private buildFloor2SeatRoute(seat: SeatSlot, descending: boolean): THREE.Vector3[] {
    if (!descending) {
      const route: THREE.Vector3[] = [
        new THREE.Vector3(2.45, 0, 5.25),
        new THREE.Vector3(3.88, 0, 4.85),
        new THREE.Vector3(3.88, 4.25, 0.25),
        new THREE.Vector3(2.55, 4.25, -0.05),
      ];
      if (seat.seatPos.z > 0.2) {
        if (seat.seatPos.x >= -0.5) {
          if (seat.seatPos.z > 1.35) {
            route.push(new THREE.Vector3(2.55, 4.25, 2.28));
          }
        } else {
          route.push(new THREE.Vector3(-0.75, 4.25, -0.05));
          if (seat.seatPos.z > 1.35) {
            route.push(new THREE.Vector3(-0.75, 4.25, 2.28));
          }
        }
      } else if (seat.seatPos.z > -5.5) {
        route.push(new THREE.Vector3(-0.35, 4.25, -0.1));
        route.push(new THREE.Vector3(-0.35, 4.25, seat.approachZ));
      } else {
        route.push(new THREE.Vector3(-0.35, 4.25, -0.1));
        route.push(new THREE.Vector3(-0.35, 4.25, -6.05));
      }
      route.push(new THREE.Vector3(seat.seatPos.x, 4.25, seat.approachZ));
      route.push(seat.seatPos.clone());
      return route;
    }

    const exitRoute: THREE.Vector3[] = [new THREE.Vector3(seat.seatPos.x, 4.25, seat.approachZ)];
    if (seat.seatPos.z > 0.2) {
      if (seat.seatPos.x >= -0.5) {
        if (seat.seatPos.z > 1.35) {
          exitRoute.push(new THREE.Vector3(2.55, 4.25, 2.28));
        }
      } else {
        if (seat.seatPos.z > 1.35) {
          exitRoute.push(new THREE.Vector3(-0.75, 4.25, 2.28));
        }
        exitRoute.push(new THREE.Vector3(-0.75, 4.25, -0.05));
      }
    } else if (seat.seatPos.z > -5.5) {
      exitRoute.push(new THREE.Vector3(-0.35, 4.25, seat.approachZ));
      exitRoute.push(new THREE.Vector3(-0.35, 4.25, -0.1));
    } else {
      exitRoute.push(new THREE.Vector3(-0.35, 4.25, -6.05));
      exitRoute.push(new THREE.Vector3(-0.35, 4.25, -0.1));
    }
    exitRoute.push(
      new THREE.Vector3(2.55, 4.25, -0.05),
      new THREE.Vector3(3.88, 4.25, 0.25),
      new THREE.Vector3(3.88, 0, 4.85),
      new THREE.Vector3(-0.3, 0, 7.15),
      new THREE.Vector3(-0.3, 0, 11.8)
    );
    return exitRoute;
  }

  private getAllFloor2SeatSlots(): SeatSlot[] {
    const buildDiagonalTableSeats = (
      prefix: string,
      labelPrefix: string,
      tx: number,
      tz: number
    ): SeatSlot[] => [
      {
        id: `${prefix}-sw`,
        seatPos: new THREE.Vector3(tx - 0.48, 4.25, tz + 0.48),
        approachZ: tz + 0.92,
        tableTrayPos: new THREE.Vector3(tx - 0.19, 5.015, tz + 0.19),
        facingYaw: (3 * Math.PI) / 4,
        label: `${labelPrefix} A`,
      },
      {
        id: `${prefix}-se`,
        seatPos: new THREE.Vector3(tx + 0.48, 4.25, tz + 0.48),
        approachZ: tz + 0.92,
        tableTrayPos: new THREE.Vector3(tx + 0.19, 5.015, tz + 0.19),
        facingYaw: -(3 * Math.PI) / 4,
        label: `${labelPrefix} B`,
      },
      {
        id: `${prefix}-nw`,
        seatPos: new THREE.Vector3(tx - 0.48, 4.25, tz - 0.48),
        approachZ: tz - 0.92,
        tableTrayPos: new THREE.Vector3(tx - 0.19, 5.015, tz - 0.19),
        facingYaw: Math.PI / 4,
        label: `${labelPrefix} C`,
      },
      {
        id: `${prefix}-ne`,
        seatPos: new THREE.Vector3(tx + 0.48, 4.25, tz - 0.48),
        approachZ: tz - 0.92,
        tableTrayPos: new THREE.Vector3(tx + 0.19, 5.015, tz - 0.19),
        facingYaw: -Math.PI / 4,
        label: `${labelPrefix} D`,
      },
    ];

    return [
      ...buildDiagonalTableSeats('balc-l', '2F Balcony', -2.65, 1.35),
      ...buildDiagonalTableSeats('balc-r', '2F Overlook', 1.15, 1.35),
      ...buildDiagonalTableSeats('mid', '2F Lounge', -2.65, -1.45),
      ...buildDiagonalTableSeats('rear', '2F Lounge', -2.65, -4.15),
      {
        id: 'banq-1',
        seatPos: new THREE.Vector3(-3.39, 4.25, -6.64),
        approachZ: -6.05,
        tableTrayPos: new THREE.Vector3(-3.39, 5.015, -7.12),
        facingYaw: Math.PI,
        label: '2F Booth 1',
      },
      {
        id: 'banq-2',
        seatPos: new THREE.Vector3(-2.51, 4.25, -6.64),
        approachZ: -6.05,
        tableTrayPos: new THREE.Vector3(-2.51, 5.015, -7.12),
        facingYaw: Math.PI,
        label: '2F Booth 2',
      },
      {
        id: 'banq-3',
        seatPos: new THREE.Vector3(0.61, 4.25, -6.64),
        approachZ: -6.05,
        tableTrayPos: new THREE.Vector3(0.61, 5.015, -7.12),
        facingYaw: Math.PI,
        label: '2F Booth 3',
      },
      {
        id: 'banq-4',
        seatPos: new THREE.Vector3(1.49, 4.25, -6.64),
        approachZ: -6.05,
        tableTrayPos: new THREE.Vector3(1.49, 5.015, -7.12),
        facingYaw: Math.PI,
        label: '2F Booth 4',
      },
    ];
  }

  private isFloor2SeatAvailable(seatId: string): boolean {
    if (this.customers.some((c) => c.seatSlot?.id === seatId)) return false;
    if (this.tableMesses.some((m) => m.seatId === seatId)) return false;
    return true;
  }

  private getAvailableFloor2Seat(): SeatSlot | null {
    const seats = this.getAllFloor2SeatSlots();
    for (const s of seats) {
      if (this.isFloor2SeatAvailable(s.id)) return s;
    }
    return null;
  }

  private getAvailableFloor2FamilySeats(count: number): SeatSlot[] {
    const seats = this.getAllFloor2SeatSlots();
    const isFree = (s: SeatSlot) => this.isFloor2SeatAvailable(s.id);
    const prefixes = ['balc-l', 'mid', 'rear', 'balc-r', 'banq'];
    for (const prefix of prefixes) {
      const cluster = seats.filter((s) => s.id.startsWith(`${prefix}-`) && isFree(s));
      if (cluster.length >= count) {
        return cluster.slice(0, count);
      }
    }
    return seats.filter(isFree).slice(0, count);
  }

  // =========================================================================
  // MAIN SIMULATION LOOP
  // =========================================================================
  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    if (this.gameSettings.festivalTheme === 'sheru') {
      this.sheruThemeExpiryCheckTimer += delta;
      if (this.sheruThemeExpiryCheckTimer >= 5.0) {
        this.sheruThemeExpiryCheckTimer = 0;
        if (getSheruThemePassStatus().status === 'expired') {
          this.gameSettings = { ...this.gameSettings, festivalTheme: 'normal' };
          saveGameSettings(this.gameSettings);
          this.applyFestivalTheme('normal', false);
          this.onThemeChangeCallback?.('normal');
          this.showToast('Sheru Bhai 1-day theme expired — back to Standard look!');
          this.emitHud(true);
        }
      }
    }

    if (this.isMobileDevice && !this.isSoftwareGl) {
      if (delta > 0.048 && this.renderer.getPixelRatio() > 1) {
        this.perfSlowTimer += delta;
        if (this.perfSlowTimer >= 3.0) {
          this.perfSlowTimer = 0;
          const width = Math.max(this.container.clientWidth, 1);
          const height = Math.max(this.container.clientHeight, 1);
          this.renderer.setPixelRatio(1);
          this.renderer.setSize(width, height);
        }
      } else {
        this.perfSlowTimer = Math.max(0, this.perfSlowTimer - delta * 0.5);
      }
    }

    if (this.phase === 'playing' && this.unlimitedShiftMode && !this.freezeClock) {
      const cycleDur = Math.max(1, this.shiftDuration);
      const prevCycle = Math.floor(this.unlimitedElapsed / cycleDur);
      this.unlimitedElapsed += delta;
      const nextCycle = Math.floor(this.unlimitedElapsed / cycleDur);
      if (nextCycle > prevCycle) {
        this.shiftNumber += 1;
        this.careerStats.shiftsCompleted += 1;
        this.careerStats.highestShiftReached = Math.max(
          this.careerStats.highestShiftReached,
          this.shiftNumber
        );
        this.saveCareerStats();
        this.shiftOrderTarget = this.getShiftCustomerTarget(this.shiftNumber);
        this.isRushShift = this.shiftNumber % 10 === 0;
        if (this.shiftNumber === 5 && !this.shift5BusinessmanSpawned && !this.hasEarnedKidsMealCard()) {
          this.shift5BusinessmanDelayTimer = 2.0;
        }
        if (
          this.shiftNumber === 25 &&
          !this.sheruShift25Spawned &&
          !this.hasCompletedSheruBhaiDeal() &&
          !this.careerStats.sheruBhaiDeparted
        ) {
          this.sheruShift25DelayTimer = 2.6;
        }
        const completedUnlimitedShift = this.shiftNumber - 1;
        if (
          completedUnlimitedShift > 0 &&
          completedUnlimitedShift % 20 === 0 &&
          this.lastAnasInspectionShift !== completedUnlimitedShift &&
          !this.anasInspector
        ) {
          this.startAnasInspection(completedUnlimitedShift, null);
        }
        if (this.isRushShift) {
          this.randomEventNextTimer = 4.0;
        } else {
          this.activeRandomEvent = null;
          this.randomEventNextTimer = 0;
        }
        soundEngine.playShiftStart();
        this.showToast(
          this.isRushShift
            ? `RUSH SHIFT ${this.shiftNumber}! Heavy rush & Random Events activated!`
            : `Unlimited Shift ${this.shiftNumber} — even more customers rushing in!`
        );
        this.emitHud(true);
      }
    }

    const activeVersionMeta = getPlayableVersionMeta(this.playableVersion);
    const rawCycleT =
      this.phase === 'playing'
        ? this.driveHomePhase === 'sleeping'
          ? THREE.MathUtils.lerp(0.9, 0.08, 1 - THREE.MathUtils.clamp(this.sleepTimer / 2.1, 0, 1))
          : this.driveHomePhase === 'drive-to-work'
            ? 0.08
            : this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside'
              ? 0.88
              : this.unlimitedShiftMode
                ? (this.unlimitedElapsed % Math.max(1, this.shiftDuration)) / Math.max(1, this.shiftDuration)
                : THREE.MathUtils.clamp(1 - this.shiftTimeLeft / this.shiftDuration, 0, 1)
        : 0.42 + Math.sin(elapsed * 0.08) * 0.22;
    const cycleT = activeVersionMeta.numericOrder < 0.5 ? 0.08 : rawCycleT;

    this.updateWeather(delta, elapsed);
    this.updateDayNightCycle(cycleT, elapsed);
    this.updateCameraAndMovement(delta, elapsed);
    this.camera.getWorldDirection(_audioForward);
    _audioUp.set(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize();
    soundEngine.updateListener(this.camera.position, _audioForward, _audioUp);
    this.updateOmniTool(delta, elapsed);
    this.updateRemotePlayers(delta, elapsed);
    this.updateRandomEvents(delta);
    this.updateKitchenSimulation(delta, elapsed);
    this.updateWorkers(delta, elapsed);
    this.updateSheruResident(delta, elapsed);
    this.updateAfkAutopilot(delta);
    if (this.autoServeMode && this.phase === 'playing') {
      this.autoServeTimer += delta;
      if (this.autoServeTimer >= 1.6) {
        this.autoServeTimer = 0;
        const q = this.customers.find((c) => c.phase === 'queuing');
        if (q) this.takeCustomerOrder(q);
        const p = this.onlineOrders.find((o) => o.status === 'pending');
        if (p) this.acceptOnlineOrder(p);
        const w = this.customers.find((c) => c.phase === 'waiting-food');
        if (w) {
          this.autoFulfillWalkInOrder(w);
        } else {
          const aIdx = this.onlineOrders.findIndex((o) => o.status === 'accepted');
          if (aIdx !== -1) this.autoDispatchOnlineOrder(aIdx);
        }
      }
    }
    this.updateCustomers(delta, elapsed);
    this.updateSheruBhai(delta, elapsed);
    this.updateAnasInspection(delta, elapsed);
    this.updateOnlineCouriers(delta, elapsed);
    this.updateTrafficAndDropOff(delta, elapsed);
    this.updateTrafficSystems(delta, elapsed);
    this.updateCityDeliveryRoute(delta, elapsed);
    this.updateSteamParticles(delta);
    this.updateDustParticles(delta);
    this.updateSizzleParticles(delta);
    this.updateDoors(delta);

    if (this.dispatchBagAnim > 0) {
      this.dispatchBagAnim = Math.max(0, this.dispatchBagAnim - delta * 2.2);
      const pulse = 1 + Math.sin(this.dispatchBagAnim * Math.PI * 3) * 0.14;
      this.kitchen.onlineDeliveryBag.scale.setScalar(pulse);
    } else {
      this.kitchen.onlineDeliveryBag.scale.setScalar(1);
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= delta;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
        this.emitHud(true);
      }
    }

    if (this.lastServeBreakdownTimer > 0) {
      this.lastServeBreakdownTimer -= delta;
      if (this.lastServeBreakdownTimer <= 0) {
        this.lastServeBreakdown = null;
        this.emitHud(true);
      }
    }

    if (this.activeNeighborBuff && this.phase === 'playing') {
      this.activeNeighborBuff.timeLeft -= delta;
      if (this.activeNeighborBuff.timeLeft <= 0) {
        this.activeNeighborBuff = null;
        this.emitHud(true);
      }
    }

    if (this.phase === 'playing') {
      const insideRest =
        this.playerFloor === 1 && !this.drivingCar
          ? findNeighborRestaurantAt(this.playerPos.x, this.playerPos.z)
          : null;
      const nextRestId = insideRest ? insideRest.id : null;
      const nextCounterId =
        insideRest &&
        Math.abs(this.playerPos.x - insideRest.bx) <= 3.1 &&
        Math.abs(this.playerPos.z - insideRest.counterZ) <= 2.9
          ? insideRest.id
          : null;
      if (nextRestId && nextRestId !== this.currentNeighborRestaurantId) {
        this.markNeighborVisited(nextRestId, true);
      }
      if (
        nextRestId !== this.currentNeighborRestaurantId ||
        nextCounterId !== this.currentNearbyNeighborCounterId
      ) {
        this.currentNeighborRestaurantId = nextRestId;
        this.currentNearbyNeighborCounterId = nextCounterId;
        this.emitHud(true);
      }
    }

    if (this.phase === 'playing') {
      if (this.tutorialMode) {
        this.updateTutorialProgress();
      } else if (this.driveHomePhase === 'sleeping') {
        this.sleepTimer = Math.max(0, this.sleepTimer - delta);
        if (this.sleepTimer <= 0) {
          this.finishCurrentShift(this.shiftDepartureReason);
        }
      } else if (this.driveHomePhase === 'drive-to-home') {
        const ref = this.drivingCar ? this.building.playerCar.group.position : this.playerPos;
        const distHomeDoor = Math.hypot(ref.x - 182.5, ref.z - 36.0);
        if (!this.drivingCar && distHomeDoor <= 24) {
          this.driveHomePhase = 'at-home-outside';
          this.showToast('Walk inside the Apartment Entrance Door and sleep in your Bedroom!');
          this.emitHud(true);
        } else if (this.drivingCar && !this.driveHomeArrivalNoticeShown && distHomeDoor <= 16) {
          this.driveHomeArrivalNoticeShown = true;
          this.showToast('Arrived at Noor Al-Makkah Residences! Press E to exit & walk inside!');
        }
      } else if (this.driveHomePhase === 'drive-to-work') {
        if (
          !this.drivingCar &&
          Math.abs(this.playerPos.x) <= 4.3 &&
          this.playerPos.z >= -8.4 &&
          this.playerPos.z <= 8.2
        ) {
          this.arriveAndStartNextShift();
        }
      } else if (this.boardingCarTimer > 0) {
        this.boardingCarTimer = Math.max(0, this.boardingCarTimer - delta);
        const pc = this.building.playerCar;
        pc.group.position.z -= delta * 1.45;
        const spin = (1.45 * delta) / 0.34;
        for (let i = 0; i < pc.wheels.length; i++) {
          pc.wheels[i].rotation.x += spin;
        }
        if (this.boardingCarTimer <= 0) {
          this.finishCurrentShift(this.shiftDepartureReason);
        }
      } else if (
        !this.freezeClock &&
        !this.unlimitedShiftMode &&
        !this.shiftDepartureReady &&
        this.driveHomePhase === 'none' &&
        !this.isSheruCutsceneOrOfferActive() &&
        !this.anasInspector
      ) {
        if (this.shiftTimeLeft > 0) {
          this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - delta);
          if (this.shiftTimeLeft <= 0 && !this.closingOvertimeNotified) {
            this.closingOvertimeNotified = true;
            if (
              this.shiftOrdersServed >= this.shiftOrderTarget &&
              !this.hasRemainingCustomersToServe()
            ) {
              this.beginShiftDeparture('quota');
            } else {
              this.overtimeActive = true;
              this.overtimeTimeLeft = 60;
              soundEngine.playBurnWarn(0.85);
              this.showToast(
                'Shift ended! You have 1:00 extra minute to serve all customers or restart the shift!'
              );
              this.emitHud(true);
            }
          }
        } else if (this.overtimeActive) {
          this.overtimeTimeLeft = Math.max(0, this.overtimeTimeLeft - delta);
          this.checkShiftGoalCompletion();
          if (this.overtimeActive && this.overtimeTimeLeft <= 0 && this.phase === 'playing') {
            if (
              this.shiftOrdersServed >= this.shiftOrderTarget &&
              !this.hasRemainingCustomersToServe()
            ) {
              this.overtimeActive = false;
              this.overtimeTimeLeft = 0;
              this.beginShiftDeparture('quota');
            } else {
              this.failCurrentShift();
            }
          }
        } else {
          this.checkShiftGoalCompletion();
        }
      }

      if (
        !this.tutorialMode &&
        !this.freezeClock &&
        getPlayableVersionMeta(this.playableVersion).allowDailyChallenges
      ) {
        if (this.dailyChallenge.status === 'active' && this.dailyChallenge.timeLeft !== null) {
          this.dailyChallenge.timeLeft = Math.max(0, this.dailyChallenge.timeLeft - delta);
          if (this.dailyChallenge.timeLeft <= 0) {
            this.dailyChallenge.status = 'failed';
            this.showToast('Daily Challenge time up — click New on the board for another!');
            this.emitHud(true);
          }
        } else if (this.dailyChallenge.status === 'completed' && this.dailyChallengeCooldown > 0) {
          this.dailyChallengeCooldown -= delta;
          if (this.dailyChallengeCooldown <= 0) {
            this.rollDailyChallenge(false);
          }
        }
      }

      // Throttled hover raycast (balanced interval for smooth desktop & mobile FPS)
      const hoverInterval = this.isMobileDevice ? 0.14 : 0.06;
      if (elapsed - this.lastHoverCheck > hoverInterval) {
        this.lastHoverCheck = elapsed;
        this.updateRaycaster(
          this.isPointerLocked ||
            this.freeMouseLook ||
            this.isMobileDevice ||
            this.isControllerActive()
        );
      }

      this.hudSyncTimer += delta;
      const hudInterval = this.drivingCar
        ? this.isMobileDevice
          ? 0.14
          : 0.1
        : this.isMobileDevice
          ? 0.24
          : 0.18;
      if (this.hudSyncTimer > hudInterval) {
        this.hudSyncTimer = 0;
        this.emitHud(false);
      }
    }

    // Adaptive FPS governor tuned around a crisp 30–40 FPS sweet spot with great graphics
    if (!this.isSoftwareGl && this.phase === 'playing') {
      this.perfSampleAccum += delta;
      this.perfSampleFrames += 1;
      if (this.perfSampleAccum >= 1.5) {
        const avgFps = this.perfSampleFrames / Math.max(0.001, this.perfSampleAccum);
        this.perfSampleAccum = 0;
        this.perfSampleFrames = 0;
        const lowTarget = 28;
        const highTarget = 39;
        if (avgFps < lowTarget) {
          this.perfLowStreak += 1;
          this.perfHighStreak = 0;
          if (this.perfLowStreak >= 2) {
            this.perfLowStreak = 0;
            if (this.composer && !this.perfPostFxSuspended && avgFps < 26) {
              this.perfPostFxSuspended = true;
            } else if (this.dynamicDprScale > 0.78) {
              this.dynamicDprScale = Math.max(0.78, Number((this.dynamicDprScale - 0.1).toFixed(2)));
              this.applyQualityProfile(false);
            }
          }
        } else if (avgFps >= highTarget) {
          this.perfHighStreak += 1;
          this.perfLowStreak = 0;
          if (this.perfHighStreak >= 3) {
            this.perfHighStreak = 0;
            if (this.perfPostFxSuspended) {
              this.perfPostFxSuspended = false;
            } else if (this.dynamicDprScale < 1.0) {
              this.dynamicDprScale = Math.min(1.0, Number((this.dynamicDprScale + 0.08).toFixed(2)));
              this.applyQualityProfile(false);
            }
          }
        } else {
          this.perfLowStreak = 0;
          this.perfHighStreak = 0;
        }
      }
    }

    // Smart shadow map cadence to cut GPU overhead while keeping crisp moving shadows
    if (this.renderer.shadowMap.enabled) {
      this.shadowFrameCounter += 1;
      const shadowStride = this.isMobileDevice
        ? 4
        : this.graphicsQuality === 'balanced'
          ? 3
          : 2;
      if (this.shadowFrameCounter >= shadowStride) {
        this.shadowFrameCounter = 0;
        this.renderer.shadowMap.needsUpdate = true;
      }
    }

    if (this.cinematicPass && !this.perfPostFxSuspended) {
      this.cinematicPass.uniforms.uTime.value = elapsed;
      this.cinematicPass.uniforms.uRainFactor.value = this.rainFactor;
      this.cinematicPass.uniforms.uWarmth.value = 1 - this.lastNightFactor;
    }

    if (this.composer && !this.perfPostFxSuspended) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private pollGamepads() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const gamepads = navigator.getGamepads();
    if (!gamepads) return;

    let activeCount = 0;
    let firstActiveId = '';
    for (let i = 0; i < gamepads.length; i++) {
      const g = gamepads[i];
      if (g && g.connected) {
        activeCount++;
        if (!firstActiveId) firstActiveId = g.id;
      }
    }

    if (activeCount !== this.controllerConnectedCount) {
      this.refreshGamepadStatus(true);
      this.emitHud(true);
    }

    if (!this.controllerSettings.enabled || this.controllerInputPaused || activeCount === 0) {
      this.controllerMoveX = 0;
      this.controllerMoveZ = 0;
      this.controllerLookX = 0;
      this.controllerLookY = 0;
      this.controllerZoomHeld = false;
      this.controllerAscendHeld = false;
      this.controllerDescendHeld = false;
      return;
    }

    let moveX = 0;
    let moveZ = 0;
    let lookX = 0;
    let lookY = 0;
    let zoomHeld = false;
    let ascendHeld = false;
    let descendHeld = false;

    const dz = this.controllerSettings.deadzone;
    const preset = this.controllerSettings.layoutPreset;

    for (let i = 0; i < gamepads.length; i++) {
      const gp = gamepads[i];
      if (!gp || !gp.connected) continue;

      const ax0 = gp.axes[0] ?? 0;
      const ax1 = gp.axes[1] ?? 0;
      const ax2 = gp.axes[2] ?? 0;
      const ax3 = gp.axes[3] ?? 0;

      const leftStick = applyAnalogDeadzone(ax0, ax1, dz);
      const rightStick = applyAnalogDeadzone(ax2, ax3, dz);

      const dpadUp = Boolean(gp.buttons[12]?.pressed);
      const dpadDown = Boolean(gp.buttons[13]?.pressed);
      const dpadLeft = Boolean(gp.buttons[14]?.pressed);
      const dpadRight = Boolean(gp.buttons[15]?.pressed);

      if (preset === 'lefty') {
        moveX += rightStick.x;
        moveZ += -rightStick.y;
        lookX += leftStick.x;
        lookY += leftStick.y;
      } else if (preset === 'one-hand') {
        const primary = leftStick.magnitude >= rightStick.magnitude ? leftStick : rightStick;
        moveX += primary.x;
        moveZ += -primary.y;
        lookX += (dpadRight ? 1 : 0) - (dpadLeft ? 1 : 0);
        lookY += (dpadDown ? 0.85 : 0) - (dpadUp ? 0.85 : 0);
      } else {
        moveX += leftStick.x;
        moveZ += -leftStick.y;
        lookX += rightStick.x;
        lookY += rightStick.y;
      }

      if (this.controllerSettings.dpadAsMoveFallback && preset !== 'one-hand') {
        if (dpadLeft) moveX -= 1;
        if (dpadRight) moveX += 1;
        if (dpadUp) moveZ += 1;
        if (dpadDown) moveZ -= 1;
      }

      const l2Val = gp.buttons[6]?.value ?? (gp.buttons[6]?.pressed ? 1 : 0);
      const r2Val = gp.buttons[7]?.value ?? (gp.buttons[7]?.pressed ? 1 : 0);
      if (l2Val > 0.42) {
        if (this.freeCam || this.flyMode) {
          descendHeld = true;
        } else {
          zoomHeld = true;
        }
      }
      if (gp.buttons[0]?.pressed && (this.freeCam || this.flyMode)) {
        ascendHeld = true;
      }
      if (gp.buttons[1]?.pressed && (this.freeCam || this.flyMode)) {
        descendHeld = true;
      }

      const prev = this.prevGamepadButtons.get(gp.index) ?? [];
      const next: boolean[] = new Array(gp.buttons.length);
      for (let b = 0; b < gp.buttons.length; b++) {
        const pressedNow =
          b === 6
            ? l2Val > 0.55
            : b === 7
              ? r2Val > 0.55
              : Boolean(gp.buttons[b]?.pressed);
        next[b] = pressedNow;
        if (pressedNow && !prev[b]) {
          this.handleGamepadButtonPress(b);
        }
      }
      this.prevGamepadButtons.set(gp.index, next);
    }

    this.controllerMoveX = THREE.MathUtils.clamp(moveX, -1, 1);
    this.controllerMoveZ = THREE.MathUtils.clamp(moveZ, -1, 1);
    this.controllerLookX = THREE.MathUtils.clamp(lookX, -1, 1);
    this.controllerLookY = THREE.MathUtils.clamp(lookY, -1, 1);
    this.controllerZoomHeld = zoomHeld;
    this.controllerAscendHeld = ascendHeld;
    this.controllerDescendHeld = descendHeld;
  }

  private handleGamepadButtonPress(buttonIndex: number) {
    if (this.phase !== 'playing') return;

    // Actions usable even if frozen
    if (buttonIndex === 9) {
      (this.onToggleConsoleMenuCallback ?? this.onToggleGuideCallback)?.();
      return;
    }
    if (buttonIndex === 17) {
      this.toggleFreeCam();
      return;
    }
    if (buttonIndex === 16) {
      this.resetCameraView();
      return;
    }

    if (this.frozenByAdmin) return;

    if (this.drivingCar) {
      if (buttonIndex === 1) {
        this.honkCarHorn();
      } else if (buttonIndex === 2) {
        this.triggerPrimaryInteract();
      } else if (buttonIndex === 3) {
        this.toggleCarHeadlights();
      }
      return;
    }

    switch (buttonIndex) {
      case 0: // Cross (PS5) / A (Xbox)
        if (!this.freeCam && !this.flyMode) {
          this.triggerJump();
        }
        break;
      case 1: // Circle (PS5) / B (Xbox)
        if (!this.freeCam && !this.flyMode) {
          this.toggleCrouch();
        }
        break;
      case 2: // Square (PS5) / X (Xbox)
      case 7: // R2 (PS5) / RT (Xbox)
        this.triggerPrimaryInteract();
        break;
      case 3: // Triangle (PS5) / Y (Xbox)
        if (this.detectAssemblyMatch() && !this.heldItem) {
          this.plateFromHud();
        } else if (this.heldItem) {
          this.discardHeldItem();
        } else {
          this.plateFromHud();
        }
        break;
      case 4: // L1 (PS5) / LB (Xbox)
        this.cycleStation(-1);
        break;
      case 5: // R1 (PS5) / RB (Xbox)
        this.cycleStation(1);
        break;
      case 8: // Create / Share / View
        this.onOpenSupplyMarket?.();
        break;
      case 10: // L3 / LS
        this.toggleSprint();
        break;
      case 11: // R3 / RS
        this.quickTurn180();
        break;
      case 12: // D-Pad Up
        if (!this.controllerSettings.dpadAsMoveFallback && this.controllerSettings.layoutPreset !== 'one-hand') {
          this.acceptNextPendingOrderFromController();
        }
        break;
      case 13: // D-Pad Down
        if (!this.controllerSettings.dpadAsMoveFallback && this.controllerSettings.layoutPreset !== 'one-hand') {
          this.dispatchOrCrouchFromController();
        }
        break;
      case 14: // D-Pad Left
        if (!this.controllerSettings.dpadAsMoveFallback && this.controllerSettings.layoutPreset !== 'one-hand') {
          this.plateFromHud();
        }
        break;
      case 15: // D-Pad Right
        if (!this.controllerSettings.dpadAsMoveFallback && this.controllerSettings.layoutPreset !== 'one-hand') {
          this.onOpenSupplyMarket?.();
        }
        break;
    }
  }

  private updateCameraAndMovement(delta: number, elapsed: number) {
    if (this.phase === 'title') {
      // Showcase framing showing Arbish Bites inside the expanded Naseem Square Makkah plaza
      const swayX = Math.sin(elapsed * 0.35) * 1.45;
      const swayY = 3.4 + Math.cos(elapsed * 0.25) * 0.14;
      this.camera.position.set(swayX, swayY, 18.6);
      this.camera.lookAt(0, 3.85, 8.2);
      return;
    }

    if (this.boardingCarTimer > 0) {
      const pcPos = this.building.playerCar.group.position;
      this.camera.position.set(
        THREE.MathUtils.damp(this.camera.position.x, pcPos.x - 1.45, 6, delta),
        THREE.MathUtils.damp(this.camera.position.y, 1.52, 6, delta),
        THREE.MathUtils.damp(this.camera.position.z, pcPos.z + 3.8, 6, delta)
      );
      this.camera.lookAt(pcPos.x, 0.85, pcPos.z - 2.6);
      this.handMount.visible = false;
      if (this.localBodyRig) this.localBodyRig.group.visible = false;
      return;
    }

    if (this.updateSheruCutsceneCamera(delta, elapsed)) {
      return;
    }

    this.pollGamepads();

    if (this.driveHomePhase === 'sleeping') {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, 192.2, 4, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 1.35, 4, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 25.0, 4, delta);
      this.camera.lookAt(192.6, 0.85, 24.8);
      this.handMount.visible = false;
      if (this.localBodyRig) this.localBodyRig.group.visible = false;
      return;
    }

    if (this.drivingCar) {
      const pc = this.building.playerCar;
      if (this.carHornCooldown > 0) {
        this.carHornCooldown = Math.max(0, this.carHornCooldown - delta);
      } else {
        pc.hazardMat.emissiveIntensity = 0;
      }
      if (this.carBumpCooldown > 0) {
        this.carBumpCooldown = Math.max(0, this.carBumpCooldown - delta);
      }

      const rawThrottle = this.frozenByAdmin
        ? 0
        : (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
          (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
      const rawSteer = this.frozenByAdmin
        ? 0
        : (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
          (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);
      const throttle = THREE.MathUtils.clamp(
        rawThrottle + this.mobileMoveZ + this.controllerMoveZ,
        -1,
        1
      );
      const steerInput = THREE.MathUtils.clamp(
        rawSteer + this.mobileMoveX + this.controllerMoveX,
        -1,
        1
      );
      const handbrake = Boolean(this.keys['Space']);

      const maxForwardSpeed = 26.0;
      const maxReverseSpeed = -9.5;
      if (handbrake) {
        this.carSpeed = THREE.MathUtils.damp(this.carSpeed, 0, 8.5, delta);
      } else if (throttle > 0.05) {
        const accel = this.carSpeed < 0 ? 28.0 : 14.5;
        this.carSpeed = Math.min(maxForwardSpeed, this.carSpeed + throttle * accel * delta);
      } else if (throttle < -0.05) {
        const decel = this.carSpeed > 0 ? 28.0 : 10.5;
        this.carSpeed = Math.max(maxReverseSpeed, this.carSpeed + throttle * decel * delta);
      } else {
        this.carSpeed = THREE.MathUtils.damp(this.carSpeed, 0, 2.2, delta);
      }

      this.carSteerAngle = THREE.MathUtils.damp(this.carSteerAngle, steerInput * 0.44, 10, delta);
      const absSpeed = Math.abs(this.carSpeed);
      if (absSpeed > 0.22) {
        const turnSign = this.carSpeed >= 0 ? 1 : -1;
        const speedTurnScale = Math.min(1, absSpeed / 4.2) * (1 - Math.min(0.42, absSpeed / 58));
        this.carHeading -= steerInput * 1.95 * speedTurnScale * turnSign * delta;
      }

      const sinH = Math.sin(this.carHeading);
      const cosH = Math.cos(this.carHeading);
      const vx = sinH * this.carSpeed * delta;
      const vz = cosH * this.carSpeed * delta;
      const curX = pc.group.position.x;
      const curZ = pc.group.position.z;
      let hitWall = false;
      if (!this.carCollidesAt(curX + vx, curZ)) {
        pc.group.position.x = curX + vx;
      } else {
        hitWall = true;
      }
      if (!this.carCollidesAt(pc.group.position.x, curZ + vz)) {
        pc.group.position.z = curZ + vz;
      } else {
        hitWall = true;
      }
      if (hitWall) {
        const speedKmh = Math.abs(this.carSpeed) * 3.6;
        if (speedKmh > 6 && this.carBumpCooldown <= 0) {
          this.carBodyPitch = 0.06;
          this.carBumpCooldown = 0.4;
          soundEngine.playErrorBuzz();
        }
        this.carSpeed *= -0.2;
      }

      // Real-time collision against ground moving traffic cars & active drop-off vehicle
      const minCarSep = 3.25;
      const checkCarBump = (ox: number, oz: number, triggerHorn: boolean) => {
        const dx = pc.group.position.x - ox;
        const dz = pc.group.position.z - oz;
        const dist = Math.hypot(dx, dz);
        if (dist < minCarSep && dist > 0.001) {
          const push = minCarSep - dist;
          const nx = dx / dist;
          const nz = dz / dist;
          const candX = pc.group.position.x + nx * push;
          const candZ = pc.group.position.z + nz * push;
          if (!this.carCollidesAt(candX, candZ)) {
            pc.group.position.x = candX;
            pc.group.position.z = candZ;
          }
          if (this.carBumpCooldown <= 0) {
            this.carSpeed *= -0.25;
            this.carBodyPitch = 0.08;
            this.carBumpCooldown = 0.45;
            this.carHornCooldown = 0.45;
            pc.hazardMat.emissiveIntensity = 2.6;
            if (triggerHorn) {
              soundEngine.playCarHorn();
            } else {
              soundEngine.playErrorBuzz();
            }
          }
        }
      };
      for (let i = 0; i < this.building.trafficCars.length; i++) {
        const tc = this.building.trafficCars[i];
        // Skip overhead elevated viaduct cars
        if (tc.group.position.y > 2.5) continue;
        checkCarBump(tc.group.position.x, tc.group.position.z, true);
      }
      if (this.dropOffPhase !== 'idle') {
        checkCarBump(
          this.building.dropOffCar.group.position.x,
          this.building.dropOffCar.group.position.z,
          true
        );
      }

      pc.group.rotation.y = this.carHeading;
      const targetRoll = THREE.MathUtils.clamp(-steerInput * (this.carSpeed / maxForwardSpeed) * 0.045, -0.05, 0.05);
      const targetPitch = handbrake || throttle < -0.05 ? 0.025 : throttle > 0.05 ? -0.02 : 0;
      this.carBodyRoll = THREE.MathUtils.damp(this.carBodyRoll, targetRoll, 9, delta);
      this.carBodyPitch = THREE.MathUtils.damp(this.carBodyPitch, targetPitch, 9, delta);
      pc.group.rotation.z = this.carBodyRoll;
      pc.group.rotation.x = this.carBodyPitch;

      const wheelSpin = (this.carSpeed * delta) / 0.34;
      for (let i = 0; i < pc.wheels.length; i++) {
        pc.wheels[i].rotation.x += wheelSpin;
      }
      pc.brakeMat.emissiveIntensity = handbrake || throttle < -0.05 ? 3.2 : 1.1;

      const padYawDelta = -this.controllerLookX * 2.2 * this.controllerSettings.lookSensitivity;
      if (padYawDelta !== 0) {
        this.carCamOrbitYaw += padYawDelta * delta;
      } else if (Math.abs(throttle) > 0.1 && !this.isDragging) {
        this.carCamOrbitYaw = THREE.MathUtils.damp(this.carCamOrbitYaw, 0, 1.8, delta);
      }

      const camYaw = this.carHeading + Math.PI + this.carCamOrbitYaw;
      const followDist = 6.9 + Math.min(1.8, absSpeed * 0.07);
      const followHeight = 2.65;
      const desiredCamX = pc.group.position.x + Math.sin(camYaw) * followDist;
      const desiredCamZ = pc.group.position.z + Math.cos(camYaw) * followDist;
      const desiredCamY = Math.max(1.2, pc.group.position.y + followHeight - Math.sin(this.pitch) * 1.4);

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredCamX, 11, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desiredCamY, 10, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desiredCamZ, 11, delta);
      this.camera.lookAt(
        pc.group.position.x + sinH * 1.8,
        pc.group.position.y + 1.15,
        pc.group.position.z + cosH * 1.8
      );

      const speedFov = Math.min(86, this.targetFov + (absSpeed / maxForwardSpeed) * 11);
      if (Math.abs(this.camera.fov - speedFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, speedFov, 8, delta);
        this.camera.updateProjectionMatrix();
      }

      this.playerPos.set(pc.group.position.x, 1.66, pc.group.position.z);
      this.handMount.visible = false;
      if (this.localBodyRig) this.localBodyRig.group.visible = false;
      return;
    }

    if (this.ridingBike) {
      const bike = this.building.deliveryBikes[0];
      if (this.bikeHornCooldown > 0) {
        this.bikeHornCooldown = Math.max(0, this.bikeHornCooldown - delta);
      }
      if (this.bikeBumpCooldown > 0) {
        this.bikeBumpCooldown = Math.max(0, this.bikeBumpCooldown - delta);
      }

      const rawThrottle = this.frozenByAdmin
        ? 0
        : (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
          (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
      const rawSteer = this.frozenByAdmin
        ? 0
        : (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
          (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);
      const throttle = THREE.MathUtils.clamp(
        rawThrottle + this.mobileMoveZ + this.controllerMoveZ,
        -1,
        1
      );
      const steerInput = THREE.MathUtils.clamp(
        rawSteer + this.mobileMoveX + this.controllerMoveX,
        -1,
        1
      );
      const brake = Boolean(this.keys['Space']);

      const isSport = this.deliveryBikeConfig.bodyStyle === 'sport-bike';
      const maxForwardSpeed = isSport ? 29.0 : 24.0;
      const maxReverseSpeed = -6.0;
      if (brake) {
        this.bikeSpeed = THREE.MathUtils.damp(this.bikeSpeed, 0, 10.5, delta);
      } else if (throttle > 0.05) {
        const accel = this.bikeSpeed < 0 ? 30.0 : isSport ? 19.5 : 16.0;
        this.bikeSpeed = Math.min(maxForwardSpeed, this.bikeSpeed + throttle * accel * delta);
      } else if (throttle < -0.05) {
        const decel = this.bikeSpeed > 0 ? 30.0 : 9.0;
        this.bikeSpeed = Math.max(maxReverseSpeed, this.bikeSpeed + throttle * decel * delta);
      } else {
        this.bikeSpeed = THREE.MathUtils.damp(this.bikeSpeed, 0, 2.8, delta);
      }

      const absSpeed = Math.abs(this.bikeSpeed);
      if (absSpeed > 0.18) {
        const turnSign = this.bikeSpeed >= 0 ? 1 : -1;
        const speedTurnScale = Math.min(1, absSpeed / 3.2) * (1 - Math.min(0.35, absSpeed / 64));
        this.bikeHeading -= steerInput * 2.45 * speedTurnScale * turnSign * delta;
      }

      const sinH = Math.sin(this.bikeHeading);
      const cosH = Math.cos(this.bikeHeading);
      const vx = sinH * this.bikeSpeed * delta;
      const vz = cosH * this.bikeSpeed * delta;
      const curX = bike.group.position.x;
      const curZ = bike.group.position.z;
      let hitWall = false;
      if (!this.carCollidesAt(curX + vx, curZ)) {
        bike.group.position.x = curX + vx;
      } else {
        hitWall = true;
      }
      if (!this.carCollidesAt(bike.group.position.x, curZ + vz)) {
        bike.group.position.z = curZ + vz;
      } else {
        hitWall = true;
      }
      if (hitWall) {
        if (absSpeed * 3.6 > 6 && this.bikeBumpCooldown <= 0) {
          this.bikeBodyPitch = 0.08;
          this.bikeBumpCooldown = 0.4;
          soundEngine.playErrorBuzz();
        }
        this.bikeSpeed *= -0.22;
      }

      const minBikeSep = 2.5;
      const checkBikeBump = (ox: number, oz: number, triggerHorn: boolean) => {
        const dx = bike.group.position.x - ox;
        const dz = bike.group.position.z - oz;
        const dist = Math.hypot(dx, dz);
        if (dist < minBikeSep && dist > 0.001) {
          const push = minBikeSep - dist;
          const nx = dx / dist;
          const nz = dz / dist;
          const candX = bike.group.position.x + nx * push;
          const candZ = bike.group.position.z + nz * push;
          if (!this.carCollidesAt(candX, candZ)) {
            bike.group.position.x = candX;
            bike.group.position.z = candZ;
          }
          if (this.bikeBumpCooldown <= 0) {
            this.bikeSpeed *= -0.25;
            this.bikeBodyPitch = 0.09;
            this.bikeBumpCooldown = 0.45;
            if (triggerHorn) {
              soundEngine.playCarHorn();
            } else {
              soundEngine.playErrorBuzz();
            }
          }
        }
      };
      for (let i = 0; i < this.building.trafficCars.length; i++) {
        const tc = this.building.trafficCars[i];
        if (tc.group.position.y > 2.5) continue;
        checkBikeBump(tc.group.position.x, tc.group.position.z, true);
      }
      if (this.dropOffPhase !== 'idle') {
        checkBikeBump(
          this.building.dropOffCar.group.position.x,
          this.building.dropOffCar.group.position.z,
          true
        );
      }

      bike.group.rotation.y = this.bikeHeading;
      const leanSign = this.bikeSpeed >= -0.05 ? 1 : -1;
      const targetRoll = THREE.MathUtils.clamp(
        -steerInput * leanSign * Math.min(1, absSpeed / 10) * 0.24,
        -0.26,
        0.26
      );
      const targetPitch = brake || throttle < -0.05 ? 0.04 : throttle > 0.05 ? -0.035 : 0;
      this.bikeBodyRoll = THREE.MathUtils.damp(this.bikeBodyRoll, targetRoll, 10, delta);
      this.bikeBodyPitch = THREE.MathUtils.damp(this.bikeBodyPitch, targetPitch, 10, delta);
      bike.group.rotation.z = this.bikeBodyRoll;
      bike.group.rotation.x = this.bikeBodyPitch;

      const wheelSpin = (this.bikeSpeed * delta) / 0.28;
      for (let i = 0; i < bike.wheels.length; i++) {
        bike.wheels[i].rotation.x += wheelSpin;
      }
      bike.taillightMat.emissiveIntensity =
        brake || throttle < -0.05 ? 3.6 : this.bikeHeadlightsOn ? 2.1 : 0.9;

      const padYawDelta = -this.controllerLookX * 2.2 * this.controllerSettings.lookSensitivity;
      if (padYawDelta !== 0) {
        this.bikeCamOrbitYaw += padYawDelta * delta;
      } else if (Math.abs(throttle) > 0.1 && !this.isDragging) {
        this.bikeCamOrbitYaw = THREE.MathUtils.damp(this.bikeCamOrbitYaw, 0, 2.1, delta);
      }

      // Close rear chase cam keeps the Urban Spice Menu QR code on the back of the delivery box clearly visible
      const camYaw = this.bikeHeading + Math.PI + this.bikeCamOrbitYaw;
      const followDist = 3.65 + Math.min(1.15, absSpeed * 0.04);
      const followHeight = 1.85;
      const desiredCamX = bike.group.position.x + Math.sin(camYaw) * followDist;
      const desiredCamZ = bike.group.position.z + Math.cos(camYaw) * followDist;
      const desiredCamY = Math.max(1.05, bike.group.position.y + followHeight - Math.sin(this.pitch) * 1.1);

      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredCamX, 12, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desiredCamY, 11, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desiredCamZ, 12, delta);
      this.camera.lookAt(
        bike.group.position.x + sinH * 0.75,
        bike.group.position.y + 1.05,
        bike.group.position.z + cosH * 0.75
      );

      const speedFov = Math.min(86, this.targetFov + (absSpeed / maxForwardSpeed) * 10);
      if (Math.abs(this.camera.fov - speedFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, speedFov, 8, delta);
        this.camera.updateProjectionMatrix();
      }

      this.playerPos.set(bike.group.position.x, 1.56, bike.group.position.z);
      this.handMount.visible = false;
      if (this.localBodyRig) this.localBodyRig.group.visible = false;
      return;
    }

    // Check keyboard WASD + Cruise Walk + Mobile D-Pad + PS5 Controller / Accessories Movement
    if (this.keys['KeyS'] && this.cruiseWalk) {
      this.cruiseWalk = false;
      this.emitHud(false);
    }
    const rawKeyFwd = this.frozenByAdmin ? 0 : (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const keyForward = rawKeyFwd === 0 && this.cruiseWalk && !this.frozenByAdmin ? 1 : rawKeyFwd;
    const keyStrafe = this.frozenByAdmin ? 0 : (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const forward = this.frozenByAdmin
      ? 0
      : THREE.MathUtils.clamp(keyForward + this.mobileMoveZ + this.controllerMoveZ, -1, 1);
    const strafe = this.frozenByAdmin
      ? 0
      : THREE.MathUtils.clamp(keyStrafe + this.mobileMoveX + this.controllerMoveX, -1, 1);
    const isAerial = this.freeCam || this.flyMode;

    // Hold W for 3 seconds continuously to auto-start sprint (when enabled in settings); release W to reset
    if (
      this.gameSettings.autoSprintHoldW &&
      this.phase === 'playing' &&
      this.keys['KeyW'] &&
      !this.frozenByAdmin &&
      !isAerial &&
      !this.isCurrentlyCrouched()
    ) {
      this.holdWTimer += delta;
      if (this.holdWTimer >= 3.0 && !this.sprintToggle) {
        this.sprintToggle = true;
        this.holdWAutoSprinted = true;
        soundEngine.playUiClick();
        this.showToast('Auto-Sprint ON (held W for 3s)');
        this.emitHud(true);
      }
    } else {
      this.holdWTimer = 0;
      if (this.holdWAutoSprinted) {
        this.holdWAutoSprinted = false;
        if (this.sprintToggle) {
          this.sprintToggle = false;
          this.emitHud(false);
        }
      }
    }

    const vertical =
      !this.frozenByAdmin && isAerial
        ? (this.keys['Space'] || this.keys['KeyR'] || this.controllerAscendHeld ? 1 : 0) -
          (this.keys['ShiftLeft'] ||
          this.keys['ShiftRight'] ||
          this.keys['KeyF'] ||
          this.controllerDescendHeld
            ? 1
            : 0)
        : 0;

    const isCrouched = this.isCurrentlyCrouched();
    const isSprinting = this.isCurrentlySprinting();
    const isZoomed = this.isFocusZoomed();
    const moving = forward !== 0 || strafe !== 0;

    // Smooth camera FOV zoom (+ subtle sprint sense of speed without mutating targetFov)
    const desiredFov = isZoomed
      ? 42
      : (isSprinting || this.superSpeed) && moving && !isAerial
        ? Math.min(88, this.targetFov + (this.superSpeed ? 6 : 3.5))
        : this.targetFov;
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 10, delta);
      this.camera.updateProjectionMatrix();
    }

    // Keyboard Arrow Keys + Controller Right-Stick Camera Look
    const turnYaw = (this.keys['ArrowLeft'] ? 1 : 0) - (this.keys['ArrowRight'] ? 1 : 0);
    const turnPitch = (this.keys['ArrowUp'] ? 1 : 0) - (this.keys['ArrowDown'] ? 1 : 0);
    const padSens = this.controllerSettings.lookSensitivity;
    const aimFriction = this.hoveredTarget ? 0.56 : 1.0;
    const padYawDelta = -this.controllerLookX * 2.65 * padSens * aimFriction;
    const padPitchDelta =
      (this.controllerSettings.invertY ? this.controllerLookY : -this.controllerLookY) *
      1.95 *
      padSens *
      aimFriction;
    if (turnYaw !== 0 || turnPitch !== 0 || padYawDelta !== 0 || padPitchDelta !== 0) {
      this.autoMoveActive = false;
      this.yaw += (turnYaw * 2.1 + padYawDelta) * delta;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch + (turnPitch * 1.6 + padPitchDelta) * delta,
        -Math.PI * 0.44,
        Math.PI * 0.44
      );
    }

    // Weighted GTA 6 momentum velocity smoothing
    const buffSpeedMult = this.activeNeighborBuff?.buffKind === 'speed' ? 1.3 : 1.0;
    const speedMult =
      (this.superSpeed ? 3.5 : this.speedBoost ? 2.0 : 1.0) *
      this.adminSpeedMult *
      buffSpeedMult *
      this.getPlayerMoveSpeedMult();
    const speed =
      (isAerial ? (this.freeCam ? 5.6 : 4.8) : 3.8) *
      speedMult *
      (isSprinting ? 1.65 : isCrouched ? 0.68 : 1.0);

    if (forward !== 0 || strafe !== 0 || vertical !== 0) {
      this.autoMoveActive = false;
      this.activeStation = null;

      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);
      _vec3.set(-sinY * forward + cosY * strafe, 0, -cosY * forward - sinY * strafe);
      if (_vec3.lengthSq() > 1) _vec3.normalize();
      this.moveVelX = THREE.MathUtils.damp(this.moveVelX, _vec3.x * speed, 12, delta);
      this.moveVelZ = THREE.MathUtils.damp(this.moveVelZ, _vec3.z * speed, 12, delta);
    } else {
      this.moveVelX = THREE.MathUtils.damp(this.moveVelX, 0, 14, delta);
      this.moveVelZ = THREE.MathUtils.damp(this.moveVelZ, 0, 14, delta);
    }

    const hasMomentum = Math.abs(this.moveVelX) > 0.02 || Math.abs(this.moveVelZ) > 0.02 || vertical !== 0;
    if (hasMomentum && !this.autoMoveActive) {
      if (this.freeCam || this.noclip || (this.flyMode && this.playerPos.y > 4.4)) {
        this.playerPos.x = THREE.MathUtils.clamp(
          this.playerPos.x + this.moveVelX * delta,
          -270,
          380
        );
        this.playerPos.z = THREE.MathUtils.clamp(
          this.playerPos.z + this.moveVelZ * delta,
          -38,
          140
        );
        if (isAerial) {
          this.playerPos.y = THREE.MathUtils.clamp(
            this.playerPos.y + vertical * speed * delta,
            0.6,
            60
          );
        }
      } else if (this.flyMode) {
        const nextX = THREE.MathUtils.clamp(this.playerPos.x + this.moveVelX * delta, -250, 360);
        const nextZ = THREE.MathUtils.clamp(this.playerPos.z + this.moveVelZ * delta, -36, 93.0);
        if (this.playerPos.y > 3.6 || !this.collidesAt(nextX, this.playerPos.z)) {
          this.playerPos.x = nextX;
        }
        if (this.playerPos.y > 3.6 || !this.collidesAt(this.playerPos.x, nextZ)) {
          this.playerPos.z = nextZ;
        }
        this.playerPos.y = THREE.MathUtils.clamp(
          this.playerPos.y + vertical * speed * delta,
          1.2,
          60
        );
      } else {
        const inArbishInterior =
          this.playerFloor === 2 ||
          (this.playerPos.z <= 8.6 &&
            this.playerPos.z >= -8.6 &&
            Math.abs(this.playerPos.x) <= 4.45);
        const minX = inArbishInterior ? -4.42 : -260;
        const maxX = inArbishInterior ? 4.42 : 360;
        const minZ = this.playerFloor === 2 ? -8.45 : -36.0;
        const maxZ = this.playerFloor === 2 ? 4.95 : 93.0;
        const nextX = THREE.MathUtils.clamp(
          this.playerPos.x + this.moveVelX * delta,
          minX,
          maxX
        );
        const nextZ = THREE.MathUtils.clamp(
          this.playerPos.z + this.moveVelZ * delta,
          minZ,
          maxZ
        );

        if (!this.collidesAt(nextX, this.playerPos.z)) this.playerPos.x = nextX;
        if (!this.collidesAt(this.playerPos.x, nextZ)) this.playerPos.z = nextZ;

        // Seamless floor switching at top & bottom of the right staircase (X = 3.18..4.58, Z = 0.55..4.85)
        if (this.playerPos.x > 3.18) {
          if (this.playerFloor === 1 && this.playerPos.z < 0.75 && this.playerPos.y > 3.2) {
            this.playerFloor = 2;
          } else if (this.playerFloor === 2 && this.playerPos.z > 4.35) {
            this.playerFloor = 1;
          }
        }
      }
    } else if (this.autoMoveActive) {
      this.playerPos.x = THREE.MathUtils.damp(this.playerPos.x, this.targetPlayerPos.x, 7, delta);
      this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, this.targetPlayerPos.y, 7, delta);
      this.playerPos.z = THREE.MathUtils.damp(this.playerPos.z, this.targetPlayerPos.z, 7, delta);

      let diff = ((this.targetYaw - this.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * (1 - Math.exp(-8 * delta));
      this.pitch = THREE.MathUtils.damp(this.pitch, this.targetPitch, 8, delta);

      if (
        this.playerPos.distanceToSquared(this.targetPlayerPos) < 0.002 &&
        Math.abs(diff) < 0.01
      ) {
        this.autoMoveActive = false;
      }
    }

    if (!isAerial && !this.autoMoveActive) {
      let floorSurfaceY = this.playerFloor === 2 ? 4.25 : 0;
      const onStairX = this.playerPos.x > 3.18;
      const inStairZ = this.playerPos.z >= 0.15 && this.playerPos.z <= 4.95;
      const validStairEntry =
        this.playerFloor === 2 || this.playerPos.y > 2.05 || this.playerPos.z > 3.25;

      const onStairSlope = onStairX && inStairZ && validStairEntry;
      if (onStairSlope) {
        const stairProgress = THREE.MathUtils.clamp((4.85 - this.playerPos.z) / 4.3, 0, 1);
        floorSurfaceY = stairProgress * 4.25;
      }

      const eyeOffset = this.activeStation === 'storefront' ? 3.3 : isCrouched ? 1.12 : 1.66;
      const desiredY = floorSurfaceY + eyeOffset;
      if (this.playerVelocityY !== 0 || this.playerPos.y > desiredY + 0.14) {
        this.prevAirborne = true;
        this.playerVelocityY -= (this.lowGravity ? 8.5 : 24) * delta;
        this.playerPos.y += this.playerVelocityY * delta;
        if (this.playerPos.y <= desiredY) {
          this.playerPos.y = desiredY;
          this.playerVelocityY = 0;
          if (this.prevAirborne) {
            this.prevAirborne = false;
            this.landingDip = 0.095;
          }
        }
      } else {
        this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, desiredY, onStairSlope ? 16 : 10, delta);
      }
    }

    // Landing dip + cinematic head-bob & subtle strafe roll
    this.landingDip = THREE.MathUtils.damp(this.landingDip, 0, 11, delta);
    const useBob = this.gameSettings.cameraHeadBob && !isAerial && !this.autoMoveActive;
    const camBobY = useBob
      ? moving
        ? Math.sin(elapsed * (isSprinting ? 13 : 9)) * (isSprinting ? 0.036 : 0.022) - this.landingDip
        : Math.sin(elapsed * 1.9) * 0.005 - this.landingDip
      : 0;
    const desiredRoll = useBob ? -strafe * 0.012 : 0;
    this.cameraRoll = THREE.MathUtils.damp(this.cameraRoll, desiredRoll, 10, delta);

    const thirdPersonActive = this.thirdPersonCam && !this.freeCam;
    if (thirdPersonActive) {
      // GTA 6 Over-the-Right-Shoulder Camera positioning + indoor collision clamping
      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);
      const shoulderRight = 0.52;
      const followBack = 2.35;
      const camX = THREE.MathUtils.clamp(
        this.playerPos.x + cosY * shoulderRight + sinY * followBack,
        -136.0,
        236.0
      );
      const camZ = THREE.MathUtils.clamp(
        this.playerPos.z - sinY * shoulderRight + cosY * followBack,
        -24.0,
        80.5
      );
      const camY = Math.max(0.45, this.playerPos.y + 0.22 - Math.sin(this.pitch) * 0.85 + camBobY * 0.5);
      this.camera.position.set(camX, camY, camZ);
    } else {
      this.camera.position.set(this.playerPos.x, this.playerPos.y + camBobY, this.playerPos.z);
    }

    _euler.set(this.pitch, this.yaw, this.cameraRoll, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);

    // Hide 1st-person sleeve/handMount when 3rd-person body rig is visible
    this.handMount.visible = !thirdPersonActive;

    // Emote timer & local body rig animation (shared cleanly for Free Cam & 3rd-Person GTA Camera)
    if (this.emoteTimer > 0) {
      this.emoteTimer = Math.max(0, this.emoteTimer - delta);
      if (this.emoteTimer <= 0) {
        this.activeEmote = null;
        this.emitHud(false);
      }
    }

    if (this.localBodyRig) {
      const showRig = this.freeCam || thirdPersonActive;
      if (this.localBodyRig.group.visible !== showRig) {
        this.localBodyRig.group.visible = showRig;
      }
      if (showRig) {
        if (thirdPersonActive) {
          this.localBodyRig.group.position.set(
            this.playerPos.x,
            Math.max(0, this.playerPos.y - (isCrouched ? 1.12 : 1.66)),
            this.playerPos.z
          );
          this.localBodyRig.group.rotation.y = this.yaw + Math.PI;
        }
        this.localBodyRig.flyRing.visible = this.flyMode;
        this.localBodyRig.frozenCube.visible = this.frozenByAdmin;
        this.syncLocalBodyHeldMesh();

        if (thirdPersonActive && moving && !isAerial) {
          const swing = Math.sin(elapsed * (isSprinting ? 13 : 9)) * (isSprinting ? 0.56 : 0.42);
          this.localBodyRig.leftLegPivot.rotation.x = swing;
          this.localBodyRig.rightLegPivot.rotation.x = -swing;
          this.localBodyRig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.72);
          this.localBodyRig.rightKneePivot.rotation.x = Math.max(0, swing * 0.72);
          this.localBodyRig.leftArmPivot.rotation.x = -swing * 0.65;
          if (!this.activeEmote) {
            this.localBodyRig.rightArmPivot.rotation.x = this.heldItem ? -0.85 : swing * 0.65;
          }
        } else {
          this.localBodyRig.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.localBodyRig.leftLegPivot.rotation.x, 0, 10, delta);
          this.localBodyRig.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.localBodyRig.rightLegPivot.rotation.x, 0, 10, delta);
          this.localBodyRig.leftKneePivot.rotation.x = THREE.MathUtils.damp(this.localBodyRig.leftKneePivot.rotation.x, 0, 10, delta);
          this.localBodyRig.rightKneePivot.rotation.x = THREE.MathUtils.damp(this.localBodyRig.rightKneePivot.rotation.x, 0, 10, delta);
          this.localBodyRig.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.localBodyRig.leftArmPivot.rotation.x, 0, 10, delta);
          if (!this.activeEmote) {
            this.localBodyRig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
              this.localBodyRig.rightArmPivot.rotation.x,
              this.heldItem ? -0.85 : 0,
              10,
              delta
            );
          }
        }

        if (this.activeEmote === 'wave') {
          this.localBodyRig.rightArmPivot.rotation.x = -2.35;
          this.localBodyRig.rightArmPivot.rotation.z = 0.35 + Math.sin(elapsed * 12) * 0.28;
        } else if (this.activeEmote === 'thumbs-up') {
          this.localBodyRig.rightArmPivot.rotation.x = -1.35;
          this.localBodyRig.rightArmPivot.rotation.z = 0.08;
        } else if (this.activeEmote === 'cheer') {
          this.localBodyRig.leftArmPivot.rotation.x = -2.45 + Math.sin(elapsed * 11) * 0.18;
          this.localBodyRig.rightArmPivot.rotation.x = -2.45 + Math.cos(elapsed * 11) * 0.18;
          this.localBodyRig.rightArmPivot.rotation.z = 0.2;
        } else {
          this.localBodyRig.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.localBodyRig.rightArmPivot.rotation.z, 0, 10, delta);
        }
      }
    }

    // Subtle hand item idle/walk bob + broom sweep swing + footsteps
    const bobAmt = moving ? (isSprinting ? 0.022 : 0.015) : 0.004;
    const bobSpeed = moving ? (isSprinting ? 13 : 9) : 2.2;
    this.handMount.position.y = -0.28 + Math.sin(elapsed * bobSpeed) * bobAmt;
    if (this.broomSweepTimer > 0 && this.heldItem === 'broom') {
      this.broomSweepTimer = Math.max(0, this.broomSweepTimer - delta);
      const tSweep = (0.52 - this.broomSweepTimer) / 0.52;
      const swing = Math.sin(tSweep * Math.PI * 3);
      this.handMount.position.x = 0.32 + swing * 0.11;
      this.handMount.rotation.z = swing * 0.24;
      this.handMount.rotation.x = -0.14;
    } else {
      this.handMount.position.x = THREE.MathUtils.damp(this.handMount.position.x, 0.32, 14, delta);
      this.handMount.rotation.z = THREE.MathUtils.damp(this.handMount.rotation.z, 0, 14, delta);
      this.handMount.rotation.x = THREE.MathUtils.damp(this.handMount.rotation.x, 0, 14, delta);
    }

    if (moving && !isAerial && this.phase === 'playing') {
      this.stepAccumulator +=
        delta * (this.superSpeed ? 2.4 : this.speedBoost ? 1.85 : 1.0) * (isSprinting ? 1.45 : 1.0);
      if (this.stepAccumulator >= 0.42) {
        this.stepAccumulator = 0;
        soundEngine.playStep(this.speedBoost || this.superSpeed || isSprinting);
      }
    } else {
      this.stepAccumulator = 0.28;
    }
  }

  private collidesAt(x: number, z: number): boolean {
    const r = 0.28;
    if (this.playerFloor === 2) {
      // Allow stepping onto top of right stairs (X > 3.18, Z: 0.15..4.95) to descend
      const onStairs = x > 3.18 && z >= 0.15 && z <= 4.95;
      if (!onStairs && (z + r > 3.1 || Math.abs(x) > 4.32 || z < -8.45)) {
        return true;
      }
      if (onStairs && (x > 4.45 || x < 3.2)) {
        return true;
      }
      for (const b of FLOOR2_COLLISION_BOXES) {
        if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
          return true;
        }
      }
      return false;
    }

    // Floor 1 collisions
    // Solid party walls immediately flanking Arbish Bites (X = 4.34..5.75)
    if (z <= 8.6 && z >= -8.6 && Math.abs(x) > 4.34 && Math.abs(x) < 5.75) {
      return true;
    }
    // Walk-in Plaza Neighbor Bays (|X| in 5.75..59.2, Z in -8.6..8.6) & Standalone Competitor Strip Buildings (Z in 19.7..33.3)
    const inPlazaBayBand = z <= 8.6 && z >= -8.6 && Math.abs(x) >= 5.75 && Math.abs(x) < 59.2;
    const inEastCompBand = x >= 83.8 && x <= 156.2 && z >= 19.7 && z <= 33.3;
    const inWestCompBand = x >= -113.2 && x <= -85.8 && z >= 19.7 && z <= 33.3;
    if (inPlazaBayBand || inEastCompBand || inWestCompBand) {
      const rest = findNeighborRestaurantAt(x, z);
      if (!rest) return true;
      // Side interior walls
      if (Math.abs(x - rest.bx) + r > rest.innerHalfX) return true;
      // Interior back wall
      if (z - r < rest.backZ + 0.28) return true;
      // Front storefront glass except centered entrance doorway
      if (
        z + r > rest.frontZ - 0.16 &&
        z - r < rest.frontZ + 0.24 &&
        Math.abs(x - rest.bx) > rest.doorHalfWidth - 0.18
      ) {
        return true;
      }
      // Ordering counter & back bar area
      if (Math.abs(x - rest.bx) < 2.8 && z - r < rest.counterZ + 0.62) {
        return true;
      }
      // 4 interior dining table sets
      const txOff = rest.category === 'competitor' ? 3.2 : 2.9;
      const tzA = rest.category === 'competitor' ? rest.frontZ - 3.0 : 4.6;
      const tzB = rest.category === 'competitor' ? rest.frontZ - 6.1 : 1.7;
      for (const tx of [rest.bx - txOff, rest.bx + txOff]) {
        for (const tz of [tzA, tzB]) {
          if (Math.abs(x - tx) < 0.56 + r && Math.abs(z - tz) < 0.72 + r) {
            return true;
          }
        }
      }
      return false;
    }
    // Outside behind Arbish Bites back wall (Z < -8.6): keep rear staff lot + service lane to E/W connectors navigable
    if (z < -8.6 && z > -19.2 && Math.abs(x) < 59.0 && (x < -9.2 || x > 9.2)) {
      return true;
    }
    // Apartment Exterior & Interior Walk-In House + Bedroom (X = 177.2..194.8, Z = 21.2..36.0)
    if (x + r > 177.0 && x - r < 195.0 && z + r > 21.0 && z - r < 36.2) {
      // Perimeter walls
      if (x - r < 177.38 || x + r > 194.62 || z - r < 21.38) return true;
      // South facade wall with wide front entrance doorway (X = 181.65..183.4)
      if (z + r > 35.82 && z - r < 36.18 && (x < 181.65 || x > 183.4)) return true;
      // Interior Living/Bedroom partition wall (X = 187.8) with open doorway (Z = 27.0..29.6)
      if (x + r > 187.65 && x - r < 187.95 && (z < 27.0 || z > 29.6)) return true;
      // Furniture colliders inside Apartment
      // Living Sofa (177.9..179.1, 24.2..27.4) & Coffee Table (180.1..181.1, 25.0..26.6)
      if (x + r > 177.9 && x - r < 179.1 && z + r > 24.2 && z - r < 27.4) return true;
      if (x + r > 180.1 && x - r < 181.1 && z + r > 25.0 && z - r < 26.6) return true;
      // TV Console (182.1..184.7, 21.4..22.1)
      if (x + r > 182.1 && x - r < 184.7 && z + r > 21.4 && z - r < 22.1) return true;
      // Kitchenette & Fridge (184.2..187.5, 34.4..35.4)
      if (x + r > 184.2 && x - r < 187.5 && z + r > 34.4 && z - r < 35.4) return true;
      // Bedroom Queen Bed (190.85..193.55, 23.75..25.85) & Wardrobe (193.45..194.45, 31.1..33.3)
      if (x + r > 190.85 && x - r < 193.55 && z + r > 23.75 && z - r < 25.85) return true;
      if (x + r > 193.45 && x - r < 194.45 && z + r > 31.1 && z - r < 33.3) return true;
    }
    // Front storefront glass wall (open only through double entrance doors X = -1.35..+0.75)
    if (z > 7.85 && z < 8.6 && (x < -1.12 || x > 0.52)) {
      return true;
    }
    // Block walking under the stairs from the north kitchen side on Floor 1
    if (this.playerPos.y < 3.0 && x > 3.2 && z > 0.4 && z < 0.95) {
      return true;
    }
    // Exterior city apartments, buildings & front lot parked cars
    const walkCityCols = this.building.cityColliders;
    for (let i = 0; i < walkCityCols.length; i++) {
      const b = walkCityCols[i];
      if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        return true;
      }
    }
    for (let i = 0; i < COLLISION_BOXES.length; i++) {
      const b = COLLISION_BOXES[i];
      // Once player starts climbing the stairs (y > 3.1), don't snag on the under-stair wall
      if (b === UNDER_STAIR_WALL_BOX && this.playerPos.y > 3.1) {
        continue;
      }
      // Once player is halfway up the stairs (y > 2.6), don't snag on the lower stair stringer guard
      if (b === STAIR_STRINGER_GUARD && this.playerPos.y > 2.6) {
        continue;
      }
      if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        return true;
      }
    }
    return false;
  }

  private updateRaycaster(useCenter: boolean) {
    if (useCenter || !this.hasMouseMoved) {
      _mouseNdc.set(0, 0);
    } else {
      const rect = this.renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((this.hoverPointerX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((this.hoverPointerY - rect.top) / rect.height) * 2 + 1;
    }

    this.raycaster.setFromCamera(_mouseNdc, this.camera);
    this.raycaster.far = 7.5;

    // Zero-GC targeted raycasting: reuse pre-allocated array and skip distant customers (> 9m)
    const targets = this.raycastTargets;
    targets.length = 0;
    for (let i = 0; i < this.staticInteractiveMeshes.length; i++) {
      targets.push(this.staticInteractiveMeshes[i]);
    }
    const px = this.camera.position.x;
    const pz = this.camera.position.z;
    for (let i = 0; i < this.customers.length; i++) {
      const cg = this.customers[i].rig.group;
      const dx = cg.position.x - px;
      const dz = cg.position.z - pz;
      if (dx * dx + dz * dz <= 81) {
        targets.push(cg);
      }
    }
    for (let i = 0; i < this.onlineCouriers.length; i++) {
      const ocg = this.onlineCouriers[i].rig.group;
      const dx = ocg.position.x - px;
      const dz = ocg.position.z - pz;
      if (dx * dx + dz * dz <= 81) {
        targets.push(ocg);
      }
    }
    for (let i = 0; i < this.grillSlots.length; i++) {
      const m = this.grillSlots[i].mesh;
      if (m) targets.push(m);
    }
    if (this.bunToaster.mesh) targets.push(this.bunToaster.mesh);
    for (let i = 0; i < this.tableMesses.length; i++) {
      const tm = this.tableMesses[i];
      const dx = tm.pos.x - px;
      const dz = tm.pos.z - pz;
      if (dx * dx + dz * dz <= 81) {
        targets.push(tm.mesh);
      }
    }
    for (let i = 0; i < this.floorMesses.length; i++) {
      const fm = this.floorMesses[i];
      const dx = fm.pos.x - px;
      const dz = fm.pos.z - pz;
      if (dx * dx + dz * dz <= 81) {
        targets.push(fm.mesh);
      }
    }

    const hits = this.raycaster.intersectObjects(targets, true);

    let found: InteractiveTarget | null = null;
    for (const hit of hits) {
      if (hit.object.userData?.interactive) {
        found = hit.object.userData.interactive as InteractiveTarget;
        break;
      }
    }

    // Proximity fallback so players standing over floor footprints or next to dirty trays can press E / Tap effortlessly
    if (!found && !this.drivingCar) {
      let bestDistSq = 2.1; // ~1.45m reach
      for (let i = 0; i < this.tableMesses.length; i++) {
        const tm = this.tableMesses[i];
        const onFloor2 = tm.pos.y > 2.5;
        if ((onFloor2 ? 2 : 1) !== this.playerFloor) continue;
        const dx = tm.pos.x - this.playerPos.x;
        const dz = tm.pos.z - this.playerPos.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq && tm.mesh.userData?.interactive) {
          bestDistSq = d2;
          found = tm.mesh.userData.interactive as InteractiveTarget;
        }
      }
      if (!found) {
        bestDistSq = 1.85; // ~1.36m reach for floor dust/footprints
        for (let i = 0; i < this.floorMesses.length; i++) {
          const fm = this.floorMesses[i];
          if (fm.floor !== this.playerFloor) continue;
          const dx = fm.pos.x - this.playerPos.x;
          const dz = fm.pos.z - this.playerPos.z;
          const d2 = dx * dx + dz * dz;
          if (d2 < bestDistSq && fm.mesh.userData?.interactive) {
            bestDistSq = d2;
            found = fm.mesh.userData.interactive as InteractiveTarget;
          }
        }
      }
    }

    this.hoveredTarget = found;
    this.renderer.domElement.style.cursor = found ? 'pointer' : 'grab';
  }

  private updateKitchenSimulation(delta: number, elapsed: number) {
    const hasGrillChef = this.hiredWorkers.has('grill-chef');
    const hasPrepRunner = this.hiredWorkers.has('prep-runner');
    const hasFryCook = this.hiredWorkers.has('fry-cook');
    const hasVipSaud = this.hiredWorkers.has('vip-saud');
    const vipKitchenMult = hasVipSaud ? 2.0 : 1.0;
    const eventCookMult = this.activeRandomEvent?.id === 'turbo-kitchen' ? 1.85 : 1.0;
    const staffKitchenMult = 1 + (this.getStaffSpeedMult() - 1) * 0.55;
    const cookUpgradeMult = this.getKitchenCookSpeedMult();
    const turboMult = (this.turboKitchen ? 3.0 : 1.0) * eventCookMult;
    const grillDelta =
      delta * (hasGrillChef ? 1.45 * staffKitchenMult : 1) * turboMult * (hasVipSaud ? vipKitchenMult * staffKitchenMult : 1);
    const fryerDelta =
      delta *
      (hasFryCook ? 1.55 * staffKitchenMult : hasPrepRunner ? 1.35 * staffKitchenMult : 1) *
      turboMult *
      (hasVipSaud ? vipKitchenMult * staffKitchenMult : 1);

    const grillProx = this.getStationAudioProximity(-2.85, -4.62);
    const fryerProx = this.getStationAudioProximity(-0.65, -4.62);

    // 1. Flat-Top Grill Slots
    this.grillSlots.forEach((slot, idx) => {
      if (slot.state === 'empty') return;
      const isActivelyCooking = slot.state === 'raw' || slot.state === 'seared';
      slot.timer += grillDelta * (isActivelyCooking ? cookUpgradeMult : 1);
      if ((hasGrillChef || hasVipSaud || this.godMode || this.afkMode || this.tutorialMode || this.turboKitchen) && slot.timer > 11.5) {
        slot.timer = 9.0; // Grill Chef / Saud VIP / God Mode / AFK / Tutorial / Turbo prevents burning!
      }
      const bar = this.kitchen.grillProgressBars[idx];
      bar.visible = true;

      const cookTime = 6.0;
      const burnTime = 14.0;
      const progress = Math.min(slot.timer / cookTime, 1);
      bar.scale.x = Math.max(0.08, progress);

      if (slot.timer >= burnTime && slot.state !== 'burnt') {
        slot.state = 'burnt';
        if (slot.mesh) this.scene.remove(slot.mesh);
        slot.mesh = buildFoodMesh('burnt-patty', this.maxAnisotropy);
        slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
        this.scene.add(slot.mesh);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
      } else if (slot.timer >= cookTime && slot.state === 'seared') {
        slot.state = 'ready';
        this.careerStats.totalBurgersGrilled = (this.careerStats.totalBurgersGrilled ?? 0) + 1;
        this.saveCareerStats();
        if (slot.mesh) this.scene.remove(slot.mesh);
        slot.mesh = buildFoodMesh('cooked-patty', this.maxAnisotropy);
        slot.mesh.position.copy(this.kitchen.grillSlotAnchors[idx]);
        this.scene.add(slot.mesh);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
        soundEngine.playReadyDing(grillProx, this.kitchen.grillSlotAnchors[idx]);
      } else if (slot.timer >= cookTime * 0.45 && slot.state === 'raw') {
        slot.state = 'seared';
        slot.flipTimer = 0.42;
        this.spawnSizzleBurst(
          this.kitchen.grillSlotAnchors[idx].x,
          this.kitchen.grillSlotAnchors[idx].y + 0.05,
          this.kitchen.grillSlotAnchors[idx].z,
          5
        );
        soundEngine.playSizzle(grillProx * 0.55, this.kitchen.grillSlotAnchors[idx]);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0xf59e0b);
      } else if (slot.state === 'raw') {
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0xfbbf24);
      }

      // Crisp upward hop + 180° flip animation when a patty flips
      if (slot.mesh && slot.flipTimer && slot.flipTimer > 0) {
        slot.flipTimer = Math.max(0, slot.flipTimer - delta);
        const prog = 1 - slot.flipTimer / 0.42;
        const baseAnchor = this.kitchen.grillSlotAnchors[idx];
        slot.mesh.position.y = baseAnchor.y + Math.sin(prog * Math.PI) * 0.24;
        slot.mesh.rotation.x = prog * Math.PI;
        if (slot.flipTimer <= 0) {
          slot.mesh.position.y = baseAnchor.y;
          slot.mesh.rotation.x = 0;
        }
      }

      if (slot.state === 'ready' && slot.timer > 10.5 && !slot.warned) {
        slot.warned = true;
        soundEngine.playBurnWarn(grillProx, this.kitchen.grillSlotAnchors[idx]);
      }

      // Spawn steam puffs & golden grease sizzle sparks from sizzling patties
      if (Math.random() < delta * 4.5) {
        const anchor = this.kitchen.grillSlotAnchors[idx];
        this.spawnSteam(anchor.x, anchor.y + 0.06, anchor.z);
      }
      if (Math.random() < delta * 3.8 && slot.state !== 'burnt') {
        const anchor = this.kitchen.grillSlotAnchors[idx];
        this.spawnSizzleBurst(anchor.x, anchor.y + 0.04, anchor.z, 1);
      }
    });

    // 2. Bun Toaster
    if (this.bunToaster.state === 'toasting') {
      this.bunToaster.timer += delta * turboMult * vipKitchenMult * cookUpgradeMult;
      if (this.bunToaster.timer >= 2.2) {
        this.bunToaster.state = 'ready';
        if (this.bunToaster.mesh) this.scene.remove(this.bunToaster.mesh);
        this.bunToaster.mesh = buildFoodMesh('toasted-bun', this.maxAnisotropy);
        this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
        this.scene.add(this.bunToaster.mesh);
        soundEngine.playToastPop(grillProx, this.kitchen.bunToasterAnchor);
      }
    }

    // 3. Deep Fryer Slots
    this.fryerSlots.forEach((slot, idx) => {
      const basket = this.kitchen.fryerBaskets[idx];
      const bar = this.kitchen.fryerProgressBars[idx];
      const cookTime = slot.kind === 'fries' ? 5.2 : 6.0;
      const burnTime = 13.0;

      if (slot.state === 'idle') {
        basket.position.y = THREE.MathUtils.damp(basket.position.y, 1.06, 8, delta);
        bar.visible = false;
        return;
      }

      slot.timer += fryerDelta * (slot.state === 'frying' ? cookUpgradeMult : 1);
      if ((hasPrepRunner || hasFryCook || hasVipSaud || this.godMode || this.afkMode || this.tutorialMode || this.turboKitchen) && slot.timer > 10.5) {
        slot.timer = 8.0; // Prep Runner / Fry Cook / Saud VIP / God Mode / AFK / Tutorial / Turbo prevents burning!
      }
      bar.visible = true;
      bar.scale.x = Math.max(0.08, Math.min(slot.timer / cookTime, 1));

      if (slot.state === 'frying') {
        basket.position.y = THREE.MathUtils.damp(basket.position.y, 0.84, 8, delta);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0xf59e0b);
        if (Math.random() < delta * 5) {
          const fa = this.kitchen.fryerSlotAnchors[idx];
          if (fa) this.spawnSteam(fa.x, fa.y, fa.z);
        }
        if (Math.random() < delta * 3.2) {
          const fa = this.kitchen.fryerSlotAnchors[idx];
          if (fa) this.spawnSizzleBurst(fa.x, fa.y + 0.06, fa.z, 1);
        }
        if (slot.timer >= cookTime) {
          slot.state = 'ready';
          const fa = this.kitchen.fryerSlotAnchors[idx];
          if (fa) this.spawnSizzleBurst(fa.x, fa.y + 0.12, fa.z, 4);
          soundEngine.playReadyDing(fryerProx, this.kitchen.fryerSlotAnchors[idx]);
        }
      } else if (slot.state === 'ready') {
        basket.position.y = THREE.MathUtils.damp(basket.position.y, 1.12, 8, delta);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
        if (slot.timer > 9.5 && !slot.warned) {
          slot.warned = true;
          soundEngine.playBurnWarn(fryerProx, this.kitchen.fryerSlotAnchors[idx]);
        }
        if (slot.timer >= burnTime) {
          slot.state = 'burnt';
          (bar.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
        }
      } else if (slot.state === 'burnt') {
        basket.position.y = THREE.MathUtils.damp(basket.position.y, 1.06, 8, delta);
        (bar.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
      }
    });

    _audioGrillSlots.length = 0;
    let burnWarnGrills = 0;
    for (let i = 0; i < this.grillSlots.length; i++) {
      const slot = this.grillSlots[i];
      if (slot.state === 'raw' || slot.state === 'seared' || slot.state === 'ready') {
        const anchor = this.kitchen.grillSlotAnchors[i];
        if (anchor) _audioGrillSlots.push(anchor);
        if (slot.state === 'ready' && slot.timer > 8.5) burnWarnGrills++;
      }
    }
    _audioFryerSlots.length = 0;
    let burnWarnFryers = 0;
    for (let i = 0; i < this.fryerSlots.length; i++) {
      const slot = this.fryerSlots[i];
      if (slot.state === 'frying') {
        const fa = this.kitchen.fryerSlotAnchors[i];
        if (fa) _audioFryerSlots.push(fa);
      } else if (slot.state === 'ready' && slot.timer > 8.0) {
        burnWarnFryers++;
      }
    }
    soundEngine.updateAmbience(
      this.phase === 'playing' ? _audioGrillSlots.length : 0,
      this.phase === 'playing' ? _audioFryerSlots.length : 0,
      grillProx,
      fryerProx,
      this.phase === 'playing' ? this.customers.length : 0,
      _audioGrillSlots,
      _audioFryerSlots,
      delta,
      burnWarnGrills,
      burnWarnFryers
    );

    // Subtle glow pulse on pickup pad & online dispatch pad when player holds a completed order
    const heldMenu = this.getHeldMenuItem();
    let walkInMatch = false;
    if (heldMenu) {
      for (let i = 0; i < this.customers.length; i++) {
        const c = this.customers[i];
        if ((c.phase === 'waiting-food' || c.phase === 'walking-seat') && c.orderItem === heldMenu) {
          walkInMatch = true;
          break;
        }
      }
    }
    let acceptedCount = 0;
    let pendingCount = 0;
    let onlineMatch = false;
    for (let i = 0; i < this.onlineOrders.length; i++) {
      const o = this.onlineOrders[i];
      if (o.status === 'accepted') {
        acceptedCount++;
        if (heldMenu && o.orderItem === heldMenu) onlineMatch = true;
      } else if (o.status === 'pending') {
        pendingCount++;
      }
    }

    this.kitchen.serveMatGlow.emissiveIntensity = walkInMatch
      ? 0.55 + Math.sin(elapsed * 5) * 0.25
      : 0.14;

    this.kitchen.onlineDeliveryBag.visible = acceptedCount > 0 || this.dispatchBagAnim > 0;
    this.kitchen.onlineDispatchGlow.emissiveIntensity = onlineMatch
      ? 0.65 + Math.sin(elapsed * 5.5) * 0.28
      : acceptedCount > 0
        ? 0.34
        : 0.12;

    if (!this.onlineOrdersEnabled) {
      this.kitchen.onlineTabletScreenMat.emissive.setHex(0x475569);
      this.kitchen.onlineTabletScreenMat.emissiveIntensity = 0.25;
    } else if (pendingCount > 0) {
      this.kitchen.onlineTabletScreenMat.emissive.setHex(0xf59e0b);
      this.kitchen.onlineTabletScreenMat.emissiveIntensity = 0.8 + Math.sin(elapsed * 6) * 0.25;
    } else if (acceptedCount > 0) {
      this.kitchen.onlineTabletScreenMat.emissive.setHex(0x10b981);
      this.kitchen.onlineTabletScreenMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 4) * 0.18;
    } else {
      this.kitchen.onlineTabletScreenMat.emissive.setHex(0x38bdf8);
      this.kitchen.onlineTabletScreenMat.emissiveIntensity = 0.45;
    }
  }

  private updateWorkers(delta: number, elapsed: number) {
    const anasInsp = this.anasInspector;
    const anasPos =
      anasInsp &&
      (anasInsp.phase === 'inspecting' || anasInsp.phase === 'exiting') &&
      anasInsp.rig.group.position.y < 1.35
        ? anasInsp.rig.group.position
        : null;
    const isBossOrOwnerPlayer = this.bossMode || this.localIsOwner;
    const bossPlayerNearbyPos =
      this.phase === 'playing' &&
      this.playerFloor === 1 &&
      !this.drivingCar
        ? this.playerPos
        : null;
    const bossGreetRadius = isBossOrOwnerPlayer ? 4.4 : 2.8;

    const anasGreetings = [
      'Welcome, Owner Anas!',
      'At your service, Owner!',
      'Salam, Owner Anas!',
      'Spotless & ready, Sir!',
      'Respect, Owner Anas!',
    ];
    const bossGreetings = [
      'Yes, Boss!',
      'Right away, Boss!',
      'Welcome, Boss!',
      'At your service, Boss!',
      'All ready, Boss!',
    ];

    const assignWorkerTask = (
      role: WorkerRole,
      tx: number,
      ty: number,
      tz: number,
      yaw: number,
      duration: number,
      label?: string
    ) => {
      const actor = this.workerActors.find((w) => w.role === role);
      if (!actor) return;
      if (!actor.workTargetPos) {
        actor.workTargetPos = new THREE.Vector3(tx, ty, tz);
      } else {
        actor.workTargetPos.set(tx, ty, tz);
      }
      actor.workTargetYaw = yaw;
      actor.workTaskTimer = Math.max(duration, 0.8);
      if (label && !actor.respectMode) {
        if (actor.workTaskLabel !== label) {
          actor.workTaskLabel = label;
          if (actor.respectSprite) {
            const mat = actor.respectSprite.material as THREE.SpriteMaterial;
            mat.map = createStaffRespectBubbleTexture(label);
            mat.needsUpdate = true;
            actor.respectSprite.visible = true;
          }
        }
        actor.workLabelTimer = Math.min(duration + 0.4, 2.2);
      }
    };

    // Lifelike 3D autonomous choreography: station walking, task animations, idle patrol, breathing & respect salutes
    for (let idx = 0; idx < this.workerActors.length; idx++) {
      const w = this.workerActors[idx];
      w.phase += delta * 3.2;

      // Check if Owner Anas Azad is nearby on inspection OR Player (Boss) is nearby
      let respectTarget: THREE.Vector3 | null = null;
      let nextMode: 'anas' | 'boss' | null = null;
      if (anasPos) {
        const distAnas = Math.hypot(
          anasPos.x - w.rig.group.position.x,
          anasPos.z - w.rig.group.position.z
        );
        if (distAnas <= 8.5) {
          respectTarget = anasPos;
          nextMode = 'anas';
        }
      }
      if (!respectTarget && bossPlayerNearbyPos) {
        const distBoss = Math.hypot(
          bossPlayerNearbyPos.x - w.rig.group.position.x,
          bossPlayerNearbyPos.z - w.rig.group.position.z
        );
        if (distBoss <= bossGreetRadius) {
          respectTarget = bossPlayerNearbyPos;
          nextMode = 'boss';
        }
      }

      if (respectTarget && nextMode) {
        if (w.respectMode !== nextMode) {
          w.respectMode = nextMode;
          w.respectSpeechTimer = 3.0;
          const pool = nextMode === 'anas' ? anasGreetings : bossGreetings;
          const label = pool[idx % pool.length];
          w.respectText = label;
          w.workTaskLabel = undefined;
          if (w.respectSprite) {
            const mat = w.respectSprite.material as THREE.SpriteMaterial;
            mat.map = createStaffRespectBubbleTexture(label);
            mat.needsUpdate = true;
            w.respectSprite.visible = true;
          }
          if (nextMode === 'anas' && !this.anasStaffGreetNotified) {
            this.anasStaffGreetNotified = true;
            soundEngine.playTableHappyChime(w.rig.group.position);
            this.showToast('Staff stand at attention and salute Owner Anas Azad!');
          }
        }
      } else {
        w.respectMode = null;
        w.respectSpeechTimer = 0;
      }

      const isActivelyGreeting = Boolean(
        respectTarget &&
          nextMode &&
          w.respectSpeechTimer !== undefined &&
          w.respectSpeechTimer > 0
      );

      if (isActivelyGreeting && respectTarget) {
        w.respectSpeechTimer = Math.max(0, (w.respectSpeechTimer ?? 0) - delta);
        if (w.respectSpeechTimer <= 0 && w.respectSprite) {
          w.respectSprite.visible = false;
        }

        const dx = respectTarget.x - w.rig.group.position.x;
        const dz = respectTarget.z - w.rig.group.position.z;
        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - w.rig.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        w.rig.group.rotation.y += diff * Math.min(1, delta * 9);

        w.rig.group.rotation.x = THREE.MathUtils.damp(w.rig.group.rotation.x, 0.08, 8, delta);
        w.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(w.rig.leftLegPivot.rotation.x, 0, 10, delta);
        w.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(w.rig.rightLegPivot.rotation.x, 0, 10, delta);
        w.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(w.rig.leftKneePivot.rotation.x, 0, 10, delta);
        w.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(w.rig.rightKneePivot.rotation.x, 0, 10, delta);
        w.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(w.rig.leftArmPivot.rotation.x, -0.06, 8, delta);
        w.rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(w.rig.leftArmPivot.rotation.z, 0.04, 8, delta);
        w.rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(w.rig.rightArmPivot.rotation.x, -1.36, 9, delta);
        w.rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(w.rig.rightArmPivot.rotation.z, 0.36, 9, delta);
        w.rig.headGroup.rotation.y = THREE.MathUtils.damp(w.rig.headGroup.rotation.y, 0, 8, delta);
        w.rig.headGroup.rotation.x = 0.24 + Math.sin(elapsed * 3.8 + idx) * 0.045;
        if (w.cleanBroomMesh) {
          w.cleanBroomMesh.visible = false;
        }
      } else {
        // Manage overhead task status bubble fadeout
        if (w.workLabelTimer && w.workLabelTimer > 0) {
          w.workLabelTimer = Math.max(0, w.workLabelTimer - delta);
          if (w.workLabelTimer <= 0 && w.respectSprite) {
            w.respectSprite.visible = false;
            w.workTaskLabel = undefined;
          }
        } else if (w.respectSprite && !w.respectMode) {
          w.respectSprite.visible = false;
        }

        // Tick active station task timer
        if (w.workTaskTimer && w.workTaskTimer > 0) {
          w.workTaskTimer = Math.max(0, w.workTaskTimer - delta);
        } else if (w.role === 'floor-host' && this.phase === 'playing') {
          // Gentle autonomous lobby patrol for Floor Host (Nazeem)
          w.patrolTimer = (w.patrolTimer ?? 0) - delta;
          if (w.patrolTimer <= 0) {
            w.patrolTimer = 4.5 + Math.random() * 2.5;
            const patrolX = -2.2 + Math.random() * 1.9;
            const patrolZ = 3.5 + Math.random() * 2.0;
            if (!w.workTargetPos) w.workTargetPos = new THREE.Vector3();
            w.workTargetPos.set(patrolX, 0, patrolZ);
            w.workTargetYaw = 0;
          }
        } else {
          w.workTargetPos = undefined;
          w.workTargetYaw = w.baseYaw;
        }

        const dest = w.workTargetPos ?? w.basePos;
        const dx = dest.x - w.rig.group.position.x;
        const dz = dest.z - w.rig.group.position.z;
        const distSq = dx * dx + dz * dz;
        const isMoving = distSq > 0.008;

        if (isMoving) {
          const dist = Math.sqrt(distSq);
          const moveSpeed = w.role === 'vip-saud' ? 2.4 : w.role === 'prep-runner' ? 2.05 : 1.75;
          const step = Math.min(dist, moveSpeed * delta);
          w.rig.group.position.x += (dx / dist) * step;
          w.rig.group.position.z += (dz / dist) * step;
          const moveYaw = Math.atan2(dx, dz);
          let diff = moveYaw - w.rig.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          w.rig.group.rotation.y += diff * Math.min(1, delta * 9);

          w.walkPhase = (w.walkPhase ?? 0) + delta * 9.5;
          const swing = Math.sin(w.walkPhase) * 0.42;
          w.rig.leftLegPivot.rotation.x = swing;
          w.rig.rightLegPivot.rotation.x = -swing;
          w.rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.65);
          w.rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.65);
          w.rig.leftArmPivot.rotation.x = -swing * 0.6;
          w.rig.rightArmPivot.rotation.x = swing * 0.6;
          w.rig.group.rotation.x = THREE.MathUtils.damp(w.rig.group.rotation.x, 0.04, 8, delta);
        } else {
          const desiredYaw = w.workTargetYaw ?? w.baseYaw;
          let diff = desiredYaw - w.rig.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          w.rig.group.rotation.y += diff * Math.min(1, delta * 7);
          w.rig.group.rotation.x = THREE.MathUtils.damp(w.rig.group.rotation.x, 0, 8, delta);
          w.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(w.rig.leftLegPivot.rotation.x, 0, 10, delta);
          w.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(w.rig.rightLegPivot.rotation.x, 0, 10, delta);
          w.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(w.rig.leftKneePivot.rotation.x, 0, 10, delta);
          w.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(w.rig.rightKneePivot.rotation.x, 0, 10, delta);
          w.rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(w.rig.leftArmPivot.rotation.z, 0.08, 8, delta);
          w.rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(w.rig.rightArmPivot.rotation.z, -0.08, 8, delta);

          if (w.cleanAnimTimer && w.cleanAnimTimer > 0) {
            w.cleanAnimTimer = Math.max(0, w.cleanAnimTimer - delta);
            w.rig.leftArmPivot.rotation.x = -0.35 + Math.sin(w.phase) * 0.2;
            w.rig.rightArmPivot.rotation.x = -1.05 + Math.sin(elapsed * 16) * 0.42;
            if (w.cleanBroomMesh) w.cleanBroomMesh.visible = w.cleanAnimTimer > 0;
          } else if (w.role === 'grill-chef' && (w.workTaskTimer ?? 0) > 0) {
            // Spatula flip & grill tending motion
            w.rig.leftArmPivot.rotation.x = -0.45 + Math.sin(elapsed * 3.5) * 0.14;
            w.rig.rightArmPivot.rotation.x = -0.82 + Math.sin(elapsed * 9.5 + idx) * 0.34;
            if (w.cleanBroomMesh) w.cleanBroomMesh.visible = false;
          } else if (w.role === 'fry-cook' && (w.workTaskTimer ?? 0) > 0) {
            // Fryer basket lift/shake motion
            w.rig.leftArmPivot.rotation.x = -0.4;
            w.rig.rightArmPivot.rotation.x = -0.95 + Math.sin(elapsed * 14 + idx) * 0.22;
            if (w.cleanBroomMesh) w.cleanBroomMesh.visible = false;
          } else {
            w.rig.leftArmPivot.rotation.x = -0.32 + Math.sin(w.phase) * 0.18;
            w.rig.rightArmPivot.rotation.x = -0.32 + Math.cos(w.phase * 1.15) * 0.22;
            if (w.cleanBroomMesh) w.cleanBroomMesh.visible = false;
          }
          w.rig.headGroup.rotation.y = Math.sin(elapsed * 0.9 + w.phase) * 0.22;
          w.rig.headGroup.rotation.x = Math.sin(elapsed * 0.6 + w.phase) * 0.04;
        }
      }

      if (w.rig.torsoMesh) {
        const breath = 1 + Math.sin(elapsed * 2.2 + w.phase) * 0.016;
        w.rig.torsoMesh.scale.set(0.76 * breath, 1.0, 1.24 * breath);
      }
      if (w.rig.leftEyelid && w.rig.rightEyelid) {
        const blinkPhase = (elapsed * 0.27 + w.phase * 0.37) % 1;
        const lidX = blinkPhase > 0.96 ? 0.08 : -0.35;
        w.rig.leftEyelid.rotation.x = lidX;
        w.rig.rightEyelid.rotation.x = lidX;
      }
    }

    if (this.phase !== 'playing' || this.tutorialMode) return;

    const isNightShiftNow = this.lastNightFactor > 0.52;
    const isWorkerOnShift = (role: WorkerRole): boolean => {
      if (!this.hiredWorkers.has(role)) return false;
      const p = this.getWorkerProgress(role);
      if (p.schedule === 'day' && isNightShiftNow) return false;
      if (p.schedule === 'night' && !isNightShiftNow) return false;
      return !p.resting;
    };
    const getWorkerDeltaMult = (role: WorkerRole): number => {
      const p = this.getWorkerProgress(role);
      const levelMult = 1 + (p.level - 1) * 0.18;
      const energyMult = p.energy < 25 ? 0.65 : p.energy < 50 ? 0.85 : 1.0;
      return levelMult * energyMult;
    };

    // Fatigue & break recovery tick for hired staff
    this.workerProgressSaveTimer += delta;
    const rushDrain = this.isRushShift ? 1.55 : 1.0;
    this.hiredWorkers.forEach((role) => {
      const p = this.getWorkerProgress(role);
      const wrongSchedule =
        (p.schedule === 'day' && isNightShiftNow) ||
        (p.schedule === 'night' && !isNightShiftNow);
      if (p.resting || wrongSchedule) {
        p.energy = Math.min(100, p.energy + delta * 14);
        if (p.resting && p.energy >= 80) {
          p.resting = false;
        }
        const actor = this.workerActors.find((w) => w.role === role);
        if (actor && !actor.respectMode && (!actor.workLabelTimer || actor.workLabelTimer <= 0)) {
          const restLabel = wrongSchedule ? 'Off Shift' : 'On Break';
          if (actor.workTaskLabel !== restLabel && actor.respectSprite) {
            actor.workTaskLabel = restLabel;
            const mat = actor.respectSprite.material as THREE.SpriteMaterial;
            mat.map = createStaffRespectBubbleTexture(restLabel);
            mat.needsUpdate = true;
            actor.respectSprite.visible = true;
            actor.workLabelTimer = 1.2;
          }
        }
      } else {
        p.energy = Math.max(0, p.energy - delta * 0.42 * rushDrain);
        if (p.energy <= 0) {
          p.resting = true;
          this.showToast(`${role} is taking a short rest break to recover energy.`);
        }
      }
    });
    if (this.workerProgressSaveTimer >= 12) {
      this.workerProgressSaveTimer = 0;
      this.saveWorkerProgressState();
    }

    const staffSpeedMult = this.getStaffSpeedMult();
    const staffCapBonus = this.getStaffCapacityBonus();
    const staffTasksPerCycle = 1 + staffCapBonus;
    const workerDelta = delta * staffSpeedMult;

    // Cache active AND upcoming queuing order needs once per frame for smarter preemptive AI
    const waitingCustomers: CustomerActor[] = [];
    let needsPatty = false;
    let needsFries = false;
    let needsChicken = false;
    let needsSides = false;
    let needsDrinks = false;
    let needsBuns = false;

    const isDrinkItem = (id: MenuItemId) =>
      id === 'soft-drink' || id === 'diet-soda' || id === 'water-bottle' || id === 'sun-top';

    const inspectNeededItem = (itemId: MenuItemId) => {
      if (
        itemId === 'classic-burger' ||
        itemId === 'double-burger' ||
        itemId === 'truffle-smash' ||
        itemId === 'brisket-fries'
      ) {
        needsPatty = true;
      }
      if (
        itemId === 'classic-burger' ||
        itemId === 'double-burger' ||
        itemId === 'truffle-smash'
      ) {
        needsBuns = true;
      }
      if (
        itemId === 'loaded-fries' ||
        itemId === 'brisket-fries' ||
        itemId === 'nashville-fries' ||
        itemId === 'arbish-fries'
      ) {
        needsFries = true;
      }
      if (
        itemId === 'chicken-bites' ||
        itemId === 'crispy-chicken-burger' ||
        itemId === 'nashville-fries' ||
        itemId === 'arbish-fries'
      ) {
        needsChicken = true;
      }
      if (
        itemId === 'jalapeno-bites' ||
        itemId === 'cheesy-bites' ||
        itemId === 'mozzarella-sticks' ||
        itemId === 'onion-rings'
      ) {
        needsSides = true;
      }
      if (isDrinkItem(itemId)) {
        needsDrinks = true;
      }
    };

    for (let i = 0; i < this.customers.length; i++) {
      const c = this.customers[i];
      if (c.phase === 'waiting-food' || c.phase === 'walking-seat') {
        waitingCustomers.push(c);
        const list = c.remainingItems && c.remainingItems.length > 0 ? c.remainingItems : [c.orderItem];
        for (let j = 0; j < list.length; j++) inspectNeededItem(list[j]);
      } else if (c.phase === 'queuing' || c.phase === 'entering') {
        // Look ahead to queuing customers for smarter preemptive supply & prep
        const list = c.orderItems && c.orderItems.length > 0 ? c.orderItems : [c.orderItem];
        for (let j = 0; j < list.length; j++) inspectNeededItem(list[j]);
      }
    }
    const acceptedOnlineOrders: OnlineOrder[] = [];
    for (let i = 0; i < this.onlineOrders.length; i++) {
      const o = this.onlineOrders[i];
      if (o.status === 'accepted') {
        acceptedOnlineOrders.push(o);
        inspectNeededItem(o.orderItem);
      }
    }
    const hasAnyOrder = waitingCustomers.length > 0 || acceptedOnlineOrders.length > 0;

    // Sort helpers: prioritize MOST impatient AND partially started multi-item orders
    const getMostUrgentCustomer = (
      filter?: (c: CustomerActor) => boolean,
      preferStarted = false
    ): CustomerActor | undefined => {
      let best: CustomerActor | undefined;
      let bestScore = Infinity;
      for (let i = 0; i < waitingCustomers.length; i++) {
        const c = waitingCustomers[i];
        if (filter && !filter(c)) continue;
        const ratio = c.patience / Math.max(1, c.maxPatience);
        const startedBonus =
          preferStarted && c.servedItems.length > 0 ? -0.18 : 0;
        const vipBonus = c.isVip ? -0.06 : 0;
        const score = ratio + startedBonus + vipBonus;
        if (score < bestScore) {
          bestScore = score;
          best = c;
        }
      }
      return best;
    };
    const getMostUrgentOnlineIdx = (): number => {
      let bestIdx = -1;
      let bestRatio = Infinity;
      for (let i = 0; i < this.onlineOrders.length; i++) {
        const o = this.onlineOrders[i];
        if (o.status !== 'accepted') continue;
        const ratio = o.patience / Math.max(1, o.maxPatience);
        if (ratio < bestRatio) {
          bestRatio = ratio;
          bestIdx = i;
        }
      }
      return bestIdx;
    };
    const isFryerCategoryNeeded = (kind: FryerSlotState['kind']): boolean => {
      if (!hasAnyOrder && !needsFries && !needsChicken && !needsSides) return false;
      if (kind === 'fries') return needsFries;
      if (kind === 'chicken') return needsChicken;
      return needsSides;
    };

    // 1. Front Cashier (Alamin): auto-accepts walk-in & app orders, steps along register + sweeps lobby
    if (isWorkerOnShift('cashier')) {
      for (const c of this.customers) {
        if (c.phase === 'queuing' && c.patience < c.maxPatience - 1.1) {
          assignWorkerTask('cashier', -2.35, 0, -0.18, 0, 2.2, 'Taking Order');
          this.takeCustomerOrder(c);
          this.awardWorkerXp('cashier', 6);
          this.emitHud(true);
          break;
        }
      }
      for (const o of this.onlineOrders) {
        if (o.status === 'pending' && o.patience < o.maxPatience - 1.1) {
          assignWorkerTask('cashier', -2.75, 0, -0.18, 0, 1.8, 'App Order');
          this.acceptOnlineOrder(o);
          this.awardWorkerXp('cashier', 6);
          this.emitHud(true);
          break;
        }
      }
      if (this.tableMesses.length > 0 || this.floorMesses.length > 0) {
        this.workerAlaminCleanTimer += workerDelta * getWorkerDeltaMult('cashier');
        if (this.workerAlaminCleanTimer >= 1.8) {
          this.workerAlaminCleanTimer = 0;
          assignWorkerTask('cashier', -1.85, 0, -0.22, 0, 1.5, 'Sweeping');
          this.performWorkerCleanup('cashier', 'Alamin');
          this.awardWorkerXp('cashier', 5);
        }
      } else {
        this.workerAlaminCleanTimer = 0;
      }
    }

    // 2. Grill Chef (Bilal): walks along grill line, drops needed patties & actively flips/tends cooking slots
    if (isWorkerOnShift('grill-chef')) {
      this.workerGrillTimer += workerDelta * getWorkerDeltaMult('grill-chef');
      if (this.workerGrillTimer >= 2.0) {
        this.workerGrillTimer = 0;
        const readyOrRawPatties = this.grillSlots.filter((s) => s.state !== 'empty').length;
        const shouldCookPatty = needsPatty || (hasAnyOrder && readyOrRawPatties === 0);
        if (shouldCookPatty && this.stock.patties > 0) {
          for (let task = 0; task < staffTasksPerCycle && this.stock.patties > 0; task++) {
            const emptyIdx = this.grillSlots.findIndex((s) => s.state === 'empty');
            if (emptyIdx === -1) break;
            this.stock.patties -= 1;
            const slot = this.grillSlots[emptyIdx];
            slot.state = 'raw';
            slot.timer = 0;
            slot.warned = false;
            slot.mesh = buildFoodMesh('raw-patty', this.maxAnisotropy);
            slot.mesh.position.copy(this.kitchen.grillSlotAnchors[emptyIdx]);
            this.scene.add(slot.mesh);
            const gAnchor = this.kitchen.grillSlotAnchors[emptyIdx];
            assignWorkerTask(
              'grill-chef',
              THREE.MathUtils.clamp(gAnchor.x, -3.5, -2.0),
              0,
              -3.5,
              Math.PI,
              2.6,
              'Grilling...'
            );
            soundEngine.playSizzle(
              this.getStationAudioProximity(gAnchor.x, gAnchor.z) * 0.72,
              gAnchor
            );
            this.awardWorkerXp('grill-chef', 6);
          }
        } else {
          // Walk to tend whichever occupied grill slot is closest to ready/overcook
          const hotIdx = this.grillSlots.findIndex((s) => s.state === 'seared' || s.state === 'ready');
          if (hotIdx !== -1) {
            const gAnchor = this.kitchen.grillSlotAnchors[hotIdx];
            assignWorkerTask(
              'grill-chef',
              THREE.MathUtils.clamp(gAnchor.x, -3.5, -2.0),
              0,
              -3.5,
              Math.PI,
              1.9,
              'Tending Grill'
            );
          }
        }
      }
    }

    // 3. Fry Cook (Harris): steps to specific fryer basket matching demand, shakes basket & assists cleanup
    if (isWorkerOnShift('fry-cook')) {
      this.workerFryTimer += workerDelta * getWorkerDeltaMult('fry-cook');
      if (this.workerFryTimer >= 3.4) {
        this.workerFryTimer = 0;
        if (hasAnyOrder || needsFries || needsChicken || needsSides) {
          for (let task = 0; task < staffTasksPerCycle; task++) {
            let idleFryerIdx = this.fryerSlots.findIndex(
              (s) => s.state === 'idle' && isFryerCategoryNeeded(s.kind)
            );
            if (idleFryerIdx === -1 && hasAnyOrder) {
              idleFryerIdx = this.fryerSlots.findIndex((s) => s.state === 'idle');
            }
            const idleFryer = idleFryerIdx !== -1 ? this.fryerSlots[idleFryerIdx] : null;
            if (!idleFryer) break;
            const stockKey: SupplyItemId =
              idleFryer.kind === 'fries'
                ? 'fries'
                : idleFryer.kind === 'chicken'
                  ? 'chicken'
                  : 'sides';
            if (this.stock[stockKey] > 0) {
              this.stock[stockKey] -= 1;
              idleFryer.state = 'frying';
              idleFryer.timer = 0;
              idleFryer.warned = false;
              const fAnchor = this.kitchen.fryerSlotAnchors[idleFryerIdx] ?? { x: -0.65, y: 1.0, z: -4.62 };
              assignWorkerTask(
                'fry-cook',
                THREE.MathUtils.clamp(fAnchor.x, -1.5, 0.35),
                0,
                -3.5,
                Math.PI,
                2.5,
                idleFryer.kind === 'fries' ? 'Dropping Fries' : 'Frying...'
              );
              soundEngine.playFryDrop(
                this.getStationAudioProximity(fAnchor.x, fAnchor.z) * 0.72,
                fAnchor
              );
              this.awardWorkerXp('fry-cook', 6);
            }
          }
        } else {
          const activeFryIdx = this.fryerSlots.findIndex((s) => s.state === 'frying' || s.state === 'ready');
          if (activeFryIdx !== -1) {
            const fAnchor = this.kitchen.fryerSlotAnchors[activeFryIdx] ?? { x: -0.65, y: 1.0, z: -4.62 };
            assignWorkerTask(
              'fry-cook',
              THREE.MathUtils.clamp(fAnchor.x, -1.5, 0.35),
              0,
              -3.5,
              Math.PI,
              1.6,
              'Shaking Basket'
            );
          }
        }
      }
      if (this.tableMesses.length > 0 || this.floorMesses.length > 0) {
        this.workerHarrisCleanTimer += workerDelta * getWorkerDeltaMult('fry-cook');
        if (this.workerHarrisCleanTimer >= 1.6) {
          this.workerHarrisCleanTimer = 0;
          assignWorkerTask('fry-cook', -0.95, 0, -2.6, 0, 1.4, 'Sweeping');
          this.performWorkerCleanup('fry-cook', 'Harris');
          this.awardWorkerXp('fry-cook', 5);
        }
      } else {
        this.workerHarrisCleanTimer = 0;
      }
    }

    // 4. Barista (Riffat): walks between dispenser & counter, finishes ANY customer whose remaining items are all drinks
    if (isWorkerOnShift('barista')) {
      this.workerBaristaTimer += workerDelta * getWorkerDeltaMult('barista');
      if (this.workerBaristaTimer >= 3.9) {
        this.workerBaristaTimer = 0;
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const drinkCustomer = getMostUrgentCustomer((c) => {
            const rem = c.remainingItems && c.remainingItems.length > 0 ? c.remainingItems : [c.orderItem];
            return rem.every(isDrinkItem);
          });
          if (!drinkCustomer || this.stock.drinks <= 0) break;
          this.stock.drinks -= 1;
          assignWorkerTask('barista', -2.95, 0, -0.22, 0, 2.2, 'Serving Drink');
          this.autoFulfillWalkInOrder(drinkCustomer);
          this.awardWorkerXp('barista', 6);
          const idxRemove = waitingCustomers.indexOf(drinkCustomer);
          if (idxRemove !== -1) waitingCustomers.splice(idxRemove, 1);
        }
      }
    }

    // 5. Supply & Bun Manager (Nuh): preemptively restocks based on queue + waiting demand & toasts buns
    if (isWorkerOnShift('supply-manager')) {
      this.workerSupplyTimer += workerDelta * getWorkerDeltaMult('supply-manager');
      if (this.workerSupplyTimer >= 5.2) {
        this.workerSupplyTimer = 0;
        if (this.bunToaster.state === 'empty' && this.stock.buns > 0 && (needsBuns || hasAnyOrder)) {
          this.stock.buns -= 1;
          this.bunToaster.state = 'toasting';
          this.bunToaster.timer = 0;
          this.bunToaster.mesh = buildFoodMesh('raw-bun', this.maxAnisotropy);
          this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
          this.scene.add(this.bunToaster.mesh);
          assignWorkerTask('supply-manager', 0.45, 0, -5.85, Math.PI, 2.2, 'Toasting Buns');
          this.awardWorkerXp('supply-manager', 5);
        }
        const neededFlags: Partial<Record<SupplyItemId, boolean>> = {
          patties: needsPatty,
          buns: needsBuns,
          fries: needsFries,
          chicken: needsChicken,
          sides: needsSides,
          drinks: needsDrinks,
        };
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const lowCandidates = (Object.keys(this.stock) as SupplyItemId[]).filter(
            (k) => this.stock[k] <= 4 + staffCapBonus
          );
          if (lowCandidates.length === 0 || this.money < 4) break;
          lowCandidates.sort((a, b) => {
            const needScoreA = neededFlags[a] ? 0 : 1;
            const needScoreB = neededFlags[b] ? 0 : 1;
            if (needScoreA !== needScoreB) return needScoreA - needScoreB;
            return this.stock[a] - this.stock[b];
          });
          const lowKey = lowCandidates[0];
          this.money = Number((this.money - 4).toFixed(2));
          this.stock[lowKey] += 6 + staffCapBonus * 2;
          assignWorkerTask('supply-manager', 0.65, 0, -6.95, Math.PI, 2.0, `Restocking ${lowKey}`);
          this.awardWorkerXp('supply-manager', 6);
        }
      }
    }

    // 6. Prep & Fry Runner (Raed): walks pass-to-counter & prioritizes urgent / partially served tables
    if (isWorkerOnShift('prep-runner')) {
      this.workerPrepTimer += workerDelta * getWorkerDeltaMult('prep-runner');
      if (this.workerPrepTimer >= 6.0) {
        this.workerPrepTimer = 0;
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const waiting = getMostUrgentCustomer(undefined, true);
          if (!waiting) break;
          assignWorkerTask('prep-runner', -1.12, 0, -0.25, 0, 2.4, 'Running Order');
          this.autoFulfillWalkInOrder(waiting);
          this.awardWorkerXp('prep-runner', 7);
          const idxRemove = waitingCustomers.indexOf(waiting);
          if (idxRemove !== -1) waitingCustomers.splice(idxRemove, 1);
        }
      }
      if (this.tableMesses.length > 0 || this.floorMesses.length > 0) {
        this.workerPrepCleanTimer += workerDelta * getWorkerDeltaMult('prep-runner');
        if (this.workerPrepCleanTimer >= 1.9) {
          this.workerPrepCleanTimer = 0;
          assignWorkerTask('prep-runner', -1.25, 0, -0.55, Math.PI, 1.5, 'Clearing Tray');
          this.performWorkerCleanup('prep-runner', 'Raed');
          this.awardWorkerXp('prep-runner', 5);
        }
      } else {
        this.workerPrepCleanTimer = 0;
      }
    }

    // 6b. Floor Host (Nazeem): greets newly queuing customers (+patience bonus), patrols lobby & sweeps messes
    if (isWorkerOnShift('floor-host')) {
      for (const c of this.customers) {
        if ((c.phase === 'entering' || c.phase === 'queuing') && !c.greetedByHost) {
          const pos = c.rig.group.position;
          if (pos.z < 7.8 && pos.y < 1.5) {
            c.greetedByHost = true;
            c.patience = Math.min(c.maxPatience, c.patience + 12);
            assignWorkerTask(
              'floor-host',
              THREE.MathUtils.clamp(pos.x + 0.75, -2.1, -0.35),
              0,
              THREE.MathUtils.clamp(pos.z - 0.6, 3.2, 5.8),
              Math.atan2(pos.x - (pos.x + 0.75), 0.6),
              2.2,
              'Welcome!'
            );
            this.awardWorkerXp('floor-host', 5);
            break;
          }
        }
      }
      if (this.tableMesses.length > 0 || this.floorMesses.length > 0) {
        this.workerHostCleanTimer += workerDelta * getWorkerDeltaMult('floor-host');
        if (this.workerHostCleanTimer >= 1.45) {
          this.workerHostCleanTimer = 0;
          const targetMess = this.floorMesses[0];
          if (targetMess && targetMess.floor === 1) {
            assignWorkerTask(
              'floor-host',
              THREE.MathUtils.clamp(targetMess.pos.x, -2.6, 2.2),
              0,
              THREE.MathUtils.clamp(targetMess.pos.z, 2.6, 6.2),
              0,
              2.0,
              'Sweeping'
            );
          } else {
            assignWorkerTask('floor-host', -1.2, 0, 4.2, 0, 1.8, 'Clearing Table');
          }
          this.performWorkerCleanup('floor-host', 'Nazeem');
          this.awardWorkerXp('floor-host', 6);
        }
      } else {
        this.workerHostCleanTimer = 0;
      }
    }

    // 7. Delivery Rider (Abdulhadi): walks tablet-to-pass & dispatches most urgent accepted online order
    if (isWorkerOnShift('delivery-rider')) {
      this.workerRiderTimer += workerDelta * getWorkerDeltaMult('delivery-rider');
      if (this.workerRiderTimer >= 5.2) {
        this.workerRiderTimer = 0;
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const acceptedIdx = getMostUrgentOnlineIdx();
          if (acceptedIdx === -1) break;
          assignWorkerTask('delivery-rider', -3.35, 0, -0.22, 0, 2.4, 'Dispatching!');
          this.autoDispatchOnlineOrder(acceptedIdx);
          this.awardWorkerXp('delivery-rider', 8);
        }
      }
    }

    // 8. Saud VIP: All-in-one elite master who dynamically walks to each urgent station
    if (isWorkerOnShift('vip-saud')) {
      const vipMult = getWorkerDeltaMult('vip-saud');
      for (const c of this.customers) {
        if (c.phase === 'queuing' && c.patience < c.maxPatience - 0.5) {
          assignWorkerTask('vip-saud', -2.25, 0, -0.35, 0, 1.8, 'VIP Register');
          this.takeCustomerOrder(c);
          this.awardWorkerXp('vip-saud', 6);
          this.emitHud(true);
          break;
        }
      }
      for (const o of this.onlineOrders) {
        if (o.status === 'pending' && o.patience < o.maxPatience - 0.5) {
          assignWorkerTask('vip-saud', -3.25, 0, -0.35, 0, 1.6, 'VIP Tablet');
          this.acceptOnlineOrder(o);
          this.emitHud(true);
          break;
        }
      }
      for (const key of Object.keys(this.stock) as SupplyItemId[]) {
        if (this.stock[key] <= 3) {
          this.stock[key] += 10 + staffCapBonus * 2;
        }
      }
      if (hasAnyOrder) {
        if (needsPatty) {
          const emptyIdx = this.grillSlots.findIndex((s) => s.state === 'empty');
          if (emptyIdx !== -1 && this.stock.patties > 0 && Math.random() < workerDelta * 1.4) {
            this.stock.patties -= 1;
            const slot = this.grillSlots[emptyIdx];
            slot.state = 'raw';
            slot.timer = 0;
            slot.warned = false;
            slot.mesh = buildFoodMesh('raw-patty', this.maxAnisotropy);
            slot.mesh.position.copy(this.kitchen.grillSlotAnchors[emptyIdx]);
            this.scene.add(slot.mesh);
            const gAnchor = this.kitchen.grillSlotAnchors[emptyIdx];
            assignWorkerTask('vip-saud', -2.6, 0, -3.45, Math.PI, 1.8, 'VIP Grill');
            soundEngine.playSizzle(
              this.getStationAudioProximity(gAnchor.x, gAnchor.z) * 0.7,
              gAnchor
            );
          }
        }
        if (needsBuns && this.bunToaster.state === 'empty' && this.stock.buns > 0) {
          this.stock.buns -= 1;
          this.bunToaster.state = 'toasting';
          this.bunToaster.timer = 0;
          this.bunToaster.mesh = buildFoodMesh('raw-bun', this.maxAnisotropy);
          this.bunToaster.mesh.position.copy(this.kitchen.bunToasterAnchor);
          this.scene.add(this.bunToaster.mesh);
        }
        const idleFryerIdx = this.fryerSlots.findIndex(
          (s) => s.state === 'idle' && isFryerCategoryNeeded(s.kind)
        );
        const idleFryer = idleFryerIdx !== -1 ? this.fryerSlots[idleFryerIdx] : null;
        if (idleFryer && Math.random() < workerDelta * 1.4) {
          const sk: SupplyItemId =
            idleFryer.kind === 'fries' ? 'fries' : idleFryer.kind === 'chicken' ? 'chicken' : 'sides';
          if (this.stock[sk] > 0) {
            this.stock[sk] -= 1;
            idleFryer.state = 'frying';
            idleFryer.timer = 0;
            idleFryer.warned = false;
            const fAnchor = this.kitchen.fryerSlotAnchors[idleFryerIdx] ?? { x: -0.65, y: 1.0, z: -4.62 };
            assignWorkerTask('vip-saud', -0.7, 0, -3.45, Math.PI, 1.8, 'VIP Fryer');
            soundEngine.playFryDrop(
              this.getStationAudioProximity(fAnchor.x, fAnchor.z) * 0.7,
              fAnchor
            );
          }
        }
      }
      this.workerVipTimer += workerDelta * vipMult;
      if (this.workerVipTimer >= 2.8) {
        this.workerVipTimer = 0;
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const waiting = getMostUrgentCustomer(undefined, true);
          if (!waiting) break;
          assignWorkerTask('vip-saud', -1.25, 0, -0.35, 0, 1.9, 'VIP Service!');
          this.autoFulfillWalkInOrder(waiting);
          this.awardWorkerXp('vip-saud', 7);
          const idxRemove = waitingCustomers.indexOf(waiting);
          if (idxRemove !== -1) waitingCustomers.splice(idxRemove, 1);
        }
      }
      this.workerVipRiderTimer += workerDelta * vipMult;
      if (this.workerVipRiderTimer >= 2.9) {
        this.workerVipRiderTimer = 0;
        for (let task = 0; task < staffTasksPerCycle; task++) {
          const acceptedIdx = getMostUrgentOnlineIdx();
          if (acceptedIdx === -1) break;
          assignWorkerTask('vip-saud', -3.15, 0, -0.35, 0, 1.8, 'VIP Dispatch');
          this.autoDispatchOnlineOrder(acceptedIdx);
          this.awardWorkerXp('vip-saud', 7);
        }
      }
      if (this.tableMesses.length > 0 || this.floorMesses.length > 0) {
        this.workerVipCleanTimer += workerDelta * vipMult;
        if (this.workerVipCleanTimer >= 1.0) {
          this.workerVipCleanTimer = 0;
          assignWorkerTask('vip-saud', -1.7, 0, -1.2, 0, 1.5, 'VIP Cleanup');
          this.performWorkerCleanup('vip-saud', 'Saud VIP');
          this.awardWorkerXp('vip-saud', 5);
        }
      } else {
        this.workerVipCleanTimer = 0;
      }
    }
  }

  private updateAfkAutopilot(delta: number) {
    if (!this.afkMode || this.phase !== 'playing' || this.tutorialMode) return;

    // Auto-accept queuing walk-in guests and incoming app orders
    for (const c of this.customers) {
      if (c.phase === 'queuing' && c.patience < c.maxPatience - 0.6) {
        this.takeCustomerOrder(c);
        this.emitHud(true);
      }
    }
    for (const o of this.onlineOrders) {
      if (o.status === 'pending' && o.patience < o.maxPatience - 0.6) {
        this.acceptOnlineOrder(o);
        this.emitHud(true);
      }
    }

    // Auto-restock critically low kitchen supplies so AFK autopilot never stalls
    for (const key of Object.keys(this.stock) as SupplyItemId[]) {
      if (this.stock[key] <= 1) {
        if (this.money >= 5) {
          this.money = Number((this.money - 5).toFixed(2));
          this.stock[key] += 8;
        } else {
          this.stock[key] += 4;
        }
      }
    }

    // Auto-serve waiting walk-in orders
    this.afkWalkInTimer += delta;
    if (this.afkWalkInTimer >= 5.2) {
      this.afkWalkInTimer = 0;
      const waiting = this.customers.find(
        (c) => c.phase === 'waiting-food' || c.phase === 'walking-seat'
      );
      if (waiting) {
        this.autoFulfillWalkInOrder(waiting);
      }
    }

    // Auto-dispatch accepted online app orders
    this.afkOnlineTimer += delta;
    if (this.afkOnlineTimer >= 4.8) {
      this.afkOnlineTimer = 0;
      const acceptedIdx = this.onlineOrders.findIndex((o) => o.status === 'accepted');
      if (acceptedIdx !== -1) {
        this.autoDispatchOnlineOrder(acceptedIdx);
      }
    }
  }

  private autoFulfillWalkInOrder(match: CustomerActor) {
    const prevPhase = match.phase;
    const pendingItems =
      match.remainingItems.length > 0 ? [...match.remainingItems] : [match.orderItem];
    const primaryItem = pendingItems[pendingItems.length - 1] ?? match.orderItem;
    const def = ARBISH_MENU[primaryItem];
    const totalItemBase = pendingItems.reduce((sum, id) => sum + ARBISH_MENU[id].price, 0);
    match.servedItems.push(...pendingItems);
    match.remainingItems = [];
    match.accuracyScores.push(100);

    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const streakBonus = Math.min(10, Number((this.streak * 1.0).toFixed(2)));
    const hostTipMult =
      (this.hiredWorkers.has('floor-host') ? 1.2 : 1.0) *
      (this.hasCompletedSheruBhaiDeal() ? 1.25 : 1.0);
    const vipTipMult = match.isVip ? 1.2 : 1.0;
    const familyTipMult = match.isFamily ? 1.15 : 1.0;
    const vipSaudPayMult = this.hiredWorkers.has('vip-saud') ? 1.5 : 1.0;
    const buffPayMult = this.activeNeighborBuff?.buffKind === 'payout' ? 1.25 : 1.0;
    const adminPayMult =
      (this.doublePayoutMode ? 2.0 : 1.0) *
      vipSaudPayMult *
      buffPayMult *
      this.getCustomerPayMult();
    const tipEventMult = this.activeRandomEvent?.id === 'double-tips' ? 2.0 : 1.0;
    const criticBonus = this.activeRandomEvent?.id === 'mystery-critic' ? 25 : 0;
    const basePrice = Number((totalItemBase * adminPayMult).toFixed(2));
    const tip = Number(
      ((totalItemBase * 0.14 + streakBonus) * hostTipMult * vipTipMult * familyTipMult * adminPayMult * tipEventMult + criticBonus).toFixed(2)
    );
    this.money = Number((this.money + basePrice + tip).toFixed(2));
    this.tips = Number((this.tips + tip).toFixed(2));
    this.ordersServed += 1;
    this.shiftOrdersServed += 1;
    this.spawnTimer = Math.min(this.spawnTimer, 3.0);

    const patienceRatio = THREE.MathUtils.clamp(match.patience / match.maxPatience, 0, 1);
    const waitSeconds = Math.max(2, Math.round(match.maxPatience - match.patience));
    const review = this.recordCustomerReview({
      customerName: match.name,
      isVip: match.isVip,
      isFamily: match.isFamily,
      isKid: match.isKid,
      familyLabel: match.familyLabel,
      channel: 'walk-in',
      itemIds: match.orderItems,
      patienceRatio,
      waitSeconds,
      accuracyPct: 100,
      wrongAttempts: match.wrongAttempts,
      outcome: 'served',
    });

    pendingItems.forEach((id) => this.recordShiftItemServed(id));
    if (this.activeRandomEvent?.id === 'credit-rain') {
      this.addCreditsInternal(15, true);
    }
    this.recordChallengeServe(primaryItem, 'walkin', tip);
    this.recordDailyMissionServe(primaryItem, 'walkin', basePrice + tip);
    this.recordCareerServe(primaryItem, basePrice + tip);

    const slip = this.ticketSlipMeshes.get(match.ticketId);
    if (slip) {
      this.kitchen.ticketRailGroup.remove(slip);
      this.ticketSlipMeshes.delete(match.ticketId);
    }

    const tray = buildPlatedTrayMesh(primaryItem, this.maxAnisotropy);
    match.rig.statusHalo.visible = false;

    if (match.phase === 'waiting-food' && match.seatSlot) {
      if (match.tableTrayMesh) {
        this.scene.remove(match.tableTrayMesh);
      }
      tray.scale.setScalar(0.78);
      tray.position.copy(match.seatSlot.tableTrayPos);
      this.scene.add(tray);
      match.tableTrayMesh = tray;
      match.phase = 'eating';
      match.eatTimer = 14 + Math.random() * 8;
    } else if (match.phase === 'walking-seat') {
      tray.scale.setScalar(0.8);
      match.rig.heldTrayAnchor.add(tray);
      match.servedWhileWalking = true;
    } else {
      const seat = this.getAvailableFloor2Seat();
      tray.scale.setScalar(0.8);
      match.rig.heldTrayAnchor.add(tray);
      if (seat) {
        match.seatSlot = seat;
        match.phase = 'walking-seat';
        match.servedWhileWalking = true;
        match.waypoints = this.buildFloor2SeatRoute(seat, false);
        match.targetPos.copy(match.waypoints.shift()!);
      } else {
        match.phase = 'leaving';
        match.waypoints = [];
        match.targetPos.set(-0.3 + (Math.random() - 0.5) * 1.1, 0, 11.8);
      }
    }

    if (prevPhase === 'entering' || prevPhase === 'queuing') {
      this.rebalanceCounterQueue();
    } else if (prevPhase === 'waiting-food' && !match.seatSlot) {
      this.rebalanceGroundPickupQueue();
    }

    soundEngine.playCashRegister(match.rig.group.position);
    soundEngine.playCustomerSatisfaction(review.stars, match.rig.group.position, {
      isVip: match.isVip,
      isFamily: match.isFamily,
    });
    const staffGoalNote = this.unlimitedShiftMode
      ? `${this.shiftOrdersServed} served`
      : `${this.shiftOrdersServed}/${this.shiftOrderTarget}`;
    if (match.isBusinessman && !this.businessmanDealCompletedThisShift) {
      this.completeBusinessmanKidsMealDeal(match);
    } else {
      this.showToast(
        `Staff served ${match.isVip ? 'VIP ' : ''}${match.name} (★${review.stars.toFixed(1)} · ${def.shortName}): +${(basePrice + tip).toFixed(2)} SAR (${staffGoalNote})`
      );
    }
    this.checkShiftGoalCompletion();
    this.emitHud(true);
  }

  private autoDispatchOnlineOrder(idx: number) {
    const order = this.onlineOrders[idx];
    if (!order) return;
    this.onlineOrders.splice(idx, 1);
    this.releaseOnlineCourier(order.id, true);

    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const streakBonus = Math.min(10, Number((this.streak * 1.0).toFixed(2)));
    const def = ARBISH_MENU[order.orderItem];
    const vipSaudPayMult = this.hiredWorkers.has('vip-saud') ? 1.5 : 1.0;
    const buffPayMult = this.activeNeighborBuff?.buffKind === 'payout' ? 1.25 : 1.0;
    const adminPayMult =
      (this.doublePayoutMode ? 2.0 : 1.0) *
      vipSaudPayMult *
      buffPayMult *
      this.getCustomerPayMult();
    const tipEventMult = this.activeRandomEvent?.id === 'double-tips' ? 2.0 : 1.0;
    const surgeEventMult =
      this.activeRandomEvent?.id === 'hungerstation-surge' && order.platform === 'HungerStation'
        ? 1.4
        : 1.0;
    const criticBonus = this.activeRandomEvent?.id === 'mystery-critic' ? 25 : 0;
    const basePrice = Number((def.price * adminPayMult).toFixed(2));
    const deliveryBonus = Number(
      ((6.0 + def.price * 0.16 + streakBonus) * 1.25 * adminPayMult * tipEventMult * surgeEventMult + criticBonus).toFixed(2)
    );
    this.money = Number((this.money + basePrice + deliveryBonus).toFixed(2));
    this.tips = Number((this.tips + deliveryBonus).toFixed(2));
    this.ordersServed += 1;
    this.shiftOrdersServed += 1;
    this.onlineDispatched += 1;
    const patienceRatio = THREE.MathUtils.clamp(order.patience / order.maxPatience, 0, 1);
    const waitSeconds = Math.max(2, Math.round(order.maxPatience - order.patience));
    const review = this.recordCustomerReview({
      customerName: order.customerName,
      channel: 'online',
      platform: order.platform,
      itemIds: [order.orderItem],
      patienceRatio,
      waitSeconds,
      accuracyPct: 100,
      wrongAttempts: 0,
      outcome: 'served',
    });
    this.dispatchBagAnim = 0.85;
    this.recordShiftItemServed(order.orderItem);
    if (this.activeRandomEvent?.id === 'credit-rain') {
      this.addCreditsInternal(15, true);
    }
    this.recordChallengeServe(order.orderItem, 'online', deliveryBonus);
    this.recordDailyMissionServe(order.orderItem, 'online', basePrice + deliveryBonus);
    this.recordCareerServe(order.orderItem, basePrice + deliveryBonus);

    const slip = this.ticketSlipMeshes.get(order.id);
    if (slip) {
      this.kitchen.ticketRailGroup.remove(slip);
      this.ticketSlipMeshes.delete(order.id);
    }

    const courierPos = { x: 0.6, y: 1.15, z: -2.0 };
    soundEngine.playCashRegister(courierPos);
    soundEngine.playCustomerSatisfaction(review.stars, courierPos);
    const riderGoalNote = this.unlimitedShiftMode
      ? `${this.shiftOrdersServed} served`
      : `${this.shiftOrdersServed}/${this.shiftOrderTarget}`;
    this.showToast(
      `Rider Abdulhadi dispatched #${order.id} (★${review.stars.toFixed(1)}): +${(basePrice + deliveryBonus).toFixed(2)} SAR · ${riderGoalNote}`
    );
    this.checkShiftGoalCompletion();
    this.emitHud(true);
  }

  private updateDayNightCycle(cycleT: number, elapsed = 0) {
    // 0.0 (12:00 PM Noon) -> 0.38 (5:42 PM Golden) -> 0.50 (7:30 PM Dusk) -> 0.65..1.0 (Night)
    if (cycleT < 0.35) {
      const k = THREE.MathUtils.smoothstep(cycleT, 0.0, 0.35);
      _cZenithA.setHex(0x2563eb);
      _cZenithB.setHex(0x2e2f7a);
      _cHorizonA.setHex(0x93c5fd);
      _cHorizonB.setHex(0xfb923c);
      _cGroundA.setHex(0x384354);
      _cGroundB.setHex(0x332234);
      _cFogA.setHex(0x6b87ad);
      _cFogB.setHex(0x614254);
      _cKeyA.setHex(0xfff5e0);
      _cKeyB.setHex(0xffae63);
      _cHemiA.setHex(0xa8ccf5);
      _cHemiB.setHex(0xd99474);
      this.building.skyUniforms.uZenithColor.value.copy(_cZenithA).lerp(_cZenithB, k);
      this.building.skyUniforms.uHorizonColor.value.copy(_cHorizonA).lerp(_cHorizonB, k);
      this.building.skyUniforms.uGroundColor.value.copy(_cGroundA).lerp(_cGroundB, k);
      (this.scene.fog as THREE.FogExp2).color.copy(_cFogA).lerp(_cFogB, k);
      this.keyLight.color.copy(_cKeyA).lerp(_cKeyB, k);
      this.keyLight.intensity = THREE.MathUtils.lerp(0.95, 0.76, k);
      this.hemiLight.color.copy(_cHemiA).lerp(_cHemiB, k);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.42, 0.34, k);
    } else if (cycleT < 0.56) {
      const k = THREE.MathUtils.smoothstep(cycleT, 0.35, 0.56);
      _cZenithA.setHex(0x2e2f7a);
      _cZenithB.setHex(0x0b1330);
      _cHorizonA.setHex(0xfb923c);
      _cHorizonB.setHex(0x3d2452);
      _cGroundA.setHex(0x332234);
      _cGroundB.setHex(0x101320);
      _cFogA.setHex(0x614254);
      _cFogB.setHex(0x1c1d33);
      _cKeyA.setHex(0xffae63);
      _cKeyB.setHex(0x9fbdfb);
      _cHemiA.setHex(0xd99474);
      _cHemiB.setHex(0x82a0e0);
      this.building.skyUniforms.uZenithColor.value.copy(_cZenithA).lerp(_cZenithB, k);
      this.building.skyUniforms.uHorizonColor.value.copy(_cHorizonA).lerp(_cHorizonB, k);
      this.building.skyUniforms.uGroundColor.value.copy(_cGroundA).lerp(_cGroundB, k);
      (this.scene.fog as THREE.FogExp2).color.copy(_cFogA).lerp(_cFogB, k);
      this.keyLight.color.copy(_cKeyA).lerp(_cKeyB, k);
      this.keyLight.intensity = THREE.MathUtils.lerp(0.76, 0.48, k);
      this.hemiLight.color.copy(_cHemiA).lerp(_cHemiB, k);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.34, 0.24, k);
    } else {
      const k = THREE.MathUtils.smoothstep(cycleT, 0.56, 0.78);
      _cZenithA.setHex(0x0b1330);
      _cZenithB.setHex(0x070d1f);
      _cHorizonA.setHex(0x3d2452);
      _cHorizonB.setHex(0x1b2142);
      _cGroundA.setHex(0x101320);
      _cGroundB.setHex(0x0b0e18);
      _cFogA.setHex(0x1c1d33);
      _cFogB.setHex(0x121930);
      _cKeyA.setHex(0x9fbdfb);
      _cKeyB.setHex(0x92b4f2);
      this.building.skyUniforms.uZenithColor.value.copy(_cZenithA).lerp(_cZenithB, k);
      this.building.skyUniforms.uHorizonColor.value.copy(_cHorizonA).lerp(_cHorizonB, k);
      this.building.skyUniforms.uGroundColor.value.copy(_cGroundA).lerp(_cGroundB, k);
      (this.scene.fog as THREE.FogExp2).color.copy(_cFogA).lerp(_cFogB, k);
      this.keyLight.color.copy(_cKeyA).lerp(_cKeyB, k);
      this.keyLight.intensity = THREE.MathUtils.lerp(0.44, 0.38, k);
      this.hemiLight.color.setHex(0x7c97cf);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.2, 0.16, k);
    }

    (this.scene.background as THREE.Color).copy(this.building.skyUniforms.uHorizonColor.value);

    // Sun & Moon arc positions + Sky shader Rayleigh/Mie & cloud uniforms
    const sunAngle = THREE.MathUtils.lerp(Math.PI * 0.42, -Math.PI * 0.12, THREE.MathUtils.clamp(cycleT / 0.55, 0, 1));
    const sunX = Math.cos(sunAngle) * 85;
    const sunY = Math.sin(sunAngle) * 85;
    this.building.sunDisc.position.set(sunX, sunY, -140);
    this.building.sunDisc.visible = sunY > -3;
    this.building.skyUniforms.uSunDir.value.set(sunX, sunY, -140).normalize();

    const moonT = THREE.MathUtils.clamp((cycleT - 0.44) / 0.56, 0, 1);
    const moonAngle = THREE.MathUtils.lerp(-Math.PI * 0.08, Math.PI * 0.48, moonT);
    const moonX = -Math.cos(moonAngle) * 80;
    const moonY = Math.sin(moonAngle) * 80;
    this.building.moonDisc.position.set(moonX, moonY, -140);
    this.building.moonDisc.visible = moonY > -2 && cycleT > 0.42;
    this.building.skyUniforms.uMoonDir.value.set(moonX, moonY, -140).normalize();

    if (cycleT < 0.5) {
      this.keyLight.position.set(sunX * 0.3 + 4, Math.max(5, sunY * 0.4), 11);
    } else {
      this.keyLight.position.set(moonX * 0.25, Math.max(6, moonY * 0.4), 10);
    }

    // Nightfall fades in stars, streetlamp cones/pools, car headlight beams, beacons & Naseem Square plaza glow
    const nightFactor = THREE.MathUtils.smoothstep(cycleT, 0.36, 0.62);
    this.lastNightFactor = nightFactor;
    this.building.skyUniforms.uNightFactor.value = nightFactor;
    this.building.skyUniforms.uCloudFactor.value = 0.28 + this.cloudFactor * 0.62;
    this.building.skyUniforms.uRainFactor.value = this.rainFactor;
    this.building.skyUniforms.uTime.value = elapsed;

    const versionLightingMeta = getPlayableVersionMeta(this.playableVersion);
    const modernGlowScale =
      versionLightingMeta.era === 'pre-alpha'
        ? 0.0
        : versionLightingMeta.era === 'alpha'
          ? versionLightingMeta.numericOrder >= 0.8
            ? 0.35
            : 0.08
          : 1.0;
    const beamOpacityScale =
      versionLightingMeta.numericOrder >= 2.8
        ? 1.0
        : versionLightingMeta.numericOrder >= 1.0
          ? 0.28
          : 0.0;
    const neighborGlowScale = versionLightingMeta.numericOrder >= 2.9 ? 1.0 : 0.0;

    const neonBoost = this.neonOverdrive ? 2.15 : 1.0;
    this.building.starsMat.opacity = nightFactor * 0.85;
    this.building.streetLampGlowMat.emissiveIntensity = (0.55 + nightFactor * 1.45) * neonBoost;
    this.building.streetLampBeamMat.opacity = (0.04 + nightFactor * 0.16 + this.rainFactor * 0.08) * neonBoost * modernGlowScale;
    this.building.streetLampPoolMat.opacity = (0.12 + nightFactor * 0.38) * neonBoost * modernGlowScale;
    this.building.carHeadlightBeamMat.opacity = (0.08 + nightFactor * 0.36) * neonBoost * modernGlowScale;
    this.building.carTaillightPoolMat.opacity = (0.1 + nightFactor * 0.24) * neonBoost * modernGlowScale;
    const beaconPulse = Math.max(0.15, Math.sin(elapsed * 3.1) * 0.5 + 0.5);
    this.building.beaconGlowMat.emissiveIntensity = (0.4 + nightFactor * 2.4) * beaconPulse * modernGlowScale;
    this.building.skylineWindowMat.emissiveIntensity = 0.1 + nightFactor * 0.85;
    if (this.sheruTakeoverFlashTimer > 0) {
      this.sheruTakeoverFlashTimer = Math.max(0, this.sheruTakeoverFlashTimer - (1 / 60));
    }
    const takeoverFlash =
      this.sheruTakeoverFlashTimer > 0
        ? 1.55 * Math.sin((this.sheruTakeoverFlashTimer / 1.15) * Math.PI)
        : 0;
    const wetNeonBounce = 1 + this.rainFactor * 0.38;
    this.building.facadeSignMat.emissiveIntensity =
      (0.55 + nightFactor * 0.92) * neonBoost * Math.max(0.25, modernGlowScale) + takeoverFlash;
    this.building.bladeSignMat.emissiveIntensity =
      (0.78 + nightFactor * 1.18) * neonBoost * modernGlowScale + takeoverFlash;
    this.building.canopyLedMat.emissiveIntensity = (0.72 + nightFactor * 1.38) * neonBoost * modernGlowScale;
    this.building.exteriorRedGlowMat.emissiveIntensity =
      ((0.88 + nightFactor * 1.72) * neonBoost + takeoverFlash * 0.6) * modernGlowScale;
    this.building.exteriorBlueGlowMat.emissiveIntensity =
      ((0.88 + nightFactor * 1.72) * neonBoost + takeoverFlash * 0.6) * modernGlowScale;
    this.building.lanternMat.emissiveIntensity = (0.52 + nightFactor * 1.6) * neonBoost * modernGlowScale;
    this.building.neighborSignMat.emissiveIntensity = (0.52 + nightFactor * 0.85) * neonBoost * neighborGlowScale;
    this.building.fountainGlowMat.emissiveIntensity = (0.65 + nightFactor * 1.05) * neonBoost * modernGlowScale;
    this.facadeRedLight.intensity = ((0.9 + nightFactor * 2.05) * wetNeonBounce * neonBoost + takeoverFlash) * modernGlowScale;
    this.facadeBlueLight.intensity = ((0.9 + nightFactor * 2.05) * wetNeonBounce * neonBoost + takeoverFlash) * modernGlowScale;
    this.facadeRedSpot.intensity = ((1.85 + nightFactor * 4.0) * wetNeonBounce * neonBoost + takeoverFlash) * modernGlowScale;
    this.facadeBlueSpot.intensity = ((1.85 + nightFactor * 4.0) * wetNeonBounce * neonBoost + takeoverFlash) * modernGlowScale;
    this.sidewalkRedLight.intensity = (0.65 + nightFactor * 1.55) * wetNeonBounce * neonBoost * modernGlowScale;
    this.sidewalkBlueLight.intensity = (0.65 + nightFactor * 1.55) * wetNeonBounce * neonBoost * modernGlowScale;
    if (this.partyLights) {
      const h1 = (elapsed * 0.45) % 1;
      const h2 = (elapsed * 0.45 + 0.35) % 1;
      const h3 = (elapsed * 0.45 + 0.68) % 1;
      this.facadeRedLight.color.setHSL(h1, 0.95, 0.56);
      this.facadeBlueLight.color.setHSL(h2, 0.95, 0.56);
      this.loftFill.color.setHSL(h3, 0.9, 0.6);
      this.diningFill.color.setHSL((h1 + 0.5) % 1, 0.72, 0.72);
    }
    for (let i = 0; i < this.building.columnBeamMats.length; i++) {
      this.building.columnBeamMats[i].opacity = Math.min(
        0.95,
        (0.38 + nightFactor * 0.48) * (this.neonOverdrive ? 1.25 : 1.0) * beamOpacityScale
      );
    }

    // Overcast & Rainy Sky / Lighting Blending (zero-GC pre-allocated colors)
    if (this.cloudFactor > 0.01 || this.rainFactor > 0.01) {
      const overcastMix = Math.min(1, this.cloudFactor * 0.62 + this.rainFactor * 0.25);
      _cZenithA.setHex(0x334155);
      _cHorizonA.setHex(0x64748b);
      _cFogA.setHex(0x475569);
      this.building.skyUniforms.uZenithColor.value.lerp(_cZenithA, overcastMix);
      this.building.skyUniforms.uHorizonColor.value.lerp(_cHorizonA, overcastMix);
      (this.scene.fog as THREE.FogExp2).color.lerp(_cFogA, overcastMix);
      (this.scene.background as THREE.Color).copy(this.building.skyUniforms.uHorizonColor.value);
      this.keyLight.intensity *= 1 - overcastMix * 0.58;
      this.hemiLight.intensity *= 1 - overcastMix * 0.25;
      this.building.starsMat.opacity *= 1 - overcastMix;
      if (this.rainFactor > 0.45) {
        this.building.sunDisc.visible = false;
      }
    }

    // Subtle Atmospheric Festival Sky & Fog Tinting (zero-GC)
    const fest = this.gameSettings.festivalTheme;
    if (fest !== 'normal') {
      if (fest === 'eid') {
        _cZenithA.setHex(0x0c2e28);
        _cHorizonA.setHex(0x476b56);
        _cFogA.setHex(0x1b3a34);
        this.building.skyUniforms.uZenithColor.value.lerp(_cZenithA, 0.34);
        this.building.skyUniforms.uHorizonColor.value.lerp(_cHorizonA, 0.24);
        (this.scene.fog as THREE.FogExp2).color.lerp(_cFogA, 0.3);
      } else if (fest === 'ramadan') {
        _cZenithA.setHex(0x141236);
        _cHorizonA.setHex(0x4f3557);
        _cFogA.setHex(0x231d3d);
        this.building.skyUniforms.uZenithColor.value.lerp(_cZenithA, 0.5);
        this.building.skyUniforms.uHorizonColor.value.lerp(_cHorizonA, 0.38);
        (this.scene.fog as THREE.FogExp2).color.lerp(_cFogA, 0.44);
      }
      (this.scene.background as THREE.Color).copy(this.building.skyUniforms.uHorizonColor.value);
    }

    // Apply player-selected Light Level multiplier to outdoor sunlight & ambient hemisphere fill
    const userLightLvl = THREE.MathUtils.clamp(this.gameSettings.lightLevel ?? 1.0, 0.5, 1.8);
    const extLightScale = 0.45 + 0.55 * userLightLvl;
    this.keyLight.intensity *= extLightScale;
    this.hemiLight.intensity *= extLightScale;
    this.rimLight.intensity = 0.24 * extLightScale;
  }

  private getStationAudioProximity(sx: number, sz: number): number {
    const dx = this.playerPos.x - sx;
    const dy = this.playerPos.y - 0.95;
    const dz = this.playerPos.z - sz;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    let atten = 1 - THREE.MathUtils.smoothstep(dist, 2.2, 16.5);
    const isOutdoors =
      this.playerPos.z > 8.6 || this.playerPos.z < -8.7 || Math.abs(this.playerPos.x) > 4.85;
    if (isOutdoors) atten *= 0.42;
    else if (this.playerFloor === 2) atten *= 0.55;
    else if (this.playerPos.z < -5.3) atten *= 0.65;
    return THREE.MathUtils.clamp(atten, 0, 1);
  }

  private setWeather(next: WeatherType, announce = true) {
    this.weather = next;
    this.weatherTimer = next === 'sunny' ? 44 + Math.random() * 18 : 30 + Math.random() * 16;
    if (announce && this.phase === 'playing') {
      const msg =
        next === 'rainy'
          ? 'Makkah Rain Shower started — delivery orders surging (+2.5 SAR rain bonus)!'
          : next === 'cloudy'
            ? 'Overcast Clouds rolling across Naseem Square — walk-ins picking up!'
            : 'Clear Sunny Makkah skies returned!';
      this.showToast(msg);
    }
    this.emitHud(true);
  }

  private updateWeather(delta: number, elapsed: number) {
    const allowWeather = getPlayableVersionMeta(this.playableVersion).allowWeather;
    if (!allowWeather && this.weather !== 'sunny') {
      this.setWeather('sunny', false);
    }
    if (
      this.phase === 'playing' &&
      !this.tutorialMode &&
      !this.freezeClock &&
      !this.weatherLocked &&
      allowWeather
    ) {
      this.weatherTimer -= delta;
      if (this.weatherTimer <= 0) {
        const r = Math.random();
        const next: WeatherType =
          this.weather === 'sunny'
            ? r < 0.6
              ? 'cloudy'
              : 'rainy'
            : this.weather === 'cloudy'
              ? r < 0.52
                ? 'rainy'
                : 'sunny'
              : r < 0.55
                ? 'cloudy'
                : 'sunny';
        this.setWeather(next, true);
      }
    }

    const targetCloud = this.weather === 'sunny' ? 0 : 1;
    const targetRain = this.weather === 'rainy' ? 1 : 0;
    this.cloudFactor = THREE.MathUtils.damp(this.cloudFactor, targetCloud, 1.4, delta);
    this.rainFactor = THREE.MathUtils.damp(this.rainFactor, targetRain, 1.8, delta);

    // Drift sky clouds
    const cg = this.building.cloudGroup;
    cg.visible = this.cloudFactor > 0.03;
    if (cg.visible) {
      cg.position.x += delta * (this.weather === 'rainy' ? 2.4 : 1.0);
      if (cg.position.x > 65) cg.position.x = -65;
      this.building.cloudMat.opacity = this.cloudFactor * (0.45 + this.rainFactor * 0.35);
      _cKeyA.setHex(0xe2e8f0);
      _cKeyB.setHex(0x475569);
      this.building.cloudMat.color.copy(_cKeyA).lerp(_cKeyB, this.rainFactor * 0.85);
    }

    // Wet exterior asphalt & plaza sheen (rich rain/night mirror reflections respecting quality mode)
    const wetActive = this.gameSettings.wetRoadReflections && this.graphicsQuality !== 'performance';
    const rainOrNightWet = Math.min(1, this.rainFactor + this.lastNightFactor * 0.28);
    this.building.asphaltMat.roughness = wetActive
      ? THREE.MathUtils.lerp(0.76, 0.11, rainOrNightWet)
      : 0.88;
    this.building.asphaltMat.clearcoat = wetActive
      ? THREE.MathUtils.lerp(0.32, 0.98, rainOrNightWet)
      : 0;
    this.building.asphaltMat.envMapIntensity = wetActive
      ? THREE.MathUtils.lerp(0.85, 1.55, rainOrNightWet)
      : 0.4;
    if (wetActive) {
      this.building.sidewalkMat.clearcoat = THREE.MathUtils.lerp(0.22, 0.92, rainOrNightWet);
      this.building.sidewalkMat.envMapIntensity = THREE.MathUtils.lerp(0.8, 1.38, rainOrNightWet);
    } else {
      this.building.sidewalkMat.clearcoat = 0;
      this.building.sidewalkMat.envMapIntensity = 0.4;
    }
    this.building.sidewalkMat.roughness = wetActive
      ? THREE.MathUtils.lerp(0.64, 0.2, rainOrNightWet)
      : 0.78;

    // Exterior-only rain streak particles (skip vertex buffer upload on mobile when deep indoors)
    const rainSys = this.building.rainSystem;
    const skipMobileIndoorRain =
      this.isMobileDevice && (this.playerFloor === 2 || this.playerPos.z < -2.0);
    rainSys.visible = this.rainFactor > 0.04 && !skipMobileIndoorRain;
    if (rainSys.visible) {
      (rainSys.material as THREE.LineBasicMaterial).opacity = this.rainFactor * 0.42;
      const posAttr = rainSys.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = this.building.rainPositions;
      const fallSpeed = 24 * delta;
      const windShift = (1.6 + Math.sin(elapsed * 0.7) * 0.6) * delta;
      for (let i = 0; i < arr.length; i += 6) {
        arr[i] += windShift;
        arr[i + 3] += windShift;
        arr[i + 1] -= fallSpeed;
        arr[i + 4] -= fallSpeed;
        if (arr[i + 1] < 0.05) {
          const dropH = 22 + Math.random() * 8;
          arr[i + 1] = dropH;
          arr[i + 4] = dropH + 0.68;
          if (arr[i] > 48) {
            arr[i] -= 96;
            arr[i + 3] = arr[i] + 0.07;
          }
        }
      }
      posAttr.needsUpdate = true;
    }

    // Festival exterior snow / confetti / ember particle animation
    const fpSys = this.building.festivalParticleSystem;
    const fest = this.gameSettings.festivalTheme;
    fpSys.visible = fest !== 'normal' && !skipMobileIndoorRain;
    if (fpSys.visible) {
      const fpPosAttr = fpSys.geometry.getAttribute('position') as THREE.BufferAttribute;
      const fArr = this.building.festivalParticlePositions;
      const risingEmbers = fest === 'ramadan';
      const fallRate = risingEmbers ? -1.15 : 3.1;
      for (let i = 0; i < fArr.length; i += 3) {
        const phase = i * 0.13;
        fArr[i] += Math.sin(elapsed * 1.4 + phase) * 0.65 * delta;
        fArr[i + 1] -= fallRate * delta;
        fArr[i + 2] += Math.cos(elapsed * 1.1 + phase) * 0.45 * delta;
        if (!risingEmbers && fArr[i + 1] < 0.2) {
          fArr[i + 1] = 17 + Math.random() * 4;
          fArr[i] = (Math.random() - 0.5) * 62;
          fArr[i + 2] = 8.9 + Math.random() * 34;
        } else if (risingEmbers && fArr[i + 1] > 18) {
          fArr[i + 1] = 0.4 + Math.random() * 2;
          fArr[i] = (Math.random() - 0.5) * 62;
          fArr[i + 2] = 8.9 + Math.random() * 34;
        }
      }
      fpPosAttr.needsUpdate = true;
    }

    const isOutdoors =
      this.playerFloor === 1 &&
      (this.playerPos.z > 8.4 || this.playerPos.z < -8.6 || Math.abs(this.playerPos.x) > 4.85);
    soundEngine.updateWeatherAudio(this.phase === 'playing' ? this.rainFactor : 0, !isOutdoors);
  }

  private updateTutorialProgress() {
    if (!this.tutorialMode) return;
    if (this.tutorialStep === 0) {
      const acceptedWalkIn = this.customers.some(
        (c) => c.phase === 'walking-seat' || c.phase === 'waiting-food'
      );
      if (acceptedWalkIn) {
        this.tutorialStep = 1;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 1) {
      const hasRawPatty =
        this.heldItem === 'raw-patty' ||
        this.grillSlots.some((s) => s.state !== 'empty');
      if (hasRawPatty) {
        this.tutorialStep = 2;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 2) {
      const hasCookedPatty =
        this.heldItem === 'cooked-patty' ||
        this.assemblyLayers.includes('cooked-patty');
      if (hasCookedPatty) {
        this.tutorialStep = 3;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 3) {
      const hasToastedBun =
        this.heldItem === 'toasted-bun' ||
        this.assemblyLayers.includes('bottom-bun');
      if (hasToastedBun) {
        this.tutorialStep = 4;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 4) {
      const plated = this.heldItem === 'tray-classic-burger' || this.tutorialWalkInServed;
      if (plated) {
        this.tutorialStep = 5;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 5) {
      if (this.tutorialWalkInServed) {
        this.tutorialStep = 6;
        if (this.onlineOrders.length === 0) {
          this.spawnOnlineOrder('loaded-fries');
        }
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 6) {
      const platedLoadedFries =
        this.heldItem === 'tray-loaded-fries' || this.tutorialOnlineDispatched;
      if (platedLoadedFries) {
        this.tutorialStep = 7;
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 7) {
      if (this.tutorialOnlineDispatched) {
        this.tutorialStep = 8;
        const hasDrinkGuest = this.customers.some(
          (c) =>
            (c.phase === 'entering' ||
              c.phase === 'queuing' ||
              c.phase === 'walking-seat' ||
              c.phase === 'waiting-food') &&
            (c.orderItem === 'soft-drink' ||
              c.orderItem === 'diet-soda' ||
              c.orderItem === 'water-bottle' ||
              c.orderItem === 'sun-top')
        );
        if (!hasDrinkGuest) {
          this.spawnCustomer('soft-drink');
        }
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 8) {
      if (this.tutorialDrinkServed) {
        this.tutorialStep = 9;
        this.showToast('Final Tutorial Step: try Staff, AFK Mode (K), or Floor 2!');
        this.emitHud(true);
      }
    } else if (this.tutorialStep === 9) {
      if (
        this.hiredWorkers.size > 0 ||
        this.tutorialAfkToggled ||
        this.playerPos.y > 2.8
      ) {
        this.finishTutorial();
      }
    }
  }

  private pickOrderItem(): MenuItemId {
    const versionMeta = getPlayableVersionMeta(this.playableVersion);
    if (versionMeta.menuTier === 'burger-only') {
      return 'classic-burger';
    }
    if (versionMeta.menuTier === 'classic-3') {
      const alphaMenu: MenuItemId[] =
        this.playableVersion === '0.02'
          ? ['classic-burger', 'loaded-fries']
          : ['classic-burger', 'loaded-fries', 'soft-drink'];
      return alphaMenu[Math.floor(Math.random() * alphaMenu.length)];
    }
    if (versionMeta.menuTier === 'early-5') {
      const earlyMenu: MenuItemId[] = [
        'classic-burger',
        'double-burger',
        'loaded-fries',
        'chicken-bites',
        'soft-drink',
      ];
      return earlyMenu[Math.floor(Math.random() * earlyMenu.length)];
    }
    const r = Math.random();
    if (r < 0.08) {
      const sauces: MenuItemId[] = [
        'cheese-sauce',
        'spicy-sauce',
        'classic-sauce',
        'maple-sauce',
        'cherry-sauce',
      ];
      return sauces[Math.floor(Math.random() * sauces.length)];
    }
    if (r < 0.24) {
      const drinks: MenuItemId[] = ['soft-drink', 'diet-soda', 'water-bottle', 'sun-top'];
      return drinks[Math.floor(Math.random() * drinks.length)];
    }
    const corePool: MenuItemId[] =
      this.shiftNumber >= 4
        ? [
            'double-smash-meal',
            'bites-combo',
            'spicy-chicken-meal',
            'kids-meal',
            'brisket-fries',
            'nashville-fries',
            'arbish-fries',
            'truffle-smash',
            'double-burger',
            'crispy-chicken-burger',
            'jalapeno-bites',
            'cheesy-bites',
            'mozzarella-sticks',
            'onion-rings',
            'classic-burger',
            'chicken-bites',
            'loaded-fries',
          ]
        : [
            'classic-burger',
            'double-burger',
            'truffle-smash',
            'crispy-chicken-burger',
            'chicken-bites',
            'kids-meal',
            'brisket-fries',
            'nashville-fries',
            'arbish-fries',
            'loaded-fries',
            'jalapeno-bites',
            'cheesy-bites',
            'mozzarella-sticks',
            'onion-rings',
            'bites-combo',
            'spicy-chicken-meal',
            'double-smash-meal',
          ];
    return corePool[Math.floor(Math.random() * corePool.length)];
  }

  private updateCustomers(delta: number, elapsed: number) {
    if (this.phase !== 'playing') return;
    if (this.freezeCustomers) return;

    let activeOrderingOrWaiting = 0;
    for (let i = 0; i < this.customers.length; i++) {
      const ph = this.customers[i].phase;
      if (ph === 'entering' || ph === 'queuing' || ph === 'walking-seat' || ph === 'waiting-food') {
        activeOrderingOrWaiting++;
      }
    }

    const rushBonusSlots = this.isRushShift ? 2 : 0;
    const maxCustomers =
      (this.unlimitedShiftMode
        ? Math.min(12, 3 + this.shiftNumber)
        : Math.min(3, 2 + Math.floor((this.shiftNumber - 1) / 4))) + rushBonusSlots;
    const maxOnline =
      (this.unlimitedShiftMode
        ? Math.min(9, 3 + Math.floor(this.shiftNumber * 0.75))
        : Math.min(4, 2 + Math.floor((this.shiftNumber - 1) / 4))) + rushBonusSlots;

    if (
      !this.tutorialMode &&
      !this.shiftDepartureReady &&
      this.boardingCarTimer <= 0 &&
      this.driveHomePhase === 'none' &&
      !this.isSheruCutsceneOrOfferActive()
    ) {
      if (
        getPlayableVersionMeta(this.playableVersion).allowBossEvents &&
        this.shift5BusinessmanDelayTimer > 0 &&
        !this.shift5BusinessmanSpawned &&
        this.shiftNumber === 5 &&
        !this.hasEarnedKidsMealCard()
      ) {
        this.shift5BusinessmanDelayTimer -= delta;
        if (this.shift5BusinessmanDelayTimer <= 0) {
          this.spawnBusinessmanDeal();
        }
      }
      const rushWalkMult = this.isRushShift ? 0.58 : 1.0;
      const rushOnlineMult = this.isRushShift ? 0.55 : 1.0;
      const walkInCooldownMult =
        (this.weather === 'rainy' ? 1.32 : this.weather === 'cloudy' ? 0.85 : 1.0) * rushWalkMult;
      const onlineCooldownMult =
        (this.weather === 'rainy' ? 0.65 : this.weather === 'cloudy' ? 0.92 : 1.0) * rushOnlineMult;

      this.spawnTimer = Math.max(0, this.spawnTimer - delta);
      const pendingOrdersCount = this.getPendingShiftOrderCount();
      const neededOrders = this.unlimitedShiftMode
        ? Infinity
        : Math.max(0, this.shiftOrderTarget - (this.shiftOrdersServed + pendingOrdersCount));
      const lineCount = this.getCounterQueueCount();
      if (this.overtimeActive && neededOrders > 0 && activeOrderingOrWaiting === 0 && lineCount < MAX_CUSTOMER_LINE) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.7);
      }
      if (
        this.spawnTimer <= 0 &&
        neededOrders > 0 &&
        activeOrderingOrWaiting < maxCustomers &&
        lineCount < MAX_CUSTOMER_LINE
      ) {
        if (this.dropOffPhase === 'idle' && Math.random() > 0.38) {
          const maxCarBatch = this.unlimitedShiftMode
            ? Math.min(4, 1 + Math.ceil(this.shiftNumber / 2))
            : this.isRushShift
              ? 3
              : 2;
          const room = Math.max(
            1,
            Math.min(
              maxCarBatch,
              neededOrders,
              maxCustomers - activeOrderingOrWaiting,
              MAX_CUSTOMER_LINE - lineCount
            )
          );
          this.triggerDropOffCar(room);
        } else {
          // Spawn either a full Family (parents + kids ordering larger feasts) or solo streetwalk guest
          const useRightWalk = Math.random() > 0.45;
          const crossX = useRightWalk ? 8.8 : -8.8;
          const parkOrigin = new THREE.Vector3(useRightWalk ? 1.5 : -1.5, 0, 23.0);
          const parkWaypoints = [
            new THREE.Vector3(crossX, 0, 22.8),
            new THREE.Vector3(crossX, 0, 13.0),
            new THREE.Vector3(-0.3, 0, 9.2),
          ];
          const roomForFamily =
            (this.unlimitedShiftMode || neededOrders >= 2) &&
            MAX_CUSTOMER_LINE - lineCount >= 2;
          if (roomForFamily && Math.random() < 0.34) {
            const desiredFamilySize =
              MAX_CUSTOMER_LINE - lineCount >= 3 && (this.unlimitedShiftMode || neededOrders >= 3)
                ? Math.random() < 0.45
                  ? 4
                  : 3
                : 2;
            this.spawnFamilyGroup(desiredFamilySize, parkOrigin, parkWaypoints);
          } else {
            this.spawnCustomer(undefined, parkOrigin, parkWaypoints);
          }
        }
        const baseWalkCooldown = this.unlimitedShiftMode
          ? Math.max(1.2, 6.2 - (this.shiftNumber - 1) * 0.7) + Math.random() * 1.4
          : Math.max(4.5, 9.5 - (this.shiftNumber - 1) * 0.35) + Math.random() * 2.5;
        this.spawnTimer = baseWalkCooldown * walkInCooldownMult;
      }

      // Online Delivery Orders (HungerStation / Jahez / Arbish App)
      if (this.onlineOrdersEnabled && getPlayableVersionMeta(this.playableVersion).allowOnlineDelivery) {
        this.onlineSpawnTimer -= delta;
        const canSpawnOnline =
          this.unlimitedShiftMode || ((this.shiftTimeLeft > 0 || this.overtimeActive) && neededOrders > 0);
        if (canSpawnOnline && this.onlineSpawnTimer <= 0 && this.onlineOrders.length < maxOnline) {
          this.spawnOnlineOrder();
          const baseOnlineCooldown = this.unlimitedShiftMode
            ? Math.max(1.6, 8.0 - (this.shiftNumber - 1) * 0.75) + Math.random() * 1.6
            : Math.max(4.5, 13.5 - (this.shiftNumber - 1) * 0.5) + Math.random() * 3.0;
          this.onlineSpawnTimer = baseOnlineCooldown * onlineCooldownMult;
        }
      }
    }

    const patienceEventMult = this.activeRandomEvent?.id === 'patience-boost' ? 0.5 : 1.0;
    const vipSaudPatienceMult = this.hiredWorkers.has('vip-saud') ? 0.5 : 1.0;
    const buffPatienceMult = this.activeNeighborBuff?.buffKind === 'patience' ? 0.65 : 1.0;
    const sheruPauseMult = this.isSheruCutsceneOrOfferActive() ? 0 : 1;
    const riderDrainFactor =
      (this.hiredWorkers.has('delivery-rider') ? 0.5 : 1.0) *
      (this.afkMode ? 0.5 : 1.0) *
      patienceEventMult *
      vipSaudPatienceMult *
      buffPatienceMult *
      sheruPauseMult *
      this.getCustomerPatienceDrainMult();
    for (let i = this.onlineOrders.length - 1; i >= 0; i--) {
      const ord = this.onlineOrders[i];
      if (!this.tutorialMode && !this.godMode && !this.infinitePatience) {
        ord.patience -= delta * riderDrainFactor;
      }
      if (ord.patience <= 0) {
        this.onlineOrders.splice(i, 1);
        this.releaseOnlineCourier(ord.id, false);
        if (ord.status === 'accepted') {
          this.ordersMissed += 1;
          this.streak = 0;
          this.recordCustomerReview({
            customerName: ord.customerName,
            channel: 'online',
            platform: ord.platform,
            itemIds: [ord.orderItem],
            patienceRatio: 0,
            waitSeconds: Math.round(ord.maxPatience),
            accuracyPct: 0,
            wrongAttempts: 0,
            outcome: 'timeout',
          });
          const slip = this.ticketSlipMeshes.get(ord.id);
          if (slip) {
            this.kitchen.ticketRailGroup.remove(slip);
            this.ticketSlipMeshes.delete(ord.id);
          }
          this.showToast(`${ord.platform} #${ord.id} (${ord.neighborhood}) timed out! (1.0★)`);
          this.checkShiftGoalCompletion();
        } else {
          this.showToast(`${ord.platform} #${ord.id} offer expired`);
        }
      }
    }

    const heldMenuForHalo = this.getHeldMenuItem();

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      const pos = c.rig.group.position;

      // Update & fade customer overhead speech bubble
      if (c.speechSprite && c.speechSprite.visible) {
        c.speechTimer = Math.max(0, (c.speechTimer ?? 0) - delta);
        const mat = c.speechSprite.material as THREE.SpriteMaterial;
        if (c.speechTimer <= 0) {
          c.speechSprite.visible = false;
        } else if (c.speechTimer < 0.65) {
          mat.opacity = THREE.MathUtils.clamp(c.speechTimer / 0.65, 0, 1);
        }
      }

      // Swing doors open when customer approaches storefront doorway (X = -1.35..+0.75, Z = 8.2)
      if (pos.x > -1.6 && pos.x < 1.0 && pos.z > 6.8 && pos.z < 9.5 && pos.y < 2.0) {
        this.doorOpenAmount = Math.max(this.doorOpenAmount, 1.35);
      }

      // Smooth stair elevation for customers climbing to/from 2nd Floor (Z = 4.85 -> 0.55)
      const custOnStair = pos.x > 3.18 && pos.z >= 0.45 && pos.z <= 4.95;
      if (custOnStair && (c.phase === 'walking-seat' || c.phase === 'leaving')) {
        const stairProg = THREE.MathUtils.clamp((4.85 - pos.z) / 4.3, 0, 1);
        pos.y = THREE.MathUtils.damp(pos.y, stairProg * 4.25, 10, delta);
      }

      // Toggle SAR cash bills prop in customer hand when queuing at register
      if (c.rig.cashProp) {
        c.rig.cashProp.visible = c.phase === 'queuing';
      }

      const xzDistSq =
        (pos.x - c.targetPos.x) * (pos.x - c.targetPos.x) +
        (pos.z - c.targetPos.z) * (pos.z - c.targetPos.z);

      if (c.waveCooldown && c.waveCooldown > 0) {
        c.waveCooldown = Math.max(0, c.waveCooldown - delta);
      }

      if (c.phase !== 'eating' && xzDistSq > 0.03) {
        // Brief menu-board pause when a guest walks into a busy line (>= 4 waiting)
        if (
          c.phase === 'entering' &&
          c.menuPauseTimer === undefined &&
          pos.z > 5.0 &&
          pos.z < 6.4 &&
          this.getCounterQueueCount() >= 4
        ) {
          c.menuPauseTimer = 0.8 + Math.random() * 0.6;
        }
        if (c.menuPauseTimer && c.menuPauseTimer > 0) {
          c.menuPauseTimer = Math.max(0, c.menuPauseTimer - delta);
          c.rig.headGroup.rotation.y = Math.sin(elapsed * 2.2 + c.ticketId) * 0.35;
          c.rig.headGroup.rotation.x = -0.18;
          continue;
        }

        _vec3.subVectors(c.targetPos, pos).setY(0).normalize();
        // Dynamic walk speed: brisk when frustrated leaving, steady when seated, slightly spaced on stairs
        let walkSpeed =
          c.phase === 'walking-seat'
            ? 2.15
            : c.phase === 'leaving' && c.patience <= 0
              ? 2.35
              : c.phase === 'leaving'
                ? 1.55
                : 1.65;

        // Avoid stacking right inside another guest on the narrow staircase
        if (custOnStair) {
          for (let j = 0; j < this.customers.length; j++) {
            if (j === i) continue;
            const other = this.customers[j];
            if (other.phase !== c.phase) continue;
            const op = other.rig.group.position;
            const sameStair = op.x > 3.18 && op.z >= 0.45 && op.z <= 4.95;
            if (!sameStair) continue;
            const isAhead = c.phase === 'walking-seat' ? op.z < pos.z : op.z > pos.z;
            if (isAhead && Math.abs(op.z - pos.z) < 0.95) {
              walkSpeed *= 0.48;
              break;
            }
          }
        }

        const stepDist = walkSpeed * delta;
        pos.addScaledVector(_vec3, stepDist);
        if (!custOnStair) {
          pos.y = THREE.MathUtils.damp(pos.y, c.targetPos.y, 8, delta);
        }
        this.maybeStampFootprintDust(c, pos, c.rig.group.rotation.y, stepDist);

        const targetYaw = Math.atan2(_vec3.x, _vec3.z);
        let diff = ((targetYaw - c.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        c.rig.group.rotation.y += diff * Math.min(1, delta * 9);

        c.walkPhase += delta * (c.phase === 'walking-seat' ? 10.2 : walkSpeed * 5.1);
        const swing = Math.sin(c.walkPhase) * 0.48;
        c.rig.leftLegPivot.rotation.x = swing;
        c.rig.rightLegPivot.rotation.x = -swing;
        c.rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.72);
        c.rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.72);
        c.rig.leftArmPivot.rotation.x = c.rig.heldTrayAnchor.children.length ? -0.75 : -swing * 0.7;
        c.rig.rightArmPivot.rotation.x = c.rig.heldTrayAnchor.children.length ? -0.75 : swing * 0.7;
        if (c.phase === 'leaving' && c.happyExitLook && pos.z > 5.0 && pos.z < 7.2 && pos.y < 1.2) {
          // Brief warm glance back toward the counter before exiting
          c.rig.headGroup.rotation.y = Math.sin(elapsed * 2.4) * 0.25 + 0.5;
        } else {
          c.rig.headGroup.rotation.y = Math.sin(elapsed * 0.8 + c.ticketId) * 0.08;
        }
      } else if (c.waypoints.length > 0 && c.phase !== 'eating') {
        pos.y = c.targetPos.y;
        c.targetPos.copy(c.waypoints.shift()!);
      } else {
        if (c.phase === 'entering') {
          pos.y = c.targetPos.y;
          c.phase = 'queuing';
          c.rig.statusHalo.visible = false;
          if (!c.spokenArrival) {
            c.spokenArrival = true;
            const itemLabel = MENU_LOCALIZED[this.currentLanguage][c.orderItem].shortName;
            this.showCustomerSpeech(
              c,
              'order',
              buildCustomerOrderPhrase(itemLabel, this.currentLanguage, {
                isKid: c.isKid,
                isVip: c.isVip,
                isBusinessman: c.isBusinessman,
              })
            );
          }
        } else if (c.phase === 'walking-seat') {
          const seat = c.seatSlot;
          if (seat) {
            pos.set(seat.seatPos.x, c.isKid ? 4.25 - 0.14 : 4.25 - 0.3, seat.seatPos.z);
            c.rig.group.rotation.y = seat.facingYaw;
            if (c.servedWhileWalking) {
              while (c.rig.heldTrayAnchor.children.length > 0) {
                const carried = c.rig.heldTrayAnchor.children[0];
                c.rig.heldTrayAnchor.remove(carried);
                if (!c.tableTrayMesh && carried instanceof THREE.Group) {
                  carried.scale.setScalar(0.78);
                  carried.position.copy(seat.tableTrayPos);
                  this.scene.add(carried);
                  c.tableTrayMesh = carried;
                }
              }
              c.servedWhileWalking = false;
              c.phase = 'eating';
              c.eatTimer = 14 + Math.random() * 8;
            } else {
              c.phase = 'waiting-food';
            }
          } else {
            c.phase = 'waiting-food';
          }
        } else if (c.phase === 'queuing' || c.phase === 'waiting-food') {
          if (c.phase === 'waiting-food' && c.seatSlot) {
            pos.set(c.seatSlot.seatPos.x, c.isKid ? 4.25 - 0.14 : 4.25 - 0.3, c.seatSlot.seatPos.z);
            let diff = ((c.seatSlot.facingYaw - c.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
            if (diff < -Math.PI) diff += Math.PI * 2;
            c.rig.group.rotation.y += diff * Math.min(1, delta * 9);

            c.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(c.rig.leftLegPivot.rotation.x, -Math.PI * 0.46, 10, delta);
            c.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(c.rig.rightLegPivot.rotation.x, -Math.PI * 0.46, 10, delta);
            c.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(c.rig.leftKneePivot.rotation.x, Math.PI * 0.46, 10, delta);
            c.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(c.rig.rightKneePivot.rotation.x, Math.PI * 0.46, 10, delta);
            c.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(c.rig.leftArmPivot.rotation.x, -0.35, 8, delta);
            c.rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(c.rig.rightArmPivot.rotation.x, -0.35, 8, delta);

            const pRatio = THREE.MathUtils.clamp(c.patience / c.maxPatience, 0, 1);
            const wantsHeldItem = Boolean(heldMenuForHalo && c.remainingItems.includes(heldMenuForHalo));
            c.rig.statusHalo.visible = true;
            const haloHex = wantsHeldItem
              ? 0x22c55e
              : pRatio < 0.28
                ? 0xef4444
                : c.isFamily
                  ? 0x38bdf8
                  : 0xf59e0b;
            (c.rig.statusHalo.material as THREE.MeshBasicMaterial).color.setHex(haloHex);

            // Detect dirty mess right at this guest's table
            if (!c.dirtyLobbyWarned && this.tableMesses.length > 0) {
              for (let m = 0; m < this.tableMesses.length; m++) {
                const tm = this.tableMesses[m];
                const mdx = tm.pos.x - pos.x;
                const mdz = tm.pos.z - pos.z;
                if (mdx * mdx + mdz * mdz < 3.2) {
                  c.dirtyLobbyWarned = true;
                  this.showCustomerSpeech(c, 'impatient', 'Table is messy!');
                  break;
                }
              }
            }

            // Smart customer reaction: wave + silent visual cue when holding their food, or family glance / fidget
            const pDx = this.playerPos.x - pos.x;
            const pDz = this.playerPos.z - pos.z;
            const pDistSq = pDx * pDx + pDz * pDz;
            if (wantsHeldItem && pDistSq < 36 && this.playerFloor === 2) {
              const targetHeadYaw = THREE.MathUtils.clamp(
                Math.atan2(pDx, pDz) - c.rig.group.rotation.y,
                -0.8,
                0.8
              );
              c.rig.headGroup.rotation.y = THREE.MathUtils.damp(
                c.rig.headGroup.rotation.y,
                targetHeadYaw,
                7,
                delta
              );
              c.rig.rightArmPivot.rotation.x = -1.65 + Math.sin(elapsed * 9 + c.ticketId) * 0.28;
              if (!c.waveCooldown || c.waveCooldown <= 0) {
                c.waveCooldown = 9.0;
                this.showCustomerSpeech(c, 'order', 'Right here!');
              }
            } else if (pRatio < 0.3) {
              c.rig.headGroup.rotation.y = Math.sin(elapsed * 3.1 + c.ticketId) * 0.32;
              c.rig.rightArmPivot.rotation.x = -0.65 + Math.sin(elapsed * 7.5 + c.ticketId) * 0.14;
            } else if (c.familyGroupId) {
              // Subtle social glances toward family members sitting nearby
              c.rig.headGroup.rotation.y = Math.sin(elapsed * 1.1 + c.ticketId * 1.7) * 0.36;
            }
          } else {
            pos.y = c.targetPos.y;
            c.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(c.rig.leftLegPivot.rotation.x, 0, 10, delta);
            c.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(c.rig.rightLegPivot.rotation.x, 0, 10, delta);
            c.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(c.rig.leftKneePivot.rotation.x, 0, 10, delta);
            c.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(c.rig.rightKneePivot.rotation.x, 0, 10, delta);
            const qRatio = THREE.MathUtils.clamp(c.patience / c.maxPatience, 0, 1);
            const targetArmX = c.rig.heldTrayAnchor.children.length
              ? -0.75
              : c.phase === 'queuing' && qRatio < 0.3
                ? -1.1 + Math.sin(elapsed * 8 + c.ticketId) * 0.2
                : c.phase === 'queuing'
                  ? -0.44
                  : 0;
            c.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
              c.rig.leftArmPivot.rotation.x,
              c.rig.heldTrayAnchor.children.length ? -0.75 : 0,
              8,
              delta
            );
            c.rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
              c.rig.rightArmPivot.rotation.x,
              targetArmX,
              8,
              delta
            );

            const faceYaw = Math.PI;
            let diff = ((faceYaw - c.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
            if (diff < -Math.PI) diff += Math.PI * 2;
            c.rig.group.rotation.y += diff * Math.min(1, delta * 7);
            c.rig.statusHalo.visible = false;
            const glanceSpeed = qRatio < 0.3 ? 2.6 : 1.15;
            c.rig.headGroup.rotation.y = Math.sin(elapsed * glanceSpeed + c.ticketId) * (qRatio < 0.3 ? 0.3 : 0.16);
            c.rig.headGroup.rotation.x = Math.sin(elapsed * 0.7 + c.ticketId) * 0.04;
          }

          // Skip fine breathing/blinking animation for distant off-camera guests to save CPU
          const camDx = pos.x - this.playerPos.x;
          const camDz = pos.z - this.playerPos.z;
          if (camDx * camDx + camDz * camDz < 400) {
            if (c.rig.torsoMesh) {
              const breath = 1 + Math.sin(elapsed * 2.3 + c.ticketId) * 0.015;
              c.rig.torsoMesh.scale.set(0.76 * breath, 1.0, 1.24 * breath);
            }
            if (c.rig.leftEyelid && c.rig.rightEyelid) {
              const blink = (elapsed * 0.29 + c.ticketId * 0.21) % 1;
              const lidX = blink > 0.96 ? 0.08 : -0.35;
              c.rig.leftEyelid.rotation.x = lidX;
              c.rig.rightEyelid.rotation.x = lidX;
            }
          }

          if (
            !this.tutorialMode &&
            !this.godMode &&
            !this.infinitePatience &&
            !this.isSheruCutsceneOrOfferActive()
          ) {
            const hostFactor = this.hiredWorkers.has('floor-host') ? 0.65 : 1.0;
            const baristaFactor = this.hiredWorkers.has('barista') ? 0.85 : 1.0;
            const afkFactor = this.afkMode ? 0.5 : 1.0;
            const weatherMoodFactor =
              this.weather === 'rainy' ? 1.14 : this.weather === 'cloudy' ? 0.88 : 1.0;
            const patienceEventMult = this.activeRandomEvent?.id === 'patience-boost' ? 0.5 : 1.0;
            const vipSaudPatienceMult = this.hiredWorkers.has('vip-saud') ? 0.5 : 1.0;
            const buffPatienceMult = this.activeNeighborBuff?.buffKind === 'patience' ? 0.65 : 1.0;
            // Realistic cleanliness effect: messy lobby/tables drain patience slightly faster
            const totalMessCount = this.floorMesses.length + this.tableMesses.length;
            const cleanlinessMult =
              totalMessCount === 0
                ? 1.0
                : Math.min(1.22, 1.04 + totalMessCount * 0.035);
            c.patience -=
              delta *
              hostFactor *
              baristaFactor *
              afkFactor *
              weatherMoodFactor *
              patienceEventMult *
              vipSaudPatienceMult *
              buffPatienceMult *
              cleanlinessMult *
              this.getCustomerPatienceDrainMult();
            if (!c.warnedImpatient && c.patience > 0 && c.patience / Math.max(1, c.maxPatience) < 0.3) {
              c.warnedImpatient = true;
              this.showCustomerSpeech(
                c,
                'impatient',
                buildCustomerPhrase('impatient', this.currentLanguage, c.ticketId, {
                  isKid: c.isKid,
                  isVip: c.isVip,
                })
              );
            }
          }
          if (c.patience <= 0) {
            const timedOutPhase = c.phase;
            const timedOutHadSeat = Boolean(c.seatSlot);
            if (c.phase === 'waiting-food') {
              this.ordersMissed += 1;
              this.streak = 0;
              const slip = this.ticketSlipMeshes.get(c.ticketId);
              if (slip) {
                this.kitchen.ticketRailGroup.remove(slip);
                this.ticketSlipMeshes.delete(c.ticketId);
              }
            }
            if (c.phase === 'waiting-food' || c.phase === 'queuing') {
              this.recordCustomerReview({
                customerName: c.name,
                isVip: c.isVip,
                isFamily: c.isFamily,
                isKid: c.isKid,
                familyLabel: c.familyLabel,
                channel: 'walk-in',
                itemIds: c.orderItems,
                patienceRatio: 0,
                waitSeconds: Math.round(c.maxPatience),
                accuracyPct: 0,
                wrongAttempts: c.wrongAttempts,
                outcome: 'timeout',
              });
            }
            c.rig.statusHalo.visible = false;
            c.rig.leftLegPivot.rotation.x = 0;
            c.rig.rightLegPivot.rotation.x = 0;
            c.rig.leftKneePivot.rotation.x = 0;
            c.rig.rightKneePivot.rotation.x = 0;
            c.phase = 'leaving';
            c.happyExitLook = false;
            if (c.seatSlot) {
              const oldSeat = c.seatSlot;
              c.seatSlot = null;
              pos.y = 4.25;
              c.waypoints = this.buildFloor2SeatRoute(oldSeat, true);
              c.targetPos.copy(c.waypoints.shift()!);
            } else {
              c.waypoints = [new THREE.Vector3(-0.3, 0, 7.15)];
              c.targetPos.set(-0.3 + (Math.random() - 0.5) * 1.1, 0, 11.8);
            }
            if (timedOutPhase === 'queuing') {
              this.rebalanceCounterQueue();
            } else if (!timedOutHadSeat) {
              this.rebalanceGroundPickupQueue();
            }
            soundEngine.playCustomerUnhappy(pos);
            this.showCustomerSpeech(
              c,
              'angry',
              buildCustomerPhrase('angry', this.currentLanguage, c.ticketId),
              { priority: true }
            );
            this.showToast(`${c.name} left — waited too long! (1.0★)`);
            this.checkShiftGoalCompletion();
          }
        } else if (c.phase === 'eating') {
          if (c.seatSlot) {
            pos.set(c.seatSlot.seatPos.x, c.isKid ? 4.25 - 0.14 : 4.25 - 0.3, c.seatSlot.seatPos.z);
            c.rig.group.rotation.y = c.seatSlot.facingYaw;
            c.rig.leftLegPivot.rotation.x = -Math.PI * 0.46;
            c.rig.rightLegPivot.rotation.x = -Math.PI * 0.46;
            c.rig.leftKneePivot.rotation.x = Math.PI * 0.46;
            c.rig.rightKneePivot.rotation.x = Math.PI * 0.46;
            c.rig.leftArmPivot.rotation.x = -0.55 + Math.sin(elapsed * 2.2 + c.ticketId) * 0.12;
            c.rig.rightArmPivot.rotation.x = -0.75 + Math.cos(elapsed * 2.6 + c.ticketId) * 0.18;
            if (c.familyGroupId) {
              c.rig.headGroup.rotation.y = Math.sin(elapsed * 1.3 + c.ticketId * 2.1) * 0.34;
            }
          }
          c.eatTimer -= delta;
          if (c.eatTimer <= 0) {
            soundEngine.playTableHappyChime(pos);
            if (c.tableTrayMesh) {
              this.scene.remove(c.tableTrayMesh);
              c.tableTrayMesh = null;
            }
            while (c.rig.heldTrayAnchor.children.length > 0) {
              c.rig.heldTrayAnchor.remove(c.rig.heldTrayAnchor.children[0]);
            }
            const oldSeat = c.seatSlot;
            if (oldSeat) {
              this.spawnTableLeftoverMess(oldSeat, c.orderItem);
            }
            const wasFloor2 = pos.y > 2.0 || Boolean(oldSeat);
            c.seatSlot = null;
            c.rig.leftLegPivot.rotation.x = 0;
            c.rig.rightLegPivot.rotation.x = 0;
            c.rig.leftKneePivot.rotation.x = 0;
            c.rig.rightKneePivot.rotation.x = 0;
            c.happyExitLook = c.patience / Math.max(1, c.maxPatience) > 0.6;
            c.phase = 'leaving';
            if (wasFloor2) {
              pos.y = 4.25;
              if (oldSeat) {
                c.waypoints = this.buildFloor2SeatRoute(oldSeat, true);
              } else {
                c.waypoints = [
                  new THREE.Vector3(2.55, 4.25, -0.05),
                  new THREE.Vector3(3.88, 4.25, 0.25),
                  new THREE.Vector3(3.88, 0, 4.85),
                  new THREE.Vector3(-0.3, 0, 7.15),
                  new THREE.Vector3(-0.3, 0, 11.8),
                ];
              }
              c.targetPos.copy(c.waypoints.shift()!);
            } else {
              c.waypoints = [];
              c.targetPos.set(-0.3, 0, 11.8);
            }
          }
        } else if (c.phase === 'leaving') {
          if (c.speechSprite) {
            (c.speechSprite.material as THREE.SpriteMaterial).dispose();
            c.rig.group.remove(c.speechSprite);
            c.speechSprite = undefined;
          }
          if (c.tableTrayMesh) {
            this.scene.remove(c.tableTrayMesh);
            c.tableTrayMesh = null;
          }
          this.scene.remove(c.rig.group);
          this.customers.splice(i, 1);
        }
      }
    }
  }

  private triggerDropOffCar(passengerCount = 1) {
    if (this.dropOffPhase !== 'idle') return;
    const car = this.building.dropOffCar;
    car.group.position.set(-28, -0.14, 14.38);
    car.group.visible = true;
    this.dropOffPhase = 'approaching';
    this.dropOffTimer = 0;
    this.dropOffSpeed = 10.5;
    this.dropOffTargetX = -0.5 + Math.random() * 1.4;
    const maxCarPassengers = this.unlimitedShiftMode ? 4 : 2;
    this.dropOffSpawnCount = Math.max(1, Math.min(maxCarPassengers, passengerCount));
    this.dropOffSpawned = false;
  }

  private updateTrafficAndDropOff(delta: number, elapsed: number) {
    // 0. Player Car, Home Driveway, Bedroom Bed & Work Return Beacons
    const pCar = this.building.playerCar;
    const showCarBeacon =
      this.phase === 'playing' &&
      !this.drivingCar &&
      this.boardingCarTimer <= 0 &&
      (this.driveHomePhase === 'drive-to-home' ||
        this.driveHomePhase === 'drive-to-work' ||
        (this.shiftDepartureReady && this.gameSettings.shiftEndMode === 'normal'));
    if (showCarBeacon) {
      pCar.beaconGroup.visible = true;
      pCar.beaconArrow.position.y = 3.05 + Math.sin(elapsed * 4.4) * 0.18;
      pCar.beaconArrow.rotation.y = elapsed * 2.0;
      pCar.hazardMat.emissiveIntensity = Math.sin(elapsed * 6.5) > 0 ? 1.65 : 0.15;
    } else if (this.boardingCarTimer <= 0 && !this.drivingCar) {
      pCar.beaconGroup.visible = false;
      pCar.hazardMat.emissiveIntensity = 0;
    }

    const showHomeDriveBeacon =
      this.phase === 'playing' &&
      (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside');
    this.building.homeParkingBeacon.visible = showHomeDriveBeacon && this.driveHomePhase === 'drive-to-home';
    if (this.building.homeParkingBeacon.visible) {
      this.building.homeParkingArrow.position.y = 4.4 + Math.sin(elapsed * 3.8) * 0.3;
      this.building.homeParkingArrow.rotation.y = elapsed * 1.8;
    }
    this.building.homeBedBeacon.visible = showHomeDriveBeacon;
    if (this.building.homeBedBeacon.visible) {
      this.building.homeBedArrow.position.y = 1.95 + Math.sin(elapsed * 4.2) * 0.14;
      this.building.homeBedArrow.rotation.y = elapsed * 2.2;
    }
    this.building.workParkingBeacon.visible =
      this.phase === 'playing' && this.driveHomePhase === 'drive-to-work';
    if (this.building.workParkingBeacon.visible) {
      this.building.workParkingArrow.position.y = 4.8 + Math.sin(elapsed * 3.8) * 0.3;
      this.building.workParkingArrow.rotation.y = elapsed * 1.8;
    }

    // 1. Continuous Moving Boulevard & Avenue Traffic (across expanded 8-lane highway X = -450..580)
    const pCarPos = this.building.playerCar.group.position;
    for (const tc of this.building.trafficCars) {
      if (this.omniGrabbedObj === tc.group) continue;
      let speedFactor = 1.0;
      if (this.drivingCar && tc.group.position.y <= 2.5) {
        if (Math.abs(tc.group.position.z - pCarPos.z) < 2.3) {
          const ahead = (pCarPos.x - tc.group.position.x) * tc.dir;
          if (ahead > 0 && ahead < 10.5) {
            speedFactor = Math.max(0, (ahead - 3.6) / 6.9);
          }
        }
      }
      const effSpeed = tc.speed * speedFactor;
      const moveX = tc.dir * effSpeed * delta;
      tc.group.position.x += moveX;
      if (tc.dir === 1 && tc.group.position.x > 580) {
        tc.group.position.x = -450;
      } else if (tc.dir === -1 && tc.group.position.x < -450) {
        tc.group.position.x = 580;
      }
      const wheelSpin = (effSpeed * delta) / 0.34;
      for (const w of tc.wheels) {
        w.rotation.x += wheelSpin;
      }
    }

    // 2. Restaurant Curbside Drop-Off Car State Machine
    const dc = this.building.dropOffCar;
    if (this.dropOffPhase === 'idle') {
      dc.hazardMat.emissiveIntensity = 0;
      return;
    }

    if (this.dropOffPhase === 'approaching') {
      const dist = this.dropOffTargetX - dc.group.position.x;
      if (dist <= 0.12) {
        dc.group.position.x = this.dropOffTargetX;
        this.dropOffSpeed = 0;
        this.dropOffPhase = 'stopped';
        this.dropOffTimer = 3.0;
        dc.brakeMat.emissiveIntensity = 3.2;
        if (!this.dropOffSpawned && this.phase === 'playing') {
          this.dropOffSpawned = true;
          for (let i = 0; i < this.dropOffSpawnCount; i++) {
            if (this.getCounterQueueCount() >= MAX_CUSTOMER_LINE) break;
            if (
              !this.unlimitedShiftMode &&
              this.shiftOrdersServed + this.getPendingShiftOrderCount() >= this.shiftOrderTarget
            ) {
              break;
            }
            const exitOrigin = new THREE.Vector3(
              dc.group.position.x - 0.45 + i * 0.9,
              0,
              13.05
            );
            this.spawnCustomer(
              undefined,
              exitOrigin,
              [
                new THREE.Vector3(exitOrigin.x * 0.4, 0, 10.8),
                new THREE.Vector3(-0.3, 0, 9.2),
              ],
              true
            );
          }
          this.showToast('VIP Rolls-Royce arrived outside Arbish Bites — suited guests heading inside!');
        }
      } else {
        const desiredSpeed = THREE.MathUtils.clamp(dist * 1.4, 1.4, 10.5);
        this.dropOffSpeed = THREE.MathUtils.damp(this.dropOffSpeed, desiredSpeed, 6, delta);
        dc.group.position.x += this.dropOffSpeed * delta;
        dc.brakeMat.emissiveIntensity = dist < 8.5 ? 3.0 : 1.4;
        dc.hazardMat.emissiveIntensity = 0;
        const spin = (this.dropOffSpeed * delta) / 0.34;
        for (const w of dc.wheels) w.rotation.x += spin;
      }
    } else if (this.dropOffPhase === 'stopped') {
      this.dropOffTimer -= delta;
      dc.brakeMat.emissiveIntensity = 3.2;
      dc.hazardMat.emissiveIntensity = Math.sin(elapsed * 9) > 0 ? 2.2 : 0.05;
      if (this.dropOffTimer <= 0) {
        this.dropOffPhase = 'departing';
        this.dropOffSpeed = 1.0;
      }
    } else if (this.dropOffPhase === 'departing') {
      dc.hazardMat.emissiveIntensity = 0;
      dc.brakeMat.emissiveIntensity = 1.4;
      this.dropOffSpeed = Math.min(11.5, this.dropOffSpeed + delta * 6.5);
      dc.group.position.x += this.dropOffSpeed * delta;
      const spin = (this.dropOffSpeed * delta) / 0.34;
      for (const w of dc.wheels) w.rotation.x += spin;
      if (dc.group.position.x > 74) {
        this.dropOffPhase = 'idle';
        this.dropOffSpeed = 0;
        dc.group.visible = false;
      }
    }
  }

  private pickUniqueCustomerName(): string {
    const used = new Set<string>();
    for (const c of this.customers) used.add(c.name);
    for (const o of this.onlineOrders) used.add(o.customerName);
    const available = CUSTOMER_NAMES.filter((n) => !used.has(n));
    const pool = available.length > 0 ? available : CUSTOMER_NAMES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private pickUniqueVipName(): string {
    const used = new Set<string>();
    for (const c of this.customers) {
      if (c.isVip) used.add(c.name);
    }
    const available = VIP_CUSTOMER_NAMES.filter((n) => !used.has(n));
    const pool = available.length > 0 ? available : VIP_CUSTOMER_NAMES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private getCounterQueueCount(): number {
    let count = 0;
    for (let i = 0; i < this.customers.length; i++) {
      const ph = this.customers[i].phase;
      if (ph === 'entering' || ph === 'queuing') count++;
    }
    return count;
  }

  private getCounterQueuePosition(queueIdx: number): THREE.Vector3 {
    const row = queueIdx % MAX_CUSTOMER_LINE;
    const col = Math.floor(queueIdx / MAX_CUSTOMER_LINE);
    return new THREE.Vector3(-2.45 + col * 0.65, 0, 1.55 + row * 0.68);
  }

  private rebalanceCounterQueue() {
    const queuers = this.customers.filter(
      (c) => c.phase === 'entering' || c.phase === 'queuing'
    );
    queuers.forEach((c, idx) => {
      const slotPos = this.getCounterQueuePosition(idx);
      if (c.waypoints.length > 0) {
        c.waypoints[c.waypoints.length - 1].copy(slotPos);
      } else {
        c.targetPos.copy(slotPos);
      }
    });
  }

  private rebalanceGroundPickupQueue() {
    const waiting = this.customers.filter(
      (c) => c.phase === 'waiting-food' && !c.seatSlot
    );
    waiting.forEach((c, idx) => {
      const slot = Math.max(0, Math.min(MAX_CUSTOMER_LINE - 1, idx));
      const slotPos = new THREE.Vector3(-1.15, 0, 1.55 + slot * 0.68);
      if (c.waypoints.length > 0) {
        c.waypoints[c.waypoints.length - 1].copy(slotPos);
      } else {
        c.targetPos.copy(slotPos);
      }
    });
  }

  private pickMultiFoodOrder(isKid: boolean, isFamily: boolean): MenuItemId[] {
    if (getPlayableVersionMeta(this.playableVersion).menuTier !== 'full') {
      return [this.pickOrderItem()];
    }
    if (isKid) {
      const mainItem = KID_MENU_POOL[Math.floor(Math.random() * 4)];
      const sideOrDrinkPool: MenuItemId[] = ['sun-top', 'soft-drink', 'loaded-fries', 'chicken-bites'];
      const secondItem = sideOrDrinkPool[Math.floor(Math.random() * sideOrDrinkPool.length)];
      return mainItem === secondItem ? [mainItem, 'sun-top'] : [mainItem, secondItem];
    }
    const primary = this.pickOrderItem();
    if (!isFamily && (this.shiftNumber < 2 || Math.random() > 0.18)) {
      return [primary];
    }
    const extraCount = isFamily ? (Math.random() < 0.35 ? 2 : 1) : 1;
    const items: MenuItemId[] = [primary];
    for (let k = 0; k < extraCount; k++) {
      const extra = ADULT_EXTRA_MENU_POOL[Math.floor(Math.random() * ADULT_EXTRA_MENU_POOL.length)];
      items.push(extra);
    }
    return items;
  }

  private spawnFamilyGroup(
    desiredCount = 3,
    spawnOrigin?: THREE.Vector3,
    extraWaypoints?: THREE.Vector3[]
  ): boolean {
    const available = MAX_CUSTOMER_LINE - this.getCounterQueueCount();
    const size = Math.max(2, Math.min(4, desiredCount, available));
    if (size < 2) {
      return this.spawnCustomer(undefined, spawnOrigin, extraWaypoints);
    }

    const familyGroupId = `fam-${++this.familySeq}`;
    const surname = FAMILY_SURNAMES[Math.floor(Math.random() * FAMILY_SURNAMES.length)];
    const familyLabel = `${surname} Family`;
    const parentCount = size >= 4 ? 2 : size === 3 && Math.random() < 0.5 ? 2 : 1;
    const kidCount = size - parentCount;

    let spawnedAny = false;
    for (let i = 0; i < parentCount; i++) {
      const offsetOrigin = spawnOrigin
        ? spawnOrigin.clone().add(new THREE.Vector3((i - 0.5) * 0.55, 0, i * 0.45))
        : undefined;
      const ok = this.spawnCustomer(undefined, offsetOrigin, extraWaypoints, false, {
        isKid: false,
        isFamily: true,
        familyGroupId,
        familyLabel,
      });
      if (ok) spawnedAny = true;
    }
    for (let k = 0; k < kidCount; k++) {
      const offsetOrigin = spawnOrigin
        ? spawnOrigin.clone().add(new THREE.Vector3((k + 0.4) * 0.52, 0, (parentCount + k) * 0.42))
        : undefined;
      const ok = this.spawnCustomer(undefined, offsetOrigin, extraWaypoints, false, {
        isKid: true,
        isFamily: true,
        familyGroupId,
        familyLabel,
      });
      if (ok) spawnedAny = true;
    }

    if (spawnedAny) {
      this.showToast(`${familyLabel} (${size} guests incl. kids) arrived for a big meal!`);
    }
    return spawnedAny;
  }

  private spawnBusinessmanDeal(): boolean {
    if (
      this.shift5BusinessmanSpawned ||
      this.phase !== 'playing' ||
      this.tutorialMode ||
      this.hasEarnedKidsMealCard()
    ) {
      return false;
    }
    this.shift5BusinessmanSpawned = true;
    const kidsMealBatch: MenuItemId[] = Array.from({ length: 10 }, () => 'kids-meal');
    const parkOrigin = new THREE.Vector3(-0.3, 0, 12.6);
    const ok = this.spawnCustomer('kids-meal', parkOrigin, [new THREE.Vector3(-0.3, 0, 9.2)], true, {
      bypassCap: true,
      isBusinessman: true,
      forcedItems: kidsMealBatch,
      dealRewardCredits: 200,
    });
    if (ok) {
      soundEngine.playOrderAccept();
      this.showToast(
        'Businessman Anas Azad arrived! Offer: Serve 10× Kids Meals for +200 Credits & the Kids Meal Card!'
      );
      this.emitHud(true);
    }
    return ok;
  }

  private isSheruCutsceneOrOfferActive(): boolean {
    return Boolean(
      this.sheruEntourage &&
        (this.sheruEntourage.phase === 'cutscene' ||
          this.sheruEntourage.phase === 'offer' ||
          this.sheruEntourage.phase === 'takeover-cutscene' ||
          this.sheruEntourage.phase === 'farewell-cutscene')
    );
  }

  private setRestaurantBrandMode(brand: 'arbish' | 'sheru') {
    if (!this.building) return;
    if (!this.arbishFacadeTex) {
      this.arbishFacadeTex = this.building.facadeSignMat.map;
      this.arbishFacadeEmissiveTex = this.building.facadeSignMat.emissiveMap;
      this.arbishBladeTex = this.building.bladeSignMat.map;
    }
    if (this.restaurantBrandMode === brand) return;
    this.restaurantBrandMode = brand;

    if (brand === 'sheru') {
      if (!this.sheruFacadeTex) {
        this.sheruFacadeTex = createSheruFacadeSignTexture(this.maxAnisotropy);
      }
      if (!this.sheruFacadeEmissiveTex) {
        this.sheruFacadeEmissiveTex = createSheruSignEmissiveTexture(this.maxAnisotropy);
      }
      if (!this.sheruBladeTex) {
        this.sheruBladeTex = createSheruBladeSignTexture(this.maxAnisotropy);
      }
      this.building.facadeSignMat.map = this.sheruFacadeTex;
      this.building.facadeSignMat.emissiveMap = this.sheruFacadeEmissiveTex;
      this.building.facadeSignMat.needsUpdate = true;
      this.building.bladeSignMat.map = this.sheruBladeTex;
      this.building.bladeSignMat.emissiveMap = this.sheruBladeTex;
      this.building.bladeSignMat.needsUpdate = true;

      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xfacc15);
        this.facadeBlueLight.color.setHex(0xf59e0b);
        this.facadeRedSpot.color.setHex(0xfacc15);
        this.facadeBlueSpot.color.setHex(0xf59e0b);
        this.building.exteriorRedGlowMat.emissive.setHex(0xfacc15);
        this.building.exteriorBlueGlowMat.emissive.setHex(0xf59e0b);
      }
    } else {
      if (this.arbishFacadeTex) {
        this.building.facadeSignMat.map = this.arbishFacadeTex;
        this.building.facadeSignMat.emissiveMap = this.arbishFacadeEmissiveTex;
        this.building.facadeSignMat.needsUpdate = true;
      }
      if (this.arbishBladeTex) {
        this.building.bladeSignMat.map = this.arbishBladeTex;
        this.building.bladeSignMat.emissiveMap = this.arbishBladeTex;
        this.building.bladeSignMat.needsUpdate = true;
      }
      if (!this.partyLights) {
        this.facadeRedLight.color.setHex(0xff1e1e);
        this.facadeBlueLight.color.setHex(0x3b68ff);
        this.facadeRedSpot.color.setHex(0xff2222);
        this.facadeBlueSpot.color.setHex(0x3b82f6);
        this.building.exteriorRedGlowMat.emissive.setHex(0xff2020);
        this.building.exteriorBlueGlowMat.emissive.setHex(0x2563eb);
      }
    }
  }

  private clearSheruEntourage() {
    if (!this.sheruEntourage) return;
    this.scene.remove(this.sheruEntourage.sheruRig.group);
    this.scene.remove(this.sheruEntourage.guardLeftRig.group);
    this.scene.remove(this.sheruEntourage.guardRightRig.group);
    this.sheruEntourage.sheruRig.disposeOutfitTextures?.();
    this.sheruEntourage.guardLeftRig.disposeOutfitTextures?.();
    this.sheruEntourage.guardRightRig.disposeOutfitTextures?.();
    this.sheruEntourage = null;
  }

  private clearSheruResident() {
    if (!this.sheruResident) return;
    this.scene.remove(this.sheruResident.sheruRig.group);
    this.scene.remove(this.sheruResident.guardLeftRig.group);
    this.scene.remove(this.sheruResident.guardRightRig.group);
    this.sheruResident.sheruRig.disposeOutfitTextures?.();
    this.sheruResident.guardLeftRig.disposeOutfitTextures?.();
    this.sheruResident.guardRightRig.disposeOutfitTextures?.();
    this.sheruResident = null;
  }

  private syncSheruResident() {
    if (!this.scene) return;
    if (!this.hasCompletedSheruBhaiDeal() || this.sheruEntourage) {
      this.clearSheruResident();
      return;
    }
    if (this.sheruResident) return;

    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const sheruRig = buildSheruBhaiRig(this.maxAnisotropy, isLight);
    const guardLeftRig = buildBodyguardRig('left', this.maxAnisotropy, isLight);
    const guardRightRig = buildBodyguardRig('right', this.maxAnisotropy, isLight);

    [sheruRig, guardLeftRig, guardRightRig].forEach((r) => {
      r.group.traverse((obj) => {
        if (obj.userData && 'interactive' in obj.userData) {
          delete obj.userData.interactive;
        }
      });
    });

    // Station Sheru Bhai inside behind the counter working side-by-side with you
    sheruRig.group.position.set(-0.35, 0, -1.65);
    sheruRig.group.rotation.y = 0;

    // Position his two bodyguards outside flanking the entrance doors (clear of doorway)
    guardLeftRig.group.position.set(-2.75, 0, 9.85);
    guardLeftRig.group.rotation.y = 0;
    guardRightRig.group.position.set(2.25, 0, 9.85);
    guardRightRig.group.rotation.y = 0;

    this.scene.add(sheruRig.group);
    this.scene.add(guardLeftRig.group);
    this.scene.add(guardRightRig.group);

    this.sheruResident = {
      sheruRig,
      guardLeftRig,
      guardRightRig,
      assistTimer: 2.5,
      serveCycle: 0,
      phase: Math.random() * Math.PI * 2,
    };
  }

  private updateSheruResident(delta: number, elapsed: number) {
    const res = this.sheruResident;
    if (!res) return;

    res.phase += delta * 2.8;
    const t = elapsed + res.phase * 0.15;
    const anasNearby =
      this.anasInspector &&
      this.anasInspector.rig.group.position.y < 1.35 &&
      Math.hypot(
        this.anasInspector.rig.group.position.x - res.sheruRig.group.position.x,
        this.anasInspector.rig.group.position.z - res.sheruRig.group.position.z
      ) <= 7.5;

    if (anasNearby && this.anasInspector) {
      const aPos = this.anasInspector.rig.group.position;
      res.sheruRig.group.rotation.y = Math.atan2(
        aPos.x - res.sheruRig.group.position.x,
        aPos.z - res.sheruRig.group.position.z
      );
      this.animateSheruWalkingPose(res.sheruRig, 0, 0, elapsed, 'sheru-shades');
      res.sheruRig.headGroup.rotation.x = 0.14;
    } else {
      // Patrol smoothly behind the front counter and prep pass
      const walkWave = Math.sin(elapsed * 0.55);
      res.sheruRig.group.position.x = -0.55 + walkWave * 0.72;
      res.sheruRig.group.position.z = -1.55 + Math.cos(elapsed * 0.42) * 0.35;
      res.sheruRig.group.rotation.y = Math.sin(elapsed * 0.45) * 0.48;

      const pausePose = Math.sin(elapsed * 0.7) > 0.72;
      if (pausePose) {
        this.animateSheruWalkingPose(res.sheruRig, 0, 0, elapsed, 'sheru-shades');
      } else {
        res.sheruRig.leftArmPivot.rotation.x = -0.38 + Math.sin(res.phase * 1.1) * 0.24;
        res.sheruRig.rightArmPivot.rotation.x = -0.38 + Math.cos(res.phase * 1.2) * 0.26;
        res.sheruRig.leftArmPivot.rotation.z = 0.08;
        res.sheruRig.rightArmPivot.rotation.z = -0.08;
        res.sheruRig.leftLegPivot.rotation.x = Math.sin(elapsed * 2.8) * 0.14;
        res.sheruRig.rightLegPivot.rotation.x = -Math.sin(elapsed * 2.8) * 0.14;
        res.sheruRig.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.22;
        res.sheruRig.headGroup.rotation.x = 0.04;
      }
    }

    this.animateSheruWalkingPose(res.guardLeftRig, 0, 1.1, t, 'guard-stance');
    this.animateSheruWalkingPose(res.guardRightRig, 0, 2.5, t, 'guard-stance');

    if (
      this.phase !== 'playing' ||
      this.tutorialMode ||
      this.shiftDepartureReady ||
      this.driveHomePhase !== 'none'
    ) {
      return;
    }

    // Active Co-Boss Assist: Sheru Bhai works alongside you helping take & serve orders
    res.assistTimer -= delta;
    if (res.assistTimer <= 0) {
      res.assistTimer = 5.4;
      res.serveCycle += 1;

      const queuing = this.customers.find(
        (c) => c.phase === 'queuing' && c.patience < c.maxPatience - 1.0
      );
      if (queuing) {
        this.takeCustomerOrder(queuing);
        this.emitHud(true);
        return;
      }

      const pendingApp = this.onlineOrders.find(
        (o) => o.status === 'pending' && o.patience < o.maxPatience - 1.0
      );
      if (pendingApp) {
        this.acceptOnlineOrder(pendingApp);
        this.emitHud(true);
        return;
      }

      if (res.serveCycle % 2 === 0) {
        const waiting = this.customers.find(
          (c) => c.phase === 'waiting-food' || c.phase === 'walking-seat'
        );
        if (waiting) {
          this.autoFulfillWalkInOrder(waiting);
          return;
        }
        const acceptedIdx = this.onlineOrders.findIndex((o) => o.status === 'accepted');
        if (acceptedIdx !== -1) {
          this.autoDispatchOnlineOrder(acceptedIdx);
        }
      }
    }
  }

  public triggerSheruBhaiEvent(force = false): boolean {
    if (this.careerStats.sheruBhaiDeparted) {
      if (force) {
        this.showToast('Sheru Bhai left Arbish Bites — there is no Sheru Bhai anymore.');
      }
      return false;
    }
    if (this.phase !== 'playing') {
      return false;
    }
    if (!force && (this.tutorialMode || this.hasCompletedSheruBhaiDeal())) {
      return false;
    }
    if (this.sheruEntourage) {
      if (!force) return true;
      this.clearSheruEntourage();
    }
    this.clearSheruResident();
    this.sheruShift25Spawned = true;
    this.sheruShift25DelayTimer = 0;

    // Exit driving/boarding states safely if active when Shift 25 VIP arrives
    if (this.drivingCar) {
      this.resetPlayerBlueCar(false);
      this.jumpToStation('counter');
    }
    this.boardingCarTimer = 0;

    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const sheruRig = buildSheruBhaiRig(this.maxAnisotropy, isLight);
    const guardLeftRig = buildBodyguardRig('left', this.maxAnisotropy, isLight);
    const guardRightRig = buildBodyguardRig('right', this.maxAnisotropy, isLight);

    sheruRig.group.position.set(-0.3, 0, 14.6);
    guardLeftRig.group.position.set(-1.18, 0, 15.25);
    guardRightRig.group.position.set(0.58, 0, 15.25);

    sheruRig.group.rotation.y = Math.PI;
    guardLeftRig.group.rotation.y = Math.PI;
    guardRightRig.group.rotation.y = Math.PI;

    this.scene.add(sheruRig.group);
    this.scene.add(guardLeftRig.group);
    this.scene.add(guardRightRig.group);

    this.sheruEntourage = {
      sheruRig,
      guardLeftRig,
      guardRightRig,
      phase: 'cutscene',
      cutsceneTimer: 0,
      cutsceneStep: 0,
      decision: 'pending',
      songActive: true,
      doorTriggered: false,
      exitTimer: 0,
    };

    // Pause procedural music so Sheru Bhai's song takes over seamlessly
    soundEngine.stopMusic();
    soundEngine.playSheruEntrance();
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    this.keys = {};
    this.cruiseWalk = false;
    this.showToast('Sheru Bhai & his bodyguards have arrived with a 10,000 Arban Tarban Dollar offer!');
    this.emitHud(true);
    return true;
  }

  public skipSheruBhaiCutscene() {
    if (!this.sheruEntourage) return;
    if (this.sheruEntourage.phase === 'cutscene') {
      this.sheruEntourage.cutsceneTimer = 8.0;
      this.sheruEntourage.cutsceneStep = 2;
      this.sheruEntourage.phase = 'offer';
      this.sheruEntourage.sheruRig.group.position.set(-0.3, 0, 2.35);
      this.sheruEntourage.guardLeftRig.group.position.set(-1.24, 0, 2.95);
      this.sheruEntourage.guardRightRig.group.position.set(0.64, 0, 2.95);
      this.sheruEntourage.sheruRig.group.rotation.y = Math.PI;
      this.sheruEntourage.guardLeftRig.group.rotation.y = Math.PI;
      this.sheruEntourage.guardRightRig.group.rotation.y = Math.PI;
      this.emitHud(true);
    } else if (this.sheruEntourage.phase === 'takeover-cutscene') {
      this.completeSheruTakeover();
    } else if (this.sheruEntourage.phase === 'farewell-cutscene') {
      this.completeSheruFarewell();
    }
  }

  public triggerSheruFarewellCutscene(force = true): boolean {
    if (this.sheruEntourage?.phase === 'farewell-cutscene') {
      return true;
    }
    if (!force && this.careerStats.sheruBhaiDeparted) {
      return false;
    }
    if (this.sheruEntourage) {
      this.clearSheruEntourage();
    }
    this.clearSheruResident();

    this.sheruFarewellOriginPhase =
      this.phase === 'title'
        ? 'title'
        : this.phase === 'shift-end'
          ? 'shift-end'
          : null;
    if (this.phase !== 'playing') {
      this.phase = 'playing';
    }
    if (this.drivingCar) {
      this.resetPlayerBlueCar(false);
      this.jumpToStation('counter');
    }
    this.boardingCarTimer = 0;

    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const sheruRig = buildSheruBhaiRig(this.maxAnisotropy, isLight);
    const guardLeftRig = buildBodyguardRig('left', this.maxAnisotropy, isLight);
    const guardRightRig = buildBodyguardRig('right', this.maxAnisotropy, isLight);

    sheruRig.group.position.set(-0.3, 0, 1.65);
    sheruRig.group.rotation.y = Math.PI;
    guardLeftRig.group.position.set(-2.35, 0, 10.1);
    guardLeftRig.group.rotation.y = 0;
    guardRightRig.group.position.set(1.75, 0, 10.1);
    guardRightRig.group.rotation.y = 0;

    this.scene.add(sheruRig.group);
    this.scene.add(guardLeftRig.group);
    this.scene.add(guardRightRig.group);

    this.sheruEntourage = {
      sheruRig,
      guardLeftRig,
      guardRightRig,
      phase: 'farewell-cutscene',
      cutsceneTimer: 0,
      cutsceneStep: 0,
      decision: 'declined',
      songActive: false,
      doorTriggered: false,
      exitTimer: 0,
    };

    soundEngine.stopMusic();
    soundEngine.playOrderAccept();
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    this.keys = {};
    this.cruiseWalk = false;
    this.showToast('Farewell cutscene: Sheru Bhai is leaving Arbish Bites forever.');
    this.emitHud(true);
    return true;
  }

  private completeSheruFarewell() {
    if (!this.sheruEntourage) return;
    this.clearSheruEntourage();
    this.clearSheruResident();

    this.soldToSheruBhai = false;
    this.sheruShift25Spawned = true;
    this.sheruShift25DelayTimer = 0;
    this.sheruTakeoverFlashTimer = 0;
    this.careerStats.sheruBhaiDeparted = true;
    this.saveCareerStats();

    expireSheruThemePass();
    if (this.gameSettings.festivalTheme === 'sheru') {
      this.gameSettings = { ...this.gameSettings, festivalTheme: 'normal' };
      saveGameSettings(this.gameSettings);
    }
    this.applyFestivalTheme(this.gameSettings.festivalTheme, false);
    this.setRestaurantBrandMode('arbish');
    this.onThemeChangeCallback?.(this.gameSettings.festivalTheme);

    const originPhase = this.sheruFarewellOriginPhase;
    this.sheruFarewellOriginPhase = null;

    if (originPhase === 'title') {
      this.returnToTitleLobby();
    } else if (originPhase === 'shift-end') {
      this.phase = 'shift-end';
    } else {
      this.jumpToStation('counter');
      soundEngine.startMusic();
    }

    soundEngine.playDoorChime({ x: -0.3, y: 1.5, z: 8.2 });
    this.showToast('Sheru Bhai has left Arbish Bites — there is no Sheru Bhai anymore!');
    this.emitHud(true);
  }

  public acceptSheruBhaiDeal() {
    if (this.phase !== 'playing' || !this.sheruEntourage) return;
    if (
      this.sheruEntourage.phase !== 'cutscene' &&
      this.sheruEntourage.phase !== 'offer'
    ) {
      return;
    }

    this.sheruEntourage.decision = 'accepted';
    this.sheruEntourage.phase = 'takeover-cutscene';
    this.sheruEntourage.cutsceneTimer = 0;
    this.sheruEntourage.cutsceneStep = 0;
    this.sheruEntourage.songActive = true;
    this.sheruEntourage.doorTriggered = false;
    this.sheruTakeoverFlashTimer = 0;

    soundEngine.playCashRegister({ x: -0.3, y: 1.2, z: 0.4 });
    this.showToast('Deal accepted! Watch Sheru Bhai rebrand Arbish Bites into SHERU BITES!');
    this.emitHud(true);
  }

  private completeSheruTakeover() {
    if (this.phase !== 'playing' || !this.sheruEntourage) return;
    if (this.sheruEntourage.phase === 'accepted-exiting') return;

    this.setRestaurantBrandMode('sheru');
    this.sheruEntourage.phase = 'accepted-exiting';
    this.sheruEntourage.cutsceneTimer = 7.8;
    this.sheruEntourage.cutsceneStep = 2;
    this.sheruEntourage.songActive = false;
    this.sheruEntourage.sheruRig.group.position.set(-0.3, 0, 12.1);
    this.sheruEntourage.guardLeftRig.group.position.set(-1.32, 0, 12.6);
    this.sheruEntourage.guardRightRig.group.position.set(0.72, 0, 12.6);
    this.sheruEntourage.sheruRig.group.rotation.y = 0;
    this.sheruEntourage.guardLeftRig.group.rotation.y = 0;
    this.sheruEntourage.guardRightRig.group.rotation.y = 0;

    this.money = Number((this.money + SHERU_BHAI_OFFER_AMOUNT).toFixed(2));
    this.soldToSheruBhai = true;
    this.careerStats.sheruBhaiDealsAccepted =
      (this.careerStats.sheruBhaiDealsAccepted ?? 0) + 1;
    this.addCreditsInternal(250, true);
    this.recordCareerMoney(SHERU_BHAI_OFFER_AMOUNT);

    // Selling the restaurant to Sheru Bhai restarts shift progression from Shift 1 in SHERU BITES
    this.careerStats.highestShiftReached = 1;
    this.pendingNextShiftNumber = 1;
    this.pendingNextUnlimited = false;
    this.saveCareerStats();

    // Switch entire restaurant, workers, and UI theme to Sheru Bhai ('sheru') for its 1-day exclusive window
    if (activateSheruThemePass()) {
      this.gameSettings = { ...this.gameSettings, festivalTheme: 'sheru' };
      saveGameSettings(this.gameSettings);
      this.applyFestivalTheme('sheru', false);
      this.onThemeChangeCallback?.('sheru');
    }

    soundEngine.playChallengeWin();
    this.finishCurrentShift('quota');
  }

  public declineSheruBhaiDeal() {
    if (this.phase !== 'playing' || !this.sheruEntourage) return;
    if (
      this.sheruEntourage.phase !== 'cutscene' &&
      this.sheruEntourage.phase !== 'offer'
    ) {
      return;
    }

    this.sheruEntourage.decision = 'declined';
    this.sheruEntourage.phase = 'declined-exiting';
    this.sheruEntourage.songActive = false;
    this.sheruEntourage.exitTimer = 0;

    soundEngine.playOrderAccept();
    soundEngine.startMusic();
    this.jumpToStation('counter');
    this.showToast('You declined Sheru Bhai — Arbish Bites stays yours! Finish Shift 25!');
    this.emitHud(true);
  }

  private animateSheruWalkingPose(
    rig: CustomerRig,
    walkSpeed: number,
    phaseOffset: number,
    elapsed: number,
    poseMode: 'walk' | 'sheru-shades' | 'guard-stance'
  ) {
    if (poseMode === 'walk') {
      const swing = Math.sin(elapsed * 8.2 + phaseOffset) * 0.56 * Math.min(1, walkSpeed);
      rig.leftLegPivot.rotation.x = swing;
      rig.rightLegPivot.rotation.x = -swing;
      rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.65);
      rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.65);
      rig.leftArmPivot.rotation.x = -swing * 0.72;
      rig.rightArmPivot.rotation.x = swing * 0.72;
      rig.leftArmPivot.rotation.z = 0.08;
      rig.rightArmPivot.rotation.z = -0.08;
      rig.group.position.y = Math.abs(Math.sin(elapsed * 8.2 + phaseOffset)) * 0.032;
    } else if (poseMode === 'sheru-shades') {
      rig.leftLegPivot.rotation.x = 0.04;
      rig.rightLegPivot.rotation.x = -0.05;
      rig.leftKneePivot.rotation.x = 0.04;
      rig.rightKneePivot.rotation.x = 0.04;
      // Right arm (local -X, leftArmPivot) raised to lightly hold aviator sunglasses like his portrait
      rig.leftArmPivot.rotation.x = -2.02 + Math.sin(elapsed * 2.2) * 0.04;
      rig.leftArmPivot.rotation.z = 0.34;
      // Left arm (local +X, rightArmPivot) relaxed at side displaying luxury gold watch
      rig.rightArmPivot.rotation.x = -0.08;
      rig.rightArmPivot.rotation.z = -0.14;
      rig.group.position.y = Math.sin(elapsed * 2.0) * 0.008;
      rig.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.07;
      rig.headGroup.rotation.x = -0.04;
    } else {
      // Imposing Secret-Service bodyguard counter stance
      rig.leftLegPivot.rotation.x = 0;
      rig.rightLegPivot.rotation.x = 0;
      rig.leftKneePivot.rotation.x = 0.03;
      rig.rightKneePivot.rotation.x = 0.03;
      rig.leftArmPivot.rotation.x = -0.42;
      rig.leftArmPivot.rotation.z = 0.24;
      rig.rightArmPivot.rotation.x = -0.42;
      rig.rightArmPivot.rotation.z = -0.24;
      rig.group.position.y = 0;
      rig.headGroup.rotation.y = Math.sin(elapsed * 0.9 + phaseOffset) * 0.14;
    }
  }

  private updateSheruBhai(delta: number, elapsed: number) {
    if (this.phase !== 'playing') return;

    if (
      getPlayableVersionMeta(this.playableVersion).allowBossEvents &&
      this.shiftNumber === 25 &&
      !this.tutorialMode &&
      !this.sheruShift25Spawned &&
      !this.hasCompletedSheruBhaiDeal() &&
      !this.careerStats.sheruBhaiDeparted &&
      this.sheruShift25DelayTimer > 0 &&
      !this.shiftDepartureReady &&
      this.driveHomePhase === 'none'
    ) {
      this.sheruShift25DelayTimer -= delta;
      if (this.sheruShift25DelayTimer <= 0) {
        this.triggerSheruBhaiEvent();
      }
    }

    const ent = this.sheruEntourage;
    if (!ent) return;

    const lerpPos = (
      rig: CustomerRig,
      ax: number,
      az: number,
      bx: number,
      bz: number,
      alpha: number
    ) => {
      const clamped = THREE.MathUtils.clamp(alpha, 0, 1);
      const smooth = clamped * clamped * (3 - 2 * clamped);
      rig.group.position.x = THREE.MathUtils.lerp(ax, bx, smooth);
      rig.group.position.z = THREE.MathUtils.lerp(az, bz, smooth);
    };

    if (ent.phase === 'cutscene') {
      ent.cutsceneTimer += delta;
      const t = ent.cutsceneTimer;
      const step = t < 2.8 ? 0 : t < 5.6 ? 1 : 2;
      ent.cutsceneStep = step;

      if (t < 2.8) {
        const p = t / 2.8;
        lerpPos(ent.sheruRig, -0.3, 14.6, -0.3, 8.65, p);
        lerpPos(ent.guardLeftRig, -1.18, 15.25, -0.78, 9.45, p);
        lerpPos(ent.guardRightRig, 0.58, 15.25, 0.18, 9.45, p);
        ent.sheruRig.group.rotation.y = Math.PI;
        ent.guardLeftRig.group.rotation.y = Math.PI;
        ent.guardRightRig.group.rotation.y = Math.PI;
        this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardLeftRig, 1, 1.2, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardRightRig, 1, 2.4, elapsed, 'walk');

        if (!ent.doorTriggered && ent.sheruRig.group.position.z <= 10.6) {
          ent.doorTriggered = true;
          this.doorOpenAmount = Math.max(this.doorOpenAmount, 2.2);
          soundEngine.playDoorChime({ x: -0.3, y: 1.5, z: 8.2 });
        }
      } else if (t < 5.6) {
        const p = (t - 2.8) / 2.8;
        this.doorOpenAmount = Math.max(this.doorOpenAmount, 1.2);
        lerpPos(ent.sheruRig, -0.3, 8.65, -0.3, 2.35, p);
        lerpPos(ent.guardLeftRig, -0.78, 9.45, -1.24, 2.95, p);
        lerpPos(ent.guardRightRig, 0.18, 9.45, 0.64, 2.95, p);
        ent.sheruRig.group.rotation.y = Math.PI;
        ent.guardLeftRig.group.rotation.y = Math.PI;
        ent.guardRightRig.group.rotation.y = Math.PI;
        this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardLeftRig, 1, 1.2, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardRightRig, 1, 2.4, elapsed, 'walk');
      } else {
        ent.sheruRig.group.position.set(-0.3, 0, 2.35);
        ent.guardLeftRig.group.position.set(-1.24, 0, 2.95);
        ent.guardRightRig.group.position.set(0.64, 0, 2.95);
        ent.sheruRig.group.rotation.y = Math.PI;
        ent.guardLeftRig.group.rotation.y = Math.PI;
        ent.guardRightRig.group.rotation.y = Math.PI;
        this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'sheru-shades');
        this.animateSheruWalkingPose(ent.guardLeftRig, 0, 1.1, elapsed, 'guard-stance');
        this.animateSheruWalkingPose(ent.guardRightRig, 0, 2.5, elapsed, 'guard-stance');
      }

      if (t >= 8.0) {
        ent.phase = 'offer';
        this.emitHud(true);
      } else {
        this.emitHud(false);
      }
    } else if (ent.phase === 'offer') {
      ent.sheruRig.group.position.set(-0.3, 0, 2.35);
      ent.guardLeftRig.group.position.set(-1.24, 0, 2.95);
      ent.guardRightRig.group.position.set(0.64, 0, 2.95);
      ent.sheruRig.group.rotation.y = Math.PI;
      ent.guardLeftRig.group.rotation.y = Math.PI;
      ent.guardRightRig.group.rotation.y = Math.PI;
      this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'sheru-shades');
      this.animateSheruWalkingPose(ent.guardLeftRig, 0, 1.1, elapsed, 'guard-stance');
      this.animateSheruWalkingPose(ent.guardRightRig, 0, 2.5, elapsed, 'guard-stance');
    } else if (ent.phase === 'takeover-cutscene') {
      ent.cutsceneTimer += delta;
      const t = ent.cutsceneTimer;
      ent.cutsceneStep = t < 2.5 ? 0 : t < 5.2 ? 1 : 2;

      if (t < 2.5) {
        // Walk from counter back outside onto the plaza facing the camera
        const p = t / 2.5;
        lerpPos(ent.sheruRig, -0.3, 2.35, -0.3, 12.1, p);
        lerpPos(ent.guardLeftRig, -1.24, 2.95, -1.32, 12.6, p);
        lerpPos(ent.guardRightRig, 0.64, 2.95, 0.72, 12.6, p);
        ent.sheruRig.group.rotation.y = 0;
        ent.guardLeftRig.group.rotation.y = 0;
        ent.guardRightRig.group.rotation.y = 0;
        if (ent.sheruRig.group.position.z > 6.4 && ent.sheruRig.group.position.z < 10.8) {
          this.doorOpenAmount = Math.max(this.doorOpenAmount, 2.2);
          if (!ent.doorTriggered) {
            ent.doorTriggered = true;
            soundEngine.playDoorChime({ x: -0.3, y: 1.5, z: 8.2 });
          }
        }
        this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardLeftRig, 1, 1.2, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardRightRig, 1, 2.4, elapsed, 'walk');
      } else {
        ent.sheruRig.group.position.set(-0.3, 0, 12.1);
        ent.guardLeftRig.group.position.set(-1.32, 0, 12.6);
        ent.guardRightRig.group.position.set(0.72, 0, 12.6);
        ent.sheruRig.group.rotation.y = 0;
        ent.guardLeftRig.group.rotation.y = 0;
        ent.guardRightRig.group.rotation.y = 0;

        if (t < 5.2) {
          // Dramatic gesture up at the fascia sign while switching ARBISH BITES -> SHERU BITES
          this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'guard-stance');
          ent.sheruRig.leftArmPivot.rotation.x = -2.45 + Math.sin(elapsed * 4.5) * 0.06;
          ent.sheruRig.leftArmPivot.rotation.z = 0.28;
          ent.sheruRig.rightArmPivot.rotation.x = -0.12;
          ent.sheruRig.rightArmPivot.rotation.z = -0.14;
          ent.sheruRig.headGroup.rotation.x = -0.18;
          ent.sheruRig.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.08;
        } else {
          this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'sheru-shades');
        }
        this.animateSheruWalkingPose(ent.guardLeftRig, 0, 1.1, elapsed, 'guard-stance');
        this.animateSheruWalkingPose(ent.guardRightRig, 0, 2.5, elapsed, 'guard-stance');

        if (t >= 2.95 && this.restaurantBrandMode !== 'sheru') {
          this.setRestaurantBrandMode('sheru');
          this.sheruTakeoverFlashTimer = 1.15;
          soundEngine.playSheruEntrance();
          soundEngine.playChallengeWin();
        }
      }

      if (t >= 7.8) {
        this.completeSheruTakeover();
      } else {
        this.emitHud(false);
      }
    } else if (ent.phase === 'farewell-cutscene') {
      ent.cutsceneTimer += delta;
      const t = ent.cutsceneTimer;
      ent.cutsceneStep = t < 2.6 ? 0 : t < 5.6 ? 1 : 2;

      if (t < 2.6) {
        // Interior counter farewell pose, then turns toward the front exit doors
        ent.sheruRig.group.position.set(-0.3, 0, 1.65);
        ent.sheruRig.group.rotation.y = t < 1.9 ? Math.PI : THREE.MathUtils.lerp(Math.PI, 0, (t - 1.9) / 0.7);
        this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'sheru-shades');

        ent.guardLeftRig.group.position.set(-2.35, 0, 10.1);
        ent.guardRightRig.group.position.set(1.75, 0, 10.1);
        ent.guardLeftRig.group.rotation.y = 0;
        ent.guardRightRig.group.rotation.y = 0;
        this.animateSheruWalkingPose(ent.guardLeftRig, 0, 1.1, elapsed, 'guard-stance');
        this.animateSheruWalkingPose(ent.guardRightRig, 0, 2.5, elapsed, 'guard-stance');
      } else if (t < 5.6) {
        // Walk outside onto plaza & restore ARBISH BITES sign while flanked by bodyguards
        const p = (t - 2.6) / 3.0;
        const walkP = Math.min(1, p / 0.68);
        lerpPos(ent.sheruRig, -0.3, 1.65, -0.3, 12.1, walkP);
        lerpPos(ent.guardLeftRig, -2.35, 10.1, -1.35, 12.4, walkP);
        lerpPos(ent.guardRightRig, 1.75, 10.1, 0.75, 12.4, walkP);
        ent.sheruRig.group.rotation.y = 0;
        ent.guardLeftRig.group.rotation.y = 0;
        ent.guardRightRig.group.rotation.y = 0;

        if (ent.sheruRig.group.position.z > 6.2 && ent.sheruRig.group.position.z < 10.8) {
          this.doorOpenAmount = Math.max(this.doorOpenAmount, 2.2);
          if (!ent.doorTriggered) {
            ent.doorTriggered = true;
            soundEngine.playDoorChime({ x: -0.3, y: 1.5, z: 8.2 });
          }
        }

        if (walkP < 1) {
          this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
          this.animateSheruWalkingPose(ent.guardLeftRig, 0.7, 1.2, elapsed, 'walk');
          this.animateSheruWalkingPose(ent.guardRightRig, 0.7, 2.4, elapsed, 'walk');
        } else {
          this.animateSheruWalkingPose(ent.sheruRig, 0, 0, elapsed, 'sheru-shades');
          this.animateSheruWalkingPose(ent.guardLeftRig, 0, 1.1, elapsed, 'guard-stance');
          this.animateSheruWalkingPose(ent.guardRightRig, 0, 2.5, elapsed, 'guard-stance');
        }

        if (t >= 4.2 && (this.restaurantBrandMode !== 'arbish' || this.gameSettings.festivalTheme === 'sheru')) {
          this.setRestaurantBrandMode('arbish');
          if (this.gameSettings.festivalTheme === 'sheru') {
            this.gameSettings = { ...this.gameSettings, festivalTheme: 'normal' };
            saveGameSettings(this.gameSettings);
            this.applyFestivalTheme('normal', false);
            this.onThemeChangeCallback?.('normal');
          }
          expireSheruThemePass();
          soundEngine.playOrderAccept();
        }
      } else {
        // March East together down Makkah Boulevard until gone forever
        const p = Math.min(1, (t - 5.6) / 2.8);
        lerpPos(ent.sheruRig, -0.3, 12.1, 20.5, 13.8, p);
        lerpPos(ent.guardLeftRig, -1.35, 12.4, 19.2, 13.4, p);
        lerpPos(ent.guardRightRig, 0.75, 12.4, 21.6, 14.3, p);
        ent.sheruRig.group.rotation.y = Math.PI * 0.5;
        ent.guardLeftRig.group.rotation.y = Math.PI * 0.5;
        ent.guardRightRig.group.rotation.y = Math.PI * 0.5;
        this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardLeftRig, 1, 1.2, elapsed, 'walk');
        this.animateSheruWalkingPose(ent.guardRightRig, 1, 2.4, elapsed, 'walk');
      }

      if (t >= 8.4) {
        this.completeSheruFarewell();
      } else {
        this.emitHud(false);
      }
    } else if (ent.phase === 'declined-exiting') {
      ent.exitTimer += delta;
      const p = ent.exitTimer / 4.2;
      if (p < 0.52) {
        const sub = p / 0.52;
        lerpPos(ent.sheruRig, -0.3, 2.35, -0.3, 8.6, sub);
        lerpPos(ent.guardLeftRig, -1.24, 2.95, -0.78, 9.2, sub);
        lerpPos(ent.guardRightRig, 0.64, 2.95, 0.18, 9.2, sub);
      } else {
        const sub = (p - 0.52) / 0.48;
        lerpPos(ent.sheruRig, -0.3, 8.6, -0.3, 16.5, sub);
        lerpPos(ent.guardLeftRig, -0.78, 9.2, -1.25, 17.2, sub);
        lerpPos(ent.guardRightRig, 0.18, 9.2, 0.65, 17.2, sub);
      }
      if (ent.sheruRig.group.position.z > 6.5 && ent.sheruRig.group.position.z < 10.5) {
        this.doorOpenAmount = Math.max(this.doorOpenAmount, 1.4);
      }
      ent.sheruRig.group.rotation.y = 0;
      ent.guardLeftRig.group.rotation.y = 0;
      ent.guardRightRig.group.rotation.y = 0;
      this.animateSheruWalkingPose(ent.sheruRig, 1, 0, elapsed, 'walk');
      this.animateSheruWalkingPose(ent.guardLeftRig, 1, 1.2, elapsed, 'walk');
      this.animateSheruWalkingPose(ent.guardRightRig, 1, 2.4, elapsed, 'walk');

      if (p >= 1.0) {
        this.clearSheruEntourage();
        this.syncSheruResident();
        this.emitHud(true);
      }
    }
  }

  private clearAnasInspector() {
    if (!this.anasInspector) return;
    this.scene.remove(this.anasInspector.rig.group);
    this.anasInspector.rig.disposeOutfitTextures?.();
    this.anasInspector = null;
  }

  private computeAnasInspectionScore(): {
    behaviorScore: number;
    streakScore: number;
    ownerRating: number;
    grade: 'S' | 'A' | 'B' | 'C' | 'D';
    rewardSar: number;
    rewardCredits: number;
    activeMessesAtCheck: number;
    ordersMissed: number;
    bestStreak: number;
    dailyStreak: number;
    avgAccuracy: number;
  } {
    const avgAccuracy =
      this.accuracyCount > 0 ? Math.round(this.accuracySum / this.accuracyCount) : 100;
    const reviewAvg =
      this.reviewStarsCount > 0 ? this.reviewStarsSum / this.reviewStarsCount : this.rating;
    const activeMessesAtCheck = this.tableMesses.length + this.floorMesses.length;
    const missPenalty = Math.min(35, this.ordersMissed * 6);
    const messPenalty = Math.min(25, this.tableMesses.length * 4 + this.floorMesses.length * 2);
    const cleanBonus = Math.min(12, this.shiftCleanupsCount * 2);
    const behaviorScore = THREE.MathUtils.clamp(
      Math.round(avgAccuracy * 0.45 + (reviewAvg / 5) * 55 - missPenalty - messPenalty + cleanBonus),
      15,
      100
    );

    const bestOrderStreak = Math.max(this.streak, this.bestStreak);
    const dailyStreak = Math.max(0, this.careerStats.dailyStreak ?? 0);
    const orderStreakPts = Math.min(72, bestOrderStreak * 4.5);
    const dailyStreakPts = Math.min(28, dailyStreak * 4);
    const streakScore = THREE.MathUtils.clamp(
      Math.round(Math.max(20, orderStreakPts + dailyStreakPts)),
      15,
      100
    );

    const combined = behaviorScore * 0.6 + streakScore * 0.4;
    const ownerRating = THREE.MathUtils.clamp(
      Number((1 + (combined / 100) * 4).toFixed(1)),
      1.0,
      5.0
    );

    let grade: 'S' | 'A' | 'B' | 'C' | 'D' = 'B';
    let rewardSar = 150;
    let rewardCredits = 40;
    if (combined >= 88) {
      grade = 'S';
      rewardSar = 500;
      rewardCredits = 120;
    } else if (combined >= 74) {
      grade = 'A';
      rewardSar = 300;
      rewardCredits = 75;
    } else if (combined >= 58) {
      grade = 'B';
      rewardSar = 150;
      rewardCredits = 40;
    } else if (combined >= 42) {
      grade = 'C';
      rewardSar = 60;
      rewardCredits = 15;
    } else {
      grade = 'D';
      rewardSar = 0;
      rewardCredits = 0;
    }

    return {
      behaviorScore,
      streakScore,
      ownerRating,
      grade,
      rewardSar,
      rewardCredits,
      activeMessesAtCheck,
      ordersMissed: this.ordersMissed,
      bestStreak: bestOrderStreak,
      dailyStreak,
      avgAccuracy,
    };
  }

  public startAnasInspection(
    shiftMilestone: number,
    pendingDepartureReason: 'quota' | 'time' | null = null
  ) {
    if (this.phase !== 'playing') return;
    this.clearAnasInspector();
    this.anasStaffGreetNotified = false;
    this.lastAnasInspectionShift = shiftMilestone;
    const isLight =
      this.isMobileDevice || this.isSoftwareGl || this.graphicsQuality === 'performance';
    const rig = buildAnasAzadOwnerRig(this.maxAnisotropy, isLight);
    rig.group.position.set(-0.3, 0, 11.4);
    rig.group.rotation.y = Math.PI;
    this.scene.add(rig.group);

    const waypoints: Array<{
      x: number;
      y: number;
      z: number;
      checkpointId: AnasInspectionCheckpointId;
      pause?: number;
    }> = [
      // 1. Front entrance & Floor 1 lobby
      { x: -0.3, y: 0, z: 8.2, checkpointId: 'entrance' },
      { x: -0.3, y: 0, z: 4.85, checkpointId: 'dining-f1', pause: 0.65 },
      { x: 2.3, y: 0, z: 4.85, checkpointId: 'dining-f1' },
      // 2. Climb stairs & inspect 2nd floor dining lounge
      { x: 3.85, y: 0, z: 4.85, checkpointId: 'dining-f2' },
      { x: 3.85, y: 4.25, z: 0.45, checkpointId: 'dining-f2' },
      { x: 2.1, y: 4.25, z: 0.15, checkpointId: 'dining-f2' },
      { x: -0.85, y: 4.25, z: -2.4, checkpointId: 'dining-f2', pause: 0.7 },
      { x: -0.85, y: 4.25, z: -5.5, checkpointId: 'dining-f2', pause: 0.7 },
      { x: 2.1, y: 4.25, z: 0.15, checkpointId: 'dining-f2' },
      { x: 3.85, y: 4.25, z: 0.45, checkpointId: 'dining-f2' },
      { x: 3.85, y: 0, z: 4.85, checkpointId: 'dining-f2' },
      // 3. Staff counter gate -> Grill, Fryer & Prep Kitchen
      { x: 1.75, y: 0, z: 2.15, checkpointId: 'kitchen' },
      { x: 1.75, y: 0, z: 0.65, checkpointId: 'kitchen' },
      { x: 1.25, y: 0, z: -1.1, checkpointId: 'kitchen' },
      { x: -1.2, y: 0, z: -1.1, checkpointId: 'kitchen' },
      { x: -1.25, y: 0, z: -3.45, checkpointId: 'kitchen', pause: 0.85 },
      { x: 1.25, y: 0, z: -3.45, checkpointId: 'kitchen' },
      { x: 3.4, y: 0, z: -3.95, checkpointId: 'kitchen' },
      // 4. Storage Room & Office inspection
      { x: 3.45, y: 0, z: -6.1, checkpointId: 'storage' },
      { x: 1.95, y: 0, z: -6.15, checkpointId: 'storage' },
      { x: 0.25, y: 0, z: -6.7, checkpointId: 'storage', pause: 0.85 },
      { x: 3.45, y: 0, z: -6.15, checkpointId: 'storage' },
      // 5. Exit outside through Back Emergency Exit Door (X = 3.7, Z = -8.6)
      { x: 3.7, y: 0, z: -7.75, checkpointId: 'back-exit' },
      { x: 3.7, y: 0, z: -8.6, checkpointId: 'back-exit' },
      { x: 3.7, y: 0, z: -11.4, checkpointId: 'outside-rating', pause: 0.45 },
    ];

    const scores = this.computeAnasInspectionScore();
    this.anasInspector = {
      rig,
      shiftMilestone,
      phase: 'inspecting',
      checkpointId: 'entrance',
      waypoints,
      waypointIndex: 0,
      pauseTimer: 0,
      verdictTimer: 0,
      ratingAwarded: false,
      fastForward: false,
      frontDoorTriggered: false,
      counterGateTriggered: false,
      backExitTriggered: false,
      snapshot: {
        phase: 'inspecting',
        shiftMilestone,
        checkpointId: 'entrance',
        progress: 0,
        fastForward: false,
        ...scores,
      },
      pendingDepartureReason,
    };

    soundEngine.playOrderAccept();
    this.showToast(
      `Shift ${shiftMilestone} Inspection: Owner Anas Azad arrived in his navy thobe to inspect the whole restaurant!`
    );
    this.emitHud(true);
  }

  public toggleAnasInspectionFastForward() {
    if (!this.anasInspector) return;
    this.anasInspector.fastForward = !this.anasInspector.fastForward;
    this.anasInspector.snapshot.fastForward = this.anasInspector.fastForward;
    soundEngine.playUiClick();
    this.emitHud(true);
  }

  public dismissAnasInspectionVerdict() {
    const insp = this.anasInspector;
    if (!insp) return;
    if (insp.phase !== 'verdict') {
      // Jump straight outside back exit to deliver verdict now
      const lastWp = insp.waypoints[insp.waypoints.length - 1];
      insp.rig.group.position.set(lastWp.x, lastWp.y, lastWp.z);
      insp.rig.group.rotation.y = 0;
      this.storageExitOpenAmount = Math.max(this.storageExitOpenAmount, 2.2);
      insp.waypointIndex = insp.waypoints.length;
      insp.phase = 'verdict';
      insp.checkpointId = 'outside-rating';
      insp.verdictTimer = 6.5;
      this.finalizeAnasVerdictRating(insp);
      this.emitHud(true);
      return;
    }
    const reason = insp.pendingDepartureReason;
    this.clearAnasInspector();
    if (reason && this.phase === 'playing' && !this.shiftDepartureReady) {
      this.beginShiftDeparture(reason);
    } else {
      this.emitHud(true);
    }
  }

  private finalizeAnasVerdictRating(insp: NonNullable<typeof this.anasInspector>) {
    if (insp.ratingAwarded) return;
    insp.ratingAwarded = true;
    const scores = this.computeAnasInspectionScore();
    insp.snapshot = {
      ...insp.snapshot,
      ...scores,
      phase: 'verdict',
      checkpointId: 'outside-rating',
      progress: 1,
    };

    // Update live restaurant star rating & grant bonus SAR + Credits
    const ratingDelta =
      scores.grade === 'S'
        ? 0.35
        : scores.grade === 'A'
          ? 0.2
          : scores.grade === 'B'
            ? 0.1
            : scores.grade === 'C'
              ? -0.05
              : -0.25;
    this.rating = Number(THREE.MathUtils.clamp(this.rating + ratingDelta, 1.0, 5.0).toFixed(2));

    if (scores.rewardSar > 0) {
      this.money = Number((this.money + scores.rewardSar).toFixed(2));
      this.recordCareerMoney(scores.rewardSar);
    }
    if (scores.rewardCredits > 0) {
      this.careerStats.credits = Math.max(
        0,
        (this.careerStats.credits || 0) + scores.rewardCredits
      );
      this.lastShiftCreditsEarned += scores.rewardCredits;
      this.saveCareerStats();
    }

    if (scores.grade === 'S' || scores.grade === 'A') {
      soundEngine.playChallengeWin();
    } else if (scores.grade === 'B' || scores.grade === 'C') {
      soundEngine.playOrderAccept();
    } else {
      soundEngine.playCustomerUnhappy({ x: 3.7, y: 1.5, z: -11.0 });
    }

    const rewardNote =
      scores.rewardSar > 0 || scores.rewardCredits > 0
        ? ` (+${scores.rewardSar} SAR · +${scores.rewardCredits} Credits)`
        : '';
    this.showToast(
      `Owner Anas Azad rated you ${scores.ownerRating.toFixed(1)}★ (Grade ${scores.grade} · Behavior ${scores.behaviorScore}% · Streak ${scores.streakScore}%)${rewardNote}`
    );
  }

  private updateAnasInspection(delta: number, elapsed: number) {
    const insp = this.anasInspector;
    if (!insp || this.phase !== 'playing') return;

    const rig = insp.rig;
    const pos = rig.group.position;
    const speedMult = insp.fastForward ? 2.65 : 1.0;

    if (insp.phase === 'inspecting' || insp.phase === 'exiting') {
      if (insp.pauseTimer > 0) {
        insp.pauseTimer -= delta * speedMult;
        // Look left/right while checking clipboard & inspecting station
        rig.leftLegPivot.rotation.x = 0;
        rig.rightLegPivot.rotation.x = 0;
        rig.leftKneePivot.rotation.x = 0;
        rig.rightKneePivot.rotation.x = 0;
        rig.leftArmPivot.rotation.x = -0.15;
        rig.rightArmPivot.rotation.x = -0.92 + Math.sin(elapsed * 3.0) * 0.06;
        rig.rightArmPivot.rotation.z = -0.18;
        rig.headGroup.rotation.y = Math.sin(elapsed * 2.2) * 0.42;
        rig.headGroup.rotation.x = 0.08;
        return;
      }

      if (insp.waypointIndex < insp.waypoints.length) {
        const wp = insp.waypoints[insp.waypointIndex];
        insp.checkpointId = wp.checkpointId;
        insp.snapshot.checkpointId = wp.checkpointId;
        if (wp.checkpointId === 'back-exit' || wp.checkpointId === 'outside-rating') {
          insp.phase = 'exiting';
          insp.snapshot.phase = 'exiting';
        }

        const dx = wp.x - pos.x;
        const dz = wp.z - pos.z;
        const distXZ = Math.hypot(dx, dz);
        const speed = 3.25 * speedMult;

        if (distXZ <= 0.14) {
          pos.set(wp.x, wp.y, wp.z);
          if (wp.pause && wp.pause > 0) {
            insp.pauseTimer = wp.pause;
          }
          insp.waypointIndex += 1;
        } else {
          const step = Math.min(distXZ, speed * delta);
          pos.x += (dx / distXZ) * step;
          pos.z += (dz / distXZ) * step;
          // Smooth staircase elevation when ascending/descending the right stairs
          if (pos.x > 3.1 && pos.z >= 0.4 && pos.z <= 4.95 && (wp.y > 0.1 || pos.y > 0.1)) {
            const stairProg = THREE.MathUtils.clamp((4.85 - pos.z) / 4.3, 0, 1);
            pos.y = stairProg * 4.25;
          } else {
            pos.y = THREE.MathUtils.damp(pos.y, wp.y, 12, delta);
          }

          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - rig.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.group.rotation.y += diff * Math.min(1, delta * 9);

          const walkFreq = 9.0 * speedMult;
          const swing = Math.sin(elapsed * walkFreq) * 0.52;
          rig.leftLegPivot.rotation.x = swing;
          rig.rightLegPivot.rotation.x = -swing;
          rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.55);
          rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.55);
          rig.leftArmPivot.rotation.x = -swing * 0.62;
          // Keep right hand carrying inspection clipboard forward slightly
          rig.rightArmPivot.rotation.x = -0.58 + swing * 0.25;
          rig.rightArmPivot.rotation.z = -0.14;
          rig.headGroup.rotation.y = Math.sin(elapsed * 2.5) * 0.14;
          rig.headGroup.rotation.x = 0;
        }

        // Open real doors as Anas walks through them
        if (pos.y < 1.2 && Math.abs(pos.x + 0.3) < 1.4 && pos.z > 6.8 && pos.z < 10.2) {
          this.doorOpenAmount = Math.max(this.doorOpenAmount, 2.1);
          if (!insp.frontDoorTriggered) {
            insp.frontDoorTriggered = true;
            soundEngine.playDoorChime({ x: -0.3, y: 1.5, z: 8.2 });
          }
        }
        if (pos.y < 1.2 && pos.x > 1.0 && pos.x < 2.5 && pos.z > -0.2 && pos.z < 1.5) {
          this.counterGateOpenAmount = Math.max(this.counterGateOpenAmount, 2.1);
          insp.counterGateTriggered = true;
        }
        if (pos.y < 1.2 && pos.x > 2.8 && pos.x < 4.5 && pos.z < -7.2 && pos.z > -10.5) {
          this.storageExitOpenAmount = Math.max(this.storageExitOpenAmount, 2.8);
          if (!insp.backExitTriggered) {
            insp.backExitTriggered = true;
            soundEngine.playDoorChime({ x: 3.7, y: 1.5, z: -8.6 });
          }
        }

        insp.snapshot.progress = THREE.MathUtils.clamp(
          insp.waypointIndex / Math.max(1, insp.waypoints.length),
          0,
          1
        );
      } else {
        // Reached outside behind the restaurant through Back Exit -> deliver Behavior & Streak rating!
        insp.phase = 'verdict';
        insp.checkpointId = 'outside-rating';
        insp.verdictTimer = 7.5;
        this.finalizeAnasVerdictRating(insp);
        this.emitHud(true);
      }
    } else if (insp.phase === 'verdict') {
      insp.verdictTimer -= delta * (insp.fastForward ? 2.2 : 1.0);
      if (insp.verdictTimer > 2.4) {
        // Standing outside the Back Exit presenting Behavior & Streak rating
        rig.group.rotation.y = THREE.MathUtils.damp(rig.group.rotation.y, 0, 7, delta);
        rig.leftLegPivot.rotation.x = 0;
        rig.rightLegPivot.rotation.x = 0;
        rig.leftKneePivot.rotation.x = 0;
        rig.rightKneePivot.rotation.x = 0;
        rig.leftArmPivot.rotation.x = -0.35 + Math.sin(elapsed * 3.6) * 0.14;
        rig.rightArmPivot.rotation.x = -0.95;
        rig.headGroup.rotation.y = Math.sin(elapsed * 1.6) * 0.16;
      } else {
        // Walks off down the rear alley behind the restaurant
        const dx = 6.2 - pos.x;
        const dz = -15.8 - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.25) {
          const step = Math.min(dist, 3.0 * delta);
          pos.x += (dx / dist) * step;
          pos.z += (dz / dist) * step;
          rig.group.rotation.y = Math.atan2(dx, dz);
          const swing = Math.sin(elapsed * 8.6) * 0.52;
          rig.leftLegPivot.rotation.x = swing;
          rig.rightLegPivot.rotation.x = -swing;
          rig.leftArmPivot.rotation.x = -swing * 0.6;
          rig.rightArmPivot.rotation.x = -0.5 + swing * 0.25;
        }
      }

      if (insp.verdictTimer <= 0) {
        const reason = insp.pendingDepartureReason;
        this.clearAnasInspector();
        if (reason && this.phase === 'playing' && !this.shiftDepartureReady) {
          this.beginShiftDeparture(reason);
        } else {
          this.emitHud(true);
        }
      }
    }
  }

  private updateSheruCutsceneCamera(delta: number, elapsed: number): boolean {
    const ent = this.sheruEntourage;
    if (
      !ent ||
      (ent.phase !== 'cutscene' &&
        ent.phase !== 'offer' &&
        ent.phase !== 'takeover-cutscene' &&
        ent.phase !== 'farewell-cutscene')
    ) {
      return false;
    }

    const sPos = ent.sheruRig.group.position;
    let camX = 0.25;
    let camY = 1.56;
    let camZ = 0.65;
    let lookX = sPos.x;
    let lookY = 1.44;
    let lookZ = sPos.z;

    if (ent.phase === 'cutscene') {
      const t = ent.cutsceneTimer;
      if (t < 2.8) {
        // Shot 0: Heroic outdoor plaza front-3/4 shot as Sheru Bhai & guards approach doors
        const p = t / 2.8;
        camX = THREE.MathUtils.lerp(2.15, 1.45, p);
        camY = THREE.MathUtils.lerp(1.42, 1.62, p);
        camZ = THREE.MathUtils.lerp(10.6, 7.6, p);
        lookX = sPos.x;
        lookY = 1.38;
        lookZ = sPos.z + 0.15;
      } else if (t < 5.6) {
        // Shot 1: Sweeping interior dining shot watching the entourage march to the counter
        const p = (t - 2.8) / 2.8;
        camX = THREE.MathUtils.lerp(1.65, 0.85, p);
        camY = THREE.MathUtils.lerp(2.05, 1.64, p);
        camZ = THREE.MathUtils.lerp(0.15, 0.48, p);
        lookX = sPos.x;
        lookY = 1.38;
        lookZ = sPos.z + 0.2;
      } else {
        // Shot 2: Dramatic push-in framing Sheru Bhai & both bodyguards at the counter
        const p = Math.min(1, (t - 5.6) / 2.4);
        camX = THREE.MathUtils.lerp(0.75, -0.02, p) + Math.sin(elapsed * 0.8) * 0.04;
        camY = THREE.MathUtils.lerp(1.58, 1.54, p);
        camZ = THREE.MathUtils.lerp(0.55, 0.82, p);
        lookX = sPos.x;
        lookY = 1.48;
        lookZ = sPos.z;
      }
    } else if (ent.phase === 'takeover-cutscene') {
      const t = ent.cutsceneTimer;
      if (t < 2.5) {
        // Exterior hero tracking shot watching Sheru & guards step out onto plaza under main sign
        const p = t / 2.5;
        camX = THREE.MathUtils.lerp(2.6, 1.25, p);
        camY = THREE.MathUtils.lerp(1.75, 2.05, p);
        camZ = THREE.MathUtils.lerp(15.0, 18.8, p);
        lookX = -0.15;
        lookY = THREE.MathUtils.lerp(1.75, 2.55, p);
        lookZ = 8.9;
      } else if (t < 5.2) {
        // Low-angle wide storefront hero shot capturing Sheru Bhai AND the glowing SHERU BITES facade switch
        const p = (t - 2.5) / 2.7;
        camX = THREE.MathUtils.lerp(1.25, -0.35, p);
        camY = THREE.MathUtils.lerp(2.05, 1.85, p);
        camZ = THREE.MathUtils.lerp(18.8, 19.6, p);
        lookX = -0.1;
        lookY = THREE.MathUtils.lerp(2.55, 3.05, p);
        lookZ = 8.6;
      } else {
        // Victorious slow push-in framing Sheru Bhai & Guards beneath the newly lit SHERU BITES sign
        const p = Math.min(1, (t - 5.2) / 2.6);
        camX = THREE.MathUtils.lerp(-0.35, 0.25, p) + Math.sin(elapsed * 0.65) * 0.05;
        camY = THREE.MathUtils.lerp(1.85, 1.72, p);
        camZ = THREE.MathUtils.lerp(19.6, 17.5, p);
        lookX = -0.2;
        lookY = THREE.MathUtils.lerp(3.05, 2.45, p);
        lookZ = 9.4;
      }
    } else if (ent.phase === 'farewell-cutscene') {
      const t = ent.cutsceneTimer;
      if (t < 2.6) {
        // Shot 0: Warm counter goodbye framing
        const p = t / 2.6;
        camX = THREE.MathUtils.lerp(0.6, -0.05, p);
        camY = THREE.MathUtils.lerp(1.62, 1.52, p);
        camZ = THREE.MathUtils.lerp(-0.55, -0.35, p);
        lookX = sPos.x;
        lookY = 1.44;
        lookZ = sPos.z;
      } else if (t < 5.6) {
        // Shot 1: Wide exterior plaza shot showing facade revert back to ARBISH BITES
        const p = (t - 2.6) / 3.0;
        camX = THREE.MathUtils.lerp(1.65, -0.25, p);
        camY = THREE.MathUtils.lerp(1.68, 2.15, p);
        camZ = THREE.MathUtils.lerp(15.2, 19.4, p);
        lookX = -0.2;
        lookY = THREE.MathUtils.lerp(1.55, 2.75, p);
        lookZ = 8.8;
      } else {
        // Shot 2: Watching Sheru Bhai & guards walk off down Makkah Boulevard forever
        const p = Math.min(1, (t - 5.6) / 2.8);
        camX = THREE.MathUtils.lerp(-0.4, 2.4, p);
        camY = THREE.MathUtils.lerp(2.05, 2.35, p);
        camZ = THREE.MathUtils.lerp(19.2, 18.6, p);
        lookX = sPos.x;
        lookY = 1.38;
        lookZ = sPos.z;
      }
    } else {
      // Offer card phase: clean medium framing of Sheru Bhai & his guards across the counter
      camX = -0.35 + Math.sin(elapsed * 0.45) * 0.05;
      camY = 1.56;
      camZ = 0.72;
      lookX = sPos.x;
      lookY = 1.44;
      lookZ = sPos.z;
    }

    this.camera.position.set(
      THREE.MathUtils.damp(this.camera.position.x, camX, 6.5, delta),
      THREE.MathUtils.damp(this.camera.position.y, camY, 6.5, delta),
      THREE.MathUtils.damp(this.camera.position.z, camZ, 6.5, delta)
    );
    this.camera.lookAt(lookX, lookY, lookZ);
    this.handMount.visible = false;
    if (this.localBodyRig) this.localBodyRig.group.visible = false;
    return true;
  }

  private spawnCustomer(
    forcedItem?: MenuItemId,
    spawnOrigin?: THREE.Vector3,
    extraWaypoints?: THREE.Vector3[],
    isVip = false,
    familyOpts?: {
      isKid?: boolean;
      isFamily?: boolean;
      familyGroupId?: string;
      familyLabel?: string;
      bypassCap?: boolean;
      isBusinessman?: boolean;
      forcedItems?: MenuItemId[];
      dealRewardCredits?: number;
    }
  ): boolean {
    if (!familyOpts?.bypassCap && this.getCounterQueueCount() >= MAX_CUSTOMER_LINE) {
      return false;
    }
    const isKid = Boolean(familyOpts?.isKid);
    const isFamily = Boolean(familyOpts?.isFamily);
    const isBusinessman = Boolean(familyOpts?.isBusinessman);
    const id = `cust-${this.nextTicketId}`;
    const ticketId = this.nextTicketId++;

    const usedNames = new Set(this.customers.map((c) => c.name));
    const name = isBusinessman
      ? 'Anas Azad'
      : isVip
        ? this.pickUniqueVipName()
        : isKid
          ? KID_FIRST_NAMES.find((n) => !usedNames.has(n)) ??
            KID_FIRST_NAMES[ticketId % KID_FIRST_NAMES.length]
          : this.pickUniqueCustomerName();

    const orderItems: MenuItemId[] =
      familyOpts?.forcedItems && familyOpts.forcedItems.length > 0
        ? [...familyOpts.forcedItems]
        : forcedItem
          ? [forcedItem]
          : this.pickMultiFoodOrder(isKid, isFamily);
    const orderItem = orderItems[0];

    const suitColor = isBusinessman ? 0x0f172a : VIP_SUIT_COLORS[ticketId % VIP_SUIT_COLORS.length];
    const kidShirtPalette = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xec4899, 0x8b5cf6];
    const shirtHex = isBusinessman || isVip
      ? suitColor
      : isKid
        ? kidShirtPalette[ticketId % kidShirtPalette.length]
        : SHIRT_COLORS[ticketId % SHIRT_COLORS.length];
    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const orderSummaryLabel = isBusinessman
      ? `${orderItems.length}× Kids Meal (+${familyOpts?.dealRewardCredits ?? 200} Cr & Card)`
      : orderItems.map((m) => ARBISH_MENU[m].shortName).join(' + ');
    const rig = buildCustomerRig(
      id,
      shirtHex,
      isBusinessman || isVip ? suitColor : PANTS_COLORS[ticketId % PANTS_COLORS.length],
      SKIN_COLORS[ticketId % SKIN_COLORS.length],
      isBusinessman ? 0x09090b : HAIR_COLORS[ticketId % HAIR_COLORS.length],
      `${isBusinessman ? 'Businessman ' : isVip ? 'VIP ' : isKid ? 'Kid ' : ''}${name} — ${orderSummaryLabel}`,
      !isBusinessman,
      this.maxAnisotropy,
      isBusinessman || isVip,
      isBusinessman ? 'blazer' : undefined,
      isLight,
      this.gameSettings.festivalTheme,
      isKid ? 'kid' : 'adult',
      isBusinessman
    );

    if (spawnOrigin) {
      rig.group.position.copy(spawnOrigin);
    } else {
      const startX = -0.3 + (Math.random() - 0.5) * 1.1;
      rig.group.position.set(startX, 0, 11.4);
    }
    this.scene.add(rig.group);

    // Single-file line position behind the front register (-Z facing)
    let queueIdx = 0;
    for (let i = 0; i < this.customers.length; i++) {
      const ph = this.customers[i].phase;
      if (ph === 'entering' || ph === 'queuing') queueIdx++;
    }
    const queuePos = this.getCounterQueuePosition(queueIdx);

    const doorPassPoint = new THREE.Vector3(-0.3, 0, 7.15);
    const pathPoints =
      extraWaypoints && extraWaypoints.length > 0
        ? [...extraWaypoints.map((p) => p.clone()), doorPassPoint, queuePos]
        : [new THREE.Vector3(-0.3, 0, 8.7), doorPassPoint, queuePos];
    const firstTarget = pathPoints.shift()!;

    const extraOrderBuffer = (orderItems.length - 1) * 26;
    const maxPatience = isBusinessman
      ? 440
      : Math.max(64, 185 - (this.shiftNumber - 1) * 3.0) + extraOrderBuffer;
    this.customers.push({
      id,
      name,
      rig,
      phase: 'entering',
      targetPos: firstTarget,
      waypoints: pathPoints,
      orderItem,
      orderItems,
      remainingItems: [...orderItems],
      servedItems: [],
      accuracyScores: [],
      wrongAttempts: 0,
      ticketId,
      patience: maxPatience,
      maxPatience,
      eatTimer: 0,
      walkPhase: 0,
      seatSlot: null,
      tableTrayMesh: null,
      isVip: isBusinessman || isVip,
      isKid,
      isFamily,
      isBusinessman,
      dealRewardCredits: isBusinessman ? familyOpts?.dealRewardCredits ?? 200 : undefined,
      familyGroupId: familyOpts?.familyGroupId,
      familyLabel: familyOpts?.familyLabel,
    });
    this.rebalanceCounterQueue();
    soundEngine.playDoorChime({ x: -0.3, y: 1.8, z: 8.2 });
    return true;
  }

  private spawnOnlineOrder(
    forcedItem?: MenuItemId,
    forcedPlatform?: 'HungerStation' | 'Jahez' | 'Arbish App'
  ) {
    const id = this.nextTicketId++;
    const customerName = this.pickUniqueCustomerName();
    const platform =
      forcedPlatform ??
      (this.activeRandomEvent?.id === 'hungerstation-surge'
        ? 'HungerStation'
        : ONLINE_PLATFORMS[Math.floor(Math.random() * ONLINE_PLATFORMS.length)]);
    const neighborhood = MAKKAH_NEIGHBORHOODS[Math.floor(Math.random() * MAKKAH_NEIGHBORHOODS.length)];
    const driverName = ONLINE_DRIVERS[Math.floor(Math.random() * ONLINE_DRIVERS.length)];
    const orderItem = forcedItem ?? this.pickOrderItem();
    const def = ARBISH_MENU[orderItem];
    const payout = Number((def.price + 6.0 + def.price * 0.12).toFixed(2));
    const offerTime = Math.max(18, 38 - (this.shiftNumber - 1) * 0.45);

    const ord: OnlineOrder = {
      id,
      customerName,
      platform,
      neighborhood,
      driverName,
      payout,
      status: 'pending',
      orderItem,
      patience: offerTime,
      maxPatience: offerTime,
    };
    this.onlineOrders.push(ord);
    this.spawnOnlineCourier(ord);

    soundEngine.playOnlineRing({ x: 0.55, y: 1.25, z: -2.0 });
    this.showToast(
      `Incoming ${platform} #${id} (${neighborhood}) — ${def.shortName} · Courier ${driverName} arriving!`
    );
  }

  private getCourierQueuePosition(queueIdx: number): THREE.Vector3 {
    const slot = Math.max(0, Math.min(7, queueIdx));
    const col = slot % 2;
    const row = Math.floor(slot / 2);
    return new THREE.Vector3(col === 0 ? 0.25 : 0.92, 0, 1.65 + row * 0.84);
  }

  private rebalanceOnlineCourierQueue() {
    const waiting = this.onlineCouriers.filter((oc) => oc.phase !== 'leaving');
    waiting.forEach((oc, idx) => {
      const slotPos = this.getCourierQueuePosition(idx);
      if (oc.waypoints.length > 0) {
        oc.waypoints[oc.waypoints.length - 1].copy(slotPos);
      } else {
        oc.targetPos.copy(slotPos);
      }
    });
  }

  private spawnOnlineCourier(ord: OnlineOrder) {
    const waitingCount = this.onlineCouriers.filter((oc) => oc.phase !== 'leaving').length;
    const slotPos = this.getCourierQueuePosition(waitingCount);
    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const rig = buildDeliveryCourierRig(
      `courier-${ord.id}`,
      ord.platform,
      ord.driverName,
      ord.id,
      SKIN_COLORS[ord.id % SKIN_COLORS.length],
      HAIR_COLORS[ord.id % HAIR_COLORS.length],
      this.maxAnisotropy,
      isLight,
      this.gameSettings.festivalTheme
    );
    const startX = 0.85 + Math.random() * 0.8;
    rig.group.position.set(startX, 0, 11.5);
    this.scene.add(rig.group);

    const waypoints = [
      new THREE.Vector3(0.35, 0, 8.7),
      new THREE.Vector3(0.35, 0, 7.15),
      slotPos,
    ];
    const firstTarget = waypoints.shift()!;

    this.onlineCouriers.push({
      id: `courier-${ord.id}`,
      orderId: ord.id,
      platform: ord.platform,
      driverName: ord.driverName,
      rig,
      phase: 'entering',
      targetPos: firstTarget,
      waypoints,
      walkPhase: 0,
    });
    soundEngine.playDoorChime();
  }

  private releaseOnlineCourier(orderId: number, withFoodBag: boolean) {
    const oc = this.onlineCouriers.find((c) => c.orderId === orderId && c.phase !== 'leaving');
    if (!oc) return;
    oc.rig.statusHalo.visible = false;
    oc.rig.group.traverse((obj) => {
      if (obj.userData && 'interactive' in obj.userData) {
        delete obj.userData.interactive;
      }
    });
    if (withFoodBag) {
      const accentHex =
        oc.platform === 'HungerStation'
          ? 0xfacc15
          : oc.platform === 'Jahez'
            ? 0xdc2626
            : 0x10b981;
      const bag = buildDeliveryBagMesh(accentHex);
      bag.scale.setScalar(0.95);
      oc.rig.heldTrayAnchor.add(bag);
    }
    oc.phase = 'leaving';
    oc.waypoints = [
      new THREE.Vector3(0.35, 0, 7.15),
      new THREE.Vector3(0.5 + (Math.random() - 0.5) * 0.6, 0, 11.8),
    ];
    oc.targetPos.copy(oc.waypoints.shift()!);
    this.rebalanceOnlineCourierQueue();
  }

  private updateOnlineCouriers(delta: number, elapsed: number) {
    if (this.phase !== 'playing') return;
    if (this.freezeCustomers) return;

    const heldMenu = this.getHeldMenuItem();

    for (let i = this.onlineCouriers.length - 1; i >= 0; i--) {
      const oc = this.onlineCouriers[i];
      const pos = oc.rig.group.position;

      // Open storefront glass doors when couriers approach
      if (pos.x > -1.6 && pos.x < 1.2 && pos.z > 6.8 && pos.z < 9.5 && pos.y < 2.0) {
        this.doorOpenAmount = Math.max(this.doorOpenAmount, 1.35);
      }

      const xzDistSq =
        (pos.x - oc.targetPos.x) * (pos.x - oc.targetPos.x) +
        (pos.z - oc.targetPos.z) * (pos.z - oc.targetPos.z);

      if (xzDistSq > 0.03) {
        _vec3.subVectors(oc.targetPos, pos).setY(0).normalize();
        const walkSpeed = oc.phase === 'leaving' ? 2.15 : 1.95;
        const stepDist = walkSpeed * delta;
        pos.addScaledVector(_vec3, stepDist);
        this.maybeStampFootprintDust(oc, pos, oc.rig.group.rotation.y, stepDist);
        const targetYaw = Math.atan2(_vec3.x, _vec3.z);
        let diff = ((targetYaw - oc.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        oc.rig.group.rotation.y += diff * Math.min(1, delta * 9);

        oc.walkPhase += delta * 9.5;
        const swing = Math.sin(oc.walkPhase) * 0.48;
        oc.rig.leftLegPivot.rotation.x = swing;
        oc.rig.rightLegPivot.rotation.x = -swing;
        oc.rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.72);
        oc.rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.72);
        const carryingBag = oc.rig.heldTrayAnchor.children.length > 0;
        oc.rig.leftArmPivot.rotation.x = carryingBag ? -0.75 : -0.58;
        oc.rig.rightArmPivot.rotation.x = carryingBag ? -0.75 : swing * 0.65;
        oc.rig.headGroup.rotation.y = Math.sin(elapsed * 0.9 + oc.orderId) * 0.08;
      } else if (oc.waypoints.length > 0) {
        oc.targetPos.copy(oc.waypoints.shift()!);
      } else if (oc.phase === 'leaving') {
        this.scene.remove(oc.rig.group);
        this.onlineCouriers.splice(i, 1);
        continue;
      } else {
        oc.phase = 'waiting';
        oc.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(oc.rig.leftLegPivot.rotation.x, 0, 10, delta);
        oc.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(oc.rig.rightLegPivot.rotation.x, 0, 10, delta);
        oc.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(oc.rig.leftKneePivot.rotation.x, 0, 10, delta);
        oc.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(oc.rig.rightKneePivot.rotation.x, 0, 10, delta);
        // Check phone in left hand while waiting at front counter
        oc.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(oc.rig.leftArmPivot.rotation.x, -0.62, 8, delta);
        oc.rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(oc.rig.rightArmPivot.rotation.x, 0, 8, delta);

        const faceYaw = Math.PI;
        let diff = ((faceYaw - oc.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        oc.rig.group.rotation.y += diff * Math.min(1, delta * 7);
        oc.rig.headGroup.rotation.y = Math.sin(elapsed * 1.1 + oc.orderId) * 0.14;
      }

      if (oc.phase !== 'leaving') {
        const linkedOrder = this.onlineOrders.find((o) => o.id === oc.orderId);
        if (linkedOrder) {
          oc.rig.statusHalo.visible = true;
          const readyToHandOver =
            linkedOrder.status === 'accepted' && heldMenu === linkedOrder.orderItem;
          const haloHex = readyToHandOver
            ? 0x22c55e
            : linkedOrder.status === 'accepted'
              ? oc.platform === 'HungerStation'
                ? 0xfacc15
                : 0x38bdf8
              : 0xf59e0b;
          (oc.rig.statusHalo.material as THREE.MeshBasicMaterial).color.setHex(haloHex);
        } else {
          this.releaseOnlineCourier(oc.orderId, false);
        }
      }

      // Breathing & blinking
      if (oc.rig.torsoMesh) {
        const breath = 1 + Math.sin(elapsed * 2.2 + oc.orderId) * 0.015;
        oc.rig.torsoMesh.scale.set(0.76 * breath, 1.0, 1.24 * breath);
      }
      if (oc.rig.leftEyelid && oc.rig.rightEyelid) {
        const blink = (elapsed * 0.28 + oc.orderId * 0.19) % 1;
        const lidX = blink > 0.96 ? 0.08 : -0.35;
        oc.rig.leftEyelid.rotation.x = lidX;
        oc.rig.rightEyelid.rotation.x = lidX;
      }
    }
  }

  private updateRandomEvents(delta: number) {
    if (this.phase !== 'playing' || this.tutorialMode) return;
    if (this.activeRandomEvent) {
      this.activeRandomEvent.timeLeft -= delta;
      if (this.activeRandomEvent.timeLeft <= 0) {
        this.activeRandomEvent = null;
        this.randomEventNextTimer = this.isRushShift ? 20 + Math.random() * 10 : 0;
        this.emitHud(true);
      }
      return;
    }
    if (!this.isRushShift) return;
    this.randomEventNextTimer -= delta;
    if (this.randomEventNextTimer <= 0) {
      this.triggerRandomEvent();
    }
  }

  public triggerEventById(
    rawEventId: string,
    startedBy?: string,
    scope?: 'my' | 'all'
  ) {
    const eventId = rawEventId.trim().toLowerCase();
    if (eventId === 'stop') {
      this.activeRandomEvent = null;
      this.randomEventNextTimer = 0;
      soundEngine.playUiClick();
      this.showToast(
        startedBy
          ? `${startedBy} stopped the active live event.`
          : 'Stopped active live event.'
      );
      this.emitHud(true);
      return;
    }

    if (eventId === 'rush-shift') {
      this.isRushShift = true;
      if (startedBy) {
        this.addCreditsInternal(75, true);
      }
      if (this.phase === 'playing') {
        for (let i = 0; i < 3; i++) this.spawnCustomer();
        for (let i = 0; i < 2; i++) this.spawnOnlineOrder();
        if (!this.activeRandomEvent) {
          this.triggerRandomEvent();
        } else {
          soundEngine.playOnlineRing();
        }
        const scopeSuffix = scope === 'all' ? ' (All Servers)' : '';
        this.showToast(
          startedBy
            ? `${startedBy} started Rush Shift Surge${scopeSuffix}! (+75 Credits)`
            : 'EVENT: Rush Shift Surge activated!'
        );
      } else if (startedBy) {
        soundEngine.playChallengeWin();
        this.showToast(`${startedBy} triggered Rush Shift Admin Abuse (+75 Credits)!`);
      }
      this.emitHud(true);
      return;
    }

    if (eventId === 'credit-rain') {
      this.addCreditsInternal(250, true);
      if (this.phase === 'playing') {
        this.triggerRandomEvent('credit-rain');
      } else {
        soundEngine.playChallengeWin();
        const scopeSuffix = scope === 'all' ? ' (All Servers)' : '';
        this.showToast(
          startedBy
            ? `${startedBy} dropped Admin Abuse Credit Rain${scopeSuffix}! (+250 Credits)`
            : 'ADMIN ABUSE: +250 Credits dropped!'
        );
        this.emitHud(true);
      }
      return;
    }

    const validIds: RandomEventId[] = [
      'vip-convoy',
      'hungerstation-surge',
      'double-tips',
      'turbo-kitchen',
      'patience-boost',
      'mystery-critic',
      'credit-rain',
    ];
    if (eventId === 'random') {
      if (startedBy) {
        this.addCreditsInternal(75, true);
      }
      if (this.phase === 'playing') {
        this.triggerRandomEvent();
      } else if (startedBy) {
        soundEngine.playChallengeWin();
        this.showToast(`${startedBy} triggered Live Event Admin Abuse (+75 Credits)!`);
        this.emitHud(true);
      }
      return;
    }
    if (validIds.includes(eventId as RandomEventId)) {
      if (startedBy) {
        this.addCreditsInternal(75, true);
      }
      if (this.phase === 'playing') {
        this.triggerRandomEvent(eventId as RandomEventId);
      } else if (startedBy) {
        soundEngine.playChallengeWin();
        this.showToast(`${startedBy} triggered Admin Abuse Event (+75 Credits)!`);
        this.emitHud(true);
      }
    }
  }

  private triggerRandomEvent(forcedEventId?: RandomEventId) {
    const pool: RandomEventId[] = [
      'vip-convoy',
      'hungerstation-surge',
      'double-tips',
      'turbo-kitchen',
      'patience-boost',
      'mystery-critic',
      'credit-rain',
    ];
    const choices = pool.filter((e) => e !== this.lastRandomEventId);
    const chosen =
      forcedEventId && pool.includes(forcedEventId)
        ? forcedEventId
        : choices[Math.floor(Math.random() * choices.length)] ?? 'hungerstation-surge';
    this.lastRandomEventId = chosen;

    const durations: Record<RandomEventId, number> = {
      'vip-convoy': 24,
      'hungerstation-surge': 28,
      'double-tips': 30,
      'turbo-kitchen': 28,
      'patience-boost': 30,
      'mystery-critic': 30,
      'credit-rain': 30,
    };
    const duration = durations[chosen];
    this.activeRandomEvent = { id: chosen, timeLeft: duration, duration };

    if (chosen === 'vip-convoy') {
      if (this.dropOffPhase === 'idle') {
        this.triggerDropOffCar(2);
      } else {
        this.spawnCustomer(undefined, new THREE.Vector3(-0.6, 0, 11.4), undefined, true);
        this.spawnCustomer(undefined, new THREE.Vector3(0.2, 0, 11.8), undefined, true);
      }
      this.showToast('EVENT: VIP Rolls-Royce Convoy arrived with high-tipping guests!');
    } else if (chosen === 'hungerstation-surge') {
      if (this.onlineOrdersEnabled && getPlayableVersionMeta(this.playableVersion).allowOnlineDelivery) {
        const room = Math.max(0, 7 - this.onlineOrders.length);
        const burst = Math.min(2, room);
        for (let b = 0; b < burst; b++) {
          this.spawnOnlineOrder(undefined, 'HungerStation');
        }
      }
      this.showToast('EVENT: HungerStation Surge — couriers rushing in (+40% delivery bonus)!');
    } else if (chosen === 'double-tips') {
      this.showToast('EVENT: Golden Tipping Hour — 2x Tips on all orders for 30s!');
    } else if (chosen === 'turbo-kitchen') {
      this.showToast('EVENT: Turbo Kitchen Overdrive — grills & fryers 1.85x faster!');
    } else if (chosen === 'patience-boost') {
      this.customers.forEach((c) => {
        c.patience = Math.min(c.maxPatience, c.patience + 35);
      });
      this.onlineOrders.forEach((o) => {
        o.patience = Math.min(o.maxPatience, o.patience + 35);
      });
      this.showToast('EVENT: Calm Lobby Lounge — +35s patience & slower drain!');
    } else if (chosen === 'mystery-critic') {
      this.showToast('EVENT: Makkah Food Critic — +25 SAR & bonus rating stars per order!');
    } else if (chosen === 'credit-rain') {
      this.showToast('ADMIN ABUSE EVENT: Credit Rain — +250 Credits + 15 Credits per order for 30s!');
    }

    soundEngine.playOnlineRing();
    this.emitHud(true);
  }

  private spawnSteam(x: number, y: number, z: number) {
    const p = this.steamPool.find((s) => !s.active);
    if (!p) return;
    p.active = true;
    p.life = 0;
    p.maxLife = 0.9 + Math.random() * 0.5;
    p.vx = (Math.random() - 0.5) * 0.14;
    p.vy = 0.42 + Math.random() * 0.25;
    p.vz = (Math.random() - 0.5) * 0.14;
    p.mesh.position.set(x + (Math.random() - 0.5) * 0.1, y, z + (Math.random() - 0.5) * 0.1);
    p.mesh.scale.setScalar(0.6);
    p.mesh.visible = true;
  }

  private updateSteamParticles(delta: number) {
    for (const p of this.steamPool) {
      if (!p.active) continue;
      p.life += delta;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const t = p.life / p.maxLife;
      p.mesh.position.x += p.vx * delta;
      p.mesh.position.y += p.vy * delta;
      p.mesh.position.z += p.vz * delta;
      p.mesh.scale.setScalar(0.6 + t * 1.6);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.34;
    }
  }

  private spawnDustPuff(x: number, y: number, z: number, count = 2) {
    for (let c = 0; c < count; c++) {
      const p = this.dustPool.find((d) => !d.active);
      if (!p) break;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.55 + Math.random() * 0.35;
      p.vx = (Math.random() - 0.5) * 0.45;
      p.vy = 0.24 + Math.random() * 0.28;
      p.vz = (Math.random() - 0.5) * 0.45;
      p.mesh.position.set(
        x + (Math.random() - 0.5) * 0.22,
        y + 0.05,
        z + (Math.random() - 0.5) * 0.22
      );
      p.mesh.scale.setScalar(0.75);
      p.mesh.visible = true;
    }
  }

  private updateDustParticles(delta: number) {
    for (const p of this.dustPool) {
      if (!p.active) continue;
      p.life += delta;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const t = p.life / p.maxLife;
      p.mesh.position.x += p.vx * delta;
      p.mesh.position.y += p.vy * delta;
      p.mesh.position.z += p.vz * delta;
      p.mesh.scale.setScalar(0.75 + t * 1.9);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.42;
    }
  }

  private spawnSizzleBurst(x: number, y: number, z: number, count = 2) {
    for (let c = 0; c < count; c++) {
      const p = this.sizzlePool.find((s) => !s.active);
      if (!p) break;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.28 + Math.random() * 0.2;
      p.vx = (Math.random() - 0.5) * 0.9;
      p.vy = 0.95 + Math.random() * 0.85;
      p.vz = (Math.random() - 0.5) * 0.9;
      p.mesh.position.set(x + (Math.random() - 0.5) * 0.12, y, z + (Math.random() - 0.5) * 0.12);
      p.mesh.scale.setScalar(0.75 + Math.random() * 0.5);
      p.mesh.visible = true;
    }
  }

  private updateSizzleParticles(delta: number) {
    for (const p of this.sizzlePool) {
      if (!p.active) continue;
      p.life += delta;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const t = p.life / p.maxLife;
      p.vy -= delta * 3.6;
      p.mesh.position.x += p.vx * delta;
      p.mesh.position.y += p.vy * delta;
      p.mesh.position.z += p.vz * delta;
      p.mesh.scale.setScalar(Math.max(0.2, 1.0 - t * 0.8));
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.92;
    }
  }

  private updateCityDeliveryRoute(delta: number, elapsed: number) {
    if (!this.deliveryBeaconGroup) return;
    if (
      this.phase !== 'playing' ||
      (!this.drivingCar && !this.ridingBike) ||
      this.driveHomePhase !== 'none'
    ) {
      this.deliveryBeaconGroup.visible = false;
      this.activeDeliveryRoute = null;
      return;
    }

    // Pick most urgent accepted online order for live city driving delivery
    let targetIdx = -1;
    let bestRatio = Infinity;
    for (let i = 0; i < this.onlineOrders.length; i++) {
      const o = this.onlineOrders[i];
      if (o.status !== 'accepted') continue;
      const ratio = o.patience / Math.max(1, o.maxPatience);
      if (ratio < bestRatio) {
        bestRatio = ratio;
        targetIdx = i;
      }
    }
    if (targetIdx === -1) {
      this.deliveryBeaconGroup.visible = false;
      this.activeDeliveryRoute = null;
      return;
    }

    const order = this.onlineOrders[targetIdx];
    const stop = this.getDeliveryStopCoords(order.neighborhood, order.id);
    this.deliveryBeaconGroup.visible = true;
    this.deliveryBeaconGroup.position.set(stop.x, 0, stop.z);
    this.deliveryBeaconArrow.position.y = 5.2 + Math.sin(elapsed * 4.5) * 0.45;
    this.deliveryBeaconArrow.rotation.y = elapsed * 2.2;
    this.deliveryBeaconRing.scale.setScalar(0.96 + Math.sin(elapsed * 3.8) * 0.08);

    const pc = this.ridingBike
      ? this.building.deliveryBikes[0].group.position
      : this.building.playerCar.group.position;
    const dist = Math.hypot(pc.x - stop.x, pc.z - stop.z);
    const tipInfo = this.computeDeliveryTipBonus(order.payout, order.patience, order.maxPatience);
    this.activeDeliveryRoute = {
      orderId: order.id,
      customerName: order.customerName,
      platform: order.platform,
      neighborhood: order.neighborhood,
      distance: Math.round(dist),
      payout: order.payout,
      bonus: tipInfo.bonus,
      baseBonus: tipInfo.baseBonus,
      tipMultiplier: tipInfo.tipMultiplier,
      patienceRatio: tipInfo.patienceRatio,
      speedTier: tipInfo.speedTier,
      timeLeft: Math.max(0, Math.ceil(order.patience)),
    };

    if (dist <= 9.5) {
      // Complete home doorstep delivery with fast-arrival tip multiplier bonus!
      this.money = Number((this.money + tipInfo.bonus).toFixed(2));
      this.tips = Number((this.tips + tipInfo.bonus).toFixed(2));
      const bonusCredits =
        tipInfo.speedTier === 'lightning' ? 18 : tipInfo.speedTier === 'fast' ? 15 : 12;
      this.addCreditsInternal(bonusCredits, true);
      if (this.ridingBike) {
        this.riderDeliveriesCompleted += 1;
      }
      soundEngine.playCashRegister();
      this.autoDispatchOnlineOrder(targetIdx);
      const multLabel =
        tipInfo.tipMultiplier > 1
          ? ` (${tipInfo.tipMultiplier}x ${tipInfo.speedLabel} tip!)`
          : '';
      this.showToast(
        this.ridingBike
          ? `Delivered ${order.platform} #${order.id} to ${order.customerName}'s home (${order.neighborhood})! +${tipInfo.bonus} SAR${multLabel} & +${bonusCredits} Credits!`
          : `Delivered ${order.platform} #${order.id} to ${order.neighborhood}! +${tipInfo.bonus} SAR${multLabel} & +${bonusCredits} Credits!`
      );
      this.activeDeliveryRoute = null;
      this.deliveryBeaconGroup.visible = false;
      if (this.ridingBike) {
        this.ensureActiveHomeDeliveryOrder();
      }
      this.emitHud(true);
    }
    void delta;
  }

  private computeDeliveryTipBonus(
    payout: number,
    patience: number,
    maxPatience: number
  ): {
    baseBonus: number;
    bonus: number;
    tipMultiplier: number;
    patienceRatio: number;
    speedTier: 'lightning' | 'fast' | 'on-time' | 'standard';
    speedLabel: string;
  } {
    const patienceRatio = THREE.MathUtils.clamp(patience / Math.max(1, maxPatience), 0, 1);
    let tipMultiplier = 1.0;
    let speedTier: 'lightning' | 'fast' | 'on-time' | 'standard' = 'standard';
    let speedLabel = 'Standard';
    if (patienceRatio >= 0.75) {
      tipMultiplier = 2.0;
      speedTier = 'lightning';
      speedLabel = 'Lightning';
    } else if (patienceRatio >= 0.5) {
      tipMultiplier = 1.5;
      speedTier = 'fast';
      speedLabel = 'Fast';
    } else if (patienceRatio >= 0.25) {
      tipMultiplier = 1.25;
      speedTier = 'on-time';
      speedLabel = 'On-Time';
    }
    const baseBonus = Math.round(payout * 0.25 + 6);
    const bonus = Math.round(baseBonus * tipMultiplier);
    return { baseBonus, bonus, tipMultiplier, patienceRatio, speedTier, speedLabel };
  }

  private getGpsLandmarks(): GpsLandmark[] {
    if (this.cachedGpsLandmarks) return this.cachedGpsLandmarks;
    const out: GpsLandmark[] = [
      {
        id: 'arbish-hq',
        label: 'Arbish Bites',
        kind: 'arbish',
        x: 0,
        z: 0,
        accentHex: '#f59e0b',
      },
      {
        id: 'home-apt',
        label: 'Home',
        kind: 'home',
        x: 180.5,
        z: 44.5,
        accentHex: '#38bdf8',
      },
    ];
    for (let i = 0; i < NEIGHBOR_RESTAURANTS.length; i++) {
      const r = NEIGHBOR_RESTAURANTS[i];
      out.push({
        id: r.id,
        label: r.nameEn,
        kind: r.category === 'competitor' ? 'competitor' : 'plaza',
        x: r.bx,
        z: r.category === 'competitor' ? r.frontZ + 3.0 : r.frontZ - 3.5,
        accentHex: r.accentHex,
      });
    }
    this.cachedGpsLandmarks = out;
    return out;
  }

  private getDeliveryStopCoords(neighborhood: string, orderId: number): { x: number; z: number } {
    const base = DELIVERY_DROP_COORDS[neighborhood] ?? { x: 64, z: 18 };
    const slot = orderId % 3;
    if (slot === 0) return base;
    return {
      x: base.x + (slot === 1 ? 2.4 : -2.4),
      z: base.z + (slot === 1 ? 1.2 : -1.2),
    };
  }

  private buildGpsMapSnapshot(): GpsMapSnapshot | null {
    if (!this.drivingCar && !this.ridingBike) return null;
    const pc = this.ridingBike
      ? this.building.deliveryBikes[0].group.position
      : this.building.playerCar.group.position;
    const carX = Number(pc.x.toFixed(1));
    const carZ = Number(pc.z.toFixed(1));
    const activeId = this.activeDeliveryRoute?.orderId ?? -1;

    const deliveryStops: GpsDeliveryStop[] = [];
    let acceptedCount = 0;
    for (let i = 0; i < this.onlineOrders.length; i++) {
      const o = this.onlineOrders[i];
      if (o.status === 'accepted') acceptedCount += 1;
      const stop = this.getDeliveryStopCoords(o.neighborhood, o.id);
      const dist = Math.round(Math.hypot(pc.x - stop.x, pc.z - stop.z));
      const tipInfo = this.computeDeliveryTipBonus(o.payout, o.patience, o.maxPatience);
      deliveryStops.push({
        orderId: o.id,
        customerName: o.customerName,
        platform: o.platform,
        neighborhood: o.neighborhood,
        x: stop.x,
        z: stop.z,
        status: o.status === 'accepted' ? 'accepted' : 'pending',
        payout: o.payout,
        bonus: tipInfo.bonus,
        tipMultiplier: tipInfo.tipMultiplier,
        patienceRatio: tipInfo.patienceRatio,
        timeLeft: Math.max(0, Math.ceil(o.patience)),
        maxTime: Math.max(1, Math.round(o.maxPatience)),
        distance: dist,
        isActive: o.id === activeId,
      });
    }

    const customerDots: GpsCustomerDot[] = [];
    for (let i = 0; i < this.customers.length && customerDots.length < 18; i++) {
      const c = this.customers[i];
      if (
        c.phase !== 'entering' &&
        c.phase !== 'queuing' &&
        c.phase !== 'walking-seat' &&
        c.phase !== 'waiting-food' &&
        c.phase !== 'eating' &&
        c.phase !== 'leaving'
      ) {
        continue;
      }
      const pos = c.rig.group.position;
      customerDots.push({
        id: `c-${c.id}`,
        x: Number(pos.x.toFixed(1)),
        z: Number(pos.z.toFixed(1)),
        kind: c.isVip
          ? 'vip'
          : c.isFamily
            ? 'family'
            : c.phase === 'entering' || c.phase === 'leaving'
              ? 'pickup'
              : 'walk-in',
      });
    }

    let driveTarget: GpsMapSnapshot['driveTarget'] = null;
    if (this.driveHomePhase === 'drive-to-home') {
      driveTarget = {
        kind: 'home',
        label: 'Home Apartment',
        x: 180.5,
        z: 44.5,
        distance: Math.round(Math.hypot(pc.x - 180.5, pc.z - 44.5)),
      };
    } else if (this.driveHomePhase === 'drive-to-work') {
      driveTarget = {
        kind: 'work',
        label: 'Arbish Bites',
        x: 0,
        z: 15.0,
        distance: Math.round(Math.hypot(pc.x, pc.z - 15.0)),
      };
    } else if (this.activeDeliveryRoute) {
      const activeStop = deliveryStops.find((s) => s.isActive);
      if (activeStop) {
        driveTarget = {
          kind: 'delivery',
          label: activeStop.neighborhood,
          x: activeStop.x,
          z: activeStop.z,
          distance: activeStop.distance,
          timeLeft: activeStop.timeLeft,
          bonus: activeStop.bonus,
          tipMultiplier: activeStop.tipMultiplier,
          patienceRatio: activeStop.patienceRatio,
        };
      }
    }

    const trafficSignals: GpsTrafficSignal[] = [];
    let nearestSignal: GpsMapSnapshot['nearestSignal'] = null;
    let bestSigDist = 68;
    for (let i = 0; i < this.trafficCrossings.length; i++) {
      const tc = this.trafficCrossings[i];
      const pedActive = tc.pedestrians.some((p) => p.walking);
      const pedCoords = pedActive
        ? tc.pedestrians
            .filter((p) => p.walking)
            .map((p) => ({
              x: Number(p.rig.group.position.x.toFixed(1)),
              z: Number(p.rig.group.position.z.toFixed(1)),
            }))
        : [];
      trafficSignals.push({
        id: tc.id,
        label: tc.label,
        x: tc.x,
        z: tc.z,
        state: tc.state,
        timeLeft: Math.max(0, Math.ceil(tc.timeLeft)),
        pedestrianActive: pedActive,
        pedestrians: pedCoords,
      });
      const sd = Math.hypot(pc.x - tc.x, pc.z - tc.z);
      if (sd < bestSigDist) {
        bestSigDist = sd;
        nearestSignal = {
          label: tc.label,
          state: tc.state,
          distance: Math.round(sd),
          timeLeft: Math.max(0, Math.ceil(tc.timeLeft)),
          pedestrianActive: pedActive,
        };
      }
    }

    return {
      carX,
      carZ,
      carHeading: Number((this.ridingBike ? this.bikeHeading : this.carHeading).toFixed(3)),
      speedKmh: Math.round(Math.abs(this.ridingBike ? this.bikeSpeed : this.carSpeed) * 3.6),
      driveTarget,
      deliveryStops,
      customerDots,
      landmarks: this.getGpsLandmarks(),
      activeOrderCount: acceptedCount,
      trafficSignals,
      nearestSignal,
      trafficViolations: this.trafficViolations,
    };
  }

  private buildTrafficSystems() {
    const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.72,
      roughness: 0.34,
    });
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x0b0f17,
      metalness: 0.2,
      roughness: 0.68,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.78,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.7, 8);
    const armGeo = new THREE.BoxGeometry(0.16, 0.16, 4.4);
    const baseGeo = new THREE.CylinderGeometry(0.26, 0.32, 0.22, 8);
    const headGeo = new THREE.BoxGeometry(0.36, 1.18, 0.42);
    const visorGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.16, 10, 1, true, 0, Math.PI);
    const lensGeo = new THREE.CircleGeometry(0.11, 12);
    const stripeGeo = new THREE.BoxGeometry(2.8, 0.03, 0.56);
    const stopLineGeo = new THREE.BoxGeometry(0.34, 0.03, 7.6);
    const pedPoleGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.7, 6);
    const pedBoxGeo = new THREE.BoxGeometry(0.28, 0.42, 0.24);
    const pedLightGeo = new THREE.PlaneGeometry(0.18, 0.24);

    const jacketColors = [0x2563eb, 0x0f766e, 0xd97706, 0x7c3aed, 0xbe123c, 0x334155];
    const pantsColors = [0x1e293b, 0x0f172a, 0x374151, 0x1e3a5f];

    for (let i = 0; i < TRAFFIC_CROSSING_CONFIGS.length; i++) {
      const cfg = TRAFFIC_CROSSING_CONFIGS[i];
      const group = new THREE.Group();
      group.position.set(cfg.x, 0, cfg.z);

      // Zebra crosswalk stripes perpendicular to driving lane (spanning Z = -4.0..+4.0)
      for (let s = 0; s < 7; s++) {
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(0, 0.035, -3.6 + s * 1.2);
        group.add(stripe);
      }

      // Solid white approach stop lines on both sides (East & West)
      const stopWest = new THREE.Mesh(stopLineGeo, stripeMat);
      stopWest.position.set(-4.8, 0.036, 0);
      group.add(stopWest);
      const stopEast = new THREE.Mesh(stopLineGeo, stripeMat);
      stopEast.position.set(4.8, 0.036, 0);
      group.add(stopEast);

      // Overhead cantilever mast on north curb
      const base = new THREE.Mesh(baseGeo, poleMat);
      base.position.set(-3.1, 0.11, -5.0);
      group.add(base);
      const mast = new THREE.Mesh(poleGeo, poleMat);
      mast.position.set(-3.1, 2.85, -5.0);
      group.add(mast);
      const arm = new THREE.Mesh(armGeo, poleMat);
      arm.position.set(-3.1, 5.45, -2.9);
      group.add(arm);

      // Signal head housing hanging over road
      const head = new THREE.Mesh(headGeo, housingMat);
      head.position.set(-3.1, 5.2, -1.0);
      group.add(head);

      const redMat = new THREE.MeshStandardMaterial({
        color: 0x3b0a0a,
        emissive: 0xef4444,
        emissiveIntensity: 0.08,
        roughness: 0.25,
      });
      const yellowMat = new THREE.MeshStandardMaterial({
        color: 0x3b2a08,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.08,
        roughness: 0.25,
      });
      const greenMat = new THREE.MeshStandardMaterial({
        color: 0x063022,
        emissive: 0x10b981,
        emissiveIntensity: 2.8,
        roughness: 0.25,
      });

      const lensY = [0.36, 0.0, -0.36];
      const lensMats = [redMat, yellowMat, greenMat];
      // Mount lenses on both -X (facing eastbound) and +X (facing westbound) faces
      for (let side = -1; side <= 1; side += 2) {
        for (let l = 0; l < 3; l++) {
          const lens = new THREE.Mesh(lensGeo, lensMats[l]);
          lens.position.set(-3.1 + side * 0.185, 5.2 + lensY[l], -1.0);
          lens.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
          group.add(lens);

          const visor = new THREE.Mesh(visorGeo, housingMat);
          visor.position.set(-3.1 + side * 0.22, 5.2 + lensY[l] + 0.02, -1.0);
          visor.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          group.add(visor);
        }
      }

      // Opposite curb pedestrian walk/wait signal post
      const pedPole = new THREE.Mesh(pedPoleGeo, poleMat);
      pedPole.position.set(2.9, 1.35, 5.0);
      group.add(pedPole);
      const pedBox = new THREE.Mesh(pedBoxGeo, housingMat);
      pedBox.position.set(2.9, 2.55, 5.0);
      group.add(pedBox);
      const pedLightMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        emissive: 0xef4444,
        emissiveIntensity: 1.8,
        roughness: 0.28,
      });
      const pedIndicatorN = new THREE.Mesh(pedLightGeo, pedLightMat);
      pedIndicatorN.position.set(2.9, 2.55, 4.875);
      pedIndicatorN.rotation.y = Math.PI;
      group.add(pedIndicatorN);
      const pedIndicatorS = new THREE.Mesh(pedLightGeo, pedLightMat);
      pedIndicatorS.position.set(2.9, 2.55, 5.125);
      group.add(pedIndicatorS);

      this.scene.add(group);

      // Silent articulated curbside pedestrians who cross during red light
      const pedCount = isLight ? 1 : 2;
      const pedestrians: (typeof this.trafficCrossings)[number]['pedestrians'] = [];
      for (let p = 0; p < pedCount; p++) {
        const rig = buildCustomerRig(
          `xing-ped-${cfg.id}-${p}`,
          jacketColors[(i * 2 + p) % jacketColors.length],
          pantsColors[(i + p) % pantsColors.length],
          p === 0 ? 0xd9a077 : 0xe6bc98,
          0x1c1917,
          'Pedestrian',
          p === 0,
          this.maxAnisotropy,
          false,
          undefined,
          isLight,
          this.gameSettings.festivalTheme
        );
        rig.statusHalo.visible = false;
        const laneOffsetX = p === 0 ? -0.75 : 0.75;
        const startDir: 1 | -1 = p === 0 ? 1 : -1;
        const zMin = cfg.z - 5.15;
        const zMax = cfg.z + 5.15;
        rig.group.position.set(cfg.x + laneOffsetX, 0, startDir === 1 ? zMin : zMax);
        rig.group.rotation.y = startDir === 1 ? 0 : Math.PI;
        this.scene.add(rig.group);
        pedestrians.push({
          rig,
          laneOffsetX,
          zMin,
          zMax,
          progress: startDir === 1 ? 0 : 1,
          dir: startDir,
          walking: false,
          speed: 0.28 + (p % 2) * 0.05,
        });
      }

      this.trafficCrossings.push({
        id: cfg.id,
        label: cfg.label,
        x: cfg.x,
        z: cfg.z,
        phaseOffset: cfg.phaseOffset,
        state: 'green',
        timeLeft: TRAFFIC_GREEN_SEC,
        redMats: [redMat],
        yellowMats: [yellowMat],
        greenMats: [greenMat],
        pedLightMat,
        pedestrians,
        violationCooldown: 0,
        safeStopCooldown: 0,
        playerWaitedOnRed: false,
      });
    }
  }

  private updateTrafficSystems(delta: number, elapsed: number) {
    if (this.trafficCrossings.length === 0) return;
    const carActive = this.phase === 'playing' && this.drivingCar;
    const pc = this.building.playerCar.group.position;
    const speedKmh = Math.abs(this.carSpeed) * 3.6;

    for (let i = 0; i < this.trafficCrossings.length; i++) {
      const tc = this.trafficCrossings[i];
      if (tc.violationCooldown > 0) tc.violationCooldown = Math.max(0, tc.violationCooldown - delta);
      if (tc.safeStopCooldown > 0) tc.safeStopCooldown = Math.max(0, tc.safeStopCooldown - delta);

      const tCycle = (elapsed + tc.phaseOffset) % TRAFFIC_CYCLE_SEC;
      let nextState: TrafficLightColor = 'green';
      let nextTimeLeft = TRAFFIC_GREEN_SEC - tCycle;
      if (tCycle >= TRAFFIC_GREEN_SEC + TRAFFIC_YELLOW_SEC) {
        nextState = 'red';
        nextTimeLeft = TRAFFIC_CYCLE_SEC - tCycle;
      } else if (tCycle >= TRAFFIC_GREEN_SEC) {
        nextState = 'yellow';
        nextTimeLeft = TRAFFIC_GREEN_SEC + TRAFFIC_YELLOW_SEC - tCycle;
      }

      if (nextState !== tc.state) {
        const prevState = tc.state;
        tc.state = nextState;

        // Reward player for patiently stopping at a red light once it turns green
        if (
          carActive &&
          prevState === 'red' &&
          nextState === 'green' &&
          tc.playerWaitedOnRed &&
          tc.safeStopCooldown <= 0
        ) {
          this.money = Number((this.money + 5).toFixed(2));
          this.tips = Number((this.tips + 5).toFixed(2));
          tc.safeStopCooldown = 14;
          soundEngine.playReadyDing();
          this.showToast(`Safe Stop Bonus at ${tc.label}! +5 SAR`);
          this.emitHud(true);
        }
        if (nextState === 'green') {
          tc.playerWaitedOnRed = false;
        }

        // Update emissive glow of traffic signal lenses
        for (let m = 0; m < tc.redMats.length; m++) {
          tc.redMats[m].emissiveIntensity = nextState === 'red' ? 3.2 : 0.08;
        }
        for (let m = 0; m < tc.yellowMats.length; m++) {
          tc.yellowMats[m].emissiveIntensity = nextState === 'yellow' ? 3.0 : 0.08;
        }
        for (let m = 0; m < tc.greenMats.length; m++) {
          tc.greenMats[m].emissiveIntensity = nextState === 'green' ? 2.8 : 0.08;
        }
        tc.pedLightMat.emissive.setHex(nextState === 'red' ? 0x10b981 : 0xef4444);
        tc.pedLightMat.emissiveIntensity = nextState === 'red' ? 2.4 : 1.7;
      }
      tc.timeLeft = nextTimeLeft;

      // Update curbside silent pedestrians
      for (let p = 0; p < tc.pedestrians.length; p++) {
        const ped = tc.pedestrians[p];
        const onCurb = ped.progress <= 0.01 || ped.progress >= 0.99;

        if (tc.state === 'red') {
          ped.walking = true;
        } else if (!onCurb) {
          // Briskly finish crossing if already in the street
          ped.walking = true;
        } else {
          ped.walking = false;
        }

        if (ped.walking) {
          const pace = tc.state === 'red' ? ped.speed : ped.speed * 1.45;
          ped.progress += ped.dir * pace * delta;
          if (ped.progress >= 1) {
            ped.progress = 1;
            ped.dir = -1;
            ped.walking = tc.state === 'red' && nextTimeLeft > 3.8;
          } else if (ped.progress <= 0) {
            ped.progress = 0;
            ped.dir = 1;
            ped.walking = tc.state === 'red' && nextTimeLeft > 3.8;
          }
          const worldZ = ped.zMin + (ped.zMax - ped.zMin) * ped.progress;
          ped.rig.group.position.set(tc.x + ped.laneOffsetX, 0, worldZ);
          ped.rig.group.rotation.y = ped.dir === 1 ? 0 : Math.PI;
          const swing = Math.sin(elapsed * 7.4 + p * 1.7) * 0.44;
          ped.rig.leftLegPivot.rotation.x = swing;
          ped.rig.rightLegPivot.rotation.x = -swing;
          ped.rig.leftArmPivot.rotation.x = -swing * 0.85;
          ped.rig.rightArmPivot.rotation.x = swing * 0.85;
        } else {
          ped.rig.leftLegPivot.rotation.x = 0;
          ped.rig.rightLegPivot.rotation.x = 0;
          ped.rig.leftArmPivot.rotation.x = 0;
          ped.rig.rightArmPivot.rotation.x = 0;
          ped.rig.group.rotation.y = ped.progress < 0.5 ? 0 : Math.PI;
          ped.rig.headGroup.rotation.y = Math.sin(elapsed * 0.8 + i + p) * 0.25;
        }

        // Pedestrian crosswalk yield safety check
        if (carActive && ped.walking && tc.violationCooldown <= 0 && speedKmh > 4.5) {
          const dPed = Math.hypot(
            pc.x - ped.rig.group.position.x,
            pc.z - ped.rig.group.position.z
          );
          if (dPed < 3.0) {
            this.carSpeed *= 0.2;
            const fine = Math.min(10, this.money);
            this.money = Number((this.money - fine).toFixed(2));
            this.trafficViolations += 1;
            tc.violationCooldown = 5.0;
            this.carHornCooldown = 0.55;
            soundEngine.playCarHorn();
            this.showToast(`Crosswalk Yield Alert at ${tc.label}! -${fine.toFixed(0)} SAR`);
            this.emitHud(true);
          }
        }
      }

      // Red-light camera check & safe-stop waiting detection
      if (carActive) {
        const dx = Math.abs(pc.x - tc.x);
        const dz = Math.abs(pc.z - tc.z);
        if (tc.state === 'red') {
          if (dx >= 3.6 && dx <= 12.8 && dz < 6.2 && speedKmh <= 3.5) {
            tc.playerWaitedOnRed = true;
          } else if (dx < 3.2 && dz < 5.6 && speedKmh > 6.5 && tc.violationCooldown <= 0) {
            const fine = Math.min(8, this.money);
            this.money = Number((this.money - fine).toFixed(2));
            this.trafficViolations += 1;
            tc.violationCooldown = 5.0;
            this.carHornCooldown = 0.45;
            soundEngine.playErrorBuzz();
            this.showToast(`Red Light Fine at ${tc.label}! -${fine.toFixed(0)} SAR`);
            this.emitHud(true);
          }
        }
      }
    }
  }

  private maybeStampFootprintDust(
    actor: { stepDistAccum?: number; footprintsStamped?: number },
    pos: THREE.Vector3,
    rotY: number,
    distMoved: number
  ) {
    if (this.phase !== 'playing' || this.tutorialMode) return;
    if ((actor.footprintsStamped ?? 0) >= 1) return;
    // Stamp footprints inside the restaurant lobby/dining area (skip mid-staircase slope)
    const insideX = Math.abs(pos.x) < 4.35;
    const insideZ = pos.z >= -8.1 && pos.z <= 8.15;
    const onStairSlope = pos.x > 3.18 && pos.z >= 0.45 && pos.z <= 4.95 && pos.y > 0.15 && pos.y < 4.05;
    if (!insideX || !insideZ || onStairSlope) return;

    const floor: 1 | 2 = pos.y > 2.3 ? 2 : 1;
    // On Floor 1 avoid stamping footprints behind the kitchen prep island/cookline where customers don't walk
    if (floor === 1 && pos.z < 0.75) return;

    actor.stepDistAccum = (actor.stepDistAccum ?? 0) + distMoved;
    if (actor.stepDistAccum < 6.5) return;
    actor.stepDistAccum = 0;

    if (Math.random() > 0.55) return;

    // Avoid piling identical decals directly on top of or near an existing spot
    const floorY = floor === 2 ? 4.258 : 0.008;
    for (let i = 0; i < this.floorMesses.length; i++) {
      const existing = this.floorMesses[i];
      if (existing.floor !== floor) continue;
      const dx = existing.pos.x - pos.x;
      const dz = existing.pos.z - pos.z;
      if (dx * dx + dz * dz < 2.5) {
        return;
      }
    }

    // Cap total floor messes to keep the floor readable and clean
    const maxFloorMesses = this.isMobileDevice ? 5 : 7;
    while (this.floorMesses.length >= maxFloorMesses) {
      const oldest = this.floorMesses.shift();
      if (oldest) this.scene.remove(oldest.mesh);
    }

    actor.footprintsStamped = (actor.footprintsStamped ?? 0) + 1;

    const messId = `floor-mess-${this.nextMessSeq++}`;
    const label = floor === 2 ? 'Footprints & Dust (2F)' : 'Footprints & Dust (1F)';
    const mesh = buildFloorFootprintDustMesh(messId, label, this.maxAnisotropy);
    mesh.position.set(pos.x, floorY, pos.z);
    mesh.rotation.y = rotY;
    this.scene.add(mesh);

    this.floorMesses.push({
      id: messId,
      floor,
      mesh,
      pos: new THREE.Vector3(pos.x, floorY, pos.z),
    });
    this.spawnDustPuff(pos.x, floorY, pos.z, 2);
  }

  private spawnTableLeftoverMess(seat: SeatSlot, itemId: MenuItemId) {
    // Replace any previous leftover mess assigned to this seat
    const prevIdx = this.tableMesses.findIndex((m) => m.seatId === seat.id);
    if (prevIdx !== -1) {
      this.scene.remove(this.tableMesses[prevIdx].mesh);
      this.tableMesses.splice(prevIdx, 1);
    }

    const messId = `table-mess-${this.nextMessSeq++}`;
    const mesh = buildLeftoverFoodMessMesh(itemId, messId, seat.label, this.maxAnisotropy);
    mesh.position.copy(seat.tableTrayPos);
    this.scene.add(mesh);

    this.tableMesses.push({
      id: messId,
      seatId: seat.id,
      seatLabel: seat.label,
      itemId,
      mesh,
      pos: seat.tableTrayPos.clone(),
    });
    this.spawnDustPuff(seat.tableTrayPos.x, seat.tableTrayPos.y, seat.tableTrayPos.z, 2);
  }

  private cleanTableMess(messId: string) {
    const idx = this.tableMesses.findIndex((m) => m.id === messId);
    if (idx === -1) return;
    const mess = this.tableMesses[idx];
    this.tableMesses.splice(idx, 1);
    this.scene.remove(mess.mesh);

    const bonus = 5;
    this.tips = Number((this.tips + bonus).toFixed(2));
    this.money = Number((this.money + bonus).toFixed(2));
    this.shiftCleanupsCount += 1;
    this.careerStats.totalCleanups = (this.careerStats.totalCleanups ?? 0) + 1;
    this.recordCareerMoney(bonus);

    this.spawnDustPuff(mess.pos.x, mess.pos.y, mess.pos.z, 4);
    soundEngine.playTrayClearClean(mess.pos);
    this.triggerHaptic(0.25, 0.15, 70);
    this.showToast(`Cleared leftover tray at ${mess.seatLabel}! (+${bonus} SAR tip · ${this.careerStats.totalCleanups} cleaned)`);
    this.hoveredTarget = null;
    this.emitHud(true);
  }

  private performWorkerCleanup(
    role: 'cashier' | 'fry-cook' | 'floor-host' | 'prep-runner' | 'vip-saud',
    workerName: 'Alamin' | 'Harris' | 'Nazeem' | 'Raed' | 'Saud VIP'
  ) {
    const actor = this.workerActors.find((w) => w.role === role);

    // Alternate / prioritize leftover eaten food trays or dusty floor footprints
    const shouldCleanFloor =
      this.floorMesses.length > 0 &&
      (this.tableMesses.length === 0 || this.floorMesses.length >= this.tableMesses.length);

    if (shouldCleanFloor) {
      const primary = this.floorMesses.shift();
      if (!primary) return;
      this.scene.remove(primary.mesh);
      const removed: FloorMessEntry[] = [primary];
      const maxCleanBatch = 4 + this.getStaffCapacityBonus();
      for (let i = this.floorMesses.length - 1; i >= 0 && removed.length < maxCleanBatch; i--) {
        const candidate = this.floorMesses[i];
        if (candidate.floor !== primary.floor) continue;
        const dx = candidate.pos.x - primary.pos.x;
        const dz = candidate.pos.z - primary.pos.z;
        if (dx * dx + dz * dz <= 12.25) {
          removed.push(candidate);
          this.floorMesses.splice(i, 1);
          this.scene.remove(candidate.mesh);
        }
      }
      const cleanedCount = removed.length;
      const bonus = cleanedCount * 2;
      this.tips = Number((this.tips + bonus).toFixed(2));
      this.money = Number((this.money + bonus).toFixed(2));
      this.shiftCleanupsCount += cleanedCount;
      this.careerStats.totalCleanups = (this.careerStats.totalCleanups ?? 0) + cleanedCount;
      this.recordCareerMoney(bonus);
      for (const item of removed) {
        this.spawnDustPuff(item.pos.x, item.pos.y, item.pos.z, 2);
      }
      if (actor) actor.cleanAnimTimer = 0.85;
      soundEngine.playFloorScrubWash(primary.pos, cleanedCount);
      this.showToast(
        cleanedCount > 1
          ? `${workerName} swept ${cleanedCount} dusty footprint trails! (+${bonus} SAR)`
          : `${workerName} swept dusty footprints clean! (+${bonus} SAR)`
      );
      this.emitHud(true);
      return;
    }

    const mess = this.tableMesses.shift();
    if (!mess) return;
    this.scene.remove(mess.mesh);
    const bonus = 5;
    this.tips = Number((this.tips + bonus).toFixed(2));
    this.money = Number((this.money + bonus).toFixed(2));
    this.shiftCleanupsCount += 1;
    this.careerStats.totalCleanups = (this.careerStats.totalCleanups ?? 0) + 1;
    this.recordCareerMoney(bonus);
    this.spawnDustPuff(mess.pos.x, mess.pos.y, mess.pos.z, 3);
    if (actor) actor.cleanAnimTimer = 0.75;
    soundEngine.playTrayClearClean(mess.pos);
    this.showToast(`${workerName} cleared leftover tray at ${mess.seatLabel}! (+${bonus} SAR)`);
    this.emitHud(true);
  }

  private cleanFloorMessCluster(messId: string) {
    if (this.heldItem !== 'broom') {
      soundEngine.playUiClick();
      this.showToast('Go to the Storage Room (8) and grab a Broom first to sweep dust!');
      this.emitHud(true);
      return;
    }

    const idx = this.floorMesses.findIndex((m) => m.id === messId);
    if (idx === -1) return;
    const primary = this.floorMesses[idx];
    const removed: FloorMessEntry[] = [primary];
    this.floorMesses.splice(idx, 1);
    this.scene.remove(primary.mesh);

    // Sweep up to 2 adjacent footprint spots within 1.4m on the same floor
    for (let i = this.floorMesses.length - 1; i >= 0 && removed.length < 3; i--) {
      const candidate = this.floorMesses[i];
      if (candidate.floor !== primary.floor) continue;
      const dx = candidate.pos.x - primary.pos.x;
      const dz = candidate.pos.z - primary.pos.z;
      if (dx * dx + dz * dz <= 1.96) {
        removed.push(candidate);
        this.floorMesses.splice(i, 1);
        this.scene.remove(candidate.mesh);
      }
    }

    const cleanedCount = removed.length;
    const bonus = cleanedCount * 2;
    this.tips = Number((this.tips + bonus).toFixed(2));
    this.money = Number((this.money + bonus).toFixed(2));
    this.shiftCleanupsCount += cleanedCount;
    this.careerStats.totalCleanups = (this.careerStats.totalCleanups ?? 0) + cleanedCount;
    this.recordCareerMoney(bonus);

    for (const item of removed) {
      this.spawnDustPuff(item.pos.x, item.pos.y, item.pos.z, 3);
    }
    this.broomSweepTimer = 0.52;
    soundEngine.playFloorScrubWash(primary.pos, cleanedCount);
    this.triggerHaptic(0.2, 0.12, 55);
    this.showToast(
      cleanedCount > 1
        ? `Swept ${cleanedCount} dusty footprint trails! (+${bonus} SAR · ${this.careerStats.totalCleanups} cleaned)`
        : `Swept dusty footprints clean! (+${bonus} SAR · ${this.careerStats.totalCleanups} cleaned)`
    );
    this.hoveredTarget = null;
    this.emitHud(true);
  }

  private clearAllMesses(withEffects = false): number {
    const total = this.tableMesses.length + this.floorMesses.length;
    for (const tm of this.tableMesses) {
      if (withEffects) this.spawnDustPuff(tm.pos.x, tm.pos.y, tm.pos.z, 2);
      this.scene.remove(tm.mesh);
    }
    for (const fm of this.floorMesses) {
      if (withEffects) this.spawnDustPuff(fm.pos.x, fm.pos.y, fm.pos.z, 2);
      this.scene.remove(fm.mesh);
    }
    this.tableMesses = [];
    this.floorMesses = [];
    return total;
  }

  private updateDoors(delta: number) {
    // Also open doors if player walks near the double storefront doors (X = -1.35..+0.75, Z = 8.2)
    if (
      this.playerPos.x > -1.7 &&
      this.playerPos.x < 1.1 &&
      this.playerPos.z > 6.8 &&
      this.playerPos.z < 9.5
    ) {
      this.doorOpenAmount = Math.max(this.doorOpenAmount, 1.35);
    }

    const targetAngle = this.doorOpenAmount > 0 ? Math.PI * 0.46 : 0;
    this.doorOpenAmount = Math.max(0, this.doorOpenAmount - delta);

    this.building.leftDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.building.leftDoorPivot.rotation.y,
      -targetAngle,
      6,
      delta
    );
    this.building.rightDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.building.rightDoorPivot.rotation.y,
      targetAngle,
      6,
      delta
    );

    // 2nd-Floor Top-Right Inner Restroom Door (X = 2.94..3.86, Z = -6.95)
    if (
      this.playerFloor === 2 &&
      this.playerPos.x > 2.5 &&
      this.playerPos.x < 4.5 &&
      this.playerPos.z > -8.2 &&
      this.playerPos.z < -5.6
    ) {
      this.bathroomDoorOpenAmount = Math.max(this.bathroomDoorOpenAmount, 1.4);
    }

    const bathTargetAngle = this.bathroomDoorOpenAmount > 0 ? Math.PI * 0.48 : 0;
    this.bathroomDoorOpenAmount = Math.max(0, this.bathroomDoorOpenAmount - delta);

    this.building.bathroomDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.building.bathroomDoorPivot.rotation.y,
      bathTargetAngle,
      7,
      delta
    );

    // Small Staff Counter Gate (X = +1.26..+2.28, Z = +0.65)
    if (
      this.playerFloor === 1 &&
      this.playerPos.x > 0.7 &&
      this.playerPos.x < 2.7 &&
      this.playerPos.z > -0.4 &&
      this.playerPos.z < 1.7
    ) {
      this.counterGateOpenAmount = Math.max(this.counterGateOpenAmount, 1.3);
    }
    const gateTargetAngle = this.counterGateOpenAmount > 0 ? Math.PI * 0.48 : 0;
    this.counterGateOpenAmount = Math.max(0, this.counterGateOpenAmount - delta);

    this.kitchen.counterGatePivot.rotation.y = THREE.MathUtils.damp(
      this.kitchen.counterGatePivot.rotation.y,
      gateTargetAngle,
      8,
      delta
    );

    // Back-Right Emergency Exit Door (X = +3.05..+4.35, Z = -8.60)
    if (
      this.playerFloor === 1 &&
      this.playerPos.x > 2.7 &&
      this.playerPos.x < 4.7 &&
      this.playerPos.z > -10.2 &&
      this.playerPos.z < -7.4
    ) {
      this.storageExitOpenAmount = Math.max(this.storageExitOpenAmount, 1.4);
    }
    const exitTargetAngle = this.storageExitOpenAmount > 0 ? -Math.PI * 0.48 : 0;
    this.storageExitOpenAmount = Math.max(0, this.storageExitOpenAmount - delta);

    this.building.storageExitDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.building.storageExitDoorPivot.rotation.y,
      exitTargetAngle,
      7,
      delta
    );

    // Apartment Front Entrance Door (X = 181.65..183.4, Z = 36.0)
    if (
      this.playerFloor === 1 &&
      !this.drivingCar &&
      this.playerPos.x > 180.4 &&
      this.playerPos.x < 184.6 &&
      this.playerPos.z > 33.4 &&
      this.playerPos.z < 38.4
    ) {
      this.homeDoorOpenAmount = Math.max(this.homeDoorOpenAmount, 1.45);
    }
    const homeDoorTargetAngle = this.homeDoorOpenAmount > 0 ? -Math.PI * 0.48 : 0;
    this.homeDoorOpenAmount = Math.max(0, this.homeDoorOpenAmount - delta);

    this.building.homeDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.building.homeDoorPivot.rotation.y,
      homeDoorTargetAngle,
      7,
      delta
    );

    // 17 Neighbor & Competitor Glass Storefront Entrance Doors
    for (let i = 0; i < this.building.neighborDoors.length; i++) {
      const nd = this.building.neighborDoors[i];
      if (
        this.playerFloor === 1 &&
        !this.drivingCar &&
        Math.abs(this.playerPos.x - nd.bx) < 1.85 &&
        Math.abs(this.playerPos.z - nd.frontZ) < 1.85
      ) {
        nd.openAmount = Math.max(nd.openAmount, 1.4);
      }
      nd.openAmount = Math.max(0, nd.openAmount - delta);
      const ndTargetAngle = nd.openAmount > 0 ? Math.PI * 0.48 : 0;
      nd.pivot.rotation.y = THREE.MathUtils.damp(nd.pivot.rotation.y, ndTargetAngle, 7, delta);
    }
  }

  private markNeighborVisited(restaurantId: NeighborRestaurantId, announce = true) {
    const prev = Array.isArray(this.careerStats.visitedRestaurants)
      ? this.careerStats.visitedRestaurants
      : [];
    if (prev.includes(restaurantId)) return;
    const next = [...prev, restaurantId];
    this.careerStats.visitedRestaurants = next;
    const def = NEIGHBOR_RESTAURANTS.find((r) => r.id === restaurantId);
    if (next.length >= NEIGHBOR_RESTAURANTS.length) {
      this.addCreditsInternal(150, true);
      soundEngine.playChallengeWin();
      this.showToast(
        `Grand Makkah Explorer! All ${NEIGHBOR_RESTAURANTS.length} restaurants visited (+150 Credits)!`
      );
    } else if (announce && def) {
      soundEngine.playDoorChime({ x: def.bx, y: 1.6, z: def.frontZ });
      this.showToast(
        `Entered ${def.nameEn} (${next.length}/${NEIGHBOR_RESTAURANTS.length} visited)`
      );
    }
    this.saveCareerStats();
  }

  public visitRestaurantEntrance(restaurantId: NeighborRestaurantId) {
    if (this.phase !== 'playing' || this.frozenByAdmin) return;
    if (
      this.driveHomePhase === 'drive-to-home' ||
      this.driveHomePhase === 'at-home-outside' ||
      this.driveHomePhase === 'sleeping'
    ) {
      this.showToast('Finish driving home & resting before visiting competitor restaurants!');
      return;
    }
    const def = NEIGHBOR_RESTAURANTS.find((r) => r.id === restaurantId);
    if (!def) return;
    if (this.drivingCar) {
      this.exitDrivingCar();
    }
    this.freeCam = false;
    this.flyMode = false;
    this.playerFloor = 1;
    this.autoMoveActive = false;
    this.playerPos.set(def.bx, 1.66, def.frontZ + 2.45);
    this.yaw = 0;
    this.pitch = -0.04;
    const doorEntry = this.building.neighborDoors.find((d) => d.id === def.id);
    if (doorEntry) {
      doorEntry.openAmount = 2.4;
    }
    this.markNeighborVisited(def.id, false);
    soundEngine.playDoorChime({ x: def.bx, y: 1.6, z: def.frontZ });
    this.showToast(`Arrived outside ${def.nameEn} — walk right through the glass door!`);
    this.emitHud(true);
  }

  public orderFromNeighborRestaurant(
    restaurantId: NeighborRestaurantId,
    itemId: string
  ): { ok: boolean; reason?: string } {
    if (this.phase !== 'playing') {
      return { ok: false, reason: 'Start a shift first!' };
    }
    const def = NEIGHBOR_RESTAURANTS.find((r) => r.id === restaurantId);
    const item = def?.items.find((it) => it.id === itemId);
    if (!def || !item) {
      return { ok: false, reason: 'Item not found' };
    }
    if (!this.bossMode && this.money < item.price) {
      this.showToast(`Need ${item.price} SAR to order ${item.nameEn}!`);
      return { ok: false, reason: `Need ${item.price} SAR` };
    }
    if (!this.bossMode) {
      this.money = Number((this.money - item.price).toFixed(2));
    }
    this.markNeighborVisited(def.id, false);
    this.careerStats.neighborOrdersCount = (this.careerStats.neighborOrdersCount ?? 0) + 1;
    this.addCreditsInternal(item.creditsReward, true);
    this.activeNeighborBuff = {
      restaurantId: def.id,
      itemId: item.id,
      itemNameEn: item.nameEn,
      itemNameAr: item.nameAr,
      buffKind: item.buffKind,
      timeLeft: item.durationSec,
      duration: item.durationSec,
    };
    this.saveCareerStats();
    soundEngine.playCashRegister({ x: def.bx, y: 1.2, z: def.counterZ });
    soundEngine.playChallengeWin();
    this.showToast(
      `Ordered ${item.nameEn} from ${def.nameEn}: +${item.creditsReward} Cr · ${item.buffLabelEn}`
    );
    this.emitHud(true);
    return { ok: true };
  }

  private getContextualPrompt(): { main: string | null; sub: string | null } {
    const t = this.hoveredTarget;
    if (!t) return { main: null, sub: null };

    if (t.kind === 'grill-slot') {
      const slot = this.grillSlots[t.slotIndex ?? 0];
      if (slot.state === 'empty') {
        return {
          main: this.heldItem === 'raw-patty' ? 'Place Raw Patty on Grill' : 'Empty Grill Zone',
          sub: this.heldItem === 'raw-patty' ? 'Click or press E' : 'Grab Raw Patty from Fridge',
        };
      }
      if (slot.state === 'ready') {
        return { main: 'Pick Up Seared Patty', sub: 'Ready! Click or press E' };
      }
      if (slot.state === 'burnt') {
        return { main: 'Remove Charred Patty', sub: 'Click to pick up & trash' };
      }
      return { main: 'Patty Searing on Flat-Top', sub: `${Math.round((slot.timer / 6) * 100)}% cooked` };
    }

    if (t.kind === 'bun-toaster') {
      if (this.bunToaster.state === 'empty') {
        return {
          main: this.heldItem === 'raw-bun' ? 'Toast Brioche Bun' : 'Bun Toaster Plate',
          sub: this.heldItem === 'raw-bun' ? 'Click or press E' : 'Grab Brioche Bun from Fridge',
        };
      }
      if (this.bunToaster.state === 'ready') {
        return { main: 'Pick Up Toasted Bun', sub: 'Ready! Click or press E' };
      }
      return { main: 'Toasting Brioche Bun...', sub: 'Almost ready' };
    }

    if (t.kind === 'fryer-slot') {
      const slot = this.fryerSlots[t.slotIndex ?? 0];
      const name =
        slot.kind === 'fries'
          ? 'Fries'
          : slot.kind === 'chicken'
            ? 'Chicken Strips'
            : 'Crispy Sides';
      if (slot.state === 'idle') return { main: `Drop ${name} Basket`, sub: 'Click or press E' };
      if (slot.state === 'frying') return { main: `Frying ${name}...`, sub: `${Math.round((slot.timer / 5.5) * 100)}% crisp` };
      if (slot.state === 'ready') return { main: `Lift & Grab ${name}`, sub: 'Crispy & Ready!' };
      return { main: `Dump Burnt ${name}`, sub: 'Click to reset vat' };
    }

    if (t.kind === 'soda-dispenser') {
      return {
        main: t.flavor === 'Diet' ? 'Grab Diet Pepsi' : 'Grab Pepsi',
        sub: 'Click or press E (4 SAR)',
      };
    }

    if (t.kind === 'suntop-cooler') {
      return {
        main: 'Grab Sun Top',
        sub: 'Click or press E (3 SAR)',
      };
    }

    if (t.kind === 'serve-pass') {
      const heldMenu = this.getHeldMenuItem();
      if (heldMenu) {
        const guest = this.customers.find(
          (c) =>
            (c.phase === 'waiting-food' || c.phase === 'walking-seat') &&
            c.remainingItems.includes(heldMenu)
        );
        if (guest?.seatSlot) {
          return {
            main: `Carry ${ARBISH_MENU[heldMenu].shortName} to 2nd Floor`,
            sub: `${guest.name} is seated at ${guest.seatSlot.label} upstairs`,
          };
        }
      }
      return {
        main: 'Front Pickup Pass',
        sub: 'Walk-in guests sit on the 2nd Floor — carry their order upstairs!',
      };
    }

    if (t.kind === 'customer') {
      const cust = this.customers.find((c) => c.id === t.customerId);
      if (cust) {
        if (cust.isBusinessman) {
          const servedCount = cust.servedItems.length;
          const totalReq = cust.orderItems.length;
          const leftCount = cust.remainingItems.length;
          if (cust.phase === 'queuing') {
            return {
              main: `Businessman ${cust.name} — Deal: +200 Credits & Card`,
              sub: `Serve ${totalReq}× Kids Meals · Click or press E to Accept Offer`,
            };
          }
          if (cust.phase === 'walking-seat' || cust.phase === 'waiting-food') {
            const heldMenu = this.getHeldMenuItem();
            const playerOnFloor2 = this.playerFloor === 2 || this.playerPos.y > 2.8;
            if (cust.seatSlot && !playerOnFloor2) {
              return {
                main: `Businessman ${cust.name} (${servedCount}/${totalReq} Kids Meals)`,
                sub: `Seated at ${cust.seatSlot.label} · Serve upstairs for +200 Cr & Card!`,
              };
            }
            if (heldMenu && cust.remainingItems.includes(heldMenu)) {
              return {
                main: `Serve Businessman ${cust.name} (${servedCount + 1}/${totalReq})`,
                sub: `Deliver Kids Meal for +200 Credits & Card deal · Click or press E`,
              };
            }
            return {
              main: `Businessman ${cust.name} (${servedCount}/${totalReq} Kids Meals)`,
              sub: `Needs ${leftCount} more Kids Meal${leftCount === 1 ? '' : 's'} · Reward: +200 Cr & Card`,
            };
          }
        }
        const remainingList = cust.remainingItems
          .map((id) => ARBISH_MENU[id].shortName)
          .join(' + ');
        const prefix = cust.isVip ? 'VIP ' : cust.isKid ? 'Kid ' : '';
        const famTag = cust.familyLabel ? ` (${cust.familyLabel})` : '';
        if (cust.phase === 'queuing') {
          return {
            main: `Take ${prefix}${cust.name}'s Order${famTag}`,
            sub: `Wants ${remainingList} · Click or press E`,
          };
        }
        if (cust.phase === 'walking-seat' || cust.phase === 'waiting-food') {
          const heldMenu = this.getHeldMenuItem();
          const playerOnFloor2 = this.playerFloor === 2 || this.playerPos.y > 2.8;
          if (cust.seatSlot && !playerOnFloor2) {
            return {
              main: `${prefix}${cust.name} · ${cust.seatSlot.label}`,
              sub: `Order: ${remainingList} · Serve on 2nd Floor!`,
            };
          }
          if (heldMenu && cust.remainingItems.includes(heldMenu)) {
            return {
              main: `Serve ${prefix}${cust.name}`,
              sub: `Deliver ${ARBISH_MENU[heldMenu].shortName}${cust.remainingItems.length > 1 ? ` (${cust.servedItems.length + 1}/${cust.orderItems.length})` : ''} · Click or press E`,
            };
          }
          return {
            main: `${prefix}${cust.name} (${cust.seatSlot?.label ?? 'Counter'})`,
            sub: `Waiting for ${remainingList}`,
          };
        }
        if (cust.phase === 'eating') {
          return {
            main: `${prefix}${cust.name} Dining${famTag}`,
            sub: `Enjoying their Arbish feast on 2nd Floor`,
          };
        }
      }
    }

    if (t.kind === 'online-tablet') {
      return {
        main: 'Online Delivery Tablet',
        sub: `${this.onlineOrders.length} active · Click to receive a new Makkah app order`,
      };
    }

    if (t.kind === 'online-dispatch') {
      const heldMenu = this.getHeldMenuItem();
      if (heldMenu && this.onlineOrders.some((o) => o.orderItem === heldMenu)) {
        return {
          main: `Dispatch Online ${ARBISH_MENU[heldMenu].shortName}`,
          sub: 'Click or press E to hand to courier!',
        };
      }
      return {
        main: 'Online Delivery Dispatch Pad',
        sub: this.onlineOrders.length
          ? `${this.onlineOrders.length} online order(s) waiting — bring prepared tray`
          : 'No online orders queued yet',
      };
    }

    if (t.kind === 'online-courier') {
      const ord = t.orderId ? this.onlineOrders.find((o) => o.id === t.orderId) : undefined;
      if (!ord) {
        return { main: t.label, sub: 'Heading out with delivery' };
      }
      const itemName = ARBISH_MENU[ord.orderItem].shortName;
      const heldMenu = this.getHeldMenuItem();
      if (ord.status === 'pending') {
        return {
          main: `${ord.platform} Courier (${ord.driverName})`,
          sub:
            heldMenu === ord.orderItem
              ? `Accept #${ord.id} & hand over ${itemName} · Click or press E`
              : `Incoming #${ord.id}: ${itemName} (${ord.neighborhood}) · Click or press E to accept`,
        };
      }
      if (heldMenu === ord.orderItem) {
        return {
          main: `Hand Over to ${ord.platform} (${ord.driverName})`,
          sub: `Deliver ${itemName} #${ord.id} (+${ord.payout.toFixed(0)} SAR) · Click or press E`,
        };
      }
      return {
        main: `${ord.platform} Courier (${ord.driverName})`,
        sub: `Waiting at counter for ${itemName} (#${ord.id})`,
      };
    }

    if (t.kind === 'storage-patty') {
      return {
        main: 'Storage: Frozen Beef Patty Crate',
        sub: this.heldItem ? 'Hands full' : 'Click or press E to grab patty',
      };
    }

    if (t.kind === 'storage-bun') {
      return {
        main: 'Storage: Brioche Bun Rack',
        sub: this.heldItem ? 'Hands full' : 'Click or press E to grab bun',
      };
    }

    if (t.kind === 'storage-cooler') {
      return {
        main: 'Walk-In Freezer (-18°C)',
        sub: 'Click or press E to inspect stock',
      };
    }

    if (t.kind === 'storage-broom') {
      if (this.heldItem === 'broom') {
        return {
          main: 'Return Broom to Storage Rack',
          sub: 'Click or press E to hang the broom back up',
        };
      }
      return {
        main: 'Storage Broom (Clean Dust)',
        sub: this.heldItem
          ? 'Hands full — free your hands first'
          : 'Click or press E to grab the broom & sweep dust',
      };
    }

    if (t.kind === 'kids-toy-bin') {
      return {
        main: 'Kids Surprise Toy Bin',
        sub: this.heldItem ? 'Hands full' : 'Click or press E to grab Kids Toy',
      };
    }

    if (t.kind === 'counter-gate') {
      return {
        main: 'Staff Counter Gate',
        sub: 'Walk through or click / press E to swing open',
      };
    }

    if (t.kind === 'storage-exit') {
      return {
        main: 'Storage Service Exit (EXIT مخرج)',
        sub: 'Walk through to rear loading pad or click / press E to swing open',
      };
    }

    if (t.kind === 'player-car') {
      if (this.shiftDepartureReady && this.gameSettings.shiftEndMode === 'normal') {
        return {
          main: 'Get in Your Car',
          sub: 'Click or press E to enter & end the shift!',
        };
      }
      return {
        main: 'Drive Your Personal Car / SUV',
        sub:
          this.driveHomePhase === 'drive-to-home'
            ? 'Press E or Click to Drive Home on Highway!'
            : this.driveHomePhase === 'drive-to-work'
              ? 'Press E or Click to Drive Back to Arbish Bites!'
              : 'Press E or Click to enter & drive anywhere!',
      };
    }

    if (t.kind === 'home-door') {
      return {
        main: 'Apartment Entrance Door',
        sub: 'Walk through or Click / press E to enter your Home',
      };
    }

    if (t.kind === 'home-bed') {
      if (this.driveHomePhase === 'drive-to-home' || this.driveHomePhase === 'at-home-outside') {
        return {
          main: 'Sleep in Your Bed',
          sub: 'Click or press E to rest & complete the shift!',
        };
      }
      return {
        main: 'Apartment Bedroom Bed',
        sub: 'Finish your shift and come home to sleep here',
      };
    }

    if (t.kind === 'boss-desk') {
      if (this.bossMode) {
        return {
          main: '👑 Executive Boss Desk (ACTIVE)',
          sub: 'Click or press E to open Boss Powers & Controls',
        };
      }
      return {
        main: `Executive Boss Desk — Become Boss (${BOSS_UNLOCK_COST.toLocaleString()} SAR)`,
        sub: 'Click or press E to pay 100,000 SAR for Ultra Speed & Auto-Everything',
      };
    }

    if (t.kind === 'neighbor-door') {
      const rest = NEIGHBOR_RESTAURANTS.find((r) => r.id === t.neighborId);
      return {
        main: rest ? `${rest.nameEn} (${rest.nameAr})` : t.label,
        sub: 'Walk inside or Click / press E to swing door open',
      };
    }

    if (t.kind === 'neighbor-counter') {
      const rest = NEIGHBOR_RESTAURANTS.find((r) => r.id === t.neighborId);
      return {
        main: rest ? `${rest.nameEn} Ordering Counter` : t.label,
        sub: 'Click or press E to browse menu & get boost buffs!',
      };
    }

    if (t.kind === 'table-mess') {
      return {
        main: `Clean ${t.label}`,
        sub: 'Click or press E to clear leftover eaten food (+5 SAR tip)',
      };
    }

    if (t.kind === 'floor-mess') {
      if (this.heldItem === 'broom') {
        return {
          main: `Sweep ${t.label}`,
          sub: 'Click or press E with Broom to sweep footprints & dust clean (+2 SAR)',
        };
      }
      return {
        main: `Dusty ${t.label}`,
        sub: 'Grab a Broom in the Storage Room (8) first to sweep dust!',
      };
    }

    return { main: t.label, sub: 'Click or press E' };
  }

  private getShiftClockLabel(): string {
    const progress = this.unlimitedShiftMode
      ? (this.unlimitedElapsed % Math.max(1, this.shiftDuration)) / Math.max(1, this.shiftDuration)
      : THREE.MathUtils.clamp(
          1 - this.shiftTimeLeft / Math.max(1, this.shiftDuration),
          0,
          1
        );
    // Maps full shift duration proportionally across 12:00 PM -> 3:00 AM (900 in-game minutes)
    const minsElapsed = Math.min(900, Math.floor(progress * 900));
    const startMin = 12 * 60;
    const curMin = (startMin + minsElapsed) % (24 * 60);
    const h24 = Math.floor(curMin / 60);
    const m = curMin % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
  }

  private emitHud(force: boolean) {
    if (this.disposed) return;
    if (!force && this.phase !== 'playing') return;

    const clockLabel = this.getShiftClockLabel();
    const timeLeftCeil = Math.ceil(this.shiftTimeLeft);
    const overtimeCeil = Math.ceil(this.overtimeTimeLeft);

    if (!force && this.phase === 'playing') {
      let grillKey = '';
      for (let i = 0; i < this.grillSlots.length; i++) {
        const g = this.grillSlots[i];
        grillKey += `${g.state}:${Math.round(Math.min(1, g.timer / 6) * 10)},`;
      }
      let fryerKey = '';
      for (let i = 0; i < this.fryerSlots.length; i++) {
        const f = this.fryerSlots[i];
        const denom = f.kind === 'fries' ? 5.2 : 6;
        fryerKey += `${f.state}:${Math.round(Math.min(1, f.timer / denom) * 10)},`;
      }
      let ticketKey = '';
      for (let i = 0; i < this.customers.length; i++) {
        const c = this.customers[i];
        if (c.phase === 'queuing' || c.phase === 'walking-seat' || c.phase === 'waiting-food') {
          const taken = c.phase === 'walking-seat' || c.phase === 'waiting-food' ? 1 : 0;
          ticketKey += `${c.ticketId}:${taken}:${Math.ceil(Math.max(0, c.patience))},`;
        }
      }
      for (let i = 0; i < this.onlineOrders.length; i++) {
        const o = this.onlineOrders[i];
        ticketKey += `${o.id}:${o.status === 'accepted' ? 1 : 0}:${Math.ceil(Math.max(0, o.patience))},`;
      }
      const eventDigest = this.activeRandomEvent
        ? `${this.activeRandomEvent.id}:${Math.ceil(this.activeRandomEvent.timeLeft)}`
        : '';
      const blueCarDist =
        this.playerFloor === 1 && !this.drivingCar
          ? Math.round(
              Math.hypot(
                this.playerPos.x - this.building.playerCar.group.position.x,
                this.playerPos.z - this.building.playerCar.group.position.z
              )
            )
          : -1;
      const driveDist = this.getDriveTargetDistance() ?? -1;
      const speedKmh = this.drivingCar ? Math.round(Math.abs(this.carSpeed) * 3.6) : 0;
      const nearHomeDoorFlag = this.isNearHomeDoor() ? 1 : 0;
      const nearHomeBedFlag = this.isNearHomeBed() ? 1 : 0;
      const nearWorkArrFlag = this.isNearRestaurantWorkArrival() ? 1 : 0;
      const activeBiz = this.customers.find(
        (c) =>
          c.isBusinessman &&
          (c.phase === 'entering' ||
            c.phase === 'queuing' ||
            c.phase === 'walking-seat' ||
            c.phase === 'waiting-food')
      );
      const bizDigest = activeBiz
        ? `${activeBiz.ticketId}:${activeBiz.phase}:${activeBiz.servedItems.length}`
        : this.completedBusinessmanSnapshot
          ? `done:${this.completedBusinessmanSnapshot.ticketId}`
          : '';
      const buffCeil = this.activeNeighborBuff ? Math.ceil(this.activeNeighborBuff.timeLeft) : 0;
      const sheruDigest = this.sheruEntourage
        ? `${this.sheruEntourage.phase}:${this.sheruEntourage.cutsceneStep}:${Math.floor(this.sheruEntourage.cutsceneTimer * 10)}:${this.sheruEntourage.songActive ? 1 : 0}`
        : `none:${this.soldToSheruBhai ? 1 : 0}:${this.careerStats.sheruBhaiDeparted ? 1 : 0}`;
      const messDigest = `${this.tableMesses.length}:${this.floorMesses.length}:${this.shiftCleanupsCount}:${this.careerStats.totalCleanups ?? 0}`;
      const anasDigest = this.anasInspector
        ? `${this.anasInspector.phase}:${this.anasInspector.checkpointId}:${Math.round(this.anasInspector.snapshot.progress * 20)}:${this.anasInspector.fastForward ? 1 : 0}:${this.anasInspector.ratingAwarded ? 1 : 0}`
        : 'none';
      const upgradesDigest = JSON.stringify(this.careerStats.statUpgrades ?? {});
      const deliveryRouteDigest = this.activeDeliveryRoute
        ? `${this.activeDeliveryRoute.orderId}:${Math.round(this.activeDeliveryRoute.distance)}:${Math.ceil(this.activeDeliveryRoute.timeLeft)}:${this.activeDeliveryRoute.tipMultiplier ?? 1}`
        : '';
      let workerProgDigest = '';
      this.hiredWorkers.forEach((role) => {
        const wp = this.getWorkerProgress(role);
        workerProgDigest += `${role}:${wp.level}:${Math.round(wp.energy)}:${wp.schedule}:${wp.resting ? 1 : 0};`;
      });
      const gpsPos = this.ridingBike
        ? this.building.deliveryBikes[0].group.position
        : this.building.playerCar.group.position;
      const gpsHeading = this.ridingBike ? this.bikeHeading : this.carHeading;
      const bikeSpeedKmh = this.ridingBike ? Math.round(Math.abs(this.bikeSpeed) * 3.6) : 0;
      const gpsDigest =
        this.drivingCar || this.ridingBike
          ? `${this.ridingBike ? 'B' : 'C'}:${(gpsPos.x * 2).toFixed(0)}:${(gpsPos.z * 2).toFixed(0)}:${Math.round(gpsHeading * 24)}:${bikeSpeedKmh}:${this.bikeHeadlightsOn ? 1 : 0}:${this.customers.length}:${this.trafficViolations}:${this.trafficCrossings.map((t) => `${t.state[0]}${Math.ceil(t.timeLeft)}${t.pedestrians.some((p) => p.walking) ? 1 : 0}`).join('')}`
          : '';
      const digest = `${this.phase}|${this.shiftNumber}|${this.isRushShift ? 1 : 0}|${this.bossMode ? 1 : 0}|${sheruDigest}|${anasDigest}|${messDigest}|${upgradesDigest}|${deliveryRouteDigest}|${gpsDigest}|${workerProgDigest}|${this.currentNeighborRestaurantId ?? ''}:${this.currentNearbyNeighborCounterId ?? ''}:${this.activeNeighborBuff?.buffKind ?? ''}:${buffCeil}:${this.careerStats.visitedRestaurants?.length ?? 0}|${bizDigest}|${eventDigest}|${this.shiftDepartureReady ? 1 : 0}:${this.boardingCarTimer > 0 ? 1 : 0}:${blueCarDist}:${this.drivingCar ? 1 : 0}:${speedKmh}:${this.carHeadlightsOn ? 1 : 0}:${this.driveHomePhase}:${driveDist}:${nearHomeDoorFlag}${nearHomeBedFlag}${nearWorkArrFlag}:${this.pendingNextShiftNumber}|${clockLabel}|${timeLeftCeil}:${this.overtimeActive ? 1 : 0}:${overtimeCeil}:${this.shiftFailed ? 1 : 0}|${this.money}|${this.shiftOrdersServed}|${this.careerStats.credits}:${this.careerStats.totalBurgersGrilled ?? 0}:${this.careerStats.coupons25 ?? 0}:${this.careerStats.claimedCoupons?.length ?? 0}:${this.careerStats.kidsMealCards?.length ?? 0}:${this.careerStats.burger100Cards?.length ?? 0}:${this.soloBurgersServedThisRun}:${this.soloRunActive ? 1 : 0}|${this.reviewSeq}|${this.heldItem}|${this.heldTrayAccuracy}|${this.lastServeBreakdown?.id ?? 0}|${this.hoveredTarget?.id ?? ''}|${this.activeStation}|${grillKey}|${fryerKey}|${ticketKey}|${this.dailyChallenge.progress}|${this.dailyChallenge.timeLeft !== null ? Math.ceil(this.dailyChallenge.timeLeft) : ''}|${this.dailyMission.id}:${this.dailyMission.dateKey}:${this.dailyMission.progress}:${this.dailyMission.completed ? 1 : 0}|${this.toastMessage ?? ''}|${this.graphicsQuality}|${this.thirdPersonCam ? 1 : 0}${this.flashlightOn ? 1 : 0}${this.cruiseWalk ? 1 : 0}${this.freezeCustomers ? 1 : 0}${this.infinitePatience ? 1 : 0}${this.weatherLocked ? 1 : 0}${this.partyLights ? 1 : 0}${this.lowGravity ? 1 : 0}:${this.adminSpeedMult}:${this.activeEmote ?? ''}|${this.omniToolActive ? 1 : 0}:${this.omniToolMode}:${this.omniGrabbedLabel ?? ''}:${this.omniUndoStack.length}`;
      if (digest === this.lastHudDigest) {
        return;
      }
      this.lastHudDigest = digest;
    } else {
      this.lastHudDigest = '';
    }

    const prompt = this.getContextualPrompt();
    const walkInTickets: OrderTicket[] = [];
    for (let i = 0; i < this.customers.length; i++) {
      const c = this.customers[i];
      if (c.phase === 'queuing' || c.phase === 'walking-seat' || c.phase === 'waiting-food') {
        walkInTickets.push({
          id: c.ticketId,
          customerId: c.id,
          customerName: `${c.isBusinessman ? 'Businessman ' : c.isVip ? 'VIP ' : ''}${c.name}`,
          itemId: c.orderItem,
          items: [...c.orderItems],
          servedItems: [...c.servedItems],
          isFamily: c.isFamily,
          isKid: c.isKid,
          isBusinessman: c.isBusinessman,
          dealRewardCredits: c.dealRewardCredits,
          familyLabel: c.familyLabel,
          taken: c.phase === 'walking-seat' || c.phase === 'waiting-food',
          source: 'walk-in',
          seatLabel: c.seatSlot?.label,
          patience: Math.max(0, c.patience),
          maxPatience: c.maxPatience,
          createdAt: c.ticketId,
        });
      }
    }

    const onlineTickets: OrderTicket[] = [];
    for (let i = 0; i < this.onlineOrders.length; i++) {
      const o = this.onlineOrders[i];
      onlineTickets.push({
        id: o.id,
        customerId: `online-${o.id}`,
        customerName: o.customerName,
        itemId: o.orderItem,
        items: [o.orderItem],
        servedItems: [],
        taken: o.status === 'accepted',
        source: 'online',
        platform: o.platform,
        neighborhood: o.neighborhood,
        driverName: o.driverName,
        payout: o.payout,
        patience: Math.max(0, o.patience),
        maxPatience: o.maxPatience,
        createdAt: o.id,
      });
    }

    const tickets = [...walkInTickets, ...onlineTickets].sort((a, b) => a.createdAt - b.createdAt);

    const grillSlots: GrillSlotSnapshot[] = this.grillSlots.map((s, index) => ({
      index,
      state: s.state,
      progress: Math.min(1, s.timer / 6),
    }));

    const fryerSlots: FryerSlotSnapshot[] = this.fryerSlots.map((s, index) => ({
      index,
      kind: s.kind,
      state: s.state,
      progress: Math.min(1, s.timer / (s.kind === 'fries' ? 5.2 : 6)),
    }));

    const drinkSlot: DrinkSlotSnapshot = {
      state: this.drinkState.state,
      flavor: this.drinkState.flavor,
      progress: Math.min(1, this.drinkState.timer / 2.2),
    };

    const tut = this.tutorialMode ? TUTORIAL_STEPS[this.tutorialStep] : null;

    const snapshot: GameHudSnapshot = {
      phase: this.phase,
      shiftNumber: this.shiftNumber,
      shiftClockLabel: clockLabel,
      shiftTimeLeft: timeLeftCeil,
      unlimitedShiftMode: this.unlimitedShiftMode,
      money: this.money,
      tips: this.tips,
      ordersServed: this.ordersServed,
      shiftOrdersServed: this.shiftOrdersServed,
      shiftOrderTarget: this.shiftOrderTarget,
      shiftOrderBreakdown: { ...this.shiftItemCounts },
      lastShiftCreditsEarned: this.lastShiftCreditsEarned,
      ordersMissed: this.ordersMissed,
      streak: this.streak,
      bestStreak: this.bestStreak,
      rating: this.rating,
      reviews: this.customerReviews.slice(0, 50),
      totalReviewsCount: this.totalReviewsCount,
      avgReviewStars:
        this.reviewStarsCount > 0
          ? Number((this.reviewStarsSum / this.reviewStarsCount).toFixed(2))
          : 5.0,
      heldTrayAccuracy: this.heldTrayAccuracy,
      avgAccuracy:
        this.accuracyCount > 0 ? Math.round(this.accuracySum / this.accuracyCount) : 100,
      lastServeBreakdown: this.lastServeBreakdown,
      businessmanDeal: (() => {
        const activeBiz = this.customers.find(
          (c) =>
            c.isBusinessman &&
            (c.phase === 'entering' ||
              c.phase === 'queuing' ||
              c.phase === 'walking-seat' ||
              c.phase === 'waiting-food')
        );
        if (activeBiz) {
          return {
            ticketId: activeBiz.ticketId,
            customerName: activeBiz.name,
            phase:
              activeBiz.phase === 'entering'
                ? 'entering'
                : activeBiz.phase === 'queuing'
                  ? 'queuing'
                  : 'waiting-deal',
            servedCount: activeBiz.servedItems.length,
            totalRequired: activeBiz.orderItems.length,
            rewardCredits: activeBiz.dealRewardCredits ?? 200,
            patience: Math.max(0, activeBiz.patience),
            maxPatience: activeBiz.maxPatience,
            taken: activeBiz.phase === 'walking-seat' || activeBiz.phase === 'waiting-food',
          };
        }
        return this.completedBusinessmanSnapshot;
      })(),
      soloBurgersServedThisRun: this.soloBurgersServedThisRun,
      soloRunActive: this.soloRunActive,
      tutorialMode: this.tutorialMode,
      tutorialStep: this.tutorialStep,
      tutorialTitle: tut ? tut.title : null,
      tutorialHint: tut ? tut.hint : null,
      heldItem: this.heldItem,
      heldLabel: this.heldItem ? HAND_ITEM_LABELS[this.heldItem] : 'Hands Empty',
      hoverPrompt: prompt.main,
      hoverSubPrompt: prompt.sub,
      activeStation: this.activeStation,
      isPointerLocked: this.isPointerLocked,
      freeMouseLook: this.freeMouseLook,
      freeCam: this.freeCam,
      thirdPersonCam: this.thirdPersonCam,
      flashlightOn: this.flashlightOn,
      cruiseWalk: this.cruiseWalk,
      activeEmote: this.activeEmote,
      flyMode: this.flyMode,
      noclip: this.noclip,
      afkMode: this.afkMode,
      godMode: this.godMode,
      freezeClock: this.freezeClock,
      speedBoost: this.speedBoost,
      superSpeed: this.superSpeed,
      superJump: this.superJump,
      brightLights: this.brightLights,
      neonOverdrive: this.neonOverdrive,
      freezeCustomers: this.freezeCustomers,
      infinitePatience: this.infinitePatience,
      weatherLocked: this.weatherLocked,
      partyLights: this.partyLights,
      lowGravity: this.lowGravity,
      adminSpeedMult: this.adminSpeedMult,
      sprinting: this.isCurrentlySprinting(),
      crouched: this.isCurrentlyCrouched(),
      focusZoom: this.isFocusZoomed(),
      frozenByAdmin: this.frozenByAdmin,
      mutedByAdmin: this.mutedByAdmin,
      weather: this.weather,
      autoServeMode: this.autoServeMode,
      infiniteSupplies: this.infiniteSupplies,
      doublePayoutMode: this.doublePayoutMode,
      turboKitchen: this.turboKitchen,
      cameraFov: Math.round(this.targetFov),
      graphicsQuality: this.graphicsQuality,
      tickets,
      onlineOrdersEnabled: this.onlineOrdersEnabled,
      onlineDispatched: this.onlineDispatched,
      grillSlots,
      fryerSlots,
      assembly: {
        layers: [...this.assemblyLayers],
        matchedItem: this.detectAssemblyMatch(),
      },
      drinkSlot,
      stock: { ...this.stock },
      workers: Array.from(this.hiredWorkers),
      dailyChallenge: { ...this.dailyChallenge },
      dailyMission: { ...this.dailyMission },
      careerStats: { ...this.careerStats },
      controllerConnected: this.controllerConnectedCount > 0,
      controllerEnabled: this.controllerSettings.enabled,
      controllerCount: this.controllerConnectedCount,
      controllerName: this.primaryControllerName,
      controllerPromptStyle: this.primaryControllerPromptStyle,
      toastMessage: this.toastMessage,
      omniToolActive: this.localIsOwner && this.omniToolActive,
      omniToolMode: this.omniToolMode,
      omniToolGrabbedName: this.omniGrabbedLabel,
      omniToolSpawnKind: this.omniToolSpawnKind,
      omniToolDistance: Number(this.omniDistance.toFixed(1)),
      omniToolUndoCount: this.omniUndoStack.length,
      isRushShift: this.isRushShift,
      activeRandomEvent: this.activeRandomEvent
        ? {
            id: this.activeRandomEvent.id,
            timeLeft: Math.max(0, Math.ceil(this.activeRandomEvent.timeLeft)),
            duration: this.activeRandomEvent.duration,
          }
        : null,
      shiftDepartureReady: this.shiftDepartureReady,
      boardingBlueCar: this.boardingCarTimer > 0,
      blueCarDistance:
        this.playerFloor === 1 && !this.drivingCar
          ? Math.max(
              0,
              Math.round(
                Math.hypot(
                  this.playerPos.x - this.building.playerCar.group.position.x,
                  this.playerPos.z - this.building.playerCar.group.position.z
                )
              )
            )
          : null,
      drivingCar: this.drivingCar,
      carSpeedKmh: this.drivingCar ? Math.round(Math.abs(this.carSpeed) * 3.6) : 0,
      carHeadlightsOn: this.carHeadlightsOn,
      ridingBike: this.ridingBike,
      bikeSpeedKmh: this.ridingBike ? Math.round(Math.abs(this.bikeSpeed) * 3.6) : 0,
      bikeHeadlightsOn: this.bikeHeadlightsOn,
      deliveryBikeDistance: this.getDeliveryBikeDistance(),
      riderDeliveriesCompleted: this.riderDeliveriesCompleted,
      driveHomePhase: this.driveHomePhase,
      driveHomeDistance: this.getDriveTargetDistance(),
      nearHomeDoor: this.isNearHomeDoor(),
      nearHomeBed: this.isNearHomeBed(),
      nearWorkArrival: this.isNearRestaurantWorkArrival(),
      pendingNextShiftNumber: this.pendingNextShiftNumber,
      overtimeActive: this.overtimeActive,
      overtimeTimeLeft: Math.max(0, Math.ceil(this.overtimeTimeLeft)),
      shiftFailed: this.shiftFailed,
      bossMode: this.bossMode,
      activeNeighborRestaurantId: this.currentNeighborRestaurantId,
      nearbyNeighborCounterId: this.currentNearbyNeighborCounterId,
      activeNeighborBuff: this.activeNeighborBuff ? { ...this.activeNeighborBuff } : null,
      sheruBhaiEvent: this.sheruEntourage
        ? {
            phase: this.sheruEntourage.phase,
            cutsceneProgress: THREE.MathUtils.clamp(
              this.sheruEntourage.cutsceneTimer /
                (this.sheruEntourage.phase === 'takeover-cutscene'
                  ? 7.8
                  : this.sheruEntourage.phase === 'farewell-cutscene'
                    ? 8.4
                    : 8.0),
              0,
              1
            ),
            cutsceneStep: this.sheruEntourage.cutsceneStep,
            offerAmount: SHERU_BHAI_OFFER_AMOUNT,
            decision: this.sheruEntourage.decision,
            songActive: this.sheruEntourage.songActive,
          }
        : null,
      soldToSheruBhai: this.soldToSheruBhai,
      sheruOwned: this.hasCompletedSheruBhaiDeal(),
      sheruDeparted: Boolean(this.careerStats.sheruBhaiDeparted),
      activeMessesCount: this.tableMesses.length + this.floorMesses.length,
      dirtyTableMessesCount: this.tableMesses.length,
      floorMessesCount: this.floorMesses.length,
      shiftCleanupsCount: this.shiftCleanupsCount,
      anasInspection: this.anasInspector ? { ...this.anasInspector.snapshot } : null,
      workerProgress: (() => {
        const out: Partial<Record<WorkerRole, WorkerProgressState>> = {};
        this.hiredWorkers.forEach((role) => {
          out[role] = { ...this.getWorkerProgress(role) };
        });
        return out;
      })(),
      deliveryRoute: this.activeDeliveryRoute ? { ...this.activeDeliveryRoute } : null,
      gpsMap: this.buildGpsMapSnapshot(),
    };

    this.onHudUpdate(snapshot);
  }

  // =========================================================================
  // ONLINE CO-OP MULTIPLAYER SYNC & MODERATION
  // =========================================================================
  private getRemoteBadge(p: OnlinePlayerSnapshot): { badge?: string; color?: string } {
    const roleId = isValidPlayerRole(p.role) ? p.role : DEFAULT_PLAYER_ROLE;
    const roleMeta =
      roleId !== 'staff' ? PLAYER_ROLE_LIST.find((item) => item.id === roleId) : undefined;
    if (p.frozen) return { badge: 'FROZEN', color: '#38bdf8' };
    if (p.isOwner || isOwnerUsername(p.name)) {
      return {
        badge: roleMeta ? `OWNER · ${roleMeta.badge}` : 'OWNER',
        color: '#fbbf24',
      };
    }
    if (p.isAdmin) {
      return {
        badge: roleMeta ? `ADMIN · ${roleMeta.badge}` : 'ADMIN',
        color: '#ef4444',
      };
    }
    if (p.isStaffAdmin) {
      return {
        badge: roleMeta ? `STAFF ADMIN · ${roleMeta.badge}` : 'STAFF ADMIN',
        color: '#10b981',
      };
    }
    if (p.isHost) {
      return {
        badge: roleMeta ? `HOST · ${roleMeta.badge}` : 'HOST',
        color: '#f59e0b',
      };
    }
    if (p.flying) return { badge: 'FLY', color: '#22d3ee' };
    if (roleMeta) return { badge: roleMeta.badge, color: roleMeta.accentHex };
    return {};
  }

  public syncRemoteRoster(players: OnlinePlayerSnapshot[], localPlayerId: string | null) {
    this.localOnlinePlayerId = localPlayerId;
    const activeIds = new Set<string>();

    for (const p of players) {
      if (p.id === localPlayerId) continue;
      activeIds.add(p.id);
      const pantsColor =
        typeof p.pantsColor === 'number' ? p.pantsColor : DEFAULT_PANTS_COLOR;
      const role: PlayerRoleId = isValidPlayerRole(p.role) ? p.role : DEFAULT_PLAYER_ROLE;
      const apronStyle: ApronStyleId = isValidApronStyle(p.apronStyle)
        ? p.apronStyle
        : DEFAULT_APRON_STYLE;
      const capStyle: CapStyleId = isValidCapStyle(p.capStyle) ? p.capStyle : DEFAULT_CAP_STYLE;
      const isOwner = Boolean(p.isOwner || isOwnerUsername(p.name));
      const existing = this.remotePlayers.get(p.id);
      if (!existing) {
        const isLight = this.isMobileDevice || this.graphicsQuality === 'performance';
        const rig = buildRemotePlayerRig(
          p.id,
          p.name,
          p.shirtColor,
          this.maxAnisotropy,
          pantsColor,
          isOwner,
          role,
          isLight,
          this.gameSettings.festivalTheme,
          apronStyle,
          capStyle
        );
        const customClothesUrl = p.customClothesDataUrl || p.customAvatarBody || null;
        const customFaceUrl = p.customAvatarFace || null;
        rig.setCustomClothesTexture?.(customClothesUrl);
        rig.setCustomFaceTexture?.(customFaceUrl);
        const badgeInfo = this.getRemoteBadge(p);
        rig.updateNameplate(p.name, badgeInfo.badge, badgeInfo.color);
        rig.group.position.set(p.x, Math.max(0, p.y - 1.66), p.z);
        rig.group.rotation.y = p.yaw + Math.PI;
        rig.flyRing.visible = p.flying;
        rig.frozenCube.visible = p.frozen;
        this.scene.add(rig.group);
        const actor: RemotePlayerActor = {
          id: p.id,
          name: p.name,
          shirtColor: p.shirtColor,
          pantsColor,
          role,
          apronStyle,
          capStyle,
          customClothesUrl,
          customFaceUrl,
          isOwner,
          rig,
          targetPos: new THREE.Vector3(p.x, Math.max(0, p.y - 1.66), p.z),
          targetYaw: p.yaw,
          heldItem: null,
          heldMesh: null,
          sprinting: p.sprinting,
          flying: p.flying,
          frozen: p.frozen,
          walkPhase: 0,
        };
        this.syncRemoteHeldMesh(actor, p.heldItem);
        this.remotePlayers.set(p.id, actor);
      } else {
        existing.name = p.name;
        if (existing.shirtColor !== p.shirtColor) {
          existing.shirtColor = p.shirtColor;
          existing.rig.updateShirtColor(p.shirtColor);
        }
        if (existing.pantsColor !== pantsColor) {
          existing.pantsColor = pantsColor;
          existing.rig.updatePantsColor(pantsColor);
        }
        if (existing.role !== role) {
          existing.role = role;
          existing.rig.setPlayerRole(role);
        }
        if (existing.apronStyle !== apronStyle) {
          existing.apronStyle = apronStyle;
          existing.rig.setApronStyle(apronStyle);
        }
        if (existing.capStyle !== capStyle) {
          existing.capStyle = capStyle;
          existing.rig.setCapStyle(capStyle);
        }
        if (existing.isOwner !== isOwner) {
          existing.isOwner = isOwner;
          existing.rig.setOwnerAttire(isOwner);
        }
        const nextClothesUrl = p.customClothesDataUrl || p.customAvatarBody || null;
        if (existing.customClothesUrl !== nextClothesUrl) {
          existing.customClothesUrl = nextClothesUrl;
          existing.rig.setCustomClothesTexture?.(nextClothesUrl);
        }
        const nextFaceUrl = p.customAvatarFace || null;
        if (existing.customFaceUrl !== nextFaceUrl) {
          existing.customFaceUrl = nextFaceUrl;
          existing.rig.setCustomFaceTexture?.(nextFaceUrl);
        }
        existing.flying = p.flying;
        existing.frozen = p.frozen;
        existing.sprinting = p.sprinting;
        const badgeInfo = this.getRemoteBadge(p);
        existing.rig.updateNameplate(p.name, badgeInfo.badge, badgeInfo.color);
        existing.rig.flyRing.visible = p.flying;
        existing.rig.frozenCube.visible = p.frozen;
        this.syncRemoteHeldMesh(existing, p.heldItem);
      }
    }

    for (const [id, actor] of this.remotePlayers.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(actor.rig.group);
        actor.rig.dispose();
        this.remotePlayers.delete(id);
      }
    }
  }

  public updateRemotePlayer(player: OnlinePlayerSnapshot) {
    if (player.id === this.localOnlinePlayerId) return;
    const actor = this.remotePlayers.get(player.id);
    if (!actor) {
      this.syncRemoteRoster([player], this.localOnlinePlayerId);
      return;
    }
    const pantsColor =
      typeof player.pantsColor === 'number' ? player.pantsColor : actor.pantsColor;
    const role: PlayerRoleId = isValidPlayerRole(player.role) ? player.role : actor.role;
    const apronStyle: ApronStyleId = isValidApronStyle(player.apronStyle)
      ? player.apronStyle
      : actor.apronStyle;
    const capStyle: CapStyleId = isValidCapStyle(player.capStyle)
      ? player.capStyle
      : actor.capStyle;
    const isOwner = Boolean(player.isOwner || isOwnerUsername(player.name));
    if (actor.shirtColor !== player.shirtColor) {
      actor.shirtColor = player.shirtColor;
      actor.rig.updateShirtColor(player.shirtColor);
    }
    if (actor.pantsColor !== pantsColor) {
      actor.pantsColor = pantsColor;
      actor.rig.updatePantsColor(pantsColor);
    }
    if (actor.role !== role) {
      actor.role = role;
      actor.rig.setPlayerRole(role);
    }
    if (actor.apronStyle !== apronStyle) {
      actor.apronStyle = apronStyle;
      actor.rig.setApronStyle(apronStyle);
    }
    if (actor.capStyle !== capStyle) {
      actor.capStyle = capStyle;
      actor.rig.setCapStyle(capStyle);
    }
    if (actor.isOwner !== isOwner) {
      actor.isOwner = isOwner;
      actor.rig.setOwnerAttire(isOwner);
    }
    if (
      player.customClothesDataUrl !== undefined ||
      player.customAvatarBody !== undefined
    ) {
      const nextClothesUrl = player.customClothesDataUrl || player.customAvatarBody || null;
      if (actor.customClothesUrl !== nextClothesUrl) {
        actor.customClothesUrl = nextClothesUrl;
        actor.rig.setCustomClothesTexture?.(nextClothesUrl);
      }
    }
    if (player.customAvatarFace !== undefined) {
      const nextFaceUrl = player.customAvatarFace || null;
      if (actor.customFaceUrl !== nextFaceUrl) {
        actor.customFaceUrl = nextFaceUrl;
        actor.rig.setCustomFaceTexture?.(nextFaceUrl);
      }
    }
    actor.targetPos.set(player.x, Math.max(0, player.y - 1.66), player.z);
    actor.targetYaw = player.yaw;
    actor.sprinting = player.sprinting;
    actor.flying = player.flying;
    actor.frozen = player.frozen;
    const badgeInfo = this.getRemoteBadge(player);
    actor.rig.updateNameplate(player.name, badgeInfo.badge, badgeInfo.color);
    actor.rig.flyRing.visible = player.flying;
    actor.rig.frozenCube.visible = player.frozen;
    this.syncRemoteHeldMesh(actor, player.heldItem);
  }

  private syncRemoteHeldMesh(actor: RemotePlayerActor, nextItem: HandItemType | null) {
    if (actor.heldItem === nextItem) return;
    actor.heldItem = nextItem;
    if (actor.heldMesh) {
      actor.rig.heldTrayAnchor.remove(actor.heldMesh);
      actor.heldMesh = null;
    }
    if (nextItem) {
      let mesh: THREE.Group;
      if (nextItem.startsWith('tray-')) {
        const menuId = nextItem.replace('tray-', '') as MenuItemId;
        mesh = buildPlatedTrayMesh(menuId, this.maxAnisotropy);
        mesh.scale.setScalar(0.68);
      } else if (nextItem === 'fries-basket-raw') {
        mesh = buildFoodMesh('fries-cup', this.maxAnisotropy);
        mesh.scale.setScalar(0.88);
      } else if (nextItem === 'empty-cup') {
        mesh = buildFoodMesh('soda-cup', this.maxAnisotropy);
        mesh.scale.setScalar(0.88);
      } else if (nextItem === 'broom') {
        mesh = buildBroomMesh();
        mesh.scale.setScalar(0.68);
        mesh.rotation.set(-0.42, 0.12, 0.18);
        mesh.position.set(0.05, -0.35, -0.06);
      } else {
        mesh = buildFoodMesh(
          nextItem as Exclude<HandItemType, `tray-${string}` | 'fries-basket-raw' | 'empty-cup' | 'broom'>,
          this.maxAnisotropy
        );
        mesh.scale.setScalar(0.88);
      }
      actor.rig.heldTrayAnchor.add(mesh);
      actor.heldMesh = mesh;
    }
  }

  private updateRemotePlayers(delta: number, elapsed: number) {
    for (const actor of this.remotePlayers.values()) {
      const pos = actor.rig.group.position;
      const dx = actor.targetPos.x - pos.x;
      const dz = actor.targetPos.z - pos.z;
      const horizSpeed = Math.hypot(dx, dz) / Math.max(delta, 0.016);

      pos.x = THREE.MathUtils.damp(pos.x, actor.targetPos.x, 12, delta);
      pos.y = THREE.MathUtils.damp(pos.y, actor.targetPos.y, 12, delta);
      pos.z = THREE.MathUtils.damp(pos.z, actor.targetPos.z, 12, delta);

      const desiredRotY = actor.targetYaw + Math.PI;
      let diff = ((desiredRotY - actor.rig.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      actor.rig.group.rotation.y += diff * (1 - Math.exp(-12 * delta));

      if (actor.flying) {
        actor.rig.flyRing.rotation.z = elapsed * 2.5;
      }

      if (horizSpeed > 0.2 && !actor.frozen && !actor.flying) {
        actor.walkPhase += delta * (actor.sprinting ? 14 : 9);
        const swing = Math.sin(actor.walkPhase) * 0.55;
        actor.rig.leftLegPivot.rotation.x = swing;
        actor.rig.rightLegPivot.rotation.x = -swing;
        actor.rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.72);
        actor.rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.72);
        actor.rig.leftArmPivot.rotation.x = -swing * 0.6;
        actor.rig.rightArmPivot.rotation.x = actor.heldItem ? -0.85 : swing * 0.6;
      } else {
        actor.rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.leftLegPivot.rotation.x,
          0,
          10,
          delta
        );
        actor.rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.rightLegPivot.rotation.x,
          0,
          10,
          delta
        );
        actor.rig.leftKneePivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.leftKneePivot.rotation.x,
          0,
          10,
          delta
        );
        actor.rig.rightKneePivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.rightKneePivot.rotation.x,
          0,
          10,
          delta
        );
        actor.rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.leftArmPivot.rotation.x,
          0,
          10,
          delta
        );
        actor.rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
          actor.rig.rightArmPivot.rotation.x,
          actor.heldItem ? -0.85 : 0,
          10,
          delta
        );
      }
      if (actor.rig.torsoMesh) {
        const breath = 1 + Math.sin(elapsed * 2.2) * 0.014;
        actor.rig.torsoMesh.scale.set(0.76 * breath, 1.0, 1.24 * breath);
      }
      if (actor.rig.leftEyelid && actor.rig.rightEyelid) {
        const blink = (elapsed * 0.25 + actor.targetPos.x * 0.1) % 1;
        const lidX = blink > 0.96 ? 0.08 : -0.35;
        actor.rig.leftEyelid.rotation.x = lidX;
        actor.rig.rightEyelid.rotation.x = lidX;
      }
    }
  }

  public teleportTo(x: number, y: number, z: number, yaw: number, toast?: string) {
    this.autoMoveActive = false;
    this.activeStation = null;
    this.playerVelocityY = 0;
    this.playerPos.set(x, y, z);
    this.targetPlayerPos.set(x, y, z);
    this.yaw = yaw;
    this.playerFloor = y > 3.6 ? 2 : 1;
    soundEngine.playJumpWhoosh();
    if (toast) this.showToast(toast);
    this.emitHud(true);
  }

  public setModerationState(effect: {
    flying: boolean;
    frozen: boolean;
    muted: boolean;
    noclip: boolean;
    speedBoost?: boolean;
    toast?: string;
  }) {
    this.flyMode = effect.flying;
    this.frozenByAdmin = effect.frozen;
    this.mutedByAdmin = effect.muted;
    this.noclip = effect.noclip;
    if (typeof effect.speedBoost === 'boolean') {
      this.speedBoost = effect.speedBoost;
    }
    if (effect.flying) this.freeCam = false;
    if (effect.frozen) {
      this.autoMoveActive = false;
      this.playerVelocityY = 0;
    }
    soundEngine.playUiClick();
    if (effect.toast) this.showToast(effect.toast);
    this.emitHud(true);
  }

  public grantItemFromAdmin(item: HandItemType, toast?: string) {
    this.setHeldItem(item);
    soundEngine.playReadyDing();
    if (toast) this.showToast(toast);
    this.emitHud(true);
  }

  public getLocalSyncPayload() {
    return {
      x: Number(this.playerPos.x.toFixed(3)),
      y: Number(this.playerPos.y.toFixed(3)),
      z: Number(this.playerPos.z.toFixed(3)),
      yaw: Number(this.yaw.toFixed(3)),
      heldItem: this.heldItem,
      sprinting: this.isCurrentlySprinting(),
      flying: this.flyMode,
    };
  }

  public getSharedStatePayload(): SharedGameStatePayload {
    return {
      phase: this.phase,
      shiftNumber: this.shiftNumber,
      shiftTimeLeft: Number(this.shiftTimeLeft.toFixed(1)),
      weather: this.weather,
      money: Number(this.money.toFixed(2)),
      tips: Number(this.tips.toFixed(2)),
      ordersServed: this.ordersServed,
      shiftOrdersServed: this.shiftOrdersServed,
      shiftOrderTarget: this.shiftOrderTarget,
      ordersMissed: this.ordersMissed,
      streak: this.streak,
      bestStreak: this.bestStreak,
      rating: Number(this.rating.toFixed(2)),
      stock: { ...this.stock },
      workers: Array.from(this.hiredWorkers),
      onlineOrdersEnabled: this.onlineOrdersEnabled,
      onlineDispatched: this.onlineDispatched,
      freezeClock: this.freezeClock,
      unlimitedShiftMode: this.unlimitedShiftMode,
      version: ++this.sharedSyncVersion,
    };
  }

  public applySharedWorldState(state: SharedGameStatePayload, forceShiftStart: boolean) {
    const remoteUnlimited = Boolean(state.unlimitedShiftMode);
    if (forceShiftStart && state.phase === 'playing') {
      this.startShift(state.shiftNumber, false, remoteUnlimited, false);
    } else if (this.phase === 'title' && state.phase === 'playing') {
      this.startShift(state.shiftNumber, false, remoteUnlimited, false);
    }

    this.shiftNumber = state.shiftNumber;
    this.unlimitedShiftMode = remoteUnlimited;
    if (Math.abs(this.shiftTimeLeft - state.shiftTimeLeft) > 2.5) {
      this.shiftTimeLeft = state.shiftTimeLeft;
    }
    if (this.weather !== state.weather) {
      this.setWeather(state.weather, false);
    }
    this.money = state.money;
    this.tips = state.tips;
    this.ordersServed = state.ordersServed;
    this.shiftOrdersServed = state.shiftOrdersServed;
    this.shiftOrderTarget = state.shiftOrderTarget;
    this.ordersMissed = state.ordersMissed;
    this.streak = state.streak;
    this.bestStreak = state.bestStreak;
    this.rating = state.rating;
    this.onlineOrdersEnabled = state.onlineOrdersEnabled;
    this.onlineDispatched = state.onlineDispatched;
    this.freezeClock = state.freezeClock;

    if (state.stock) {
      (Object.keys(this.stock) as SupplyItemId[]).forEach((k) => {
        if (typeof state.stock[k] === 'number') {
          this.stock[k] = state.stock[k];
        }
      });
    }

    if (Array.isArray(state.workers)) {
      const targetWorkers = new Set<WorkerRole>(state.workers);
      for (const role of targetWorkers) {
        if (!this.hiredWorkers.has(role)) {
          this.hireWorker(role, true);
        }
      }
      for (const activeRole of Array.from(this.hiredWorkers)) {
        if (!targetWorkers.has(activeRole)) {
          this.removeWorker(activeRole);
        }
      }
    }

    this.emitHud(true);
  }

  public dispose() {
    this.disposed = true;
    this.omniGrabbedObj = null;
    this.omniGrabbedLabel = null;
    this.omniUndoStack = [];
    this.omniLaunchedProps = [];
    this.omniSpawnedProps = [];
    soundEngine.stopMusic();
    soundEngine.updateAmbience(0, 0);
    soundEngine.updateWeatherAudio(0, true);
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    if (this.localBodyRig) {
      this.scene.remove(this.localBodyRig.group);
      this.localBodyRig.dispose();
      this.localBodyRig = null;
    }

    for (const actor of this.remotePlayers.values()) {
      this.scene.remove(actor.rig.group);
      actor.rig.dispose();
    }
    this.remotePlayers.clear();

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('pointerlockerror', this.onPointerLockError);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    window.removeEventListener('gamepadconnected', this.onGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this.onGamepadDisconnected);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointercancel', this.onPointerCancel);
    canvas.removeEventListener('contextmenu', this.onContextMenu);
    canvas.removeEventListener('wheel', this.onWheel);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });

    this.composer?.dispose();
    this.envRT?.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}

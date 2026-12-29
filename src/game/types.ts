export type StationId =
  | 'counter'
  | 'grill'
  | 'fryer'
  | 'prep'
  | 'drinks'
  | 'storefront'
  | 'loft'
  | 'storage';

export type WeatherType = 'sunny' | 'cloudy' | 'rainy';

export type MenuItemId =
  | 'classic-burger'
  | 'double-burger'
  | 'truffle-smash'
  | 'crispy-chicken-burger'
  | 'chicken-bites'
  | 'loaded-fries'
  | 'brisket-fries'
  | 'nashville-fries'
  | 'arbish-fries'
  | 'jalapeno-bites'
  | 'cheesy-bites'
  | 'mozzarella-sticks'
  | 'onion-rings'
  | 'cheese-sauce'
  | 'spicy-sauce'
  | 'classic-sauce'
  | 'maple-sauce'
  | 'cherry-sauce'
  | 'soft-drink'
  | 'diet-soda'
  | 'water-bottle'
  | 'sun-top'
  | 'kids-meal'
  | 'bites-combo'
  | 'spicy-chicken-meal'
  | 'double-smash-meal';

export type IngredientId =
  | 'bottom-bun'
  | 'cooked-patty'
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'jalapeno'
  | 'mozzarella'
  | 'sauce'
  | 'classic-sauce'
  | 'cheese-sauce'
  | 'spicy-sauce'
  | 'maple-sauce'
  | 'cherry-sauce'
  | 'top-bun'
  | 'fries'
  | 'chicken-box'
  | 'sides-box'
  | 'soda'
  | 'diet-soda'
  | 'water-bottle'
  | 'sun-top'
  | 'kids-box'
  | 'kids-toy';

export type HandItemType =
  | 'raw-patty'
  | 'cooked-patty'
  | 'burnt-patty'
  | 'raw-bun'
  | 'toasted-bun'
  | 'fries-basket-raw'
  | 'fries-cup'
  | 'chicken-box'
  | 'sides-box'
  | 'empty-cup'
  | 'soda-cup'
  | 'diet-soda-cup'
  | 'water-bottle'
  | 'sun-top'
  | 'kids-box'
  | 'kids-toy'
  | 'broom'
  | `tray-${MenuItemId}`;

export type SupplyItemId =
  | 'buns'
  | 'cheese'
  | 'patties'
  | 'chicken'
  | 'fries'
  | 'sides'
  | 'veggies'
  | 'sauces'
  | 'drinks';

export type SupplyStock = Record<SupplyItemId, number>;

export interface SupplyCatalogItem {
  id: SupplyItemId;
  packSize: number;
  cost: number;
}

export const SUPPLY_CATALOG: SupplyCatalogItem[] = [
  { id: 'buns', packSize: 10, cost: 8 },
  { id: 'cheese', packSize: 12, cost: 9 },
  { id: 'patties', packSize: 10, cost: 16 },
  { id: 'chicken', packSize: 10, cost: 15 },
  { id: 'fries', packSize: 12, cost: 10 },
  { id: 'sides', packSize: 10, cost: 11 },
  { id: 'veggies', packSize: 14, cost: 7 },
  { id: 'sauces', packSize: 14, cost: 6 },
  { id: 'drinks', packSize: 12, cost: 8 },
];

export type WorkerRole =
  | 'cashier'
  | 'grill-chef'
  | 'fry-cook'
  | 'prep-runner'
  | 'barista'
  | 'floor-host'
  | 'supply-manager'
  | 'delivery-rider'
  | 'vip-saud';

export type WorkerShiftSchedule = 'all' | 'day' | 'night';

export interface WorkerProgressState {
  level: number;
  xp: number;
  energy: number;
  schedule: WorkerShiftSchedule;
  resting: boolean;
}

export type DeliverySpeedTier = 'lightning' | 'fast' | 'on-time' | 'standard';

export interface DeliveryRouteSnapshot {
  orderId: number;
  customerName: string;
  platform: 'HungerStation' | 'Jahez' | 'Arbish App';
  neighborhood: string;
  distance: number;
  payout: number;
  bonus: number;
  baseBonus?: number;
  tipMultiplier?: number;
  patienceRatio?: number;
  speedTier?: DeliverySpeedTier;
  timeLeft: number;
}

export interface GpsDeliveryStop {
  orderId: number;
  customerName: string;
  platform: 'HungerStation' | 'Jahez' | 'Arbish App';
  neighborhood: string;
  x: number;
  z: number;
  status: 'pending' | 'accepted';
  payout: number;
  bonus: number;
  tipMultiplier?: number;
  patienceRatio?: number;
  timeLeft: number;
  maxTime: number;
  distance: number;
  isActive: boolean;
}

export interface GpsCustomerDot {
  id: string;
  x: number;
  z: number;
  kind: 'walk-in' | 'vip' | 'family' | 'pickup';
}

export interface GpsLandmark {
  id: string;
  label: string;
  kind: 'arbish' | 'home' | 'competitor' | 'plaza';
  x: number;
  z: number;
  accentHex?: string;
}

export type TrafficLightColor = 'green' | 'yellow' | 'red';

export interface GpsTrafficSignal {
  id: string;
  label: string;
  x: number;
  z: number;
  state: TrafficLightColor;
  timeLeft: number;
  pedestrianActive: boolean;
  pedestrians: Array<{ x: number; z: number }>;
}

export interface GpsMapSnapshot {
  carX: number;
  carZ: number;
  carHeading: number;
  speedKmh: number;
  driveTarget: {
    kind: 'delivery' | 'home' | 'work';
    label: string;
    x: number;
    z: number;
    distance: number;
    timeLeft?: number;
    bonus?: number;
    tipMultiplier?: number;
    patienceRatio?: number;
  } | null;
  deliveryStops: GpsDeliveryStop[];
  customerDots: GpsCustomerDot[];
  landmarks: GpsLandmark[];
  activeOrderCount: number;
  trafficSignals: GpsTrafficSignal[];
  nearestSignal: {
    label: string;
    state: TrafficLightColor;
    distance: number;
    timeLeft: number;
    pedestrianActive: boolean;
  } | null;
  trafficViolations: number;
}

export interface WorkerCatalogItem {
  role: WorkerRole;
  cost: number;
}

export const WORKER_CATALOG: WorkerCatalogItem[] = [
  { role: 'cashier', cost: 35 },
  { role: 'barista', cost: 40 },
  { role: 'fry-cook', cost: 45 },
  { role: 'floor-host', cost: 50 },
  { role: 'grill-chef', cost: 55 },
  { role: 'supply-manager', cost: 65 },
  { role: 'prep-runner', cost: 70 },
  { role: 'delivery-rider', cost: 80 },
  { role: 'vip-saud', cost: 1000 },
];

export interface MenuDefinition {
  id: MenuItemId;
  name: string;
  shortName: string;
  price: number;
  prepTimeTarget: number;
  steps: string[];
}

export const ARBISH_MENU: Record<MenuItemId, MenuDefinition> = {
  'classic-burger': {
    id: 'classic-burger',
    name: 'Arbish Classic',
    shortName: 'Arbish Classic',
    price: 23,
    prepTimeTarget: 42,
    steps: ['Toasted Bun', 'Seared Patty', 'Cheese + Lettuce', 'Top Bun'],
  },
  'double-burger': {
    id: 'double-burger',
    name: 'Double Smash',
    shortName: 'Double Smash',
    price: 23,
    prepTimeTarget: 50,
    steps: ['Toasted Bun', '2x Seared Patty', 'Double Cheese + Tomato', 'Top Bun'],
  },
  'truffle-smash': {
    id: 'truffle-smash',
    name: 'Supreme Smash',
    shortName: 'Supreme Smash',
    price: 24,
    prepTimeTarget: 48,
    steps: ['Toasted Bun', 'Seared Patty', 'Cheese + Signature Sauce', 'Top Bun'],
  },
  'crispy-chicken-burger': {
    id: 'crispy-chicken-burger',
    name: 'Nashville Strips',
    shortName: 'Nashville Strips',
    price: 26,
    prepTimeTarget: 42,
    steps: ['Chicken Strips', 'Spicy / Classic Sauce'],
  },
  'chicken-bites': {
    id: 'chicken-bites',
    name: 'Chicken Strips',
    shortName: 'Chicken Strips',
    price: 25,
    prepTimeTarget: 35,
    steps: ['Fry Strips Basket', 'Serve Chicken Strips'],
  },
  'brisket-fries': {
    id: 'brisket-fries',
    name: 'Brisket Fries',
    shortName: 'Brisket Fries',
    price: 22,
    prepTimeTarget: 46,
    steps: ['Fries', 'Seared Patty', 'Cheese + Pomegranate Sauce'],
  },
  'nashville-fries': {
    id: 'nashville-fries',
    name: 'Nashville Fries',
    shortName: 'Nashville Fries',
    price: 21,
    prepTimeTarget: 42,
    steps: ['Fries', 'Chicken Strips', 'Spicy / Signature Sauce'],
  },
  'arbish-fries': {
    id: 'arbish-fries',
    name: 'Arbish Fries',
    shortName: 'Arbish Fries',
    price: 21,
    prepTimeTarget: 44,
    steps: ['Fries', 'Chicken Strips', 'Cheese + Jalapeño'],
  },
  'loaded-fries': {
    id: 'loaded-fries',
    name: 'Fries',
    shortName: 'Fries',
    price: 6,
    prepTimeTarget: 28,
    steps: ['Fry Potato Basket', 'Spiced Crispy Fries'],
  },
  'jalapeno-bites': {
    id: 'jalapeno-bites',
    name: 'Jalapeño Bites',
    shortName: 'Jalapeño Bites',
    price: 12,
    prepTimeTarget: 36,
    steps: ['Fry Sides Basket', '+ Jalapeño (4 pcs)'],
  },
  'cheesy-bites': {
    id: 'cheesy-bites',
    name: 'Cheesy Bites',
    shortName: 'Cheesy Bites',
    price: 10,
    prepTimeTarget: 34,
    steps: ['Fry Sides Basket', '+ Cheese (4 pcs)'],
  },
  'mozzarella-sticks': {
    id: 'mozzarella-sticks',
    name: 'Mozzarella Sticks',
    shortName: 'Mozzarella Sticks',
    price: 9,
    prepTimeTarget: 34,
    steps: ['Fry Sides Basket', '+ Mozzarella (4 pcs)'],
  },
  'onion-rings': {
    id: 'onion-rings',
    name: 'Onion Rings',
    shortName: 'Onion Rings',
    price: 9,
    prepTimeTarget: 32,
    steps: ['Fry Sides Basket', 'Serve Onion Rings (6 pcs)'],
  },
  'cheese-sauce': {
    id: 'cheese-sauce',
    name: 'Cheese Sauce',
    shortName: 'Cheese Sauce',
    price: 2,
    prepTimeTarget: 18,
    steps: ['Cheese Sauce Cup', 'Plate Tray'],
  },
  'spicy-sauce': {
    id: 'spicy-sauce',
    name: 'Spicy Sauce',
    shortName: 'Spicy Sauce',
    price: 2,
    prepTimeTarget: 18,
    steps: ['Spicy Sauce Cup', 'Plate Tray'],
  },
  'classic-sauce': {
    id: 'classic-sauce',
    name: 'Classic Sauce',
    shortName: 'Classic Sauce',
    price: 2,
    prepTimeTarget: 18,
    steps: ['Classic Sauce Cup', 'Plate Tray'],
  },
  'maple-sauce': {
    id: 'maple-sauce',
    name: 'Maple Sauce',
    shortName: 'Maple Sauce',
    price: 2,
    prepTimeTarget: 18,
    steps: ['Maple Sauce Cup', 'Plate Tray'],
  },
  'cherry-sauce': {
    id: 'cherry-sauce',
    name: 'Cherry Sauce',
    shortName: 'Cherry Sauce',
    price: 2,
    prepTimeTarget: 18,
    steps: ['Cherry Sauce Cup', 'Plate Tray'],
  },
  'soft-drink': {
    id: 'soft-drink',
    name: 'Pepsi',
    shortName: 'Pepsi',
    price: 4,
    prepTimeTarget: 18,
    steps: ['Grab Pepsi Can (Drinks Fridge)'],
  },
  'diet-soda': {
    id: 'diet-soda',
    name: 'Diet Pepsi',
    shortName: 'Diet Pepsi',
    price: 4,
    prepTimeTarget: 18,
    steps: ['Grab Diet Pepsi Can (Drinks Fridge)'],
  },
  'water-bottle': {
    id: 'water-bottle',
    name: 'Water',
    shortName: 'Water',
    price: 1,
    prepTimeTarget: 14,
    steps: ['Grab Bottled Water from Drink Cooler'],
  },
  'sun-top': {
    id: 'sun-top',
    name: 'Sun Top',
    shortName: 'Sun Top',
    price: 3,
    prepTimeTarget: 14,
    steps: ['Grab Sun Top Pack (Cold Fridge Cooler)'],
  },
  'kids-meal': {
    id: 'kids-meal',
    name: 'Kids Meal',
    shortName: 'Kids Meal',
    price: 19,
    prepTimeTarget: 52,
    steps: ['Kids Box', 'Surprise Toy', 'Burger or Strips', 'Fries + Pepsi'],
  },
  'bites-combo': {
    id: 'bites-combo',
    name: 'Arbish Classic Meal',
    shortName: 'Classic Meal',
    price: 30,
    prepTimeTarget: 62,
    steps: ['Arbish Classic', 'Fries', 'Pepsi'],
  },
  'spicy-chicken-meal': {
    id: 'spicy-chicken-meal',
    name: 'Chicken Strips Meal',
    shortName: 'Strips Meal',
    price: 32,
    prepTimeTarget: 56,
    steps: ['Chicken Strips', 'Fries', 'Pepsi'],
  },
  'double-smash-meal': {
    id: 'double-smash-meal',
    name: 'Double Smash Meal',
    shortName: 'Double Meal',
    price: 30,
    prepTimeTarget: 68,
    steps: ['Double Smash', 'Fries', 'Pepsi'],
  },
};

export interface OrderTicket {
  id: number;
  customerId: string;
  customerName: string;
  itemId: MenuItemId;
  items?: MenuItemId[];
  servedItems?: MenuItemId[];
  isFamily?: boolean;
  isKid?: boolean;
  isBusinessman?: boolean;
  dealRewardCredits?: number;
  familyLabel?: string;
  taken: boolean;
  source: 'walk-in' | 'online';
  seatLabel?: string;
  platform?: 'HungerStation' | 'Jahez' | 'Arbish App';
  neighborhood?: string;
  driverName?: string;
  payout?: number;
  patience: number;
  maxPatience: number;
  createdAt: number;
}

export interface GrillSlotSnapshot {
  index: number;
  state: 'empty' | 'raw' | 'seared' | 'ready' | 'burnt';
  progress: number;
}

export interface FryerSlotSnapshot {
  index: number;
  kind: 'fries' | 'chicken' | 'sides';
  state: 'idle' | 'frying' | 'ready' | 'burnt';
  progress: number;
}

export interface AssemblySnapshot {
  layers: IngredientId[];
  matchedItem: MenuItemId | null;
}

export interface DrinkSlotSnapshot {
  state: 'empty' | 'filling' | 'ready';
  flavor: 'Cola' | 'Diet' | 'Citrus' | 'Berry';
  progress: number;
}

export type DailyChallengeId =
  | 'burgers-rush'
  | 'fries-blitz'
  | 'delivery-sprint'
  | 'drinks-refresh'
  | 'combo-streak'
  | 'shift-orders'
  | 'tips-hustle';

export interface DailyChallengeSnapshot {
  id: DailyChallengeId;
  progress: number;
  target: number;
  timeLeft: number | null;
  timeLimit: number | null;
  reward: number;
  status: 'active' | 'completed' | 'failed';
  completedCount: number;
}

export type DailyMissionId =
  | 'serve-10-customers'
  | 'serve-6-burgers'
  | 'dispatch-5-deliveries'
  | 'serve-6-sides'
  | 'serve-5-drinks'
  | 'earn-180-riyal'
  | 'reach-6-streak';

export interface DailyMissionSnapshot {
  id: DailyMissionId;
  dateKey: string;
  progress: number;
  target: number;
  reward: number;
  completed: boolean;
  assignedOnFirstLoginToday: boolean;
}

export type RandomEventId =
  | 'vip-convoy'
  | 'hungerstation-surge'
  | 'double-tips'
  | 'turbo-kitchen'
  | 'patience-boost'
  | 'mystery-critic'
  | 'credit-rain';

export interface RandomEventSnapshot {
  id: RandomEventId;
  timeLeft: number;
  duration: number;
}

export type CareerBadgeId =
  | 'first-ticket'
  | 'counter-rookie'
  | 'fryer-apprentice'
  | 'rush-regular'
  | 'sauce-alchemist'
  | 'grill-master'
  | 'app-courier-ace'
  | 'naseem-favorite'
  | 'twin-station-pro'
  | 'late-night-legend'
  | 'velvet-lounge-captain'
  | 'arbish-grandmaster'
  | 'makkah-plaza-icon'
  | 'boulevard-tycoon'
  | 'midnight-sovereign'
  | 'royal-chef-supreme'
  | 'immortal-flame'
  | 'eternal-arbish-mythic'
  | 'burger-specialist'
  | 'patty-architect'
  | 'streak-spark'
  | 'streak-inferno'
  | 'riyal-rainmaker'
  | 'naseem-mogul'
  | 'golden-register'
  | 'dedicated-crew'
  | 'shift-veteran'
  | 'quarter-century-shift'
  | 'challenge-crusher'
  | 'seven-day-regular'
  | 'spotless-sweep'
  | 'footprint-tracker'
  | 'dining-room-keeper'
  | 'hygiene-grandmaster'
  | 'solo-burger-100';

export type CreditPerkId =
  | 'cash-500'
  | 'max-stock'
  | 'double-pay'
  | 'hire-saud'
  | 'skip-shift';

export type StatUpgradeId =
  | 'customer-pay'
  | 'staff-capacity'
  | 'staff-speed'
  | 'player-speed'
  | 'kitchen-speed'
  | 'customer-patience';

export interface StatUpgradeConfig {
  id: StatUpgradeId;
  maxLevel: number;
  costs: number[];
  bonusPerLevel: number;
  accent: 'emerald' | 'amber' | 'sky' | 'rose' | 'orange' | 'violet';
}

export const STAT_UPGRADE_CATALOG: StatUpgradeConfig[] = [
  {
    id: 'customer-pay',
    maxLevel: 5,
    costs: [75, 160, 280, 440, 680],
    bonusPerLevel: 18,
    accent: 'emerald',
  },
  {
    id: 'staff-capacity',
    maxLevel: 4,
    costs: [90, 200, 360, 580],
    bonusPerLevel: 1,
    accent: 'amber',
  },
  {
    id: 'staff-speed',
    maxLevel: 5,
    costs: [80, 175, 310, 490, 720],
    bonusPerLevel: 22,
    accent: 'sky',
  },
  {
    id: 'player-speed',
    maxLevel: 5,
    costs: [60, 130, 230, 360, 540],
    bonusPerLevel: 12,
    accent: 'rose',
  },
  {
    id: 'kitchen-speed',
    maxLevel: 5,
    costs: [70, 150, 260, 410, 620],
    bonusPerLevel: 18,
    accent: 'orange',
  },
  {
    id: 'customer-patience',
    maxLevel: 5,
    costs: [65, 140, 245, 390, 580],
    bonusPerLevel: 10,
    accent: 'violet',
  },
];

export function getNextStatUpgradeCost(id: StatUpgradeId, currentLevel: number): number | null {
  const cfg = STAT_UPGRADE_CATALOG.find((item) => item.id === id);
  if (!cfg || currentLevel >= cfg.maxLevel) return null;
  const idx = Math.max(0, Math.floor(currentLevel));
  return cfg.costs[idx] ?? null;
}

export interface ClaimedCouponVoucher {
  id: string;
  code: string;
  claimedAt: string;
  discountPct: number;
}

export interface KidsMealRewardCard {
  id: string;
  code: string;
  unlockedAt: string;
  shiftNumber: number;
  creditsAwarded: number;
}

export const KIDS_MEAL_CARD_CLOSED_SRC =
  '/assets/aistudio/Screenshot_1448-07-01_at_3.03.56_PM_55e04cac.png';
export const KIDS_MEAL_CARD_OPEN_SRC =
  '/assets/aistudio/Screenshot_1448-07-01_at_3.07.52_PM_f3755bf2.png';

export interface Burger100RewardCard {
  id: string;
  code: string;
  unlockedAt: string;
  burgersServed: number;
  shiftNumber: number;
  discountPct: number;
  creditsAwarded: number;
}

export const BURGER_100_TARGET = 100;
export const BURGER_100_CARD_OPEN_SRC =
  '/assets/aistudio/Screenshot_1448-07-19_at_6.07.26_PM_3ad32f2b.png';
export const BURGER_100_CARD_CLOSED_SRC =
  '/assets/aistudio/Screenshot_1448-07-19_at_5.59.06_PM_4257f48d.png';

export interface UpdateHistoryEntry {
  buildId: string;
  webVersion: string;
  title: string;
  notes: string;
  publishedAt: string;
  publishedBy: string;
  scope: 'all' | 'preview';
}

export interface PendingUpdateState {
  activeBuildId: string;
  publishedBuildId: string;
  publishedWebVersion: string;
  publishedAt: string | null;
  publishedBy: string | null;
  pendingBuildId: string | null;
  pendingWebVersion: string | null;
  pendingTitle: string | null;
  pendingNotes: string | null;
  detectedAt: string | null;
  previewRooms: string[];
  history: UpdateHistoryEntry[];
}

export const SHERU_BHAI_PORTRAIT_SRC =
  '/assets/aistudio/Screenshot_1448-07-02_at_3.13.18_PM_07eb5297.png';
export const SHERU_BHAI_OFFER_AMOUNT = 10000;
export const SHERU_BHAI_SONG_ID = '_zyna5HtoXY';
export const SHERU_BHAI_SONG_URL = 'https://youtu.be/_zyna5HtoXY';

export const OFFICIAL_RESTAURANT_ADDRESS_LINES = [
  'MENA6665',
  '6665 - Al Naseem District',
  'Mecca 24245 - 3418',
  'Saudi Arabia',
] as const;

export interface CareerStats {
  credits: number;
  creditedBadges?: CareerBadgeId[];
  coupons25?: number;
  coupon25Codes?: string[];
  coupon10kTiersClaimed?: number;
  claimedCoupons?: ClaimedCouponVoucher[];
  kidsMealCards?: KidsMealRewardCard[];
  burger100Cards?: Burger100RewardCard[];
  bestSoloBurgersInOneGame?: number;
  totalBurgersServed: number;
  totalBurgersGrilled?: number;
  totalCleanups?: number;
  totalOrdersServed: number;
  totalMoneyEarned: number;
  highestShiftScore: number;
  highestStreak: number;
  highestShiftReached: number;
  shiftsCompleted: number;
  challengesCompleted: number;
  dailyMissionsCompleted?: number;
  unlockedBadges: CareerBadgeId[];
  dailyStreak: number;
  bestDailyStreak: number;
  lastActiveDay: string | null;
  visitedRestaurants?: NeighborRestaurantId[];
  neighborOrdersCount?: number;
  sheruBhaiDealsAccepted?: number;
  sheruBhaiDeparted?: boolean;
  statUpgrades?: Partial<Record<StatUpgradeId, number>>;
}

export const OWNER_USERNAME = 'raed020160';

export function isOwnerUsername(name: string | null | undefined): boolean {
  return (name ?? '').trim().toLowerCase() === OWNER_USERNAME;
}

export type PlayerRoleId =
  | 'staff'
  | 'chef'
  | 'waiter'
  | 'cashier'
  | 'barista'
  | 'fry-cook'
  | 'delivery'
  | 'manager';

export const DEFAULT_PLAYER_ROLE: PlayerRoleId = 'staff';
export const PLAYER_ROLE_STORAGE_KEY = 'arbish-player-role-v1';

export const PLAYER_ROLE_LIST: Array<{
  id: PlayerRoleId;
  badge: string;
  accentHex: string;
}> = [
  { id: 'chef', badge: 'CHEF', accentHex: '#f8fafc' },
  { id: 'waiter', badge: 'WAITER', accentHex: '#e11d48' },
  { id: 'cashier', badge: 'CASHIER', accentHex: '#ef4444' },
  { id: 'barista', badge: 'BARISTA', accentHex: '#2563eb' },
  { id: 'fry-cook', badge: 'FRY COOK', accentHex: '#f97316' },
  { id: 'delivery', badge: 'RIDER', accentHex: '#10b981' },
  { id: 'manager', badge: 'MANAGER', accentHex: '#f59e0b' },
  { id: 'staff', badge: 'STAFF', accentHex: '#ef4444' },
];

export const STAFF_SHIRT_ASSET_URL =
  '/assets/aistudio/Screenshot_1448-07-08_at_2.14.37_PM_1f771b60.png';
export const STAFF_UNIFORM_SHEET_ASSET_URL = STAFF_SHIRT_ASSET_URL;
export const STAFF_CAP_ASSET_URL =
  '/assets/aistudio/Screenshot_1448-07-07_at_3.07.25_PM_a7381f4d.png';
export const STUDIO_NAME = "Burger's studio";
export const STUDIO_LOGO_ASSET_URL =
  '/assets/aistudio/Screenshot_1448-07-09_at_1.02.40_PM_ad98b85f.png';
export const DEV_STUDIO_NAME = "Raed's studio";

export const ROLE_DEFAULT_UNIFORMS: Record<
  PlayerRoleId,
  { shirtColor: number; pantsColor: number }
> = {
  chef: { shirtColor: 0xf8fafc, pantsColor: 0x18181b },
  delivery: { shirtColor: 0x10b981, pantsColor: 0x0f172a },
  waiter: { shirtColor: 0xf8fafc, pantsColor: 0x09090b },
  cashier: { shirtColor: 0xef4444, pantsColor: 0x1e293b },
  barista: { shirtColor: 0x2563eb, pantsColor: 0x0f172a },
  'fry-cook': { shirtColor: 0xf97316, pantsColor: 0x27272a },
  manager: { shirtColor: 0x111827, pantsColor: 0x09090b },
  staff: { shirtColor: 0x09090b, pantsColor: 0x09090b },
};

export function isValidPlayerRole(val: unknown): val is PlayerRoleId {
  return (
    val === 'staff' ||
    val === 'chef' ||
    val === 'waiter' ||
    val === 'cashier' ||
    val === 'barista' ||
    val === 'fry-cook' ||
    val === 'delivery' ||
    val === 'manager'
  );
}

export function loadPlayerRole(): PlayerRoleId {
  try {
    const raw = window.localStorage.getItem(PLAYER_ROLE_STORAGE_KEY);
    if (isValidPlayerRole(raw)) return raw;
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_PLAYER_ROLE;
}

export function savePlayerRole(role: PlayerRoleId): void {
  try {
    window.localStorage.setItem(PLAYER_ROLE_STORAGE_KEY, role);
  } catch {
    // Ignore storage issues
  }
}

export interface OnlinePlayerSnapshot {
  id: string;
  name: string;
  shirtColor: number;
  pantsColor?: number;
  role?: PlayerRoleId;
  apronStyle?: ApronStyleId;
  capStyle?: CapStyleId;
  customClothesId?: string | null;
  customClothesDataUrl?: string | null;
  customAvatarFace?: string | null;
  customAvatarBody?: string | null;
  x: number;
  y: number;
  z: number;
  yaw: number;
  heldItem: HandItemType | null;
  sprinting: boolean;
  flying: boolean;
  speedBoost?: boolean;
  frozen: boolean;
  muted: boolean;
  noclip: boolean;
  isHost: boolean;
  isAdmin: boolean;
  isStaffAdmin?: boolean;
  isOwner: boolean;
  joinedAt: string;
  voiceJoined?: boolean;
  voiceMuted?: boolean;
}

export type VoiceSignalType = 'offer' | 'answer' | 'ice-candidate';

export interface VoiceSignalMessage {
  fromPlayerId: string;
  signalType: VoiceSignalType;
  payload: unknown;
}

export interface VoiceInputDevice {
  deviceId: string;
  label: string;
}

export interface VoicePeerState {
  playerId: string;
  playerName: string;
  connectionState: string;
  speaking: boolean;
  mutedByRemote: boolean;
  mutedLocally: boolean;
  volume: number;
}

export interface VoiceChatSnapshot {
  supported: boolean;
  joined: boolean;
  connecting: boolean;
  muted: boolean;
  deafened: boolean;
  pushToTalk: boolean;
  pttActive: boolean;
  localSpeaking: boolean;
  localLevel: number;
  selectedDeviceId: string;
  devices: VoiceInputDevice[];
  peers: VoicePeerState[];
  error: string | null;
}

export interface AiCoachAdvice {
  headline: string;
  steps: string[];
  recommendedStation: StationId | 'none';
  urgency: 'urgent' | 'tip' | 'normal';
  ts: number;
}

export interface AiCoachChatItem {
  role: 'user' | 'assistant';
  text: string;
}

export type StaffAdminActionId =
  | 'add-100'
  | 'max-stock'
  | 'instant-cook'
  | 'clean-burnt'
  | 'spawn-customer'
  | 'cycle-weather'
  | 'toggle-fly'
  | 'toggle-speed'
  | 'toggle-bright-lights'
  | 'tp-counter'
  | 'tp-grill'
  | 'tp-plaza';

export interface StaffAdminGrantRecord {
  key: string;
  displayName: string;
  clientId: string | null;
  grantedBy: string;
  grantedAt: string;
}

export interface BannedPlayerEntry {
  clientId: string;
  name: string;
  reason: string;
  bannedAt: string;
}

export interface PartyChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  system?: boolean;
}

export interface SharedGameStatePayload {
  phase: 'title' | 'playing' | 'shift-end' | 'game-complete';
  shiftNumber: number;
  shiftTimeLeft: number;
  weather: WeatherType;
  money: number;
  tips: number;
  ordersServed: number;
  shiftOrdersServed: number;
  shiftOrderTarget: number;
  ordersMissed: number;
  streak: number;
  bestStreak: number;
  rating: number;
  stock: SupplyStock;
  workers: WorkerRole[];
  onlineOrdersEnabled: boolean;
  onlineDispatched: number;
  freezeClock: boolean;
  unlimitedShiftMode?: boolean;
  version: number;
}

export interface ServerAnnouncementBanner {
  id?: string;
  text: string;
  sender: string;
  ts: number;
  expiresAt?: number;
  liveTyping?: boolean;
}

export interface PartyRoomSnapshot {
  connected: boolean;
  connecting?: boolean;
  connectionError?: string | null;
  roomCode: string | null;
  isPrivateParty: boolean;
  localPlayerId: string | null;
  hostPlayerId: string | null;
  players: OnlinePlayerSnapshot[];
  banned: BannedPlayerEntry[];
  chat: PartyChatMessage[];
  allFrozen: boolean;
  announcement: ServerAnnouncementBanner | null;
  kickedOrBannedReason: string | null;
}

export interface CustomerReview {
  id: number;
  customerName: string;
  isVip?: boolean;
  isFamily?: boolean;
  isKid?: boolean;
  familyLabel?: string;
  channel: 'walk-in' | 'online';
  platform?: 'HungerStation' | 'Jahez' | 'Arbish App';
  itemIds: MenuItemId[];
  itemNames: string[];
  stars: number;
  timeRating: number;
  orderRating: number;
  speedTier: 'lightning' | 'fast' | 'standard' | 'late' | 'timeout';
  waitSeconds: number;
  accuracyPct: number;
  wrongDishAttempted?: boolean;
  outcome: 'served' | 'timeout';
  commentEn: string;
  commentAr: string;
  shiftNumber: number;
  clockLabel: string;
  ts: number;
}

export interface ServePayoutBreakdown {
  id: number;
  itemName: string;
  customerName: string;
  channel: 'walk-in' | 'online';
  accuracyPct: number;
  speedRatio: number;
  speedTier: 'lightning' | 'fast' | 'standard' | 'late';
  basePay: number;
  accuracyBonus: number;
  speedBonus: number;
  streakBonus: number;
  totalEarned: number;
  starsGiven?: number;
  isFamilyOrder?: boolean;
  itemCount?: number;
}

export type OmniToolMode =
  | 'grab'
  | 'clone'
  | 'scale'
  | 'rotate'
  | 'paint'
  | 'spawn'
  | 'teleport'
  | 'launch'
  | 'delete';

export type OmniToolSpawnKind =
  | 'burger'
  | 'fries'
  | 'table'
  | 'customer'
  | 'vip'
  | 'car'
  | 'crate';

export interface BusinessmanDealSnapshot {
  ticketId: number;
  customerName: string;
  phase: 'entering' | 'queuing' | 'waiting-deal' | 'completed';
  servedCount: number;
  totalRequired: number;
  rewardCredits: number;
  patience: number;
  maxPatience: number;
  taken: boolean;
}

export type SheruBhaiPhase =
  | 'none'
  | 'arriving'
  | 'cutscene'
  | 'offer'
  | 'takeover-cutscene'
  | 'farewell-cutscene'
  | 'accepted-exiting'
  | 'declined-exiting';

export interface SheruBhaiEventSnapshot {
  phase: SheruBhaiPhase;
  cutsceneProgress: number;
  cutsceneStep: number;
  offerAmount: number;
  decision: 'pending' | 'accepted' | 'declined';
  songActive: boolean;
}

export type AnasInspectionPhase = 'inspecting' | 'exiting' | 'verdict';

export type AnasInspectionCheckpointId =
  | 'entrance'
  | 'dining-f1'
  | 'dining-f2'
  | 'kitchen'
  | 'storage'
  | 'back-exit'
  | 'outside-rating';

export interface AnasInspectionSnapshot {
  phase: AnasInspectionPhase;
  shiftMilestone: number;
  checkpointId: AnasInspectionCheckpointId;
  progress: number;
  fastForward: boolean;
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
}

export interface GameHudSnapshot {
  phase: 'title' | 'playing' | 'shift-end' | 'game-complete';
  shiftNumber: number;
  shiftClockLabel: string;
  shiftTimeLeft: number;
  unlimitedShiftMode: boolean;
  weather: WeatherType;
  money: number;
  tips: number;
  ordersServed: number;
  shiftOrdersServed: number;
  shiftOrderTarget: number;
  shiftOrderBreakdown?: Partial<Record<MenuItemId, number>>;
  lastShiftCreditsEarned?: number;
  ordersMissed: number;
  streak: number;
  bestStreak: number;
  rating: number;
  reviews?: CustomerReview[];
  totalReviewsCount?: number;
  avgReviewStars?: number;
  heldTrayAccuracy?: number;
  avgAccuracy?: number;
  lastServeBreakdown?: ServePayoutBreakdown | null;
  businessmanDeal?: BusinessmanDealSnapshot | null;
  soloBurgersServedThisRun?: number;
  soloRunActive?: boolean;
  tutorialMode: boolean;
  tutorialStep: number;
  tutorialTitle: string | null;
  tutorialHint: string | null;
  heldItem: HandItemType | null;
  heldLabel: string;
  hoverPrompt: string | null;
  hoverSubPrompt: string | null;
  activeStation: StationId | null;
  isPointerLocked: boolean;
  freeMouseLook: boolean;
  freeCam: boolean;
  flyMode: boolean;
  noclip: boolean;
  afkMode: boolean;
  godMode: boolean;
  freezeClock: boolean;
  speedBoost: boolean;
  superSpeed: boolean;
  superJump: boolean;
  brightLights: boolean;
  neonOverdrive: boolean;
  sprinting: boolean;
  crouched: boolean;
  focusZoom: boolean;
  frozenByAdmin: boolean;
  mutedByAdmin: boolean;
  autoServeMode: boolean;
  infiniteSupplies: boolean;
  doublePayoutMode: boolean;
  turboKitchen: boolean;
  cameraFov: number;
  graphicsQuality?: GraphicsQualityMode;
  tickets: OrderTicket[];
  onlineOrdersEnabled: boolean;
  onlineDispatched: number;
  grillSlots: GrillSlotSnapshot[];
  fryerSlots: FryerSlotSnapshot[];
  assembly: AssemblySnapshot;
  drinkSlot: DrinkSlotSnapshot;
  stock: SupplyStock;
  workers: WorkerRole[];
  dailyChallenge: DailyChallengeSnapshot;
  dailyMission: DailyMissionSnapshot;
  careerStats: CareerStats;
  controllerConnected: boolean;
  controllerEnabled: boolean;
  controllerCount: number;
  controllerName: string | null;
  controllerPromptStyle: 'ps5' | 'xbox' | 'generic';
  toastMessage: string | null;
  omniToolActive?: boolean;
  omniToolMode?: OmniToolMode;
  omniToolGrabbedName?: string | null;
  omniToolSpawnKind?: OmniToolSpawnKind;
  omniToolDistance?: number;
  omniToolUndoCount?: number;
  thirdPersonCam?: boolean;
  flashlightOn?: boolean;
  cruiseWalk?: boolean;
  activeEmote?: string | null;
  freezeCustomers?: boolean;
  infinitePatience?: boolean;
  weatherLocked?: boolean;
  partyLights?: boolean;
  lowGravity?: boolean;
  adminSpeedMult?: number;
  isRushShift: boolean;
  activeRandomEvent: RandomEventSnapshot | null;
  shiftDepartureReady: boolean;
  boardingBlueCar: boolean;
  blueCarDistance: number | null;
  drivingCar: boolean;
  carSpeedKmh: number;
  carHeadlightsOn: boolean;
  ridingBike?: boolean;
  bikeSpeedKmh?: number;
  bikeHeadlightsOn?: boolean;
  deliveryBikeDistance?: number | null;
  riderDeliveriesCompleted?: number;
  driveHomePhase: DriveHomePhase;
  driveHomeDistance: number | null;
  nearHomeDoor: boolean;
  nearHomeBed: boolean;
  nearWorkArrival: boolean;
  pendingNextShiftNumber: number;
  overtimeActive?: boolean;
  overtimeTimeLeft?: number;
  shiftFailed?: boolean;
  bossMode: boolean;
  activeNeighborRestaurantId: NeighborRestaurantId | null;
  nearbyNeighborCounterId: NeighborRestaurantId | null;
  activeNeighborBuff: NeighborBuffState | null;
  sheruBhaiEvent?: SheruBhaiEventSnapshot | null;
  soldToSheruBhai?: boolean;
  sheruOwned?: boolean;
  sheruDeparted?: boolean;
  activeMessesCount?: number;
  dirtyTableMessesCount?: number;
  floorMessesCount?: number;
  shiftCleanupsCount?: number;
  anasInspection?: AnasInspectionSnapshot | null;
  workerProgress?: Partial<Record<WorkerRole, WorkerProgressState>>;
  deliveryRoute?: DeliveryRouteSnapshot | null;
  gpsMap?: GpsMapSnapshot | null;
}

export type ShiftEndMode = 'drive-home' | 'normal';

export type DriveHomePhase =
  | 'none'
  | 'drive-to-home'
  | 'at-home-outside'
  | 'sleeping'
  | 'drive-to-work';

export type GamepadPromptStyle = 'auto' | 'ps5' | 'xbox' | 'generic';
export type GamepadLayoutPreset = 'standard' | 'lefty' | 'one-hand';

export interface ControllerSettings {
  enabled: boolean;
  promptStyle: GamepadPromptStyle;
  layoutPreset: GamepadLayoutPreset;
  lookSensitivity: number;
  deadzone: number;
  invertY: boolean;
  vibration: boolean;
  dpadAsMoveFallback: boolean;
}

export const DEFAULT_CONTROLLER_SETTINGS: ControllerSettings = {
  enabled: true,
  promptStyle: 'auto',
  layoutPreset: 'standard',
  lookSensitivity: 1.0,
  deadzone: 0.14,
  invertY: false,
  vibration: true,
  dpadAsMoveFallback: false,
};

export interface ConnectedControllerInfo {
  index: number;
  id: string;
  mapping: string;
  buttonsCount: number;
  axesCount: number;
  isDualSense: boolean;
  isPlayStation: boolean;
  isXbox: boolean;
  hasVibration: boolean;
}

export const HAND_ITEM_LABELS: Record<HandItemType, string> = {
  'raw-patty': 'Raw Beef Patty',
  'cooked-patty': 'Seared Beef Patty',
  'burnt-patty': 'Charred Patty (Trash)',
  'raw-bun': 'Soft Burger Bun',
  'toasted-bun': 'Toasted Burger Bun',
  'fries-basket-raw': 'Raw Fries',
  'fries-cup': 'Spiced Fries',
  'chicken-box': 'Crispy Chicken Strips',
  'sides-box': 'Crispy Side Bites',
  'empty-cup': 'Empty Arbish Cup',
  'soda-cup': 'Pepsi',
  'diet-soda-cup': 'Diet Pepsi',
  'water-bottle': 'Bottled Water',
  'sun-top': 'Sun Top',
  'kids-box': 'Arbish Kids Meal Box',
  'kids-toy': 'Arbish Kids Surprise Toy',
  broom: 'Cleaning Broom',
  'tray-classic-burger': 'Tray: Arbish Classic',
  'tray-double-burger': 'Tray: Double Smash',
  'tray-truffle-smash': 'Tray: Supreme Smash',
  'tray-crispy-chicken-burger': 'Tray: Nashville Strips',
  'tray-chicken-bites': 'Tray: Chicken Strips',
  'tray-brisket-fries': 'Tray: Brisket Fries',
  'tray-nashville-fries': 'Tray: Nashville Fries',
  'tray-arbish-fries': 'Tray: Arbish Fries',
  'tray-loaded-fries': 'Tray: Spiced Fries',
  'tray-jalapeno-bites': 'Tray: Jalapeño Bites',
  'tray-cheesy-bites': 'Tray: Cheesy Bites',
  'tray-mozzarella-sticks': 'Tray: Mozzarella Sticks',
  'tray-onion-rings': 'Tray: Onion Rings',
  'tray-cheese-sauce': 'Tray: Cheese Sauce',
  'tray-spicy-sauce': 'Tray: Spicy Sauce',
  'tray-classic-sauce': 'Tray: Classic Sauce',
  'tray-maple-sauce': 'Tray: Maple Sauce',
  'tray-cherry-sauce': 'Tray: Cherry Sauce',
  'tray-soft-drink': 'Tray: Pepsi',
  'tray-diet-soda': 'Tray: Diet Pepsi',
  'tray-water-bottle': 'Tray: Water',
  'tray-sun-top': 'Tray: Sun Top',
  'tray-kids-meal': 'Tray: Kids Meal',
  'tray-bites-combo': 'Tray: Arbish Classic Meal',
  'tray-spicy-chicken-meal': 'Tray: Chicken Strips Meal',
  'tray-double-smash-meal': 'Tray: Double Smash Meal',
};

export type LeaderboardSortKey = 'shift' | 'burgers' | 'money';

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  isOwner: boolean;
  isSelf: boolean;
  highestShiftReached: number;
  totalBurgersServed: number;
  totalBurgersGrilled?: number;
  totalCleanups?: number;
  totalMoneyEarned: number;
  totalOrdersServed: number;
  highestShiftScore: number;
  highestStreak: number;
  shiftsCompleted: number;
  challengesCompleted?: number;
  dailyMissionsCompleted?: number;
  unlockedBadgesCount?: number;
  credits?: number;
  dailyStreak?: number;
  bestDailyStreak?: number;
  highestBadgeId: CareerBadgeId | null;
  updatedAt: string;
}

export interface LeaderboardResponse {
  sort: LeaderboardSortKey;
  entries: LeaderboardEntry[];
  totalPlayers: number;
  myEntry: LeaderboardEntry | null;
  myRanks: {
    shift: number | null;
    burgers: number | null;
    money: number | null;
  };
}

export type AnnouncementTag = 'plan' | 'event' | 'update' | 'notice';

export interface OwnerAnnouncement {
  id: string;
  title: string;
  message: string;
  tag: AnnouncementTag;
  pinned: boolean;
  author: string;
  createdAt: string;
}

export type UniformColorId =
  | 'arbish-crimson'
  | 'makkah-cobalt'
  | 'mint-chef'
  | 'saffron-gold'
  | 'royal-purple'
  | 'midnight-onyx'
  | 'chef-white'
  | 'desert-teal'
  | 'charcoal-slate'
  | 'flame-orange'
  | 'rose-berry'
  | 'espresso-brown';

export interface UniformColorPreset {
  id: UniformColorId;
  color: number;
  hex: string;
}

export const DEFAULT_UNIFORM_COLOR = 0x09090b;
export const UNIFORM_COLOR_STORAGE_KEY = 'arbish-uniform-color-v1';

export const UNIFORM_COLOR_PRESETS: UniformColorPreset[] = [
  { id: 'arbish-crimson', color: 0xef4444, hex: '#ef4444' },
  { id: 'makkah-cobalt', color: 0x2563eb, hex: '#2563eb' },
  { id: 'mint-chef', color: 0x10b981, hex: '#10b981' },
  { id: 'saffron-gold', color: 0xf59e0b, hex: '#f59e0b' },
  { id: 'royal-purple', color: 0x8b5cf6, hex: '#8b5cf6' },
  { id: 'midnight-onyx', color: 0x18181b, hex: '#18181b' },
  { id: 'chef-white', color: 0xf8fafc, hex: '#f8fafc' },
  { id: 'desert-teal', color: 0x14b8a6, hex: '#14b8a6' },
  { id: 'charcoal-slate', color: 0x475569, hex: '#475569' },
  { id: 'flame-orange', color: 0xf97316, hex: '#f97316' },
  { id: 'rose-berry', color: 0xec4899, hex: '#ec4899' },
  { id: 'espresso-brown', color: 0x78350f, hex: '#78350f' },
];

export function colorNumberToHex(color: number): string {
  const safe = Math.max(0, Math.min(0xffffff, Math.round(color)));
  return `#${safe.toString(16).padStart(6, '0')}`;
}

export function hexToColorNumber(hex: string): number | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return parseInt(cleaned, 16);
}

export function loadUniformColor(): number {
  try {
    const raw = window.localStorage.getItem(UNIFORM_COLOR_STORAGE_KEY);
    if (!raw) return DEFAULT_UNIFORM_COLOR;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 0xffffff) {
      return parsed;
    }
    const fromHex = hexToColorNumber(raw);
    if (fromHex !== null) return fromHex;
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_UNIFORM_COLOR;
}

export function saveUniformColor(color: number): void {
  try {
    const safe = Math.max(0, Math.min(0xffffff, Math.round(color)));
    window.localStorage.setItem(UNIFORM_COLOR_STORAGE_KEY, String(safe));
  } catch {
    // Ignore storage issues
  }
}

export type PantsColorId =
  | 'slate-navy'
  | 'midnight-black'
  | 'indigo-denim'
  | 'charcoal-chef'
  | 'khaki-chino'
  | 'olive-cargo'
  | 'crisp-white'
  | 'royal-burgundy';

export interface PantsColorPreset {
  id: PantsColorId;
  color: number;
  hex: string;
}

export const DEFAULT_PANTS_COLOR = 0x09090b;
export const PANTS_COLOR_STORAGE_KEY = 'arbish-pants-color-v1';

export const PANTS_COLOR_PRESETS: PantsColorPreset[] = [
  { id: 'slate-navy', color: 0x1e293b, hex: '#1e293b' },
  { id: 'midnight-black', color: 0x09090b, hex: '#09090b' },
  { id: 'indigo-denim', color: 0x1d4ed8, hex: '#1d4ed8' },
  { id: 'charcoal-chef', color: 0x475569, hex: '#475569' },
  { id: 'khaki-chino', color: 0xa16207, hex: '#a16207' },
  { id: 'olive-cargo', color: 0x3f6212, hex: '#3f6212' },
  { id: 'crisp-white', color: 0xe2e8f0, hex: '#e2e8f0' },
  { id: 'royal-burgundy', color: 0x881337, hex: '#881337' },
];

export function loadPantsColor(): number {
  try {
    const raw = window.localStorage.getItem(PANTS_COLOR_STORAGE_KEY);
    if (!raw) return DEFAULT_PANTS_COLOR;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 0xffffff) {
      return parsed;
    }
    const fromHex = hexToColorNumber(raw);
    if (fromHex !== null) return fromHex;
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_PANTS_COLOR;
}

export function savePantsColor(color: number): void {
  try {
    const safe = Math.max(0, Math.min(0xffffff, Math.round(color)));
    window.localStorage.setItem(PANTS_COLOR_STORAGE_KEY, String(safe));
  } catch {
    // Ignore storage issues
  }
}

export type ApronStyleId =
  | 'role-default'
  | 'sheru-onyx'
  | 'sheru-royal-ivory'
  | 'sheru-crimson-boss';

export interface ApronStylePreset {
  id: ApronStyleId;
  isSheru: boolean;
  primaryHex: string;
  trimHex: string;
  primaryColor: number;
  trimColor: number;
}

export const DEFAULT_APRON_STYLE: ApronStyleId = 'role-default';
export const APRON_STYLE_STORAGE_KEY = 'arbish-apron-style-v1';

export const APRON_STYLE_LIST: ApronStylePreset[] = [
  {
    id: 'role-default',
    isSheru: false,
    primaryHex: '#0f172a',
    trimHex: '#94a3b8',
    primaryColor: 0x0f172a,
    trimColor: 0x94a3b8,
  },
  {
    id: 'sheru-onyx',
    isSheru: true,
    primaryHex: '#0b0b0f',
    trimHex: '#facc15',
    primaryColor: 0x0b0b0f,
    trimColor: 0xfacc15,
  },
  {
    id: 'sheru-royal-ivory',
    isSheru: true,
    primaryHex: '#f8fafc',
    trimHex: '#eab308',
    primaryColor: 0xf8fafc,
    trimColor: 0xeab308,
  },
  {
    id: 'sheru-crimson-boss',
    isSheru: true,
    primaryHex: '#7f1d1d',
    trimHex: '#facc15',
    primaryColor: 0x7f1d1d,
    trimColor: 0xfacc15,
  },
];

export function isValidApronStyle(val: unknown): val is ApronStyleId {
  return (
    val === 'role-default' ||
    val === 'sheru-onyx' ||
    val === 'sheru-royal-ivory' ||
    val === 'sheru-crimson-boss'
  );
}

export function loadApronStyle(): ApronStyleId {
  try {
    const raw = window.localStorage.getItem(APRON_STYLE_STORAGE_KEY);
    if (isValidApronStyle(raw)) return raw;
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_APRON_STYLE;
}

export function saveApronStyle(style: ApronStyleId): void {
  try {
    window.localStorage.setItem(APRON_STYLE_STORAGE_KEY, style);
  } catch {
    // Ignore storage issues
  }
}

export type CapStyleId =
  | 'role-default'
  | 'arbish-staff-cap'
  | 'sheru-crown-cap'
  | 'sheru-ivory-cap'
  | 'sheru-gold-visor';

export interface CapStylePreset {
  id: CapStyleId;
  isSheru: boolean;
  crownHex: string;
  visorHex: string;
  crownColor: number;
  visorColor: number;
}

export const DEFAULT_CAP_STYLE: CapStyleId = 'role-default';
export const CAP_STYLE_STORAGE_KEY = 'arbish-cap-style-v1';

export const CAP_STYLE_LIST: CapStylePreset[] = [
  {
    id: 'role-default',
    isSheru: false,
    crownHex: '#334155',
    visorHex: '#1e293b',
    crownColor: 0x334155,
    visorColor: 0x1e293b,
  },
  {
    id: 'arbish-staff-cap',
    isSheru: false,
    crownHex: '#1f2024',
    visorHex: '#ef4444',
    crownColor: 0x1f2024,
    visorColor: 0x111215,
  },
  {
    id: 'sheru-crown-cap',
    isSheru: true,
    crownHex: '#0b0b0f',
    visorHex: '#facc15',
    crownColor: 0x0b0b0f,
    visorColor: 0xfacc15,
  },
  {
    id: 'sheru-ivory-cap',
    isSheru: true,
    crownHex: '#f8fafc',
    visorHex: '#d97706',
    crownColor: 0xf8fafc,
    visorColor: 0xd97706,
  },
  {
    id: 'sheru-gold-visor',
    isSheru: true,
    crownHex: '#18181b',
    visorHex: '#fbbf24',
    crownColor: 0x18181b,
    visorColor: 0xfbbf24,
  },
];

export function isValidCapStyle(val: unknown): val is CapStyleId {
  return (
    val === 'role-default' ||
    val === 'arbish-staff-cap' ||
    val === 'sheru-crown-cap' ||
    val === 'sheru-ivory-cap' ||
    val === 'sheru-gold-visor'
  );
}

export function loadCapStyle(): CapStyleId {
  try {
    const raw = window.localStorage.getItem(CAP_STYLE_STORAGE_KEY);
    if (isValidCapStyle(raw)) return raw;
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_CAP_STYLE;
}

export function saveCapStyle(style: CapStyleId): void {
  try {
    window.localStorage.setItem(CAP_STYLE_STORAGE_KEY, style);
  } catch {
    // Ignore storage issues
  }
}

export type GraphicsQualityMode = 'performance' | 'balanced' | 'high';
export const GRAPHICS_QUALITY_STORAGE_KEY = 'arbish-graphics-quality-v1';

export function detectMobileOrTablet(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isConsole =
    /PlayStation|Xbox|Nintendo\s*Switch|SteamOS|Steam\s*Deck|Valve|SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV/i.test(
      ua
    );
  if (isConsole) return false;

  const mobileOrTabletUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|Silk|Kindle|PlayBook/i.test(
      ua
    );
  const touchPoints = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
  // Modern iPadOS reports Macintosh in UA while advertising >1 touch points
  const isIpadDesktopUa = touchPoints > 1 && /Mac/i.test(navigator.platform || ua);
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    (window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(hover: none)').matches) &&
    (touchPoints > 0 || window.innerWidth < 1400);

  return mobileOrTabletUa || isIpadDesktopUa || coarsePointer;
}

export function detectDefaultGraphicsQuality(): GraphicsQualityMode {
  return 'balanced';
}

export function loadGraphicsQuality(): GraphicsQualityMode {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
      if (raw === 'performance' || raw === 'balanced' || raw === 'high') {
        return raw;
      }
    }
  } catch {
    // Ignore storage issues
  }
  return detectDefaultGraphicsQuality();
}

export function saveGraphicsQuality(mode: GraphicsQualityMode): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, mode);
    }
  } catch {
    // Ignore storage issues
  }
}

export type TouchControlsVisibilityMode = 'auto' | 'always' | 'hidden';

export type FestivalThemeId = 'normal' | 'eid' | 'ramadan' | 'sheru';

export interface FestivalThemePreset {
  id: FestivalThemeId;
  accentHex: string;
}

export const FESTIVAL_THEME_PRESETS: FestivalThemePreset[] = [
  { id: 'normal', accentHex: '#ef4444' },
  { id: 'eid', accentHex: '#10b981' },
  { id: 'ramadan', accentHex: '#f59e0b' },
  { id: 'sheru', accentHex: '#facc15' },
];

export function isFestivalThemeId(value: unknown): value is FestivalThemeId {
  return value === 'normal' || value === 'eid' || value === 'ramadan' || value === 'sheru';
}

export const SHERU_THEME_DURATION_MS = 24 * 60 * 60 * 1000;
export const SHERU_THEME_PASS_STORAGE_KEY = 'arbish-sheru-theme-pass-v1';

export interface SheruThemePassRecord {
  activatedAt: number;
  expiresAt: number;
}

export type SheruThemePassState =
  | { status: 'unused'; remainingMs: number; expiresAt: null }
  | { status: 'active'; remainingMs: number; expiresAt: number }
  | { status: 'expired'; remainingMs: 0; expiresAt: number };

export function getSheruThemePassStatus(now = Date.now()): SheruThemePassState {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(SHERU_THEME_PASS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SheruThemePassRecord>;
        if (
          typeof parsed.activatedAt === 'number' &&
          Number.isFinite(parsed.activatedAt) &&
          typeof parsed.expiresAt === 'number' &&
          Number.isFinite(parsed.expiresAt)
        ) {
          const remaining = parsed.expiresAt - now;
          if (remaining > 0) {
            return { status: 'active', remainingMs: remaining, expiresAt: parsed.expiresAt };
          }
          return { status: 'expired', remainingMs: 0, expiresAt: parsed.expiresAt };
        }
      }
    }
  } catch {
    // Ignore storage issues
  }
  return { status: 'unused', remainingMs: SHERU_THEME_DURATION_MS, expiresAt: null };
}

export function activateSheruThemePass(now = Date.now()): boolean {
  const current = getSheruThemePassStatus(now);
  if (current.status === 'expired') return false;
  if (current.status === 'active') return true;
  try {
    if (typeof window !== 'undefined') {
      const record: SheruThemePassRecord = {
        activatedAt: now,
        expiresAt: now + SHERU_THEME_DURATION_MS,
      };
      window.localStorage.setItem(SHERU_THEME_PASS_STORAGE_KEY, JSON.stringify(record));
    }
  } catch {
    // Ignore storage issues
  }
  return true;
}

export function expireSheruThemePass(now = Date.now()): void {
  try {
    if (typeof window !== 'undefined') {
      const record: SheruThemePassRecord = {
        activatedAt: now - SHERU_THEME_DURATION_MS - 1000,
        expiresAt: now - 1000,
      };
      window.localStorage.setItem(SHERU_THEME_PASS_STORAGE_KEY, JSON.stringify(record));
    }
  } catch {
    // Ignore storage issues
  }
}

export interface GameSettings {
  sfxEnabled: boolean;
  sfxVolume: number;
  customerVoiceEnabled: boolean;
  sizzlePitch: number;
  chimePitch: number;
  cinematicPostFx: boolean;
  wetRoadReflections: boolean;
  cameraBaseFov: number;
  showFpsCounter: boolean;
  mouseSensitivity: number;
  invertMouseY: boolean;
  defaultThirdPerson: boolean;
  cameraHeadBob: boolean;
  autoSprintHoldW: boolean;
  sprintHoldMode: boolean;
  crouchHoldMode: boolean;
  touchControlsMode: TouchControlsVisibilityMode;
  showCrosshair: boolean;
  showToastPopups: boolean;
  festivalTheme: FestivalThemeId;
  lightLevel: number;
  shiftEndMode: ShiftEndMode;
  allowFriendInvites: boolean;
}

export const GAME_SETTINGS_STORAGE_KEY = 'arbish-game-settings-v1';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  sfxEnabled: true,
  sfxVolume: 1.0,
  customerVoiceEnabled: false,
  sizzlePitch: 1.0,
  chimePitch: 1.0,
  cinematicPostFx: true,
  wetRoadReflections: true,
  cameraBaseFov: 62,
  showFpsCounter: true,
  mouseSensitivity: 1.0,
  invertMouseY: false,
  defaultThirdPerson: false,
  cameraHeadBob: true,
  autoSprintHoldW: true,
  sprintHoldMode: false,
  crouchHoldMode: false,
  touchControlsMode: 'auto',
  showCrosshair: true,
  showToastPopups: true,
  festivalTheme: 'normal',
  lightLevel: 1.0,
  shiftEndMode: 'drive-home',
  allowFriendInvites: true,
};

export function loadGameSettings(): GameSettings {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(GAME_SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameSettings> & {
          baseFov?: number;
          sfxVolumeEnabled?: boolean;
          thirdPersonDefault?: boolean;
        };
        const rawFov =
          typeof parsed.cameraBaseFov === 'number'
            ? parsed.cameraBaseFov
            : typeof parsed.baseFov === 'number'
              ? parsed.baseFov
              : DEFAULT_GAME_SETTINGS.cameraBaseFov;
        const rawSfx =
          typeof parsed.sfxEnabled === 'boolean'
            ? parsed.sfxEnabled
            : typeof parsed.sfxVolumeEnabled === 'boolean'
              ? parsed.sfxVolumeEnabled
              : DEFAULT_GAME_SETTINGS.sfxEnabled;
        const rawThird =
          typeof parsed.defaultThirdPerson === 'boolean'
            ? parsed.defaultThirdPerson
            : typeof parsed.thirdPersonDefault === 'boolean'
              ? parsed.thirdPersonDefault
              : DEFAULT_GAME_SETTINGS.defaultThirdPerson;
        let parsedTheme: FestivalThemeId = isFestivalThemeId(parsed.festivalTheme)
          ? parsed.festivalTheme
          : 'normal';
        if (parsedTheme === 'sheru') {
          if (!activateSheruThemePass()) {
            parsedTheme = 'normal';
          }
        }
        return {
          sfxEnabled: rawSfx,
          sfxVolume:
            typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
              ? Math.max(0, Math.min(1, Number(parsed.sfxVolume.toFixed(2))))
              : DEFAULT_GAME_SETTINGS.sfxVolume,
          customerVoiceEnabled: false,
          sizzlePitch:
            typeof parsed.sizzlePitch === 'number' && Number.isFinite(parsed.sizzlePitch)
              ? Math.max(0.6, Math.min(1.5, Number(parsed.sizzlePitch.toFixed(2))))
              : DEFAULT_GAME_SETTINGS.sizzlePitch,
          chimePitch:
            typeof parsed.chimePitch === 'number' && Number.isFinite(parsed.chimePitch)
              ? Math.max(0.6, Math.min(1.5, Number(parsed.chimePitch.toFixed(2))))
              : DEFAULT_GAME_SETTINGS.chimePitch,
          cinematicPostFx:
            typeof parsed.cinematicPostFx === 'boolean'
              ? parsed.cinematicPostFx
              : DEFAULT_GAME_SETTINGS.cinematicPostFx,
          wetRoadReflections:
            typeof parsed.wetRoadReflections === 'boolean'
              ? parsed.wetRoadReflections
              : DEFAULT_GAME_SETTINGS.wetRoadReflections,
          cameraBaseFov: Math.max(48, Math.min(84, Math.round(rawFov))),
          showFpsCounter:
            typeof parsed.showFpsCounter === 'boolean'
              ? parsed.showFpsCounter
              : DEFAULT_GAME_SETTINGS.showFpsCounter,
          mouseSensitivity:
            typeof parsed.mouseSensitivity === 'number'
              ? Math.max(0.4, Math.min(2.5, Number(parsed.mouseSensitivity.toFixed(2))))
              : DEFAULT_GAME_SETTINGS.mouseSensitivity,
          invertMouseY:
            typeof parsed.invertMouseY === 'boolean'
              ? parsed.invertMouseY
              : DEFAULT_GAME_SETTINGS.invertMouseY,
          defaultThirdPerson: rawThird,
          cameraHeadBob:
            typeof parsed.cameraHeadBob === 'boolean'
              ? parsed.cameraHeadBob
              : DEFAULT_GAME_SETTINGS.cameraHeadBob,
          autoSprintHoldW:
            typeof parsed.autoSprintHoldW === 'boolean'
              ? parsed.autoSprintHoldW
              : DEFAULT_GAME_SETTINGS.autoSprintHoldW,
          sprintHoldMode:
            typeof parsed.sprintHoldMode === 'boolean'
              ? parsed.sprintHoldMode
              : DEFAULT_GAME_SETTINGS.sprintHoldMode,
          crouchHoldMode:
            typeof parsed.crouchHoldMode === 'boolean'
              ? parsed.crouchHoldMode
              : DEFAULT_GAME_SETTINGS.crouchHoldMode,
          touchControlsMode:
            parsed.touchControlsMode === 'auto' ||
            parsed.touchControlsMode === 'always' ||
            parsed.touchControlsMode === 'hidden'
              ? parsed.touchControlsMode
              : DEFAULT_GAME_SETTINGS.touchControlsMode,
          showCrosshair:
            typeof parsed.showCrosshair === 'boolean'
              ? parsed.showCrosshair
              : DEFAULT_GAME_SETTINGS.showCrosshair,
          showToastPopups:
            typeof parsed.showToastPopups === 'boolean'
              ? parsed.showToastPopups
              : DEFAULT_GAME_SETTINGS.showToastPopups,
          festivalTheme: parsedTheme,
          lightLevel:
            typeof parsed.lightLevel === 'number'
              ? Math.max(0.5, Math.min(1.8, Number(parsed.lightLevel.toFixed(2))))
              : DEFAULT_GAME_SETTINGS.lightLevel,
          shiftEndMode: parsed.shiftEndMode === 'normal' ? 'normal' : 'drive-home',
          allowFriendInvites:
            typeof parsed.allowFriendInvites === 'boolean'
              ? parsed.allowFriendInvites
              : DEFAULT_GAME_SETTINGS.allowFriendInvites,
        };
      }
    }
  } catch {
    // Ignore storage issues
  }
  return {
    ...DEFAULT_GAME_SETTINGS,
  };
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GAME_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // Ignore storage issues
  }
}

export type FriendPresenceMode = 'solo' | 'party' | 'public' | 'offline';

export interface FriendPlayerSummary {
  clientId: string;
  name: string;
  online: boolean;
  mode: FriendPresenceMode;
  roomCode: string | null;
  allowInvites: boolean;
  lastSeen: number;
  relationship: 'none' | 'friend' | 'incoming' | 'outgoing';
}

export interface FriendRequestRecord {
  id: string;
  fromClientId: string;
  fromName: string;
  toClientId: string;
  toName: string;
  createdAt: number;
}

export interface GameInviteRecord {
  id: string;
  fromClientId: string;
  fromName: string;
  toClientId: string;
  roomCode: string;
  isPrivateParty: boolean;
  createdAt: number;
  expiresAt: number;
}

export interface FriendsStateSnapshot {
  friends: FriendPlayerSummary[];
  incomingRequests: FriendRequestRecord[];
  outgoingRequests: FriendRequestRecord[];
  pendingInvites: GameInviteRecord[];
}

export interface OwnerEventCatalogEntry {
  id: string;
  label: string;
  shortLabel: string;
  aliases: string[];
}

export const OWNER_EVENT_CATALOG: OwnerEventCatalogEntry[] = [
  {
    id: 'vip-convoy',
    label: 'VIP Rolls-Royce Convoy',
    shortLabel: 'VIP Convoy',
    aliases: ['vip-convoy', 'vipconvoy', 'vip', 'convoy', 'rolls'],
  },
  {
    id: 'hungerstation-surge',
    label: 'HungerStation Surge',
    shortLabel: 'HungerStation',
    aliases: ['hungerstation-surge', 'hungerstationsurge', 'hungerstation', 'hunger', 'hs', 'surge', 'delivery'],
  },
  {
    id: 'double-tips',
    label: 'Golden Tipping Hour (2x Tips)',
    shortLabel: '2x Tips',
    aliases: ['double-tips', 'doubletips', 'tips', '2xtips', 'golden', 'double'],
  },
  {
    id: 'turbo-kitchen',
    label: 'Turbo Kitchen Overdrive',
    shortLabel: 'Turbo Kitchen',
    aliases: ['turbo-kitchen', 'turbokitchen', 'turbo', 'fast', 'kitchen'],
  },
  {
    id: 'patience-boost',
    label: 'Calm Lobby Lounge',
    shortLabel: 'Calm Lounge',
    aliases: ['patience-boost', 'patienceboost', 'patience', 'calm', 'lounge'],
  },
  {
    id: 'mystery-critic',
    label: 'Makkah Food Critic',
    shortLabel: 'Food Critic',
    aliases: ['mystery-critic', 'mysterycritic', 'critic', 'mystery', 'foodcritic'],
  },
  {
    id: 'credit-rain',
    label: 'Admin Abuse: Credit Rain (+250 Credits)',
    shortLabel: 'Credit Rain',
    aliases: ['credit-rain', 'creditrain', 'credits', 'credit', 'abuse', 'adminabuse', 'rain'],
  },
  {
    id: 'rush-shift',
    label: 'Rush Shift Surge',
    shortLabel: 'Rush Shift',
    aliases: ['rush-shift', 'rushshift', 'rush'],
  },
  {
    id: 'random',
    label: 'Random Live Event',
    shortLabel: 'Random',
    aliases: ['random', 'any', 'rand'],
  },
  {
    id: 'stop',
    label: 'Stop Active Event',
    shortLabel: 'Stop Event',
    aliases: ['stop', 'clear', 'end', 'off', 'none', 'cancel'],
  },
];

export type OwnerEventCommandResult =
  | { kind: 'help' }
  | { kind: 'invalid'; error: string }
  | { kind: 'run'; eventId: string; label: string; scope: 'my' | 'all' };

const EVENT_SCOPE_MY = new Set(['my', 'me', 'this', 'server', 'here', 'local', 'mine', 'myserver']);
const EVENT_SCOPE_ALL = new Set([
  'all',
  'every',
  'everyone',
  'global',
  'allservers',
  'everyserver',
  '*',
]);

function resolveEventEntry(query: string): OwnerEventCatalogEntry | undefined {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return undefined;
  const compact = cleaned.replace(/[\s_-]+/g, '');
  const hyphenated = cleaned.replace(/\s+/g, '-');
  return OWNER_EVENT_CATALOG.find(
    (entry) =>
      entry.id === hyphenated ||
      entry.aliases.includes(hyphenated) ||
      entry.aliases.includes(compact)
  );
}

export function parseOwnerEventCommand(raw: string): OwnerEventCommandResult {
  const trimmed = raw.trim();
  const withoutSlash = trimmed.startsWith('/') ? trimmed.slice(1).trim() : trimmed;
  const tokens = withoutSlash.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return { kind: 'help' };
  }

  const head = tokens[0].toLowerCase();
  const rest = head === 'event' || head === 'events' ? tokens.slice(1) : tokens;
  if (rest.length === 0) {
    return { kind: 'help' };
  }

  if (rest.length === 1 && ['help', '?', 'list'].includes(rest[0].toLowerCase())) {
    return { kind: 'help' };
  }

  let scope: 'my' | 'all' = 'my';
  let eventTokens = [...rest];

  const firstLower = eventTokens[0].toLowerCase();
  const lastLower = eventTokens[eventTokens.length - 1].toLowerCase();

  if (eventTokens.length >= 2 && (EVENT_SCOPE_ALL.has(lastLower) || EVENT_SCOPE_MY.has(lastLower))) {
    scope = EVENT_SCOPE_ALL.has(lastLower) ? 'all' : 'my';
    eventTokens = eventTokens.slice(0, -1);
  } else if (
    eventTokens.length >= 2 &&
    (EVENT_SCOPE_ALL.has(firstLower) || EVENT_SCOPE_MY.has(firstLower))
  ) {
    scope = EVENT_SCOPE_ALL.has(firstLower) ? 'all' : 'my';
    eventTokens = eventTokens.slice(1);
  }

  const candidate = resolveEventEntry(eventTokens.join(' '));
  if (!candidate) {
    return {
      kind: 'invalid',
      error: `Unknown event "${eventTokens.join(' ')}". Try: credit-rain, vip-convoy, hungerstation-surge, double-tips, turbo-kitchen, patience-boost, mystery-critic, rush-shift, random, or stop.`,
    };
  }

  return {
    kind: 'run',
    eventId: candidate.id,
    label: candidate.label,
    scope,
  };
}

export type CarBodyStyle = 'suv' | 'sedan';
export type CarPaintFinish = 'gloss' | 'matte' | 'chrome';
export type CarRimFinish = 'dark' | 'silver' | 'gold' | 'chrome';
export type CarCaliperColor = 'slate' | 'red' | 'yellow' | 'blue' | 'lime';
export type CarTintLevel = 'light' | 'medium' | 'limo';
export type CarSpoilerStyle = 'none' | 'lip' | 'gt-wing';
export type CarUnderglowColor = 'off' | 'blue' | 'red' | 'emerald' | 'gold' | 'purple' | 'white';

export interface PlayerCarConfig {
  bodyStyle: CarBodyStyle;
  paintColor: number;
  paintFinish: CarPaintFinish;
  rimFinish: CarRimFinish;
  caliperColor: CarCaliperColor;
  tintLevel: CarTintLevel;
  spoiler: CarSpoilerStyle;
  underglowColor: CarUnderglowColor;
  plateText: string;
}

export const CAR_CONFIG_STORAGE_KEY = 'arbish-player-car-config-v1';

export const DEFAULT_PLAYER_CAR_CONFIG: PlayerCarConfig = {
  bodyStyle: 'suv',
  paintColor: 0x1d4ed8,
  paintFinish: 'gloss',
  rimFinish: 'dark',
  caliperColor: 'slate',
  tintLevel: 'medium',
  spoiler: 'lip',
  underglowColor: 'off',
  plateText: 'ARBISH',
};

export interface CarPaintPreset {
  id: string;
  labelEn: string;
  labelAr: string;
  color: number;
  hex: string;
}

export const CAR_PAINT_PRESETS: CarPaintPreset[] = [
  { id: 'cobalt-blue', labelEn: 'Cobalt Blue', labelAr: 'أزرق كوبالت', color: 0x1d4ed8, hex: '#1d4ed8' },
  { id: 'obsidian-black', labelEn: 'Obsidian Black', labelAr: 'أسود لامع', color: 0x111827, hex: '#111827' },
  { id: 'pearl-white', labelEn: 'Pearl White', labelAr: 'أبيض لؤلؤي', color: 0xf8fafc, hex: '#f8fafc' },
  { id: 'crimson-red', labelEn: 'Crimson Red', labelAr: 'أحمر رياضي', color: 0xdc2626, hex: '#dc2626' },
  { id: 'emerald-green', labelEn: 'Emerald', labelAr: 'أخضر زمردي', color: 0x059669, hex: '#059669' },
  { id: 'desert-gold', labelEn: 'Desert Gold', labelAr: 'ذهبي صحراوي', color: 0xd97706, hex: '#d97706' },
  { id: 'nardo-grey', labelEn: 'Nardo Grey', labelAr: 'رمادي ناردو', color: 0x64748b, hex: '#64748b' },
  { id: 'royal-purple', labelEn: 'Royal Purple', labelAr: 'بنفسجي ملكي', color: 0x7c3aed, hex: '#7c3aed' },
  { id: 'sunset-orange', labelEn: 'Sunset Orange', labelAr: 'برتقالي ناري', color: 0xea580c, hex: '#ea580c' },
  { id: 'ice-cyan', labelEn: 'Ice Cyan', labelAr: 'سماوي جليدي', color: 0x0284c7, hex: '#0284c7' },
];

export const CAR_UNDERGLOW_HEX: Record<CarUnderglowColor, number> = {
  off: 0x000000,
  blue: 0x38bdf8,
  red: 0xef4444,
  emerald: 0x10b981,
  gold: 0xfbbf24,
  purple: 0xa855f7,
  white: 0xf8fafc,
};

export const CAR_CALIPER_HEX: Record<CarCaliperColor, number> = {
  slate: 0x64748b,
  red: 0xef4444,
  yellow: 0xfacc15,
  blue: 0x2563eb,
  lime: 0x22c55e,
};

export function sanitizeCarPlateText(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .trim()
    .slice(0, 8);
  return cleaned || 'ARBISH';
}

export function loadPlayerCarConfig(): PlayerCarConfig {
  try {
    const raw = window.localStorage.getItem(CAR_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PLAYER_CAR_CONFIG };
    const parsed = JSON.parse(raw) as Partial<PlayerCarConfig>;
    const bodyStyle: CarBodyStyle = parsed.bodyStyle === 'sedan' ? 'sedan' : 'suv';
    const paintColor =
      typeof parsed.paintColor === 'number' &&
      Number.isInteger(parsed.paintColor) &&
      parsed.paintColor >= 0 &&
      parsed.paintColor <= 0xffffff
        ? parsed.paintColor
        : DEFAULT_PLAYER_CAR_CONFIG.paintColor;
    const paintFinish: CarPaintFinish =
      parsed.paintFinish === 'matte' || parsed.paintFinish === 'chrome' ? parsed.paintFinish : 'gloss';
    const rimFinish: CarRimFinish =
      parsed.rimFinish === 'silver' || parsed.rimFinish === 'gold' || parsed.rimFinish === 'chrome'
        ? parsed.rimFinish
        : 'dark';
    const caliperColor: CarCaliperColor =
      parsed.caliperColor && parsed.caliperColor in CAR_CALIPER_HEX ? parsed.caliperColor : 'slate';
    const tintLevel: CarTintLevel =
      parsed.tintLevel === 'light' || parsed.tintLevel === 'limo' ? parsed.tintLevel : 'medium';
    const spoiler: CarSpoilerStyle =
      parsed.spoiler === 'none' || parsed.spoiler === 'gt-wing' ? parsed.spoiler : 'lip';
    const underglowColor: CarUnderglowColor =
      parsed.underglowColor && parsed.underglowColor in CAR_UNDERGLOW_HEX
        ? parsed.underglowColor
        : 'off';
    const plateText = sanitizeCarPlateText(parsed.plateText ?? DEFAULT_PLAYER_CAR_CONFIG.plateText);
    return {
      bodyStyle,
      paintColor,
      paintFinish,
      rimFinish,
      caliperColor,
      tintLevel,
      spoiler,
      underglowColor,
      plateText,
    };
  } catch {
    return { ...DEFAULT_PLAYER_CAR_CONFIG };
  }
}

export function savePlayerCarConfig(config: PlayerCarConfig): void {
  try {
    window.localStorage.setItem(CAR_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage issues
  }
}

export type DeliveryBikeBodyStyle = 'moped' | 'sport-bike';

export type DeliveryBikeHornSound =
  | 'scooter-beep'
  | 'dual-horn'
  | 'air-horn'
  | 'bike-bell'
  | 'double-ding'
  | 'vintage-bulb';

export const DELIVERY_BIKE_HORN_LIST: DeliveryBikeHornSound[] = [
  'scooter-beep',
  'dual-horn',
  'air-horn',
  'bike-bell',
  'double-ding',
  'vintage-bulb',
];

export interface DeliveryBikeConfig {
  bodyStyle: DeliveryBikeBodyStyle;
  paintColor: number;
  paintFinish: CarPaintFinish;
  rimFinish: CarRimFinish;
  caliperColor: CarCaliperColor;
  tintLevel: CarTintLevel;
  spoiler: CarSpoilerStyle;
  underglowColor: CarUnderglowColor;
  plateText: string;
  hornSound: DeliveryBikeHornSound;
}

export const BIKE_CONFIG_STORAGE_KEY = 'arbish-delivery-bike-config-v1';

export const DEFAULT_DELIVERY_BIKE_CONFIG: DeliveryBikeConfig = {
  bodyStyle: 'moped',
  paintColor: 0xdc2626,
  paintFinish: 'gloss',
  rimFinish: 'silver',
  caliperColor: 'slate',
  tintLevel: 'medium',
  spoiler: 'lip',
  underglowColor: 'off',
  plateText: 'DELIV-1',
  hornSound: 'scooter-beep',
};

export function loadDeliveryBikeConfig(): DeliveryBikeConfig {
  try {
    const raw = window.localStorage.getItem(BIKE_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DELIVERY_BIKE_CONFIG };
    const parsed = JSON.parse(raw) as Partial<DeliveryBikeConfig>;
    const bodyStyle: DeliveryBikeBodyStyle =
      parsed.bodyStyle === 'sport-bike' ? 'sport-bike' : 'moped';
    const paintColor =
      typeof parsed.paintColor === 'number' &&
      Number.isInteger(parsed.paintColor) &&
      parsed.paintColor >= 0 &&
      parsed.paintColor <= 0xffffff
        ? parsed.paintColor
        : DEFAULT_DELIVERY_BIKE_CONFIG.paintColor;
    const paintFinish: CarPaintFinish =
      parsed.paintFinish === 'matte' || parsed.paintFinish === 'chrome' ? parsed.paintFinish : 'gloss';
    const rimFinish: CarRimFinish =
      parsed.rimFinish === 'dark' || parsed.rimFinish === 'gold' || parsed.rimFinish === 'chrome'
        ? parsed.rimFinish
        : 'silver';
    const caliperColor: CarCaliperColor =
      parsed.caliperColor && parsed.caliperColor in CAR_CALIPER_HEX ? parsed.caliperColor : 'slate';
    const tintLevel: CarTintLevel =
      parsed.tintLevel === 'light' || parsed.tintLevel === 'limo' ? parsed.tintLevel : 'medium';
    const spoiler: CarSpoilerStyle =
      parsed.spoiler === 'none' || parsed.spoiler === 'gt-wing' ? parsed.spoiler : 'lip';
    const underglowColor: CarUnderglowColor =
      parsed.underglowColor && parsed.underglowColor in CAR_UNDERGLOW_HEX
        ? parsed.underglowColor
        : 'off';
    const cleanedPlate = (parsed.plateText ?? DEFAULT_DELIVERY_BIKE_CONFIG.plateText)
      .toUpperCase()
      .replace(/[^A-Z0-9 -]/g, '')
      .trim()
      .slice(0, 8);
    const hornSound: DeliveryBikeHornSound =
      parsed.hornSound && DELIVERY_BIKE_HORN_LIST.includes(parsed.hornSound)
        ? parsed.hornSound
        : DEFAULT_DELIVERY_BIKE_CONFIG.hornSound;
    return {
      bodyStyle,
      paintColor,
      paintFinish,
      rimFinish,
      caliperColor,
      tintLevel,
      spoiler,
      underglowColor,
      plateText: cleanedPlate || DEFAULT_DELIVERY_BIKE_CONFIG.plateText,
      hornSound,
    };
  } catch {
    return { ...DEFAULT_DELIVERY_BIKE_CONFIG };
  }
}

export function saveDeliveryBikeConfig(config: DeliveryBikeConfig): void {
  try {
    window.localStorage.setItem(BIKE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage issues
  }
}

export const BOSS_UNLOCK_COST = 100000;

export type NeighborRestaurantId =
  | 'rayshio'
  | 'dar-al-taj'
  | 'shawerma-hlayil'
  | 'upp-coffey'
  | 'ark-caffee'
  | 'africana'
  | 'skeliton-caffe'
  | 'bakry-towne'
  | 'aboo-osayd'
  | 'shibbr-sandwitch'
  | 'albaik'
  | 'mcdonalds'
  | 'kfc'
  | 'herfy'
  | 'burger-king'
  | 'hardees'
  | 'kudu';

export type NeighborThemeKind =
  | 'cafe'
  | 'indian'
  | 'shawarma'
  | 'steakhouse'
  | 'bakery'
  | 'grill'
  | 'sandwich'
  | 'fried-chicken'
  | 'burger-chain';

export type NeighborCategory = 'competitor' | 'plaza';

export type NeighborBuffKind = 'speed' | 'patience' | 'payout';

export interface NeighborBuffState {
  restaurantId: NeighborRestaurantId;
  itemId: string;
  itemNameEn: string;
  itemNameAr: string;
  buffKind: NeighborBuffKind;
  timeLeft: number;
  duration: number;
}

export interface NeighborRestaurantItem {
  id: string;
  nameEn: string;
  nameAr: string;
  price: number;
  buffKind: NeighborBuffKind;
  buffLabelEn: string;
  buffLabelAr: string;
  durationSec: number;
  creditsReward: number;
}

export interface NeighborRestaurantDef {
  id: NeighborRestaurantId;
  category: NeighborCategory;
  bx: number;
  frontZ: number;
  backZ: number;
  counterZ: number;
  bayWidth: number;
  innerHalfX: number;
  doorHalfWidth: number;
  theme: NeighborThemeKind;
  nameEn: string;
  nameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  marketSharePct: number;
  rivalRating: number;
  accentHex: string;
  glowColor: number;
  floorColor: number;
  wallColor: number;
  counterColor: number;
  items: [NeighborRestaurantItem, NeighborRestaurantItem, NeighborRestaurantItem];
}

export const NEIGHBOR_RESTAURANTS: NeighborRestaurantDef[] = [
  // =========================================================================
  // FAMOUS MAKKAH COMPETITORS (East & West Highway Boulevard Food Strip)
  // =========================================================================
  {
    id: 'albaik',
    category: 'competitor',
    bx: 90.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'fried-chicken',
    nameEn: 'AlBaik',
    nameAr: 'البيك',
    subtitleEn: 'Broasted Chicken, Nuggets & Garlic Sauce',
    subtitleAr: 'دجاج بروستد ومسحب البيك وصلصة الثوم',
    marketSharePct: 28,
    rivalRating: 4.9,
    accentHex: '#ef4444',
    glowColor: 0xdc2626,
    floorColor: 0x2c1b1d,
    wallColor: 0x261012,
    counterColor: 0x7f1d1d,
    items: [
      {
        id: 'albaik-broast',
        nameEn: '4pc Chicken Broast & Garlic',
        nameAr: 'وجبة دجاج بروستد ٤ قطع',
        price: 21,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (45s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٥ ث)',
        durationSec: 45,
        creditsReward: 12,
      },
      {
        id: 'albaik-nuggets',
        nameEn: '10pc Spicy Chicken Nuggets',
        nameAr: 'مسحب دجاج حار ١٠ قطع',
        price: 18,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 8,
      },
      {
        id: 'albaik-shrimp',
        nameEn: 'Jumbo Shrimp Value Meal',
        nameAr: 'وجبة جمبري جامبو',
        price: 29,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (40s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٤٠ ث)',
        durationSec: 40,
        creditsReward: 10,
      },
    ],
  },
  {
    id: 'mcdonalds',
    category: 'competitor',
    bx: 105.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'burger-chain',
    nameEn: "McDonald's",
    nameAr: 'ماكدونالدز',
    subtitleEn: 'Big Mac, McArabia & Golden Fries',
    subtitleAr: 'بيغ ماك وماك عربي والبطاطس الذهبية',
    marketSharePct: 21,
    rivalRating: 4.5,
    accentHex: '#facc15',
    glowColor: 0xeab308,
    floorColor: 0x2b2217,
    wallColor: 0x24140e,
    counterColor: 0x991b1b,
    items: [
      {
        id: 'mcd-bigmac',
        nameEn: 'Big Mac Extra Value Meal',
        nameAr: 'وجبة بيغ ماك كاملة',
        price: 29,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (40s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٠ ث)',
        durationSec: 40,
        creditsReward: 10,
      },
      {
        id: 'mcd-mcarabia',
        nameEn: 'McArabia Grilled Chicken',
        nameAr: 'ساندوتش ماك عربي دجاج',
        price: 27,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 9,
      },
      {
        id: 'mcd-mcflurry',
        nameEn: 'Oreo McFlurry Swirl',
        nameAr: 'ماك فلوري أوريو',
        price: 14,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 5,
      },
    ],
  },
  {
    id: 'kfc',
    category: 'competitor',
    bx: 120.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'fried-chicken',
    nameEn: 'KFC',
    nameAr: 'كنتاكي',
    subtitleEn: 'Zinger Crunch, Twister & Bucket',
    subtitleAr: 'زنجر مقرمش وتويستر ودجاج كنتاكي',
    marketSharePct: 16,
    rivalRating: 4.4,
    accentHex: '#f87171',
    glowColor: 0xef4444,
    floorColor: 0x291e20,
    wallColor: 0x1f1114,
    counterColor: 0x991b1b,
    items: [
      {
        id: 'kfc-zinger',
        nameEn: 'Mighty Zinger Box',
        nameAr: 'بوكس مايتي زنجر',
        price: 33,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (42s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٢ ث)',
        durationSec: 42,
        creditsReward: 11,
      },
      {
        id: 'kfc-twister',
        nameEn: 'Spicy Twister Wrap',
        nameAr: 'راب تويستر سبايسي',
        price: 19,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (30s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٠ ث)',
        durationSec: 30,
        creditsReward: 6,
      },
      {
        id: 'kfc-wings',
        nameEn: '6pc Hot Crispy Wings',
        nameAr: '٦ قطع أجنحة حارة مقرمشة',
        price: 22,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (30s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٠ ث)',
        durationSec: 30,
        creditsReward: 7,
      },
    ],
  },
  {
    id: 'herfy',
    category: 'competitor',
    bx: 135.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'burger-chain',
    nameEn: 'Herfy',
    nameAr: 'هرفي',
    subtitleEn: 'Super Herfy, Tortilla & Crispy Burgers',
    subtitleAr: 'سوبر هرفي وتورتيلا وبرجر مقرمش',
    marketSharePct: 11,
    rivalRating: 4.3,
    accentHex: '#fb923c',
    glowColor: 0xf97316,
    floorColor: 0x2b211a,
    wallColor: 0x24160d,
    counterColor: 0x9a3412,
    items: [
      {
        id: 'herfy-super',
        nameEn: 'Super Herfy Beef Combo',
        nameAr: 'وجبة سوبر هرفي لحم',
        price: 28,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (38s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٣٨ ث)',
        durationSec: 38,
        creditsReward: 9,
      },
      {
        id: 'herfy-tortilla',
        nameEn: 'Grilled Chicken Tortilla',
        nameAr: 'تورتيلا دجاج مشوي',
        price: 21,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (30s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٠ ث)',
        durationSec: 30,
        creditsReward: 6,
      },
      {
        id: 'herfy-mozza',
        nameEn: 'Herfy Mozza Onion Rings',
        nameAr: 'حلقات بصل وموزاريلا هرفي',
        price: 15,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (28s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٨ ث)',
        durationSec: 28,
        creditsReward: 5,
      },
    ],
  },
  {
    id: 'burger-king',
    category: 'competitor',
    bx: 150.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'burger-chain',
    nameEn: 'Burger King',
    nameAr: 'برجر كينج',
    subtitleEn: 'Flame-Grilled Whopper & Chicken Royale',
    subtitleAr: 'وابر مشوي على اللهب وتشيكن رويال',
    marketSharePct: 10,
    rivalRating: 4.4,
    accentHex: '#fbbf24',
    glowColor: 0xf59e0b,
    floorColor: 0x2c2219,
    wallColor: 0x23170d,
    counterColor: 0x78350f,
    items: [
      {
        id: 'bk-whopper',
        nameEn: 'Double Whopper Meal',
        nameAr: 'وجبة دبل وابر',
        price: 34,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (42s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٢ ث)',
        durationSec: 42,
        creditsReward: 11,
      },
      {
        id: 'bk-royale',
        nameEn: 'Chicken Royale Sandwich',
        nameAr: 'ساندوتش تشيكن رويال',
        price: 24,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 7,
      },
      {
        id: 'bk-rings',
        nameEn: 'King Onion Rings & Dip',
        nameAr: 'حلقات البصل الذهبية',
        price: 14,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'hardees',
    category: 'competitor',
    bx: -92.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'burger-chain',
    nameEn: "Hardee's",
    nameAr: 'هارديز',
    subtitleEn: 'Charbroiled Thickburgers & Curly Fries',
    subtitleAr: 'تيك برجر مشوي على الفحم وبطاطس كيرلي',
    marketSharePct: 8,
    rivalRating: 4.5,
    accentHex: '#facc15',
    glowColor: 0xeab308,
    floorColor: 0x262319,
    wallColor: 0x1b1811,
    counterColor: 0x422006,
    items: [
      {
        id: 'hardees-superstar',
        nameEn: 'Super Star Charbroiled Meal',
        nameAr: 'وجبة سوبر ستار لحم',
        price: 36,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (45s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٥ ث)',
        durationSec: 45,
        creditsReward: 12,
      },
      {
        id: 'hardees-jalapeno',
        nameEn: 'Jalapeño Thickburger',
        nameAr: 'ثيك برجر بالهالبينو',
        price: 31,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 9,
      },
      {
        id: 'hardees-curly',
        nameEn: 'Seasoned Curly Fries',
        nameAr: 'بطاطس كيرلي متبلة',
        price: 15,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (28s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٨ ث)',
        durationSec: 28,
        creditsReward: 5,
      },
    ],
  },
  {
    id: 'kudu',
    category: 'competitor',
    bx: -107.0,
    frontZ: 33.0,
    backZ: 20.0,
    counterZ: 23.8,
    bayWidth: 11.6,
    innerHalfX: 5.05,
    doorHalfWidth: 0.82,
    theme: 'sandwich',
    nameEn: 'Kudu',
    nameAr: 'كودو',
    subtitleEn: 'Signature Grilled Kudu Chicken & Philly',
    subtitleAr: 'ساندوتش كودو الدجاج الأصلي وفيللي ستيك',
    marketSharePct: 9,
    rivalRating: 4.6,
    accentHex: '#fde047',
    glowColor: 0xeab308,
    floorColor: 0x262619,
    wallColor: 0x1c1d10,
    counterColor: 0x713f12,
    items: [
      {
        id: 'kudu-chicken',
        nameEn: 'Classic Kudu Chicken Meal',
        nameAr: 'وجبة كودو دجاج كلاسيك',
        price: 28,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 9,
      },
      {
        id: 'kudu-philly',
        nameEn: 'Steak Philly Mushroom Sub',
        nameAr: 'ساندوتش فيللي ستيك',
        price: 32,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (40s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٠ ث)',
        durationSec: 40,
        creditsReward: 10,
      },
      {
        id: 'kudu-hash',
        nameEn: 'Crispy Waffle Hash Browns',
        nameAr: 'هاش براونز مقرمش',
        price: 13,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (25s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },

  // =========================================================================
  // NASEEM SQUARE NEIGHBORING PLAZA RESTAURANTS & CAFES (Walk-Out Sidewalk)
  // =========================================================================
  {
    id: 'rayshio',
    category: 'plaza',
    bx: -53.0,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'cafe',
    nameEn: 'Rayshio Coffee',
    nameAr: 'ريشيو للقهوة المختصة',
    subtitleEn: 'Specialty Espresso & Pour-Over',
    subtitleAr: 'إسبريسو مختص وتقطير V60',
    marketSharePct: 5,
    rivalRating: 4.7,
    accentHex: '#22d3ee',
    glowColor: 0x06b6d4,
    floorColor: 0x262932,
    wallColor: 0x16222c,
    counterColor: 0x0f172a,
    items: [
      {
        id: 'rayshio-latte',
        nameEn: 'Spanish Iced Latte',
        nameAr: 'سبانش لاتيه مثلج',
        price: 18,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 5,
      },
      {
        id: 'rayshio-v60',
        nameEn: 'Ethiopian V60 Pour-Over',
        nameAr: 'قهوة مقطرة V60 إثيوبية',
        price: 22,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (40s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٤٠ ث)',
        durationSec: 40,
        creditsReward: 6,
      },
      {
        id: 'rayshio-flatwhite',
        nameEn: 'Velvet Flat White',
        nameAr: 'فلات وايت مخملي',
        price: 16,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'dar-al-taj',
    category: 'plaza',
    bx: -42.7,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'indian',
    nameEn: 'Daar Al-Tajj Al-Hende',
    nameAr: 'دار التاج الهندي',
    subtitleEn: 'Indian Grill, Biryani & Masala',
    subtitleAr: 'مشويات هندية وبرياني بالزعفران',
    marketSharePct: 5,
    rivalRating: 4.6,
    accentHex: '#fbbf24',
    glowColor: 0xd97706,
    floorColor: 0x2d2219,
    wallColor: 0x2b1810,
    counterColor: 0x451a03,
    items: [
      {
        id: 'taj-biryani',
        nameEn: 'Royal Chicken Biryani',
        nameAr: 'برياني دجاج ملكي',
        price: 34,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (40s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٠ ث)',
        durationSec: 40,
        creditsReward: 10,
      },
      {
        id: 'taj-butter',
        nameEn: 'Butter Chicken & Garlic Naan',
        nameAr: 'بتر تشيكن مع خبز نان',
        price: 38,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (45s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٥ ث)',
        durationSec: 45,
        creditsReward: 12,
      },
      {
        id: 'taj-chai',
        nameEn: 'Spiced Masala Chai',
        nameAr: 'شاي ماسالا بالتوابل',
        price: 12,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (25s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'shawerma-hlayil',
    category: 'plaza',
    bx: -32.4,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'shawarma',
    nameEn: 'Shawerma Hlayil',
    nameAr: 'شاورما هليل',
    subtitleEn: 'Charcoal Shawarma & Saj Wraps',
    subtitleAr: 'شاورما على الفحم وخبز صاج طازج',
    marketSharePct: 7,
    rivalRating: 4.8,
    accentHex: '#f87171',
    glowColor: 0xef4444,
    floorColor: 0x2a1f21,
    wallColor: 0x231115,
    counterColor: 0x450a0a,
    items: [
      {
        id: 'hlayil-wrap',
        nameEn: 'Charcoal Saj Shawarma',
        nameAr: 'شاورما صاج على الفحم',
        price: 19,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (30s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٠ ث)',
        durationSec: 30,
        creditsReward: 6,
      },
      {
        id: 'hlayil-arabic',
        nameEn: 'Arabic Shawarma Box',
        nameAr: 'بوكس شاورما عربي دبل',
        price: 32,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (40s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٠ ث)',
        durationSec: 40,
        creditsReward: 10,
      },
      {
        id: 'hlayil-fries',
        nameEn: 'Toum Garlic Fries',
        nameAr: 'بطاطس بالثوم المقرمشة',
        price: 14,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (25s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'upp-coffey',
    category: 'plaza',
    bx: -22.1,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'cafe',
    nameEn: 'Upp Coffey Makkah',
    nameAr: 'أب كوفي مكة',
    subtitleEn: 'Specialty Coffee & French Toast',
    subtitleAr: 'قهوة مختصة وفرنش توست',
    marketSharePct: 4,
    rivalRating: 4.6,
    accentHex: '#fbbf24',
    glowColor: 0xf59e0b,
    floorColor: 0x2a251d,
    wallColor: 0x1e1912,
    counterColor: 0x3b2a14,
    items: [
      {
        id: 'upp-toast',
        nameEn: 'Caramel Brioche French Toast',
        nameAr: 'فرنش توست بالكراميل',
        price: 29,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (35s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٣٥ ث)',
        durationSec: 35,
        creditsReward: 9,
      },
      {
        id: 'upp-matcha',
        nameEn: 'Iced Ceremonial Matcha',
        nameAr: 'ماتشا مثلجة فاخرة',
        price: 21,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 6,
      },
      {
        id: 'upp-espresso',
        nameEn: 'Double Shot Espresso',
        nameAr: 'دبل شوت إسبريسو',
        price: 14,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'ark-caffee',
    category: 'plaza',
    bx: -10.95,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 12.0,
    innerHalfX: 5.15,
    doorHalfWidth: 0.78,
    theme: 'cafe',
    nameEn: 'Ark Caffee',
    nameAr: 'أرك كافيه',
    subtitleEn: 'Specialty Coffee & Cheesecake',
    subtitleAr: 'قهوة مختصة وتشيز كيك',
    marketSharePct: 4,
    rivalRating: 4.7,
    accentHex: '#38bdf8',
    glowColor: 0x0ea5e9,
    floorColor: 0x212734,
    wallColor: 0x121926,
    counterColor: 0x0c1e33,
    items: [
      {
        id: 'ark-saffron',
        nameEn: 'Signature Saffron Latte',
        nameAr: 'لاتيه الزعفران الخاص',
        price: 22,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 7,
      },
      {
        id: 'ark-sebastian',
        nameEn: 'Pistachio San Sebastian',
        nameAr: 'سان سيباستيان بالفستق',
        price: 30,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (40s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٤٠ ث)',
        durationSec: 40,
        creditsReward: 9,
      },
      {
        id: 'ark-tonic',
        nameEn: 'Espresso Cold Brew Tonic',
        nameAr: 'كولد برو تونيك',
        price: 19,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (30s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٠ ث)',
        durationSec: 30,
        creditsReward: 6,
      },
    ],
  },
  {
    id: 'africana',
    category: 'plaza',
    bx: 10.95,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 12.0,
    innerHalfX: 5.15,
    doorHalfWidth: 0.78,
    theme: 'steakhouse',
    nameEn: 'Africana Steak & Cafe',
    nameAr: 'أفريكانا ستيك وكافيه',
    subtitleEn: 'Flame-Seared Steaks & Dessert Lounge',
    subtitleAr: 'ستيك مشوي ولاونج حلويات فاخر',
    marketSharePct: 6,
    rivalRating: 4.8,
    accentHex: '#f59e0b',
    glowColor: 0xd97706,
    floorColor: 0x2b231b,
    wallColor: 0x1f1610,
    counterColor: 0x3b2414,
    items: [
      {
        id: 'africana-wagyu',
        nameEn: 'Wagyu Ribeye Steak',
        nameAr: 'ستيك ريب آي واغيو',
        price: 65,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (50s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٥٠ ث)',
        durationSec: 50,
        creditsReward: 20,
      },
      {
        id: 'africana-tiramisu',
        nameEn: 'Africana Tiramisu',
        nameAr: 'تيراميسو أفريكانا',
        price: 28,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 8,
      },
      {
        id: 'africana-mojito',
        nameEn: 'Sunset Passion Mojito',
        nameAr: 'موهيتو باشن فروت',
        price: 20,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (30s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٠ ث)',
        durationSec: 30,
        creditsReward: 6,
      },
    ],
  },
  {
    id: 'skeliton-caffe',
    category: 'plaza',
    bx: 22.1,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'cafe',
    nameEn: 'Skeliton Caffe 24/7',
    nameAr: 'سكيليتون كافيه ٢٤/٧',
    subtitleEn: 'Night-Owl Specialty Brews & Cakes',
    subtitleAr: 'قهوة مختصة وحلويات على مدار الساعة',
    marketSharePct: 4,
    rivalRating: 4.5,
    accentHex: '#34d399',
    glowColor: 0x10b981,
    floorColor: 0x1c2824,
    wallColor: 0x0d1c17,
    counterColor: 0x064e3b,
    items: [
      {
        id: 'skel-shakerato',
        nameEn: '24/7 Dark Roast Shakerato',
        nameAr: 'شيكراتو تحميص غامق',
        price: 20,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (40s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٤٠ ث)',
        durationSec: 40,
        creditsReward: 6,
      },
      {
        id: 'skel-honey',
        nameEn: 'Medovik Honey Cake',
        nameAr: 'كيكة العسل الروسية',
        price: 24,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 7,
      },
      {
        id: 'skel-americano',
        nameEn: 'Iced Obsidian Americano',
        nameAr: 'أمريكانو مثلج',
        price: 15,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 5,
      },
    ],
  },
  {
    id: 'bakry-towne',
    category: 'plaza',
    bx: 32.4,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'bakery',
    nameEn: 'Bakry Towne',
    nameAr: 'بيكري تاون',
    subtitleEn: 'Artisan Croissants & Morning Karak',
    subtitleAr: 'كرواسون طازج ومخبوزات صباحية',
    marketSharePct: 3,
    rivalRating: 4.6,
    accentHex: '#fb7185',
    glowColor: 0xf43f5e,
    floorColor: 0x2e2326,
    wallColor: 0x261217,
    counterColor: 0x4c0519,
    items: [
      {
        id: 'bakry-croissant',
        nameEn: 'Butter Zaatar Croissant',
        nameAr: 'كرواسون زبدة وزعتر',
        price: 16,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (28s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٨ ث)',
        durationSec: 28,
        creditsReward: 5,
      },
      {
        id: 'bakry-babka',
        nameEn: 'Chocolate Hazelnut Babka',
        nameAr: 'بابكا الشوكولاتة والبندق',
        price: 26,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (35s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٣٥ ث)',
        durationSec: 35,
        creditsReward: 8,
      },
      {
        id: 'bakry-karak',
        nameEn: 'Cardamom Karak Tea',
        nameAr: 'شاي كرك بالهيل',
        price: 12,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (25s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'aboo-osayd',
    category: 'plaza',
    bx: 42.7,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'grill',
    nameEn: 'Aboo Osayd',
    nameAr: 'مطعم أبو أسيد',
    subtitleEn: 'Traditional Makkah Breakfast & Grill',
    subtitleAr: 'فطور مكاوي أصيل ومشويات',
    marketSharePct: 5,
    rivalRating: 4.7,
    accentHex: '#f472b6',
    glowColor: 0xec4899,
    floorColor: 0x2c2028,
    wallColor: 0x24101d,
    counterColor: 0x500724,
    items: [
      {
        id: 'osayd-foul',
        nameEn: 'Makkah Foul & Fresh Tamees',
        nameAr: 'فول مكاوي وتميس حار',
        price: 22,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (35s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٣٥ ث)',
        durationSec: 35,
        creditsReward: 7,
      },
      {
        id: 'osayd-kebab',
        nameEn: 'Aboo Osayd Mixed Kebab',
        nameAr: 'مشكل كباب أبو أسيد',
        price: 42,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (45s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٤٥ ث)',
        durationSec: 45,
        creditsReward: 14,
      },
      {
        id: 'osayd-lemon',
        nameEn: 'Crushed Mint Lemonade',
        nameAr: 'ليمون بالنعناع الطازج',
        price: 14,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (25s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٢٥ ث)',
        durationSec: 25,
        creditsReward: 4,
      },
    ],
  },
  {
    id: 'shibbr-sandwitch',
    category: 'plaza',
    bx: 53.0,
    frontZ: 8.2,
    backZ: -5.48,
    counterZ: -1.85,
    bayWidth: 10.6,
    innerHalfX: 4.55,
    doorHalfWidth: 0.78,
    theme: 'sandwich',
    nameEn: 'Shibbr Sandwitch',
    nameAr: 'شبر ساندوتش',
    subtitleEn: 'Toasted Ciabatta & Gourmet Subs',
    subtitleAr: 'ساندوتشات شيباتا مشوية وراب',
    marketSharePct: 4,
    rivalRating: 4.5,
    accentHex: '#fb923c',
    glowColor: 0xf97316,
    floorColor: 0x2c231c,
    wallColor: 0x23160c,
    counterColor: 0x431407,
    items: [
      {
        id: 'shibbr-halloumi',
        nameEn: 'Halloumi Pesto Ciabatta',
        nameAr: 'شيباتا حلومي بالبيستو',
        price: 24,
        buffKind: 'speed',
        buffLabelEn: '+30% Sprint Speed (35s)',
        buffLabelAr: '+٣٠٪ سرعة الحركة (٣٥ ث)',
        durationSec: 35,
        creditsReward: 7,
      },
      {
        id: 'shibbr-crispy',
        nameEn: 'Spicy Crispy Sub',
        nameAr: 'صب كريسبي سبايسي',
        price: 27,
        buffKind: 'payout',
        buffLabelEn: '+25% Order Payouts (35s)',
        buffLabelAr: '+٢٥٪ أرباح الطلبات (٣٥ ث)',
        durationSec: 35,
        creditsReward: 8,
      },
      {
        id: 'shibbr-cooler',
        nameEn: 'Pomegranate Fizz Cooler',
        nameAr: 'عصير رمان فوار',
        price: 15,
        buffKind: 'patience',
        buffLabelEn: 'Slows Customer Drain 35% (25s)',
        buffLabelAr: 'صبر الزبائن أطول ٣٥٪ (٢٥ ث)',
        durationSec: 25,
        creditsReward: 5,
      },
    ],
  },
];

export function findNeighborRestaurantAt(x: number, z: number): NeighborRestaurantDef | null {
  let best: NeighborRestaurantDef | null = null;
  let bestDist = Infinity;
  for (let i = 0; i < NEIGHBOR_RESTAURANTS.length; i++) {
    const r = NEIGHBOR_RESTAURANTS[i];
    if (z <= r.frontZ + 0.2 && z >= r.backZ - 0.2) {
      const d = Math.abs(x - r.bx);
      if (d <= r.innerHalfX + 0.45 && d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
  }
  return best;
}

export type CustomClothesStatus = 'pending' | 'approved' | 'rejected';

export interface CustomClothesItem {
  id: string;
  name: string;
  creatorName: string;
  creatorClientId: string;
  imageDataUrl: string;
  baseColor: number;
  status: CustomClothesStatus;
  reviewNote?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export const CUSTOM_CLOTHES_ID_STORAGE_KEY = 'arbish-custom-clothes-id-v1';
export const DRAWN_AVATAR_FACE_STORAGE_KEY = 'arbish-drawn-avatar-face-v1';
export const DRAWN_AVATAR_BODY_STORAGE_KEY = 'arbish-drawn-avatar-body-v1';

export function isValidRasterImageDataUrl(raw: unknown, maxLen = 280_000): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 40 || trimmed.length > maxLen) return false;
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
}

export function loadCustomClothesId(): string | null {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CLOTHES_ID_STORAGE_KEY);
    if (raw && raw.trim().length >= 3 && raw.trim().length <= 48) {
      return raw.trim();
    }
  } catch {
    // Ignore storage issues
  }
  return null;
}

export function saveCustomClothesId(id: string | null): void {
  try {
    if (id && id.trim()) {
      window.localStorage.setItem(CUSTOM_CLOTHES_ID_STORAGE_KEY, id.trim());
    } else {
      window.localStorage.removeItem(CUSTOM_CLOTHES_ID_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

export function loadDrawnAvatarFace(): string | null {
  try {
    const raw = window.localStorage.getItem(DRAWN_AVATAR_FACE_STORAGE_KEY);
    return isValidRasterImageDataUrl(raw, 180_000) ? raw : null;
  } catch {
    return null;
  }
}

export function saveDrawnAvatarFace(dataUrl: string | null): void {
  try {
    if (dataUrl && isValidRasterImageDataUrl(dataUrl, 180_000)) {
      window.localStorage.setItem(DRAWN_AVATAR_FACE_STORAGE_KEY, dataUrl);
    } else {
      window.localStorage.removeItem(DRAWN_AVATAR_FACE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

export function loadDrawnAvatarBody(): string | null {
  try {
    const raw = window.localStorage.getItem(DRAWN_AVATAR_BODY_STORAGE_KEY);
    return isValidRasterImageDataUrl(raw, 180_000) ? raw : null;
  } catch {
    return null;
  }
}

export function saveDrawnAvatarBody(dataUrl: string | null): void {
  try {
    if (dataUrl && isValidRasterImageDataUrl(dataUrl, 180_000)) {
      window.localStorage.setItem(DRAWN_AVATAR_BODY_STORAGE_KEY, dataUrl);
    } else {
      window.localStorage.removeItem(DRAWN_AVATAR_BODY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

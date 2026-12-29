import React, { useEffect, useState } from 'react';
import { ArbishCouponBadge } from './ArbishCouponBadge';
import { GpsMiniMap } from './GpsMiniMap';
import { KidsMealCardBadge } from './KidsMealCardBadge';
import { Burger100CouponBadge } from './Burger100CouponBadge';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Trash2,
  Volume2,
  VolumeX,
  HelpCircle,
  Camera,
  Smartphone,
  Plus,
  BookOpen,
  Flame,
  Check,
  X,
  GraduationCap,
  Sun,
  Sunset,
  Moon,
  Languages,
  Package,
  Gamepad2,
  Hand,
  SlidersHorizontal,
  Users,
  Shield,
  ShieldCheck,
  Flag,
  Coffee,
  Trophy,
  RefreshCw,
  Clock,
  Music,
  Cloud,
  CloudRain,
  Copy,
  Crown,
  Feather,
  Globe,
  History,
  Megaphone,
  MessageSquare,
  Send,
  Snowflake,
  User,
  Zap,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Shirt,
  ZoomIn,
  Cast,
  Mail,
  Maximize2,
  Menu,
  Move,
  Navigation,
  Palette,
  Rocket,
  RotateCcw,
  Sparkles,
  Tv,
  Undo2,
  Wand2,
  Flashlight,
  Footprints,
  Smile,
  Target,
  Car,
  Radio,
  Bot,
  Mic,
  MicOff,
  Star,
  Coins,
  Home,
  BedDouble,
  Lightbulb,
  Store,
  ShoppingBag,
  Bike,
  QrCode,
  Lock,
} from 'lucide-react';
import {
  LATEST_GAME_VERSION,
  VersionTravelState,
  formatCountdownMmSs,
  getAllowedMenuIdsForVersion,
  getPlayableVersionMeta,
} from '../game/gameVersions';
import {
  DAILY_CHALLENGE_COPY,
  DAILY_MISSION_COPY,
  formatRiyal,
  HELD_LABELS_AR,
  Language,
  MENU_LOCALIZED,
  PLAYER_ROLE_LABELS,
  RANDOM_EVENT_COPY,
  STATION_LABELS,
  TUTORIAL_STEPS_I18N,
  UI_TEXT,
  WORKER_LABELS,
} from '../game/i18n';
import { getLanguageMeta, isRtlLanguage } from '../game/languages';
import { isSafeImageUrl } from '../game/profilePortrait';
import { getFestivalUiTheme } from '../game/festivalUi';
import { buildShareGameUrl, DISCORD_SERVER_URL } from '../game/shareUrl';
import {
  ARBISH_MENU,
  DEFAULT_PLAYER_ROLE,
  GameHudSnapshot,
  STAT_UPGRADE_CATALOG,
  getNextStatUpgradeCost,
  GameSettings,
  HandItemType,
  IngredientId,
  MenuItemId,
  NEIGHBOR_RESTAURANTS,
  NeighborRestaurantId,
  OmniToolMode,
  OmniToolSpawnKind,
  PartyRoomSnapshot,
  DeliveryBikeConfig,
  PlayerCarConfig,
  PlayerRoleId,
  StationId,
  VoiceChatSnapshot,
  WORKER_CATALOG,
  WorkerRole,
  colorNumberToHex,
  detectMobileOrTablet,
  isOwnerUsername,
  isValidPlayerRole,
} from '../game/types';
import { AiCoachPanel } from './AiCoachPanel';
import { CustomerReviewsPanel } from './CustomerReviewsPanel';
import { FestivalThemeIcon } from './FestivalDecorations';
import { PartyVoicePanel } from './PartyVoicePanel';
import { PWAInstallButton } from './PWAInstallButton';

function computeCompactMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth;
  const h = window.innerHeight;
  return w < 768 || h < 540 || (detectMobileOrTablet() && w < 900);
}

function heldItemToMenuId(held: HandItemType | null): MenuItemId | null {
  if (!held) return null;
  if (held.startsWith('tray-')) return held.replace('tray-', '') as MenuItemId;
  if (held === 'fries-cup') return 'loaded-fries';
  if (held === 'chicken-box') return 'chicken-bites';
  if (held === 'sides-box') return 'onion-rings';
  if (held === 'soda-cup') return 'soft-drink';
  if (held === 'diet-soda-cup') return 'diet-soda';
  if (held === 'water-bottle') return 'water-bottle';
  if (held === 'sun-top') return 'sun-top';
  return null;
}

function getTimePhaseIcon(clockLabel: string) {
  const isAm = clockLabel.includes('AM');
  const hour = Number(clockLabel.split(':')[0]);
  if (!isAm && hour >= 12 && hour <= 4) {
    return <Sun className="h-3.5 w-3.5 text-amber-300" />;
  }
  if (!isAm && (hour === 5 || hour === 6)) {
    return <Sunset className="h-3.5 w-3.5 text-orange-400" />;
  }
  return <Moon className="h-3.5 w-3.5 text-sky-300" />;
}

const MobileJoystick: React.FC<{
  onMove: (x: number, z: number) => void;
}> = ({ onMove }) => {
  const padRef = React.useRef<HTMLDivElement | null>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const getMaxRadius = () => {
    const el = padRef.current;
    if (!el) return 26;
    return Math.max(22, el.clientWidth * 0.32);
  };

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const maxRadius = getMaxRadius();
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy, active: true });
    const nx = dx / maxRadius;
    const ny = -dy / maxRadius;
    const mag = Math.hypot(nx, ny);
    if (mag < 0.12) {
      onMove(0, 0);
    } else {
      onMove(nx, ny);
    }
  };

  const resetStick = React.useCallback(() => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  }, [onMove]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) resetStick();
    };
    window.addEventListener('blur', resetStick);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', resetStick);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [resetStick]);

  return (
    <div
      ref={padRef}
      role="application"
      aria-label="Movement joystick"
      onPointerDown={(e) => {
        e.stopPropagation();
        if (pointerIdRef.current !== null) return;
        pointerIdRef.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
        resetStick();
      }}
      className={`relative flex h-20 w-20 sm:h-28 sm:w-28 items-center justify-center rounded-full border-2 shadow-2xl touch-none select-none transition-colors ${
        knob.active
          ? 'border-red-400/75 bg-zinc-950/90'
          : 'border-white/18 bg-zinc-950/78'
      }`}
    >
      <div className="pointer-events-none absolute inset-2 sm:inset-3 rounded-full border border-dashed border-white/15" />
      <div
        className={`pointer-events-none flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-full border shadow-lg transition-colors ${
          knob.active
            ? 'border-red-300 bg-red-600 text-white'
            : 'border-white/30 bg-zinc-800/95 text-zinc-200'
        }`}
        style={{
          transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
        }}
      >
        <div className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 rounded-full bg-white/85" />
      </div>
    </div>
  );
};

interface GameHUDProps {
  hud: GameHudSnapshot;
  party: PartyRoomSnapshot;
  playerName: string;
  profilePicUrl?: string | null;
  lang: Language;
  muted: boolean;
  musicEnabled: boolean;
  onSendChat: (text: string) => void;
  onToggleLang: () => void;
  onChangeLang: (next: Language) => void;
  onOpenLanguagePicker?: () => void;
  onOpenAccountModal?: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onJumpStation: (station: StationId) => void;
  onTogglePointerLock: () => void;
  onToggleFreeCam: () => void;
  onToggleSprint: () => void;
  onJump: () => void;
  onToggleCrouch: () => void;
  onQuickTurn: () => void;
  onToggleZoom: () => void;
  onDiscardHeld: () => void;
  onAddIngredient: (ing: IngredientId) => void;
  onPlateOrder: () => void;
  onClearAssembly: () => void;
  onInteractGrillSlot: (slotIndex: number) => void;
  onInteractFryerSlot: (slotIndex: number) => void;
  onPourDrink: (drink: 'soda' | 'diet' | 'water' | 'suntop') => void;
  onAcceptNextOrder: () => void;
  onServeWalkIn: () => void;
  onDispatchNextOnline: () => void;
  onTriggerOnlineOrder: () => void;
  onToggleOnlineOrders: () => void;
  onDispatchOnlineOrder: (ticketId: number) => void;
  onAcceptCustomer: (ticketId: number) => void;
  onDeclineCustomer: (ticketId: number) => void;
  onAcceptOnlineOrder: (ticketId: number) => void;
  onDeclineOnlineOrder: (ticketId: number) => void;
  onSkipTutorial: () => void;
  onFinishTutorial: () => void;
  onShowGuide: () => void;
  onOrderSupplyClick: () => void;
  onOpenUpgrades: () => void;
  onOpenCouponClaim?: () => void;
  onOpenKidsMealCard?: () => void;
  onOpenBurger100Card?: () => void;
  onMobileMove: (x: number, z: number) => void;
  onMobileInteract: () => void;
  onHireWorker: (role: WorkerRole) => void;
  onUpgradeWorker?: (role: WorkerRole) => void;
  onBoostWorkerEnergy?: (role: WorkerRole) => void;
  onCycleWorkerSchedule?: (role: WorkerRole) => void;
  showAdminControls: boolean;
  onOpenAdmin: () => void;
  showStaffAdminControls?: boolean;
  onOpenStaffAdmin?: () => void;
  onToggleOmniTool?: () => void;
  onSetOmniToolMode?: (mode: OmniToolMode) => void;
  onSetOmniToolSpawnKind?: (kind: OmniToolSpawnKind) => void;
  onAdjustOmniToolDistance?: (delta: number) => void;
  onUndoOmniTool?: () => void;
  onResetOmniToolWorld?: () => void;
  onOpenReport: () => void;
  onOpenLeaderboard: () => void;
  onOpenAnnouncements: () => void;
  announcementCount?: number;
  onOpenUpdates: () => void;
  onOpenController: () => void;
  uniformColor: number;
  pantsColor: number;
  playerRole: PlayerRoleId;
  carConfig?: PlayerCarConfig;
  bikeConfig?: DeliveryBikeConfig;
  onOpenUniform: () => void;
  onOpenCarCustomize?: () => void;
  onOpenBikeCustomize?: () => void;
  onOpenBossDesk?: () => void;
  onOpenCompetitors?: (focusId?: NeighborRestaurantId) => void;
  onOrderNeighborItem?: (
    restaurantId: NeighborRestaurantId,
    itemId: string
  ) => { ok: boolean; reason?: string };
  onOpenSettings: () => void;
  onOpenFriends?: () => void;
  friendsAlertCount?: number;
  onOpenCast: () => void;
  onShowQr: () => void;
  showGmailControl?: boolean;
  onOpenGmail: () => void;
  onToggleAfk: () => void;
  onRollDailyChallenge: () => void;
  onEndUnlimitedShift: () => void;
  onBoardBlueCar: () => void;
  onEnterDrivingCar?: () => void;
  onExitDrivingCar?: () => void;
  onToggleCarHeadlights?: () => void;
  onHonkCarHorn?: () => void;
  onEnterRidingBike?: () => void;
  onExitRidingBike?: () => void;
  onToggleBikeHeadlights?: () => void;
  onHonkBikeHorn?: () => void;
  onBecomeDeliveryRider?: () => void;
  onSleepInBed?: () => void;
  onArriveStartShift?: () => void;
  gameSettings: GameSettings;
  onToggleThirdPerson: () => void;
  onToggleFlashlight: () => void;
  onToggleCruiseWalk: () => void;
  onTriggerEmote: () => void;
  onQuickAccept: () => void;
  onQuickServe: () => void;
  onSmartStation: () => void;
  consoleModeActive?: boolean;
  consolePromptStyle?: 'ps5' | 'xbox' | 'generic';
  onOpenConsoleHub?: () => void;
  onOpenConsoleMenu?: () => void;
  hasAdminToken?: boolean;
  onAdminTokenChange?: (token: string | null) => void;
  onSendServerAnnouncement?: (
    message: string,
    opts?: { liveTyping?: boolean; allServers?: boolean }
  ) => void;
  onClearServerAnnouncement?: (allServers?: boolean) => void;
  onRunEventCommand?: (rawCmd: string) => Promise<{ ok: boolean; message: string }>;
  voice: VoiceChatSnapshot;
  onJoinVoice: () => void;
  onLeaveVoice: () => void;
  onToggleVoiceMute: () => void;
  onToggleVoiceDeafen: () => void;
  onSetVoicePushToTalk: (enabled: boolean) => void;
  onSetVoicePttActive: (active: boolean) => void;
  onSelectVoiceDevice: (deviceId: string) => void;
  onToggleVoicePeerMute: (playerId: string) => void;
  onSetVoicePeerVolume: (playerId: string, volume: number) => void;
  onTriggerSheruFarewell?: () => void;
  onAnasInspectionFastForward?: () => void;
  onAnasInspectionDismiss?: () => void;
  versionTravelState?: VersionTravelState;
  versionRemainingMs?: number;
  unlimitedVersionTravel?: boolean;
  onOpenVersionSwitcher?: () => void;
}

const STATION_IDS: Array<{ id: StationId; keyHint: string }> = [
  { id: 'counter', keyHint: '1' },
  { id: 'grill', keyHint: '2' },
  { id: 'fryer', keyHint: '3' },
  { id: 'prep', keyHint: '4' },
  { id: 'drinks', keyHint: '5' },
  { id: 'storefront', keyHint: '6' },
  { id: 'loft', keyHint: '7' },
  { id: 'storage', keyHint: '8' },
];

const ROLE_STATION_ORDER: Record<PlayerRoleId, StationId[]> = {
  chef: ['grill', 'prep', 'fryer', 'storage', 'counter', 'drinks', 'loft', 'storefront'],
  'fry-cook': ['fryer', 'grill', 'prep', 'storage', 'counter', 'drinks', 'loft', 'storefront'],
  waiter: ['counter', 'loft', 'drinks', 'prep', 'storefront', 'grill', 'fryer', 'storage'],
  cashier: ['counter', 'drinks', 'storefront', 'loft', 'prep', 'grill', 'fryer', 'storage'],
  barista: ['drinks', 'counter', 'prep', 'loft', 'storefront', 'grill', 'fryer', 'storage'],
  delivery: ['counter', 'storefront', 'drinks', 'prep', 'grill', 'fryer', 'loft', 'storage'],
  manager: ['counter', 'grill', 'fryer', 'storage', 'loft', 'prep', 'drinks', 'storefront'],
  staff: ['counter', 'grill', 'fryer', 'prep', 'drinks', 'storefront', 'loft', 'storage'],
};

const STATION_LOOKUP = new Map(STATION_IDS.map((st) => [st.id, st]));

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  party,
  playerName,
  profilePicUrl = null,
  lang,
  muted,
  musicEnabled,
  onSendChat,
  onToggleLang,
  onChangeLang,
  onOpenLanguagePicker,
  onOpenAccountModal,
  onToggleMute,
  onToggleMusic,
  onJumpStation,
  onTogglePointerLock,
  onToggleFreeCam,
  onToggleSprint,
  onJump,
  onToggleCrouch,
  onQuickTurn,
  onToggleZoom,
  onDiscardHeld,
  onAddIngredient,
  onPlateOrder,
  onClearAssembly,
  onInteractGrillSlot,
  onInteractFryerSlot,
  onPourDrink,
  onAcceptNextOrder,
  onServeWalkIn,
  onDispatchNextOnline,
  onTriggerOnlineOrder,
  onToggleOnlineOrders,
  onDispatchOnlineOrder,
  onAcceptCustomer,
  onDeclineCustomer,
  onAcceptOnlineOrder,
  onDeclineOnlineOrder,
  onSkipTutorial,
  onFinishTutorial,
  onShowGuide,
  onOrderSupplyClick,
  onOpenUpgrades,
  onOpenCouponClaim,
  onOpenKidsMealCard,
  onOpenBurger100Card,
  onMobileMove,
  onMobileInteract,
  onHireWorker,
  onUpgradeWorker,
  onBoostWorkerEnergy,
  onCycleWorkerSchedule,
  showAdminControls,
  onOpenAdmin,
  showStaffAdminControls = false,
  onOpenStaffAdmin,
  onToggleOmniTool,
  onSetOmniToolMode,
  onSetOmniToolSpawnKind,
  onAdjustOmniToolDistance,
  onUndoOmniTool,
  onResetOmniToolWorld,
  onOpenReport,
  onOpenLeaderboard,
  onOpenAnnouncements,
  announcementCount = 0,
  onOpenUpdates,
  onOpenController,
  uniformColor,
  pantsColor,
  playerRole,
  carConfig,
  bikeConfig,
  onOpenUniform,
  onOpenCarCustomize,
  onOpenBikeCustomize,
  onOpenBossDesk,
  onOpenCompetitors,
  onOrderNeighborItem,
  onOpenSettings,
  onOpenFriends,
  friendsAlertCount = 0,
  onOpenCast,
  onShowQr,
  showGmailControl = false,
  onOpenGmail,
  onToggleAfk,
  onRollDailyChallenge,
  onEndUnlimitedShift,
  onBoardBlueCar,
  onEnterDrivingCar,
  onExitDrivingCar,
  onToggleCarHeadlights,
  onHonkCarHorn,
  onEnterRidingBike,
  onExitRidingBike,
  onToggleBikeHeadlights,
  onHonkBikeHorn,
  onBecomeDeliveryRider,
  onSleepInBed,
  onArriveStartShift,
  gameSettings,
  onTriggerSheruFarewell,
  onToggleThirdPerson,
  onToggleFlashlight,
  onToggleCruiseWalk,
  onTriggerEmote,
  onQuickAccept,
  onQuickServe,
  onSmartStation,
  consoleModeActive = false,
  consolePromptStyle = 'ps5',
  onOpenConsoleHub,
  onOpenConsoleMenu,
  hasAdminToken = false,
  onAdminTokenChange,
  onSendServerAnnouncement,
  onClearServerAnnouncement,
  onRunEventCommand,
  voice,
  onJoinVoice,
  onLeaveVoice,
  onToggleVoiceMute,
  onToggleVoiceDeafen,
  onSetVoicePushToTalk,
  onSetVoicePttActive,
  onSelectVoiceDevice,
  onToggleVoicePeerMute,
  onSetVoicePeerVolume,
  onAnasInspectionFastForward,
  onAnasInspectionDismiss,
  versionTravelState = {
    activeVersion: LATEST_GAME_VERSION,
    windowStartedAt: null,
    windowExpired: false,
  },
  versionRemainingMs = 0,
  unlimitedVersionTravel = false,
  onOpenVersionSwitcher,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isCompactMobile, setIsCompactMobile] = useState(computeCompactMobile);
  const [missionCollapsed, setMissionCollapsed] = useState(true);
  const [challengeCollapsed, setChallengeCollapsed] = useState(true);
  const [staffOpen, setStaffOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [aiCoachOpen, setAiCoachOpen] = useState(false);
  const [voicePanelOpen, setVoicePanelOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [chatText, setChatText] = useState('');
  const [chatCmdFeedback, setChatCmdFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [ticketsExpanded, setTicketsExpanded] = useState(false);
  const [announceToolOpen, setAnnounceToolOpen] = useState(false);
  const [announceInput, setAnnounceInput] = useState('');
  const [announceLiveTyping, setAnnounceLiveTyping] = useState(true);
  const [announceAllServers, setAnnounceAllServers] = useState(false);
  const [announcePasscode, setAnnouncePasscode] = useState('');
  const [announceAuthBusy, setAnnounceAuthBusy] = useState(false);
  const [announceAuthErr, setAnnounceAuthErr] = useState<string | null>(null);
  const announceLiveTimerRef = React.useRef<number | null>(null);
  const [servedPingKey, setServedPingKey] = useState(0);
  const [servedFlashActive, setServedFlashActive] = useState(false);
  const prevServedRef = React.useRef({
    total: hud.ordersServed,
    shift: hud.shiftOrdersServed,
  });
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [touchControls, setTouchControls] = useState(() =>
    typeof window !== 'undefined' ? detectMobileOrTablet() || window.innerWidth < 1024 : false
  );
  const lastTouchActTsRef = React.useRef(0);
  const heldMenuId = heldItemToMenuId(hud.heldItem);
  const lowStockCount = Object.values(hud.stock).filter((v) => v <= 3).length;
  const fest = getFestivalUiTheme(gameSettings.festivalTheme);
  const t = UI_TEXT[lang];
  const workerCopy = WORKER_LABELS[lang];
  const menuCopy = MENU_LOCALIZED[lang];
  const stationCopy = STATION_LABELS[lang];
  const activeRoleId: PlayerRoleId = isValidPlayerRole(playerRole)
    ? playerRole
    : DEFAULT_PLAYER_ROLE;
  const roleCopy = PLAYER_ROLE_LABELS[lang][activeRoleId];
  const orderedStations = ROLE_STATION_ORDER[activeRoleId]
    .map((id) => STATION_LOOKUP.get(id))
    .filter((st): st is { id: StationId; keyHint: string } => Boolean(st));
  const isRtl = isRtlLanguage(lang);
  const activeLangMeta = getLanguageMeta(lang);
  const versionMeta = getPlayableVersionMeta(versionTravelState.activeVersion);
  const verNum = versionMeta.numericOrder;
  const isPreAlpha = versionMeta.era === 'pre-alpha';
  const isAlphaEra = versionMeta.era === 'alpha';
  const isRetroProto = isPreAlpha || isAlphaEra;
  const isLatestVersion = versionTravelState.activeVersion === LATEST_GAME_VERSION;
  const allowedMenuIds = getAllowedMenuIdsForVersion(versionTravelState.activeVersion);

  const walkInPendingCount = hud.tickets.filter((tk) => tk.source === 'walk-in' && !tk.taken).length;
  const onlinePendingCount = hud.tickets.filter((tk) => tk.source === 'online' && !tk.taken).length;
  const onlineActiveCount = hud.tickets.filter((tk) => tk.source === 'online' && tk.taken).length;
  const readyGrillCount = hud.grillSlots.filter((g) => g.state === 'ready').length;
  const readyFryerCount = hud.fryerSlots.filter((f) => f.state === 'ready').length;

  const orderedCounts = hud.tickets.reduce<Partial<Record<MenuItemId, number>>>((acc, tk) => {
    const remainingList = tk.items && tk.items.length > 0 ? [...tk.items] : [tk.itemId];
    if (tk.servedItems && tk.servedItems.length > 0) {
      for (const s of tk.servedItems) {
        const idx = remainingList.indexOf(s);
        if (idx !== -1) remainingList.splice(idx, 1);
      }
    }
    for (const id of remainingList) {
      acc[id] = (acc[id] ?? 0) + 1;
    }
    return acc;
  }, {});

  const blurAfter = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (performance.now() - lastTouchActTsRef.current < 450) return;
    fn();
  };

  const instantTouch = (fn: () => void) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    lastTouchActTsRef.current = performance.now();
    e.currentTarget.blur();
    fn();
  };

  useEffect(() => {
    const onResize = () => {
      const compact = computeCompactMobile();
      setIsCompactMobile(compact);
      if (compact) {
        setChallengeCollapsed(true);
      }
      if (consoleModeActive && hud.controllerConnected && hud.controllerEnabled) {
        setTouchControls(false);
      } else {
        setTouchControls(detectMobileOrTablet() || window.innerWidth < 1024);
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [consoleModeActive, hud.controllerConnected, hud.controllerEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const activeTag = (e.target as HTMLElement | null)?.tagName;
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        (e.target as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'KeyH' && hud.phase === 'playing') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'KeyY' && hud.phase === 'playing' && showAdminControls) {
        e.preventDefault();
        setAnnounceToolOpen((prev) => {
          const next = !prev;
          if (next && typeof document !== 'undefined' && document.pointerLockElement) {
            document.exitPointerLock?.();
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.phase, showAdminControls]);

  useEffect(() => {
    return () => {
      if (announceLiveTimerRef.current !== null) {
        window.clearTimeout(announceLiveTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (consoleModeActive && hud.controllerConnected && hud.controllerEnabled) {
      setTouchControls(false);
    }
  }, [consoleModeActive, hud.controllerConnected, hud.controllerEnabled]);

  useEffect(() => {
    const prev = prevServedRef.current;
    const increased =
      hud.phase === 'playing' &&
      (hud.ordersServed > prev.total || hud.shiftOrdersServed > prev.shift);
    prevServedRef.current = {
      total: hud.ordersServed,
      shift: hud.shiftOrdersServed,
    };
    if (!increased) return;
    setServedPingKey((k) => k + 1);
    setServedFlashActive(true);
    const timer = window.setTimeout(() => {
      setServedFlashActive(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [hud.ordersServed, hud.shiftOrdersServed, hud.phase]);

  if (hud.phase !== 'playing') return null;

  const effectiveTouchControls =
    gameSettings.touchControlsMode === 'always'
      ? true
      : gameSettings.touchControlsMode === 'hidden'
        ? false
        : touchControls;

  const showPrepBar =
    !hud.drivingCar && !hud.ridingBike && (hud.activeStation === 'prep' || hud.assembly.layers.length > 0);
  const tutStepData = hud.tutorialMode ? TUTORIAL_STEPS_I18N[lang][hud.tutorialStep] : null;
  const heldDisplayLabel = hud.heldItem
    ? lang === 'ar'
      ? HELD_LABELS_AR[hud.heldItem]
      : hud.heldLabel
    : t.handsEmpty;

  const dc = hud.dailyChallenge;
  const dcCopy = DAILY_CHALLENGE_COPY[lang][dc.id];
  const dcPct = Math.min(100, Math.round((dc.progress / Math.max(1, dc.target)) * 100));
  const dcTimeMins = dc.timeLeft !== null ? Math.floor(dc.timeLeft / 60) : 0;
  const dcTimeSecs = dc.timeLeft !== null ? Math.floor(dc.timeLeft % 60) : 0;
  const dcTimeFormatted = `${dcTimeMins}:${dcTimeSecs.toString().padStart(2, '0')}`;
  const dcUrgent = dc.status === 'active' && dc.timeLeft !== null && dc.timeLeft <= 20;

  const dm = hud.dailyMission;
  const dmCopy = DAILY_MISSION_COPY[lang][dm.id];
  const dmPct = Math.min(100, Math.round((dm.progress / Math.max(1, dm.target)) * 100));
  const dmProgressText = dm.id === 'earn-180-riyal' ? dm.progress.toFixed(0) : String(dm.progress);

  const shiftSecTotal = Math.max(0, Math.ceil(hud.shiftTimeLeft));
  const shiftMins = Math.floor(shiftSecTotal / 60);
  const shiftSecs = shiftSecTotal % 60;
  const shiftTimerText = `${shiftMins}:${shiftSecs.toString().padStart(2, '0')}`;
  const overtimeSecTotal = Math.max(0, Math.ceil(hud.overtimeTimeLeft ?? 0));
  const overtimeMins = Math.floor(overtimeSecTotal / 60);
  const overtimeSecs = overtimeSecTotal % 60;
  const overtimeTimerText = `${overtimeMins}:${overtimeSecs.toString().padStart(2, '0')}`;
  const isOvertime = Boolean(hud.overtimeActive) && !hud.tutorialMode && !hud.unlimitedShiftMode;
  const shiftUrgent =
    !hud.tutorialMode && !hud.freezeClock && (isOvertime || shiftSecTotal <= 20);
  const shiftWarn =
    !hud.tutorialMode && !hud.freezeClock && !isOvertime && !shiftUrgent && shiftSecTotal <= 45;

  const visibleTickets =
    isCompactMobile && !ticketsExpanded ? hud.tickets.slice(0, 1) : hud.tickets.slice(0, 4);
  const hiddenMobileTickets = Math.max(0, hud.tickets.length - visibleTickets.length);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 flex flex-col justify-between ${
        isCompactMobile
          ? 'p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-[max(0.25rem,env(safe-area-inset-top))]'
          : consoleModeActive
            ? 'p-5 sm:p-7'
            : 'p-3'
      }`}
    >
      {/* TOP BAR: Compact Status Strip + Daily Challenge (Left) + Tutorial Coach (Center) + Active Order Slips (Right) */}
      <div className={`flex items-start justify-between ${isCompactMobile ? 'gap-1' : 'gap-3'}`}>
        <div
          className={`flex flex-col items-start min-w-0 ${
            isCompactMobile ? 'gap-1 max-w-[54vw]' : 'gap-1.5 max-w-full'
          }`}
        >
          {/* Top-Left Sleek Solid HUD Strip */}
          <div
            className={`pointer-events-auto border max-w-full transition-colors ${fest.hudStripClass} ${
              isCompactMobile ? 'rounded-lg px-1.5 py-0.5' : 'rounded-xl px-3 py-1.5'
            }`}
          >
            <div
              className={`flex flex-wrap items-center text-zinc-200 ${
                isCompactMobile
                  ? 'gap-x-1.5 gap-y-0.5 text-[10px]'
                  : 'gap-x-2 gap-y-1 text-xs'
              }`}
            >
              {!isCompactMobile && (() => {
                const isSheruBrand = isLatestVersion && gameSettings.festivalTheme === 'sheru';
                return (
                  <span
                    className={`inline-flex items-center gap-2 rounded-md border px-2 py-0.5 ${
                      isPreAlpha
                        ? 'border-stone-500/45 bg-stone-900/95'
                        : isAlphaEra
                          ? 'border-amber-500/45 bg-amber-950/60'
                          : fest.brandSubClass
                    }`}
                  >
                    {!isPreAlpha && (
                      <img
                        src="/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png"
                        alt={isSheruBrand ? 'My Shift at Sheru Bites' : 'My Shift at Arbish Bites'}
                        className="h-6 w-auto rounded object-contain shrink-0"
                      />
                    )}
                    <span className="inline-flex flex-col items-start leading-none">
                      <span className="font-display text-[7px] font-bold tracking-[0.18em] text-zinc-300 uppercase">
                        {isRetroProto ? versionMeta.eraBadgeTitle : 'MY SHIFT AT'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-display text-[10px] font-bold ${
                          isRetroProto ? 'text-amber-200' : fest.brandTitleClass
                        }`}
                      >
                        <span>
                          {isPreAlpha
                            ? `Burger Proto ${versionMeta.label}`
                            : isAlphaEra
                              ? `Arbish ${versionMeta.label}`
                              : isSheruBrand
                                ? 'Sheru Bites'
                                : 'Arbish Bites'}
                        </span>
                        {isLatestVersion && gameSettings.festivalTheme !== 'normal' && (
                          <FestivalThemeIcon
                            theme={gameSettings.festivalTheme}
                            className="h-2.5 w-2.5 shrink-0"
                          />
                        )}
                      </span>
                    </span>
                  </span>
                );
              })()}
              {!isCompactMobile && verNum >= 2.7 && (playerName.trim().length >= 2 || onOpenAccountModal) && (
                <button
                  type="button"
                  onClick={blurAfter(() => onOpenAccountModal?.())}
                  title={isRtl ? 'الحساب وصورة الملف الشخصي' : 'Account & Profile Picture'}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-zinc-900 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-100 max-w-[12rem] truncate hover:border-amber-400/50 hover:bg-zinc-800 transition-colors"
                >
                  {isSafeImageUrl(profilePicUrl) ? (
                    <img
                      src={profilePicUrl}
                      alt={playerName.trim() || 'Player'}
                      className="h-4 w-4 rounded-full object-cover border border-amber-400/50 shrink-0"
                    />
                  ) : (
                    <User className="h-3 w-3 text-amber-400 shrink-0" />
                  )}
                  <span className="truncate">{playerName.trim() || 'Account'}</span>
                  {isOwnerUsername(playerName) && (
                    <span className="ml-0.5 inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1 py-0 text-[9px] font-extrabold uppercase tracking-wider text-amber-300 shrink-0">
                      <Crown className="h-2.5 w-2.5 text-amber-300" />
                      <span>{t.ownerBadge}</span>
                    </span>
                  )}
                </button>
              )}
              {isCompactMobile && verNum >= 2.7 && isOwnerUsername(playerName) && (
                <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/55 bg-amber-500/18 px-1 py-0 text-[9px] font-extrabold text-amber-300 shrink-0">
                  <Crown className="h-2.5 w-2.5 text-amber-300" />
                </span>
              )}
              <span className="font-mono-tabular font-semibold text-emerald-400">
                {formatRiyal(hud.money, lang, isCompactMobile ? 0 : 2)}
              </span>
              {!isRetroProto && (
                <>
                  {!isCompactMobile && (
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                  )}
                  <span
                    title={t.creditsLabel}
                    className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-amber-300"
                  >
                    <Coins className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                    <span>{(hud.careerStats?.credits ?? 0).toLocaleString()}</span>
                    {!isCompactMobile && <span className="text-[10px] opacity-85">Cr</span>}
                  </span>
                  {((hud.careerStats?.coupons25 ?? 0) > 0 ||
                    (hud.careerStats?.claimedCoupons?.length ?? 0) > 0) && (
                    <button
                      type="button"
                      onClick={blurAfter(() => onOpenCouponClaim?.())}
                      title={
                        (hud.careerStats?.coupons25 ?? 0) > 0
                          ? `${t.coupon25UnlockedTitle} — ${t.couponClaimBtn}`
                          : t.couponViewClaimedBtn
                      }
                      className="inline-flex items-center gap-1 rounded border border-red-400/50 bg-red-600/25 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-red-100 hover:bg-red-600/40 transition-colors"
                    >
                      <ArbishCouponBadge size={isCompactMobile ? 15 : 18} />
                      <span>
                        {(hud.careerStats?.coupons25 ?? 0) > 0
                          ? `${hud.careerStats?.coupons25}×15%`
                          : '15%'}
                      </span>
                    </button>
                  )}
                  {verNum >= 3.2 && (hud.careerStats?.kidsMealCards?.length ?? 0) > 0 && (
                    <button
                      type="button"
                      onClick={blurAfter(() => onOpenKidsMealCard?.())}
                      title={t.kidsCardModalTitle}
                      className="inline-flex items-center gap-1 rounded border border-emerald-400/55 bg-emerald-600/25 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-emerald-100 hover:bg-emerald-600/40 transition-colors"
                    >
                      <KidsMealCardBadge size={isCompactMobile ? 16 : 19} />
                      <span>{t.kidsCardBtnLabel}</span>
                    </button>
                  )}
                  {(hud.careerStats?.burger100Cards?.length ?? 0) > 0 && onOpenBurger100Card && (
                    <button
                      type="button"
                      onClick={blurAfter(() => onOpenBurger100Card())}
                      title={t.burger100CardModalTitle}
                      className="inline-flex items-center gap-1 rounded border border-rose-400/60 bg-rose-600/30 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-rose-100 hover:bg-rose-600/45 transition-colors"
                    >
                      <Burger100CouponBadge size={isCompactMobile ? 16 : 19} />
                      <span>{t.burger100BtnLabel}</span>
                    </button>
                  )}
                </>
              )}
              {!isCompactMobile && (
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
              )}
              <span
                className={`relative inline-flex items-center rounded px-1 -mx-0.5 font-mono-tabular transition-colors duration-300 ${
                  servedFlashActive
                    ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.45)]'
                    : 'text-zinc-200'
                }`}
              >
                {servedFlashActive && servedPingKey > 0 && (
                  <span
                    key={`ping-${servedPingKey}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded border border-emerald-400/80 bg-emerald-400/15 animate-served-ping"
                  />
                )}
                <span
                  key={servedPingKey > 0 ? `pop-${servedPingKey}` : 'pop-init'}
                  className={`font-semibold transition-colors duration-300 ${
                    servedFlashActive ? 'text-emerald-200 animate-served-pop' : 'text-emerald-300'
                  }`}
                >
                  {hud.unlimitedShiftMode
                    ? hud.shiftOrdersServed
                    : `${hud.shiftOrdersServed}/${hud.shiftOrderTarget}`}
                </span>
                {!isCompactMobile && (
                  <span className="ms-1">
                    {hud.unlimitedShiftMode ? t.unlimitedServed : t.customersGoal}
                  </span>
                )}
              </span>
              {!isCompactMobile && (
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 font-mono-tabular font-semibold text-orange-400">
                <Flame className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                <span>
                  {hud.streak}
                  {!isCompactMobile && <> {t.streak}</>}
                </span>
              </span>
              <button
                type="button"
                onClick={blurAfter(() => {
                  setReviewsOpen((prev) => {
                    const next = !prev;
                    if (next && typeof document !== 'undefined' && document.pointerLockElement) {
                      document.exitPointerLock?.();
                    }
                    return next;
                  });
                })}
                title={t.reviewsCheckBtn}
                className={`inline-flex items-center gap-1 rounded border font-mono-tabular transition-colors ${
                  reviewsOpen
                    ? 'border-amber-400 bg-amber-400 text-zinc-950 font-bold'
                    : 'border-amber-400/35 bg-amber-500/12 text-amber-300 hover:bg-amber-500/25'
                } ${isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'}`}
              >
                <Star className={`${isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} fill-current`} />
                <span>{hud.rating.toFixed(1)}</span>
                {(hud.totalReviewsCount ?? 0) > 0 && (
                  <span className="opacity-85">({hud.totalReviewsCount})</span>
                )}
              </button>
              {!isCompactMobile && (
                <>
                  {hud.ordersServed > 0 && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span
                        title={isRtl ? 'متوسط دقة الطلبات' : 'Average Order Accuracy'}
                        className="font-mono-tabular font-semibold text-sky-300"
                      >
                        {hud.avgAccuracy ?? 100}% {isRtl ? 'دقة' : 'Acc'}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                </>
              )}
              <span className="inline-flex items-center gap-0.5 font-mono-tabular text-zinc-200">
                {getTimePhaseIcon(hud.shiftClockLabel)}
                <span>
                  {isCompactMobile
                    ? hud.unlimitedShiftMode
                      ? '∞'
                      : `S${hud.shiftNumber}`
                    : hud.unlimitedShiftMode
                      ? `${t.unlimitedShiftLabel} · ${hud.shiftClockLabel}`
                      : `${t.shift} ${hud.shiftNumber} · ${hud.shiftClockLabel}`}
                </span>
              </span>
              {hud.isRushShift && !hud.tutorialMode && (
                <span
                  title={t.rushShiftDesc}
                  className={`inline-flex items-center gap-0.5 rounded border border-red-400/60 bg-red-600/25 font-mono-tabular font-extrabold uppercase tracking-wider text-red-200 ${
                    isCompactMobile ? 'px-1 py-0 text-[8px]' : 'px-1.5 py-0.5 text-[10px]'
                  }`}
                >
                  <Zap className={isCompactMobile ? 'h-2.5 w-2.5 text-amber-300' : 'h-3 w-3 text-amber-300'} />
                  <span>{t.rushShiftBadge}</span>
                </span>
              )}
              {(hud.activeMessesCount ?? 0) > 0 && !hud.tutorialMode && (
                <span
                  title={t.messAlertTitle(
                    hud.dirtyTableMessesCount ?? 0,
                    hud.floorMessesCount ?? 0
                  )}
                  className={`inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/15 font-mono-tabular font-semibold text-amber-200 ${
                    isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                  }`}
                >
                  <Footprints className={isCompactMobile ? 'h-2.5 w-2.5 text-amber-300 shrink-0' : 'h-3 w-3 text-amber-300 shrink-0'} />
                  <span>{t.messAlertChip(hud.activeMessesCount ?? 0)}</span>
                </span>
              )}
              <span
                className={`inline-flex items-center gap-0.5 rounded border font-mono-tabular font-bold ${
                  isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                } ${
                  hud.unlimitedShiftMode
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                    : hud.tutorialMode || hud.freezeClock
                      ? 'border-amber-400/35 bg-amber-500/12 text-amber-300'
                      : shiftUrgent
                        ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                        : shiftWarn
                          ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                          : 'border-white/12 bg-white/[0.04] text-zinc-100'
                }`}
              >
                <Clock className={isCompactMobile ? 'h-2.5 w-2.5 shrink-0' : 'h-3 w-3 shrink-0'} />
                <span>
                  {hud.freezeClock
                    ? t.paused
                    : hud.unlimitedShiftMode
                      ? `∞ ${t.unlimitedModeBadge}`
                      : isOvertime
                        ? t.overtimeBadge(overtimeTimerText)
                        : !hud.tutorialMode && shiftSecTotal === 0
                          ? isRtl
                            ? 'خدمة الباقين'
                            : 'Overtime'
                          : shiftTimerText}
                </span>
              </span>
              {hud.unlimitedShiftMode && (
                <button
                  type="button"
                  onClick={blurAfter(onEndUnlimitedShift)}
                  className={`inline-flex items-center gap-1 rounded border border-red-400/45 bg-red-600/20 font-semibold text-red-200 hover:bg-red-600/35 transition-colors whitespace-nowrap ${
                    isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  {t.unlimitedEndShift}
                </button>
              )}
              {!isCompactMobile && versionMeta.allowWeather && (
                <span
                  title={
                    hud.weather === 'rainy'
                      ? t.weatherEffectRainy
                      : hud.weather === 'cloudy'
                        ? t.weatherEffectCloudy
                        : t.weatherEffectSunny
                  }
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    hud.weather === 'rainy'
                      ? 'bg-sky-500/15 text-sky-300'
                      : hud.weather === 'cloudy'
                        ? 'bg-zinc-700/45 text-zinc-200'
                        : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {hud.weather === 'rainy' ? (
                    <CloudRain className="h-3 w-3 text-sky-400" />
                  ) : hud.weather === 'cloudy' ? (
                    <Cloud className="h-3 w-3 text-zinc-300" />
                  ) : (
                    <Sun className="h-3 w-3 text-amber-300" />
                  )}
                  <span>
                    {hud.weather === 'rainy'
                      ? t.weatherRainy
                      : hud.weather === 'cloudy'
                        ? t.weatherCloudy
                        : t.weatherSunny}
                  </span>
                </span>
              )}
              {!isCompactMobile && !versionMeta.allowWeather && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-semibold text-amber-200">
                  <Sun className="h-3 w-3 text-amber-300" />
                  <span>{isRtl ? 'شمس كلاسيك' : 'Classic Noon'}</span>
                </span>
              )}
              <button
                type="button"
                onClick={blurAfter(() => (onOpenLanguagePicker ? onOpenLanguagePicker() : onToggleLang()))}
                title={activeLangMeta.nativeName}
                className={`inline-flex items-center gap-0.5 rounded border border-white/15 bg-zinc-900 font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors ${
                  isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                }`}
              >
                <Languages className={isCompactMobile ? 'h-2.5 w-2.5 text-sky-400' : 'h-3 w-3 text-sky-400'} />
                <span data-no-translate="true">{activeLangMeta.short}</span>
              </button>
              {onOpenVersionSwitcher && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenVersionSwitcher)}
                  title={
                    unlimitedVersionTravel
                      ? isRtl
                        ? 'آلة الزمن · جميع الإصدارات 0.01–3.7 بدون وقت محدد (Raed020160)'
                        : 'Time Machine · All Versions 0.01–3.7 Unlimited (Raed020160)'
                      : versionTravelState.windowExpired
                        ? isRtl
                          ? 'تم قفل الرجوع للإصدارات القديمة بعد انتهاء 10 دقائق'
                          : '10-minute Time Machine expired — locked on Final v3.7'
                        : isRtl
                          ? 'آلة الزمن · تغيير إصدار اللعبة (١٠ دقائق)'
                          : 'Time Machine · Switch Game Version (10m)'
                  }
                  className={`inline-flex items-center gap-1 rounded border font-mono-tabular font-bold transition-colors whitespace-nowrap ${
                    versionTravelState.activeVersion !== LATEST_GAME_VERSION
                      ? 'border-amber-400/75 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : versionTravelState.windowExpired && !unlimitedVersionTravel
                        ? 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800'
                        : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  } ${isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'}`}
                >
                  {versionTravelState.windowExpired && !unlimitedVersionTravel ? (
                    <Lock className={isCompactMobile ? 'h-2.5 w-2.5 text-zinc-400' : 'h-3 w-3 text-zinc-400'} />
                  ) : (
                    <Clock className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                  )}
                  <span>
                    {unlimitedVersionTravel
                      ? `${isCompactMobile ? '' : isRtl ? 'آلة الزمن · ' : 'Time Machine · '}v${versionTravelState.activeVersion} · ∞`
                      : versionTravelState.activeVersion !== LATEST_GAME_VERSION &&
                          versionTravelState.windowStartedAt !== null &&
                          !versionTravelState.windowExpired
                        ? `${isCompactMobile ? '' : isRtl ? 'آلة الزمن · ' : 'Time Machine · '}v${versionTravelState.activeVersion} · ${formatCountdownMmSs(versionRemainingMs)}`
                        : `${isCompactMobile ? '' : isRtl ? 'آلة الزمن · ' : 'Time Machine · '}v${versionTravelState.activeVersion}`}
                  </span>
                </button>
              )}

              {party.connected && (
                <>
                  <span
                    className={`inline-flex items-center gap-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 font-semibold text-emerald-300 ${
                      isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                    }`}
                  >
                    {party.isPrivateParty ? (
                      <Users className={isCompactMobile ? 'h-2.5 w-2.5 text-emerald-400' : 'h-3 w-3 text-emerald-400'} />
                    ) : (
                      <Globe className={isCompactMobile ? 'h-2.5 w-2.5 text-sky-400' : 'h-3 w-3 text-sky-400'} />
                    )}
                    <span>
                      {isCompactMobile
                        ? `${party.isPrivateParty ? party.roomCode : ''} · ${party.players.length}`
                        : `${
                            party.isPrivateParty ? `${t.partyTag} ${party.roomCode}` : t.onlineTag
                          } · ${party.players.length}`}
                    </span>
                  </span>
                  {party.isPrivateParty && party.roomCode && (
                    <button
                      type="button"
                      onClick={blurAfter(() => {
                        const url = buildShareGameUrl({
                          partyRoomCode: party.roomCode!,
                        });
                        navigator.clipboard?.writeText(url).catch(() => {});
                        setCopiedCode(true);
                        window.setTimeout(() => setCopiedCode(false), 1600);
                      })}
                      title={t.copyInviteBtn}
                      className={`inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-zinc-900 font-semibold text-emerald-200 hover:bg-zinc-800 ${
                        isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                      }`}
                    >
                      {copiedCode ? (
                        <Check className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                      ) : (
                        <Copy className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={blurAfter(() => setChatOpen((prev) => !prev))}
                    className={`inline-flex items-center gap-0.5 rounded border font-semibold transition-colors ${
                      isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                    } ${
                      chatOpen
                        ? 'border-sky-400 bg-sky-500 text-zinc-950'
                        : 'border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <MessageSquare className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                    <span>
                      {isCompactMobile ? party.chat.length : `${t.chatBtn} (${party.chat.length})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={blurAfter(() => {
                      setVoicePanelOpen((prev) => {
                        const next = !prev;
                        if (next && typeof document !== 'undefined' && document.pointerLockElement) {
                          document.exitPointerLock?.();
                        }
                        return next;
                      });
                    })}
                    title={t.voicePanelTitle}
                    className={`inline-flex items-center gap-1 rounded border font-semibold transition-colors ${
                      isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                    } ${
                      voicePanelOpen
                        ? 'border-emerald-300 bg-emerald-500 text-zinc-950'
                        : voice.joined
                          ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                          : 'border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    {voice.muted && voice.joined ? (
                      <MicOff className={isCompactMobile ? 'h-2.5 w-2.5 text-rose-300' : 'h-3 w-3 text-rose-300'} />
                    ) : (
                      <Mic className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                    )}
                    <span>{t.voiceBtn}</span>
                    {voice.joined && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          voice.localSpeaking
                            ? 'bg-emerald-300 animate-pulse'
                            : voice.muted
                              ? 'bg-rose-400'
                              : 'bg-emerald-400'
                        }`}
                      />
                    )}
                  </button>
                  {voice.joined && (
                    <button
                      type="button"
                      onClick={blurAfter(onToggleVoiceMute)}
                      title={voice.muted ? t.voiceUnmuteBtn : t.voiceMuteBtn}
                      aria-label={voice.muted ? t.voiceUnmuteBtn : t.voiceMuteBtn}
                      className={`inline-flex items-center justify-center rounded border transition-colors ${
                        isCompactMobile ? 'px-1 py-0 text-[9px]' : 'px-1.5 py-0.5 text-[11px]'
                      } ${
                        voice.muted
                          ? 'border-rose-400/60 bg-rose-500/25 text-rose-200'
                          : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      }`}
                    >
                      {voice.muted ? (
                        <MicOff className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                      ) : (
                        <Mic className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                      )}
                    </button>
                  )}
                </>
              )}

              {hud.flyMode && (
                <span className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                  <Feather className="h-2.5 w-2.5" />
                  <span>{t.flyOn}</span>
                </span>
              )}
              {hud.noclip && (
                <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[9px] font-bold text-fuchsia-300">
                  {t.noclipOn}
                </span>
              )}
              {hud.controllerConnected && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenController)}
                  title={hud.controllerName || t.controllerBtn}
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-bold transition-colors ${
                    hud.controllerEnabled
                      ? 'border-blue-400/50 bg-blue-600/25 text-blue-200 hover:bg-blue-600/35'
                      : 'border-white/15 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Gamepad2 className="h-2.5 w-2.5 text-blue-300" />
                  {!isCompactMobile && (
                    <span className="max-w-[7rem] truncate">
                      {hud.controllerName || t.controllerConnectedShort}
                    </span>
                  )}
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hud.controllerEnabled ? 'bg-emerald-400' : 'bg-zinc-500'
                    }`}
                  />
                </button>
              )}
              {showAdminControls && onToggleOmniTool && (
                <button
                  type="button"
                  onClick={blurAfter(onToggleOmniTool)}
                  title="Owner Omni-Tool (T)"
                  className={`inline-flex items-center gap-1 rounded border font-bold transition-colors ${
                    isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  } ${
                    hud.omniToolActive
                      ? 'border-amber-300 bg-amber-400 text-zinc-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                      : 'border-amber-400/45 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                  }`}
                >
                  <Wand2 className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                  <span>{isCompactMobile ? 'Omni' : 'Omni-Tool (T)'}</span>
                </button>
              )}
              {showAdminControls && (
                <button
                  type="button"
                  onClick={blurAfter(() => {
                    setAnnounceToolOpen((prev) => {
                      const next = !prev;
                      if (next && typeof document !== 'undefined' && document.pointerLockElement) {
                        document.exitPointerLock?.();
                      }
                      return next;
                    });
                  })}
                  title={t.announceToolTitle}
                  className={`inline-flex items-center gap-1 rounded border font-bold transition-colors ${
                    isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  } ${
                    announceToolOpen
                      ? 'border-amber-300 bg-amber-400 text-zinc-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                      : 'border-amber-400/45 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                  }`}
                >
                  <Megaphone className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                  <span>{isCompactMobile ? 'Announce' : t.announceToolBtn}</span>
                </button>
              )}
              {versionMeta.allowBossEvents && hud.bossMode && onOpenBossDesk && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenBossDesk)}
                  title={t.bossModalTitle}
                  className={`inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-400 font-black text-zinc-950 shadow-[0_0_12px_rgba(251,191,36,0.55)] transition-colors hover:bg-amber-300 ${
                    isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  <Crown className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                  <span>{t.bossBtn}</span>
                </button>
              )}
              {hud.activeNeighborBuff && (
                <div
                  title={
                    isRtl
                      ? hud.activeNeighborBuff.itemNameAr
                      : hud.activeNeighborBuff.itemNameEn
                  }
                  className={`inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-950/90 font-bold text-emerald-200 font-mono-tabular ${
                    isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  <Zap className={isCompactMobile ? 'h-2.5 w-2.5 text-amber-300' : 'h-3 w-3 text-amber-300'} />
                  <span>
                    {hud.activeNeighborBuff.buffKind === 'speed'
                      ? t.buffSpeedShort
                      : hud.activeNeighborBuff.buffKind === 'patience'
                        ? t.buffPatienceShort
                        : t.buffPayoutShort}
                  </span>
                  <span className="text-amber-300">
                    {Math.max(1, Math.ceil(hud.activeNeighborBuff.timeLeft))}s
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Daily Mission Tracker (v2.0+) */}
          {versionMeta.allowDailyChallenges && (
          <>
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto border shadow-lg transition-colors ${
              dm.completed
                ? 'border-emerald-400/50 bg-emerald-950/92'
                : 'border-sky-400/35 bg-zinc-950/92'
            } ${
              isCompactMobile
                ? missionCollapsed
                  ? 'w-auto rounded-md px-1.5 py-0.5'
                  : 'w-44 rounded-lg px-2 py-1'
                : missionCollapsed
                  ? 'w-auto rounded-xl px-2.5 py-1.5'
                  : 'w-60 rounded-xl px-2.5 py-1.5'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={blurAfter(() => setMissionCollapsed((prev) => !prev))}
                className="flex items-center gap-1 text-left"
              >
                <Target
                  className={`shrink-0 ${
                    isCompactMobile ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'
                  } ${dm.completed ? 'text-emerald-400' : 'text-sky-400'}`}
                />
                <span
                  className={`font-mono-tabular font-bold uppercase tracking-wider ${
                    dm.completed ? 'text-emerald-300' : 'text-sky-300'
                  } ${isCompactMobile ? 'text-[9px]' : 'text-[10px]'}`}
                >
                  {isCompactMobile ? 'Daily' : t.dailyMissionTitle}
                </span>
                {missionCollapsed && (
                  <span
                    className={`font-mono-tabular text-zinc-300 ${
                      isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                    }`}
                  >
                    {dmProgressText}/{dm.target}
                  </span>
                )}
                {missionCollapsed ? (
                  <ChevronDown className="h-3 w-3 text-zinc-400" />
                ) : (
                  <ChevronUp className="h-3 w-3 text-zinc-400" />
                )}
              </button>

              {!missionCollapsed && (
                <span
                  className={`font-mono-tabular text-[9px] font-bold ${
                    dm.completed ? 'text-emerald-300' : 'text-sky-300'
                  }`}
                >
                  +{formatRiyal(dm.reward, lang, 0)}
                </span>
              )}
            </div>

            {!missionCollapsed && (
              <>
                <div
                  className={`mt-1 font-semibold leading-snug text-white ${
                    isCompactMobile ? 'text-[10px]' : 'text-xs'
                  }`}
                >
                  {dmCopy.title}
                </div>

                <div
                  className={`mt-1 flex items-center justify-between gap-1.5 ${
                    isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                  }`}
                >
                  <span className="font-mono-tabular font-semibold text-zinc-200 truncate">
                    {dmProgressText}/{dm.target} {dmCopy.unit}
                  </span>

                  {dm.completed && (
                    <span className="font-bold text-emerald-400">
                      {t.challengeCompleted} +{formatRiyal(dm.reward, lang, 0)}
                    </span>
                  )}
                </div>

                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dm.completed ? 'bg-emerald-400' : 'bg-sky-400'
                    }`}
                    style={{ width: `${dmPct}%` }}
                  />
                </div>
              </>
            )}
          </div>

          {/* Daily Challenge Board */}
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto border shadow-lg transition-colors ${
              dc.status === 'completed'
                ? 'border-emerald-400/50 bg-emerald-950/92'
                : dc.status === 'failed'
                  ? 'border-rose-500/40 bg-zinc-950/92'
                  : 'border-amber-400/35 bg-zinc-950/92'
            } ${
              isCompactMobile
                ? challengeCollapsed
                  ? 'w-auto rounded-md px-1.5 py-0.5'
                  : 'w-44 rounded-lg px-2 py-1'
                : challengeCollapsed
                  ? 'w-auto rounded-xl px-2.5 py-1.5'
                  : 'w-60 rounded-xl px-2.5 py-1.5'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={blurAfter(() => setChallengeCollapsed((prev) => !prev))}
                className="flex items-center gap-1 text-left"
              >
                <Trophy
                  className={`shrink-0 ${
                    isCompactMobile ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'
                  } ${
                    dc.status === 'completed'
                      ? 'text-emerald-400'
                      : dc.status === 'failed'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                  }`}
                />
                <span
                  className={`font-mono-tabular font-bold uppercase tracking-wider text-amber-300 ${
                    isCompactMobile ? 'text-[9px]' : 'text-[10px]'
                  }`}
                >
                  {isCompactMobile ? 'Quest' : t.dailyChallengeTitle}
                </span>
                {!isCompactMobile && dc.completedCount > 0 && (
                  <span className="rounded bg-emerald-500/20 px-1 py-0.5 font-mono-tabular text-[9px] font-semibold text-emerald-300">
                    {dc.completedCount} {t.challengeDoneCount}
                  </span>
                )}
                {challengeCollapsed && (
                  <span
                    className={`font-mono-tabular text-zinc-300 ${
                      isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                    }`}
                  >
                    {dc.progress}/{dc.target}
                  </span>
                )}
                {challengeCollapsed ? (
                  <ChevronDown className="h-3 w-3 text-zinc-400" />
                ) : (
                  <ChevronUp className="h-3 w-3 text-zinc-400" />
                )}
              </button>

              {!challengeCollapsed && (
                <div className="flex items-center gap-1">
                  <span className="rounded bg-amber-500/15 px-1 py-0.5 font-mono-tabular text-[9px] font-bold text-amber-300">
                    +{formatRiyal(dc.reward, lang, 0)}
                  </span>
                  {dc.status !== 'active' && (
                    <button
                      type="button"
                      onClick={blurAfter(onRollDailyChallenge)}
                      title={dc.status === 'completed' ? t.nextChallenge : t.newChallenge}
                      className="inline-flex items-center gap-1 rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      <span>{dc.status === 'completed' ? t.nextChallenge : t.newChallenge}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {!challengeCollapsed && (
              <>
                <div
                  className={`mt-1 font-semibold leading-snug text-white ${
                    isCompactMobile ? 'text-[10px]' : 'text-xs'
                  }`}
                >
                  {dcCopy.title}
                </div>

                <div
                  className={`mt-1 flex items-center justify-between gap-1.5 ${
                    isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                  }`}
                >
                  <span className="font-mono-tabular font-semibold text-zinc-200 truncate">
                    {dc.progress}/{dc.target} {dcCopy.unit}
                  </span>

                  {dc.status === 'completed' ? (
                    <span className="font-bold text-emerald-400">
                      {t.challengeCompleted} +{formatRiyal(dc.reward, lang, 0)}
                    </span>
                  ) : dc.status === 'failed' ? (
                    <span className="font-bold text-rose-400">{t.challengeFailed}</span>
                  ) : dc.timeLeft !== null ? (
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono-tabular font-semibold ${
                        hud.tutorialMode
                          ? 'text-zinc-400'
                          : dcUrgent
                            ? 'text-rose-400'
                            : 'text-amber-300'
                      }`}
                    >
                      <Clock className="h-2.5 w-2.5" />
                      <span>{dcTimeFormatted}</span>
                    </span>
                  ) : null}
                </div>

                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dc.status === 'completed'
                        ? 'bg-emerald-400'
                        : dc.status === 'failed'
                          ? 'bg-rose-500'
                          : 'bg-amber-400'
                    }`}
                    style={{ width: `${dcPct}%` }}
                  />
                </div>

                {hud.tutorialMode && dc.timeLeft !== null && dc.status === 'active' && (
                  <div className="mt-1 text-[9px] text-zinc-400">{t.challengePausedTut}</div>
                )}
              </>
            )}
          </div>
          </>
          )}

          {/* Party Chat Panel */}
          {party.connected && chatOpen && (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="pointer-events-auto w-64 sm:w-72 rounded-xl border border-sky-400/35 bg-zinc-950/94 p-2.5 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
                  <span>
                    {party.isPrivateParty ? `${t.partyTag} ${party.roomCode}` : t.modePublic}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={blurAfter(() => setChatOpen(false))}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1 text-[11px]">
                {party.chat.length === 0 ? (
                  <div className="text-zinc-500 py-2 text-center">...</div>
                ) : (
                  party.chat.slice(-20).map((m) => (
                    <div
                      key={m.id}
                      className={m.system ? 'text-amber-300/90 italic' : 'text-zinc-200'}
                    >
                      {!m.system && (
                        <span className="inline-flex items-center gap-1 font-bold text-sky-300 mr-1">
                          <span>{m.senderName}</span>
                          {isOwnerUsername(m.senderName) && (
                            <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1 py-0 text-[9px] font-extrabold text-amber-300">
                              <Crown className="h-2 w-2 text-amber-300" />
                              <span>{t.ownerBadge}</span>
                            </span>
                          )}
                          <span>:</span>
                        </span>
                      )}
                      <span className="break-words">{m.text}</span>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (hud.mutedByAdmin) return;
                  const txt = chatText.trim();
                  if (!txt) return;
                  if (showAdminControls && /^\/events?\b/i.test(txt)) {
                    setChatText('');
                    void onRunEventCommand?.(txt).then((res) => {
                      if (res?.message) {
                        setChatCmdFeedback({ ok: res.ok, text: res.message });
                      }
                    });
                    return;
                  }
                  setChatCmdFeedback(null);
                  onSendChat(txt);
                  setChatText('');
                }}
                className="mt-2 flex items-center gap-1.5"
              >
                <input
                  type="text"
                  maxLength={180}
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  disabled={hud.mutedByAdmin}
                  placeholder={hud.mutedByAdmin ? t.mutedHint : t.chatPlaceholder}
                  className="flex-1 rounded-md border border-white/12 bg-zinc-900 px-2 py-1 text-[11px] text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={hud.mutedByAdmin}
                  className="inline-flex items-center gap-1 rounded-md bg-sky-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-500 disabled:opacity-45"
                >
                  <Send className="h-3 w-3" />
                </button>
              </form>
              {showAdminControls && (
                <div className="mt-1.5 space-y-1">
                  <div className="font-mono-tabular text-[9px] text-amber-300/85">
                    Owner Cmd: /event &lt;name&gt; [my|all]
                  </div>
                  {chatCmdFeedback && (
                    <div
                      className={`rounded border px-1.5 py-1 text-[10px] leading-snug ${
                        chatCmdFeedback.ok
                          ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                          : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
                      }`}
                    >
                      {chatCmdFeedback.text}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Party Voice Chat Panel */}
          {party.connected && voicePanelOpen && (
            <PartyVoicePanel
              party={party}
              voice={voice}
              lang={lang}
              onJoinVoice={onJoinVoice}
              onLeaveVoice={onLeaveVoice}
              onToggleMute={onToggleVoiceMute}
              onToggleDeafen={onToggleVoiceDeafen}
              onSetPushToTalk={onSetVoicePushToTalk}
              onSetPttActive={onSetVoicePttActive}
              onSelectDevice={onSelectVoiceDevice}
              onTogglePeerMute={onToggleVoicePeerMute}
              onSetPeerVolume={onSetVoicePeerVolume}
              onClose={() => setVoicePanelOpen(false)}
            />
          )}

          {/* Live AI Coach Panel */}
          {aiCoachOpen && (
            <AiCoachPanel
              hud={hud}
              lang={lang}
              playerRole={activeRoleId}
              onJumpStation={onJumpStation}
              onOrderSupplyClick={onOrderSupplyClick}
              onBoardBlueCar={onBoardBlueCar}
              onClose={() => setAiCoachOpen(false)}
            />
          )}

          {/* Customer Ratings & Reviews Panel */}
          {reviewsOpen && (
            <CustomerReviewsPanel
              reviews={hud.reviews ?? []}
              rating={hud.rating}
              totalReviewsCount={hud.totalReviewsCount ?? hud.reviews?.length ?? 0}
              lang={lang}
              onClose={() => setReviewsOpen(false)}
            />
          )}

          {/* Frozen Notice */}
          {hud.frozenByAdmin && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-sky-400/60 bg-sky-950/92 px-3 py-1.5 text-xs font-bold text-sky-200 shadow-lg">
              <Snowflake className="h-4 w-4 text-sky-300 shrink-0" />
              <span>{t.frozenNotice}</span>
            </div>
          )}
        </div>

        {/* Top-Center Commute & Shift Departure Navigation Banner */}
        {(hud.driveHomePhase === 'drive-to-home' ||
          hud.driveHomePhase === 'at-home-outside' ||
          hud.driveHomePhase === 'drive-to-work') &&
          !hud.tutorialMode && (() => {
            const nextNum = hud.pendingNextShiftNumber ?? hud.shiftNumber + 1;
            const isToWork = hud.driveHomePhase === 'drive-to-work';
            const isAtHome = hud.driveHomePhase === 'at-home-outside';
            let navTitle: string = t.driveHomeToCarTitle;
            let navDesc: string = t.driveHomeToCarDesc;
            if (isToWork) {
              if (hud.nearWorkArrival) {
                navTitle = t.driveWorkArrivedTitle;
                navDesc = t.driveWorkArrivedDesc;
              } else if (!hud.drivingCar) {
                navTitle = t.driveWorkWalkCarTitle;
                navDesc = t.driveWorkWalkCarDesc;
              } else {
                navTitle = t.driveWorkHighwayTitle;
                navDesc = t.driveWorkHighwayDesc;
              }
            } else if (isAtHome) {
              if (hud.nearHomeBed) {
                navTitle = t.driveHomeBedroomTitle;
                navDesc = t.driveHomeBedroomDesc;
              } else {
                navTitle = t.driveHomeEnterDoorTitle;
                navDesc = t.driveHomeEnterDoorDesc;
              }
            } else if (hud.drivingCar) {
              navTitle = t.driveHomeHighwayTitle;
              navDesc = t.driveHomeHighwayDesc;
            }

            const showEnterCarBtn =
              !hud.drivingCar &&
              !isAtHome &&
              !hud.nearWorkArrival &&
              hud.blueCarDistance !== null &&
              hud.blueCarDistance <= 4.6 &&
              Boolean(onEnterDrivingCar);

            return (
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`pointer-events-auto border bg-slate-950/95 shadow-[0_14px_36px_rgba(0,0,0,0.55)] ${
                  isAtHome
                    ? 'border-amber-400/70'
                    : isToWork && hud.nearWorkArrival
                      ? 'border-emerald-400/75'
                      : 'border-sky-400/70'
                } ${
                  isCompactMobile
                    ? 'max-w-[46vw] rounded-lg px-2 py-1.5'
                    : 'max-w-md rounded-xl px-3.5 py-2.5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isAtHome ? (
                      <Home className="h-4 w-4 text-amber-300 shrink-0" />
                    ) : (
                      <Car className="h-4 w-4 text-sky-400 shrink-0" />
                    )}
                    <span className="font-display text-xs font-bold text-white truncate">
                      {navTitle}
                    </span>
                  </div>
                  {hud.driveHomeDistance !== null && (
                    <span className="rounded border border-sky-400/40 bg-sky-500/20 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-sky-300 shrink-0">
                      {hud.driveHomeDistance}m
                    </span>
                  )}
                </div>
                {!isCompactMobile && (
                  <div className="mt-1 text-[11px] leading-snug text-zinc-300">{navDesc}</div>
                )}
                {showEnterCarBtn && onEnterDrivingCar && (
                  <button
                    type="button"
                    onClick={blurAfter(onEnterDrivingCar)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors shadow"
                  >
                    <Car className="h-3.5 w-3.5" />
                    <span>{t.driveCarBtn} (E)</span>
                  </button>
                )}
                {isAtHome && hud.nearHomeBed && onSleepInBed && (
                  <button
                    type="button"
                    onClick={blurAfter(onSleepInBed)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow"
                  >
                    <BedDouble className="h-3.5 w-3.5" />
                    <span>{t.sleepInBedBtn} (E)</span>
                  </button>
                )}
                {isToWork && hud.nearWorkArrival && onArriveStartShift && (
                  <button
                    type="button"
                    onClick={blurAfter(onArriveStartShift)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition-colors shadow"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.driveWorkStartShiftBtn(nextNum)} (E)</span>
                  </button>
                )}
              </div>
            );
          })()}

        {hud.shiftDepartureReady && hud.driveHomePhase === 'none' && !hud.tutorialMode && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto border border-sky-400/70 bg-slate-950/95 shadow-[0_14px_36px_rgba(37,99,235,0.4)] ${
              isCompactMobile
                ? 'max-w-[44vw] rounded-lg px-2 py-1.5'
                : 'max-w-md rounded-xl px-3.5 py-2.5'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Car className="h-4 w-4 text-sky-400 shrink-0" />
                <span className="font-display text-xs font-bold text-white truncate">
                  {hud.boardingBlueCar ? t.boardingBlueCarTitle : t.shiftDepartureTitle}
                </span>
              </div>
              {hud.blueCarDistance !== null && !hud.boardingBlueCar && (
                <span className="rounded bg-sky-500/20 border border-sky-400/40 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-sky-300 shrink-0">
                  {hud.blueCarDistance}m
                </span>
              )}
            </div>
            {!isCompactMobile && !hud.boardingBlueCar && (
              <div className="mt-1 text-[11px] leading-snug text-zinc-300">
                {t.shiftDepartureDesc}
              </div>
            )}
            {!hud.boardingBlueCar && hud.blueCarDistance !== null && hud.blueCarDistance <= 4.6 && (
              <button
                type="button"
                onClick={blurAfter(onBoardBlueCar)}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors shadow"
              >
                <Car className="h-3.5 w-3.5" />
                <span>{t.shiftDepartureBoardBtn} (E)</span>
              </button>
            )}
          </div>
        )}

        {/* Top-Center 1-Minute Overtime Alert Banner */}
        {isOvertime && !hud.shiftDepartureReady && hud.driveHomePhase === 'none' && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto border border-rose-500/80 bg-zinc-950/95 shadow-[0_14px_36px_rgba(225,29,72,0.45)] ${
              isCompactMobile
                ? 'max-w-[46vw] rounded-lg px-2 py-1.5'
                : 'max-w-md rounded-xl px-3.5 py-2.5'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Clock className="h-4 w-4 text-rose-400 shrink-0" />
                <span className="font-display text-xs font-bold text-rose-200 truncate">
                  {t.overtimeTitle}
                </span>
              </div>
              <span className="rounded border border-rose-400/55 bg-rose-500/25 px-1.5 py-0.5 font-mono-tabular text-[11px] font-extrabold text-rose-200 shrink-0">
                {overtimeTimerText}
              </span>
            </div>
            {!isCompactMobile && (
              <div className="mt-1 text-[11px] leading-snug text-zinc-200">
                {t.overtimeDesc(hud.shiftOrdersServed, hud.shiftOrderTarget)}
              </div>
            )}
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, (overtimeSecTotal / 60) * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Top-Center Live Random Event Banner (Every 10th Rush Shift) */}
        {hud.activeRandomEvent && !hud.tutorialMode && (() => {
          const ev = hud.activeRandomEvent;
          const evCopy = RANDOM_EVENT_COPY[lang][ev.id];
          const evPct = Math.max(0, Math.min(100, (ev.timeLeft / Math.max(1, ev.duration)) * 100));
          return (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className={`pointer-events-auto border border-amber-400/55 bg-zinc-950/94 shadow-[0_12px_32px_rgba(0,0,0,0.55)] ${
                isCompactMobile
                  ? 'max-w-[42vw] rounded-lg px-2 py-1'
                  : 'max-w-sm rounded-xl px-3.5 py-2'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-wider text-amber-300 truncate">
                    {t.randomEventLabel} · {evCopy.tag}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] font-bold text-white shrink-0">
                  {ev.timeLeft}s
                </span>
              </div>
              <div
                className={`mt-0.5 font-display font-bold text-white leading-tight ${
                  isCompactMobile ? 'text-[10px]' : 'text-xs'
                }`}
              >
                {evCopy.title}
              </div>
              {!isCompactMobile && (
                <div className="mt-0.5 text-[11px] leading-snug text-zinc-300">{evCopy.desc}</div>
              )}
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${evPct}%` }}
                />
              </div>
            </div>
          );
        })()}

        {/* Top-Center Owner Anas Azad Every-20-Shifts Inspection & Back-Exit Rating */}
        {hud.anasInspection && !hud.tutorialMode && (() => {
          const insp = hud.anasInspection;
          const isVerdict = insp.phase === 'verdict';
          const pct = Math.max(0, Math.min(100, Math.round(insp.progress * 100)));
          const gradeColor =
            insp.grade === 'S'
              ? 'text-amber-300 border-amber-400/60 bg-amber-500/20'
              : insp.grade === 'A'
                ? 'text-emerald-300 border-emerald-400/60 bg-emerald-500/20'
                : insp.grade === 'B'
                  ? 'text-sky-300 border-sky-400/60 bg-sky-500/20'
                  : insp.grade === 'C'
                    ? 'text-orange-300 border-orange-400/60 bg-orange-500/20'
                    : 'text-rose-300 border-rose-400/60 bg-rose-500/20';
          return (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className={`pointer-events-auto border border-sky-400/65 bg-slate-950/95 shadow-[0_14px_38px_rgba(14,116,144,0.45)] ${
                isCompactMobile
                  ? 'max-w-[52vw] rounded-lg px-2.5 py-1.5'
                  : 'max-w-md rounded-xl px-4 py-3'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Crown className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                  <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-wider text-sky-300 truncate">
                    {t.anasInspectionBadge(insp.shiftMilestone)}
                  </span>
                </div>
                {isVerdict ? (
                  <span className={`rounded border px-1.5 py-0.5 font-mono-tabular text-[11px] font-black shrink-0 ${gradeColor}`}>
                    {insp.ownerRating.toFixed(1)}★ · {insp.grade}
                  </span>
                ) : (
                  <span className="font-mono-tabular text-[10px] font-bold text-sky-200 shrink-0">
                    {pct}%
                  </span>
                )}
              </div>

              {!isVerdict ? (
                <>
                  <div className="mt-1 font-display text-xs font-bold text-white leading-tight">
                    {t.anasInspectionTitle}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-300">
                    {t.anasInspectionCheckpoints[insp.checkpointId]}
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-end gap-1.5">
                    {onAnasInspectionFastForward && (
                      <button
                        type="button"
                        onClick={blurAfter(onAnasInspectionFastForward)}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                          insp.fastForward
                            ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                            : 'border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {insp.fastForward ? t.anasNormalSpeed : t.anasFastForward}
                      </button>
                    )}
                    {onAnasInspectionDismiss && (
                      <button
                        type="button"
                        onClick={blurAfter(onAnasInspectionDismiss)}
                        className="rounded border border-sky-400/50 bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-sky-500/35"
                      >
                        {t.anasSkipToRating}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-1 font-display text-xs font-bold text-white leading-tight">
                    {t.anasVerdictTitle}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300 leading-snug">
                    {t.anasGradeMessages[insp.grade]}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
                    <div className="rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1">
                      <div className="text-slate-400">{t.anasBehaviorLabel}</div>
                      <div className="font-mono-tabular font-bold text-emerald-300">
                        {insp.behaviorScore}%
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-slate-900/90 px-2 py-1">
                      <div className="text-slate-400">{t.anasStreakLabel}</div>
                      <div className="font-mono-tabular font-bold text-amber-300">
                        {insp.streakScore}% ({insp.bestStreak})
                      </div>
                    </div>
                  </div>
                  {(insp.rewardSar > 0 || insp.rewardCredits > 0) && (
                    <div className="mt-1.5 text-[10px] font-bold text-emerald-300">
                      +{formatRiyal(insp.rewardSar, lang, 0)} · +{insp.rewardCredits} Credits
                    </div>
                  )}
                  {onAnasInspectionDismiss && (
                    <button
                      type="button"
                      onClick={blurAfter(onAnasInspectionDismiss)}
                      className="mt-2 w-full rounded-lg bg-sky-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400 transition-colors"
                    >
                      {t.anasContinueBtn}
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })()}

        {/* Top-Center Shift 5 Businessman 10 Kids Meal Deal Banner */}
        {hud.businessmanDeal && !hud.tutorialMode && (() => {
          const deal = hud.businessmanDeal;
          const pct = Math.max(0, Math.min(100, (deal.servedCount / Math.max(1, deal.totalRequired)) * 100));
          const isDone = deal.phase === 'completed';
          return (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className={`pointer-events-auto border bg-zinc-950/94 shadow-[0_12px_32px_rgba(0,0,0,0.58)] ${
                isDone ? 'border-emerald-400/65' : 'border-amber-400/60'
              } ${
                isCompactMobile
                  ? 'max-w-[46vw] rounded-lg px-2 py-1'
                  : 'max-w-sm rounded-xl px-3.5 py-2'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <KidsMealCardBadge size={isCompactMobile ? 18 : 22} locked={!isDone && (hud.careerStats?.kidsMealCards?.length ?? 0) === 0} />
                  <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-wider text-amber-300 truncate">
                    {t.businessmanDealTitle}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] font-bold text-emerald-300 shrink-0">
                  {deal.servedCount}/{deal.totalRequired}
                </span>
              </div>
              <div
                className={`mt-0.5 font-display font-bold text-white leading-tight ${
                  isCompactMobile ? 'text-[10px]' : 'text-xs'
                }`}
              >
                {isDone ? t.businessmanDealDone : t.businessmanDealOffer}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      isDone ? 'bg-emerald-400' : 'bg-gradient-to-r from-amber-400 to-emerald-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {!deal.taken && deal.phase === 'queuing' && (
                  <button
                    type="button"
                    onClick={blurAfter(() => onAcceptCustomer(deal.ticketId))}
                    className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-500 transition-colors shrink-0"
                  >
                    {t.accept}
                  </button>
                )}
                {isDone && onOpenKidsMealCard && (
                  <button
                    type="button"
                    onClick={blurAfter(() => onOpenKidsMealCard())}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-500 transition-colors shrink-0"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{t.businessmanDealTapOpen}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Top-Center Tutorial Coach Banner */}
        {hud.tutorialMode && tutStepData && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto border border-amber-400/40 bg-zinc-950/92 shadow-xl ${
              isCompactMobile
                ? 'max-w-[40vw] rounded-lg px-2 py-1'
                : 'max-w-md rounded-xl px-3.5 py-2'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <GraduationCap
                  className={
                    isCompactMobile
                      ? 'h-3 w-3 text-amber-400 shrink-0'
                      : 'h-4 w-4 text-amber-400 shrink-0'
                  }
                />
                <span
                  className={`font-mono-tabular font-bold uppercase tracking-wider text-amber-400 ${
                    isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                  }`}
                >
                  {hud.tutorialStep + 1}/{TUTORIAL_STEPS_I18N[lang].length}
                </span>
              </div>
              <button
                type="button"
                onClick={blurAfter(onSkipTutorial)}
                className={`rounded bg-zinc-800 font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors ${
                  isCompactMobile ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                }`}
              >
                {t.skipTutorial}
              </button>
            </div>
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{
                  width: `${((hud.tutorialStep + 1) / TUTORIAL_STEPS_I18N[lang].length) * 100}%`,
                }}
              />
            </div>
            <div
              className={`mt-1 font-display font-bold text-white leading-tight ${
                isCompactMobile ? 'text-[10px]' : 'text-sm'
              }`}
            >
              {tutStepData.title}
            </div>
            {!isCompactMobile && (
              <div className="mt-0.5 text-xs leading-snug text-zinc-300">{tutStepData.hint}</div>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5">
              {!isCompactMobile && (
                <span className="text-[10px] text-amber-300/80">{t.tutorialChecklistHint}</span>
              )}
              <div className="flex items-center gap-1">
                {tutStepData.station && (
                  <button
                    type="button"
                    onClick={blurAfter(() => onJumpStation(tutStepData.station!))}
                    className={`rounded border border-amber-400/35 bg-amber-500/15 font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors ${
                      isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    {t.tutorialGoTo} {stationCopy[tutStepData.station]}
                  </button>
                )}
                {hud.tutorialStep === TUTORIAL_STEPS_I18N[lang].length - 1 && (
                  <button
                    type="button"
                    onClick={blurAfter(onFinishTutorial)}
                    className={`rounded bg-emerald-600 font-bold text-white hover:bg-emerald-500 transition-colors ${
                      isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    {t.tutorialFinish}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Top-Right Compact Online Delivery Controls, Staff Hiring & Order Tickets */}
        <div
          className={`flex flex-col items-end ml-auto ${
            isCompactMobile ? 'gap-1 max-w-[44vw]' : 'gap-1.5 max-w-xs'
          }`}
        >
          {versionMeta.allowOnlineDelivery || versionMeta.allowStaffHire ? (
            <div
              className={`pointer-events-auto flex flex-wrap items-center justify-end border transition-colors ${fest.hudStripClass} ${
                isCompactMobile ? 'gap-1 rounded-lg px-1.5 py-0.5' : 'gap-1.5 rounded-xl px-2.5 py-1.5'
              }`}
            >
              {versionMeta.allowOnlineDelivery && (
                <>
                  {!isCompactMobile && (
                    <>
                      <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-[11px] font-semibold text-zinc-200">
                        {t.online} ({hud.onlineDispatched})
                      </span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={blurAfter(onToggleOnlineOrders)}
                    className={`rounded font-medium transition-colors ${
                      isCompactMobile ? 'px-1 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                    } ${
                      hud.onlineOrdersEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                    }`}
                  >
                    {hud.onlineOrdersEnabled ? (isCompactMobile ? 'Auto' : t.autoOn) : t.paused}
                  </button>
                  <button
                    type="button"
                    onClick={blurAfter(onTriggerOnlineOrder)}
                    title="Receive an Online Order right now"
                    className={`inline-flex items-center gap-0.5 rounded bg-emerald-600 font-semibold text-white hover:bg-emerald-500 transition-colors ${
                      isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    <Plus className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                    <span>{t.orderBtn}</span>
                  </button>
                </>
              )}
              {versionMeta.allowStaffHire && (
                <button
                  type="button"
                  onClick={blurAfter(() => setStaffOpen((prev) => !prev))}
                  className={`inline-flex items-center gap-0.5 rounded font-semibold transition-colors ${
                    isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[11px]'
                  } ${
                    staffOpen
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-zinc-800 text-amber-300 hover:bg-zinc-700'
                  }`}
                >
                  <Users className={isCompactMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
                  <span>
                    {isCompactMobile
                      ? `${hud.workers.length}/${WORKER_CATALOG.length}`
                      : `${t.workersBtn} (${hud.workers.length}/${WORKER_CATALOG.length})`}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-zinc-950/92 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200">
              <span>
                {isPreAlpha
                  ? isRtl
                    ? `نموذج ${versionMeta.label} · كاونتر فقط`
                    : `${versionMeta.label} PROTOTYPE · WALK-IN`
                  : isRtl
                    ? `ألفا ${versionMeta.label} · طلبات مباشرة فقط`
                    : `ALPHA ${versionMeta.label} · WALK-IN ONLY`}
              </span>
            </div>
          )}

          {versionMeta.allowStaffHire && staffOpen && (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="pointer-events-auto w-64 sm:w-72 rounded-xl border border-amber-400/35 bg-zinc-950/96 p-2.5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  <span>{t.hireWorkersTitle}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={blurAfter(() => {
                      setStaffOpen(false);
                      onOpenUpgrades();
                    })}
                    className="inline-flex items-center gap-1 rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25 transition-colors"
                  >
                    <Zap className="h-3 w-3 text-amber-300" />
                    <span>{t.upgradesBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={blurAfter(() => setStaffOpen(false))}
                    aria-label={t.close}
                    className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 max-h-[52vh] overflow-y-auto pr-0.5">
                {hud.sheruOwned && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-yellow-400/60 bg-gradient-to-r from-amber-500/20 via-yellow-500/12 to-zinc-900 px-2.5 py-2 shadow">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-yellow-300">
                        <Crown className="h-3.5 w-3.5 shrink-0 text-yellow-300" />
                        <span className="truncate">{t.sheruCoBossTitle}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] leading-snug text-zinc-300">
                        {t.sheruCoBossPerk}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="rounded bg-yellow-400/20 px-2 py-1 text-[10px] font-bold text-yellow-200 whitespace-nowrap">
                        {t.sheruWorkingBadge}
                      </span>
                      {onTriggerSheruFarewell && (
                        <button
                          type="button"
                          onClick={blurAfter(() => {
                            setStaffOpen(false);
                            onTriggerSheruFarewell();
                          })}
                          className="rounded border border-red-400/50 bg-red-500/20 px-2 py-1 text-[10px] font-bold text-red-200 hover:bg-red-500/35 whitespace-nowrap shrink-0"
                        >
                          {t.sheruFarewellBtn}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {WORKER_CATALOG.map((w) => {
                  const hired = hud.workers.includes(w.role);
                  const info = workerCopy[w.role];
                  const canAfford = hud.money >= w.cost;
                  const isVip = w.role === 'vip-saud';
                  const wp = hud.workerProgress?.[w.role];
                  const level = wp?.level ?? 1;
                  const energy = Math.round(wp?.energy ?? 100);
                  const schedule = wp?.schedule ?? 'all';
                  const resting = Boolean(wp?.resting);
                  const upgradeCost = 45 * level;
                  const canPromote = level < 5 && hud.money >= upgradeCost;
                  const coffeeCost = energy <= 15 ? 0 : 10;
                  const canCoffee = energy < 99 && hud.money >= coffeeCost;
                  const scheduleLabel =
                    schedule === 'day'
                      ? isRtl
                        ? 'نهاري'
                        : 'Day'
                      : schedule === 'night'
                        ? isRtl
                          ? 'ليلي'
                          : 'Night'
                        : isRtl
                          ? 'الكل'
                          : 'All';
                  const energyColor =
                    energy >= 60
                      ? 'bg-emerald-400'
                      : energy >= 25
                        ? 'bg-amber-400'
                        : 'bg-rose-400';
                  return (
                    <div
                      key={w.role}
                      className={`rounded-lg border px-2.5 py-2 ${
                        hired
                          ? 'border-emerald-500/40 bg-emerald-950/25'
                          : isVip
                            ? 'border-amber-400/60 bg-amber-500/15'
                            : 'border-white/10 bg-zinc-900/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                            {isVip && <Crown className="h-3 w-3 shrink-0 text-amber-300" />}
                            <span
                              className={`truncate ${isVip ? 'text-amber-200 font-extrabold' : ''}`}
                            >
                              {info.name}
                            </span>
                            {hired && (
                              <span className="shrink-0 rounded bg-amber-400/20 px-1 py-0.5 text-[9px] font-bold text-amber-200">
                                Lv.{level}
                              </span>
                            )}
                            <span className="text-[10px] font-medium text-amber-300 truncate">
                              · {info.title}
                            </span>
                            {(w.role === 'cashier' || w.role === 'fry-cook') && (
                              <span className="rounded bg-sky-500/20 border border-sky-400/40 px-1.5 py-0.5 text-[9px] font-bold text-sky-200 shrink-0">
                                {t.cleanerBadge}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] leading-snug text-zinc-400">
                            {info.perk}
                          </div>
                        </div>
                        {hired ? (
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                              resting
                                ? 'bg-amber-500/20 text-amber-200'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {resting ? (isRtl ? 'استراحة' : 'Break') : t.hiredBadge}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={blurAfter(() => onHireWorker(w.role))}
                            disabled={!canAfford}
                            className={`shrink-0 rounded px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
                              canAfford
                                ? isVip
                                  ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                                  : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                            }`}
                          >
                            {t.hireBtn} · {formatRiyal(w.cost, lang, 0)}
                          </button>
                        )}
                      </div>

                      {hired && (
                        <div className="mt-1.5 flex flex-col gap-1.5 border-t border-white/10 pt-1.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                              <div
                                className={`h-full rounded-full transition-all ${energyColor}`}
                                style={{ width: `${Math.max(4, Math.min(100, energy))}%` }}
                              />
                            </div>
                            <span className="font-mono-tabular text-[9px] font-bold text-zinc-300 shrink-0">
                              {energy}%
                            </span>
                            {wp && level < 5 && (
                              <span className="font-mono-tabular text-[9px] text-zinc-400 shrink-0">
                                {wp.xp} XP
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {onCycleWorkerSchedule && (
                              <button
                                type="button"
                                onClick={blurAfter(() => onCycleWorkerSchedule(w.role))}
                                className="inline-flex items-center gap-0.5 rounded border border-white/15 bg-zinc-800/90 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-200 hover:bg-zinc-700"
                              >
                                <Clock className="h-2.5 w-2.5 text-sky-300" />
                                <span>{scheduleLabel}</span>
                              </button>
                            )}
                            {onBoostWorkerEnergy && (
                              <button
                                type="button"
                                disabled={!canCoffee}
                                onClick={blurAfter(() => onBoostWorkerEnergy(w.role))}
                                className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[9px] font-semibold ${
                                  canCoffee
                                    ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                    : 'border-white/10 bg-zinc-900 text-zinc-500 cursor-not-allowed'
                                }`}
                              >
                                <Coffee className="h-2.5 w-2.5" />
                                <span>
                                  {coffeeCost === 0
                                    ? isRtl
                                      ? 'مجاني'
                                      : 'Free'
                                    : `${coffeeCost} SAR`}
                                </span>
                              </button>
                            )}
                            {onUpgradeWorker && (
                              <button
                                type="button"
                                disabled={!canPromote}
                                onClick={blurAfter(() => onUpgradeWorker(w.role))}
                                className={`ml-auto inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                                  level >= 5
                                    ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300 cursor-default'
                                    : canPromote
                                      ? 'border-sky-400/50 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                                      : 'border-white/10 bg-zinc-900 text-zinc-500 cursor-not-allowed'
                                }`}
                              >
                                <ArrowUp className="h-2.5 w-2.5" />
                                <span>
                                  {level >= 5 ? 'MAX' : `Lv+ ${upgradeCost}`}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hud.tickets.length === 0 ? (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className={`rounded-lg border border-white/10 bg-zinc-950/88 text-zinc-400 ${
                isCompactMobile ? 'px-2 py-0.5 text-[9px]' : 'px-3 py-1.5 text-xs'
              }`}
            >
              {t.waitingOrders}
            </div>
          ) : (
            <>
              {visibleTickets.map((ticket) => {
                const menu = ARBISH_MENU[ticket.itemId];
                const localMenu = menuCopy[ticket.itemId];
                const pct = Math.max(0, Math.min(100, (ticket.patience / ticket.maxPatience) * 100));
                const urgent = pct < 30;
                const isOnline = ticket.source === 'online';
                const canDispatch = isOnline && ticket.taken && heldMenuId === ticket.itemId;
                const ticketItems =
                  ticket.items && ticket.items.length > 0 ? ticket.items : [ticket.itemId];
                const isMultiItem = ticketItems.length > 1;
                const servedCounts: Partial<Record<MenuItemId, number>> = {};
                (ticket.servedItems ?? []).forEach((s) => {
                  servedCounts[s] = (servedCounts[s] ?? 0) + 1;
                });
                const totalByItem = new Map<MenuItemId, number>();
                ticketItems.forEach((id) => {
                  totalByItem.set(id, (totalByItem.get(id) ?? 0) + 1);
                });
                const isGroupedRepeat = totalByItem.size === 1 && ticketItems.length >= 4;
                const singleRepeatId = isGroupedRepeat ? ticketItems[0] : null;
                const singleRepeatServed = singleRepeatId ? (servedCounts[singleRepeatId] ?? 0) : 0;
                const totalItemsPrice = ticketItems.reduce(
                  (acc, id) => acc + (ARBISH_MENU[id]?.price ?? 0),
                  0
                );
                return (
                  <div
                    key={ticket.id}
                    dir={isRtl ? 'rtl' : 'ltr'}
                    className={`pointer-events-auto border shadow-[0_10px_24px_rgba(0,0,0,0.42)] transition-colors ${
                      isCompactMobile
                        ? 'w-38 rounded-lg px-2 py-1'
                        : 'w-60 rounded-xl px-3 py-2'
                    } ${
                      ticket.isBusinessman
                        ? 'border-amber-400/75 bg-zinc-950/95 ring-1 ring-amber-400/25'
                        : isOnline
                          ? !ticket.taken
                            ? 'border-amber-400/50 bg-zinc-950/94'
                            : 'border-emerald-500/45 bg-zinc-950/92'
                          : !ticket.taken
                            ? ticket.isFamily
                              ? 'border-sky-300/65 bg-zinc-950/94'
                              : 'border-sky-400/50 bg-zinc-950/92'
                            : urgent
                              ? 'border-rose-500/55 bg-rose-950/90'
                              : ticket.isFamily
                                ? 'border-sky-400/40 bg-zinc-950/94'
                                : 'border-white/15 bg-zinc-950/92'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-1 ${
                        isCompactMobile ? 'text-[9px]' : 'text-xs'
                      }`}
                    >
                      <span className="font-mono-tabular font-bold text-zinc-100 truncate">
                        #{ticket.id} · {ticket.customerName}
                      </span>
                      <span
                        className={`rounded font-semibold shrink-0 ${
                          isCompactMobile ? 'px-1 py-0 text-[8px]' : 'px-1.5 py-0.5 text-[10px]'
                        } ${
                          ticket.isBusinessman
                            ? !ticket.taken
                              ? 'bg-amber-400/20 text-amber-200'
                              : urgent
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-amber-500/20 text-amber-200'
                            : isOnline
                              ? !ticket.taken
                                ? 'bg-amber-500/15 text-amber-300'
                                : urgent
                                  ? 'bg-red-500/20 text-red-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              : !ticket.taken
                                ? 'bg-sky-500/15 text-sky-300'
                                : urgent
                                  ? 'bg-red-500/20 text-red-300'
                                  : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {isOnline
                          ? !ticket.taken
                            ? `${ticket.platform ?? t.online}`
                            : ticket.platform ?? t.online
                          : !ticket.taken
                            ? t.atRegister
                            : urgent
                              ? `${t.urgent}${ticket.seatLabel ? ` · ${ticket.seatLabel}` : ''}`
                              : ticket.seatLabel ?? t.dineIn}
                      </span>
                    </div>
                    {(ticket.isBusinessman || ticket.isFamily || ticket.isKid || isMultiItem) && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-1">
                        {ticket.isBusinessman && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/50 bg-amber-500/20 px-1 py-0 text-[9px] font-bold text-amber-200">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>{t.businessmanTag}</span>
                          </span>
                        )}
                        {ticket.isBusinessman && ticket.dealRewardCredits && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-emerald-400/45 bg-emerald-500/15 px-1 py-0 font-mono-tabular text-[9px] font-bold text-emerald-300">
                            <Coins className="h-2.5 w-2.5" />
                            <span>+{ticket.dealRewardCredits} Cr</span>
                          </span>
                        )}
                        {ticket.isFamily && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-sky-400/40 bg-sky-500/15 px-1 py-0 text-[9px] font-bold text-sky-300">
                            <Users className="h-2.5 w-2.5" />
                            <span>{ticket.familyLabel ?? t.familyTag}</span>
                          </span>
                        )}
                        {ticket.isKid && (
                          <span className="rounded border border-pink-400/40 bg-pink-500/15 px-1 py-0 text-[9px] font-bold text-pink-300">
                            {t.kidTag}
                          </span>
                        )}
                        {isMultiItem && (
                          <span className="rounded bg-amber-500/15 px-1 py-0 font-mono-tabular text-[9px] font-bold text-amber-300">
                            {t.itemsServedProgress(ticket.servedItems?.length ?? 0, ticketItems.length)}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-0.5 flex items-center justify-between gap-1">
                      <span
                        className={`font-display font-semibold text-white truncate ${
                          isCompactMobile ? 'text-[10px]' : 'text-xs'
                        }`}
                      >
                        {isGroupedRepeat && singleRepeatId
                          ? `${ticketItems.length}× ${menuCopy[singleRepeatId]?.shortName ?? singleRepeatId}`
                          : isMultiItem
                            ? ticketItems.map((id) => menuCopy[id]?.shortName ?? id).join(' + ')
                            : localMenu.shortName}
                      </span>
                      {isOnline && ticket.payout !== undefined ? (
                        <span
                          className={`font-mono-tabular font-semibold text-emerald-400 shrink-0 ${
                            isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                          }`}
                        >
                          +{formatRiyal(ticket.payout, lang, isCompactMobile ? 0 : 2)}
                        </span>
                      ) : (
                        <span
                          className={`font-mono-tabular text-zinc-400 shrink-0 ${
                            isCompactMobile ? 'text-[9px]' : 'text-[11px]'
                          }`}
                        >
                          {formatRiyal(isMultiItem ? totalItemsPrice : menu.price, lang, 0)}
                        </span>
                      )}
                    </div>
                    {isMultiItem && !isCompactMobile && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {isGroupedRepeat && singleRepeatId ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0 text-[9px] font-semibold ${
                              singleRepeatServed >= ticketItems.length
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                            }`}
                          >
                            {singleRepeatServed >= ticketItems.length && (
                              <Check className="h-2.5 w-2.5 shrink-0" />
                            )}
                            <span>
                              {ticketItems.length}× {menuCopy[singleRepeatId]?.shortName ?? ARBISH_MENU[singleRepeatId]?.shortName} ({singleRepeatServed}/{ticketItems.length})
                            </span>
                          </span>
                        ) : (
                          ticketItems.map((id, idx) => {
                            const remCount = servedCounts[id] ?? 0;
                            const isDelivered = remCount > 0;
                            if (isDelivered) servedCounts[id] = remCount - 1;
                            return (
                              <span
                                key={`${ticket.id}-item-${idx}`}
                                className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0 text-[9px] font-semibold ${
                                  isDelivered
                                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 line-through'
                                    : 'border-white/12 bg-zinc-900 text-zinc-200'
                                }`}
                              >
                                {isDelivered && <Check className="h-2.5 w-2.5 shrink-0" />}
                                <span>{menuCopy[id]?.shortName ?? ARBISH_MENU[id]?.shortName}</span>
                              </span>
                            );
                          })
                        )}
                      </div>
                    )}
                    {!isCompactMobile && isOnline && (ticket.neighborhood || ticket.driverName) && (
                      <div className="mt-0.5 flex items-center justify-between gap-1 text-[10px] text-emerald-300/90">
                        <span className="truncate">{ticket.neighborhood}</span>
                        {ticket.driverName && (
                          <span className="shrink-0">
                            {ticket.taken ? `${t.courierWaitingLabel}: ${ticket.driverName}` : `${t.rider}: ${ticket.driverName}`}
                          </span>
                        )}
                      </div>
                    )}
                    {!isCompactMobile && !isMultiItem && (
                      <div className="mt-0.5 text-[10px] text-zinc-400 truncate">
                        {localMenu.steps.join(' · ')}
                      </div>
                    )}

                    {/* Patience Bar + Seconds Left + Accept/Decline or Dispatch */}
                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800/90">
                        <div
                          className={`h-full transition-all duration-150 ${
                            urgent
                              ? 'bg-red-500'
                              : isOnline
                                ? ticket.taken
                                  ? 'bg-emerald-400'
                                  : 'bg-amber-400'
                                : ticket.taken
                                  ? 'bg-amber-400'
                                  : 'bg-sky-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`font-mono-tabular text-[9px] font-semibold shrink-0 ${
                          urgent ? 'text-rose-300' : 'text-zinc-400'
                        }`}
                      >
                        {Math.max(0, Math.ceil(ticket.patience))}s
                      </span>
                      {!ticket.taken ? (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={blurAfter(() =>
                              isOnline ? onAcceptOnlineOrder(ticket.id) : onAcceptCustomer(ticket.id)
                            )}
                            className={`inline-flex items-center gap-0.5 rounded bg-emerald-600 font-semibold text-white hover:bg-emerald-500 transition-colors ${
                              isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" />
                            {!isCompactMobile && <span>{t.accept}</span>}
                          </button>
                          <button
                            type="button"
                            onClick={blurAfter(() =>
                              isOnline
                                ? onDeclineOnlineOrder(ticket.id)
                                : onDeclineCustomer(ticket.id)
                            )}
                            className={`inline-flex items-center gap-0.5 rounded bg-zinc-800 font-semibold text-zinc-300 hover:bg-red-600 hover:text-white transition-colors ${
                              isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
                            }`}
                          >
                            <X className="h-2.5 w-2.5" />
                            {!isCompactMobile && <span>{t.decline}</span>}
                          </button>
                        </div>
                      ) : canDispatch ? (
                        <button
                          type="button"
                          onClick={blurAfter(() => onDispatchOnlineOrder(ticket.id))}
                          className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-semibold text-white hover:bg-emerald-500 transition-colors shrink-0"
                        >
                          {t.dispatch}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
              {isCompactMobile && hud.tickets.length > 1 && (
                <button
                  type="button"
                  onClick={blurAfter(() => setTicketsExpanded((prev) => !prev))}
                  className="pointer-events-auto rounded-md border border-white/12 bg-zinc-950/92 px-2 py-0.5 text-[9px] font-semibold text-amber-300 shadow"
                >
                  {ticketsExpanded ? t.collapseTickets : t.showMoreTickets(hiddenMobileTickets)}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* CENTER CROSSHAIR + CONTEXTUAL INTERACTION PROMPT */}
      <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center">
        {!hud.drivingCar &&
          gameSettings.showCrosshair &&
          (hud.isPointerLocked ||
            hud.freeMouseLook ||
            effectiveTouchControls ||
            (hud.controllerConnected && hud.controllerEnabled)) && (
          <div
            className={`rounded-full border shadow transition-transform ${
              hud.hoverPrompt
                ? 'h-3 w-3 border-amber-300 bg-amber-400/90 scale-110'
                : 'h-2 w-2 border-white bg-white/80'
            }`}
          />
        )}

        {hud.hoverPrompt && (
          <div className="mt-14 sm:mt-20 max-w-[80vw] rounded-xl border border-white/15 bg-zinc-950/92 px-3 py-1.5 text-center shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold text-white break-words">
              {hud.controllerConnected && hud.controllerEnabled ? (
                <kbd className="rounded border border-blue-400/55 bg-blue-600/25 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-blue-200">
                  {hud.controllerPromptStyle === 'xbox'
                    ? 'RT / X'
                    : hud.controllerPromptStyle === 'generic'
                      ? 'B2 / B7'
                      : 'R2 / □'}
                </kbd>
              ) : !effectiveTouchControls ? (
                <kbd className="rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-300">
                  E
                </kbd>
              ) : null}
              <span>{hud.hoverPrompt}</span>
            </div>
            {hud.hoverSubPrompt && (
              <div className="mt-0.5 text-[10px] sm:text-[11px] text-zinc-400 break-words">
                {hud.hoverSubPrompt}
              </div>
            )}
          </div>
        )}

        {hud.toastMessage && (
          <div className="mt-2 max-w-[82vw] rounded-xl border border-amber-400/35 bg-zinc-950/94 px-3 py-1 text-center text-[11px] font-medium leading-snug text-amber-200 shadow-lg break-words">
            {hud.toastMessage}
          </div>
        )}

        {hud.lastServeBreakdown && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="mt-2 w-72 sm:w-80 max-w-[90vw] rounded-xl border border-emerald-400/40 bg-zinc-950/95 px-3.5 py-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.68)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-display text-xs font-bold text-white">
                    {hud.lastServeBreakdown.itemName}
                  </span>
                  {hud.lastServeBreakdown.isFamilyOrder && (
                    <span className="rounded bg-sky-500/20 px-1 py-0 text-[9px] font-bold text-sky-300 shrink-0">
                      {t.familyTag}
                    </span>
                  )}
                </div>
                <div className="truncate text-[10px] text-zinc-400">
                  {hud.lastServeBreakdown.customerName}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {hud.lastServeBreakdown.starsGiven !== undefined && (
                  <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-300">
                    <span>{hud.lastServeBreakdown.starsGiven.toFixed(1)}</span>
                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                  </span>
                )}
                <span className="font-mono-tabular text-sm font-extrabold text-emerald-400">
                  +{formatRiyal(hud.lastServeBreakdown.totalEarned, lang, 2)}
                </span>
              </div>
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 text-[10px] font-mono-tabular">
              <div className="rounded bg-zinc-900 px-2 py-1">
                <div className="text-zinc-400">{isRtl ? 'الأساسي' : 'Base'}</div>
                <div className="font-bold text-zinc-100">
                  {hud.lastServeBreakdown.basePay.toFixed(2)}
                </div>
              </div>
              <div className="rounded bg-zinc-900 px-2 py-1">
                <div className="text-sky-300">
                  {isRtl ? 'دقة' : 'Acc'} {hud.lastServeBreakdown.accuracyPct}%
                </div>
                <div className="font-bold text-sky-200">
                  +{hud.lastServeBreakdown.accuracyBonus.toFixed(2)}
                </div>
              </div>
              <div className="rounded bg-zinc-900 px-2 py-1">
                <div className="text-amber-300 uppercase">
                  {hud.lastServeBreakdown.speedTier}
                </div>
                <div className="font-bold text-amber-200">
                  +{(hud.lastServeBreakdown.speedBonus + hud.lastServeBreakdown.streakBonus).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM-LEFT ARBISH BITES RECIPE GUIDE (Always clear of centered bottom dock) */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className={
          isCompactMobile
            ? recipeOpen
              ? `pointer-events-auto fixed bottom-44 left-3 right-3 z-20 mx-auto max-w-sm rounded-xl border ${fest.hudStripClass}`
              : 'hidden'
            : `pointer-events-auto fixed left-3 z-10 rounded-xl border ${fest.hudStripClass} ${
                recipeOpen ? 'w-56' : 'w-auto'
              } ${effectiveTouchControls ? 'bottom-52' : 'bottom-3'}`
        }
      >
        <button
          type="button"
          onClick={blurAfter(() => setRecipeOpen((prev) => !prev))}
          className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-white/5 rounded-xl"
        >
          <div className="flex items-center gap-1.5">
            <BookOpen className={`h-3.5 w-3.5 ${fest.brandTitleClass}`} />
            <span className="font-display text-xs font-bold tracking-wide text-white">
              {t.arbishRecipes} (
              {allowedMenuIds
                ? Object.values(ARBISH_MENU).filter((m) => allowedMenuIds.includes(m.id)).length
                : Object.keys(ARBISH_MENU).length}
              )
            </span>
          </div>
          {recipeOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-zinc-400" />
          )}
        </button>

        {recipeOpen && (
          <div className="border-t border-white/10 px-2.5 py-2 space-y-1.5 max-h-[42vh] overflow-y-auto">
            {Object.values(ARBISH_MENU)
              .filter((item) => !allowedMenuIds || allowedMenuIds.includes(item.id))
              .map((item) => {
              const localItem = menuCopy[item.id];
              const activeCount = orderedCounts[item.id] ?? 0;
              const readyOnBoard = hud.assembly.matchedItem === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-lg border px-2 py-1.5 transition-colors ${
                    readyOnBoard
                      ? 'border-emerald-500/50 bg-emerald-950/35'
                      : activeCount > 0
                        ? 'border-amber-500/40 bg-zinc-900/95'
                        : 'border-white/6 bg-zinc-900/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-display text-[11px] font-semibold text-zinc-100 truncate">
                      {localItem.name}
                    </span>
                    {readyOnBoard ? (
                      <span className="font-mono-tabular text-[10px] font-semibold text-emerald-400 shrink-0">
                        {t.ready}
                      </span>
                    ) : activeCount > 0 ? (
                      <span className="font-mono-tabular text-[10px] font-semibold text-amber-400 shrink-0">
                        {t.need} ×{activeCount}
                      </span>
                    ) : (
                      <span className="font-mono-tabular text-[10px] font-semibold text-red-400 shrink-0">
                        {formatRiyal(item.price, lang, 0)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-snug text-zinc-400">
                    {localItem.steps.join(' → ')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BOTTOM COLLAPSIBLE CONTROL DOCK */}
      <div className="pointer-events-none flex flex-col items-center gap-1 sm:gap-2">
        {/* AFK Mode Active Autopilot Banner */}
        {hud.afkMode && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3 max-w-[94vw] rounded-lg sm:rounded-xl border border-amber-400/45 bg-zinc-950/96 px-2.5 py-1 sm:px-3.5 sm:py-2 shadow-2xl"
          >
            <div className="flex items-center gap-2">
              <Coffee className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 shrink-0" />
              <div>
                <div className="font-display text-[11px] sm:text-xs font-bold text-amber-200">
                  {t.afkBannerTitle}
                </div>
                <div className="hidden sm:block text-[11px] text-zinc-400">{t.afkBannerDesc}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={blurAfter(onToggleAfk)}
              className="rounded-md sm:rounded-lg bg-amber-500 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors shrink-0"
            >
              {t.resumePlay}
            </button>
          </div>
        )}

        {/* Floating Owner Announcement Tool Bar (raed020160 Only) */}
        {showAdminControls && announceToolOpen && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="pointer-events-auto flex w-[min(95vw,38rem)] flex-col gap-1.5 rounded-xl border border-amber-400/60 bg-zinc-950/96 px-3 py-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <Crown className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>{t.announceToolTitle}</span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                    party.connected
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/15 bg-zinc-900 text-zinc-300'
                  }`}
                >
                  {party.connected
                    ? announceAllServers
                      ? t.announceAllServersLabel
                      : party.isPrivateParty
                        ? `${t.partyTag} ${party.roomCode}`
                        : t.modePublic
                    : t.announceLocalPreviewNote}
                </span>
              </div>
              <button
                type="button"
                onClick={blurAfter(() => setAnnounceToolOpen(false))}
                className="rounded border border-white/15 bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-200 hover:bg-zinc-700"
              >
                {t.close} (Y)
              </button>
            </div>

            {party.connected && !hasAdminToken ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!announcePasscode.trim() || announceAuthBusy) return;
                  setAnnounceAuthBusy(true);
                  setAnnounceAuthErr(null);
                  try {
                    const statusRes = await fetch('/api/admin/status').catch(() => null);
                    const statusData = statusRes
                      ? ((await statusRes.json().catch(() => null)) as { mode?: string } | null)
                      : null;
                    const endpoint =
                      statusData?.mode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
                    const res = await fetch(endpoint, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ passcode: announcePasscode.trim() }),
                    });
                    const data = (await res.json().catch(() => null)) as {
                      token?: string;
                      error?: string;
                    } | null;
                    if (!res.ok || !data?.token) {
                      setAnnounceAuthErr(data?.error || 'Invalid owner passcode.');
                    } else {
                      onAdminTokenChange?.(data.token);
                      setAnnouncePasscode('');
                      setAnnounceAuthErr(null);
                    }
                  } catch {
                    setAnnounceAuthErr('Network error while unlocking.');
                  } finally {
                    setAnnounceAuthBusy(false);
                  }
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <span className="text-[11px] text-zinc-300">{t.announceUnlockPrompt}</span>
                <input
                  type="password"
                  value={announcePasscode}
                  onChange={(e) => setAnnouncePasscode(e.target.value)}
                  placeholder="Owner passcode..."
                  autoFocus
                  className="flex-1 min-w-[10rem] rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={announceAuthBusy || !announcePasscode.trim()}
                  className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-300 disabled:opacity-45"
                >
                  {announceAuthBusy ? t.announceUnlockingBtn : t.announceUnlockBtn}
                </button>
                {announceAuthErr && (
                  <div className="w-full text-[11px] font-semibold text-rose-400">
                    {announceAuthErr}
                  </div>
                )}
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (announceLiveTimerRef.current !== null) {
                    window.clearTimeout(announceLiveTimerRef.current);
                    announceLiveTimerRef.current = null;
                  }
                  const trimmed = announceInput.trim();
                  if (!trimmed) return;
                  onSendServerAnnouncement?.(trimmed, {
                    liveTyping: false,
                    allServers: announceAllServers,
                  });
                  setAnnounceInput('');
                }}
                className="flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={180}
                    autoFocus
                    value={announceInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAnnounceInput(val);
                      if (!announceLiveTyping) return;
                      if (announceLiveTimerRef.current !== null) {
                        window.clearTimeout(announceLiveTimerRef.current);
                      }
                      announceLiveTimerRef.current = window.setTimeout(() => {
                        announceLiveTimerRef.current = null;
                        const cleaned = val.trim();
                        if (!cleaned) {
                          onClearServerAnnouncement?.(announceAllServers);
                        } else {
                          onSendServerAnnouncement?.(cleaned, {
                            liveTyping: true,
                            allServers: announceAllServers,
                          });
                        }
                      }, 150);
                    }}
                    placeholder={t.announceToolPlaceholder}
                    className="flex-1 rounded-lg border border-amber-400/40 bg-zinc-900 px-3 py-1.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-amber-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!announceInput.trim()}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-300 disabled:opacity-45 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{t.announceSendBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={blurAfter(() => {
                      if (announceLiveTimerRef.current !== null) {
                        window.clearTimeout(announceLiveTimerRef.current);
                        announceLiveTimerRef.current = null;
                      }
                      setAnnounceInput('');
                      onClearServerAnnouncement?.(announceAllServers);
                    })}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/60 px-2.5 py-1.5 text-xs font-bold text-red-200 hover:bg-red-900/75 shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t.announceClearBtn}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={blurAfter(() => setAnnounceLiveTyping((v) => !v))}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-bold transition-colors ${
                        announceLiveTyping
                          ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                          : 'border-white/15 bg-zinc-900 text-zinc-400'
                      }`}
                    >
                      <Radio
                        className={`h-2.5 w-2.5 ${announceLiveTyping ? 'animate-pulse text-rose-300' : ''}`}
                      />
                      <span>
                        {t.announceLiveLabel}: {announceLiveTyping ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    {party.connected && (
                      <button
                        type="button"
                        onClick={blurAfter(() => setAnnounceAllServers((v) => !v))}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-bold transition-colors ${
                          announceAllServers
                            ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                            : 'border-white/15 bg-zinc-900 text-zinc-300'
                        }`}
                      >
                        <Globe className="h-2.5 w-2.5" />
                        <span>
                          {announceAllServers
                            ? t.announceAllServersLabel
                            : t.announceThisServerLabel}
                        </span>
                      </button>
                    )}
                  </div>
                  <span className="font-mono-tabular text-zinc-500">
                    {announceInput.length}/180
                  </span>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Floating Owner Omni-Tool Bar (raed020160 Only) */}
        {showAdminControls && hud.omniToolActive && (
          <div
            dir="ltr"
            className="pointer-events-auto flex max-w-[96vw] flex-col gap-1.5 rounded-xl border border-amber-400/50 bg-zinc-950/96 px-2.5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <Wand2 className="h-3.5 w-3.5" />
                <span>OWNER OMNI-TOOL</span>
                {hud.omniToolGrabbedName && (
                  <span className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 text-[10px] text-amber-200">
                    Holding: {hud.omniToolGrabbedName} ({hud.omniToolDistance?.toFixed(1) ?? '5.5'}m)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {hud.omniToolGrabbedName && onAdjustOmniToolDistance && (
                  <>
                    <button
                      type="button"
                      onClick={blurAfter(() => onAdjustOmniToolDistance(-1))}
                      className="rounded border border-white/15 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-zinc-200 hover:bg-zinc-800"
                    >
                      Closer -
                    </button>
                    <button
                      type="button"
                      onClick={blurAfter(() => onAdjustOmniToolDistance(1))}
                      className="rounded border border-white/15 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-zinc-200 hover:bg-zinc-800"
                    >
                      Farther +
                    </button>
                  </>
                )}
                {onUndoOmniTool && (
                  <button
                    type="button"
                    onClick={blurAfter(onUndoOmniTool)}
                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-800"
                  >
                    <Undo2 className="h-3 w-3" />
                    <span>Undo ({hud.omniToolUndoCount ?? 0})</span>
                  </button>
                )}
                {onResetOmniToolWorld && (
                  <button
                    type="button"
                    onClick={blurAfter(onResetOmniToolWorld)}
                    className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-950/50 px-2 py-0.5 text-[10px] font-semibold text-red-200 hover:bg-red-900/60"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
                {onToggleOmniTool && (
                  <button
                    type="button"
                    onClick={blurAfter(onToggleOmniTool)}
                    className="rounded border border-white/15 bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-200 hover:bg-zinc-700"
                  >
                    Close (T)
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1">
              {(
                [
                  { id: 'grab', label: 'Move', icon: Move },
                  { id: 'clone', label: 'Clone', icon: Copy },
                  { id: 'scale', label: 'Scale', icon: Maximize2 },
                  { id: 'rotate', label: 'Rotate', icon: RotateCw },
                  { id: 'paint', label: 'Paint', icon: Palette },
                  { id: 'spawn', label: 'Spawn', icon: Sparkles },
                  { id: 'teleport', label: 'Blink TP', icon: Navigation },
                  { id: 'launch', label: 'Launch', icon: Rocket },
                  { id: 'delete', label: 'Delete', icon: Trash2 },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = (hud.omniToolMode ?? 'grab') === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={blurAfter(() => onSetOmniToolMode?.(m.id))}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      active
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-zinc-900 text-zinc-200 border border-white/10 hover:bg-zinc-800'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {hud.omniToolMode === 'spawn' && onSetOmniToolSpawnKind && (
              <div className="flex flex-wrap items-center justify-center gap-1 border-t border-white/10 pt-1">
                <span className="text-[10px] text-zinc-400 mr-1">Spawn:</span>
                {(
                  [
                    { id: 'burger', label: 'Burger' },
                    { id: 'fries', label: 'Fries' },
                    { id: 'table', label: 'Table' },
                    { id: 'customer', label: 'Guest' },
                    { id: 'vip', label: 'VIP' },
                    { id: 'car', label: 'Car' },
                    { id: 'crate', label: 'Crate' },
                  ] as const
                ).map((preset) => {
                  const selected = (hud.omniToolSpawnKind ?? 'burger') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={blurAfter(() => onSetOmniToolSpawnKind(preset.id))}
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        selected
                          ? 'bg-sky-500 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Active Neighbor / Competitor Restaurant Quick Card when standing inside */}
        {!hud.drivingCar &&
          hud.activeNeighborRestaurantId &&
          (() => {
            const activeRest = NEIGHBOR_RESTAURANTS.find(
              (r) => r.id === hud.activeNeighborRestaurantId
            );
            if (!activeRest) return null;
            return (
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className="pointer-events-auto flex flex-col gap-1.5 max-w-[95vw] rounded-xl border border-amber-400/55 bg-zinc-950/95 px-3.5 py-2.5 shadow-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: activeRest.accentHex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {t.competitorsVisitingCardTitle}
                      </div>
                      <div className="font-display text-xs sm:text-sm font-extrabold text-white truncate">
                        {isRtl ? activeRest.nameAr : activeRest.nameEn}{' '}
                        <span className="font-normal text-zinc-400">
                          · {isRtl ? activeRest.subtitleAr : activeRest.subtitleEn}
                        </span>
                      </div>
                    </div>
                  </div>
                  {onOpenCompetitors && (
                    <button
                      type="button"
                      onClick={blurAfter(() => onOpenCompetitors(activeRest.id))}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 transition-colors"
                    >
                      <Store className="h-3 w-3" />
                      <span>{t.competitorsOpenMenuBtn}</span>
                    </button>
                  )}
                </div>

                {onOrderNeighborItem && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeRest.items.map((item) => {
                      const canAfford = hud.money >= item.price;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!canAfford}
                          onClick={blurAfter(() => onOrderNeighborItem(activeRest.id, item.id))}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold font-mono-tabular transition-colors ${
                            canAfford
                              ? 'border-emerald-400/40 bg-emerald-950/70 text-emerald-100 hover:bg-emerald-900/80'
                              : 'cursor-not-allowed border-zinc-800 bg-zinc-900/70 text-zinc-500'
                          }`}
                        >
                          <ShoppingBag className="h-3 w-3 text-emerald-300 shrink-0" />
                          <span>{isRtl ? item.nameAr : item.nameEn}</span>
                          <span className="text-amber-300">
                            {formatRiyal(item.price, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

        {/* Near-Car Quick Drive Bar during normal shift play */}
        {!hud.drivingCar &&
          !hud.ridingBike &&
          hud.driveHomePhase === 'none' &&
          !hud.shiftDepartureReady &&
          hud.blueCarDistance !== null &&
          hud.blueCarDistance <= 4.6 &&
          onEnterDrivingCar && (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="pointer-events-auto flex flex-wrap items-center gap-2 max-w-[94vw] rounded-xl border border-sky-400/55 bg-slate-950/95 px-3 py-2 shadow-2xl"
            >
              <Car className="h-4 w-4 text-sky-400 shrink-0" />
              <div className="min-w-0">
                <div className="font-display text-xs font-bold text-white">
                  {t.nearCarBannerTitle}
                </div>
                {!isCompactMobile && (
                  <div className="text-[10px] text-zinc-400">{t.nearCarDriveHint}</div>
                )}
              </div>
              <button
                type="button"
                onClick={blurAfter(onEnterDrivingCar)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors shrink-0"
              >
                <Car className="h-3.5 w-3.5" />
                <span>{t.driveCarBtn} (E)</span>
              </button>
              {onOpenCarCustomize && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenCarCustomize)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors shrink-0"
                >
                  <Palette className="h-3.5 w-3.5 text-sky-300" />
                  <span>{t.carBtn}</span>
                </button>
              )}
            </div>
          )}

        {/* Near-Bike Delivery Rider Quick Mount Bar */}
        {!hud.drivingCar &&
          !hud.ridingBike &&
          hud.driveHomePhase === 'none' &&
          hud.deliveryBikeDistance !== undefined &&
          hud.deliveryBikeDistance !== null &&
          hud.deliveryBikeDistance <= 5.0 &&
          onEnterRidingBike && (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="pointer-events-auto flex flex-wrap items-center gap-2 max-w-[94vw] rounded-xl border border-amber-400/60 bg-slate-950/95 px-3 py-2 shadow-2xl"
            >
              <Bike className="h-4 w-4 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="font-display text-xs font-bold text-white">
                  {t.becomeRiderBtn}
                </div>
                {!isCompactMobile && (
                  <div className="text-[10px] text-amber-300/90">{t.urbanSpiceQrLabel}</div>
                )}
              </div>
              <button
                type="button"
                onClick={blurAfter(onEnterRidingBike)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors shrink-0"
              >
                <Bike className="h-3.5 w-3.5" />
                <span>{t.rideBikeBtn} (E)</span>
              </button>
              {onOpenBikeCustomize && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenBikeCustomize)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors shrink-0"
                >
                  <Palette className="h-3.5 w-3.5 text-emerald-300" />
                  <span>{t.bikeCustomizeBtn}</span>
                </button>
              )}
            </div>
          )}

        {/* Active SUV Driving Speedometer & Controls Bar */}
        {hud.drivingCar && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="pointer-events-auto flex flex-col items-center gap-1.5 max-w-[96vw] rounded-xl border border-sky-400/60 bg-slate-950/95 px-3.5 py-2 shadow-[0_14px_38px_rgba(2,132,199,0.35)]"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-baseline gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1">
                <Car className="h-3.5 w-3.5 text-sky-300 self-center mr-0.5" />
                <span className="font-mono-tabular text-base sm:text-lg font-extrabold text-white">
                  {hud.carSpeedKmh}
                </span>
                <span className="text-[10px] font-bold uppercase text-sky-300">
                  {t.carSpeedUnit}
                </span>
              </div>

              {hud.deliveryRoute && (() => {
                const mult = hud.deliveryRoute.tipMultiplier ?? 1;
                const pct = Math.round(Math.max(0, Math.min(1, hud.deliveryRoute.patienceRatio ?? 1)) * 100);
                const multColor =
                  mult >= 2
                    ? 'text-amber-300'
                    : mult >= 1.5
                      ? 'text-emerald-300'
                      : mult > 1
                        ? 'text-sky-300'
                        : 'text-zinc-400';
                const barColor =
                  mult >= 2
                    ? 'bg-amber-300'
                    : mult >= 1.5
                      ? 'bg-emerald-400'
                      : mult > 1
                        ? 'bg-sky-400'
                        : 'bg-zinc-500';
                return (
                  <div className="flex flex-col gap-0.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Navigation className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                      <span className="font-bold text-white truncate max-w-[140px]">
                        {hud.deliveryRoute.neighborhood}
                      </span>
                      <span className="font-mono-tabular font-extrabold text-emerald-300">
                        {Math.round(hud.deliveryRoute.distance)}m
                      </span>
                      <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                        {Math.ceil(hud.deliveryRoute.timeLeft)}s
                      </span>
                      {mult > 1 && (
                        <span
                          className={`font-mono-tabular text-[10px] font-extrabold ${multColor}`}
                          title={isRtl ? 'مضاعف إكرامية السرعة' : 'Fast-delivery tip multiplier'}
                        >
                          {mult}x
                        </span>
                      )}
                      <span className="font-mono-tabular text-[10px] font-bold text-emerald-200">
                        +{formatRiyal(hud.deliveryRoute.bonus, lang, 0)}
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {onToggleCarHeadlights && (
                <button
                  type="button"
                  onClick={blurAfter(onToggleCarHeadlights)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    hud.carHeadlightsOn
                      ? 'border-amber-300 bg-amber-400 text-slate-950'
                      : 'border-white/15 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{t.carLightsBtn} (U)</span>
                </button>
              )}

              {onHonkCarHorn && (
                <button
                  type="button"
                  onClick={blurAfter(onHonkCarHorn)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1 text-xs font-bold text-zinc-100 hover:bg-zinc-700 transition-colors"
                >
                  <Megaphone className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.carHornBtn} (H)</span>
                </button>
              )}

              {hud.driveHomePhase === 'drive-to-work' &&
                hud.nearWorkArrival &&
                onArriveStartShift && (
                  <button
                    type="button"
                    onClick={blurAfter(onArriveStartShift)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 transition-colors shadow"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>
                      {t.driveWorkStartShiftBtn(hud.pendingNextShiftNumber ?? hud.shiftNumber + 1)}
                    </span>
                  </button>
                )}

              {onExitDrivingCar && (
                <button
                  type="button"
                  onClick={blurAfter(onExitDrivingCar)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/50 bg-red-600/85 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-500 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t.exitCarBtn} (E)</span>
                </button>
              )}
            </div>
            {!isCompactMobile && (
              <div className="text-[10px] font-medium text-zinc-400">{t.drivingControlsHint}</div>
            )}
          </div>
        )}

        {/* Active Delivery Rider Speedometer & Home Drop Controls Bar */}
        {hud.ridingBike && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="pointer-events-auto flex flex-col items-center gap-1.5 max-w-[96vw] rounded-xl border border-amber-400/65 bg-slate-950/95 px-3.5 py-2 shadow-[0_14px_38px_rgba(245,158,11,0.3)]"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-baseline gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1">
                <Bike className="h-3.5 w-3.5 text-amber-300 self-center mr-0.5" />
                <span className="font-mono-tabular text-base sm:text-lg font-extrabold text-white">
                  {hud.bikeSpeedKmh ?? 0}
                </span>
                <span className="text-[10px] font-bold uppercase text-amber-300">
                  {t.riderSpeedUnit}
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-950/70 px-2 py-1 text-[10px] font-bold text-emerald-200">
                <QrCode className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span>{t.urbanSpiceQrLabel}</span>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900 px-2 py-1 text-[11px] font-bold text-zinc-100">
                <span>{t.riderDeliveriesLabel}:</span>
                <span className="font-mono-tabular text-amber-300">
                  {hud.riderDeliveriesCompleted ?? 0}
                </span>
              </div>

              {hud.deliveryRoute && (() => {
                const mult = hud.deliveryRoute.tipMultiplier ?? 1;
                const pct = Math.round(Math.max(0, Math.min(1, hud.deliveryRoute.patienceRatio ?? 1)) * 100);
                const multColor =
                  mult >= 2
                    ? 'text-amber-300'
                    : mult >= 1.5
                      ? 'text-emerald-300'
                      : mult > 1
                        ? 'text-sky-300'
                        : 'text-zinc-400';
                const barColor =
                  mult >= 2
                    ? 'bg-amber-300'
                    : mult >= 1.5
                      ? 'bg-emerald-400'
                      : mult > 1
                        ? 'bg-sky-400'
                        : 'bg-zinc-500';
                return (
                  <div className="flex flex-col gap-0.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Navigation className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                      <span className="font-bold text-white truncate max-w-[140px]">
                        {hud.deliveryRoute.neighborhood}
                      </span>
                      <span className="font-mono-tabular font-extrabold text-emerald-300">
                        {Math.round(hud.deliveryRoute.distance)}m
                      </span>
                      <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                        {Math.ceil(hud.deliveryRoute.timeLeft)}s
                      </span>
                      {mult > 1 && (
                        <span
                          className={`font-mono-tabular text-[10px] font-extrabold ${multColor}`}
                          title={isRtl ? 'مضاعف إكرامية السرعة' : 'Fast-delivery tip multiplier'}
                        >
                          {mult}x
                        </span>
                      )}
                      <span className="font-mono-tabular text-[10px] font-bold text-emerald-200">
                        +{formatRiyal(hud.deliveryRoute.bonus, lang, 0)}
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {onToggleBikeHeadlights && (
                <button
                  type="button"
                  onClick={blurAfter(onToggleBikeHeadlights)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    hud.bikeHeadlightsOn
                      ? 'border-amber-300 bg-amber-400 text-slate-950'
                      : 'border-white/15 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{t.carLightsBtn} (U)</span>
                </button>
              )}

              {onHonkBikeHorn && (
                <button
                  type="button"
                  onClick={blurAfter(onHonkBikeHorn)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1 text-xs font-bold text-zinc-100 hover:bg-zinc-700 transition-colors"
                >
                  <Megaphone className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.carHornBtn} (H)</span>
                </button>
              )}

              {onOpenBikeCustomize && (
                <button
                  type="button"
                  onClick={blurAfter(onOpenBikeCustomize)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-950/80 px-2.5 py-1 text-xs font-bold text-emerald-200 hover:bg-emerald-900/80 transition-colors"
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>{t.bikeCustomizeBtn}</span>
                </button>
              )}

              {onExitRidingBike && (
                <button
                  type="button"
                  onClick={blurAfter(onExitRidingBike)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/50 bg-red-600/85 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-500 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t.exitBikeBtn} (E)</span>
                </button>
              )}
            </div>
            {!isCompactMobile && (
              <div className="text-[10px] font-medium text-zinc-400">
                W/S Ride · A/D Lean · Space Brake · U Lights · H Horn/Bell · E Exit Bike
              </div>
            )}
          </div>
        )}

        {/* Prep Station Quick-Build Sub-bar (only visible at Prep or when assembling) */}
        {!dockCollapsed && showPrepBar && (
          <div className={`pointer-events-auto flex max-w-[96vw] flex-col items-stretch sm:items-center gap-1 sm:gap-1.5 rounded-lg border px-2 py-1 sm:px-3 sm:py-2 ${fest.hudDockClass}`}>
            <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1 sm:gap-1.5 overflow-x-auto sm:overflow-visible">
              <span className="mr-0.5 text-[10px] sm:text-xs font-medium text-zinc-400 whitespace-nowrap">
                {t.board} ({hud.assembly.layers.length}):
              </span>
              <button
                type="button"
                onClick={() => onAddIngredient('bottom-bun')}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-zinc-100 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
              >
                {t.bottomBun}
              </button>
              <button
                type="button"
                onClick={() => onAddIngredient('cheese')}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-amber-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
              >
                {t.cheese}
              </button>
              <button
                type="button"
                onClick={() => onAddIngredient('lettuce')}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-emerald-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
              >
                {t.lettuce}
              </button>
              <button
                type="button"
                onClick={() => onAddIngredient('tomato')}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-red-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
              >
                {t.tomato}
              </button>
              {versionMeta.menuTier === 'full' && (
                <>
                  <button
                    type="button"
                    onClick={() => onAddIngredient('jalapeno')}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-lime-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.jalapeno}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddIngredient('mozzarella')}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-yellow-100 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.mozzarella}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddIngredient('kids-box')}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-pink-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.kidsBoxBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddIngredient('kids-toy')}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-cyan-300 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.kidsToyBtn}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => onAddIngredient('top-bun')}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs font-medium text-zinc-100 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
              >
                {t.topBun}
              </button>
              <span aria-hidden="true" className="mx-0.5 text-zinc-700">
                |
              </span>
              <button
                type="button"
                onClick={onPlateOrder}
                className={`rounded px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  hud.assembly.matchedItem
                    ? fest.activeStationClass
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {hud.assembly.matchedItem
                  ? `${t.platePrefix} ${menuCopy[hud.assembly.matchedItem].shortName}`
                  : t.plateTray}
              </button>
              <button
                type="button"
                onClick={onClearAssembly}
                className="rounded bg-zinc-800 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[10px] sm:text-xs text-zinc-400 hover:bg-zinc-700 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.clear}
              </button>
            </div>

            {verNum >= 1.2 && (
              <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1 sm:gap-1.5 overflow-x-auto sm:overflow-visible border-t border-white/8 pt-1">
                <span className="text-[10px] sm:text-[11px] font-medium text-zinc-400 whitespace-nowrap">{t.saucesLabel}</span>
                {(
                  [
                    { id: 'classic-sauce', label: t.classicSauce, cls: 'text-orange-300' },
                    { id: 'cheese-sauce', label: t.cheeseSauce, cls: 'text-amber-300' },
                    { id: 'spicy-sauce', label: t.spicySauce, cls: 'text-red-300' },
                    { id: 'maple-sauce', label: t.mapleSauce, cls: 'text-yellow-300' },
                    { id: 'cherry-sauce', label: t.cherrySauce, cls: 'text-rose-300' },
                  ] as const
                ).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onAddIngredient(sc.id)}
                    className={`rounded bg-zinc-900 border border-white/10 px-1.5 py-0.5 sm:px-2 text-[10px] sm:text-[11px] font-medium ${sc.cls} hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0`}
                  >
                    + {sc.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Collapse / Expand Toggle */}
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="pointer-events-auto flex items-center gap-1 rounded-t-lg border border-b-0 border-white/12 bg-zinc-950/92 px-2 py-0.5 text-[10px] font-medium text-zinc-300 hover:text-white transition-colors"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" />
              <span>{t.showControls}</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" />
              <span>{t.hideControls}</span>
            </>
          )}
        </button>

        {/* Secondary Utilities Drawer (Shared across Mobile & Desktop to keep main bottom dock slim & non-overlapping) */}
        {!dockCollapsed && toolsDrawerOpen && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-xl border border-white/15 bg-zinc-950/96 p-2 shadow-2xl ${
              isCompactMobile ? 'max-w-[92vw]' : 'max-w-[min(48rem,calc(100vw-20rem))]'
            }`}
          >
            {isCompactMobile && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  setRecipeOpen((v) => !v);
                  setToolsDrawerOpen(false);
                })}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                  recipeOpen ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>{t.arbishRecipes}</span>
              </button>
            )}
            <button
              type="button"
              onClick={blurAfter(onTogglePointerLock)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                hud.isPointerLocked || hud.freeMouseLook
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Crosshair className="h-3 w-3" />
              <span>{hud.isPointerLocked || hud.freeMouseLook ? t.exitLook : t.mouseLook}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleFreeCam)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                hud.freeCam
                  ? 'bg-sky-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Camera className="h-3 w-3" />
              <span>{hud.freeCam ? t.freeCamOn : t.freeCam}</span>
            </button>
            {versionMeta.allowSprint && (
              <button
                type="button"
                onClick={blurAfter(onToggleSprint)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                  hud.sprinting
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                <Zap className="h-3 w-3" />
                <span>{hud.sprinting ? t.sprintOn : t.sprintBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={blurAfter(onToggleCrouch)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                hud.crouched
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <ArrowDown className="h-3 w-3" />
              <span>{hud.crouched ? t.crouchOn : t.crouchBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onQuickTurn)}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <RotateCw className="h-3 w-3" />
              <span>180°</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleZoom)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                hud.focusZoom
                  ? 'bg-sky-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <ZoomIn className="h-3 w-3" />
              <span>{hud.focusZoom ? t.zoomOn : t.zoomBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleThirdPerson)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                hud.thirdPersonCam
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Camera className="h-3 w-3" />
              <span>{hud.thirdPersonCam ? t.thirdPersonCamOn : t.thirdPersonCamBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleFlashlight)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                hud.flashlightOn
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Flashlight className="h-3 w-3" />
              <span>{hud.flashlightOn ? t.flashlightOn : t.flashlightBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleCruiseWalk)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                hud.cruiseWalk
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Footprints className="h-3 w-3" />
              <span>{hud.cruiseWalk ? t.cruiseWalkOn : t.cruiseWalkBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onTriggerEmote)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                hud.activeEmote
                  ? 'bg-sky-400 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Smile className="h-3 w-3" />
              <span>{t.emoteBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onQuickAccept)}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/45 px-2 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/55"
            >
              <Check className="h-3 w-3" />
              <span>{t.acceptNextKeyBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onQuickServe)}
              className="inline-flex items-center gap-1 rounded-md border border-sky-500/35 bg-sky-950/45 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-900/55"
            >
              <Send className="h-3 w-3" />
              <span>{t.serveDispatchKeyBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onSmartStation)}
              className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-950/45 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/55"
            >
              <Navigation className="h-3 w-3" />
              <span>{t.smartStationBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleAfk)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                hud.afkMode
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Coffee className="h-3 w-3" />
              <span>{hud.afkMode ? t.afkOn : t.afkBtn}</span>
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleMute)}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                muted ? 'bg-red-950/60 text-red-300' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={blurAfter(onToggleMusic)}
              aria-label={musicEnabled ? t.musicOn : t.musicOff}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                musicEnabled && !muted
                  ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/35'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={blurAfter(() => {
                if (onOpenLanguagePicker) {
                  onOpenLanguagePicker();
                  setToolsDrawerOpen(false);
                } else {
                  onChangeLang(lang === 'en' ? 'ar' : 'en');
                }
              })}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-sky-300 hover:bg-zinc-700"
            >
              <Languages className="h-3 w-3" />
              <span data-no-translate="true">
                {isLatestVersion ? `${activeLangMeta.short} · 105+` : activeLangMeta.short}
              </span>
            </button>
            {verNum >= 3.1 && (
              <>
                {onOpenFriends && (
                  <button
                    type="button"
                    onClick={blurAfter(() => {
                      onOpenFriends();
                      setToolsDrawerOpen(false);
                    })}
                    className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-950/45 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-900/55"
                  >
                    <Users className="h-3 w-3 text-sky-400" />
                    <span>{t.friendsBtn}</span>
                    {friendsAlertCount > 0 && (
                      <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                        {friendsAlertCount}
                      </span>
                    )}
                  </button>
                )}
                <a
                  href={DISCORD_SERVER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setToolsDrawerOpen(false)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#5865F2]/55 bg-[#5865F2]/20 px-2 py-1 text-[11px] font-semibold text-[#c7d0ff] hover:bg-[#5865F2] hover:text-white transition-colors"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3 w-3 fill-current shrink-0">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  <span>{t.joinDiscordNow}</span>
                </a>
                <button
                  type="button"
                  onClick={blurAfter(() => {
                    onOpenCast();
                    setToolsDrawerOpen(false);
                  })}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/40 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-900/50"
                >
                  <Cast className="h-3 w-3 text-emerald-400" />
                  <span>{t.castBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => {
                    onShowQr();
                    setToolsDrawerOpen(false);
                  })}
                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-950/40 px-2 py-1 text-[11px] font-medium text-red-200 hover:bg-red-900/50"
                >
                  <QrCode className="h-3 w-3 text-red-400" />
                  <span>{isRtl ? 'رمز QR' : 'Game QR'}</span>
                </button>
              </>
            )}
            {isLatestVersion && showGmailControl && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenGmail();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md border border-rose-500/35 bg-rose-950/35 px-2 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-900/45"
              >
                <Mail className="h-3 w-3 text-rose-400" />
                <span>{t.gmailBtn}</span>
              </button>
            )}
            {verNum >= 2.0 && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenController();
                  setToolsDrawerOpen(false);
                })}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                  hud.controllerConnected && hud.controllerEnabled
                    ? 'bg-blue-600/35 text-blue-200 border border-blue-400/45'
                    : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                <Gamepad2 className="h-3 w-3" />
                <span>{t.controllerBtn}</span>
              </button>
            )}
            {verNum >= 2.1 && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  setAiCoachOpen((prev) => {
                    const next = !prev;
                    if (next && typeof document !== 'undefined' && document.pointerLockElement) {
                      document.exitPointerLock?.();
                    }
                    return next;
                  });
                  setToolsDrawerOpen(false);
                })}
                title={t.aiCoachTitle}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold transition-colors ${
                  aiCoachOpen
                    ? 'border-amber-300 bg-amber-400 text-zinc-950'
                    : 'border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
              >
                <Bot className="h-3 w-3" />
                <span>{t.aiCoachBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={blurAfter(() => {
                setTouchControls((v) => !v);
                setToolsDrawerOpen(false);
              })}
              title="Toggle Touch Controls"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                effectiveTouchControls
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              <Gamepad2 className="h-3 w-3" />
              <span>{effectiveTouchControls ? t.touchPadOn : t.touchPadOff}</span>
            </button>
            {verNum >= 3.0 && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenUniform();
                  setToolsDrawerOpen(false);
                })}
                title={`${t.uniformModalTitle} · ${roleCopy.title}`}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-100 hover:bg-zinc-700 transition-colors"
              >
                <Shirt className="h-3 w-3 text-amber-300" />
                <span className="max-w-[6.5rem] truncate">{roleCopy.title}</span>
                <span className="inline-flex items-center gap-0.5">
                  <span
                    className="h-2 w-2 rounded-full border border-white/40"
                    style={{ backgroundColor: colorNumberToHex(uniformColor) }}
                  />
                  <span
                    className="h-2 w-2 rounded-[2px] border border-white/40"
                    style={{ backgroundColor: colorNumberToHex(pantsColor) }}
                  />
                </span>
              </button>
            )}
            {verNum >= 2.4 && onOpenCarCustomize && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenCarCustomize();
                  setToolsDrawerOpen(false);
                })}
                title={t.carModalTitle}
                className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-950/60 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-900/70 transition-colors"
              >
                <Car className="h-3 w-3 text-sky-400" />
                <span>{t.carBtn}</span>
                {carConfig && (
                  <span
                    className="h-2 w-2 rounded-full border border-white/40"
                    style={{ backgroundColor: colorNumberToHex(carConfig.paintColor) }}
                  />
                )}
              </button>
            )}
            {onOpenBikeCustomize && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenBikeCustomize();
                  setToolsDrawerOpen(false);
                })}
                title={t.bikeModalTitle}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-950/60 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-900/70 transition-colors"
              >
                <Bike className="h-3 w-3 text-emerald-400" />
                <span>{t.bikeBtn}</span>
                {bikeConfig && (
                  <span
                    className="h-2 w-2 rounded-full border border-white/40"
                    style={{ backgroundColor: colorNumberToHex(bikeConfig.paintColor) }}
                  />
                )}
              </button>
            )}
            {onBecomeDeliveryRider && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onBecomeDeliveryRider();
                  setToolsDrawerOpen(false);
                })}
                title={t.becomeRiderBtn}
                className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors"
              >
                <Bike className="h-3 w-3 text-amber-300" />
                <span>{t.becomeRiderBtn}</span>
              </button>
            )}
            {verNum >= 2.9 && onOpenCompetitors && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenCompetitors();
                  setToolsDrawerOpen(false);
                })}
                title={t.competitorsTitle}
                className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
              >
                <Store className="h-3 w-3 text-amber-300" />
                <span>{t.competitorsBtn}</span>
              </button>
            )}
            {verNum >= 3.0 && onOpenConsoleMenu && (consoleModeActive || hud.controllerConnected) && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenConsoleMenu();
                  setToolsDrawerOpen(false);
                })}
                title={isRtl ? 'قائمة الكونسول (Options / Menu)' : 'Console Menu (Options / Menu)'}
                className="inline-flex items-center gap-1 rounded-md border border-sky-400/40 bg-sky-500/20 px-2 py-1 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/30 transition-colors"
              >
                <Menu className="h-3 w-3 text-sky-300" />
                <span>{isRtl ? 'الكونسول' : 'Console'}</span>
              </button>
            )}
            {verNum >= 3.0 && onOpenConsoleHub && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenConsoleHub();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
              >
                <Tv className="h-3 w-3 text-sky-300" />
                <span>{isRtl ? 'PS5 / Xbox مجاني' : 'PS5 / Xbox Free'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={blurAfter(() => {
                onShowGuide();
                setToolsDrawerOpen(false);
              })}
              className="rounded-md bg-zinc-800 p-1.5 text-zinc-200 hover:bg-zinc-700"
              title="Kitchen Guide"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
            {verNum >= 2.7 && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenAnnouncements();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-zinc-700"
              >
                <Megaphone className="h-3 w-3" />
                <span>{t.announceBtn}</span>
                {announcementCount > 0 && (
                  <span className="font-mono-tabular rounded bg-amber-500/20 px-1 text-[9px] font-bold text-amber-200">
                    {announcementCount}
                  </span>
                )}
              </button>
            )}
            {onOpenVersionSwitcher && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenVersionSwitcher();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/20 px-2 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30"
              >
                <Clock className="h-3 w-3" />
                <span>{isRtl ? `آلة الزمن (v${versionTravelState.activeVersion})` : `Time Machine (v${versionTravelState.activeVersion})`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={blurAfter(() => {
                onOpenUpdates();
                setToolsDrawerOpen(false);
              })}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-sky-300 hover:bg-zinc-700"
            >
              <History className="h-3 w-3" />
              <span>{t.updateLogBtn}</span>
            </button>
            {verNum >= 1.0 && (
              <>
                <button
                  type="button"
                  onClick={blurAfter(() => {
                    onOpenLeaderboard();
                    setToolsDrawerOpen(false);
                  })}
                  className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-zinc-700"
                >
                  <Trophy className="h-3 w-3" />
                  <span>{t.leaderboardBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => {
                    onOpenReport();
                    setToolsDrawerOpen(false);
                  })}
                  className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-zinc-700"
                >
                  <Flag className="h-3 w-3" />
                  <span>{t.reportBtn}</span>
                </button>
              </>
            )}
            {showAdminControls && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenAdmin();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/40 px-2 py-1 text-[11px] font-medium text-red-300 hover:bg-red-900/50"
              >
                <Shield className="h-3 w-3" />
                <span>{t.adminBtn}</span>
              </button>
            )}
            {showStaffAdminControls && !showAdminControls && onOpenStaffAdmin && (
              <button
                type="button"
                onClick={blurAfter(() => {
                  onOpenStaffAdmin();
                  setToolsDrawerOpen(false);
                })}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/45 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-900/55"
              >
                <ShieldCheck className="h-3 w-3" />
                <span>{t.staffAdminBtn}</span>
              </button>
            )}
            {verNum >= 3.0 && <PWAInstallButton lang={lang} compact />}
          </div>
        )}

        {/* Dynamic Role-Specific Toolbar Dashboard (Grill / Fryer / Server / Barista / Delivery / Manager) */}
        {!dockCollapsed && activeRoleId !== 'staff' && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`pointer-events-auto flex flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border border-white/12 bg-zinc-950/94 shadow-xl ${
              isCompactMobile
                ? 'max-w-[calc(100vw-6rem)] px-1.5 py-0.5'
                : 'max-w-[calc(100vw-24rem)] px-2.5 py-1'
            }`}
          >
            {activeRoleId === 'chef' && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                  <Flame className="h-3 w-3 text-red-400" />
                  <span>{isCompactMobile ? stationCopy.grill : t.roleToolbarGrill}</span>
                  <span className="rounded bg-zinc-800 px-1 py-0.5 font-mono-tabular text-[9px] text-zinc-300">
                    {hud.stock.patties}
                  </span>
                </span>
                {hud.grillSlots.map((slot) => {
                  const pct = Math.round(slot.progress * 100);
                  const label =
                    slot.state === 'empty'
                      ? t.emptySlotTag
                      : slot.state === 'ready'
                        ? t.pattyReadyTag
                        : slot.state === 'burnt'
                          ? t.burntTag
                          : `${pct}%`;
                  return (
                    <button
                      key={slot.index}
                      type="button"
                      onClick={blurAfter(() => onInteractGrillSlot(slot.index))}
                      className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        slot.state === 'ready'
                          ? 'border-emerald-400/60 bg-emerald-600/25 text-emerald-200 hover:bg-emerald-600/40'
                          : slot.state === 'burnt'
                            ? 'border-rose-500/60 bg-rose-600/25 text-rose-200 hover:bg-rose-600/40'
                            : slot.state === 'raw' || slot.state === 'seared'
                              ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                              : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      G{slot.index + 1} · {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={blurAfter(() => onJumpStation('prep'))}
                  className="rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/25 whitespace-nowrap shrink-0"
                >
                  {t.prepBoardBtn}
                </button>
              </>
            )}

            {activeRoleId === 'fry-cook' && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-300 whitespace-nowrap shrink-0">
                  <Flame className="h-3 w-3 text-orange-400" />
                  <span>{isCompactMobile ? stationCopy.fryer : t.roleToolbarFryer}</span>
                </span>
                {hud.fryerSlots.map((slot) => {
                  const pct = Math.round(slot.progress * 100);
                  const kindName =
                    slot.kind === 'fries'
                      ? lang === 'ar'
                        ? 'بطاطس'
                        : 'Fries'
                      : slot.kind === 'chicken'
                        ? lang === 'ar'
                          ? 'دجاج'
                          : 'Chicken'
                        : lang === 'ar'
                          ? 'مقبلات'
                          : 'Sides';
                  const stateText =
                    slot.state === 'idle'
                      ? t.dropBatchTag
                      : slot.state === 'ready'
                        ? t.batchReadyTag
                        : slot.state === 'burnt'
                          ? t.burntTag
                          : `${pct}%`;
                  return (
                    <button
                      key={slot.index}
                      type="button"
                      onClick={blurAfter(() => onInteractFryerSlot(slot.index))}
                      className={`rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        slot.state === 'ready'
                          ? 'border-emerald-400/60 bg-emerald-600/25 text-emerald-200 hover:bg-emerald-600/40'
                          : slot.state === 'burnt'
                            ? 'border-rose-500/60 bg-rose-600/25 text-rose-200 hover:bg-rose-600/40'
                            : slot.state === 'frying'
                              ? 'border-orange-400/45 bg-orange-500/15 text-orange-200'
                              : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      {kindName} · {stateText}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={blurAfter(() => onJumpStation('grill'))}
                  className="rounded-md border border-red-400/35 bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-200 hover:bg-red-500/25 whitespace-nowrap shrink-0"
                >
                  {stationCopy.grill}
                </button>
              </>
            )}

            {(activeRoleId === 'waiter' || activeRoleId === 'cashier') && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-300 whitespace-nowrap shrink-0">
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>{isCompactMobile ? stationCopy.counter : t.roleToolbarServer}</span>
                  {walkInPendingCount + onlinePendingCount > 0 && (
                    <span className="rounded bg-amber-500/20 px-1 py-0.5 font-mono-tabular text-[9px] text-amber-300">
                      {walkInPendingCount + onlinePendingCount}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={blurAfter(onAcceptNextOrder)}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  <Check className="h-2.5 w-2.5" />
                  <span>{t.acceptNextBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onServeWalkIn)}
                  className="rounded-md border border-sky-400/45 bg-sky-600/25 px-2 py-0.5 text-[10px] font-semibold text-sky-100 hover:bg-sky-600/40 whitespace-nowrap shrink-0"
                >
                  {t.serveGuestBtn}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onDispatchNextOnline)}
                  className="rounded-md border border-emerald-400/45 bg-emerald-600/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-600/35 whitespace-nowrap shrink-0"
                >
                  {t.dispatchRiderBtn}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() =>
                    onJumpStation(activeRoleId === 'waiter' ? 'loft' : 'drinks')
                  )}
                  className="rounded-md border border-white/12 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  {activeRoleId === 'waiter' ? stationCopy.loft : stationCopy.drinks}
                </button>
              </>
            )}

            {activeRoleId === 'barista' && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-300 whitespace-nowrap shrink-0">
                  <Coffee className="h-3 w-3 text-blue-400" />
                  <span>{isCompactMobile ? stationCopy.drinks : t.roleToolbarBarista}</span>
                  <span className="rounded bg-zinc-800 px-1 py-0.5 font-mono-tabular text-[9px] text-zinc-300">
                    {hud.stock.drinks}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={blurAfter(() => onPourDrink('soda'))}
                  className="rounded-md border border-blue-400/40 bg-blue-600/25 px-2 py-0.5 text-[10px] font-semibold text-blue-100 hover:bg-blue-600/40 whitespace-nowrap shrink-0"
                >
                  + {menuCopy['soft-drink'].shortName}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => onPourDrink('diet'))}
                  className="rounded-md border border-zinc-400/40 bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-100 hover:bg-zinc-700 whitespace-nowrap shrink-0"
                >
                  + {menuCopy['diet-soda'].shortName}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => onPourDrink('water'))}
                  className="rounded-md border border-cyan-400/40 bg-cyan-600/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-600/35 whitespace-nowrap shrink-0"
                >
                  + {menuCopy['water-bottle'].shortName}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => onPourDrink('suntop'))}
                  className="rounded-md border border-orange-400/45 bg-orange-600/25 px-2 py-0.5 text-[10px] font-semibold text-orange-100 hover:bg-orange-600/40 whitespace-nowrap shrink-0"
                >
                  + {menuCopy['sun-top'].shortName}
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onServeWalkIn)}
                  className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  {t.serveGuestBtn}
                </button>
              </>
            )}

            {activeRoleId === 'delivery' && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 whitespace-nowrap shrink-0">
                  <Smartphone className="h-3 w-3 text-emerald-400" />
                  <span>{isCompactMobile ? t.online : t.roleToolbarDelivery}</span>
                  <span className="rounded bg-emerald-500/20 px-1 py-0.5 font-mono-tabular text-[9px] text-emerald-200">
                    {onlinePendingCount}/{onlineActiveCount}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={blurAfter(onAcceptNextOrder)}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  <Check className="h-2.5 w-2.5" />
                  <span>{t.acceptNextBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onDispatchNextOnline)}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-400/45 bg-emerald-600/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-600/40 whitespace-nowrap shrink-0"
                >
                  <Send className="h-2.5 w-2.5" />
                  <span>{t.dispatchRiderBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onTriggerOnlineOrder)}
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/12 bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-100 hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-2.5 w-2.5" />
                  <span>{t.orderBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onToggleOnlineOrders)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                    hud.onlineOrdersEnabled
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {hud.onlineOrdersEnabled ? t.autoOn : t.paused}
                </button>
              </>
            )}

            {activeRoleId === 'manager' && (
              <>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                  <Crown className="h-3 w-3 text-amber-400" />
                  <span>{isCompactMobile ? roleCopy.title : t.roleToolbarManager}</span>
                </span>
                <span className="rounded border border-white/10 bg-zinc-900 px-1.5 py-0.5 font-mono-tabular text-[10px] text-zinc-200 whitespace-nowrap shrink-0">
                  {stationCopy.grill}: {readyGrillCount}/{hud.grillSlots.length}
                </span>
                <span className="rounded border border-white/10 bg-zinc-900 px-1.5 py-0.5 font-mono-tabular text-[10px] text-zinc-200 whitespace-nowrap shrink-0">
                  {stationCopy.fryer}: {readyFryerCount}/{hud.fryerSlots.length}
                </span>
                <button
                  type="button"
                  onClick={blurAfter(onAcceptNextOrder)}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  <Check className="h-2.5 w-2.5" />
                  <span>{t.acceptNextBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(onOrderSupplyClick)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                    lowStockCount > 0
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                      : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                  }`}
                >
                  <Package className="h-2.5 w-2.5" />
                  <span>{t.suppliesBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={blurAfter(() => setStaffOpen((prev) => !prev))}
                  className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-zinc-700 whitespace-nowrap shrink-0"
                >
                  <Users className="h-2.5 w-2.5" />
                  <span>{t.workersBtn}</span>
                </button>
              </>
            )}
          </div>
        )}

        {/* Console / TV Live Prompt Strip (PS5 DualSense / Xbox Controller) */}
        {!dockCollapsed && !isCompactMobile && consoleModeActive && (
          <div
            dir="ltr"
            className="pointer-events-none flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg border border-sky-400/30 bg-zinc-950/90 px-3 py-1 text-[11px] font-medium text-zinc-200 shadow-lg"
          >
            <span className="inline-flex items-center gap-1 font-bold text-sky-300">
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>{consolePromptStyle === 'xbox' ? 'XBOX' : consolePromptStyle === 'generic' ? 'PAD' : 'PS5'}</span>
            </span>
            <span>
              <strong className="font-mono-tabular text-amber-300">
                {consolePromptStyle === 'xbox' ? 'RT / X' : consolePromptStyle === 'generic' ? 'R2 / Left' : 'R2 / □'}
              </strong>{' '}
              {isRtl ? 'تفاعل' : 'Interact'}
            </span>
            <span>
              <strong className="font-mono-tabular text-emerald-300">
                {consolePromptStyle === 'xbox' ? 'Y' : consolePromptStyle === 'generic' ? 'Top' : '△'}
              </strong>{' '}
              {isRtl ? 'تقديم / إفلات' : 'Plate / Drop'}
            </span>
            <span>
              <strong className="font-mono-tabular text-sky-300">
                {consolePromptStyle === 'xbox' ? 'LB / RB' : 'L1 / R1'}
              </strong>{' '}
              {isRtl ? 'محطة' : 'Station'}
            </span>
            <span>
              <strong className="font-mono-tabular text-zinc-100">D-↑</strong>{' '}
              {isRtl ? 'قبول' : 'Accept'}
            </span>
            <span>
              <strong className="font-mono-tabular text-zinc-100">D-↓</strong>{' '}
              {isRtl ? 'توصيل' : 'Dispatch'}
            </span>
            <span>
              <strong className="font-mono-tabular text-sky-300">
                {consolePromptStyle === 'xbox' ? 'Menu' : consolePromptStyle === 'generic' ? 'Start' : 'Options'}
              </strong>{' '}
              {isRtl ? 'قائمة الكونسول' : 'Console Menu'}
            </span>
          </div>
        )}

        {/* Main Bottom Control Dock — Compact & Constrained Never to Overlap Recipes (Bottom-Left) or FPS (Bottom-Right) */}
        {!dockCollapsed && (
          <div
            className={`pointer-events-auto flex flex-nowrap items-center justify-start gap-1 overflow-x-auto border transition-colors ${fest.hudDockClass} ${
              isCompactMobile
                ? 'max-w-[calc(100vw-6rem)] rounded-xl px-1.5 py-1'
                : effectiveTouchControls
                  ? 'max-w-[calc(100vw-20rem)] rounded-xl px-2 py-1'
                  : 'max-w-[calc(100vw-24rem)] rounded-xl px-2 py-1'
            }`}
          >
            {/* Station Quick-Jump Buttons (Ordered Dynamically for Player Role) */}
            <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-zinc-900/90 border border-white/8 p-0.5">
              {orderedStations.map((st) => {
                const active = hud.activeStation === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={blurAfter(() => onJumpStation(st.id))}
                    className={`rounded-md font-medium transition-all whitespace-nowrap shrink-0 ${
                      isCompactMobile
                        ? 'px-1.5 py-0.5 text-[9px]'
                        : 'px-2 py-1 text-[11px]'
                    } ${
                      active
                        ? fest.activeStationClass
                        : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    {stationCopy[st.id]}
                  </button>
                );
              })}
            </div>

            {!isCompactMobile && (
              <>
                <span aria-hidden="true" className="text-zinc-700 shrink-0">
                  |
                </span>
                {/* Held Item Status & Discard */}
                <div className="flex shrink-0 items-center gap-1.5 px-0.5">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                      hud.heldItem
                        ? 'border-amber-400/40 bg-amber-500/12 text-amber-200'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400'
                    }`}
                  >
                    {heldDisplayLabel}
                    {hud.heldItem?.startsWith('tray-') && (
                      <span className="ml-1.5 font-mono-tabular text-[10px] text-sky-300">
                        · {hud.heldTrayAccuracy ?? 100}%
                      </span>
                    )}
                  </span>
                  {hud.heldItem && (
                    <button
                      type="button"
                      onClick={blurAfter(onDiscardHeld)}
                      title="Discard held item (Q)"
                      className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-1.5 py-1 text-[11px] text-zinc-300 hover:bg-red-900/60 hover:text-red-200 transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <span aria-hidden="true" className="text-zinc-700 shrink-0">
                  |
                </span>
              </>
            )}

            {/* Essential Quick Controls */}
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={blurAfter(onOrderSupplyClick)}
                title="Open Kitchen Supply Market (B)"
                className={`relative inline-flex items-center gap-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                  isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[11px]'
                } ${
                  lowStockCount > 0
                    ? 'bg-amber-500/20 border border-amber-400/45 text-amber-200 hover:bg-amber-500/30'
                    : 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                }`}
              >
                <Package className="h-3 w-3 text-amber-400" />
                <span>{t.suppliesBtn}</span>
                {lowStockCount > 0 && (
                  <span className="inline-flex h-3.5 min-w-[0.85rem] items-center justify-center rounded-full bg-red-600 px-1 font-mono-tabular text-[9px] font-bold text-white">
                    {lowStockCount}
                  </span>
                )}
              </button>

              {(() => {
                const upgradesMap = hud.careerStats.statUpgrades ?? {};
                const affordableUpgrade = STAT_UPGRADE_CATALOG.some((cfg) => {
                  const lvl = Number(upgradesMap[cfg.id] ?? 0);
                  const cost = getNextStatUpgradeCost(cfg.id, lvl);
                  return cost !== null && hud.money >= cost;
                });
                const totalUpgradeLvls = STAT_UPGRADE_CATALOG.reduce(
                  (sum, cfg) => sum + Math.min(cfg.maxLevel, Math.max(0, Number(upgradesMap[cfg.id] ?? 0))),
                  0
                );
                return (
                  <button
                    type="button"
                    onClick={blurAfter(onOpenUpgrades)}
                    title={t.upgradesBtn}
                    className={`relative inline-flex items-center gap-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                      isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[11px]'
                    } ${
                      affordableUpgrade
                        ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                        : 'border border-amber-400/30 bg-amber-500/12 text-amber-200 hover:bg-amber-500/22'
                    }`}
                  >
                    <Zap className="h-3 w-3 text-amber-300" />
                    <span>{t.upgradesBtn}</span>
                    {totalUpgradeLvls > 0 && (
                      <span className="rounded bg-black/30 px-1 font-mono-tabular text-[9px] font-bold text-amber-200">
                        {totalUpgradeLvls}
                      </span>
                    )}
                    {affordableUpgrade && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </button>
                );
              })()}

              <button
                type="button"
                onClick={blurAfter(onOpenSettings)}
                title={t.settingsBtn}
                className={`inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/15 font-medium text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap ${
                  isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[11px]'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3 text-sky-300" />
                {!isCompactMobile && <span>{t.settingsBtn}</span>}
              </button>

              <button
                type="button"
                onClick={blurAfter(() => setToolsDrawerOpen((v) => !v))}
                title={t.moreToolsBtn}
                className={`inline-flex items-center gap-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                  isCompactMobile ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[11px]'
                } ${
                  toolsDrawerOpen
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                {toolsDrawerOpen ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronUp className="h-3 w-3" />
                )}
                <span>{t.moreToolsBtn}</span>
                {!toolsDrawerOpen && aiCoachOpen && (
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* REAL-TIME CITY GPS MINI-MAP (Vehicle Driving & Delivery Rider Phase) */}
      {(hud.drivingCar || hud.ridingBike) && hud.gpsMap && (
        <GpsMiniMap
          gps={hud.gpsMap}
          lang={lang}
          isRtl={isRtl}
          isCompactMobile={isCompactMobile}
          showTouchControls={effectiveTouchControls}
          onAcceptOrder={onAcceptOnlineOrder}
        />
      )}

      {/* MOBILE TOUCH CONTROLS OVERLAY (Compact Thumb Joystick & Action Cluster) */}
      {effectiveTouchControls && (
        <>
          <div className="pointer-events-auto fixed bottom-[max(3.4rem,calc(env(safe-area-inset-bottom)+3rem))] sm:bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.4rem))] left-2.5 z-10 flex flex-col items-center gap-1 touch-none select-none">
            <MobileJoystick onMove={onMobileMove} />
          </div>

          <div className="pointer-events-auto fixed bottom-[max(3.4rem,calc(env(safe-area-inset-bottom)+3rem))] sm:bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.4rem))] right-2.5 z-10 flex flex-col items-end gap-1 touch-none select-none">
            {hud.heldItem && (
              <div className="flex items-center gap-1">
                <span className="max-w-[6.5rem] truncate rounded-md border border-white/15 bg-zinc-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                  {heldDisplayLabel}
                </span>
                <button
                  type="button"
                  onPointerDown={instantTouch(onDiscardHeld)}
                  onClick={blurAfter(onDiscardHeld)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/45 bg-zinc-950/92 px-2 py-0.5 text-[10px] font-semibold text-red-200 active:bg-red-600 shadow touch-manipulation"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{t.drop}</span>
                </button>
              </div>
            )}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={instantTouch(onToggleThirdPerson)}
                onClick={blurAfter(onToggleThirdPerson)}
                title={t.thirdPersonCamBtn}
                aria-label={t.thirdPersonCamBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.thirdPersonCam
                    ? 'border-amber-300 bg-amber-500 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={instantTouch(onToggleFlashlight)}
                onClick={blurAfter(onToggleFlashlight)}
                title={t.flashlightBtn}
                aria-label={t.flashlightBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.flashlightOn
                    ? 'border-amber-200 bg-amber-400 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <Flashlight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={instantTouch(onToggleCruiseWalk)}
                onClick={blurAfter(onToggleCruiseWalk)}
                title={t.cruiseWalkBtn}
                aria-label={t.cruiseWalkBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.cruiseWalk
                    ? 'border-emerald-300 bg-emerald-500 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <Footprints className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={instantTouch(onTriggerEmote)}
                onClick={blurAfter(onTriggerEmote)}
                title={t.emoteBtn}
                aria-label={t.emoteBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.activeEmote
                    ? 'border-sky-300 bg-sky-400 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <Smile className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={instantTouch(onQuickTurn)}
                onClick={blurAfter(onQuickTurn)}
                title={t.turn180Btn}
                aria-label={t.turn180Btn}
                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800 shadow touch-manipulation"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={instantTouch(onToggleCrouch)}
                onClick={blurAfter(onToggleCrouch)}
                title={t.crouchBtn}
                aria-label={t.crouchBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.crouched
                    ? 'border-amber-300 bg-amber-500 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={instantTouch(onToggleZoom)}
                onClick={blurAfter(onToggleZoom)}
                title={t.zoomBtn}
                aria-label={t.zoomBtn}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border shadow transition-colors touch-manipulation ${
                  hud.focusZoom
                    ? 'border-sky-300 bg-sky-500 text-zinc-950'
                    : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                }`}
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={instantTouch(onJump)}
                onClick={blurAfter(onJump)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-950/90 px-2.5 py-1.5 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-zinc-100 active:bg-zinc-800 shadow touch-manipulation"
              >
                <ArrowUp className="h-3 w-3" />
                <span>{t.jumpBtn}</span>
              </button>
              {versionMeta.allowSprint && (
                <button
                  type="button"
                  onPointerDown={instantTouch(onToggleSprint)}
                  onClick={blurAfter(onToggleSprint)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold transition-colors shadow touch-manipulation ${
                    hud.sprinting
                      ? 'border-emerald-300 bg-emerald-500 text-zinc-950'
                      : 'border-white/15 bg-zinc-950/90 text-zinc-200 active:bg-zinc-800'
                  }`}
                >
                  <Zap className="h-3 w-3" />
                  <span>{t.sprintShort}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onPointerDown={instantTouch(onMobileInteract)}
              onClick={blurAfter(onMobileInteract)}
              className={`flex h-12 w-16 sm:h-14 sm:w-20 flex-col items-center justify-center gap-0.5 rounded-xl border shadow-xl active:scale-95 transition-colors touch-manipulation ${
                hud.hoverPrompt
                  ? `border-amber-300 ring-2 ring-amber-400/60 ${fest.activeStationClass}`
                  : `border-amber-400/45 ${fest.activeStationClass}`
              }`}
            >
              <Hand className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[10px] sm:text-xs font-bold">{t.interactBtn}</span>
            </button>
          </div>
        </>
      )}
      {/* SLEEPING IN APARTMENT BEDROOM OVERLAY */}
      {hud.driveHomePhase === 'sleeping' && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-slate-950/92 p-4"
        >
          <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-amber-400/45 bg-zinc-950 px-6 py-7 text-center shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15">
              <BedDouble className="h-7 w-7 text-amber-300" />
            </div>
            <div className="font-display text-lg font-bold text-white">{t.sleepingTitle}</div>
            <div className="text-xs leading-relaxed text-zinc-300">{t.sleepingDesc}</div>
          </div>
        </div>
      )}
    </div>
  );
};

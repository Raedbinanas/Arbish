/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Coffee,
  Gamepad2,
  Hand,
  Radio,
  RotateCcw,
  RotateCw,
  Smartphone,
  Tv,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { AccountProfileModal } from './components/AccountProfileModal';
import { AdminActionId, AdminModal } from './components/AdminModal';
import { AnnouncementsModal } from './components/AnnouncementsModal';
import { BikeCustomizeModal } from './components/BikeCustomizeModal';
import { BossCommandAction, BossModal } from './components/BossModal';
import { CarCustomizeModal } from './components/CarCustomizeModal';
import { CastModal } from './components/CastModal';
import { CompetitorsModal } from './components/CompetitorsModal';
import { ConsoleKeyboardModal } from './components/ConsoleKeyboardModal';
import { ConsoleMenuModal } from './components/ConsoleMenuModal';
import { ConsolePlayModal } from './components/ConsolePlayModal';
import { ControllerModal } from './components/ControllerModal';
import { CouponClaimModal } from './components/CouponClaimModal';
import { FriendsModal } from './components/FriendsModal';
import { FestivalAmbientOverlay } from './components/FestivalDecorations';
import { FpsCounter } from './components/FpsCounter';
import { GameHUD } from './components/GameHUD';
import { GmailModal } from './components/GmailModal';
import { KidsMealCardModal } from './components/KidsMealCardModal';
import { Burger100CouponModal } from './components/Burger100CouponModal';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LoadingScreen } from './components/LoadingScreen';
import { OfflineIndicator } from './components/PWAInstallButton';
import { QrShareModal } from './components/QrShareModal';
import { ReportModal } from './components/ReportModal';
import { ServerAnnouncementBanner } from './components/ServerAnnouncementBanner';
import { SettingsModal } from './components/SettingsModal';
import { SheruBhaiModal } from './components/SheruBhaiModal';
import { ShiftModal } from './components/ShiftModal';
import { StaffAdminModal } from './components/StaffAdminModal';
import { StatsUpgradesModal } from './components/StatsUpgradesModal';
import { SupplyModal } from './components/SupplyModal';
import { UniformModal } from './components/UniformModal';
import { UpdateLogModal } from './components/UpdateLogModal';
import { ArbishEngine } from './game/ArbishEngine';
import { soundEngine } from './game/audio';
import {
  AutoUpdateState,
  applyGameUpdateNow,
  consumeJustUpdatedNotice,
  getAutoUpdateState,
  subscribeAutoUpdate,
} from './game/autoUpdater';
import {
  CastClient,
  CastRemoteInput,
  CastSessionInfo,
  normalizeCastCodeInput,
  releaseDisplayWakeLock,
  requestDisplayWakeLock,
} from './game/cast';
import { loadControllerSettings, saveControllerSettings } from './game/controller';
import {
  ConsoleDisplayMode,
  ConsolePlatformInfo,
  detectConsolePlatform,
  loadConsoleDisplayMode,
  resolveConsoleModeActive,
  saveConsoleDisplayMode,
} from './game/console';
import { useDomTranslation } from './game/domTranslator';
import {
  LATEST_GAME_VERSION,
  PlayableGameVersionId,
  VersionTravelState,
  formatCountdownMmSs,
  getPlayableVersionMeta,
  getVersionTravelRemainingMs,
  loadVersionTravelState,
  saveVersionTravelState,
  switchPlayableVersion,
} from './game/gameVersions';
import { Language, STATION_LABELS, UI_TEXT } from './game/i18n';
import { isRtlLanguage, isSupportedLanguage } from './game/languages';
import { extractPartyCodeInput, getClientId, OnlineClient } from './game/OnlineClient';
import { PartyVoiceManager } from './game/PartyVoiceManager';
import {
  AccountAppearanceData,
  PlayerAccountInfo,
  loadSavedProfilePic,
  saveProfilePic,
} from './game/profilePortrait';
import { useGamepadUI } from './hooks/useGamepadUI';
import {
  ApronStyleId,
  CapStyleId,
  ControllerSettings,
  CreditPerkId,
  CustomClothesItem,
  DEFAULT_DELIVERY_BIKE_CONFIG,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_PLAYER_CAR_CONFIG,
  DeliveryBikeConfig,
  FriendPlayerSummary,
  FriendsStateSnapshot,
  GameHudSnapshot,
  GameInviteRecord,
  GameSettings,
  GraphicsQualityMode,
  HandItemType,
  IngredientId,
  NeighborRestaurantId,
  OmniToolMode,
  OmniToolSpawnKind,
  OwnerAnnouncement,
  PartyRoomSnapshot,
  PlayerCarConfig,
  PlayerRoleId,
  ROLE_DEFAULT_UNIFORMS,
  ServerAnnouncementBanner as ServerAnnouncementData,
  StaffAdminActionId,
  StationId,
  SupplyItemId,
  VoiceChatSnapshot,
  WorkerRole,
  activateSheruThemePass,
  getSheruThemePassStatus,
  isOwnerUsername,
  isValidApronStyle,
  isValidCapStyle,
  isValidPlayerRole,
  loadApronStyle,
  loadCapStyle,
  loadCustomClothesId,
  loadDeliveryBikeConfig,
  loadDrawnAvatarBody,
  loadDrawnAvatarFace,
  loadGameSettings,
  loadGraphicsQuality,
  loadPantsColor,
  loadPlayerCarConfig,
  loadPlayerRole,
  loadUniformColor,
  parseOwnerEventCommand,
  saveApronStyle,
  saveCapStyle,
  saveCustomClothesId,
  saveDeliveryBikeConfig,
  saveDrawnAvatarBody,
  saveDrawnAvatarFace,
  saveGameSettings,
  savePantsColor,
  savePlayerCarConfig,
  savePlayerRole,
  saveUniformColor,
} from './game/types';

const INITIAL_HUD: GameHudSnapshot = {
  phase: 'title',
  shiftNumber: 1,
  shiftClockLabel: '12:00 PM',
  shiftTimeLeft: 180,
  unlimitedShiftMode: false,
  weather: 'sunny',
  money: 0,
  tips: 0,
  ordersServed: 0,
  shiftOrdersServed: 0,
  shiftOrderTarget: 4,
  shiftOrderBreakdown: {},
  lastShiftCreditsEarned: 0,
  ordersMissed: 0,
  streak: 0,
  bestStreak: 0,
  rating: 5.0,
  reviews: [],
  totalReviewsCount: 0,
  avgReviewStars: 5.0,
  heldTrayAccuracy: 100,
  avgAccuracy: 100,
  lastServeBreakdown: null,
  tutorialMode: false,
  tutorialStep: 0,
  tutorialTitle: null,
  tutorialHint: null,
  heldItem: null,
  heldLabel: 'Hands Empty',
  hoverPrompt: null,
  hoverSubPrompt: null,
  activeStation: null,
  isPointerLocked: false,
  freeMouseLook: false,
  freeCam: false,
  flyMode: false,
  noclip: false,
  afkMode: false,
  godMode: false,
  freezeClock: false,
  speedBoost: false,
  superSpeed: false,
  superJump: false,
  brightLights: false,
  sprinting: false,
  crouched: false,
  focusZoom: false,
  frozenByAdmin: false,
  mutedByAdmin: false,
  autoServeMode: false,
  infiniteSupplies: false,
  doublePayoutMode: false,
  turboKitchen: false,
  neonOverdrive: false,
  cameraFov: 62,
  tickets: [],
  onlineOrdersEnabled: true,
  onlineDispatched: 0,
  grillSlots: [],
  fryerSlots: [],
  assembly: { layers: [], matchedItem: null },
  drinkSlot: { state: 'empty', flavor: 'Cola', progress: 0 },
  stock: {
    buns: 12,
    cheese: 14,
    patties: 12,
    chicken: 10,
    fries: 12,
    sides: 10,
    veggies: 14,
    sauces: 16,
    drinks: 14,
  },
  workers: [],
  dailyChallenge: {
    id: 'burgers-rush',
    progress: 0,
    target: 5,
    timeLeft: 120,
    timeLimit: 120,
    reward: 45,
    status: 'active',
    completedCount: 0,
  },
  dailyMission: {
    id: 'serve-10-customers',
    dateKey: new Date().toISOString().slice(0, 10),
    progress: 0,
    target: 10,
    reward: 100,
    completed: false,
    assignedOnFirstLoginToday: true,
  },
  careerStats: {
    credits: 0,
    creditedBadges: [],
    coupons25: 0,
    coupon25Codes: [],
    coupon10kTiersClaimed: 0,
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
  },
  controllerConnected: false,
  controllerEnabled: true,
  controllerCount: 0,
  controllerName: null,
  controllerPromptStyle: 'ps5',
  toastMessage: null,
  graphicsQuality: loadGraphicsQuality(),
  omniToolActive: false,
  omniToolMode: 'grab',
  omniToolGrabbedName: null,
  omniToolSpawnKind: 'burger',
  omniToolDistance: 5.5,
  omniToolUndoCount: 0,
  thirdPersonCam: false,
  flashlightOn: false,
  cruiseWalk: false,
  activeEmote: null,
  isRushShift: false,
  activeRandomEvent: null,
  shiftDepartureReady: false,
  boardingBlueCar: false,
  blueCarDistance: null,
  drivingCar: false,
  carSpeedKmh: 0,
  carHeadlightsOn: false,
  ridingBike: false,
  bikeSpeedKmh: 0,
  bikeHeadlightsOn: false,
  deliveryBikeDistance: null,
  riderDeliveriesCompleted: 0,
  driveHomePhase: 'none',
  driveHomeDistance: null,
  nearHomeDoor: false,
  nearHomeBed: false,
  nearWorkArrival: false,
  pendingNextShiftNumber: 2,
  overtimeActive: false,
  overtimeTimeLeft: 0,
  shiftFailed: false,
  bossMode: false,
  activeNeighborRestaurantId: null,
  nearbyNeighborCounterId: null,
  activeNeighborBuff: null,
  sheruBhaiEvent: null,
  soldToSheruBhai: false,
  sheruOwned: false,
  sheruDeparted: false,
  activeMessesCount: 0,
  dirtyTableMessesCount: 0,
  floorMessesCount: 0,
  shiftCleanupsCount: 0,
  anasInspection: null,
};

const INITIAL_PARTY: PartyRoomSnapshot = {
  connected: false,
  connecting: false,
  connectionError: null,
  roomCode: null,
  isPrivateParty: false,
  localPlayerId: null,
  hostPlayerId: null,
  players: [],
  banned: [],
  chat: [],
  allFrozen: false,
  announcement: null,
  kickedOrBannedReason: null,
};

const INITIAL_VOICE: VoiceChatSnapshot = {
  supported:
    typeof window !== 'undefined' &&
    typeof RTCPeerConnection !== 'undefined' &&
    Boolean(typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia),
  joined: false,
  connecting: false,
  muted: false,
  deafened: false,
  pushToTalk: false,
  pttActive: false,
  localSpeaking: false,
  localLevel: 0,
  selectedDeviceId: '',
  devices: [],
  peers: [],
  error: null,
};

const PLAYER_NAME_KEY = 'arbish-player-name-v1';
const PLAYER_NAME_LOCKED_KEY = 'arbish-player-name-locked-v1';

function loadInitialPlayerName(): string {
  try {
    const saved = window.localStorage.getItem(PLAYER_NAME_KEY);
    if (saved && saved.trim().length >= 2) return saved.trim().slice(0, 18);
  } catch {
    // Ignore storage issues
  }
  return '';
}

function loadInitialUsernameLocked(): boolean {
  try {
    return window.localStorage.getItem(PLAYER_NAME_LOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

const LANG_STORAGE_KEY = 'arbish-language-v1';

function loadInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArbishEngine | null>(null);
  const onlineClientRef = useRef<OnlineClient | null>(null);
  const voiceManagerRef = useRef<PartyVoiceManager | null>(null);
  const castClientRef = useRef<CastClient | null>(null);
  const suppressStateSyncRef = useRef(false);
  const lastSharedKeyRef = useRef('');
  const autoPilotOnDisconnectRef = useRef(true);
  const lastConsoleToggleAtRef = useRef(0);

  const [hud, setHud] = useState<GameHudSnapshot>(INITIAL_HUD);
  const [party, setParty] = useState<PartyRoomSnapshot>(INITIAL_PARTY);
  const [voice, setVoice] = useState<VoiceChatSnapshot>(INITIAL_VOICE);
  const [playerName, setPlayerName] = useState<string>(loadInitialPlayerName);
  const [usernameLocked, setUsernameLocked] = useState<boolean>(loadInitialUsernameLocked);
  const [usernameSaving, setUsernameSaving] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [usernameAvailability, setUsernameAvailability] = useState<
    'idle' | 'checking' | 'available' | 'taken' | 'reserved-owner' | 'invalid'
  >('idle');
  const [pendingInviteCode, setPendingInviteCode] = useState<string>('');
  const [showLoading, setShowLoading] = useState(true);
  const [muted, setMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState<number>(() => soundEngine.getMasterVolume());
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [kitchenAmbienceEnabled, setKitchenAmbienceEnabled] = useState<boolean>(() =>
    soundEngine.isKitchenAmbienceEnabled()
  );
  const [showGuide, setShowGuide] = useState(false);
  const [showSupplies, setShowSupplies] = useState(false);
  const [showUpgrades, setShowUpgrades] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [announcements, setAnnouncements] = useState<OwnerAnnouncement[]>([]);
  const [localAnnouncementPreview, setLocalAnnouncementPreview] =
    useState<ServerAnnouncementData | null>(null);
  const lastAnnouncedIdRef = useRef<string | null>(null);
  const [showUpdates, setShowUpdates] = useState(false);
  const [updateLogTab, setUpdateLogTab] = useState<'notes' | 'gallery' | 'versions'>('notes');
  const [versionTravelState, setVersionTravelState] = useState<VersionTravelState>(() =>
    loadVersionTravelState()
  );
  const [versionRemainingMs, setVersionRemainingMs] = useState<number>(() =>
    getVersionTravelRemainingMs(loadVersionTravelState())
  );
  const [showCouponClaim, setShowCouponClaim] = useState(false);
  const [showKidsMealCard, setShowKidsMealCard] = useState(false);
  const [showBurger100Card, setShowBurger100Card] = useState(false);
  const [ownerPreviewBanner, setOwnerPreviewBanner] = useState<{
    roomCode: string;
    webVersion: string;
    title: string;
  } | null>(null);
  const [showController, setShowController] = useState(false);
  const [showUniform, setShowUniform] = useState(false);
  const [showCarCustomize, setShowCarCustomize] = useState(false);
  const [showBikeCustomize, setShowBikeCustomize] = useState(false);
  const [showBossDesk, setShowBossDesk] = useState(false);
  const [showCompetitors, setShowCompetitors] = useState(false);
  const [focusedCompetitorId, setFocusedCompetitorId] = useState<
    NeighborRestaurantId | undefined
  >(undefined);
  const [showSettings, setShowSettings] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [friendsState, setFriendsState] = useState<FriendsStateSnapshot>({
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
    pendingInvites: [],
  });
  const seenInviteIdsRef = useRef<Set<string>>(new Set());
  const [showCast, setShowCast] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [showGmail, setShowGmail] = useState(false);
  const [showStaffAdmin, setShowStaffAdmin] = useState(false);
  const [showConsolePlay, setShowConsolePlay] = useState(false);
  const [showConsoleMenu, setShowConsoleMenu] = useState(false);
  const [virtualKeyboard, setVirtualKeyboard] = useState<{
    label: string;
    initialValue: string;
    maxLength: number;
    uppercaseOnly: boolean;
    inputEl?: HTMLInputElement;
    onCommit?: (val: string) => void;
  } | null>(null);
  const [consolePlatformInfo] = useState<ConsolePlatformInfo>(() => detectConsolePlatform());
  const [consoleDisplayMode, setConsoleDisplayMode] =
    useState<ConsoleDisplayMode>(loadConsoleDisplayMode);
  const [uniformColor, setUniformColor] = useState<number>(loadUniformColor);
  const [pantsColor, setPantsColor] = useState<number>(loadPantsColor);
  const [playerRole, setPlayerRole] = useState<PlayerRoleId>(loadPlayerRole);
  const [apronStyle, setApronStyle] = useState<ApronStyleId>(loadApronStyle);
  const [capStyle, setCapStyle] = useState<CapStyleId>(loadCapStyle);
  const [customClothesId, setCustomClothesId] = useState<string | null>(loadCustomClothesId);
  const [customClothesDataUrl, setCustomClothesDataUrl] = useState<string | null>(null);
  const [drawnAvatarFace, setDrawnAvatarFace] = useState<string | null>(loadDrawnAvatarFace);
  const [drawnAvatarBody, setDrawnAvatarBody] = useState<string | null>(loadDrawnAvatarBody);
  const customClothesIdRef = useRef<string | null>(customClothesId);
  customClothesIdRef.current = customClothesId;
  const [carConfig, setCarConfig] = useState<PlayerCarConfig>(loadPlayerCarConfig);
  const [bikeConfig, setBikeConfig] = useState<DeliveryBikeConfig>(loadDeliveryBikeConfig);
  const [isOnlineNetwork, setIsOnlineNetwork] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [castSession, setCastSession] = useState<CastSessionInfo | null>(null);
  const [autoPilotOnDisconnect, setAutoPilotOnDisconnect] = useState(true);
  const [tvCastCode, setTvCastCode] = useState<string | null>(null);
  const [remoteCastCode, setRemoteCastCode] = useState<string | null>(null);
  const [remoteSession, setRemoteSession] = useState<CastSessionInfo | null>(null);
  const [controllerSettings, setControllerSettings] = useState<ControllerSettings>(
    loadControllerSettings
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [staffAdminToken, setStaffAdminToken] = useState<string | null>(null);
  const [accountToken, setAccountToken] = useState<string | null>(null);
  const [activeAccount, setActiveAccount] = useState<PlayerAccountInfo | null>(null);
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(loadSavedProfilePic);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountModalInitialTab, setAccountModalInitialTab] = useState<'account' | 'picture'>('account');
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [gameSettings, setGameSettings] = useState<GameSettings>(loadGameSettings);
  const [autoUpdate, setAutoUpdate] = useState<AutoUpdateState>(getAutoUpdateState);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);
  const [justUpdatedVersion, setJustUpdatedVersion] = useState<string | null>(() =>
    consumeJustUpdatedNotice()
  );

  useEffect(() => subscribeAutoUpdate(setAutoUpdate), []);

  useEffect(() => {
    if (autoUpdate.updateAvailable) {
      setUpdateBannerDismissed(false);
    }
  }, [autoUpdate.targetBuildId, autoUpdate.updateAvailable]);

  useEffect(() => {
    if (!justUpdatedVersion) return;
    const timer = window.setTimeout(() => setJustUpdatedVersion(null), 4500);
    return () => window.clearTimeout(timer);
  }, [justUpdatedVersion]);

  useEffect(() => {
    const onOnline = () => setIsOnlineNetwork(true);
    const onOffline = () => setIsOnlineNetwork(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    autoPilotOnDisconnectRef.current = autoPilotOnDisconnect;
  }, [autoPilotOnDisconnect]);

  useEffect(() => {
    if (!isOnlineNetwork) return;
    fetch('/api/announcements')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { announcements?: OwnerAnnouncement[] } | null) => {
        if (data && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements);
        }
      })
      .catch(() => {});
  }, [isOnlineNetwork]);

  useDomTranslation(lang);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage issues
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
    }
    engineRef.current?.setLanguage(lang);
  }, [lang]);

  const hasUnlimitedVersionTravel =
    (isOwnerUsername(playerName) && usernameLocked) ||
    isOwnerUsername(activeAccount?.username) ||
    Boolean(adminToken);

  useEffect(() => {
    engineRef.current?.setPlayableVersion(versionTravelState.activeVersion);
  }, [versionTravelState.activeVersion]);

  useEffect(() => {
    if (hasUnlimitedVersionTravel) {
      setVersionRemainingMs(0);
      if (versionTravelState.windowExpired || versionTravelState.windowStartedAt !== null) {
        const unlockedState: VersionTravelState = {
          activeVersion: versionTravelState.activeVersion,
          windowStartedAt: null,
          windowExpired: false,
        };
        saveVersionTravelState(unlockedState);
        setVersionTravelState(unlockedState);
      }
      return;
    }
    if (versionTravelState.windowStartedAt === null || versionTravelState.windowExpired) {
      setVersionRemainingMs(0);
      return;
    }
    const tick = () => {
      const rem = getVersionTravelRemainingMs(versionTravelState);
      setVersionRemainingMs(rem);
      if (rem <= 0) {
        const expiredState: VersionTravelState = {
          activeVersion: LATEST_GAME_VERSION,
          windowStartedAt: versionTravelState.windowStartedAt,
          windowExpired: true,
        };
        saveVersionTravelState(expiredState);
        setVersionTravelState(expiredState);
        engineRef.current?.setPlayableVersion(LATEST_GAME_VERSION);
        engineRef.current?.notifyToast(
          lang === 'ar'
            ? 'انتهت مدة الـ 10 دقائق — تمت العودة إلى v3.6 وقفل الرجوع للإصدارات القديمة!'
            : '10-minute Time Machine ended — returned to Latest v3.6 (classic versions locked)!'
        );
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [versionTravelState, lang, hasUnlimitedVersionTravel]);

  const handleSelectGameVersion = useCallback(
    (targetVersion: PlayableGameVersionId) => {
      const res = switchPlayableVersion(
        versionTravelState,
        targetVersion,
        Date.now(),
        hasUnlimitedVersionTravel
      );
      setVersionTravelState(res.state);
      setVersionRemainingMs(
        hasUnlimitedVersionTravel ? 0 : getVersionTravelRemainingMs(res.state)
      );
      engineRef.current?.setPlayableVersion(res.state.activeVersion);
      if (!res.ok && res.expired) {
        engineRef.current?.notifyToast(
          lang === 'ar'
            ? 'انتهت الـ 10 دقائق — الرجوع للإصدارات القديمة مقفل الآن.'
            : '10-minute Time Machine expired — classic versions are permanently locked.'
        );
      } else if (res.state.activeVersion === LATEST_GAME_VERSION) {
        engineRef.current?.notifyToast(
          lang === 'ar'
            ? 'تم الرجوع إلى أحدث إصدار v3.6'
            : 'Returned to Latest release v3.6'
        );
      } else if (hasUnlimitedVersionTravel) {
        engineRef.current?.notifyToast(
          lang === 'ar'
            ? `تم تشغيل الإصدار v${res.state.activeVersion} — آلة الزمن بدون وقت محدد (Raed020160)`
            : `Playing v${res.state.activeVersion} — Unlimited Time Machine (Raed020160)`
        );
      } else {
        engineRef.current?.notifyToast(
          lang === 'ar'
            ? `تم تشغيل الإصدار v${res.state.activeVersion} (10 دقائق قبل القفل)`
            : `Playing classic v${res.state.activeVersion} — 10-minute window running!`
        );
      }
      return { ok: res.ok, expired: res.expired };
    },
    [versionTravelState, lang, hasUnlimitedVersionTravel]
  );

  const handleOpenUpdatesNotes = useCallback(() => {
    setUpdateLogTab('notes');
    setShowUpdates(true);
  }, []);

  const handleOpenVersionSwitcher = useCallback(() => {
    setUpdateLogTab('versions');
    setShowUpdates(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setShowLoading(false);
  }, []);

  useEffect(() => {
    saveControllerSettings(controllerSettings);
    engineRef.current?.setControllerSettings(controllerSettings);
  }, [controllerSettings]);

  useEffect(() => {
    saveGameSettings(gameSettings);
    soundEngine.setSfxEnabled(gameSettings.sfxEnabled);
    soundEngine.setSfxVolume(gameSettings.sfxVolume);
    soundEngine.setSizzlePitch(gameSettings.sizzlePitch);
    soundEngine.setChimePitch(gameSettings.chimePitch);
    engineRef.current?.setGameSettings(gameSettings);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.festival = gameSettings.festivalTheme;
    }
  }, [gameSettings]);

  useEffect(() => {
    if (gameSettings.festivalTheme !== 'sheru') return;
    const enforceOneDayPass = () => {
      if (getSheruThemePassStatus().status === 'expired') {
        setGameSettings((prev) =>
          prev.festivalTheme === 'sheru' ? { ...prev, festivalTheme: 'normal' } : prev
        );
        engineRef.current?.notifyToast(UI_TEXT[lang].sheruThemeExpiredToast);
      }
    };
    enforceOneDayPass();
    const timer = window.setInterval(enforceOneDayPass, 30_000);
    return () => window.clearInterval(timer);
  }, [gameSettings.festivalTheme, lang]);

  useEffect(() => {
    saveConsoleDisplayMode(consoleDisplayMode);
  }, [consoleDisplayMode]);

  const consoleModeActive = resolveConsoleModeActive(
    consoleDisplayMode,
    hud.controllerConnected && hud.controllerEnabled,
    consolePlatformInfo.isConsoleBrowser
  );

  const resolvedConsolePromptStyle: 'ps5' | 'xbox' | 'generic' = hud.controllerConnected
    ? hud.controllerPromptStyle
    : controllerSettings.promptStyle !== 'auto'
      ? controllerSettings.promptStyle
      : consolePlatformInfo.recommendedPromptStyle;

  const anyBlockingModalOpen =
    Boolean(virtualKeyboard) ||
    showAccountModal ||
    showLanguagePicker ||
    showConsoleMenu ||
    showConsolePlay ||
    showController ||
    showUniform ||
    showCarCustomize ||
    showBikeCustomize ||
    showBossDesk ||
    showCompetitors ||
    showSettings ||
    showFriends ||
    showCast ||
    showQr ||
    showGmail ||
    showStaffAdmin ||
    showGuide ||
    showSupplies ||
    showUpgrades ||
    showAdmin ||
    showReport ||
    showLeaderboard ||
    showAnnouncements ||
    showUpdates ||
    hud.sheruBhaiEvent?.phase === 'cutscene' ||
    hud.sheruBhaiEvent?.phase === 'offer' ||
    hud.sheruBhaiEvent?.phase === 'takeover-cutscene' ||
    hud.sheruBhaiEvent?.phase === 'farewell-cutscene';

  useEffect(() => {
    engineRef.current?.setControllerInputPaused(anyBlockingModalOpen);
  }, [anyBlockingModalOpen]);

  const handleCloseTopmostModal = useCallback(() => {
    const now = performance.now();
    if (now - lastConsoleToggleAtRef.current < 220) return;
    lastConsoleToggleAtRef.current = now;
    if (virtualKeyboard) {
      setVirtualKeyboard(null);
      return;
    }
    if (showAccountModal) {
      setShowAccountModal(false);
      return;
    }
    if (showLanguagePicker) {
      setShowLanguagePicker(false);
      return;
    }
    if (showConsolePlay) {
      setShowConsolePlay(false);
      return;
    }
    if (showController) {
      setShowController(false);
      return;
    }
    if (showUniform) {
      setShowUniform(false);
      return;
    }
    if (showCarCustomize) {
      setShowCarCustomize(false);
      return;
    }
    if (showBikeCustomize) {
      setShowBikeCustomize(false);
      return;
    }
    if (showBossDesk) {
      setShowBossDesk(false);
      return;
    }
    if (showCompetitors) {
      setShowCompetitors(false);
      return;
    }
    if (showSettings) {
      setShowSettings(false);
      return;
    }
    if (showCast) {
      setShowCast(false);
      return;
    }
    if (showQr) {
      setShowQr(false);
      return;
    }
    if (showGmail) {
      setShowGmail(false);
      return;
    }
    if (showUpgrades) {
      setShowUpgrades(false);
      return;
    }
    if (showSupplies) {
      setShowSupplies(false);
      return;
    }
    if (showReport) {
      setShowReport(false);
      return;
    }
    if (showLeaderboard) {
      setShowLeaderboard(false);
      return;
    }
    if (showAnnouncements) {
      setShowAnnouncements(false);
      return;
    }
    if (showUpdates) {
      setShowUpdates(false);
      return;
    }
    if (showStaffAdmin) {
      setShowStaffAdmin(false);
      return;
    }
    if (showAdmin) {
      setShowAdmin(false);
      return;
    }
    if (showGuide) {
      setShowGuide(false);
      return;
    }
    if (showConsoleMenu) {
      setShowConsoleMenu(false);
    }
  }, [
    virtualKeyboard,
    showConsolePlay,
    showController,
    showUniform,
    showCarCustomize,
    showBikeCustomize,
    showBossDesk,
    showCompetitors,
    showSettings,
    showFriends,
    showCast,
    showQr,
    showGmail,
    showSupplies,
    showUpgrades,
    showReport,
    showLeaderboard,
    showAnnouncements,
    showUpdates,
    showStaffAdmin,
    showAdmin,
    showGuide,
    showConsoleMenu,
  ]);

  const handleGamepadOptions = useCallback(() => {
    const now = performance.now();
    if (now - lastConsoleToggleAtRef.current < 260) return;
    lastConsoleToggleAtRef.current = now;
    if (hud.phase === 'playing') {
      if (anyBlockingModalOpen && !showConsoleMenu) {
        handleCloseTopmostModal();
      } else {
        setShowConsoleMenu((prev) => !prev);
      }
      return;
    }
    setShowConsolePlay((prev) => !prev);
  }, [hud.phase, anyBlockingModalOpen, showConsoleMenu, handleCloseTopmostModal]);

  const handleOpenInputVirtualKeyboard = useCallback((inputEl: HTMLInputElement) => {
    const label =
      inputEl.getAttribute('aria-label') ||
      inputEl.getAttribute('placeholder') ||
      (lang === 'ar' ? 'إدخال النص' : 'Text Input');
    setVirtualKeyboard({
      label,
      initialValue: inputEl.value ?? '',
      maxLength: inputEl.maxLength > 0 ? Math.min(inputEl.maxLength, 40) : 24,
      uppercaseOnly: inputEl.classList.contains('uppercase'),
      inputEl,
    });
  }, [lang]);

  const { gamepadNavActive } = useGamepadUI({
    enabled: controllerSettings.enabled && !showLoading,
    uiActive: hud.phase !== 'playing' || anyBlockingModalOpen,
    onBack: handleCloseTopmostModal,
    onOptions: handleGamepadOptions,
    onOpenVirtualKeyboard: handleOpenInputVirtualKeyboard,
  });

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const engine = new ArbishEngine(
      container,
      (snapshot) => {
        setHud(snapshot);
      },
      () => {
        setShowSupplies(true);
      },
      () => {
        setShowGuide((prev) => !prev);
      },
      () => {
        const now = performance.now();
        if (now - lastConsoleToggleAtRef.current < 260) return;
        lastConsoleToggleAtRef.current = now;
        setShowConsoleMenu((prev) => !prev);
      },
      () => {
        setShowCarCustomize(true);
      },
      () => {
        setShowBossDesk(true);
      }
    );
    engine.setOnOpenCompetitors((focusId) => {
      setFocusedCompetitorId(focusId);
      setShowCompetitors(true);
    });
    engine.setOnOpenBikeCustomize(() => {
      setShowBikeCustomize(true);
    });
    engine.setOnThemeChange((theme) => {
      setGameSettings((prev) =>
        prev.festivalTheme === theme ? prev : { ...prev, festivalTheme: theme }
      );
    });
    engine.setControllerSettings(loadControllerSettings());
    engine.setPlayerCarConfig(loadPlayerCarConfig());
    engine.setDeliveryBikeConfig(loadDeliveryBikeConfig());
    const initialSettings = loadGameSettings();
    soundEngine.setSfxEnabled(initialSettings.sfxEnabled);
    soundEngine.setSfxVolume(initialSettings.sfxVolume);
    soundEngine.setSizzlePitch(initialSettings.sizzlePitch);
    soundEngine.setChimePitch(initialSettings.chimePitch);
    engine.setGameSettings(initialSettings);
    engine.setLanguage(loadInitialLang());
    engine.setPlayableVersion(loadVersionTravelState().activeVersion);
    const initialName = loadInitialPlayerName();
    engine.setLocalPlayerAppearance(
      initialName || 'Chef',
      loadUniformColor(),
      loadPantsColor(),
      loadPlayerRole(),
      isOwnerUsername(initialName),
      loadApronStyle(),
      loadCapStyle(),
      null,
      loadDrawnAvatarFace(),
      loadDrawnAvatarBody()
    );
    engineRef.current = engine;

    const voiceManager = new PartyVoiceManager({
      onChange: (snap) => setVoice(snap),
      sendVoiceState: (joined, muted) => {
        onlineClientRef.current?.sendVoiceState(joined, muted);
      },
      sendVoiceSignal: (targetPlayerId, signalType, payload) => {
        onlineClientRef.current?.sendVoiceSignal(targetPlayerId, signalType, payload);
      },
    });
    voiceManagerRef.current = voiceManager;
    setVoice(voiceManager.getSnapshot());

    const online = new OnlineClient({
      onRoomChange: (snap) => {
        setParty(snap);
        engine.syncRemoteRoster(snap.players, snap.localPlayerId);
        engine.setMultiplayerPlayerCount(snap.players.length, snap.connected);
        voiceManager.syncPartySnapshot(snap);
      },
      onRemotePlayerMoved: (player) => {
        engine.updateRemotePlayer(player);
      },
      onSharedStateUpdate: (state, forceShiftStart) => {
        suppressStateSyncRef.current = true;
        engine.applySharedWorldState(state, forceShiftStart);
        window.setTimeout(() => {
          suppressStateSyncRef.current = false;
        }, 120);
      },
      onTeleport: (x, y, z, yaw, toast) => {
        engine.teleportTo(x, y, z, yaw, toast);
      },
      onModerationEffect: (effect) => {
        engine.setModerationState(effect);
      },
      onGrantItem: (item, toast) => {
        engine.grantItemFromAdmin(item, toast);
      },
      onGrantCredits: (amount, toast) => {
        engine.grantAdminAbuseCredits(amount, toast);
      },
      onGrantCoupon25: (count, toast) => {
        engine.grantAdminAbuseCoupon25(count, toast);
      },
      onStaffAdminUpdate: (granted, token, toast) => {
        setStaffAdminToken(granted ? token : null);
        if (!granted) {
          setShowStaffAdmin(false);
        }
        if (toast) engine.notifyToast(toast);
      },
      onToast: (message) => {
        engine.notifyToast(message);
      },
      onServerEvent: (ev) => {
        engine.triggerEventById(ev.eventId, ev.startedBy, ev.scope);
      },
      onServerAbuse: (abuse) => {
        engine.applyServerAbuse(abuse);
      },
      onVoiceSignal: (signal) => {
        void voiceManager.handleVoiceSignal(signal);
      },
      onUpdatePreview: (payload) => {
        if (payload.enabled) {
          setOwnerPreviewBanner({
            roomCode: payload.roomCode,
            webVersion: payload.webVersion || '3.8',
            title: payload.title,
          });
          engine.notifyToast(
            `Owner Update Preview Enabled on ${payload.roomCode} ONLY (v${payload.webVersion || '3.8'})`
          );
        } else {
          setOwnerPreviewBanner(null);
          engine.notifyToast(`Owner Update Preview ended on ${payload.roomCode}.`);
        }
      },
      onUpdatePublished: (payload) => {
        setOwnerPreviewBanner(null);
        setUpdateBannerDismissed(false);
        engine.notifyToast(
          `Owner ${payload.publishedBy} published update v${payload.webVersion || '3.8'} to ALL servers! ${payload.title}`
        );
      },
    });
    onlineClientRef.current = online;

    const clientId = getClientId();
    fetch(`/api/username/status?clientId=${encodeURIComponent(clientId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { locked?: boolean; username?: string | null } | null) => {
        if (data?.locked && data.username) {
          setPlayerName(data.username);
          setUsernameLocked(true);
          try {
            window.localStorage.setItem(PLAYER_NAME_KEY, data.username);
            window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
          } catch {
            // Ignore storage issues
          }
        } else {
          setUsernameLocked(false);
          try {
            window.localStorage.removeItem(PLAYER_NAME_LOCKED_KEY);
          } catch {
            // Ignore
          }
        }
      })
      .catch(() => {
        // Keep local fallback
      });

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('owner') === '1') {
        setShowAdmin(true);
      }
      const castParam = normalizeCastCodeInput(params.get('cast') ?? '');
      if (castParam.startsWith('CAST-')) {
        setTvCastCode(castParam);
      }
      const remoteParam = normalizeCastCodeInput(params.get('remote') ?? '');
      if (remoteParam.startsWith('CAST-')) {
        setRemoteCastCode(remoteParam);
      }
      const inviteCode = extractPartyCodeInput(params.get('party') ?? '');
      if (inviteCode && inviteCode.length >= 3) {
        const savedName = loadInitialPlayerName();
        if (savedName.length >= 2 && loadInitialUsernameLocked()) {
          online.connectToRoom({
            roomCode: inviteCode,
            playerName: savedName,
            shirtColor: loadUniformColor(),
            pantsColor: loadPantsColor(),
            role: loadPlayerRole(),
            apronStyle: loadApronStyle(),
            capStyle: loadCapStyle(),
            customClothesId: loadCustomClothesId(),
            customClothesDataUrl: null,
            customAvatarFace: loadDrawnAvatarFace(),
            customAvatarBody: loadDrawnAvatarBody(),
          });
        } else {
          setPendingInviteCode(inviteCode);
        }
      }
    } catch {
      // Ignore query parse issues
    }

    return () => {
      voiceManager.destroy();
      voiceManagerRef.current = null;
      online.disconnect();
      onlineClientRef.current = null;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Screen Cast / TV Receiver / Wireless Remote Connection Lifecycle
  useEffect(() => {
    if (remoteCastCode) {
      const remoteClient = new CastClient(remoteCastCode, 'remote', {
        onSessionUpdate: (session) => setRemoteSession(session),
      });
      castClientRef.current = remoteClient;
      remoteClient.start();
      void requestDisplayWakeLock();
      return () => {
        remoteClient.stop();
        if (castClientRef.current === remoteClient) castClientRef.current = null;
        void releaseDisplayWakeLock();
      };
    }

    const activeCastCode = tvCastCode || castSession?.code || null;
    if (!activeCastCode) return;

    const receiverClient = new CastClient(activeCastCode, 'receiver', {
      onSessionUpdate: (session) => {
        setCastSession(session);
        if (tvCastCode && session.sharedState && engineRef.current) {
          suppressStateSyncRef.current = true;
          engineRef.current.applySharedWorldState(session.sharedState, false);
          window.setTimeout(() => {
            suppressStateSyncRef.current = false;
          }, 120);
        }
      },
      onRemoteInput: (input) => {
        engineRef.current?.applyCastRemoteInput(input);
      },
      onRemoteDisconnectedNotice: () => {
        const engine = engineRef.current;
        if (!engine) return;
        if (autoPilotOnDisconnectRef.current) {
          if (!hud.afkMode) {
            engine.toggleAfkMode();
          }
          engine.notifyToast('Wireless remote disconnected — TV Autopilot active');
        }
      },
    });
    castClientRef.current = receiverClient;
    receiverClient.start();
    if (tvCastCode) {
      void requestDisplayWakeLock();
    }
    return () => {
      receiverClient.stop();
      if (castClientRef.current === receiverClient) castClientRef.current = null;
      if (tvCastCode) {
        void releaseDisplayWakeLock();
      }
    };
  }, [remoteCastCode, tvCastCode, castSession?.code, hud.afkMode]);

  // Push live state to Cast TV session whenever HUD kitchen state updates
  useEffect(() => {
    if (!castSession?.code || remoteCastCode) return;
    const engine = engineRef.current;
    const client = castClientRef.current;
    if (!engine || !client) return;
    client.pushState({
      sharedState: engine.getSharedStatePayload(),
      autoPilotOnDisconnect,
      partyRoomCode: party.isPrivateParty ? party.roomCode : null,
    });
  }, [
    castSession?.code,
    remoteCastCode,
    autoPilotOnDisconnect,
    party.isPrivateParty,
    party.roomCode,
    hud.phase,
    hud.shiftNumber,
    hud.money,
    hud.shiftOrdersServed,
    hud.stock,
    hud.workers,
    hud.weather,
  ]);

  // Stream local player position & held item to online room (~16 Hz while playing)
  useEffect(() => {
    if (!party.connected || hud.phase !== 'playing') return;
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      const online = onlineClientRef.current;
      if (!engine || !online || !online.isConnected()) return;
      online.sendMove(engine.getLocalSyncPayload());
    }, 60);
    return () => window.clearInterval(timer);
  }, [party.connected, hud.phase]);

  // Sync admin token & self fly/noclip flags whenever authenticated or toggled
  useEffect(() => {
    if (!party.connected) return;
    onlineClientRef.current?.updateAdminToken(adminToken, hud.flyMode, hud.noclip);
  }, [party.connected, adminToken, hud.flyMode, hud.noclip]);

  // Auto-claim & lock reserved owner username 'raed020160' once verified as owner
  useEffect(() => {
    if (!adminToken) return;
    const clientId = getClientId();
    fetch('/api/username/claim-owner', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ clientId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; username?: string } | null) => {
        if (data?.ok && data.username) {
          setPlayerName(data.username);
          setUsernameLocked(true);
          setUsernameError(null);
          setUsernameAvailability('available');
          try {
            window.localStorage.setItem(PLAYER_NAME_KEY, data.username);
            window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
          } catch {
            // Ignore storage issues
          }
        }
      })
      .catch(() => {
        // Ignore transient claim error
      });
  }, [adminToken]);

  // Verify whether raed020160 granted this player Staff Admin Panel access
  useEffect(() => {
    if (!isOnlineNetwork || isOwnerUsername(playerName) || adminToken) {
      if (isOwnerUsername(playerName) || adminToken) {
        setStaffAdminToken(null);
        setShowStaffAdmin(false);
      }
      return;
    }
    let cancelled = false;
    const checkStatus = () => {
      if (!navigator.onLine) return;
      const clientId = getClientId();
      fetch(`/api/staff-admin/status?clientId=${encodeURIComponent(clientId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { granted?: boolean; token?: string | null } | null) => {
          if (cancelled) return;
          if (data?.granted && data.token) {
            setStaffAdminToken(data.token);
          } else {
            setStaffAdminToken(null);
            setShowStaffAdmin(false);
          }
        })
        .catch(() => {});
    };
    checkStatus();
    const timer = window.setInterval(checkStatus, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isOnlineNetwork, playerName, usernameLocked, adminToken]);

  // Live username availability check before saving
  useEffect(() => {
    if (usernameLocked) {
      setUsernameAvailability('available');
      return;
    }
    const clean = playerName.trim();
    if (clean.length < 2) {
      setUsernameAvailability(clean.length === 0 ? 'idle' : 'invalid');
      return;
    }
    if (!isOnlineNetwork) {
      setUsernameAvailability('idle');
      return;
    }

    let cancelled = false;
    setUsernameAvailability('checking');
    const timer = window.setTimeout(() => {
      const clientId = getClientId();
      fetch(
        `/api/username/check?username=${encodeURIComponent(clean)}&clientId=${encodeURIComponent(
          clientId
        )}`,
        {
          headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
        }
      )
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              available?: boolean;
              isOwnerReserved?: boolean;
              taken?: boolean;
              invalid?: boolean;
            } | null
          ) => {
            if (cancelled || !data) return;
            if (data.available) setUsernameAvailability('available');
            else if (data.isOwnerReserved) setUsernameAvailability('reserved-owner');
            else if (data.taken) setUsernameAvailability('taken');
            else setUsernameAvailability('invalid');
          }
        )
        .catch(() => {
          if (!cancelled) setUsernameAvailability('idle');
        });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [playerName, usernameLocked, adminToken]);

  // Broadcast shared kitchen economy, stock, weather & staff changes to party members
  useEffect(() => {
    if (!party.connected || hud.phase !== 'playing' || suppressStateSyncRef.current) return;
    const engine = engineRef.current;
    const online = onlineClientRef.current;
    if (!engine || !online || !online.isConnected()) return;

    const syncKey = JSON.stringify({
      phase: hud.phase,
      shift: hud.shiftNumber,
      unlimitedShiftMode: hud.unlimitedShiftMode,
      weather: hud.weather,
      money: hud.money,
      tips: hud.tips,
      served: hud.ordersServed,
      shiftServed: hud.shiftOrdersServed,
      streak: hud.streak,
      rating: hud.rating,
      stock: hud.stock,
      workers: hud.workers,
      freezeClock: hud.freezeClock,
      onlineDispatched: hud.onlineDispatched,
      onlineOrdersEnabled: hud.onlineOrdersEnabled,
    });
    if (syncKey === lastSharedKeyRef.current) return;
    lastSharedKeyRef.current = syncKey;
    online.sendSharedState(engine.getSharedStatePayload(), false);
  }, [
    party.connected,
    hud.phase,
    hud.shiftNumber,
    hud.unlimitedShiftMode,
    hud.weather,
    hud.money,
    hud.tips,
    hud.ordersServed,
    hud.shiftOrdersServed,
    hud.streak,
    hud.rating,
    hud.stock,
    hud.workers,
    hud.freezeClock,
    hud.onlineDispatched,
    hud.onlineOrdersEnabled,
  ]);

  // Auto-sync career achievements to global server leaderboard
  useEffect(() => {
    if (!isOnlineNetwork) return;
    const trimmed = playerName.trim();
    if (trimmed.length < 2 || isOwnerUsername(trimmed)) return;
    const cs = hud.careerStats;
    if (
      cs.totalOrdersServed <= 0 &&
      cs.totalBurgersServed <= 0 &&
      (cs.totalCleanups ?? 0) <= 0 &&
      cs.totalMoneyEarned <= 0 &&
      cs.highestShiftReached <= 1
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      fetch('/api/leaderboard/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          clientId: getClientId(),
          playerName: trimmed,
          stats: cs,
        }),
      }).catch(() => {
        // Ignore transient network errors
      });
    }, 800);

    return () => window.clearTimeout(timer);
  }, [
    playerName,
    adminToken,
    hud.careerStats.totalOrdersServed,
    hud.careerStats.totalBurgersServed,
    hud.careerStats.totalBurgersGrilled,
    hud.careerStats.totalMoneyEarned,
    hud.careerStats.highestShiftReached,
    hud.careerStats.highestShiftScore,
    hud.careerStats.highestStreak,
    hud.careerStats.shiftsCompleted,
    hud.careerStats.challengesCompleted,
    hud.careerStats.dailyMissionsCompleted,
    hud.careerStats.unlockedBadges.length,
    hud.careerStats.credits,
    hud.careerStats.dailyStreak,
    hud.careerStats.bestDailyStreak,
    hud.careerStats.totalCleanups,
  ]);

  const isOwnerUser = (isOwnerUsername(playerName) && usernameLocked) || Boolean(adminToken);
  const canUseGmail = isOwnerUser;

  const refreshApprovedCustomClothes = useCallback(async () => {
    try {
      const clientId = getClientId();
      const res = await fetch(`/api/custom-clothes?clientId=${encodeURIComponent(clientId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { approved?: CustomClothesItem[] };
      const approved = Array.isArray(data.approved) ? data.approved : [];
      const activeId = customClothesIdRef.current;
      if (!activeId) {
        setCustomClothesDataUrl(null);
        return;
      }
      const match = approved.find((item) => item.id === activeId);
      if (match) {
        setCustomClothesDataUrl(match.imageDataUrl);
        onlineClientRef.current?.updateCustomAppearance({
          customClothesId: match.id,
          customClothesDataUrl: match.imageDataUrl,
        });
      } else {
        setCustomClothesId(null);
        saveCustomClothesId(null);
        setCustomClothesDataUrl(null);
        onlineClientRef.current?.updateCustomAppearance({
          customClothesId: null,
          customClothesDataUrl: null,
        });
      }
    } catch {
      // Ignore network errors while resolving custom clothes
    }
  }, []);

  useEffect(() => {
    void refreshApprovedCustomClothes();
  }, [refreshApprovedCustomClothes]);

  useEffect(() => {
    engineRef.current?.setLocalPlayerAppearance(
      playerName.trim() || 'Chef',
      uniformColor,
      pantsColor,
      playerRole,
      isOwnerUser,
      apronStyle,
      capStyle,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody
    );
  }, [
    playerName,
    uniformColor,
    pantsColor,
    playerRole,
    isOwnerUser,
    apronStyle,
    capStyle,
    customClothesDataUrl,
    drawnAvatarFace,
    drawnAvatarBody,
    hud.phase,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.code === 'KeyA') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        // Discrete Alt+Shift+A always opens owner login on new browsers; Shift+A works for owner only
        if (!e.altKey && !isOwnerUser) return;
        e.preventDefault();
        setShowAdmin((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOwnerUser]);

  const handlePlayerNameChange = useCallback(
    (name: string) => {
      if (usernameLocked) return;
      setPlayerName(name);
      setUsernameError(null);
      try {
        window.localStorage.setItem(PLAYER_NAME_KEY, name);
      } catch {
        // Ignore storage quota issues
      }
    },
    [usernameLocked]
  );

  const handleSaveUsername = useCallback(async (): Promise<boolean> => {
    if (usernameLocked) return true;
    const cleanName = playerName.trim().slice(0, 18);
    if (cleanName.length < 2) {
      setUsernameError(UI_TEXT[lang].usernameRequiredError);
      return false;
    }

    setUsernameSaving(true);
    setUsernameError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/username/claim', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          clientId: getClientId(),
          username: cleanName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        username?: string;
        locked?: boolean;
        lockedUsername?: string;
        error?: string;
      };
      if (!res.ok || !data.username) {
        if (data.lockedUsername) {
          setPlayerName(data.lockedUsername);
          setUsernameLocked(true);
          try {
            window.localStorage.setItem(PLAYER_NAME_KEY, data.lockedUsername);
            window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
          } catch {
            // Ignore
          }
          return true;
        }
        setUsernameError(data.error || 'Could not save username.');
        return false;
      }

      setPlayerName(data.username);
      setUsernameLocked(true);
      try {
        window.localStorage.setItem(PLAYER_NAME_KEY, data.username);
        window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
      } catch {
        // Ignore
      }
      if (pendingInviteCode && !party.connected && onlineClientRef.current) {
        onlineClientRef.current.connectToRoom({
          roomCode: pendingInviteCode,
          playerName: data.username,
          adminToken,
          shirtColor: uniformColor,
          pantsColor,
          role: playerRole,
          apronStyle,
          capStyle,
          customClothesId,
          customClothesDataUrl,
          customAvatarFace: drawnAvatarFace,
          customAvatarBody: drawnAvatarBody,
        });
        setPendingInviteCode('');
      }
      return true;
    } catch {
      setUsernameError('Network error while saving username.');
      return false;
    } finally {
      setUsernameSaving(false);
    }
  }, [
    playerName,
    usernameLocked,
    lang,
    adminToken,
    pendingInviteCode,
    party.connected,
    uniformColor,
    pantsColor,
    playerRole,
    apronStyle,
    capStyle,
    customClothesId,
    customClothesDataUrl,
    drawnAvatarFace,
    drawnAvatarBody,
  ]);

  const handleChangeUniformColor = useCallback((nextColor: number) => {
    const safeColor = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    setUniformColor(safeColor);
    saveUniformColor(safeColor);
    onlineClientRef.current?.updateUniformColor(safeColor);
  }, []);

  const handleChangePantsColor = useCallback((nextColor: number) => {
    const safeColor = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    setPantsColor(safeColor);
    savePantsColor(safeColor);
    onlineClientRef.current?.updatePantsColor(safeColor);
  }, []);

  const handleChangePlayerRole = useCallback(
    (nextRole: PlayerRoleId) => {
      setPlayerRole(nextRole);
      savePlayerRole(nextRole);
      onlineClientRef.current?.updatePlayerRole(nextRole);
      const roleDefaults = ROLE_DEFAULT_UNIFORMS[nextRole];
      if (roleDefaults) {
        setUniformColor(roleDefaults.shirtColor);
        saveUniformColor(roleDefaults.shirtColor);
        setPantsColor(roleDefaults.pantsColor);
        savePantsColor(roleDefaults.pantsColor);
        onlineClientRef.current?.updateUniformColor(roleDefaults.shirtColor, roleDefaults.pantsColor);
      }
      if (nextRole === 'staff') {
        setApronStyle('role-default');
        saveApronStyle('role-default');
        onlineClientRef.current?.updateApronStyle('role-default');
        setCapStyle('arbish-staff-cap');
        saveCapStyle('arbish-staff-cap');
        onlineClientRef.current?.updateCapStyle('arbish-staff-cap');
        setCustomClothesId(null);
        saveCustomClothesId(null);
        setCustomClothesDataUrl(null);
        setDrawnAvatarBody(null);
        saveDrawnAvatarBody(null);
        onlineClientRef.current?.updateCustomAppearance({
          customClothesId: null,
          customClothesDataUrl: null,
          customAvatarBody: null,
        });
      } else if (capStyle === 'arbish-staff-cap') {
        setCapStyle('role-default');
        saveCapStyle('role-default');
        onlineClientRef.current?.updateCapStyle('role-default');
      }
    },
    [capStyle]
  );

  const handleChangeApronStyle = useCallback((nextStyle: ApronStyleId) => {
    setApronStyle(nextStyle);
    saveApronStyle(nextStyle);
    onlineClientRef.current?.updateApronStyle(nextStyle);
  }, []);

  const handleChangeCapStyle = useCallback((nextStyle: CapStyleId) => {
    setCapStyle(nextStyle);
    saveCapStyle(nextStyle);
    onlineClientRef.current?.updateCapStyle(nextStyle);
  }, []);

  const handleEquipStaffUniformSet = useCallback(() => {
    handleChangePlayerRole('staff');
  }, [handleChangePlayerRole]);

  const handleEquipOwnerRoyalSet = useCallback(() => {
    const shirt = 0x111827;
    const pants = 0x09090b;
    setPlayerRole('manager');
    savePlayerRole('manager');
    onlineClientRef.current?.updatePlayerRole('manager');
    setUniformColor(shirt);
    saveUniformColor(shirt);
    setPantsColor(pants);
    savePantsColor(pants);
    onlineClientRef.current?.updateUniformColor(shirt, pants);
    setApronStyle('role-default');
    saveApronStyle('role-default');
    onlineClientRef.current?.updateApronStyle('role-default');
    setCapStyle('role-default');
    saveCapStyle('role-default');
    onlineClientRef.current?.updateCapStyle('role-default');
    setCustomClothesId(null);
    saveCustomClothesId(null);
    setCustomClothesDataUrl(null);
    setDrawnAvatarBody(null);
    saveDrawnAvatarBody(null);
    onlineClientRef.current?.updateCustomAppearance({
      customClothesId: null,
      customClothesDataUrl: null,
      customAvatarBody: null,
    });
  }, []);

  const handleEquipSheruCrewSet = useCallback(() => {
    const shirt = 0xf8fafc;
    const pants = 0x09090b;
    const apron: ApronStyleId = 'sheru-onyx';
    const cap: CapStyleId = 'sheru-crown-cap';
    setUniformColor(shirt);
    saveUniformColor(shirt);
    setPantsColor(pants);
    savePantsColor(pants);
    setApronStyle(apron);
    saveApronStyle(apron);
    setCapStyle(cap);
    saveCapStyle(cap);
    onlineClientRef.current?.updateUniformColor(shirt, pants);
    onlineClientRef.current?.updateApronStyle(apron);
    onlineClientRef.current?.updateCapStyle(cap);
  }, []);

  const handleSelectCustomClothes = useCallback(
    (id: string | null, imageDataUrl: string | null) => {
      setCustomClothesId(id);
      saveCustomClothesId(id);
      setCustomClothesDataUrl(imageDataUrl);
      onlineClientRef.current?.updateCustomAppearance({
        customClothesId: id,
        customClothesDataUrl: imageDataUrl,
      });
    },
    []
  );

  const handleApplyDrawnAvatar = useCallback(
    (faceUrl: string | null, bodyUrl: string | null) => {
      setDrawnAvatarFace(faceUrl);
      saveDrawnAvatarFace(faceUrl);
      setDrawnAvatarBody(bodyUrl);
      saveDrawnAvatarBody(bodyUrl);
      const shouldClearUploadedOutfit =
        Boolean(bodyUrl) && bodyUrl !== drawnAvatarBody && Boolean(customClothesId);
      if (shouldClearUploadedOutfit) {
        setCustomClothesId(null);
        saveCustomClothesId(null);
        setCustomClothesDataUrl(null);
      }
      onlineClientRef.current?.updateCustomAppearance({
        ...(shouldClearUploadedOutfit
          ? { customClothesId: null, customClothesDataUrl: null }
          : {}),
        customAvatarFace: faceUrl,
        customAvatarBody: bodyUrl,
      });
    },
    [drawnAvatarBody, customClothesId]
  );

  const buildCurrentAppearancePayload = useCallback(
    (): AccountAppearanceData => ({
      uniformColor,
      pantsColor,
      playerRole,
      apronStyle,
      capStyle,
      customClothesId,
      drawnAvatarFace,
      drawnAvatarBody,
    }),
    [
      uniformColor,
      pantsColor,
      playerRole,
      apronStyle,
      capStyle,
      customClothesId,
      drawnAvatarFace,
      drawnAvatarBody,
    ]
  );

  const applyAccountAppearance = useCallback(
    (appData: AccountAppearanceData | null) => {
      if (!appData) return;
      if (Number.isInteger(appData.uniformColor)) {
        setUniformColor(appData.uniformColor);
        saveUniformColor(appData.uniformColor);
        onlineClientRef.current?.updateUniformColor(appData.uniformColor, appData.pantsColor);
      }
      if (Number.isInteger(appData.pantsColor)) {
        setPantsColor(appData.pantsColor);
        savePantsColor(appData.pantsColor);
      }
      if (isValidPlayerRole(appData.playerRole)) {
        setPlayerRole(appData.playerRole);
        savePlayerRole(appData.playerRole);
        onlineClientRef.current?.updatePlayerRole(appData.playerRole);
      }
      if (isValidApronStyle(appData.apronStyle)) {
        setApronStyle(appData.apronStyle);
        saveApronStyle(appData.apronStyle);
        onlineClientRef.current?.updateApronStyle(appData.apronStyle);
      }
      if (isValidCapStyle(appData.capStyle)) {
        setCapStyle(appData.capStyle);
        saveCapStyle(appData.capStyle);
        onlineClientRef.current?.updateCapStyle(appData.capStyle);
      }
      setCustomClothesId(appData.customClothesId ?? null);
      saveCustomClothesId(appData.customClothesId ?? null);
      setDrawnAvatarFace(appData.drawnAvatarFace ?? null);
      saveDrawnAvatarFace(appData.drawnAvatarFace ?? null);
      setDrawnAvatarBody(appData.drawnAvatarBody ?? null);
      saveDrawnAvatarBody(appData.drawnAvatarBody ?? null);
      onlineClientRef.current?.updateCustomAppearance({
        customClothesId: appData.customClothesId ?? null,
        customAvatarFace: appData.drawnAvatarFace ?? null,
        customAvatarBody: appData.drawnAvatarBody ?? null,
      });
      if (appData.customClothesId) {
        void refreshApprovedCustomClothes();
      } else {
        setCustomClothesDataUrl(null);
      }
    },
    [refreshApprovedCustomClothes]
  );

  const handleOpenAccountModal = useCallback((initialTab: 'account' | 'picture' = 'account') => {
    setAccountModalInitialTab(initialTab);
    setShowAccountModal(true);
  }, []);

  const handleRegisterAccount = useCallback(
    async (opts: {
      username: string;
      password: string;
      profilePicUrl: string | null;
    }): Promise<{ ok: boolean; error?: string }> => {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
        const res = await fetch('/api/account/register', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            clientId: getClientId(),
            username: opts.username,
            password: opts.password,
            profilePicUrl: opts.profilePicUrl,
            appearance: buildCurrentAppearancePayload(),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          token?: string;
          account?: PlayerAccountInfo;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.token || !data.account) {
          return { ok: false, error: data.error || 'Failed to register account.' };
        }
        setAccountToken(data.token);
        setActiveAccount(data.account);
        setPlayerName(data.account.username);
        setUsernameLocked(true);
        setUsernameError(null);
        setUsernameAvailability('idle');
        if (data.account.profilePicUrl) {
          setProfilePicUrl(data.account.profilePicUrl);
          saveProfilePic(data.account.profilePicUrl);
        }
        try {
          window.localStorage.setItem(PLAYER_NAME_KEY, data.account.username);
          window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
        } catch {
          // Ignore storage issues
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while creating account.' };
      }
    },
    [adminToken, buildCurrentAppearancePayload]
  );

  const handleLoginAccount = useCallback(
    async (opts: {
      username: string;
      password: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/account/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: getClientId(),
            username: opts.username,
            password: opts.password,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          token?: string;
          account?: PlayerAccountInfo;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.token || !data.account) {
          return { ok: false, error: data.error || 'Incorrect username or password.' };
        }
        setAccountToken(data.token);
        setActiveAccount(data.account);
        setPlayerName(data.account.username);
        setUsernameLocked(true);
        setUsernameError(null);
        setUsernameAvailability('idle');
        setProfilePicUrl(data.account.profilePicUrl ?? null);
        saveProfilePic(data.account.profilePicUrl ?? null);
        applyAccountAppearance(data.account.appearance ?? null);
        try {
          window.localStorage.setItem(PLAYER_NAME_KEY, data.account.username);
          window.localStorage.setItem(PLAYER_NAME_LOCKED_KEY, '1');
        } catch {
          // Ignore storage issues
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while signing in.' };
      }
    },
    [applyAccountAppearance]
  );

  const handleLogoutAccount = useCallback(async () => {
    const tok = accountToken;
    setAccountToken(null);
    setActiveAccount(null);
    if (tok) {
      try {
        await fetch('/api/account/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tok}` },
        });
      } catch {
        // Ignore logout network issues
      }
    }
  }, [accountToken]);

  const handleSaveProfilePic = useCallback(
    async (dataUrl: string | null): Promise<{ ok: boolean; error?: string }> => {
      setProfilePicUrl(dataUrl);
      saveProfilePic(dataUrl);
      if (!accountToken) {
        return { ok: true };
      }
      try {
        const res = await fetch('/api/account/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accountToken}`,
          },
          body: JSON.stringify({
            profilePicUrl: dataUrl,
            appearance: buildCurrentAppearancePayload(),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          account?: PlayerAccountInfo;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.account) {
          return { ok: false, error: data.error || 'Could not save profile picture to account.' };
        }
        setActiveAccount(data.account);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error saving profile picture.' };
      }
    },
    [accountToken, buildCurrentAppearancePayload]
  );

  useEffect(() => {
    if (!accountToken) return;
    const timer = window.setTimeout(() => {
      fetch('/api/account/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accountToken}`,
        },
        body: JSON.stringify({
          appearance: buildCurrentAppearancePayload(),
        }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { ok?: boolean; account?: PlayerAccountInfo };
          if (data.ok && data.account) setActiveAccount(data.account);
        })
        .catch(() => {});
    }, 650);
    return () => window.clearTimeout(timer);
  }, [accountToken, buildCurrentAppearancePayload]);

  const handleChangeCarConfig = useCallback((next: PlayerCarConfig) => {
    setCarConfig(next);
    savePlayerCarConfig(next);
    engineRef.current?.setPlayerCarConfig(next);
  }, []);

  const handleResetCarConfig = useCallback(() => {
    const next = { ...DEFAULT_PLAYER_CAR_CONFIG };
    setCarConfig(next);
    savePlayerCarConfig(next);
    engineRef.current?.setPlayerCarConfig(next);
  }, []);

  const handleChangeBikeConfig = useCallback((next: DeliveryBikeConfig) => {
    setBikeConfig(next);
    saveDeliveryBikeConfig(next);
    engineRef.current?.setDeliveryBikeConfig(next);
  }, []);

  const handleResetBikeConfig = useCallback(() => {
    const next = { ...DEFAULT_DELIVERY_BIKE_CONFIG };
    setBikeConfig(next);
    saveDeliveryBikeConfig(next);
    engineRef.current?.setDeliveryBikeConfig(next);
  }, []);

  const handleJoinPublic = useCallback(async () => {
    if (!navigator.onLine || !isOnlineNetwork) {
      setParty((prev) => ({ ...prev, connectionError: UI_TEXT[lang].offlineMultiError }));
      return;
    }
    if (!(await handleSaveUsername())) return;
    const cleanName = playerName.trim().slice(0, 18);
    if (cleanName.length < 2) return;
    onlineClientRef.current?.connectToRoom({
      roomCode: 'PUBLIC',
      playerName: cleanName,
      adminToken,
      shirtColor: uniformColor,
      pantsColor,
      role: playerRole,
      apronStyle,
      capStyle,
      customClothesId,
      customClothesDataUrl,
      customAvatarFace: drawnAvatarFace,
      customAvatarBody: drawnAvatarBody,
    });
  }, [
    isOnlineNetwork,
    lang,
    playerName,
    adminToken,
    uniformColor,
    pantsColor,
    playerRole,
    apronStyle,
    capStyle,
    customClothesId,
    customClothesDataUrl,
    drawnAvatarFace,
    drawnAvatarBody,
    handleSaveUsername,
  ]);

  const handleCreateParty = useCallback(
    async (customCode?: string) => {
      if (!navigator.onLine || !isOnlineNetwork) {
        setParty((prev) => ({ ...prev, connectionError: UI_TEXT[lang].offlineMultiError }));
        return;
      }
      if (!(await handleSaveUsername())) return;
      const cleanName = playerName.trim().slice(0, 18);
      if (cleanName.length < 2) return;
      const cleanedCustom = extractPartyCodeInput(customCode);
      onlineClientRef.current?.connectToRoom({
        create: true,
        roomCode: cleanedCustom || undefined,
        playerName: cleanName,
        adminToken,
        shirtColor: uniformColor,
        pantsColor,
        role: playerRole,
        apronStyle,
        capStyle,
        customClothesId,
        customClothesDataUrl,
        customAvatarFace: drawnAvatarFace,
        customAvatarBody: drawnAvatarBody,
      });
    },
    [
      isOnlineNetwork,
      lang,
      playerName,
      adminToken,
      uniformColor,
      pantsColor,
      playerRole,
      apronStyle,
      capStyle,
      customClothesId,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody,
      handleSaveUsername,
    ]
  );

  const handleJoinPartyCode = useCallback(
    async (code: string) => {
      if (!navigator.onLine || !isOnlineNetwork) {
        setParty((prev) => ({ ...prev, connectionError: UI_TEXT[lang].offlineMultiError }));
        return;
      }
      if (!(await handleSaveUsername())) return;
      const cleanName = playerName.trim().slice(0, 18);
      if (cleanName.length < 2) return;
      const normalized = extractPartyCodeInput(code);
      if (!normalized) return;
      onlineClientRef.current?.connectToRoom({
        roomCode: normalized,
        playerName: cleanName,
        adminToken,
        shirtColor: uniformColor,
        pantsColor,
        role: playerRole,
        apronStyle,
        capStyle,
        customClothesId,
        customClothesDataUrl,
        customAvatarFace: drawnAvatarFace,
        customAvatarBody: drawnAvatarBody,
      });
    },
    [
      isOnlineNetwork,
      lang,
      playerName,
      adminToken,
      uniformColor,
      pantsColor,
      playerRole,
      apronStyle,
      capStyle,
      customClothesId,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody,
      handleSaveUsername,
    ]
  );

  const handleLeaveParty = useCallback(() => {
    onlineClientRef.current?.disconnect();
  }, []);

  const syncFriendsPresence = useCallback(async () => {
    if (!navigator.onLine) return;
    const cid = getClientId();
    const mode = party.connected
      ? party.isPrivateParty
        ? 'party'
        : 'public'
      : 'solo';
    const roomCode = party.connected ? party.roomCode : null;
    try {
      const res = await fetch('/api/friends/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: cid,
          playerName: playerName.trim() || 'Player',
          mode,
          roomCode,
          allowInvites: gameSettings.allowFriendInvites ?? true,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<FriendsStateSnapshot>;
      if (!Array.isArray(data.friends)) return;
      const nextInvites = Array.isArray(data.pendingInvites) ? data.pendingInvites : [];
      if (gameSettings.allowFriendInvites ?? true) {
        let hasNewInvite = false;
        for (const inv of nextInvites) {
          if (!seenInviteIdsRef.current.has(inv.id)) {
            seenInviteIdsRef.current.add(inv.id);
            hasNewInvite = true;
          }
        }
        if (hasNewInvite) {
          soundEngine.playReadyDing();
        }
      }
      setFriendsState({
        friends: data.friends,
        incomingRequests: Array.isArray(data.incomingRequests) ? data.incomingRequests : [],
        outgoingRequests: Array.isArray(data.outgoingRequests) ? data.outgoingRequests : [],
        pendingInvites: (gameSettings.allowFriendInvites ?? true) ? nextInvites : [],
      });
    } catch {
      // Ignore transient network hiccups
    }
  }, [
    party.connected,
    party.isPrivateParty,
    party.roomCode,
    playerName,
    gameSettings.allowFriendInvites,
  ]);

  useEffect(() => {
    void syncFriendsPresence();
    const timer = window.setInterval(() => {
      void syncFriendsPresence();
    }, 4000);
    return () => {
      window.clearInterval(timer);
    };
  }, [syncFriendsPresence]);

  const handleInviteFriend = useCallback(
    async (friend: FriendPlayerSummary): Promise<{ ok: boolean; message?: string }> => {
      const cleanName = playerName.trim().slice(0, 18) || 'Player';
      let targetRoomCode = party.connected && party.isPrivateParty ? party.roomCode : '';
      if (!targetRoomCode) {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let suffix = '';
        for (let i = 0; i < 4; i++) {
          suffix += chars[Math.floor(Math.random() * chars.length)];
        }
        targetRoomCode = `ARB-${suffix}`;
        await handleCreateParty(targetRoomCode);
      }
      try {
        const res = await fetch('/api/friends/invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: getClientId(),
            fromName: cleanName,
            targetClientId: friend.clientId,
            roomCode: targetRoomCode,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          targetMode?: string;
          targetOnline?: boolean;
        };
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            message: data.error || (lang === 'ar' ? 'تعذر إرسال الدعوة.' : 'Could not send invite.'),
          };
        }
        return {
          ok: true,
          message:
            lang === 'ar'
              ? `تم إرسال دعوة إلى ${friend.name} (${targetRoomCode})!`
              : `Invite sent to ${friend.name} for party ${targetRoomCode}!`,
        };
      } catch {
        return {
          ok: false,
          message: lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Could not reach server.',
        };
      }
    },
    [playerName, party.connected, party.isPrivateParty, party.roomCode, handleCreateParty, lang]
  );

  const handleAcceptInvite = useCallback(
    async (invite: GameInviteRecord) => {
      try {
        const res = await fetch('/api/friends/invite/respond', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: getClientId(),
            inviteId: invite.id,
            action: 'accept',
          }),
        });
        const data = (await res.json()) as Partial<FriendsStateSnapshot> & {
          ok?: boolean;
          roomCode?: string | null;
        };
        if (Array.isArray(data.friends)) {
          setFriendsState({
            friends: data.friends,
            incomingRequests: data.incomingRequests ?? [],
            outgoingRequests: data.outgoingRequests ?? [],
            pendingInvites: data.pendingInvites ?? [],
          });
        }
        const code = data.roomCode || invite.roomCode;
        if (code) {
          setShowFriends(false);
          if (code === 'PUBLIC') {
            await handleJoinPublic();
          } else {
            await handleJoinPartyCode(code);
          }
        }
      } catch {
        // Ignore transient network errors
      }
    },
    [handleJoinPartyCode, handleJoinPublic]
  );

  const handleDeclineInvite = useCallback(async (invite: GameInviteRecord) => {
    try {
      const res = await fetch('/api/friends/invite/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: getClientId(),
          inviteId: invite.id,
          action: 'decline',
        }),
      });
      const data = (await res.json()) as Partial<FriendsStateSnapshot>;
      if (Array.isArray(data.friends)) {
        setFriendsState({
          friends: data.friends,
          incomingRequests: data.incomingRequests ?? [],
          outgoingRequests: data.outgoingRequests ?? [],
          pendingInvites: data.pendingInvites ?? [],
        });
      }
    } catch {
      setFriendsState((prev) => ({
        ...prev,
        pendingInvites: prev.pendingInvites.filter((inv) => inv.id !== invite.id),
      }));
    }
  }, []);

  const friendsAlertCount =
    friendsState.incomingRequests.length +
    ((gameSettings.allowFriendInvites ?? true) ? friendsState.pendingInvites.length : 0);
  const topIncomingInvite =
    (gameSettings.allowFriendInvites ?? true) && friendsState.pendingInvites.length > 0
      ? friendsState.pendingInvites[0]
      : null;

  const handleStartShift = useCallback(
    async (shiftNum: number, tutorial = false, unlimited = false) => {
      const isOnlineRoom = Boolean(onlineClientRef.current?.isConnected());
      if (isOnlineRoom && !(await handleSaveUsername())) return;
      setShowGuide(false);
      const engine = engineRef.current;
      if (!engine) return;
      engine.setLocalPlayerAppearance(
        playerName.trim() || 'Chef',
        uniformColor,
        pantsColor,
        playerRole,
        isOwnerUser,
        apronStyle,
        capStyle,
        customClothesDataUrl,
        drawnAvatarFace,
        drawnAvatarBody
      );
      engine.startShift(shiftNum, tutorial, unlimited);
      if (isOnlineRoom && !tutorial) {
        onlineClientRef.current?.sendSharedState(engine.getSharedStatePayload(), true);
      }
    },
    [
      handleSaveUsername,
      playerName,
      uniformColor,
      pantsColor,
      playerRole,
      isOwnerUser,
      apronStyle,
      capStyle,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody,
    ]
  );

  const handleStartDriveToWork = useCallback(
    async (nextShiftNum: number, unlimited = false) => {
      const isOnlineRoom = Boolean(onlineClientRef.current?.isConnected());
      if (isOnlineRoom && !(await handleSaveUsername())) return;
      setShowGuide(false);
      const engine = engineRef.current;
      if (!engine) return;
      engine.setLocalPlayerAppearance(
        playerName.trim() || 'Chef',
        uniformColor,
        pantsColor,
        playerRole,
        isOwnerUser,
        apronStyle,
        capStyle,
        customClothesDataUrl,
        drawnAvatarFace,
        drawnAvatarBody
      );
      engine.startDriveBackToRestaurant(nextShiftNum, unlimited);
    },
    [
      handleSaveUsername,
      playerName,
      uniformColor,
      pantsColor,
      playerRole,
      isOwnerUser,
      apronStyle,
      capStyle,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody,
    ]
  );

  const handleEndUnlimitedShift = useCallback(() => {
    engineRef.current?.endUnlimitedShift();
  }, []);

  const handleSkipTutorial = useCallback(() => {
    engineRef.current?.skipTutorial();
  }, []);

  const handleFinishTutorial = useCallback(() => {
    engineRef.current?.finishTutorial();
  }, []);

  const handleJumpStation = useCallback((station: StationId) => {
    engineRef.current?.jumpToStation(station);
  }, []);

  const handleTogglePointerLock = useCallback(() => {
    engineRef.current?.togglePointerLock();
  }, []);

  const handleToggleFreeCam = useCallback(() => {
    engineRef.current?.toggleFreeCam();
  }, []);

  const handleDiscardHeld = useCallback(() => {
    engineRef.current?.discardHeldItem();
  }, []);

  const handleAddIngredient = useCallback((ing: IngredientId) => {
    engineRef.current?.addIngredientFromHud(ing);
  }, []);

  const handlePlateOrder = useCallback(() => {
    engineRef.current?.plateFromHud();
  }, []);

  const handleClearAssembly = useCallback(() => {
    engineRef.current?.clearAssemblyFromHud();
  }, []);

  const handleInteractGrillSlot = useCallback((slotIndex: number) => {
    engineRef.current?.interactGrillSlotFromHud(slotIndex);
  }, []);

  const handleInteractFryerSlot = useCallback((slotIndex: number) => {
    engineRef.current?.interactFryerSlotFromHud(slotIndex);
  }, []);

  const handlePourDrink = useCallback((drink: 'soda' | 'diet' | 'water' | 'suntop') => {
    engineRef.current?.pourDrinkFromHud(drink);
  }, []);

  const handleAcceptNextOrder = useCallback(() => {
    engineRef.current?.acceptNextOrderFromHud();
  }, []);

  const handleServeWalkIn = useCallback(() => {
    engineRef.current?.serveWalkInFromHud();
  }, []);

  const handleDispatchNextOnline = useCallback(() => {
    engineRef.current?.dispatchNextOnlineFromHud();
  }, []);

  const handleChangeGraphicsQuality = useCallback(
    (mode: GraphicsQualityMode) => {
      if (hud.graphicsQuality === mode) return;
      engineRef.current?.setGraphicsQuality(mode);
    },
    [hud.graphicsQuality]
  );

  const handleChangeGameSettings = useCallback(
    (next: GameSettings) => {
      if (next.festivalTheme === 'sheru' && (hud.sheruDeparted || !activateSheruThemePass())) {
        setGameSettings({ ...next, festivalTheme: 'normal' });
        engineRef.current?.notifyToast(UI_TEXT[lang].sheruThemeExpiredToast);
        return;
      }
      setGameSettings(next);
    },
    [lang, hud.sheruDeparted]
  );

  const handleResetGameSettings = useCallback(() => {
    const reset = { ...DEFAULT_GAME_SETTINGS };
    setGameSettings(reset);
    soundEngine.setMasterVolume(1);
    setMasterVolume(1);
    soundEngine.setMuted(false);
    setMuted(false);
    soundEngine.setMusicEnabled(true);
    setMusicEnabled(true);
    soundEngine.setKitchenAmbienceEnabled(true);
    setKitchenAmbienceEnabled(true);
  }, []);

  const handleJoinVoice = useCallback(() => {
    void voiceManagerRef.current?.joinVoice();
  }, []);

  const handleLeaveVoice = useCallback(() => {
    voiceManagerRef.current?.leaveVoice();
  }, []);

  const handleToggleVoiceMute = useCallback(() => {
    voiceManagerRef.current?.toggleMute();
  }, []);

  const handleToggleVoiceDeafen = useCallback(() => {
    voiceManagerRef.current?.toggleDeafen();
  }, []);

  const handleSetVoicePushToTalk = useCallback((enabled: boolean) => {
    voiceManagerRef.current?.setPushToTalk(enabled);
  }, []);

  const handleSetVoicePttActive = useCallback((active: boolean) => {
    voiceManagerRef.current?.setPttActive(active);
  }, []);

  const handleSelectVoiceDevice = useCallback((deviceId: string) => {
    void voiceManagerRef.current?.selectMicDevice(deviceId);
  }, []);

  const handleToggleVoicePeerMute = useCallback((playerId: string) => {
    voiceManagerRef.current?.togglePeerLocalMute(playerId);
  }, []);

  const handleSetVoicePeerVolume = useCallback((playerId: string, volume: number) => {
    voiceManagerRef.current?.setPeerVolume(playerId, volume);
  }, []);

  const handleTriggerOnlineOrder = useCallback(() => {
    engineRef.current?.triggerOnlineOrder();
  }, []);

  const handleToggleOnlineOrders = useCallback(() => {
    engineRef.current?.toggleOnlineOrders();
  }, []);

  const handleDispatchOnlineOrder = useCallback((ticketId: number) => {
    engineRef.current?.dispatchOnlineOrderFromHud(ticketId);
  }, []);

  const handleAcceptCustomer = useCallback((ticketId: number) => {
    engineRef.current?.acceptCustomerOrderFromHud(ticketId);
  }, []);

  const handleDeclineCustomer = useCallback((ticketId: number) => {
    engineRef.current?.declineCustomerOrderFromHud(ticketId);
  }, []);

  const handleAcceptOnlineOrder = useCallback((ticketId: number) => {
    engineRef.current?.acceptOnlineOrderFromHud(ticketId);
  }, []);

  const handleDeclineOnlineOrder = useCallback((ticketId: number) => {
    engineRef.current?.declineOnlineOrderFromHud(ticketId);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) soundEngine.playUiClick();
      return next;
    });
  }, []);

  const handleChangeMasterVolume = useCallback((vol: number) => {
    const safe = Math.max(0, Math.min(1, vol));
    soundEngine.unlock();
    soundEngine.setMasterVolume(safe);
    setMasterVolume(safe);
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.unlock();
      soundEngine.setMusicEnabled(next);
      soundEngine.playUiClick();
      return next;
    });
  }, []);

  const handleToggleKitchenAmbience = useCallback(() => {
    setKitchenAmbienceEnabled((prev) => {
      const next = !prev;
      soundEngine.unlock();
      soundEngine.setKitchenAmbienceEnabled(next);
      soundEngine.playUiClick();
      return next;
    });
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
  }, []);

  const handleOrderSupply = useCallback(
    (id: SupplyItemId, emergency = false, useCoupon = false) => {
      engineRef.current?.orderSupplyPack(id, emergency, useCoupon);
    },
    []
  );

  const handleMobileMove = useCallback((x: number, z: number) => {
    engineRef.current?.setMobileMoveInput(x, z);
  }, []);

  const handleMobileInteract = useCallback(() => {
    engineRef.current?.triggerPrimaryInteract();
  }, []);

  const handleHireWorker = useCallback((role: WorkerRole) => {
    engineRef.current?.hireWorker(role);
  }, []);

  const handleUpgradeWorker = useCallback((role: WorkerRole) => {
    engineRef.current?.upgradeWorkerLevel(role);
  }, []);

  const handleBoostWorkerEnergy = useCallback((role: WorkerRole) => {
    engineRef.current?.boostWorkerEnergy(role);
  }, []);

  const handleCycleWorkerSchedule = useCallback((role: WorkerRole) => {
    engineRef.current?.cycleWorkerShiftSchedule(role);
  }, []);

  const handleExecuteAdminCommand = useCallback(
    (action: AdminActionId, value?: number) => {
      engineRef.current?.applyAdminCommand(action, value);
      if (
        (action === 'spawn-sheru-bhai' && hud.phase === 'playing') ||
        action === 'farewell-sheru-bhai'
      ) {
        setShowAdmin(false);
      }
    },
    [hud.phase]
  );

  const handleExecuteStaffAdminCommand = useCallback((action: StaffAdminActionId) => {
    engineRef.current?.applyStaffAdminCommand(action);
  }, []);

  const handleModeratePlayer = useCallback(
    (
      action: string,
      opts?: {
        targetPlayerId?: string;
        clientId?: string;
        message?: string;
        reason?: string;
        liveTyping?: boolean;
        allServers?: boolean;
      }
    ) => {
      onlineClientRef.current?.sendModerate(adminToken, action, opts);
    },
    [adminToken]
  );

  const handleSendServerAnnouncement = useCallback(
    (message: string, opts?: { liveTyping?: boolean; allServers?: boolean }) => {
      const cleaned = message.replace(/[\r\n\t]/g, ' ').trim().slice(0, 180);
      if (!cleaned) return;
      if (party.connected && onlineClientRef.current?.isConnected()) {
        onlineClientRef.current.sendModerate(adminToken, 'broadcast', {
          message: cleaned,
          liveTyping: Boolean(opts?.liveTyping),
          allServers: Boolean(opts?.allServers),
        });
      } else {
        const now = Date.now();
        setLocalAnnouncementPreview({
          id: `local-${now}`,
          text: cleaned,
          sender: 'raed020160',
          ts: now,
          expiresAt: now + (opts?.liveTyping ? 60_000 : 30_000),
          liveTyping: Boolean(opts?.liveTyping),
        });
      }
    },
    [adminToken, party.connected]
  );

  const handleClearServerAnnouncement = useCallback(
    (allServers?: boolean) => {
      setLocalAnnouncementPreview(null);
      if (party.connected && onlineClientRef.current?.isConnected() && adminToken) {
        onlineClientRef.current.sendModerate(adminToken, 'clear-broadcast', {
          allServers: Boolean(allServers),
        });
      }
    },
    [adminToken, party.connected]
  );

  const handleRunEventCommand = useCallback(
    async (rawCmd: string): Promise<{ ok: boolean; message: string }> => {
      if (!isOwnerUser) {
        return { ok: false, message: 'Only raed020160 can start server events.' };
      }
      const parsed = parseOwnerEventCommand(rawCmd);
      if (parsed.kind === 'help') {
        return {
          ok: true,
          message:
            'Usage: /event <name> [my|all] · Events: vip-convoy, hungerstation-surge, double-tips, turbo-kitchen, patience-boost, mystery-critic, rush-shift, random, stop',
        };
      }
      if (parsed.kind === 'invalid') {
        engineRef.current?.notifyToast(parsed.error);
        return { ok: false, message: parsed.error };
      }

      const { eventId, label, scope } = parsed;

      if (scope === 'all') {
        if (!adminToken) {
          const msg = 'Sign in to Owner Admin (Shift+A) first to trigger events on every server.';
          engineRef.current?.notifyToast(msg);
          return { ok: false, message: msg };
        }
        try {
          const res = await fetch('/api/admin/event', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
              eventId,
              scope: 'all',
              roomCode: party.roomCode,
            }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            label?: string;
            roomsAffected?: number;
            error?: string;
          };
          if (!res.ok || !data.ok) {
            const errMsg = data.error || 'Failed to start event across every server.';
            engineRef.current?.notifyToast(errMsg);
            return { ok: false, message: errMsg };
          }
          if (!party.connected) {
            engineRef.current?.triggerEventById(eventId, 'raed020160', 'all');
          }
          const count = typeof data.roomsAffected === 'number' ? data.roomsAffected : 0;
          const resolvedLabel = data.label || label;
          const msg =
            eventId === 'stop'
              ? `Stopped active event on every server (${count} room${count === 1 ? '' : 's'}).`
              : `Started ${resolvedLabel} on every server (${count} room${count === 1 ? '' : 's'})!`;
          if (hud.phase !== 'playing') {
            engineRef.current?.notifyToast(msg);
          }
          return { ok: true, message: msg };
        } catch {
          const msg = 'Network error starting event across every server.';
          engineRef.current?.notifyToast(msg);
          return { ok: false, message: msg };
        }
      }

      if (party.connected && onlineClientRef.current?.isConnected()) {
        if (!adminToken) {
          const msg = 'Sign in to Owner Admin (Shift+A) first to trigger events in an online server.';
          engineRef.current?.notifyToast(msg);
          return { ok: false, message: msg };
        }
        onlineClientRef.current.sendModerate(adminToken, 'start-event', {
          message: eventId,
          reason: 'my',
          allServers: false,
        });
        const msg =
          eventId === 'stop'
            ? 'Stopped active event on this server.'
            : `Started ${label} on this server!`;
        if (hud.phase !== 'playing') {
          engineRef.current?.notifyToast(msg);
        }
        return { ok: true, message: msg };
      }

      engineRef.current?.triggerEventById(eventId, 'raed020160', 'my');
      const msg =
        eventId === 'stop'
          ? 'Stopped active event on your server.'
          : `Started ${label} on your server!`;
      if (hud.phase !== 'playing') {
        engineRef.current?.notifyToast(msg);
      }
      return { ok: true, message: msg };
    },
    [adminToken, hud.phase, isOwnerUser, party.connected, party.roomCode]
  );

  const handleRunGlobalAbuse = useCallback(
    async (opts: {
      abuseAction: string;
      scope?: 'my' | 'all';
      targetScope?: 'others' | 'all';
      message?: string;
      liveTyping?: boolean;
      amount?: number;
      count?: number;
      item?: string;
    }): Promise<{ ok: boolean; message: string }> => {
      if (!isOwnerUser || !adminToken) {
        return { ok: false, message: 'Sign in as Owner Admin (raed020160) first.' };
      }
      const scope = opts.scope ?? 'all';
      const targetScope = opts.targetScope ?? 'all';

      try {
        const res = await fetch('/api/admin/abuse', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            abuseAction: opts.abuseAction,
            scope,
            targetScope,
            roomCode: party.roomCode,
            clientId: getClientId(),
            message: opts.message,
            liveTyping: Boolean(opts.liveTyping),
            amount: opts.amount,
            count: opts.count,
            item: opts.item,
          }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          label?: string;
          roomsAffected?: number;
          peersAffected?: number;
          error?: string;
        } | null;

        if (!res.ok || !data?.ok) {
          return { ok: false, message: data?.error || 'Admin Abuse request failed.' };
        }

        // If the owner is playing solo / not connected to a party room, reflect the command locally too.
        if (!party.connected) {
          if (opts.abuseAction === 'announce-live' && opts.message) {
            const now = Date.now();
            setLocalAnnouncementPreview({
              id: `local-${now}`,
              text: opts.message.trim().slice(0, 180),
              sender: 'raed020160',
              ts: now,
              expiresAt: now + (opts.liveTyping ? 60_000 : 35_000),
              liveTyping: Boolean(opts.liveTyping),
            });
          } else if (opts.abuseAction === 'clear-announce') {
            setLocalAnnouncementPreview(null);
          } else if (opts.abuseAction === 'give-credits' && targetScope === 'all') {
            engineRef.current?.grantAdminAbuseCredits(opts.amount ?? 500);
          } else if (opts.abuseAction === 'give-coupon-25' && targetScope === 'all') {
            engineRef.current?.grantAdminAbuseCoupon25(opts.count ?? opts.amount ?? 1);
          } else if (opts.abuseAction === 'give-item' && targetScope === 'all' && opts.item) {
            engineRef.current?.grantItemFromAdmin(opts.item as HandItemType);
          } else if (
            opts.abuseAction !== 'give-credits' &&
            opts.abuseAction !== 'give-coupon-25' &&
            opts.abuseAction !== 'give-item' &&
            opts.abuseAction !== 'fly-all' &&
            opts.abuseAction !== 'speed-all' &&
            opts.abuseAction !== 'send-all-plaza' &&
            opts.abuseAction !== 'clear-chat'
          ) {
            engineRef.current?.applyServerAbuse({
              action: opts.abuseAction,
              startedBy: 'raed020160',
              scope,
              amount: opts.amount,
              count: opts.count,
              item: opts.item,
            });
          }
        }

        const rooms = data.roomsAffected ?? 0;
        const peers = data.peersAffected ?? 0;
        return {
          ok: true,
          message: `${data.label || opts.abuseAction} -> ${rooms} server(s) · ${peers} player(s)`,
        };
      } catch {
        return { ok: false, message: 'Network error sending Admin Abuse.' };
      }
    },
    [adminToken, isOwnerUser, party.connected, party.roomCode]
  );

  useEffect(() => {
    const ann = party.announcement;
    if (!ann || ann.liveTyping) return;
    const key = ann.id || `${ann.ts}:${ann.text}`;
    if (lastAnnouncedIdRef.current !== key) {
      lastAnnouncedIdRef.current = key;
      soundEngine.playReadyDing(0.8);
    }
  }, [party.announcement]);

  const handleSendChat = useCallback((text: string) => {
    onlineClientRef.current?.sendChat(text);
  }, []);

  const t = UI_TEXT[lang];
  const stationLabels = STATION_LABELS[lang];

  const sendRemoteAction = (input: CastRemoteInput) => {
    castClientRef.current?.sendRemoteInput(input);
  };

  if (remoteCastCode) {
    const remoteHud = remoteSession?.sharedState;
    const isAr = lang === 'ar';
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex min-h-[100dvh] w-screen flex-col justify-between bg-zinc-950 p-4 text-zinc-100 select-none"
      >
        {/* Top TV Sync Header */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/12 bg-zinc-900/90 px-4 py-3 shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-300 shrink-0">
              <Smartphone className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <span>{isAr ? 'ريموت البث اللاسلكي' : 'Wireless TV Controller'}</span>
                <span className="font-mono-tabular rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                  {remoteCastCode}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                {remoteSession?.receiverConnected
                  ? isAr
                    ? `متصل بشاشة التلفاز (${remoteSession.hostName})`
                    : `Connected to TV (${remoteSession.hostName})`
                  : isAr
                    ? 'جاري انتظار شاشة التلفاز...'
                    : 'Waiting for TV screen...'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRemoteCastCode(null)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
          >
            <X className="h-3.5 w-3.5" />
            <span>{isAr ? 'خروج' : 'Exit'}</span>
          </button>
        </div>

        {/* Live TV Telemetry Card */}
        <div className="my-3 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-zinc-900/70 p-3 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">
              {isAr ? 'الوردية' : 'Shift'}
            </div>
            <div className="font-mono-tabular text-sm font-bold text-white">
              {remoteHud?.shiftNumber ?? 1}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">
              {isAr ? 'الرصيد' : 'Balance'}
            </div>
            <div className="font-mono-tabular text-sm font-bold text-emerald-400">
              {Math.round(remoteHud?.money ?? 0)} SAR
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">
              {isAr ? 'الطلبات' : 'Served'}
            </div>
            <div className="font-mono-tabular text-sm font-bold text-amber-300">
              {remoteHud?.shiftOrdersServed ?? 0}
            </div>
          </div>
        </div>

        {/* Station Quick Jumps */}
        <div className="grid grid-cols-4 gap-1.5">
          {(
            ['counter', 'grill', 'fryer', 'prep', 'drinks', 'storefront', 'loft', 'storage'] as StationId[]
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => sendRemoteAction({ station: st })}
              className="rounded-xl border border-white/10 bg-zinc-900 px-2 py-2.5 text-[11px] font-semibold text-zinc-200 active:bg-red-600 active:text-white"
            >
              {stationLabels[st]}
            </button>
          ))}
        </div>

        {/* Wireless D-Pad & Action Buttons */}
        <div className="my-3 grid grid-cols-2 gap-3">
          {/* Movement Pad */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-zinc-900/80 p-3">
            <div />
            <button
              type="button"
              onPointerDown={() => sendRemoteAction({ moveX: 0, moveZ: 1 })}
              onPointerUp={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              onPointerLeave={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              className="flex h-12 items-center justify-center rounded-xl bg-zinc-800 active:bg-red-600"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => sendRemoteAction({ moveX: -1, moveZ: 0 })}
              onPointerUp={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              onPointerLeave={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              className="flex h-12 items-center justify-center rounded-xl bg-zinc-800 active:bg-red-600 font-bold"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => sendRemoteAction({ turn180: true })}
              className="flex h-12 items-center justify-center rounded-xl bg-zinc-800/70 active:bg-amber-500 text-xs font-bold"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => sendRemoteAction({ moveX: 1, moveZ: 0 })}
              onPointerUp={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              onPointerLeave={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              className="flex h-12 items-center justify-center rounded-xl bg-zinc-800 active:bg-red-600 font-bold"
            >
              ▶
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => sendRemoteAction({ moveX: 0, moveZ: -1 })}
              onPointerUp={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              onPointerLeave={() => sendRemoteAction({ moveX: 0, moveZ: 0 })}
              className="flex h-12 items-center justify-center rounded-xl bg-zinc-800 active:bg-red-600"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <div />
          </div>

          {/* Action Cluster */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => sendRemoteAction({ interact: true })}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 text-sm font-bold text-white shadow-lg active:scale-95"
            >
              <Hand className="h-5 w-5" />
              <span>{t.interactBtn}</span>
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => sendRemoteAction({ acceptNext: true })}
                className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600/90 py-2.5 text-xs font-bold text-white active:bg-emerald-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{t.accept}</span>
              </button>
              <button
                type="button"
                onClick={() => sendRemoteAction({ dispatchOrder: true })}
                className="flex items-center justify-center gap-1 rounded-xl bg-sky-600/90 py-2.5 text-xs font-bold text-white active:bg-sky-500"
              >
                <Radio className="h-3.5 w-3.5" />
                <span>{t.dispatch}</span>
              </button>
              <button
                type="button"
                onClick={() => sendRemoteAction({ jump: true })}
                className="flex items-center justify-center gap-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-100 active:bg-zinc-700"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>{t.jumpBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => sendRemoteAction({ sprint: true })}
                className="flex items-center justify-center gap-1 rounded-xl bg-zinc-800 py-2.5 text-xs font-semibold text-amber-300 active:bg-zinc-700"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{t.sprintShort}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Remote Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => sendRemoteAction({ startShift: true })}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white active:bg-emerald-500"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>{isAr ? 'بدء الوردية على التلفاز' : 'Start Shift on TV'}</span>
          </button>
          <button
            type="button"
            onClick={() => sendRemoteAction({ toggleAfk: true })}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 py-2.5 text-xs font-bold text-amber-200 active:bg-amber-500/30"
          >
            <Coffee className="h-4 w-4" />
            <span>{t.afkBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  const activeTopAnnouncement = party.connected ? party.announcement : localAnnouncementPreview;
  const activeVersionMeta = getPlayableVersionMeta(versionTravelState.activeVersion);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-zinc-950">
      {/* Top-of-Screen Live Server Announcement Banner (from raed020160) */}
      <ServerAnnouncementBanner
        announcement={activeTopAnnouncement}
        lang={lang}
        isOwner={isOwnerUser}
        isLocalPreview={!party.connected && Boolean(localAnnouncementPreview)}
        onClearAll={
          isOwnerUser ? () => handleClearServerAnnouncement(false) : undefined
        }
      />

      {/* Isolated WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        className={`h-full w-full transition-[filter] duration-500 ${activeVersionMeta.retroFilterClass}`}
      />

      {/* Sibling React HUD & Shift Modal */}
      <GameHUD
        hud={hud}
        party={party}
        playerName={playerName}
        profilePicUrl={profilePicUrl}
        lang={lang}
        muted={muted}
        musicEnabled={musicEnabled}
        onSendChat={handleSendChat}
        onToggleLang={handleToggleLang}
        onChangeLang={handleChangeLang}
        onOpenLanguagePicker={() => setShowLanguagePicker(true)}
        onOpenAccountModal={() => handleOpenAccountModal('account')}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
        onJumpStation={handleJumpStation}
        onTogglePointerLock={handleTogglePointerLock}
        onToggleFreeCam={handleToggleFreeCam}
        onToggleSprint={() => engineRef.current?.toggleSprint()}
        onJump={() => engineRef.current?.triggerJump()}
        onToggleCrouch={() => engineRef.current?.toggleCrouch()}
        onQuickTurn={() => engineRef.current?.quickTurn180()}
        onToggleZoom={() => engineRef.current?.toggleFocusZoom()}
        onDiscardHeld={handleDiscardHeld}
        onAddIngredient={handleAddIngredient}
        onPlateOrder={handlePlateOrder}
        onClearAssembly={handleClearAssembly}
        onInteractGrillSlot={handleInteractGrillSlot}
        onInteractFryerSlot={handleInteractFryerSlot}
        onPourDrink={handlePourDrink}
        onAcceptNextOrder={handleAcceptNextOrder}
        onServeWalkIn={handleServeWalkIn}
        onDispatchNextOnline={handleDispatchNextOnline}
        onTriggerOnlineOrder={handleTriggerOnlineOrder}
        onToggleOnlineOrders={handleToggleOnlineOrders}
        onDispatchOnlineOrder={handleDispatchOnlineOrder}
        onAcceptCustomer={handleAcceptCustomer}
        onDeclineCustomer={handleDeclineCustomer}
        onAcceptOnlineOrder={handleAcceptOnlineOrder}
        onDeclineOnlineOrder={handleDeclineOnlineOrder}
        onSkipTutorial={handleSkipTutorial}
        onFinishTutorial={handleFinishTutorial}
        onShowGuide={() => setShowGuide(true)}
        onOrderSupplyClick={() => setShowSupplies(true)}
        onOpenUpgrades={() => setShowUpgrades(true)}
        onOpenCouponClaim={() => setShowCouponClaim(true)}
        onOpenKidsMealCard={() => setShowKidsMealCard(true)}
        onOpenBurger100Card={() => setShowBurger100Card(true)}
        onMobileMove={handleMobileMove}
        onMobileInteract={handleMobileInteract}
        onHireWorker={handleHireWorker}
        onUpgradeWorker={handleUpgradeWorker}
        onBoostWorkerEnergy={handleBoostWorkerEnergy}
        onCycleWorkerSchedule={handleCycleWorkerSchedule}
        showAdminControls={isOwnerUser}
        onOpenAdmin={() => setShowAdmin(true)}
        showStaffAdminControls={false}
        onOpenStaffAdmin={() => setShowStaffAdmin(false)}
        onToggleOmniTool={() => engineRef.current?.toggleOmniTool()}
        onSetOmniToolMode={(mode: OmniToolMode) => engineRef.current?.setOmniToolMode(mode)}
        onSetOmniToolSpawnKind={(kind: OmniToolSpawnKind) =>
          engineRef.current?.setOmniToolSpawnKind(kind)
        }
        onAdjustOmniToolDistance={(delta: number) =>
          engineRef.current?.adjustOmniToolDistance(delta)
        }
        onUndoOmniTool={() => engineRef.current?.undoOmniTool()}
        onResetOmniToolWorld={() => engineRef.current?.resetOmniToolWorld()}
        onOpenReport={() => setShowReport(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenAnnouncements={() => setShowAnnouncements(true)}
        announcementCount={announcements.length}
        onOpenUpdates={handleOpenUpdatesNotes}
        onOpenController={() => setShowController(true)}
        uniformColor={uniformColor}
        pantsColor={pantsColor}
        playerRole={playerRole}
        carConfig={carConfig}
        bikeConfig={bikeConfig}
        onOpenUniform={() => setShowUniform(true)}
        onOpenCarCustomize={() => setShowCarCustomize(true)}
        onOpenBikeCustomize={() => setShowBikeCustomize(true)}
        onOpenBossDesk={() => setShowBossDesk(true)}
        onOpenCompetitors={(focusId) => {
          setFocusedCompetitorId(focusId);
          setShowCompetitors(true);
        }}
        onOrderNeighborItem={(restaurantId, itemId) =>
          engineRef.current?.orderFromNeighborRestaurant(restaurantId, itemId) ?? {
            ok: false,
          }
        }
        onOpenSettings={() => setShowSettings(true)}
        onOpenFriends={() => setShowFriends(true)}
        friendsAlertCount={friendsAlertCount}
        onOpenCast={() => setShowCast(true)}
        onShowQr={() => setShowQr(true)}
        showGmailControl={canUseGmail}
        onOpenGmail={() => {
          if (canUseGmail) setShowGmail(true);
        }}
        onToggleAfk={() => engineRef.current?.toggleAfkMode()}
        onRollDailyChallenge={() => engineRef.current?.rollDailyChallenge(true)}
        onEndUnlimitedShift={handleEndUnlimitedShift}
        onBoardBlueCar={() => engineRef.current?.enterBlueCarFromProximity()}
        onEnterDrivingCar={() => engineRef.current?.enterDrivingCar()}
        onExitDrivingCar={() => engineRef.current?.exitDrivingCar()}
        onToggleCarHeadlights={() => engineRef.current?.toggleCarHeadlights()}
        onHonkCarHorn={() => engineRef.current?.honkCarHorn()}
        onEnterRidingBike={() => {
          savePlayerRole('delivery');
          setPlayerRole('delivery');
          engineRef.current?.enterRidingBike();
        }}
        onExitRidingBike={() => engineRef.current?.exitRidingBike()}
        onToggleBikeHeadlights={() => engineRef.current?.toggleBikeHeadlights()}
        onHonkBikeHorn={() => engineRef.current?.honkBikeHorn()}
        onBecomeDeliveryRider={() => {
          savePlayerRole('delivery');
          setPlayerRole('delivery');
          engineRef.current?.becomeDeliveryRider();
        }}
        onSleepInBed={() => engineRef.current?.startSleepInBedroom()}
        onArriveStartShift={() => engineRef.current?.arriveAndStartNextShift()}
        onAnasInspectionFastForward={() => engineRef.current?.toggleAnasInspectionFastForward()}
        onAnasInspectionDismiss={() => engineRef.current?.dismissAnasInspectionVerdict()}
        gameSettings={gameSettings}
        onToggleThirdPerson={() => engineRef.current?.toggleThirdPersonCam()}
        onToggleFlashlight={() => engineRef.current?.toggleFlashlight()}
        onToggleCruiseWalk={() => engineRef.current?.toggleCruiseWalk()}
        onTriggerEmote={() => engineRef.current?.triggerEmote()}
        onQuickAccept={() => engineRef.current?.quickAcceptNextOrder()}
        onQuickServe={() => engineRef.current?.quickServeOrDispatch()}
        onSmartStation={() => engineRef.current?.jumpToNextPendingStation()}
        consoleModeActive={consoleModeActive}
        consolePromptStyle={resolvedConsolePromptStyle}
        onOpenConsoleHub={() => setShowConsolePlay(true)}
        onOpenConsoleMenu={() => setShowConsoleMenu(true)}
        hasAdminToken={Boolean(adminToken)}
        onAdminTokenChange={setAdminToken}
        onSendServerAnnouncement={handleSendServerAnnouncement}
        onClearServerAnnouncement={handleClearServerAnnouncement}
        onRunEventCommand={handleRunEventCommand}
        voice={voice}
        onJoinVoice={handleJoinVoice}
        onLeaveVoice={handleLeaveVoice}
        onToggleVoiceMute={handleToggleVoiceMute}
        onToggleVoiceDeafen={handleToggleVoiceDeafen}
        onSetVoicePushToTalk={handleSetVoicePushToTalk}
        onSetVoicePttActive={handleSetVoicePttActive}
        onSelectVoiceDevice={handleSelectVoiceDevice}
        onToggleVoicePeerMute={handleToggleVoicePeerMute}
        onSetVoicePeerVolume={handleSetVoicePeerVolume}
        onTriggerSheruFarewell={() => engineRef.current?.triggerSheruFarewellCutscene(true)}
        versionTravelState={versionTravelState}
        versionRemainingMs={versionRemainingMs}
        unlimitedVersionTravel={hasUnlimitedVersionTravel}
        onOpenVersionSwitcher={handleOpenVersionSwitcher}
      />

      {!showLoading && (
        <ShiftModal
          hud={hud}
          lang={lang}
          festivalTheme={gameSettings.festivalTheme}
          showGuideOnly={showGuide}
          playerName={playerName}
          usernameLocked={usernameLocked}
          usernameSaving={usernameSaving}
          usernameError={usernameError}
          usernameAvailability={usernameAvailability}
          isOwnerAdmin={isOwnerUser}
          isStaffAdmin={false}
          party={party}
          initialJoinCode={pendingInviteCode}
          onPlayerNameChange={handlePlayerNameChange}
          onSaveUsername={handleSaveUsername}
          onJoinPublic={handleJoinPublic}
          onCreateParty={handleCreateParty}
          onJoinPartyCode={handleJoinPartyCode}
          onLeaveParty={handleLeaveParty}
          onToggleLang={handleToggleLang}
          onChangeLang={handleChangeLang}
          onOpenLanguagePicker={() => setShowLanguagePicker(true)}
          profilePicUrl={profilePicUrl}
          accountUsername={activeAccount?.username ?? null}
          onOpenAccountModal={handleOpenAccountModal}
          onOpenReport={() => setShowReport(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenAnnouncements={() => setShowAnnouncements(true)}
          announcements={announcements}
          onOpenUpdates={handleOpenUpdatesNotes}
          versionTravelState={versionTravelState}
          versionRemainingMs={versionRemainingMs}
          unlimitedVersionTravel={hasUnlimitedVersionTravel}
          onOpenVersionSwitcher={handleOpenVersionSwitcher}
          onSelectGameVersion={handleSelectGameVersion}
          onOpenAdmin={() => setShowAdmin(true)}
          onOpenStaffAdmin={() => setShowStaffAdmin(true)}
          onOpenController={() => setShowController(true)}
          consoleModeActive={consoleModeActive}
          onOpenConsoleHub={() => setShowConsolePlay(true)}
          onOpenVirtualKeyboard={(opts) =>
            setVirtualKeyboard({
              label: opts.label,
              initialValue: opts.initialValue,
              maxLength: opts.maxLength,
              uppercaseOnly: Boolean(opts.uppercaseOnly),
              onCommit: opts.onCommit,
            })
          }
          uniformColor={uniformColor}
          pantsColor={pantsColor}
          playerRole={playerRole}
          carConfig={carConfig}
          bikeConfig={bikeConfig}
          isOnlineNetwork={isOnlineNetwork}
          onOpenUniform={() => setShowUniform(true)}
          onOpenCarCustomize={() => setShowCarCustomize(true)}
          onOpenBikeCustomize={() => setShowBikeCustomize(true)}
          onOpenCompetitors={() => {
            setFocusedCompetitorId(undefined);
            setShowCompetitors(true);
          }}
          onOpenSettings={() => setShowSettings(true)}
          onOpenFriends={() => setShowFriends(true)}
          friendsAlertCount={friendsAlertCount}
          onOpenCast={() => setShowCast(true)}
          onShowQr={() => setShowQr(true)}
          showGmailControl={canUseGmail}
          onOpenGmail={() => {
            if (canUseGmail) setShowGmail(true);
          }}
          onCloseGuide={() => setShowGuide(false)}
          onRedeemCreditPerk={(perkId: CreditPerkId) =>
            engineRef.current?.redeemCreditsPerk(perkId) ?? false
          }
          onBuyCreditsWithMoney={(packs = 1) =>
            engineRef.current?.buyCreditsWithMoney(packs) ?? false
          }
          onOpenCouponClaim={() => setShowCouponClaim(true)}
          onOpenKidsMealCard={() => setShowKidsMealCard(true)}
          onOpenBurger100Card={() => setShowBurger100Card(true)}
          onTriggerSheruFarewell={() => engineRef.current?.triggerSheruFarewellCutscene(true)}
          shiftEndMode={gameSettings.shiftEndMode ?? 'drive-home'}
          onStartShift={handleStartShift}
          onStartDriveToWork={handleStartDriveToWork}
        />
      )}

      <SupplyModal
        open={showSupplies}
        lang={lang}
        money={hud.money}
        stock={hud.stock}
        credits={hud.careerStats.credits ?? 0}
        coupons25={hud.careerStats.coupons25 ?? 0}
        couponCodes={hud.careerStats.coupon25Codes ?? []}
        claimedCount={hud.careerStats.claimedCoupons?.length ?? 0}
        onOrderPack={handleOrderSupply}
        onBuyCreditsWithMoney={(packs = 1) =>
          engineRef.current?.buyCreditsWithMoney(packs) ?? false
        }
        onOpenClaimModal={() => setShowCouponClaim(true)}
        onClose={() => setShowSupplies(false)}
      />

      <StatsUpgradesModal
        open={showUpgrades}
        lang={lang}
        money={hud.money}
        statUpgrades={hud.careerStats.statUpgrades ?? {}}
        onUpgrade={(id) => engineRef.current?.upgradeStat(id) ?? false}
        onClose={() => setShowUpgrades(false)}
      />

      <CouponClaimModal
        open={showCouponClaim}
        lang={lang}
        playerName={playerName}
        careerStats={hud.careerStats}
        onClaimCoupon={() => engineRef.current?.claimOfficialCoupon() ?? null}
        onClose={() => setShowCouponClaim(false)}
      />

      <KidsMealCardModal
        open={showKidsMealCard}
        lang={lang}
        playerName={playerName}
        careerStats={hud.careerStats}
        onClose={() => setShowKidsMealCard(false)}
      />

      <Burger100CouponModal
        open={showBurger100Card}
        lang={lang}
        playerName={playerName}
        careerStats={hud.careerStats}
        soloBurgersThisRun={hud.soloBurgersServedThisRun ?? 0}
        onClose={() => setShowBurger100Card(false)}
      />

      <ReportModal
        open={showReport}
        lang={lang}
        shiftNumber={hud.shiftNumber}
        activeStation={hud.activeStation}
        careerStats={hud.careerStats}
        onOpenCouponClaim={() => setShowCouponClaim(true)}
        onOpenBurger100Card={() => setShowBurger100Card(true)}
        onClose={() => setShowReport(false)}
      />

      <LeaderboardModal
        open={showLeaderboard}
        lang={lang}
        playerName={playerName}
        careerStats={hud.careerStats}
        onClose={() => setShowLeaderboard(false)}
      />

      <AnnouncementsModal
        open={showAnnouncements}
        lang={lang}
        playerName={playerName}
        adminToken={adminToken}
        announcements={announcements}
        onAnnouncementsChange={setAnnouncements}
        onOpenAdmin={() => setShowAdmin(true)}
        onClose={() => setShowAnnouncements(false)}
      />

      <UpdateLogModal
        open={showUpdates}
        lang={lang}
        initialTab={updateLogTab}
        versionTravelState={versionTravelState}
        versionRemainingMs={versionRemainingMs}
        unlimitedVersionTravel={hasUnlimitedVersionTravel}
        onSelectGameVersion={handleSelectGameVersion}
        onClose={() => setShowUpdates(false)}
      />

      <ControllerModal
        open={showController}
        lang={lang}
        settings={controllerSettings}
        onChangeSettings={setControllerSettings}
        onTestRumble={() => engineRef.current?.testControllerRumble()}
        onOpenConsoleHub={() => setShowConsolePlay(true)}
        onClose={() => setShowController(false)}
      />

      <UniformModal
        open={showUniform}
        lang={lang}
        playerName={playerName}
        uniformColor={uniformColor}
        pantsColor={pantsColor}
        role={playerRole}
        apronStyle={apronStyle}
        capStyle={capStyle}
        customClothesId={customClothesId}
        customClothesDataUrl={customClothesDataUrl}
        drawnAvatarFace={drawnAvatarFace}
        drawnAvatarBody={drawnAvatarBody}
        party={party}
        onSelectColor={handleChangeUniformColor}
        onSelectPantsColor={handleChangePantsColor}
        onSelectRole={handleChangePlayerRole}
        onSelectApronStyle={handleChangeApronStyle}
        onSelectCapStyle={handleChangeCapStyle}
        onSelectCustomClothes={handleSelectCustomClothes}
        onApplyDrawnAvatar={handleApplyDrawnAvatar}
        onEquipStaffUniformSet={handleEquipStaffUniformSet}
        onEquipOwnerRoyalSet={handleEquipOwnerRoyalSet}
        onEquipSheruCrewSet={handleEquipSheruCrewSet}
        onSaveWardrobeProfilePic={handleSaveProfilePic}
        onClose={() => setShowUniform(false)}
      />

      <CarCustomizeModal
        open={showCarCustomize}
        lang={lang}
        config={carConfig}
        onChangeConfig={handleChangeCarConfig}
        onReset={handleResetCarConfig}
        onClose={() => setShowCarCustomize(false)}
      />

      <BikeCustomizeModal
        open={showBikeCustomize}
        lang={lang}
        config={bikeConfig}
        onChangeConfig={handleChangeBikeConfig}
        onReset={handleResetBikeConfig}
        onRideBike={() => {
          savePlayerRole('delivery');
          setPlayerRole('delivery');
          setShowBikeCustomize(false);
          engineRef.current?.becomeDeliveryRider();
        }}
        onClose={() => setShowBikeCustomize(false)}
      />

      <BossModal
        open={showBossDesk}
        lang={lang}
        hud={hud}
        onUnlockBoss={() => engineRef.current?.unlockBossMode() ?? false}
        onBossCommand={(action: BossCommandAction) =>
          engineRef.current?.applyBossCommand(action)
        }
        onClose={() => setShowBossDesk(false)}
      />

      <CompetitorsModal
        open={showCompetitors}
        lang={lang}
        hud={hud}
        focusedId={focusedCompetitorId}
        onSelectFocus={setFocusedCompetitorId}
        onVisitRestaurant={(restaurantId) =>
          engineRef.current?.visitRestaurantEntrance(restaurantId)
        }
        onOrderItem={(restaurantId, itemId) =>
          engineRef.current?.orderFromNeighborRestaurant(restaurantId, itemId) ?? {
            ok: false,
          }
        }
        onClose={() => setShowCompetitors(false)}
      />

      <SheruBhaiModal
        event={hud.sheruBhaiEvent ?? null}
        lang={lang}
        onSkipCutscene={() => engineRef.current?.skipSheruBhaiCutscene()}
        onAcceptDeal={() => engineRef.current?.acceptSheruBhaiDeal()}
        onDeclineDeal={() => engineRef.current?.declineSheruBhaiDeal()}
      />

      <SettingsModal
        open={showSettings}
        lang={lang}
        masterVolume={masterVolume}
        muted={muted}
        musicEnabled={musicEnabled}
        kitchenAmbienceEnabled={kitchenAmbienceEnabled}
        uniformColor={uniformColor}
        graphicsQuality={hud.graphicsQuality ?? loadGraphicsQuality()}
        gameSettings={gameSettings}
        showGmail={canUseGmail}
        sheruDeparted={Boolean(hud.sheruDeparted)}
        onChangeMasterVolume={handleChangeMasterVolume}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
        onToggleKitchenAmbience={handleToggleKitchenAmbience}
        onChangeGraphicsQuality={handleChangeGraphicsQuality}
        onChangeGameSettings={handleChangeGameSettings}
        onResetGameSettings={handleResetGameSettings}
        onChangeLang={handleChangeLang}
        onOpenLanguagePicker={() => setShowLanguagePicker(true)}
        onOpenUniform={() => setShowUniform(true)}
        onOpenCarCustomize={() => setShowCarCustomize(true)}
        onOpenBikeCustomize={() => setShowBikeCustomize(true)}
        onOpenController={() => setShowController(true)}
        onOpenCast={() => setShowCast(true)}
        onOpenFriends={() => setShowFriends(true)}
        onOpenConsoleHub={() => setShowConsolePlay(true)}
        onOpenGmail={() => {
          if (canUseGmail) setShowGmail(true);
        }}
        onClose={() => setShowSettings(false)}
      />

      <FriendsModal
        open={showFriends}
        lang={lang}
        playerName={playerName}
        currentRoomCode={party.connected && party.isPrivateParty ? party.roomCode : null}
        allowInvites={gameSettings.allowFriendInvites ?? true}
        state={friendsState}
        onRefresh={() => void syncFriendsPresence()}
        onStateChange={setFriendsState}
        onInviteFriend={handleInviteFriend}
        onAcceptInvite={handleAcceptInvite}
        onDeclineInvite={handleDeclineInvite}
        onOpenSettings={() => setShowSettings(true)}
        onClose={() => setShowFriends(false)}
      />

      {topIncomingInvite && !showFriends && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 rounded-xl border border-emerald-400/60 bg-slate-950/95 px-4 py-2.5 shadow-[0_14px_40px_rgba(16,185,129,0.28)] max-w-[94vw]"
        >
          <Users className="h-4 w-4 text-emerald-400 shrink-0" />
          <div className="min-w-0 text-xs">
            <div className="font-bold text-white truncate">
              {lang === 'ar'
                ? `${topIncomingInvite.fromName} يدعوك للبارتي!`
                : `${topIncomingInvite.fromName} invited you to join!`}
            </div>
            <div className="text-[10px] text-emerald-300 font-mono-tabular">
              {topIncomingInvite.roomCode}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleAcceptInvite(topIncomingInvite)}
            className="rounded-lg bg-emerald-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-300 shrink-0"
          >
            {lang === 'ar' ? 'انضمام' : 'Join'}
          </button>
          <button
            type="button"
            onClick={() => void handleDeclineInvite(topIncomingInvite)}
            aria-label={lang === 'ar' ? 'تجاهل' : 'Decline'}
            className="rounded-lg border border-white/15 bg-zinc-800 p-1 text-zinc-300 hover:bg-zinc-700 shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <LanguagePickerModal
        open={showLanguagePicker}
        currentLang={lang}
        onSelectLang={(nextLang) => {
          handleChangeLang(nextLang);
        }}
        onClose={() => setShowLanguagePicker(false)}
      />

      <AccountProfileModal
        open={showAccountModal}
        lang={lang}
        playerName={playerName}
        accountToken={accountToken}
        activeAccount={activeAccount}
        profilePicUrl={profilePicUrl}
        uniformColor={uniformColor}
        pantsColor={pantsColor}
        playerRole={playerRole}
        apronStyle={apronStyle}
        capStyle={capStyle}
        customClothesId={customClothesId}
        customClothesDataUrl={customClothesDataUrl}
        drawnAvatarFace={drawnAvatarFace}
        drawnAvatarBody={drawnAvatarBody}
        onRegisterAccount={handleRegisterAccount}
        onLoginAccount={handleLoginAccount}
        onLogoutAccount={handleLogoutAccount}
        onSaveProfilePic={handleSaveProfilePic}
        onOpenUniform={() => setShowUniform(true)}
        onClose={() => setShowAccountModal(false)}
        initialTab={accountModalInitialTab}
      />

      <CastModal
        open={showCast}
        lang={lang}
        hostName={playerName}
        partyRoomCode={party.isPrivateParty ? party.roomCode : null}
        castSession={castSession}
        autoPilotOnDisconnect={autoPilotOnDisconnect}
        isTvReceiverMode={Boolean(tvCastCode)}
        getSharedState={() => engineRef.current?.getSharedStatePayload() ?? null}
        onSessionStarted={(session) => setCastSession(session)}
        onStopCast={() => {
          setCastSession(null);
          setTvCastCode(null);
        }}
        onToggleAutoPilot={(next) => setAutoPilotOnDisconnect(next)}
        onEnterTvReceiverMode={(code) => {
          setTvCastCode(code);
          setShowCast(false);
        }}
        onClose={() => setShowCast(false)}
      />

      <GmailModal
        open={showGmail && canUseGmail}
        lang={lang}
        hud={hud}
        party={party}
        playerName={playerName}
        onClose={() => setShowGmail(false)}
      />

      <AdminModal
        open={showAdmin}
        lang={lang}
        token={adminToken}
        hud={hud}
        party={party}
        onTokenChange={setAdminToken}
        onExecuteCommand={handleExecuteAdminCommand}
        onToggleOmniTool={() => engineRef.current?.toggleOmniTool()}
        onSetOmniToolMode={(mode: OmniToolMode) => engineRef.current?.setOmniToolMode(mode)}
        onSetOmniToolSpawnKind={(kind: OmniToolSpawnKind) =>
          engineRef.current?.setOmniToolSpawnKind(kind)
        }
        onUndoOmniTool={() => engineRef.current?.undoOmniTool()}
        onResetOmniToolWorld={() => engineRef.current?.resetOmniToolWorld()}
        onModeratePlayer={handleModeratePlayer}
        onRunEventCommand={handleRunEventCommand}
        onRunGlobalAbuse={handleRunGlobalAbuse}
        onAnnouncementsChange={setAnnouncements}
        onCustomClothesChange={() => {
          void refreshApprovedCustomClothes();
        }}
        onClose={() => setShowAdmin(false)}
      />

      <StaffAdminModal
        open={false}
        lang={lang}
        token={staffAdminToken}
        hud={hud}
        onExecuteCommand={handleExecuteStaffAdminCommand}
        onRevoked={() => {
          setStaffAdminToken(null);
          setShowStaffAdmin(false);
        }}
        onClose={() => setShowStaffAdmin(false)}
      />

      <QrShareModal
        open={showQr}
        lang={lang}
        partyRoomCode={party.isPrivateParty ? party.roomCode : null}
        onClose={() => setShowQr(false)}
      />

      <ConsolePlayModal
        open={showConsolePlay}
        lang={lang}
        platformInfo={consolePlatformInfo}
        consoleDisplayMode={consoleDisplayMode}
        controllerConnected={hud.controllerConnected && hud.controllerEnabled}
        controllerName={hud.controllerName}
        promptStyle={resolvedConsolePromptStyle}
        onChangeDisplayMode={setConsoleDisplayMode}
        onOpenController={() => setShowController(true)}
        onOpenCast={() => setShowCast(true)}
        onOpenQr={() => setShowQr(true)}
        onTestRumble={() => engineRef.current?.testControllerRumble()}
        onClose={() => setShowConsolePlay(false)}
      />

      <ConsoleMenuModal
        open={showConsoleMenu}
        lang={lang}
        hud={hud}
        muted={muted}
        musicEnabled={musicEnabled}
        consoleModeActive={consoleModeActive}
        onResume={() => setShowConsoleMenu(false)}
        onJumpStation={handleJumpStation}
        onAcceptNextOrder={handleAcceptNextOrder}
        onServeWalkIn={handleServeWalkIn}
        onDispatchNextOnline={handleDispatchNextOnline}
        onAddIngredient={handleAddIngredient}
        onPlateOrder={handlePlateOrder}
        onToggleAfk={() => engineRef.current?.toggleAfkMode()}
        onToggleFreeCam={handleToggleFreeCam}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
        onToggleConsoleMode={() =>
          setConsoleDisplayMode((prev) => (prev === 'on' ? 'auto' : consoleModeActive ? 'off' : 'on'))
        }
        onOpenSupplies={() => setShowSupplies(true)}
        onOpenUniform={() => setShowUniform(true)}
        onOpenConsoleHub={() => setShowConsolePlay(true)}
        onOpenController={() => setShowController(true)}
        onOpenCast={() => setShowCast(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenGuide={() => setShowGuide(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenReport={() => setShowReport(true)}
        onOpenAnnouncements={() => setShowAnnouncements(true)}
        onOpenUpdates={() => setShowUpdates(true)}
        onReturnLobby={() => {
          setShowConsoleMenu(false);
          engineRef.current?.returnToTitleLobby();
        }}
      />

      <ConsoleKeyboardModal
        open={Boolean(virtualKeyboard)}
        lang={lang}
        label={virtualKeyboard?.label ?? ''}
        initialValue={virtualKeyboard?.initialValue ?? ''}
        maxLength={virtualKeyboard?.maxLength ?? 18}
        uppercaseOnly={virtualKeyboard?.uppercaseOnly ?? false}
        onConfirm={(nextVal) => {
          if (virtualKeyboard?.onCommit) {
            virtualKeyboard.onCommit(nextVal);
          } else if (virtualKeyboard?.inputEl) {
            const el = virtualKeyboard.inputEl;
            const setter = Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              'value'
            )?.set;
            setter?.call(el, nextVal);
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.focus();
          }
          setVirtualKeyboard(null);
        }}
        onClose={() => setVirtualKeyboard(null)}
      />

      {gamepadNavActive && (hud.phase !== 'playing' || anyBlockingModalOpen) && (
        <div
          dir="ltr"
          className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-[60] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-sky-400/45 bg-zinc-950/95 px-4 py-1.5 text-[11px] font-medium text-zinc-200 shadow-[0_8px_28px_rgba(14,165,233,0.28)]"
        >
          <span className="inline-flex items-center gap-1 font-bold text-sky-300">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>{resolvedConsolePromptStyle === 'xbox' ? 'XBOX UI' : 'PS5 UI'}</span>
          </span>
          <span>
            <strong className="font-mono-tabular text-zinc-100">D-Pad / L-Stick</strong>{' '}
            {lang === 'ar' ? 'تنقل' : 'Navigate'}
          </span>
          <span>
            <strong className="font-mono-tabular text-emerald-300">
              {resolvedConsolePromptStyle === 'xbox' ? 'A' : '✕'}
            </strong>{' '}
            {lang === 'ar' ? 'اختيار' : 'Select'}
          </span>
          <span>
            <strong className="font-mono-tabular text-rose-300">
              {resolvedConsolePromptStyle === 'xbox' ? 'B' : '○'}
            </strong>{' '}
            {lang === 'ar' ? 'رجوع' : 'Back'}
          </span>
          <span>
            <strong className="font-mono-tabular text-sky-300">R-Stick</strong>{' '}
            {lang === 'ar' ? 'تمرير' : 'Scroll'}
          </span>
        </div>
      )}

      {tvCastCode && (
        <div className="pointer-events-auto fixed bottom-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full border border-emerald-400/45 bg-zinc-950/94 px-3 py-1 text-[11px] font-semibold text-emerald-200 shadow-lg">
          <Tv className="h-3.5 w-3.5 text-emerald-400" />
          <span className="font-mono-tabular">TV · {tvCastCode}</span>
          <button
            type="button"
            onClick={() => setTvCastCode(null)}
            className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-zinc-700"
          >
            {t.close}
          </button>
        </div>
      )}

      {party.kickedOrBannedReason && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-500/45 bg-zinc-950 p-6 shadow-2xl text-center space-y-3">
            <h3 className="font-display text-lg font-bold text-red-400">{t.kickedTitle}</h3>
            <p className="text-sm text-zinc-200">{party.kickedOrBannedReason}</p>
            <button
              type="button"
              onClick={() => onlineClientRef.current?.clearKickedReason()}
              className="mt-2 rounded-lg bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors"
            >
              {t.rejoinBtn}
            </button>
          </div>
        </div>
      )}

      {ownerPreviewBanner && (
        <div
          dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[74] flex items-center gap-2 rounded-xl border border-sky-400/60 bg-zinc-950/95 px-3.5 py-2 text-xs font-semibold text-sky-100 shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-sky-400 shrink-0" />
          <span>
            {lang === 'ar'
              ? `معاينة المالك فقط على سيرفر ${ownerPreviewBanner.roomCode} · الإصدار v${ownerPreviewBanner.webVersion}`
              : `Owner Preview Only on ${ownerPreviewBanner.roomCode} · v${ownerPreviewBanner.webVersion} — ${ownerPreviewBanner.title}`}
          </span>
          <button
            type="button"
            onClick={() => setOwnerPreviewBanner(null)}
            aria-label="Dismiss preview notice"
            className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {((autoUpdate.updateAvailable && !updateBannerDismissed) || autoUpdate.applying) && (
        <div
          dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-2.5 rounded-xl border border-emerald-400/60 bg-zinc-950/95 px-4 py-2 text-xs font-semibold text-emerald-100 shadow-[0_12px_36px_rgba(16,185,129,0.35)] backdrop-blur-md"
        >
          <RotateCw
            className={`h-4 w-4 text-emerald-400 shrink-0 ${
              autoUpdate.applying ? 'animate-spin' : ''
            }`}
          />
          <span>
            {autoUpdate.applying
              ? lang === 'ar'
                ? 'جاري تحديث اللعبة...'
                : 'Updating game...'
              : lang === 'ar'
                ? 'يتوفر تحديث جديد — أعد تحميل اللعبة للتطبيق'
                : 'Update ready — reload the game to apply'}
          </span>
          {!autoUpdate.applying && (
            <>
              <button
                type="button"
                onClick={() => void applyGameUpdateNow()}
                className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
              >
                {lang === 'ar' ? 'إعادة التحميل' : 'Reload'}
              </button>
              <button
                type="button"
                onClick={() => setUpdateBannerDismissed(true)}
                aria-label="Dismiss update notice"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}

      {!autoUpdate.updateAvailable && !autoUpdate.applying && justUpdatedVersion && (
        <div
          dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-zinc-950/95 px-4 py-2 text-xs font-semibold text-emerald-200 shadow-[0_12px_36px_rgba(16,185,129,0.35)] backdrop-blur-md"
        >
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            {lang === 'ar'
              ? `تم تحديث اللعبة إلى الإصدار v${justUpdatedVersion}`
              : `Updated to v${justUpdatedVersion}`}
          </span>
        </div>
      )}

      {!showLoading && versionTravelState.activeVersion !== LATEST_GAME_VERSION && (
        <div
          dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
          className="pointer-events-auto fixed bottom-2.5 right-2.5 z-[25] hidden sm:flex items-center gap-2 rounded-lg border border-amber-400/55 bg-zinc-950/92 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 shadow-xl backdrop-blur-md"
        >
          <Clock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span className="font-mono tabular-nums whitespace-nowrap">
            {lang === 'ar'
              ? `آلة الزمن · v${versionTravelState.activeVersion}`
              : `Time Machine · v${versionTravelState.activeVersion}`}
            {hasUnlimitedVersionTravel
              ? ' · ∞'
              : versionTravelState.windowStartedAt !== null && !versionTravelState.windowExpired
                ? ` · ${formatCountdownMmSs(versionRemainingMs)}`
                : ''}
          </span>
          <button
            type="button"
            onClick={handleOpenVersionSwitcher}
            className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/35 transition-colors whitespace-nowrap"
          >
            {lang === 'ar' ? 'تبديل' : 'Switch'}
          </button>
          <button
            type="button"
            onClick={() => handleSelectGameVersion(LATEST_GAME_VERSION)}
            className="inline-flex items-center gap-1 rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-zinc-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>{lang === 'ar' ? 'عودة v3.6' : 'Back to v3.6'}</span>
          </button>
        </div>
      )}
      <OfflineIndicator lang={lang} />
      <FestivalAmbientOverlay
        theme={gameSettings.festivalTheme}
        active={!showLoading && hud.phase !== 'playing'}
      />
      {!showLoading && gameSettings.showFpsCounter && <FpsCounter />}
      {showLoading && (
        <LoadingScreen
          festivalTheme={gameSettings.festivalTheme}
          onComplete={handleLoadingComplete}
        />
      )}
    </div>
  );
}

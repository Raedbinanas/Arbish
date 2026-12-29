import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  Blocks,
  Camera,
  Car,
  Cast,
  Check,
  Clock,
  Coins,
  Copy,
  Crown,
  ExternalLink,
  Flag,
  Flame,
  Gamepad2,
  Globe,
  History,
  KeyRound,
  Keyboard,
  Languages,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  QrCode,
  RotateCcw,
  Save,
  Shield,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Target,
  Trophy,
  Tv,
  User,
  UserPlus,
  Users,
  Bike,
  WifiOff,
  Zap,
} from 'lucide-react';
import { ArbishCouponBadge } from './ArbishCouponBadge';
import { KidsMealCardBadge } from './KidsMealCardBadge';
import { Burger100CouponBadge } from './Burger100CouponBadge';
import {
  CAREER_BADGES,
  COUPON_CREDIT_MILESTONE,
  CREDIT_PACK_SAR_COST,
  CREDIT_PERKS,
  getCouponMilestoneProgress,
  getHighestUnlockedBadge,
  getNextMilestoneBadge,
  isBadgeUnlocked,
} from '../game/badges';
import {
  DAILY_MISSION_COPY,
  formatRiyal,
  Language,
  MENU_LOCALIZED,
  PLAYER_ROLE_LABELS,
  UI_TEXT,
} from '../game/i18n';
import { getLanguageMeta, isRtlLanguage } from '../game/languages';
import {
  LATEST_GAME_VERSION,
  PlayableGameVersionId,
  VersionTravelState,
  formatCountdownMmSs,
  getAllowedMenuIdsForVersion,
  getPlayableVersionMeta,
} from '../game/gameVersions';
import { isSafeImageUrl } from '../game/profilePortrait';
import { extractPartyCodeInput } from '../game/OnlineClient';
import { getFestivalUiTheme } from '../game/festivalUi';
import { buildShareGameUrl, DISCORD_SERVER_URL } from '../game/shareUrl';
import {
  ARBISH_MENU,
  CreditPerkId,
  DEFAULT_PANTS_COLOR,
  DEFAULT_PLAYER_ROLE,
  DEV_STUDIO_NAME,
  FestivalThemeId,
  GameHudSnapshot,
  MenuItemId,
  OWNER_USERNAME,
  OwnerAnnouncement,
  PLAYER_ROLE_LIST,
  PartyRoomSnapshot,
  DeliveryBikeConfig,
  PlayerCarConfig,
  PlayerRoleId,
  ShiftEndMode,
  STUDIO_LOGO_ASSET_URL,
  STUDIO_NAME,
  colorNumberToHex,
  isOwnerUsername,
  isValidPlayerRole,
} from '../game/types';
import { CustomerReviewsPanel } from './CustomerReviewsPanel';
import { FestivalBadge, FestivalPlaqueMotif } from './FestivalDecorations';
import { PWAInstallButton } from './PWAInstallButton';
import { RecipeBookPanel } from './RecipeBookPanel';
import { ShiftOrdersPieChart } from './ShiftOrdersPieChart';

type MenuCategory = 'all' | 'burgers' | 'sides' | 'meals' | 'drinks';

function getMenuCategory(id: MenuItemId): Exclude<MenuCategory, 'all'> {
  if (
    id === 'classic-burger' ||
    id === 'double-burger' ||
    id === 'truffle-smash' ||
    id === 'crispy-chicken-burger' ||
    id === 'chicken-bites'
  ) {
    return 'burgers';
  }
  if (
    id === 'kids-meal' ||
    id === 'bites-combo' ||
    id === 'spicy-chicken-meal' ||
    id === 'double-smash-meal'
  ) {
    return 'meals';
  }
  if (id === 'soft-drink' || id === 'diet-soda' || id === 'water-bottle' || id === 'sun-top') {
    return 'drinks';
  }
  return 'sides';
}

interface ShiftModalProps {
  hud: GameHudSnapshot;
  lang: Language;
  festivalTheme: FestivalThemeId;
  showGuideOnly: boolean;
  playerName: string;
  usernameLocked: boolean;
  usernameSaving: boolean;
  usernameError: string | null;
  usernameAvailability:
    | 'idle'
    | 'checking'
    | 'available'
    | 'taken'
    | 'reserved-owner'
    | 'invalid';
  isOwnerAdmin: boolean;
  isStaffAdmin?: boolean;
  party: PartyRoomSnapshot;
  initialJoinCode?: string;
  onPlayerNameChange: (name: string) => void;
  onSaveUsername: () => Promise<boolean>;
  onJoinPublic: () => Promise<void> | void;
  onCreateParty: (customCode?: string) => Promise<void> | void;
  onJoinPartyCode: (code: string) => Promise<void> | void;
  onLeaveParty: () => void;
  onToggleLang: () => void;
  onChangeLang: (next: Language) => void;
  onOpenLanguagePicker: () => void;
  profilePicUrl?: string | null;
  accountUsername?: string | null;
  onOpenAccountModal: (initialTab?: 'account' | 'picture') => void;
  onOpenReport: () => void;
  onOpenLeaderboard: () => void;
  onOpenAnnouncements: () => void;
  announcements: OwnerAnnouncement[];
  onOpenUpdates: () => void;
  versionTravelState?: VersionTravelState;
  versionRemainingMs?: number;
  unlimitedVersionTravel?: boolean;
  onOpenVersionSwitcher?: () => void;
  onSelectGameVersion?: (version: PlayableGameVersionId) => { ok: boolean; expired: boolean };
  onOpenAdmin: () => void;
  onOpenStaffAdmin?: () => void;
  onOpenController: () => void;
  consoleModeActive?: boolean;
  onOpenConsoleHub?: () => void;
  onOpenVirtualKeyboard?: (options: {
    label: string;
    initialValue: string;
    maxLength: number;
    uppercaseOnly?: boolean;
    onCommit: (val: string) => void;
  }) => void;
  uniformColor: number;
  pantsColor: number;
  playerRole: PlayerRoleId;
  carConfig: PlayerCarConfig;
  bikeConfig?: DeliveryBikeConfig;
  isOnlineNetwork: boolean;
  onOpenUniform: () => void;
  onOpenCarCustomize: () => void;
  onOpenBikeCustomize?: () => void;
  onOpenCompetitors?: () => void;
  onOpenSettings: () => void;
  onOpenFriends?: () => void;
  friendsAlertCount?: number;
  onOpenCast: () => void;
  onShowQr: () => void;
  showGmailControl?: boolean;
  onOpenGmail: () => void;
  onCloseGuide: () => void;
  onRedeemCreditPerk?: (perkId: CreditPerkId) => boolean;
  onBuyCreditsWithMoney?: (packs?: number) => boolean;
  onOpenCouponClaim?: () => void;
  onOpenKidsMealCard?: () => void;
  onOpenBurger100Card?: () => void;
  onTriggerSheruFarewell?: () => void;
  shiftEndMode?: ShiftEndMode;
  onStartDriveToWork?: (nextShiftNum: number, unlimited?: boolean) => Promise<void> | void;
  onStartShift: (shiftNum: number, tutorial?: boolean, unlimited?: boolean) => Promise<void> | void;
}

export const ShiftModal: React.FC<ShiftModalProps> = ({
  hud,
  lang,
  festivalTheme,
  showGuideOnly,
  playerName,
  usernameLocked,
  usernameSaving,
  usernameError,
  usernameAvailability,
  isOwnerAdmin,
  isStaffAdmin = false,
  party,
  initialJoinCode = '',
  onPlayerNameChange,
  onSaveUsername,
  onJoinPublic,
  onCreateParty,
  onJoinPartyCode,
  onLeaveParty,
  onToggleLang: _onToggleLang,
  onChangeLang,
  onOpenLanguagePicker,
  profilePicUrl = null,
  accountUsername = null,
  onOpenAccountModal,
  onOpenReport,
  onOpenLeaderboard,
  onOpenAnnouncements,
  announcements,
  onOpenUpdates,
  versionTravelState = {
    activeVersion: LATEST_GAME_VERSION,
    windowStartedAt: null,
    windowExpired: false,
  },
  versionRemainingMs = 0,
  unlimitedVersionTravel = false,
  onOpenVersionSwitcher,
  onSelectGameVersion,
  onOpenAdmin,
  onOpenStaffAdmin,
  onOpenController,
  consoleModeActive = false,
  onOpenConsoleHub,
  onOpenVirtualKeyboard,
  uniformColor,
  pantsColor,
  playerRole,
  carConfig,
  bikeConfig,
  isOnlineNetwork,
  onOpenUniform,
  onOpenCarCustomize,
  onOpenBikeCustomize,
  onOpenCompetitors,
  onOpenSettings,
  onOpenFriends,
  friendsAlertCount = 0,
  onOpenCast,
  onShowQr,
  showGmailControl = false,
  onOpenGmail,
  onCloseGuide,
  onRedeemCreditPerk,
  onBuyCreditsWithMoney,
  onOpenCouponClaim,
  onOpenKidsMealCard,
  onOpenBurger100Card,
  onTriggerSheruFarewell,
  shiftEndMode = 'drive-home',
  onStartDriveToWork,
  onStartShift,
}) => {
  const [joinCodeInput, setJoinCodeInput] = useState(initialJoinCode);
  const [customCodeInput, setCustomCodeInput] = useState('');
  const [copiedInvite, setCopiedInvite] = useState<'link' | 'code' | null>(null);
  const [nameError, setNameError] = useState(false);
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('all');
  const maxUnlockedShift = Math.max(1, hud.careerStats.highestShiftReached || 1);
  const [selectedShift, setSelectedShift] = useState<number>(maxUnlockedShift);
  const [unlimitedMode, setUnlimitedMode] = useState(false);
  const [reviewsExpanded, setReviewsExpanded] = useState(false);
  const [perksExpanded, setPerksExpanded] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [selectedGuideRecipeReq, setSelectedGuideRecipeReq] = useState<{
    itemId: MenuItemId;
    nonce: number;
  } | null>(null);
  const recipeBookRef = React.useRef<HTMLDivElement | null>(null);

  const couponProgress = getCouponMilestoneProgress(hud.careerStats);
  const handleCopyCouponCode = () => {
    if (!couponProgress.latestCode) return;
    navigator.clipboard?.writeText(couponProgress.latestCode).catch(() => {});
    setCopiedCoupon(true);
    window.setTimeout(() => setCopiedCoupon(false), 1800);
  };

  const usernameInputRef = React.useRef<HTMLInputElement | null>(null);
  const ownerTapCountRef = React.useRef(0);
  const ownerTapTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (initialJoinCode) setJoinCodeInput(initialJoinCode);
  }, [initialJoinCode]);

  React.useEffect(() => {
    setSelectedShift((prev) => (prev > maxUnlockedShift ? maxUnlockedShift : prev || maxUnlockedShift));
  }, [maxUnlockedShift]);

  const trimmedName = playerName.trim();
  const hasValidUsername = trimmedName.length >= 2;
  const canSubmitUsername = hasValidUsername && usernameAvailability === 'available';
  const showAdminBtn = isOwnerUsername(playerName) || isOwnerAdmin;

  const handleSecretOwnerTap = () => {
    ownerTapCountRef.current += 1;
    if (ownerTapTimerRef.current) window.clearTimeout(ownerTapTimerRef.current);
    ownerTapTimerRef.current = window.setTimeout(() => {
      ownerTapCountRef.current = 0;
    }, 900);
    if (ownerTapCountRef.current >= 3) {
      ownerTapCountRef.current = 0;
      onOpenAdmin();
    }
  };

  const ensureUsername = async (): Promise<boolean> => {
    if (!hasValidUsername) {
      setNameError(true);
      usernameInputRef.current?.focus();
      return false;
    }
    if (
      !usernameLocked &&
      (usernameAvailability === 'taken' ||
        usernameAvailability === 'reserved-owner' ||
        usernameAvailability === 'invalid')
    ) {
      setNameError(true);
      usernameInputRef.current?.focus();
      return false;
    }
    setNameError(false);
    if (usernameLocked) return true;
    const saved = await onSaveUsername();
    if (!saved) {
      usernameInputRef.current?.focus();
    }
    return saved;
  };

  const isTitle = hud.phase === 'title';
  const isShiftEnd = hud.phase === 'shift-end';
  const isGameComplete = hud.phase === 'game-complete';

  if (!isTitle && !isShiftEnd && !isGameComplete && !showGuideOnly) return null;

  const t = UI_TEXT[lang];
  const fest = getFestivalUiTheme(festivalTheme);
  const menuCopy = MENU_LOCALIZED[lang];
  const roleCopy = PLAYER_ROLE_LABELS[lang];
  const activeRoleMeta =
    PLAYER_ROLE_LIST.find((r) => r.id === playerRole) ??
    PLAYER_ROLE_LIST[PLAYER_ROLE_LIST.length - 1];
  const isRtl = isRtlLanguage(lang);
  const activeLangMeta = getLanguageMeta(lang);

  const dm = hud.dailyMission;
  const dmCopy = DAILY_MISSION_COPY[lang][dm.id];
  const dmPct = Math.min(100, Math.round((dm.progress / Math.max(1, dm.target)) * 100));
  const dmProgressText = dm.id === 'earn-180-riyal' ? dm.progress.toFixed(0) : String(dm.progress);

  const versionMeta = getPlayableVersionMeta(versionTravelState.activeVersion);
  const verNum = versionMeta.numericOrder;
  const isPreAlpha = versionMeta.era === 'pre-alpha';
  const isAlphaEra = versionMeta.era === 'alpha';
  const isRetroProto = isPreAlpha || isAlphaEra;
  const isLatestVersion = versionTravelState.activeVersion === LATEST_GAME_VERSION;
  const allowedMenuIds = getAllowedMenuIdsForVersion(versionTravelState.activeVersion);

  const filteredMenuItems = Object.values(ARBISH_MENU).filter(
    (item) =>
      (!allowedMenuIds || allowedMenuIds.includes(item.id)) &&
      (menuCategory === 'all' || getMenuCategory(item.id) === menuCategory)
  );

  const modalShellStyle = isPreAlpha
    ? 'border-amber-500/40 bg-zinc-950/95 shadow-2xl'
    : isAlphaEra
      ? 'border-red-500/40 bg-zinc-950/95 shadow-2xl'
      : fest.modalSurfaceClass;

  const plaqueShellStyle = isPreAlpha
    ? 'border-amber-500/40 bg-zinc-900/95'
    : isAlphaEra
      ? 'border-red-500/45 bg-gradient-to-br from-zinc-900 via-zinc-950 to-red-950/40'
      : fest.plaqueClass;

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-zinc-950/70 backdrop-blur-sm p-2 sm:p-4">
      <div
        data-gamepad-scope="shift-modal"
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`w-full ${
          showGuideOnly ? 'max-w-5xl' : 'max-w-3xl'
        } max-h-[94vh] overflow-y-auto rounded-2xl border backdrop-blur-xl p-3 sm:p-7 transition-colors ${modalShellStyle}`}
      >
        {/* Storefront Neon Plaque Header */}
        <div
          dir="ltr"
          className={`relative overflow-hidden rounded-xl border px-3 py-2.5 sm:px-5 sm:py-4 transition-colors ${plaqueShellStyle}`}
        >
          {isLatestVersion && <FestivalPlaqueMotif theme={festivalTheme} />}
          {!isRetroProto && (
            <>
              <div className={`pointer-events-none absolute -top-10 left-10 h-28 w-44 rounded-full blur-2xl ${fest.plaqueGlowTopClass}`} />
              <div className={`pointer-events-none absolute -bottom-10 right-10 h-24 w-40 rounded-full blur-2xl ${fest.plaqueGlowBottomClass}`} />
            </>
          )}

          <div className="relative flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              {(() => {
                const isSheruBrand = isLatestVersion && festivalTheme === 'sheru';
                return (
                  <>
                    {!isPreAlpha && (
                      <img
                        src="/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png"
                        alt={isSheruBrand ? 'My Shift at Sheru Bites Logo' : 'My Shift at Arbish Bites Logo'}
                        className={`h-14 sm:h-20 w-auto rounded-xl border object-contain shrink-0 ${
                          isRetroProto
                            ? 'grayscale-[.4] sepia-[.35] border-amber-400/35'
                            : isSheruBrand
                              ? 'border-yellow-400/40 shadow-[0_0_24px_rgba(250,204,21,0.38)]'
                              : 'border-white/15 shadow-[0_0_24px_rgba(239,68,68,0.35)]'
                        }`}
                      />
                    )}
                    <div>
                      <div className="inline-flex flex-col items-start">
                        <span
                          className={`font-display text-[9px] sm:text-[11px] font-bold tracking-[0.26em] uppercase mb-0.5 ${
                            isRetroProto ? 'text-amber-300 font-mono' : 'text-zinc-300'
                          }`}
                        >
                          {isRetroProto
                            ? `${versionMeta.eraBadgeTitle} · ${versionMeta.label}`
                            : 'MY SHIFT AT'}
                        </span>
                        <div className="relative inline-flex items-start">
                          <span
                            className={`${
                              isPreAlpha
                                ? 'font-mono text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-300'
                                : isAlphaEra
                                  ? 'font-display text-3xl sm:text-5xl font-black text-red-400'
                                  : `font-script text-3xl sm:text-6xl leading-[0.82] ${
                                      isSheruBrand
                                        ? 'text-[#facc15] drop-shadow-[0_0_22px_rgba(250,204,21,0.9)]'
                                        : 'text-[#ff2626] drop-shadow-[0_0_20px_rgba(239,68,68,0.95)]'
                                    }`
                            }`}
                          >
                            {isSheruBrand ? 'Sheru' : 'Arbish'}
                          </span>
                          <span
                            className={`${
                              isPreAlpha
                                ? 'font-mono text-xl sm:text-3xl font-bold text-zinc-200 ml-1.5'
                                : isAlphaEra
                                  ? 'font-display text-xl sm:text-3xl font-bold text-zinc-100 ml-1.5 mt-1'
                                  : 'font-script text-lg sm:text-3xl leading-none text-white -ml-1 sm:-ml-2 mt-0.5 sm:mt-1 -rotate-6 drop-shadow-[0_0_14px_rgba(255,255,255,0.85)]'
                            }`}
                          >
                            Bites
                          </span>
                        </div>
                        <span className="mt-0.5 sm:mt-1 font-display text-[9px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.26em] text-zinc-100 uppercase">
                          {isRetroProto
                            ? versionMeta.eraSubtitle
                            : isSheruBrand
                              ? 'ROYAL BURGERS & MORE'
                              : 'BURGERS AND MORE'}
                        </span>
                      </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`h-0.5 w-20 sm:w-28 rounded-full bg-gradient-to-r ${fest.plaqueLineClass}`} />
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-zinc-400">
                    <MapPin className="h-3 w-3 text-red-400 shrink-0" />
                    <span>{t.homeLocationBadge}</span>
                  </span>
                  {!isLatestVersion && (
                    <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono font-semibold text-amber-300">
                      <span>{versionMeta.eraBadgeTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{versionMeta.label}</span>
                    </span>
                  )}
                  {isLatestVersion && <FestivalBadge theme={festivalTheme} lang={lang} compact />}
                  {isLatestVersion && (
                    <span
                      data-no-translate="true"
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-zinc-900/90 px-2 py-0.5 text-[10px] font-semibold text-zinc-200"
                    >
                      <img
                        src={STUDIO_LOGO_ASSET_URL}
                        alt={STUDIO_NAME}
                        className="h-4 w-4 rounded bg-white object-contain p-0.5 shrink-0"
                      />
                      <span className="font-bold text-red-400">{STUDIO_NAME}</span>
                      <span className="text-zinc-500">·</span>
                      <span className="text-amber-300">Dev: {DEV_STUDIO_NAME}</span>
                    </span>
                  )}
                </div>
              </div>
                  </>
                );
              })()}
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              <div className="flex flex-wrap items-center sm:justify-end gap-1.5 sm:gap-2">
                {verNum >= 3.0 && <PWAInstallButton lang={lang} />}
                {verNum >= 2.7 && (
                  <button
                    type="button"
                    onClick={onOpenAnnouncements}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  >
                    <Megaphone className="h-3.5 w-3.5 text-amber-300" />
                    <span>{t.announceBtn}</span>
                    {announcements.length > 0 && (
                      <span className="font-mono-tabular rounded bg-amber-400/25 px-1 text-[10px] font-bold text-amber-200">
                        {announcements.length}
                      </span>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenUpdates}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
                >
                  <History className="h-3.5 w-3.5 text-sky-300" />
                  <span>{t.updateLogBtn}</span>
                </button>
                {onOpenVersionSwitcher && (
                  <button
                    type="button"
                    onClick={onOpenVersionSwitcher}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                      versionTravelState.activeVersion !== LATEST_GAME_VERSION
                        ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                        : versionTravelState.windowExpired && !unlimitedVersionTravel
                          ? 'border-white/15 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800'
                          : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    }`}
                  >
                    {versionTravelState.windowExpired && !unlimitedVersionTravel ? (
                      <Lock className="h-3.5 w-3.5 text-zinc-400" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-emerald-300" />
                    )}
                    <span>{isRtl ? 'الإصدارات' : 'Versions'}</span>
                    <span className="font-mono-tabular rounded bg-black/35 px-1 text-[10px] font-bold">
                      {unlimitedVersionTravel
                        ? `v${versionTravelState.activeVersion} · ∞`
                        : versionTravelState.activeVersion !== LATEST_GAME_VERSION &&
                            versionTravelState.windowStartedAt !== null &&
                            !versionTravelState.windowExpired
                          ? `v${versionTravelState.activeVersion} · ${formatCountdownMmSs(versionRemainingMs)}`
                          : `v${versionTravelState.activeVersion}`}
                    </span>
                  </button>
                )}
                {verNum >= 1.0 && (
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  >
                    <Trophy className="h-3.5 w-3.5 text-amber-300" />
                    <span>{t.leaderboardBtn}</span>
                  </button>
                )}
                {verNum >= 1.0 && (
                  <button
                    type="button"
                    onClick={onOpenReport}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  >
                    <Flag className="h-3.5 w-3.5 text-amber-300" />
                    <span>{t.reportBtn}</span>
                  </button>
                )}
                {showAdminBtn && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    title="Owner Admin (Shift+A)"
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-950/45 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-red-200 hover:bg-red-900/55 transition-colors whitespace-nowrap"
                  >
                    <Shield className="h-3.5 w-3.5 text-red-400" />
                    <span>{t.adminBtn}</span>
                  </button>
                )}
                {isStaffAdmin && !showAdminBtn && onOpenStaffAdmin && (
                  <button
                    type="button"
                    onClick={onOpenStaffAdmin}
                    title={t.staffAdminSubtitle}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-950/45 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-emerald-200 hover:bg-emerald-900/55 transition-colors whitespace-nowrap"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.staffAdminBtn}</span>
                  </button>
                )}
                {verNum >= 2.0 && (
                  <button
                    type="button"
                    onClick={onOpenController}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                      hud.controllerConnected && hud.controllerEnabled
                        ? 'border-blue-400/55 bg-blue-600/25 text-blue-200 hover:bg-blue-600/35'
                        : 'border-white/15 bg-zinc-900/90 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <Gamepad2 className="h-3.5 w-3.5 text-blue-400" />
                    <span>{t.controllerBtn}</span>
                    {hud.controllerConnected && hud.controllerEnabled && (
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    )}
                  </button>
                )}
                {onOpenConsoleHub && verNum >= 3.0 && (
                  <button
                    type="button"
                    onClick={onOpenConsoleHub}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                      consoleModeActive
                        ? 'border-sky-400/55 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                        : 'border-sky-400/35 bg-sky-950/40 text-sky-200 hover:bg-sky-900/50'
                    }`}
                  >
                    <Tv className="h-3.5 w-3.5 text-sky-400" />
                    <span>{isRtl ? 'PS5 / Xbox مجاناً' : 'PS5 / Xbox (Free)'}</span>
                  </button>
                )}
                {verNum >= 3.0 && (
                  <button
                    type="button"
                    onClick={onOpenUniform}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900/90 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                  >
                    <Shirt className="h-3.5 w-3.5 text-amber-300" />
                    <span>{t.uniformBtn}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/35"
                      style={{ backgroundColor: colorNumberToHex(uniformColor) }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-sm border border-white/35"
                      style={{ backgroundColor: colorNumberToHex(pantsColor) }}
                    />
                    {playerRole !== 'staff' && (
                      <span
                        className="rounded border border-white/15 bg-zinc-950 px-1 py-0 text-[9px] font-bold"
                        style={{ color: activeRoleMeta.accentHex }}
                      >
                        {activeRoleMeta.badge}
                      </span>
                    )}
                  </button>
                )}
                {verNum >= 2.4 && (
                  <button
                    type="button"
                    onClick={onOpenCarCustomize}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-950/50 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-sky-200 hover:bg-sky-900/60 transition-colors whitespace-nowrap"
                  >
                    <Car className="h-3.5 w-3.5 text-sky-400" />
                    <span>{t.carBtn}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/35"
                      style={{ backgroundColor: colorNumberToHex(carConfig.paintColor) }}
                    />
                  </button>
                )}
                {onOpenBikeCustomize && (
                  <button
                    type="button"
                    onClick={onOpenBikeCustomize}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-950/50 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-emerald-200 hover:bg-emerald-900/60 transition-colors whitespace-nowrap"
                  >
                    <Bike className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.bikeBtn}</span>
                    {bikeConfig && (
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/35"
                        style={{ backgroundColor: colorNumberToHex(bikeConfig.paintColor) }}
                      />
                    )}
                  </button>
                )}
                {onOpenCompetitors && verNum >= 2.9 && (
                  <button
                    type="button"
                    onClick={onOpenCompetitors}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors whitespace-nowrap"
                  >
                    <Store className="h-3.5 w-3.5 text-amber-300" />
                    <span>{t.competitorsBtn}</span>
                  </button>
                )}
                {onOpenFriends && (
                  <button
                    type="button"
                    onClick={onOpenFriends}
                    className="relative inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-600/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-sky-200 hover:bg-sky-600/30 transition-colors whitespace-nowrap"
                  >
                    <Users className="h-3.5 w-3.5 text-sky-400" />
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#5865F2]/60 bg-[#5865F2]/20 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-[#c7d0ff] hover:bg-[#5865F2] hover:text-white transition-colors whitespace-nowrap"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current shrink-0">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  <span>{t.joinDiscordNow}</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900/90 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
                  <span>{t.settingsBtn}</span>
                </button>
                {verNum >= 3.1 && (
                  <button
                    type="button"
                    onClick={onOpenCast}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-600/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-emerald-200 hover:bg-emerald-600/30 transition-colors whitespace-nowrap"
                  >
                    <Cast className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.castBtn}</span>
                  </button>
                )}
                {verNum >= 3.1 && (
                  <button
                    type="button"
                    onClick={onShowQr}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-600/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-red-200 hover:bg-red-600/30 transition-colors whitespace-nowrap"
                  >
                    <QrCode className="h-3.5 w-3.5 text-red-400" />
                    <span>{isRtl ? 'رمز QR' : 'QR'}</span>
                  </button>
                )}
                {showGmailControl && isLatestVersion && (
                  <button
                    type="button"
                    onClick={onOpenGmail}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-600/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-rose-200 hover:bg-rose-600/30 transition-colors whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5 text-rose-400" />
                    <span>{t.gmailBtn}</span>
                  </button>
                )}
                {verNum >= 2.8 && (
                  <a
                    href="/roblox"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-600/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-sky-200 hover:bg-sky-600/30 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Blocks className="h-3.5 w-3.5 text-sky-400" />
                    <span>{t.robloxBtn}</span>
                    <ExternalLink className="h-3 w-3 text-sky-400/80" />
                  </a>
                )}
                <div
                  role="group"
                  aria-label={t.languageOptionLabel}
                  className="inline-flex items-center rounded-lg border border-white/15 bg-zinc-900/95 p-0.5"
                >
                  <Languages className="mx-1.5 h-3.5 w-3.5 text-sky-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => onChangeLang('en')}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      lang === 'en'
                        ? 'bg-sky-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLang('ar')}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      lang === 'ar'
                        ? 'bg-sky-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    العربية
                  </button>
                  {isLatestVersion && (
                    <button
                      type="button"
                      onClick={onOpenLanguagePicker}
                      className={`ml-0.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                        lang !== 'en' && lang !== 'ar'
                          ? 'bg-sky-500 text-zinc-950'
                          : 'text-sky-300 hover:bg-zinc-800 hover:text-sky-200'
                      }`}
                    >
                      <span data-no-translate="true">
                        {lang !== 'en' && lang !== 'ar' ? `${activeLangMeta.short} · ` : ''}105+
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <span
                onClick={handleSecretOwnerTap}
                className="font-mono-tabular text-[10px] sm:text-[11px] text-zinc-400 select-none"
              >
                {t.makkahHours}
              </span>
            </div>
          </div>
        </div>

        {isGameComplete ? (
          <div className="mt-5">
            <div className="inline-block rounded-md border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {t.finaleBadge}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              {t.finaleTitle}
            </h2>
            <p className="mt-1 text-sm text-zinc-300">{t.finaleDesc}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.totalEarnings}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-emerald-400">
                  {formatRiyal(hud.money, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.totalTips}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-amber-400">
                  {formatRiyal(hud.tips, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.ordersServed}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-white">
                  {hud.ordersServed}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.bestStreak}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-orange-400">
                  {hud.bestStreak}x
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.finalRating}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-amber-300">
                  {hud.rating.toFixed(1)}★
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.onlineDispatched}</div>
                <div className="mt-1 font-mono-tabular text-xl font-bold text-emerald-300">
                  {hud.onlineDispatched}
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-amber-400/35 bg-zinc-900/90 px-4 py-2.5 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="font-semibold text-zinc-200">{t.creditsLabel}</span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-mono-tabular text-base font-bold text-amber-300">
                    {(hud.careerStats.credits ?? 0).toLocaleString()}
                  </span>
                </div>
                {(hud.lastShiftCreditsEarned ?? 0) > 0 && (
                  <span className="font-mono-tabular font-semibold text-emerald-300">
                    +{hud.lastShiftCreditsEarned?.toLocaleString()} {t.creditsEarnedShift}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                {couponProgress.couponsAvailable > 0 ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ArbishCouponBadge size={54} />
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex items-center gap-1 rounded-md border border-red-400/45 bg-red-600/20 px-2 py-0.5 font-bold text-red-100">
                        <span>
                          {couponProgress.couponsAvailable}× {t.coupon25Label}
                        </span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {couponProgress.latestCode && (
                          <button
                            type="button"
                            onClick={handleCopyCouponCode}
                            className="inline-flex w-fit items-center gap-1 rounded border border-white/15 bg-zinc-800 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-amber-200 hover:bg-zinc-700"
                          >
                            <span>{couponProgress.latestCode}</span>
                            {copiedCoupon ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3 text-zinc-400" />
                            )}
                          </button>
                        )}
                        {onOpenCouponClaim && (
                          <button
                            type="button"
                            onClick={onOpenCouponClaim}
                            className="inline-flex items-center gap-1 rounded border border-amber-400/55 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-red-500"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>{t.couponClaimBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-zinc-300">
                    <ArbishCouponBadge
                      size={44}
                      locked={(hud.careerStats.claimedCoupons?.length ?? 0) === 0}
                    />
                    <span>{t.couponMilestoneHint}</span>
                    {(hud.careerStats.claimedCoupons?.length ?? 0) > 0 && onOpenCouponClaim && (
                      <button
                        type="button"
                        onClick={onOpenCouponClaim}
                        className="inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                      >
                        <span>
                          {t.couponViewClaimedBtn} ({hud.careerStats.claimedCoupons?.length})
                        </span>
                      </button>
                    )}
                  </div>
                )}
                <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                  {couponProgress.currentIntoTier.toLocaleString()} /{' '}
                  {COUPON_CREDIT_MILESTONE.toLocaleString()} Cr
                </span>
              </div>
              {onOpenKidsMealCard && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-2.5 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <KidsMealCardBadge
                      size={40}
                      locked={(hud.careerStats.kidsMealCards?.length ?? 0) === 0}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {t.kidsCardModalTitle}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {(hud.careerStats.kidsMealCards?.length ?? 0) > 0
                          ? `${hud.careerStats.kidsMealCards?.length}× · ${t.kidsCardTapToOpen}`
                          : t.kidsCardLockedHint}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenKidsMealCard}
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold transition-colors shrink-0 ${
                      (hud.careerStats.kidsMealCards?.length ?? 0) > 0
                        ? 'border-emerald-400/55 bg-emerald-600/25 text-emerald-100 hover:bg-emerald-600/40'
                        : 'border-white/15 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{t.kidsCardOpenBtn}</span>
                  </button>
                </div>
              )}
              {onOpenBurger100Card && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-2.5 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Burger100CouponBadge
                      size={40}
                      locked={(hud.careerStats.burger100Cards?.length ?? 0) === 0}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {t.burger100CardModalTitle}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {(hud.careerStats.burger100Cards?.length ?? 0) > 0
                          ? `${hud.careerStats.burger100Cards?.length}× · ${t.kidsCardTapToOpen}`
                          : `${Math.min(100, Math.max(hud.careerStats.bestSoloBurgersInOneGame ?? 0, hud.soloBurgersServedThisRun ?? 0))}/100 · ${t.burger100CardLockedHint}`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBurger100Card}
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold transition-colors shrink-0 ${
                      (hud.careerStats.burger100Cards?.length ?? 0) > 0
                        ? 'border-rose-400/60 bg-rose-600/30 text-rose-100 hover:bg-rose-600/45'
                        : 'border-white/15 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{t.kidsCardOpenBtn}</span>
                  </button>
                </div>
              )}
            </div>

            <ShiftOrdersPieChart
              breakdown={hud.shiftOrderBreakdown}
              totalOrdersFallback={hud.shiftOrdersServed}
              lang={lang}
            />

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setReviewsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{reviewsExpanded ? t.reviewsHideBtn : t.reviewsCheckBtn}</span>
                <span className="font-mono-tabular text-amber-300">
                  ({hud.rating.toFixed(1)}★ · {hud.totalReviewsCount ?? hud.reviews?.length ?? 0})
                </span>
              </button>
              {reviewsExpanded && (
                <div className="mt-3">
                  <CustomerReviewsPanel
                    embedded
                    reviews={hud.reviews ?? []}
                    rating={hud.rating}
                    totalReviewsCount={hud.totalReviewsCount ?? hud.reviews?.length ?? 0}
                    lang={lang}
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onStartShift(1, false, true)}
                className="rounded-lg border border-emerald-500/40 bg-emerald-600/15 px-5 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-600/25 transition-colors"
              >
                {t.unlimitedShiftBtn}
              </button>
              <button
                type="button"
                onClick={() => onStartShift(1, false, false)}
                className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition-colors ${fest.primaryButtonClass}`}
              >
                {t.playAgain}
              </button>
            </div>
          </div>
        ) : isShiftEnd ? (
          <div className="mt-5">
            <h2
              className={`font-display text-2xl font-bold ${
                hud.shiftFailed ? 'text-rose-300' : 'text-white'
              }`}
            >
              {hud.shiftFailed
                ? t.shiftFailedTitle(hud.shiftNumber)
                : hud.unlimitedShiftMode
                  ? t.unlimitedComplete
                  : t.shiftComplete(hud.shiftNumber)}
            </h2>
            <p className={`mt-1 text-sm ${hud.shiftFailed ? 'text-rose-200/85' : 'text-zinc-400'}`}>
              {hud.shiftFailed
                ? t.shiftFailedDesc(hud.shiftNumber, hud.shiftOrdersServed, hud.shiftOrderTarget)
                : hud.soldToSheruBhai
                  ? t.sheruSoldBannerDesc
                  : hud.unlimitedShiftMode
                    ? t.unlimitedCompleteDesc
                    : t.shiftCompleteDesc(
                        hud.shiftNumber,
                        hud.shiftNumber + 1 <= 10
                          ? 4 + hud.shiftNumber * 2
                          : 22 + Math.min(38, hud.shiftNumber + 1 - 10)
                      )}
            </p>

            {hud.soldToSheruBhai && !hud.shiftFailed && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/55 bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-zinc-900 px-4 py-3">
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-amber-300">
                    {t.sheruSoldBannerTitle}
                  </div>
                  <div className="text-xs text-zinc-200 mt-0.5">{t.sheruSoldBannerDesc}</div>
                </div>
                <span className="font-mono-tabular rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 shrink-0">
                  +10,000 SAR
                </span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-6">
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.earnings}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-emerald-400">
                  {formatRiyal(hud.money, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.tips}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-amber-400">
                  {formatRiyal(hud.tips, lang)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.customersGoal}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-white">
                  {hud.unlimitedShiftMode
                    ? `${hud.shiftOrdersServed} ${t.unlimitedServed}`
                    : `${hud.shiftOrdersServed}/${hud.shiftOrderTarget}`}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{isRtl ? 'دقة الطلبات' : 'Avg Accuracy'}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-sky-300">
                  {hud.avgAccuracy ?? 100}%
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.bestStreak}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-orange-400">
                  {hud.bestStreak}x
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3">
                <div className="text-xs text-zinc-400">{t.rating}</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-amber-300">
                  {hud.rating.toFixed(1)}★
                </div>
              </div>
            </div>

            {(() => {
              const acc = hud.avgAccuracy ?? 100;
              const target = Math.max(1, hud.shiftOrderTarget);
              const pct = hud.unlimitedShiftMode
                ? 100
                : Math.min(100, Math.round((hud.shiftOrdersServed / target) * 100));
              const stars = hud.shiftFailed
                ? 0
                : acc >= 90 && hud.rating >= 4.5
                  ? 3
                  : acc >= 75
                    ? 2
                    : 1;
              const tierLabel = hud.shiftFailed
                ? isRtl
                  ? 'لم يكتمل الهدف'
                  : 'Quota Missed'
                : stars === 3
                  ? isRtl
                    ? 'وردية ذهبية'
                    : 'Gold Shift'
                  : stars === 2
                    ? isRtl
                      ? 'أداء رائع'
                      : 'Great Shift'
                    : isRtl
                      ? 'تم الإنجاز'
                      : 'Shift Cleared';
              const nextShiftNum = hud.shiftFailed ? hud.shiftNumber : hud.shiftNumber + 1;
              const nextTarget =
                nextShiftNum <= 10 ? 4 + nextShiftNum * 2 : 22 + Math.min(38, nextShiftNum - 10);
              return (
                <div className="mt-3 rounded-xl border border-white/10 bg-zinc-900/90 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((idx) => (
                          <Star
                            key={idx}
                            className={`h-4 w-4 ${
                              idx <= stars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`font-bold ${
                          hud.shiftFailed
                            ? 'text-rose-300'
                            : stars === 3
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }`}
                      >
                        {tierLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-zinc-400">
                      <Target className="h-3.5 w-3.5 text-sky-300" />
                      <span>
                        {hud.unlimitedShiftMode
                          ? isRtl
                            ? `تم تقديم ${hud.shiftOrdersServed} طلب`
                            : `${hud.shiftOrdersServed} served`
                          : isRtl
                            ? `التالي: الوردية ${nextShiftNum} · الهدف ${nextTarget}`
                            : `Next: Shift ${nextShiftNum} · Goal ${nextTarget}`}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          hud.shiftFailed
                            ? 'bg-rose-400'
                            : stars === 3
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[11px] font-bold text-zinc-300">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Credits Earned + Credit Perks Strip */}
            <div className="mt-3 rounded-xl border border-amber-400/35 bg-zinc-900/90 px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Coins className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="font-bold text-white">{t.creditsLabel}:</span>
                  <span className="font-mono-tabular text-sm font-extrabold text-amber-300">
                    {(hud.careerStats.credits ?? 0).toLocaleString()}
                  </span>
                  {(hud.lastShiftCreditsEarned ?? 0) > 0 && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="font-mono-tabular font-semibold text-emerald-300">
                        +{hud.lastShiftCreditsEarned?.toLocaleString()} {t.creditsEarnedShift}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-mono-tabular text-zinc-400">
                    {isRtl
                      ? `الورديات المكتملة: ${hud.careerStats.shiftsCompleted}`
                      : `Shifts Completed: ${hud.careerStats.shiftsCompleted}`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onBuyCreditsWithMoney && (
                    <button
                      type="button"
                      disabled={hud.money < CREDIT_PACK_SAR_COST}
                      onClick={() => onBuyCreditsWithMoney(1)}
                      title={t.buyCreditsDesc}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        hud.money >= CREDIT_PACK_SAR_COST
                          ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                          : 'border-white/10 bg-zinc-800/70 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {t.buyCreditsBtn} ({formatRiyal(CREDIT_PACK_SAR_COST, lang, 0)})
                    </button>
                  )}
                  {onRedeemCreditPerk && (
                    <button
                      type="button"
                      onClick={() => setPerksExpanded((prev) => !prev)}
                      className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.creditsPerksBtn}
                    </button>
                  )}
                </div>
              </div>

              {/* 10,000 Credits -> 15% Coupon Progress */}
              <div className="mt-2 border-t border-white/10 pt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5 text-[11px]">
                  {couponProgress.couponsAvailable > 0 ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <ArbishCouponBadge size={54} />
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1 rounded-md border border-red-400/45 bg-red-600/20 px-2 py-0.5 font-bold text-red-100">
                          <span>
                            {couponProgress.couponsAvailable}× {t.coupon25Label}
                          </span>
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {couponProgress.latestCode && (
                            <button
                              type="button"
                              onClick={handleCopyCouponCode}
                              className="inline-flex w-fit items-center gap-1 rounded border border-white/15 bg-zinc-800 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-amber-200 hover:bg-zinc-700"
                            >
                              <span>{couponProgress.latestCode}</span>
                              {copiedCoupon ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3 text-zinc-400" />
                              )}
                            </button>
                          )}
                          {onOpenCouponClaim && (
                            <button
                              type="button"
                              onClick={onOpenCouponClaim}
                              className="inline-flex items-center gap-1 rounded border border-amber-400/55 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-red-500"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>{t.couponClaimBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 text-zinc-300">
                      <ArbishCouponBadge
                        size={42}
                        locked={(hud.careerStats.claimedCoupons?.length ?? 0) === 0}
                      />
                      <span>{t.couponMilestoneHint}</span>
                      {(hud.careerStats.claimedCoupons?.length ?? 0) > 0 && onOpenCouponClaim && (
                        <button
                          type="button"
                          onClick={onOpenCouponClaim}
                          className="inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                        >
                          <span>
                            {t.couponViewClaimedBtn} ({hud.careerStats.claimedCoupons?.length})
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    {couponProgress.currentIntoTier.toLocaleString()} /{' '}
                    {COUPON_CREDIT_MILESTONE.toLocaleString()} Cr
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400 transition-all"
                    style={{ width: `${couponProgress.pct}%` }}
                  />
                </div>
              </div>

              {perksExpanded && (onRedeemCreditPerk || onBuyCreditsWithMoney) && (
                <div className="mt-3 border-t border-white/10 pt-3 space-y-3">
                  {onBuyCreditsWithMoney && (
                    <div className="rounded-lg border border-amber-400/30 bg-amber-500/[0.07] p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
                            <span>{t.buyCreditsTitle}</span>
                            <span className="font-mono-tabular text-[10px] font-bold text-amber-300">
                              ({t.buyCreditsRateTag})
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-0.5">
                            {hud.money >= CREDIT_PACK_SAR_COST
                              ? t.buyCreditsDesc
                              : `${t.buyCreditsNeedCash} · ${formatRiyal(hud.money, lang, 0)}`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={hud.money < CREDIT_PACK_SAR_COST}
                            onClick={() => onBuyCreditsWithMoney(1)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                              hud.money >= CREDIT_PACK_SAR_COST
                                ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                                : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                            }`}
                          >
                            <Coins className="h-3.5 w-3.5" />
                            <span>
                              {t.buyCreditsBtn} ({formatRiyal(CREDIT_PACK_SAR_COST, lang, 0)})
                            </span>
                          </button>
                          {hud.money >= CREDIT_PACK_SAR_COST * 5 && (
                            <button
                              type="button"
                              onClick={() => onBuyCreditsWithMoney(5)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
                            >
                              <span>
                                {t.buyCreditsBulkBtn} ({formatRiyal(CREDIT_PACK_SAR_COST * 5, lang, 0)})
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {onRedeemCreditPerk && (
                    <div>
                      <div className="text-xs font-semibold text-zinc-200">{t.creditsPerksTitle}</div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{t.creditsPerksDesc}</p>
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {CREDIT_PERKS.map((perk) => {
                          const canAfford = (hud.careerStats.credits ?? 0) >= perk.cost;
                          return (
                            <button
                              key={perk.id}
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onRedeemCreditPerk(perk.id)}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start text-xs transition-colors ${
                                canAfford
                                  ? 'border-amber-400/35 bg-zinc-950/85 hover:border-amber-300/60 hover:bg-zinc-800'
                                  : 'border-white/8 bg-zinc-950/45 opacity-55 cursor-not-allowed'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate">
                                  {isRtl ? perk.titleAr : perk.titleEn}
                                </div>
                                <div className="text-[10px] text-zinc-400 line-clamp-1">
                                  {isRtl ? perk.descAr : perk.descEn}
                                </div>
                              </div>
                              <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                                {perk.cost} Cr
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* D3 Pie Chart: Breakdown of Orders Served This Shift */}
            <ShiftOrdersPieChart
              breakdown={hud.shiftOrderBreakdown}
              totalOrdersFallback={hud.shiftOrdersServed}
              lang={lang}
            />

            {/* Daily Mission Status on Shift Summary */}
            <div
              className={`mt-4 rounded-xl border px-4 py-3 ${
                dm.completed
                  ? 'border-emerald-500/40 bg-emerald-950/25'
                  : 'border-amber-400/35 bg-zinc-900/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Target
                    className={`h-4 w-4 shrink-0 ${
                      dm.completed ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span className="font-bold text-white">{t.dailyMissionTitle}</span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className={dm.completed ? 'font-semibold text-emerald-300' : 'text-zinc-300'}>
                    {dmCopy.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono-tabular">
                  <span className="text-zinc-200">
                    {dmProgressText}/{dm.target} {dmCopy.unit}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className={dm.completed ? 'font-bold text-emerald-400' : 'font-bold text-amber-300'}>
                    {dm.completed
                      ? `${t.dailyMissionCompletedBadge} (+${formatRiyal(dm.reward, lang, 0)})`
                      : `+${formatRiyal(dm.reward, lang, 0)}`}
                  </span>
                </div>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    dm.completed ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  style={{ width: `${dmPct}%` }}
                />
              </div>
            </div>

            {!hud.shiftFailed && !hud.soldToSheruBhai && !hud.unlimitedShiftMode && (hud.shiftNumber + 1) % 10 === 0 && (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-500/45 bg-red-950/25 px-4 py-2.5 text-xs">
                <Zap className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-amber-300">
                    {t.shift} {hud.shiftNumber + 1} · {t.rushShiftTitle}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-300">{t.rushShiftDesc}</div>
                </div>
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setReviewsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{reviewsExpanded ? t.reviewsHideBtn : t.reviewsCheckBtn}</span>
                <span className="font-mono-tabular text-amber-300">
                  ({hud.rating.toFixed(1)}★ · {hud.totalReviewsCount ?? hud.reviews?.length ?? 0})
                </span>
              </button>
              {reviewsExpanded && (
                <div className="mt-3">
                  <CustomerReviewsPanel
                    embedded
                    reviews={hud.reviews ?? []}
                    rating={hud.rating}
                    totalReviewsCount={hud.totalReviewsCount ?? hud.reviews?.length ?? 0}
                    lang={lang}
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              {hud.shiftFailed ? (
                <>
                  {hud.shiftNumber > 1 && (
                    <button
                      type="button"
                      onClick={() => onStartShift(1, false, false)}
                      className="rounded-lg border border-white/12 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
                    >
                      {t.restartShift1}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartShift(hud.shiftNumber, false, false)}
                    className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${fest.primaryButtonClass}`}
                  >
                    {t.restartCurrentShift(hud.shiftNumber)}
                  </button>
                </>
              ) : hud.soldToSheruBhai ? (
                <button
                  type="button"
                  onClick={() =>
                    shiftEndMode === 'drive-home' && onStartDriveToWork
                      ? onStartDriveToWork(1, false)
                      : onStartShift(1, false, false)
                  }
                  className="rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-6 py-2.5 text-sm font-extrabold text-zinc-950 shadow-lg hover:from-amber-400 hover:to-yellow-300 transition-colors"
                >
                  {shiftEndMode === 'drive-home' && onStartDriveToWork
                    ? t.driveBackNextShiftBtn(1)
                    : t.sheruRestartShift1Btn}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onStartShift(1, false, false)}
                    className="rounded-lg border border-white/12 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
                  >
                    {t.restartShift1}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartShift(hud.shiftNumber, false, true)}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-600/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-600/25 transition-colors"
                  >
                    {t.unlimitedShiftBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      shiftEndMode === 'drive-home' && onStartDriveToWork
                        ? onStartDriveToWork(hud.shiftNumber + 1, false)
                        : onStartShift(hud.shiftNumber + 1, false, false)
                    }
                    className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${fest.primaryButtonClass}`}
                  >
                    {shiftEndMode === 'drive-home' && onStartDriveToWork
                      ? t.driveBackNextShiftBtn(hud.shiftNumber + 1)
                      : t.startNextShift(hud.shiftNumber + 1)}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <h1 className="font-display text-2xl font-bold text-white text-balance">
              {showGuideOnly
                ? t.guideTitle
                : !isLatestVersion
                  ? `${versionMeta.label} · ${versionMeta.title}`
                  : t.titleHeading}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {!showGuideOnly && !isLatestVersion ? versionMeta.description : t.titleDesc}
            </p>

            {!showGuideOnly && !isLatestVersion && (
              <div className="mt-3 rounded-xl border border-amber-400/50 bg-amber-500/[0.08] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-xs font-extrabold text-amber-200">
                        {isRtl
                          ? `آلة الزمن نشطة — تلعب الآن ${versionMeta.label}`
                          : `Time Machine Active — Playing ${versionMeta.label}`}
                      </div>
                      <div className="text-[11px] text-zinc-300">
                        {versionMeta.highlights.join(' · ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {unlimitedVersionTravel ? (
                      <span className="font-mono tabular-nums rounded bg-black/45 px-2 py-1 text-[11px] font-bold text-amber-200">
                        {isRtl ? '∞ وقت غير محدود' : '∞ Unlimited'}
                      </span>
                    ) : (
                      versionTravelState.windowStartedAt !== null &&
                      !versionTravelState.windowExpired && (
                        <span className="font-mono tabular-nums rounded bg-black/45 px-2 py-1 text-[11px] font-bold text-amber-200">
                          {formatCountdownMmSs(versionRemainingMs)}
                        </span>
                      )
                    )}
                    {onOpenVersionSwitcher && (
                      <button
                        type="button"
                        onClick={onOpenVersionSwitcher}
                        className="rounded-lg border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 hover:bg-amber-500/35 transition-colors whitespace-nowrap"
                      >
                        {isRtl ? 'كل الإصدارات (46)' : 'All Versions (46)'}
                      </button>
                    )}
                    {onSelectGameVersion && (
                      <button
                        type="button"
                        onClick={() => onSelectGameVersion(LATEST_GAME_VERSION)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>{isRtl ? 'العودة إلى v3.7' : 'Return to v3.7'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!showGuideOnly && hud.sheruOwned && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-yellow-400/50 bg-gradient-to-r from-amber-500/18 via-yellow-500/10 to-zinc-900/95 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Crown className="h-4 w-4 text-yellow-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-yellow-300">{t.sheruCoBossTitle}</div>
                    <div className="text-[11px] text-zinc-300">{t.sheruCoBossPerk}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="rounded bg-yellow-400/20 px-2.5 py-1 text-[11px] font-bold text-yellow-200 whitespace-nowrap shrink-0">
                    {t.sheruWorkingBadge}
                  </span>
                  {onTriggerSheruFarewell && (
                    <button
                      type="button"
                      onClick={onTriggerSheruFarewell}
                      className="rounded-lg border border-red-400/50 bg-red-500/15 px-2.5 py-1 text-[11px] font-bold text-red-200 hover:bg-red-500/25 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.sheruFarewellBtn}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Latest Owner Announcement from raed020160 */}
            {!showGuideOnly && verNum >= 2.7 && (announcements.length > 0 || isOwnerUsername(playerName)) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] px-3.5 py-2.5">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <Megaphone className="mt-0.5 h-4 w-4 text-amber-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-bold text-amber-300">{t.announceLatestLabel}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        <Crown className="h-3 w-3 text-amber-300" />
                        <span>{OWNER_USERNAME}</span>
                      </span>
                      {announcements[0]?.title && (
                        <>
                          <span aria-hidden="true" className="text-zinc-600">
                            ·
                          </span>
                          <span className="font-semibold text-zinc-100 truncate">
                            {announcements[0].title}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-zinc-300">
                      {announcements[0]
                        ? announcements[0].message
                        : t.announceEmpty}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAnnouncements}
                  className="rounded-lg border border-amber-400/45 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors whitespace-nowrap shrink-0"
                >
                  {announcements.length > 0 ? t.announceCheckAll : t.announcePostBtn}
                </button>
              </div>
            )}

            {/* Daily Mission Assigned on First Login Each Day */}
            {!showGuideOnly && versionMeta.allowDailyChallenges && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 ${
                  dm.completed
                    ? 'border-emerald-500/40 bg-emerald-950/25'
                    : 'border-amber-400/35 bg-zinc-900/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Target
                      className={`h-4 w-4 shrink-0 ${
                        dm.completed ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    />
                    <span className="font-bold uppercase tracking-wider text-amber-300">
                      {t.dailyMissionTitle}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span
                      className={
                        dm.completed
                          ? 'font-semibold text-emerald-300'
                          : dm.assignedOnFirstLoginToday
                            ? 'font-semibold text-sky-300'
                            : 'text-zinc-400'
                      }
                    >
                      {dm.completed
                        ? t.dailyMissionCompletedBadge
                        : dm.assignedOnFirstLoginToday
                          ? t.dailyMissionNewToday
                          : t.dailyMissionActiveLabel}
                    </span>
                  </div>
                  <span
                    className={`font-mono-tabular text-xs font-bold ${
                      dm.completed ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    +{formatRiyal(dm.reward, lang, 0)}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-sm font-semibold text-white">{dmCopy.title}</div>
                  <div className="font-mono-tabular text-xs font-semibold text-zinc-200">
                    {dmProgressText}/{dm.target} {dmCopy.unit}
                  </div>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dm.completed ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    style={{ width: `${dmPct}%` }}
                  />
                </div>

                <p className="mt-1.5 text-[11px] text-zinc-400">{t.dailyMissionResetsHint}</p>
              </div>
            )}

            {/* Classic Era Summary Strip (Pre-Alpha / Alpha) */}
            {!showGuideOnly && isRetroProto && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-amber-500/30 bg-zinc-900/90 px-3 py-2.5">
                  <div className="text-[11px] text-zinc-400">Build Era</div>
                  <div className="mt-0.5 font-mono-tabular text-sm font-bold text-amber-300">
                    {versionMeta.label}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-zinc-900/90 px-3 py-2.5">
                  <div className="text-[11px] text-zinc-400">Menu Size</div>
                  <div className="mt-0.5 font-mono-tabular text-sm font-bold text-white">
                    {filteredMenuItems.length} {filteredMenuItems.length === 1 ? 'Item' : 'Items'}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-zinc-900/90 px-3 py-2.5">
                  <div className="text-[11px] text-zinc-400">Service Type</div>
                  <div className="mt-0.5 text-sm font-bold text-zinc-200">Walk-In Only</div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-zinc-900/90 px-3 py-2.5">
                  <div className="text-[11px] text-zinc-400">Weather / Sprint</div>
                  <div className="mt-0.5 text-sm font-bold text-zinc-400">Not Yet Added</div>
                </div>
              </div>
            )}

            {/* 4-Tile Career Progress Strip + Career Rank Bar (v1.0+) */}
            {!showGuideOnly && verNum >= 1.0 && (
              <>
                <div className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${fest.cardSurfaceClass}`}>
                  <div className="flex items-center gap-2 text-xs">
                    <Award className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="text-zinc-400">{t.careerBadgeRank}</span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="font-bold text-amber-300">
                      {(() => {
                        const highest = getHighestUnlockedBadge(hud.careerStats);
                        if (!highest) return t.careerBadgeUnranked;
                        return lang === 'ar' ? highest.nameAr : highest.nameEn;
                      })()}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="font-mono-tabular text-zinc-300">
                      {(() => {
                        const earned = CAREER_BADGES.filter((b) =>
                          isBadgeUnlocked(b, hud.careerStats)
                        ).length;
                        const next = getNextMilestoneBadge(hud.careerStats);
                        if (!next) {
                          return t.careerBadgesEarned(earned, CAREER_BADGES.length);
                        }
                        return `${earned}/${CAREER_BADGES.length} · ${hud.careerStats.totalOrdersServed}/${next.requiredOrders} ${t.careerBadgeOrders}`;
                      })()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenLeaderboard}
                      className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.leaderboardBtn}
                    </button>
                    <span aria-hidden="true" className="text-zinc-700">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={onOpenReport}
                      className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.careerViewBadges}
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <div className={`rounded-xl border px-3 py-2.5 ${fest.cardSurfaceClass}`}>
                    <div className="text-[11px] text-zinc-400">{t.careerHighShift}</div>
                    <div className="mt-0.5 font-mono-tabular text-base font-bold text-amber-300">
                      #{maxUnlockedShift}
                    </div>
                  </div>
                  <div className={`rounded-xl border px-3 py-2.5 ${fest.cardSurfaceClass}`}>
                    <div className="text-[11px] text-zinc-400">{t.careerBurgers}</div>
                    <div className="mt-0.5 font-mono-tabular text-base font-bold text-white">
                      {hud.careerStats.totalBurgersServed}
                    </div>
                  </div>
                  <div className={`rounded-xl border px-3 py-2.5 ${fest.cardSurfaceClass}`}>
                    <div className="text-[11px] text-zinc-400">{t.careerEarned}</div>
                    <div className="mt-0.5 font-mono-tabular text-base font-bold text-emerald-400">
                      {formatRiyal(hud.careerStats.totalMoneyEarned, lang, 0)}
                    </div>
                  </div>
                  <div className={`rounded-xl border px-3 py-2.5 ${fest.cardSurfaceClass}`}>
                    <div className="text-[11px] text-zinc-400">{t.careerBestStreak}</div>
                    <div className="mt-0.5 font-mono-tabular text-base font-bold text-orange-400">
                      {hud.careerStats.highestStreak}x
                    </div>
                  </div>
                  <div className={`rounded-xl border px-3 py-2.5 col-span-2 sm:col-span-1 ${fest.cardSurfaceClass}`}>
                    <div className="flex items-center justify-between gap-1 text-[11px] text-zinc-400">
                      <span>{t.creditsLabel}</span>
                      {onRedeemCreditPerk && (
                        <button
                          type="button"
                          onClick={() => setPerksExpanded((prev) => !prev)}
                          className="text-[10px] font-semibold text-amber-300 hover:text-amber-200 underline-offset-2 hover:underline"
                        >
                          {t.creditsPerksBtn}
                        </button>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono-tabular text-base font-bold text-amber-300">
                      <Coins className="h-3.5 w-3.5 shrink-0" />
                      <span>{(hud.careerStats.credits ?? 0).toLocaleString()}</span>
                      {(couponProgress.couponsAvailable > 0 ||
                        (hud.careerStats.claimedCoupons?.length ?? 0) > 0) && (
                        <button
                          type="button"
                          onClick={onOpenCouponClaim ?? handleCopyCouponCode}
                          title={couponProgress.latestCode ?? t.coupon25Label}
                          className="ml-auto inline-flex items-center gap-1 rounded border border-red-400/50 bg-red-600/25 px-1.5 py-0.5 text-[10px] font-bold text-red-100 hover:bg-red-600/40"
                        >
                          <ArbishCouponBadge size={18} />
                          <span>
                            {couponProgress.couponsAvailable > 0
                              ? `${couponProgress.couponsAvailable}× 15% · ${t.couponClaimBtn}`
                              : t.couponViewClaimedBtn}
                          </span>
                        </button>
                      )}
                      {(hud.careerStats.kidsMealCards?.length ?? 0) > 0 && onOpenKidsMealCard && (
                        <button
                          type="button"
                          onClick={onOpenKidsMealCard}
                          title={t.kidsCardModalTitle}
                          className="inline-flex items-center gap-1 rounded border border-emerald-400/55 bg-emerald-600/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-100 hover:bg-emerald-600/40"
                        >
                          <KidsMealCardBadge size={18} />
                          <span>{t.kidsCardBtnLabel}</span>
                        </button>
                      )}
                    </div>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-800" title={t.couponMilestoneHint}>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400"
                        style={{ width: `${couponProgress.pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {perksExpanded && (onRedeemCreditPerk || onBuyCreditsWithMoney) && (
                  <div className={`mt-2.5 rounded-xl border p-3 space-y-3 ${fest.cardSurfaceClass}`}>
                    {onBuyCreditsWithMoney && (
                      <div className="rounded-lg border border-amber-400/30 bg-amber-500/[0.07] p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-white">
                              <span>{t.buyCreditsTitle}</span>
                              <span className="font-mono-tabular text-[10px] font-bold text-amber-300">
                                ({t.buyCreditsRateTag})
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-zinc-400">
                              {hud.money >= CREDIT_PACK_SAR_COST
                                ? t.buyCreditsDesc
                                : `${t.buyCreditsNeedCash} · ${formatRiyal(hud.money, lang, 0)}`}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={hud.money < CREDIT_PACK_SAR_COST}
                              onClick={() => onBuyCreditsWithMoney(1)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                                hud.money >= CREDIT_PACK_SAR_COST
                                  ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                                  : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                              }`}
                            >
                              <Coins className="h-3.5 w-3.5" />
                              <span>
                                {t.buyCreditsBtn} ({formatRiyal(CREDIT_PACK_SAR_COST, lang, 0)})
                              </span>
                            </button>
                            {hud.money >= CREDIT_PACK_SAR_COST * 5 && (
                              <button
                                type="button"
                                onClick={() => onBuyCreditsWithMoney(5)}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
                              >
                                <span>
                                  {t.buyCreditsBulkBtn} ({formatRiyal(CREDIT_PACK_SAR_COST * 5, lang, 0)})
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {onRedeemCreditPerk && (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">{t.creditsPerksTitle}</span>
                          <span className="font-mono-tabular text-xs font-bold text-amber-300">
                            {(hud.careerStats.credits ?? 0).toLocaleString()} {t.creditsLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-400">{t.creditsPerksDesc}</p>
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {CREDIT_PERKS.map((perk) => {
                            const canAfford = (hud.careerStats.credits ?? 0) >= perk.cost;
                            return (
                              <button
                                key={perk.id}
                                type="button"
                                disabled={!canAfford}
                                onClick={() => onRedeemCreditPerk(perk.id)}
                                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start text-xs transition-colors ${
                                  canAfford
                                    ? 'border-amber-400/35 bg-zinc-950/85 hover:border-amber-300/60 hover:bg-zinc-800'
                                    : 'border-white/8 bg-zinc-950/45 opacity-55 cursor-not-allowed'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-white truncate">
                                    {isRtl ? perk.titleAr : perk.titleEn}
                                  </div>
                                  <div className="text-[10px] text-zinc-400 line-clamp-1">
                                    {isRtl ? perk.descAr : perk.descEn}
                                  </div>
                                </div>
                                <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                                  {perk.cost} Cr
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* 3 Feature Highlight Cards (v3.7 Final) */}
            {!showGuideOnly && isLatestVersion && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className={`rounded-xl border p-3 ${fest.cardSurfaceClass}`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                    <Flame className="h-3.5 w-3.5 text-red-400 shrink-0" />
                    <span>{t.homeFeat1Title}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-zinc-400">{t.homeFeat1Desc}</p>
                </div>
                <div className={`rounded-xl border p-3 ${fest.cardSurfaceClass}`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                    <Smartphone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>{t.homeFeat2Title}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-zinc-400">{t.homeFeat2Desc}</p>
                </div>
                <div className={`rounded-xl border p-3 ${fest.cardSurfaceClass}`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                    <Sparkles className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                    <span>{t.homeFeat3Title}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-zinc-400">{t.homeFeat3Desc}</p>
                </div>
              </div>
            )}

            {!showGuideOnly && (
              <div className="mt-4 space-y-3">
                {/* Required Unique & Locked Username Entry Card */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!usernameLocked) {
                      void ensureUsername();
                    }
                  }}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    nameError ||
                    usernameError ||
                    (!usernameLocked &&
                      (usernameAvailability === 'taken' ||
                        usernameAvailability === 'reserved-owner'))
                      ? 'border-red-500/70 bg-red-950/20'
                      : usernameLocked || usernameAvailability === 'available'
                        ? 'border-emerald-500/40 bg-zinc-900/95'
                        : 'border-amber-400/45 bg-zinc-900/95'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenAccountModal('picture')}
                        title="Change Profile Picture"
                        className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-amber-400/55 bg-zinc-950 hover:border-amber-300 shrink-0 flex items-center justify-center transition-colors"
                      >
                        {isSafeImageUrl(profilePicUrl) ? (
                          <img
                            src={profilePicUrl}
                            alt={playerName.trim() || 'Player'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User className="h-5 w-5 text-amber-400" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <label
                          htmlFor="arbish-username-input"
                          className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-white"
                        >
                          <span>{t.playerNameLabel}</span>
                          {isOwnerUsername(playerName) && (isOwnerAdmin || usernameLocked) && (
                            <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                              <Crown className="h-2.5 w-2.5 text-amber-300" />
                              <span>{t.ownerBadge}</span>
                            </span>
                          )}
                          {accountUsername && (
                            <span className="inline-flex items-center gap-0.5 rounded border border-sky-400/45 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                              <KeyRound className="h-2.5 w-2.5" />
                              <span>Account</span>
                            </span>
                          )}
                        </label>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isLatestVersion && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenAccountModal('account')}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                          >
                            <KeyRound className="h-3 w-3" />
                            <span>{accountUsername ? 'Account / Switch' : 'Account Login'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenAccountModal('picture')}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
                          >
                            <Camera className="h-3 w-3" />
                            <span>Profile Pic</span>
                          </button>
                        </>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          usernameLocked || usernameAvailability === 'available'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : usernameAvailability === 'taken' ||
                                usernameAvailability === 'reserved-owner'
                              ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                        }`}
                      >
                        {usernameLocked ? (
                          <>
                            <Lock className="h-2.5 w-2.5" />
                            <span>{t.usernameReadyBadge}</span>
                          </>
                        ) : usernameAvailability === 'checking' ? (
                          <span>{t.usernameCheckingBadge}</span>
                        ) : usernameAvailability === 'available' ? (
                          <>
                            <Check className="h-2.5 w-2.5" />
                            <span>{t.usernameAvailableBadge}</span>
                          </>
                        ) : usernameAvailability === 'taken' ? (
                          <span>{t.usernameTakenBadge}</span>
                        ) : usernameAvailability === 'reserved-owner' ? (
                          <span>{t.usernameReservedBadge}</span>
                        ) : (
                          <span>{t.usernameOptionalForSolo}</span>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="arbish-username-input"
                      ref={usernameInputRef}
                      type="text"
                      minLength={2}
                      maxLength={18}
                      readOnly={usernameLocked || party.connected}
                      disabled={usernameLocked || party.connected || usernameSaving}
                      value={playerName}
                      onChange={(e) => {
                        if (usernameLocked) return;
                        onPlayerNameChange(e.target.value);
                        if (e.target.value.trim().length >= 2) setNameError(false);
                      }}
                      placeholder={t.usernamePlaceholder}
                      className={`flex-1 rounded-lg border bg-zinc-950 px-3 py-2 text-sm font-semibold text-white placeholder:text-zinc-500 focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed ${
                        nameError ||
                        usernameError ||
                        (!usernameLocked &&
                          (usernameAvailability === 'taken' ||
                            usernameAvailability === 'reserved-owner'))
                          ? 'border-red-500 focus:border-red-400'
                          : usernameLocked || usernameAvailability === 'available'
                            ? 'border-emerald-500/35 focus:border-emerald-400'
                            : 'border-white/15 focus:border-amber-400'
                      }`}
                    />
                    {!usernameLocked &&
                      !party.connected &&
                      onOpenVirtualKeyboard &&
                      (consoleModeActive || hud.controllerConnected) && (
                        <button
                          type="button"
                          title={isRtl ? 'لوحة مفاتيح يد التحكم' : 'Controller Keyboard'}
                          onClick={() =>
                            onOpenVirtualKeyboard({
                              label: t.playerNameLabel,
                              initialValue: playerName,
                              maxLength: 18,
                              onCommit: (val) => {
                                onPlayerNameChange(val);
                                if (val.trim().length >= 2) setNameError(false);
                              },
                            })
                          }
                          className="inline-flex items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 p-2 text-sky-300 hover:bg-sky-500/25 transition-colors shrink-0"
                        >
                          <Keyboard className="h-4 w-4" />
                        </button>
                      )}
                    <button
                      type="submit"
                      disabled={usernameLocked || usernameSaving || !canSubmitUsername}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors shrink-0 whitespace-nowrap ${
                        usernameLocked
                          ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                          : canSubmitUsername && !usernameSaving
                            ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {usernameLocked ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>{t.usernameSavedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          <span>{usernameSaving ? t.usernameSavingBtn : t.usernameSaveBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                  {usernameLocked && (
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-300/90">
                      <Lock className="h-3 w-3 shrink-0" />
                      <span>{t.usernameLockedHint}</span>
                    </div>
                  )}
                  {!usernameLocked && !usernameError && usernameAvailability === 'available' && (
                    <div className="mt-1.5 text-xs font-medium text-emerald-300">
                      {t.usernameCheckAvailable}
                    </div>
                  )}
                  {!usernameLocked && !usernameError && usernameAvailability === 'taken' && (
                    <div className="mt-1.5 text-xs font-medium text-red-400">
                      {t.usernameCheckTaken}
                    </div>
                  )}
                  {!usernameLocked &&
                    !usernameError &&
                    usernameAvailability === 'reserved-owner' && (
                      <div className="mt-1.5 text-xs font-medium text-red-400">
                        {t.usernameCheckReserved}
                      </div>
                    )}
                  {(nameError || usernameError) && (
                    <div className="mt-1.5 text-xs font-medium text-red-400">
                      {usernameError ||
                        (usernameAvailability === 'taken'
                          ? t.usernameCheckTaken
                          : usernameAvailability === 'reserved-owner'
                            ? t.usernameCheckReserved
                            : t.usernameRequiredError)}
                    </div>
                  )}
                </form>

                {/* Online Co-op & Party Card (v2.5+) */}
                {versionMeta.allowMultiplayer ? (
                  <div className="rounded-xl border border-emerald-500/25 bg-zinc-900/90 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{t.partySectionTitle}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">{t.partySectionSub}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={onOpenCarCustomize}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-sky-200 hover:border-sky-400/60 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Car className="h-3.5 w-3.5 text-sky-400" />
                        <span>{t.carBtn}</span>
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/35"
                          style={{ backgroundColor: colorNumberToHex(carConfig.paintColor) }}
                        />
                      </button>
                      {onOpenBikeCustomize && (
                        <button
                          type="button"
                          onClick={onOpenBikeCustomize}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:border-emerald-400/60 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Bike className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{t.bikeBtn}</span>
                          {bikeConfig && (
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-white/35"
                              style={{ backgroundColor: colorNumberToHex(bikeConfig.paintColor) }}
                            />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onOpenUniform}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-100 hover:border-amber-400/50 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Shirt className="h-3.5 w-3.5 text-amber-300" />
                        <span>{t.uniformBtn}</span>
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/35"
                          style={{ backgroundColor: colorNumberToHex(uniformColor) }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-sm border border-white/35"
                          style={{ backgroundColor: colorNumberToHex(pantsColor) }}
                        />
                        <span
                          className="rounded border border-white/15 bg-zinc-900 px-1 py-0 text-[9px] font-bold"
                          style={{ color: activeRoleMeta.accentHex }}
                        >
                          {roleCopy[playerRole].title}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Offline Solo & Online Multiplayer Status */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                      isOnlineNetwork
                        ? 'border-emerald-500/25 bg-emerald-950/20 text-emerald-200'
                        : 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      {!isOnlineNetwork && <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                      <span>{t.soloOfflineHint}</span>
                    </span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      {t.soloOfflineReadyBadge}
                    </span>
                  </div>
                  {!isOnlineNetwork && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-[11px] font-medium text-red-200">
                      <WifiOff className="h-3.5 w-3.5 text-red-400 shrink-0" />
                      <span>{t.offlineMultiError}</span>
                    </div>
                  )}

                  {!party.connected && initialJoinCode && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-100">
                      <span>{t.invitedBanner(extractPartyCodeInput(initialJoinCode) || initialJoinCode)}</span>
                    </div>
                  )}

                  {!party.connected ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={onLeaveParty}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/45 bg-red-600/15 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/25 transition-colors whitespace-nowrap"
                        >
                          <Check className="h-3.5 w-3.5 text-red-400" />
                          <span>{t.modeSolo}</span>
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(party.connecting) || !isOnlineNetwork}
                          onClick={() => {
                            void (async () => {
                              if (!isOnlineNetwork) return;
                              if (await ensureUsername()) await onJoinPublic();
                            })();
                          }}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-950/45 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900/55 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {party.connecting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                          ) : (
                            <Globe className="h-3.5 w-3.5 text-sky-400" />
                          )}
                          <span>{party.connecting ? t.connectingOnlineBtn : t.modePublic}</span>
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(party.connecting) || !isOnlineNetwork}
                          onClick={() => {
                            void (async () => {
                              if (!isOnlineNetwork) return;
                              if (await ensureUsername()) {
                                await onCreateParty(customCodeInput.trim().toUpperCase() || undefined);
                              }
                            })();
                          }}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-600/20 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {party.connecting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-300" />
                          ) : (
                            <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                          <span>{party.connecting ? t.connectingOnlineBtn : t.createPartyBtn}</span>
                        </button>
                      </div>

                      {/* Optional Custom Party Code Input for Create Party */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void (async () => {
                            if (!isOnlineNetwork) return;
                            if (await ensureUsername()) {
                              await onCreateParty(customCodeInput.trim().toUpperCase() || undefined);
                            }
                          })();
                        }}
                        className="flex flex-col sm:flex-row sm:items-center gap-2"
                      >
                        <input
                          type="text"
                          maxLength={12}
                          value={customCodeInput}
                          onChange={(e) =>
                            setCustomCodeInput(
                              e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
                            )
                          }
                          placeholder={t.customPartyCodePlaceholder}
                          className="flex-1 rounded-lg border border-emerald-500/25 bg-zinc-950 px-3 py-1.5 font-mono-tabular text-xs uppercase text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                        />
                        {onOpenVirtualKeyboard && (consoleModeActive || hud.controllerConnected) && (
                          <button
                            type="button"
                            title={isRtl ? 'لوحة مفاتيح يد التحكم' : 'Controller Keyboard'}
                            onClick={() =>
                              onOpenVirtualKeyboard({
                                label: t.customPartyCodePlaceholder,
                                initialValue: customCodeInput,
                                maxLength: 12,
                                uppercaseOnly: true,
                                onCommit: (val) =>
                                  setCustomCodeInput(
                                    val.toUpperCase().replace(/[^A-Z0-9-]/g, '')
                                  ),
                              })
                            }
                            className="inline-flex items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 p-1.5 text-sky-300 hover:bg-sky-500/25 transition-colors shrink-0"
                          >
                            <Keyboard className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <span className="text-[11px] text-zinc-400 shrink-0">
                          {t.createCustomPartyHint}
                        </span>
                      </form>

                      {/* Join Existing Party by Code or Invite Link */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void (async () => {
                            if (!isOnlineNetwork) return;
                            if (!(await ensureUsername())) return;
                            const cleaned = extractPartyCodeInput(joinCodeInput);
                            if (cleaned) await onJoinPartyCode(cleaned);
                          })();
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          maxLength={180}
                          value={joinCodeInput}
                          onChange={(e) => setJoinCodeInput(e.target.value)}
                          placeholder={t.partyCodePlaceholder}
                          className="flex-1 rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 font-mono-tabular text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                        />
                        {onOpenVirtualKeyboard && (consoleModeActive || hud.controllerConnected) && (
                          <button
                            type="button"
                            title={isRtl ? 'لوحة مفاتيح يد التحكم' : 'Controller Keyboard'}
                            onClick={() =>
                              onOpenVirtualKeyboard({
                                label: t.partyCodePlaceholder,
                                initialValue: joinCodeInput,
                                maxLength: 32,
                                uppercaseOnly: true,
                                onCommit: (val) => setJoinCodeInput(val),
                              })
                            }
                            className="inline-flex items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 p-1.5 text-sky-300 hover:bg-sky-500/25 transition-colors shrink-0"
                          >
                            <Keyboard className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={
                            !isOnlineNetwork ||
                            Boolean(party.connecting) ||
                            extractPartyCodeInput(joinCodeInput).length < 3
                          }
                          className="rounded-lg bg-zinc-800 border border-white/12 px-3.5 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 transition-colors disabled:opacity-50 shrink-0 whitespace-nowrap"
                        >
                          {t.joinPartyBtn}
                        </button>
                      </form>

                      {party.connectionError && (
                        <div className="flex items-center gap-2 rounded-lg border border-red-500/45 bg-red-950/35 px-3 py-2 text-xs text-red-200">
                          <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                          <span>{party.connectionError}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5 rounded-lg border border-emerald-500/35 bg-emerald-950/20 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          <span className="text-xs font-bold text-white">
                            {party.isPrivateParty
                              ? `${t.partyTag}: ${party.roomCode}`
                              : `${t.modePublic} (${party.roomCode})`}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {party.isPrivateParty && party.roomCode && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(party.roomCode!).catch(() => {});
                                  setCopiedInvite('code');
                                  window.setTimeout(() => setCopiedInvite(null), 1800);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                              >
                                {copiedInvite === 'code' ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>{t.copiedInvite}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>{t.copyCodeBtn}</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const url = buildShareGameUrl({
                                    partyRoomCode: party.roomCode!,
                                  });
                                  navigator.clipboard?.writeText(url).catch(() => {});
                                  setCopiedInvite('link');
                                  window.setTimeout(() => setCopiedInvite(null), 1800);
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
                              >
                                {copiedInvite === 'link' ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>{t.copiedInvite}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>{t.copyInviteBtn}</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={onLeaveParty}
                            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:bg-red-950/60 hover:text-red-200 transition-colors whitespace-nowrap"
                          >
                            <LogOut className="h-3 w-3" />
                            <span>{t.leavePartyBtn}</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                          {t.partyMembersLabel} ({party.players.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {party.players.map((p) => {
                            const memberPantsColor =
                              typeof p.pantsColor === 'number' ? p.pantsColor : DEFAULT_PANTS_COLOR;
                            const memberRole = isValidPlayerRole(p.role)
                              ? p.role
                              : DEFAULT_PLAYER_ROLE;
                            const memberRoleMeta = PLAYER_ROLE_LIST.find(
                              (r) => r.id === memberRole
                            );
                            return (
                              <span
                                key={p.id}
                                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-950 px-2 py-1 text-[11px] font-medium text-zinc-100"
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                                  style={{
                                    backgroundColor: colorNumberToHex(p.shirtColor),
                                  }}
                                />
                                <span
                                  className="h-2.5 w-2.5 rounded-sm border border-white/25"
                                  style={{
                                    backgroundColor: colorNumberToHex(memberPantsColor),
                                  }}
                                />
                                <span>{p.name}</span>
                                {memberRole !== 'staff' && memberRoleMeta && (
                                  <span
                                    className="rounded border border-white/15 bg-zinc-900 px-1 py-0 text-[9px] font-bold"
                                    style={{ color: memberRoleMeta.accentHex }}
                                  >
                                    {memberRoleMeta.badge}
                                  </span>
                                )}
                                {(p.isOwner || isOwnerUsername(p.name)) && (
                                  <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1 py-0 text-[9px] font-extrabold text-amber-300">
                                    <Crown className="h-2.5 w-2.5 text-amber-300" />
                                    <span>{t.ownerBadge}</span>
                                  </span>
                                )}
                                {p.isHost && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300">
                                    <Crown className="h-2.5 w-2.5" />
                                    {t.hostBadge}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {party.localPlayerId !== party.hostPlayerId && (
                        <div className="text-[11px] text-emerald-300/90">{t.waitingForHost}</div>
                      )}
                    </div>
                  )}
                </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-zinc-900/75 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-zinc-300">
                      <span className="font-bold text-amber-300">
                        {isRtl ? 'وضع اللعب الفردي الكلاسيكي' : 'Classic Solo Mode'}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                        ·
                      </span>
                      <span className="text-zinc-400">
                        {isRtl
                          ? 'اللعب الجماعي والأطراف الخاصة أضيفت في v2.5.'
                          : 'Public Online & Private Parties arrived in v2.5.'}
                      </span>
                    </div>
                    {onSelectGameVersion && (
                      <button
                        type="button"
                        onClick={() => onSelectGameVersion(LATEST_GAME_VERSION)}
                        className="rounded-md bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30 transition-colors whitespace-nowrap"
                      >
                        {isRtl ? 'العودة إلى v3.7' : 'Return to v3.7'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {showGuideOnly && (
              <div ref={recipeBookRef}>
                <RecipeBookPanel
                  lang={lang}
                  fest={fest}
                  selectedRecipeRequest={selectedGuideRecipeReq}
                />
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2">
              <div className={`rounded-xl border p-3.5 ${fest.cardSurfaceClass}`}>
                <div className="text-xs font-semibold text-zinc-200">{t.controls}</div>
                <ul className="mt-2 space-y-1.5 text-xs text-zinc-400">
                  <li className="sm:hidden text-amber-200/90">{t.ctrlMobile}</li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-zinc-200">WASD / Space / X</span> — {t.ctrlWalk}
                  </li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-zinc-200">Drag / Arrows / L / V</span> —{' '}
                    {t.ctrlLook}
                  </li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-zinc-200">C / Z / +/- / 0</span> — {t.ctrlFly}
                  </li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-zinc-200">Click / E · 1–8 · [ ]</span> —{' '}
                    {t.ctrlInteract}
                  </li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-amber-300">O / U / ` / G</span> —{' '}
                    {t.ctrlCamExtra}
                  </li>
                  <li className="hidden sm:list-item">
                    <span className="font-mono-tabular text-emerald-300">J / Y / Tab / M</span> —{' '}
                    {t.ctrlQuickActions}
                  </li>
                  <li>
                    <span className="font-mono-tabular text-sky-300">PS5 / Xbox / Pad</span> —{' '}
                    {t.ctrlController}{' '}
                    <span className="text-zinc-500">
                      (Options / Menu = Console Menu · D-Pad = Menus)
                    </span>
                  </li>
                </ul>
              </div>

              <div className={`rounded-xl border p-3.5 ${fest.cardSurfaceClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-zinc-200">
                    {t.menuTitle} ({filteredMenuItems.length})
                  </div>
                  {showGuideOnly && (
                    <span className="text-[10px] text-zinc-400">
                      {lang === 'ar' ? 'اضغط لعرض الوصفة' : 'Click item for recipe'}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'all', label: t.menuFilterAll },
                      { id: 'burgers', label: t.menuFilterBurgers },
                      { id: 'sides', label: t.menuFilterSides },
                      { id: 'meals', label: t.menuFilterMeals },
                      { id: 'drinks', label: t.menuFilterDrinks },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMenuCategory(tab.id)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                        menuCategory === tab.id
                          ? fest.activeStationClass
                          : 'bg-zinc-800/90 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <ul className="mt-2 grid grid-cols-1 gap-1 max-h-32 overflow-y-auto pr-1 text-xs text-zinc-400">
                  {filteredMenuItems.map((item) => (
                    <li key={item.id}>
                      {showGuideOnly ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGuideRecipeReq((prev) => ({
                              itemId: item.id,
                              nonce: (prev?.nonce ?? 0) + 1,
                            }));
                            recipeBookRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start',
                            });
                          }}
                          className="w-full flex items-center justify-between gap-2 rounded px-1.5 py-0.5 text-start hover:bg-white/10 transition-colors"
                        >
                          <span className="text-zinc-200 truncate">
                            {menuCopy[item.id].shortName}
                          </span>
                          <span className="font-mono-tabular font-semibold text-red-400 shrink-0">
                            {formatRiyal(item.price, lang, 0)}
                          </span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-200 truncate">
                            {menuCopy[item.id].shortName}
                          </span>
                          <span className="font-mono-tabular font-semibold text-red-400 shrink-0">
                            {formatRiyal(item.price, lang, 0)}
                          </span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 sm:mt-6 flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              {showGuideOnly ? (
                <div className="w-full flex justify-end">
                  <button
                    type="button"
                    onClick={onCloseGuide}
                    className={`w-full sm:w-auto rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${fest.primaryButtonClass}`}
                  >
                    {t.backToKitchen}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-2 py-1">
                      <Languages className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                      <span className="text-[11px] font-semibold text-zinc-300 whitespace-nowrap">
                        {t.languageOptionLabel}:
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeLang('en')}
                        className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          lang === 'en'
                            ? fest.activeTabClass
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeLang('ar')}
                        className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          lang === 'ar'
                            ? fest.activeTabClass
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        العربية
                      </button>
                      {isLatestVersion && (
                        <button
                          type="button"
                          onClick={onOpenLanguagePicker}
                          className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                            lang !== 'en' && lang !== 'ar'
                              ? fest.activeTabClass
                              : 'border border-sky-400/35 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                          }`}
                        >
                          <span data-no-translate="true">
                            {lang !== 'en' && lang !== 'ar'
                              ? `${activeLangMeta.nativeName} · 105+`
                              : '105+ Languages'}
                          </span>
                        </button>
                      )}
                    </div>

                    {verNum >= 2.0 && (
                      <div className="flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-900 p-1">
                        <button
                          type="button"
                          onClick={() => setUnlimitedMode(false)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            !unlimitedMode
                              ? fest.activeStationClass
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {t.shiftModeStandard}
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnlimitedMode(true)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            unlimitedMode
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {t.shiftModeUnlimited}
                        </button>
                      </div>
                    )}

                    {!unlimitedMode && maxUnlockedShift > 1 && (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="arbish-shift-select"
                          className="text-xs font-semibold text-zinc-300 whitespace-nowrap"
                        >
                          {t.homeShiftSelectLabel}:
                        </label>
                        {maxUnlockedShift <= 100 ? (
                          <select
                            id="arbish-shift-select"
                            value={selectedShift}
                            onChange={(e) => setSelectedShift(Number(e.target.value) || 1)}
                            className="rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-2 font-mono-tabular text-xs font-semibold text-amber-300 focus:border-amber-400 focus:outline-none"
                          >
                            {Array.from(
                              { length: maxUnlockedShift },
                              (_, idx) => maxUnlockedShift - idx
                            ).map((num) => (
                              <option key={num} value={num}>
                                {num === 25 && !hud.sheruDeparted
                                  ? `🦁 ${t.shift} ${num} (Sheru Bhai)`
                                  : num % 10 === 0
                                    ? `⚡ ${t.shift} ${num} (${t.rushShiftBadge})`
                                    : `${t.shift} ${num}`}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id="arbish-shift-select"
                            type="number"
                            min={1}
                            max={maxUnlockedShift}
                            value={selectedShift}
                            onChange={(e) => {
                              const n = Number(e.target.value);
                              setSelectedShift(
                                Number.isFinite(n)
                                  ? Math.max(1, Math.min(maxUnlockedShift, Math.round(n)))
                                  : 1
                              );
                            }}
                            className="w-24 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-2 font-mono-tabular text-xs font-semibold text-amber-300 focus:border-amber-400 focus:outline-none"
                          />
                        )}
                        {selectedShift % 10 === 0 && (
                          <span className="inline-flex items-center gap-1 rounded border border-red-400/50 bg-red-600/20 px-2 py-1 text-[10px] font-bold text-amber-300 whitespace-nowrap">
                            <Zap className="h-3 w-3 text-amber-400" />
                            <span>{t.rushShiftBadge}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        void (async () => {
                          if (!party.connected || (await ensureUsername())) {
                            await onStartShift(selectedShift, false, unlimitedMode);
                          }
                        })();
                      }}
                      className={`w-full sm:w-auto rounded-lg px-6 py-3 sm:py-2.5 text-sm font-semibold shadow-lg transition-colors whitespace-nowrap ${
                        unlimitedMode
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-900/30 hover:from-emerald-500 hover:to-teal-500'
                          : fest.primaryButtonClass
                      }`}
                    >
                      {party.connected && versionMeta.allowMultiplayer
                        ? t.startPartyShift
                        : unlimitedMode && verNum >= 2.0
                          ? t.unlimitedShiftBtn
                          : isRetroProto
                            ? isRtl
                              ? `تشغيل ${versionMeta.label} الكلاسيكي (وردية ${selectedShift})`
                              : `Play Classic ${versionMeta.label} (Shift ${selectedShift})`
                            : t.homeClockInShift(selectedShift)}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

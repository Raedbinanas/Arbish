import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Ban,
  Bot,
  Camera,
  Car,
  Check,
  Clock,
  Cloud,
  CloudRain,
  Coffee,
  Coins,
  Copy,
  Crown,
  DollarSign,
  EyeOff,
  Feather,
  Flag,
  Flame,
  Gauge,
  Globe,
  History,
  Infinity as InfinityIcon,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Maximize2,
  Megaphone,
  Moon,
  Move,
  Navigation,
  Package,
  Palette,
  PauseCircle,
  Pin,
  PinOff,
  RefreshCw,
  Rocket,
  RotateCcw,
  RotateCw,
  Search,
  Send,
  Server,
  Shield,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Sunset,
  Terminal,
  Ticket,
  Trash2,
  Trophy,
  Undo2,
  UserMinus,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { CAREER_BADGES } from '../game/badges';
import { formatRiyal, Language, WORKER_LABELS } from '../game/i18n';
import {
  AnnouncementTag,
  ARBISH_MENU,
  CustomClothesItem,
  GameHudSnapshot,
  MenuItemId,
  OmniToolMode,
  OmniToolSpawnKind,
  OWNER_EVENT_CATALOG,
  OwnerAnnouncement,
  PartyRoomSnapshot,
  PendingUpdateState,
  StaffAdminGrantRecord,
  SupplyItemId,
  WORKER_CATALOG,
  isOwnerUsername,
} from '../game/types';

export type AdminActionId =
  | 'add-100'
  | 'add-1000'
  | 'add-10000'
  | 'add-50000'
  | 'add-tips-500'
  | 'double-money'
  | 'custom-cash'
  | 'add-credits'
  | 'reset-money'
  | 'max-stock'
  | 'infinite-stock'
  | 'restock-item'
  | 'jump-shift'
  | 'skip-time'
  | 'set-noon'
  | 'set-sunset'
  | 'set-rush'
  | 'set-night'
  | 'set-weather-sunny'
  | 'set-weather-cloudy'
  | 'set-weather-rainy'
  | 'cycle-weather'
  | 'complete-shift'
  | 'spawn-customer'
  | 'spawn-online'
  | 'party-rush'
  | 'serve-all'
  | 'serve-ticket'
  | 'accept-ticket'
  | 'cancel-ticket'
  | 'clear-orders'
  | 'clean-burnt'
  | 'instant-cook'
  | 'max-rating'
  | 'complete-challenge'
  | 'roll-challenge'
  | 'toggle-online-pause'
  | 'hire-all-workers'
  | 'fire-all-workers'
  | 'hire-worker'
  | 'fire-worker'
  | 'toggle-godmode'
  | 'toggle-auto-serve'
  | 'toggle-freeze-clock'
  | 'toggle-speed'
  | 'toggle-super-speed'
  | 'toggle-super-jump'
  | 'toggle-bright-lights'
  | 'toggle-fly'
  | 'toggle-noclip'
  | 'toggle-afk'
  | 'toggle-freecam'
  | 'spawn-car'
  | 'clear-hands'
  | 'tp-counter'
  | 'tp-grill'
  | 'tp-prep'
  | 'tp-storage'
  | 'tp-loft'
  | 'tp-bathroom'
  | 'tp-plaza'
  | 'tp-drinks'
  | 'tp-roof'
  | 'add-100000'
  | 'max-tips'
  | 'mega-jackpot'
  | 'extend-shift'
  | 'finish-shift-goal'
  | 'mega-rush'
  | 'auto-clean-kitchen'
  | 'add-streak-25'
  | 'toggle-neon-overdrive'
  | 'toggle-wide-fov'
  | 'toggle-infinite-supplies'
  | 'toggle-double-payout'
  | 'toggle-turbo-kitchen'
  | 'toggle-unlimited-shift'
  | 'spawn-vip-guest'
  | 'spawn-sheru-bhai'
  | 'farewell-sheru-bhai'
  | 'refill-patience'
  | 'clear-missed'
  | 'set-latenight'
  | 'tp-fryer'
  | 'tp-street'
  | 'serve-walkins'
  | 'dispatch-online'
  | 'give-self-item'
  | 'omni-toggle'
  | 'add-1000000'
  | 'add-tips-10000'
  | 'jump-shift-plus5'
  | 'spawn-vip-wave-10'
  | 'make-all-vip'
  | 'serve-25-instant'
  | 'mega-kitchen'
  | 'clear-traffic'
  | 'reset-traffic'
  | 'toggle-freeze-customers'
  | 'toggle-infinite-patience'
  | 'toggle-weather-lock'
  | 'toggle-party-lights'
  | 'toggle-low-gravity'
  | 'set-speed-mult'
  | 'set-clock-hour'
  | 'seat-all-guests'
  | 'clear-guests'
  | 'reset-equipment'
  | 'spawn-car-convoy'
  | 'unlock-all-badges'
  | 'boost-career-stats'
  | 'boost-daily-streak'
  | 'skip-tutorial'
  | 'max-everything'
  | 'reset-career';

const STOCK_ITEMS: Array<{ key: SupplyItemId; label: string }> = [
  { key: 'buns', label: 'Brioche Buns' },
  { key: 'patties', label: 'Smash Patties' },
  { key: 'chicken', label: 'Chicken Strips' },
  { key: 'cheese', label: 'Cheese Slices' },
  { key: 'fries', label: 'Fries Packs' },
  { key: 'sides', label: 'Sides / Bites' },
  { key: 'veggies', label: 'Fresh Veggies' },
  { key: 'sauces', label: 'Arbish Sauces' },
  { key: 'drinks', label: 'Pepsi & Cups' },
];

interface AdminReportItem {
  id: string;
  category: 'bug' | 'lag' | 'map' | 'orders' | 'other';
  message: string;
  context: {
    shiftNumber: number;
    station: string;
    device: string;
    lang: string;
  };
  status: 'open' | 'fixed';
  createdAt: string;
  fixedAt: string | null;
}

interface AdminModalProps {
  open: boolean;
  lang: Language;
  token: string | null;
  hud: GameHudSnapshot;
  party: PartyRoomSnapshot;
  onTokenChange: (token: string | null) => void;
  onExecuteCommand: (action: AdminActionId, value?: number) => void;
  onToggleOmniTool?: () => void;
  onSetOmniToolMode?: (mode: OmniToolMode) => void;
  onSetOmniToolSpawnKind?: (kind: OmniToolSpawnKind) => void;
  onUndoOmniTool?: () => void;
  onResetOmniToolWorld?: () => void;
  onModeratePlayer: (
    action: string,
    opts?: { targetPlayerId?: string; clientId?: string; message?: string; reason?: string }
  ) => void;
  onRunEventCommand?: (rawCmd: string) => Promise<{ ok: boolean; message: string }>;
  onRunGlobalAbuse?: (opts: {
    abuseAction: string;
    scope?: 'my' | 'all';
    targetScope?: 'others' | 'all';
    message?: string;
    liveTyping?: boolean;
    amount?: number;
    count?: number;
    item?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onAnnouncementsChange?: (items: OwnerAnnouncement[]) => void;
  onCustomClothesChange?: () => void;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  lang,
  token,
  hud,
  party,
  onTokenChange,
  onExecuteCommand,
  onToggleOmniTool,
  onSetOmniToolMode,
  onSetOmniToolSpawnKind,
  onUndoOmniTool,
  onResetOmniToolWorld,
  onModeratePlayer,
  onRunEventCommand,
  onRunGlobalAbuse,
  onAnnouncementsChange,
  onCustomClothesChange,
  onClose,
}) => {
  const [mode, setMode] = useState<'env-locked' | 'claimed' | 'unclaimed'>('claimed');
  const [authenticated, setAuthenticated] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [shiftInput, setShiftInput] = useState(String(hud.shiftNumber));
  const [customCashInput, setCustomCashInput] = useState('5000');
  const [partyCashInput, setPartyCashInput] = useState('1000');
  const [tab, setTab] = useState<
    | 'controls'
    | 'abuse'
    | 'world'
    | 'players'
    | 'live'
    | 'announce'
    | 'clothes'
    | 'updates'
    | 'server'
    | 'reports'
  >('controls');
  const [updateState, setUpdateState] = useState<PendingUpdateState | null>(null);
  const [updateRooms, setUpdateRooms] = useState<
    Array<{ code: string; isPrivate: boolean; players: number; shift: number; previewActive: boolean }>
  >([]);
  const [loadingUpdates, setLoadingUpdates] = useState(false);
  const [updateActionBusy, setUpdateActionBusy] = useState(false);
  const [updateFeedback, setUpdateFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stageVersionInput, setStageVersionInput] = useState('3.9');
  const [stageTitleInput, setStageTitleInput] = useState('');
  const [stageNotesInput, setStageNotesInput] = useState('');
  const [abuseScope, setAbuseScope] = useState<'all' | 'my'>('all');
  const [abuseTargetScope, setAbuseTargetScope] = useState<'others' | 'all'>('others');
  const [abuseSpawnCount, setAbuseSpawnCount] = useState(3);
  const [abuseAnnounceText, setAbuseAnnounceText] = useState('');
  const [abuseLiveTyping, setAbuseLiveTyping] = useState(true);
  const [abuseCreditInput, setAbuseCreditInput] = useState('1000');
  const [abuseGiftMenuId, setAbuseGiftMenuId] = useState<MenuItemId>('truffle-smash');
  const [abuseBusy, setAbuseBusy] = useState(false);
  const [abuseStatus, setAbuseStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const abuseLiveTimerRef = React.useRef<number | null>(null);
  const [actionLog, setActionLog] = useState<Array<{ id: number; label: string; time: string }>>([]);
  const [controlFilter, setControlFilter] = useState('');
  const [clockSliderHour, setClockSliderHour] = useState(18);
  const [reports, setReports] = useState<AdminReportItem[]>([]);
  const [reportFilter, setReportFilter] = useState<'all' | 'open' | 'fixed'>('all');
  const [loadingReports, setLoadingReports] = useState(false);
  const [customClothesList, setCustomClothesList] = useState<CustomClothesItem[]>([]);
  const [clothesFilter, setClothesFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>(
    'pending'
  );
  const [loadingClothes, setLoadingClothes] = useState(false);
  const [aiReviewingPending, setAiReviewingPending] = useState(false);
  const [aiClothesBanner, setAiClothesBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [clothesNoteById, setClothesNoteById] = useState<Record<string, string>>({});
  const [adminAnnouncements, setAdminAnnouncements] = useState<OwnerAnnouncement[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annTag, setAnnTag] = useState<AnnouncementTag>('plan');
  const [annPinned, setAnnPinned] = useState(true);
  const [annBroadcastLive, setAnnBroadcastLive] = useState(true);
  const [annBusy, setAnnBusy] = useState(false);
  const [serverOverview, setServerOverview] = useState<{
    activeRooms: number;
    rooms: Array<{ code: string; isPrivate: boolean; players: number; shift: number }>;
    totalConnectedPeers: number;
    leaderboardCount: number;
    claimedUsernamesCount: number;
    openReports: number;
    totalReports: number;
    announcementsCount: number;
  } | null>(null);
  const [serverLeaderboard, setServerLeaderboard] = useState<
    Array<{
      clientId: string;
      playerName: string;
      highestShiftReached: number;
      totalBurgersServed: number;
      totalMoneyEarned: number;
      totalOrdersServed: number;
      shiftsCompleted: number;
    }>
  >([]);
  const [serverUsernames, setServerUsernames] = useState<
    Array<{ name: string; key: string; clientId: string; lockedAt: string }>
  >([]);
  const [serverSearch, setServerSearch] = useState('');
  const [loadingServer, setLoadingServer] = useState(false);
  const [confirmLbReset, setConfirmLbReset] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [nextPwd, setNextPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [changingPwd, setChangingPwd] = useState(false);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdOutput, setCmdOutput] = useState<string | null>(null);
  const [eventScope, setEventScope] = useState<'my' | 'all'>('my');
  const [broadcastInput, setBroadcastInput] = useState('');
  const [selfMenuIdx, setSelfMenuIdx] = useState(0);
  const [playerGiftMenuId, setPlayerGiftMenuId] = useState<MenuItemId>('classic-burger');
  const [staffAdmins, setStaffAdmins] = useState<StaffAdminGrantRecord[]>([]);
  const [staffGrantInput, setStaffGrantInput] = useState('');
  const [staffGrantMsg, setStaffGrantMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [staffGrantBusy, setStaffGrantBusy] = useState(false);

  useEffect(() => {
    setShiftInput(String(hud.shiftNumber));
  }, [hud.shiftNumber]);

  const fetchStatus = useCallback(async () => {
    setLoadingStatus(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = (await res.json()) as {
        mode: 'env-locked' | 'claimed' | 'unclaimed';
        authenticated: boolean;
      };
      setMode(data.mode);
      setAuthenticated(data.authenticated);
      if (!data.authenticated && token) {
        onTokenChange(null);
      }
    } catch {
      setError('Unable to reach server admin verification.');
    } finally {
      setLoadingStatus(false);
    }
  }, [token, onTokenChange]);

  const fetchReports = useCallback(async () => {
    if (!token) return;
    setLoadingReports(true);
    try {
      const res = await fetch('/api/admin/reports', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { reports: AdminReportItem[] };
        setReports(data.reports || []);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setLoadingReports(false);
    }
  }, [token]);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await fetch('/api/announcements');
      if (res.ok) {
        const data = (await res.json()) as { announcements?: OwnerAnnouncement[] };
        const list = Array.isArray(data.announcements) ? data.announcements : [];
        setAdminAnnouncements(list);
        onAnnouncementsChange?.(list);
      }
    } catch {
      // Ignore transient load error
    }
  }, [onAnnouncementsChange]);

  const fetchServerData = useCallback(async () => {
    if (!token) return;
    setLoadingServer(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ovRes, lbRes, unRes] = await Promise.all([
        fetch('/api/admin/server-overview', { headers }),
        fetch('/api/admin/leaderboard', { headers }),
        fetch('/api/admin/usernames', { headers }),
      ]);
      if (ovRes.ok) {
        setServerOverview(await ovRes.json());
      }
      if (lbRes.ok) {
        const lbData = (await lbRes.json()) as { entries?: typeof serverLeaderboard };
        setServerLeaderboard(Array.isArray(lbData.entries) ? lbData.entries : []);
      }
      if (unRes.ok) {
        const unData = (await unRes.json()) as { usernames?: typeof serverUsernames };
        setServerUsernames(Array.isArray(unData.usernames) ? unData.usernames : []);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setLoadingServer(false);
    }
  }, [token]);

  const fetchStaffAdmins = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/staff-admins', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { staffAdmins?: StaffAdminGrantRecord[] };
        setStaffAdmins(Array.isArray(data.staffAdmins) ? data.staffAdmins : []);
      }
    } catch {
      // Ignore transient load error
    }
  }, [token]);

  const fetchCustomClothes = useCallback(async () => {
    if (!token) return;
    setLoadingClothes(true);
    try {
      const res = await fetch('/api/admin/custom-clothes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { items?: CustomClothesItem[] };
        setCustomClothesList(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setLoadingClothes(false);
    }
  }, [token]);

  const fetchPendingUpdates = useCallback(async () => {
    if (!token) return;
    setLoadingUpdates(true);
    try {
      const res = await fetch('/api/admin/updates', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          state?: PendingUpdateState;
          rooms?: Array<{
            code: string;
            isPrivate: boolean;
            players: number;
            shift: number;
            previewActive: boolean;
          }>;
        };
        if (data.state) setUpdateState(data.state);
        if (Array.isArray(data.rooms)) setUpdateRooms(data.rooms);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setLoadingUpdates(false);
    }
  }, [token]);

  const handleToggleServerPreview = async (roomCode: string, enabled: boolean) => {
    if (!token) return;
    setUpdateActionBusy(true);
    setUpdateFeedback(null);
    try {
      const res = await fetch('/api/admin/updates/preview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ roomCode, enabled }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        roomCode?: string;
        state?: PendingUpdateState;
      } | null;
      if (!res.ok || !data?.ok) {
        setUpdateFeedback({ ok: false, text: data?.error || 'Could not update preview mode.' });
      } else {
        if (data.state) setUpdateState(data.state);
        setUpdateFeedback({
          ok: true,
          text: enabled
            ? `Preview enabled on your server (${data.roomCode || roomCode}) ONLY. Other servers stay on the published version.`
            : `Preview disabled on server (${data.roomCode || roomCode}).`,
        });
        void fetchPendingUpdates();
      }
    } catch {
      setUpdateFeedback({ ok: false, text: 'Network error while toggling server preview.' });
    } finally {
      setUpdateActionBusy(false);
    }
  };

  const handlePublishUpdateAllServers = async () => {
    if (!token) return;
    setUpdateActionBusy(true);
    setUpdateFeedback(null);
    try {
      const res = await fetch('/api/admin/updates/publish', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        roomsAffected?: number;
        peersAffected?: number;
        state?: PendingUpdateState;
      } | null;
      if (!res.ok || !data?.ok) {
        setUpdateFeedback({ ok: false, text: data?.error || 'Could not publish update.' });
      } else {
        if (data.state) setUpdateState(data.state);
        setUpdateFeedback({
          ok: true,
          text: `Published update v${data.state?.publishedWebVersion || ''} to ALL servers (${data.roomsAffected ?? 0} room(s), ${data.peersAffected ?? 0} player(s) notified)!`,
        });
        void fetchPendingUpdates();
      }
    } catch {
      setUpdateFeedback({ ok: false, text: 'Network error while publishing update.' });
    } finally {
      setUpdateActionBusy(false);
    }
  };

  const handleStagePendingUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setUpdateActionBusy(true);
    setUpdateFeedback(null);
    try {
      const res = await fetch('/api/admin/updates/stage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          webVersion: stageVersionInput.trim(),
          title: stageTitleInput.trim(),
          notes: stageNotesInput.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        state?: PendingUpdateState;
      } | null;
      if (!res.ok || !data?.ok) {
        setUpdateFeedback({ ok: false, text: data?.error || 'Could not stage update.' });
      } else {
        if (data.state) setUpdateState(data.state);
        setStageTitleInput('');
        setStageNotesInput('');
        setUpdateFeedback({
          ok: true,
          text: `Staged pending update v${data.state?.pendingWebVersion || stageVersionInput} for owner review!`,
        });
        void fetchPendingUpdates();
      }
    } catch {
      setUpdateFeedback({ ok: false, text: 'Network error while staging update.' });
    } finally {
      setUpdateActionBusy(false);
    }
  };

  const handleReviewClothes = async (
    id: string,
    nextStatus: 'approved' | 'rejected' | 'pending'
  ) => {
    if (!token) return;
    try {
      const reviewNote = (clothesNoteById[id] ?? '').trim();
      const res = await fetch(`/api/admin/custom-clothes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus, reviewNote }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item?: CustomClothesItem };
        if (data.item) {
          setCustomClothesList((prev) =>
            prev.map((c) => (c.id === id ? data.item! : c))
          );
          onCustomClothesChange?.();
        }
      }
    } catch {
      setError('Could not update custom clothes status.');
    }
  };

  const handleAiReviewPending = async () => {
    if (!token) return;
    setAiReviewingPending(true);
    setAiClothesBanner(null);
    try {
      const res = await fetch('/api/admin/custom-clothes/ai-review-pending', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reviewedCount?: number;
        approvedCount?: number;
        rejectedCount?: number;
        items?: CustomClothesItem[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAiClothesBanner({
          ok: false,
          text: data.error || 'AI Avatar Inspector failed to review pending designs.',
        });
        if (Array.isArray(data.items)) {
          setCustomClothesList(data.items);
        }
        return;
      }
      if (Array.isArray(data.items)) {
        setCustomClothesList(data.items);
      }
      onCustomClothesChange?.();
      setAiClothesBanner({
        ok: true,
        text:
          data.reviewedCount && data.reviewedCount > 0
            ? `AI Inspector checked ${data.reviewedCount} pending design(s): ${data.approvedCount ?? 0} approved, ${data.rejectedCount ?? 0} flagged.`
            : 'No pending designs left to inspect.',
      });
    } catch {
      setAiClothesBanner({
        ok: false,
        text: 'Network error running AI Avatar Inspector.',
      });
    } finally {
      setAiReviewingPending(false);
    }
  };

  const handleDeleteClothes = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/custom-clothes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCustomClothesList((prev) => prev.filter((c) => c.id !== id));
        onCustomClothesChange?.();
      }
    } catch {
      setError('Could not delete custom clothes submission.');
    }
  };

  useEffect(() => {
    if (open) {
      fetchStatus();
    }
  }, [open, fetchStatus]);

  useEffect(() => {
    if (open && authenticated && token) {
      fetchReports();
      fetchStaffAdmins();
      fetchCustomClothes();
      fetchPendingUpdates();
    }
  }, [
    open,
    authenticated,
    token,
    fetchReports,
    fetchStaffAdmins,
    fetchCustomClothes,
    fetchPendingUpdates,
  ]);

  if (!open) return null;

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passcode.trim().length < 6) {
      setError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setError('Passcodes do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Could not claim owner admin.');
        return;
      }
      onTokenChange(data.token);
      setAuthenticated(true);
      setMode('claimed');
      setPasscode('');
      setConfirmPasscode('');
    } catch {
      setError('Network error while claiming admin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passcode.trim()) {
      setError('Enter your owner passcode.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Invalid owner passcode.');
        return;
      }
      onTokenChange(data.token);
      setAuthenticated(true);
      setPasscode('');
    } catch {
      setError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } finally {
      onTokenChange(null);
      setAuthenticated(false);
      setReports([]);
    }
  };

  const runAction = async (action: AdminActionId, value?: number) => {
    if (!token) {
      setAuthenticated(false);
      return;
    }
    setError(null);
    try {
      const res = await fetch('/api/admin/authorize-action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });
      if (res.status === 401) {
        onTokenChange(null);
        setAuthenticated(false);
        setError('Session expired. Please re-authenticate.');
        return;
      }
      if (!res.ok) {
        setError('Action denied by server.');
        return;
      }

      onExecuteCommand(action, value);
      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setActionLog((prev) => [
        {
          id: Date.now() + Math.random(),
          label: value !== undefined ? `${action} (${value})` : action,
          time: timeStr,
        },
        ...prev.slice(0, 11),
      ]);
    } catch {
      setError('Could not verify action with server.');
    }
  };

  const findPlayerByName = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return undefined;
    return (
      party.players.find((p) => p.name.toLowerCase() === q) ??
      party.players.find((p) => p.name.toLowerCase().includes(q))
    );
  };

  const handleRunSlashCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cmdInput.trim();
    if (!raw) return;
    const normalized = raw.startsWith('/') ? raw.slice(1) : raw;
    const parts = normalized.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'help':
        setCmdOutput(
          '/credits <n> · /event <name> [my|all] · /maxall · /omni · /megakitchen · /1m · /vip10 · /sheru · /convoy · /freezecust · /infpatience · /lockweather · /partylights · /lowgrav · /speedmult <1-8> · /clock <12-27> · /seatall · /clearguests · /resetequip · /unlockbadges · /boostcareer · /streak7 · /skiptut · /fly · /noclip · /superspeed · /superjump · /god · /infstock · /doublepay · /turbo · /endless · /vip · /patience · /clearmissed · /bright · /neon · /fov · /car · /clean · /extend · /goal · /megarush · /jackpot · /servewalkins · /dispatchapps · /give <item> · /cash <n> · /shift <n> · /rain /sunny /cloudy · /noon /sunset /night /latenight · /fryer /street /roof /drinks /plaza · /kick <name> · /kickall · /clearchat · /ban <name> · /freeze <name> · /tp <name> · /bring <name> · /sendallplaza · /broadcast <msg>'
        );
        return;
      case 'omni':
        await runAction('omni-toggle');
        setCmdOutput('Toggled Owner Omni-Tool.');
        break;
      case 'megakitchen':
        await runAction('mega-kitchen');
        setCmdOutput('Enabled Mega Kitchen Overdrive!');
        break;
      case '1m':
        await runAction('add-1000000');
        setCmdOutput('Added +1,000,000 SAR Treasury Drop.');
        break;
      case 'vip10':
        await runAction('spawn-vip-wave-10');
        setCmdOutput('Spawned 10 VIP Guests.');
        break;
      case 'allvip':
        await runAction('make-all-vip');
        setCmdOutput('Upgraded all active guests to VIP.');
        break;
      case 'serve25':
        await runAction('serve-25-instant');
        setCmdOutput('Granted +25 instant served orders.');
        break;
      case 'cleartraffic':
        await runAction('clear-traffic');
        setCmdOutput('Cleared boulevard traffic.');
        break;
      case 'resettraffic':
        await runAction('reset-traffic');
        setCmdOutput('Restored boulevard traffic.');
        break;
      case 'fly':
        await runAction('toggle-fly');
        setCmdOutput('Toggled Fly Mode.');
        break;
      case 'noclip':
        await runAction('toggle-noclip');
        setCmdOutput('Toggled Noclip.');
        break;
      case 'superspeed':
        await runAction('toggle-super-speed');
        setCmdOutput('Toggled 4x Super Speed.');
        break;
      case 'superjump':
        await runAction('toggle-super-jump');
        setCmdOutput('Toggled Super Jump.');
        break;
      case 'god':
      case 'godmode':
        await runAction('toggle-godmode');
        setCmdOutput('Toggled God Mode.');
        break;
      case 'bright':
        await runAction('toggle-bright-lights');
        setCmdOutput('Toggled Full Bright Lights.');
        break;
      case 'car':
        await runAction('spawn-car');
        setCmdOutput('Spawned VIP drop-off car.');
        break;
      case 'clearhands':
        await runAction('clear-hands');
        setCmdOutput('Cleared held item.');
        break;
      case 'autoserve':
        await runAction('toggle-auto-serve');
        setCmdOutput('Toggled Auto-Serve.');
        break;
      case 'rush':
        await runAction('party-rush');
        setCmdOutput('Spawned VIP Rush Wave.');
        break;
      case 'serveall':
        await runAction('serve-all');
        setCmdOutput('Served all active orders.');
        break;
      case 'restock':
        await runAction('infinite-stock');
        setCmdOutput('Restocked all ingredients to 999.');
        break;
      case 'cash': {
        const amt = Math.max(1, Math.min(1_000_000, Math.round(Number(arg) || 1000)));
        await runAction('custom-cash', amt);
        setCmdOutput(`Added +${amt} SAR.`);
        break;
      }
      case 'credits':
      case 'credit': {
        const creditAmt = Math.max(1, Math.min(1_000_000, Math.round(Number(arg) || 500)));
        await runAction('add-credits', creditAmt);
        setCmdOutput(`Admin Abuse: +${creditAmt.toLocaleString()} Credits granted.`);
        break;
      }
      case 'shift': {
        const s = Math.max(1, Math.min(100, Math.round(Number(arg) || 1)));
        await runAction('jump-shift', s);
        setCmdOutput(`Jumped to Shift ${s}.`);
        break;
      }
      case 'rain':
        await runAction('set-weather-rainy');
        setCmdOutput('Weather set to Rainy.');
        break;
      case 'sunny':
        await runAction('set-weather-sunny');
        setCmdOutput('Weather set to Sunny.');
        break;
      case 'cloudy':
        await runAction('set-weather-cloudy');
        setCmdOutput('Weather set to Cloudy.');
        break;
      case 'noon':
        await runAction('set-noon');
        setCmdOutput('Clock set to Noon.');
        break;
      case 'sunset':
        await runAction('set-sunset');
        setCmdOutput('Clock set to Sunset.');
        break;
      case 'night':
        await runAction('set-night');
        setCmdOutput('Clock set to Night.');
        break;
      case 'broadcast':
      case 'say':
        if (!arg) {
          setCmdOutput('Usage: /broadcast <message>');
          return;
        }
        onModeratePlayer('broadcast', { message: arg });
        setCmdOutput(`Broadcasted: "${arg}"`);
        break;
      case 'event':
      case 'events': {
        if (!onRunEventCommand) {
          setCmdOutput('Event command handler unavailable.');
          return;
        }
        const res = await onRunEventCommand(raw);
        setCmdOutput(res.message);
        return;
      }
      case 'kick': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('kick-player', { targetPlayerId: target.id });
        setCmdOutput(`Kicked ${target.name}.`);
        break;
      }
      case 'ban': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('ban-player', { targetPlayerId: target.id });
        setCmdOutput(`Banned ${target.name}.`);
        break;
      }
      case 'unban': {
        const q = arg.trim().toLowerCase();
        const b = party.banned.find((entry) => entry.name.toLowerCase().includes(q));
        if (!b) {
          setCmdOutput(`No banned player matching "${arg}".`);
          return;
        }
        onModeratePlayer('unban-player', { clientId: b.clientId });
        setCmdOutput(`Unbanned ${b.name}.`);
        break;
      }
      case 'freeze': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('player-freeze', { targetPlayerId: target.id });
        setCmdOutput(`Toggled freeze on ${target.name}.`);
        break;
      }
      case 'flyplayer': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('player-fly', { targetPlayerId: target.id });
        setCmdOutput(`Toggled Fly Mode on ${target.name}.`);
        break;
      }
      case 'mute': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('player-mute', { targetPlayerId: target.id });
        setCmdOutput(`Toggled mute on ${target.name}.`);
        break;
      }
      case 'tp': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('tp-to-player', { targetPlayerId: target.id });
        setCmdOutput(`Teleporting to ${target.name}...`);
        break;
      }
      case 'bring': {
        const target = findPlayerByName(arg);
        if (!target) {
          setCmdOutput(`Player "${arg}" not found in room.`);
          return;
        }
        onModeratePlayer('bring-player', { targetPlayerId: target.id });
        setCmdOutput(`Summoned ${target.name} to you.`);
        break;
      }
      case 'neon':
        await runAction('toggle-neon-overdrive');
        setCmdOutput('Toggled Neon Overdrive glow.');
        break;
      case 'fov':
        await runAction('toggle-wide-fov');
        setCmdOutput('Toggled Wide 85° Camera FOV.');
        break;
      case 'clean':
        await runAction('auto-clean-kitchen');
        setCmdOutput('Deep cleaned kitchen, restored 5.0★ & topped up stock.');
        break;
      case 'extend':
        await runAction('extend-shift');
        setCmdOutput('Added +3 minutes to active shift.');
        break;
      case 'goal':
        await runAction('finish-shift-goal');
        setCmdOutput('Marked shift order target complete.');
        break;
      case 'megarush':
        await runAction('mega-rush');
        setCmdOutput('Triggered Mega Rush Wave!');
        break;
      case 'jackpot':
        await runAction('mega-jackpot');
        setCmdOutput('MEGA JACKPOT granted (+250,000 SAR, 5.0★, +50 Streak).');
        break;
      case 'roof':
        await runAction('tp-roof');
        setCmdOutput('Teleported to Arbish Bites Rooftop.');
        break;
      case 'drinks':
        await runAction('tp-drinks');
        setCmdOutput('Teleported to Drink Cooler.');
        break;
      case 'plaza':
        await runAction('tp-plaza');
        setCmdOutput('Teleported to Naseem Square Plaza.');
        break;
      case 'sendallplaza':
        onModeratePlayer('send-all-plaza');
        setCmdOutput('Teleported all online players to Naseem Square Plaza.');
        break;
      case 'infstock':
        await runAction('toggle-infinite-supplies');
        setCmdOutput('Toggled Infinite Ingredients.');
        break;
      case 'doublepay':
        await runAction('toggle-double-payout');
        setCmdOutput('Toggled 2x Revenue & Tips.');
        break;
      case 'turbo':
        await runAction('toggle-turbo-kitchen');
        setCmdOutput('Toggled 3x Turbo Kitchen Speed.');
        break;
      case 'endless':
        await runAction('toggle-unlimited-shift');
        setCmdOutput('Toggled Unlimited Endless Shift Mode.');
        break;
      case 'vip':
        await runAction('spawn-vip-guest');
        setCmdOutput('Spawned VIP Suited Guest.');
        break;
      case 'sheru':
      case 'sherubhai':
        await runAction('spawn-sheru-bhai');
        setCmdOutput('Spawned Sheru Bhai & 2 Bodyguards!');
        break;
      case 'sherufarewell':
      case 'farewell':
      case 'nosheru':
        await runAction('farewell-sheru-bhai');
        setCmdOutput('Started Sheru Bhai farewell departure cutscene.');
        break;
      case 'patience':
        await runAction('refill-patience');
        setCmdOutput('Refilled 100% patience for all active guests & app orders.');
        break;
      case 'clearmissed':
        await runAction('clear-missed');
        setCmdOutput('Cleared missed orders & restored 5.0★ rating.');
        break;
      case 'latenight':
        await runAction('set-latenight');
        setCmdOutput('Clock set to Closing Rush (2:00 AM).');
        break;
      case 'fryer':
        await runAction('tp-fryer');
        setCmdOutput('Teleported to Fryer.');
        break;
      case 'street':
        await runAction('tp-street');
        setCmdOutput('Teleported to Naseem Square Boulevard.');
        break;
      case 'servewalkins':
        await runAction('serve-walkins');
        setCmdOutput('Served all active walk-in guests.');
        break;
      case 'dispatchapps':
        await runAction('dispatch-online');
        setCmdOutput('Dispatched all active app orders.');
        break;
      case 'clearchat':
        onModeratePlayer('clear-chat');
        setCmdOutput('Cleared party chat.');
        break;
      case 'kickall':
        onModeratePlayer('kick-all-players');
        setCmdOutput('Kicked all non-admin players from the room.');
        break;
      case 'give': {
        const menuList = Object.values(ARBISH_MENU);
        const q = arg.trim().toLowerCase();
        const idx = q
          ? menuList.findIndex(
              (m) => m.id.toLowerCase().includes(q) || m.shortName.toLowerCase().includes(q)
            )
          : selfMenuIdx;
        if (idx < 0) {
          setCmdOutput(`Menu item "${arg}" not found.`);
          return;
        }
        await runAction('give-self-item', idx);
        setCmdOutput(`Spawned ${menuList[idx].shortName} tray.`);
        break;
      }
      case 'freezecust':
        await runAction('toggle-freeze-customers');
        setCmdOutput('Toggled Freeze Customers.');
        break;
      case 'infpatience':
        await runAction('toggle-infinite-patience');
        setCmdOutput('Toggled Infinite Guest Patience.');
        break;
      case 'lockweather':
        await runAction('toggle-weather-lock');
        setCmdOutput('Toggled Weather Lock.');
        break;
      case 'partylights':
        await runAction('toggle-party-lights');
        setCmdOutput('Toggled Party Neon Light Show.');
        break;
      case 'lowgrav':
        await runAction('toggle-low-gravity');
        setCmdOutput('Toggled Low Gravity Moon Jump.');
        break;
      case 'speedmult': {
        const mult = Math.max(1, Math.min(8, Math.round(Number(arg) || 2)));
        await runAction('set-speed-mult', mult);
        setCmdOutput(`Movement Speed Multiplier set to ${mult}x.`);
        break;
      }
      case 'clock': {
        const hr = Math.max(12, Math.min(27, Number(arg) || 18));
        await runAction('set-clock-hour', hr);
        setCmdOutput(`Shift Clock hour updated (${hr}).`);
        break;
      }
      case 'seatall':
        await runAction('seat-all-guests');
        setCmdOutput('Seated all queuing guests upstairs.');
        break;
      case 'clearguests':
        await runAction('clear-guests');
        setCmdOutput('Cleared all active guests & orders.');
        break;
      case 'resetequip':
        await runAction('reset-equipment');
        setCmdOutput('Reset all kitchen cooking stations.');
        break;
      case 'convoy':
        await runAction('spawn-car-convoy');
        setCmdOutput('Spawned VIP Drop-Off Convoy!');
        break;
      case 'unlockbadges':
        await runAction('unlock-all-badges');
        setCmdOutput(`Unlocked all ${CAREER_BADGES.length} career badges!`);
        break;
      case 'boostcareer':
        await runAction('boost-career-stats');
        setCmdOutput('Added +10 Shifts & +250 Burgers to career stats.');
        break;
      case 'streak7':
        await runAction('boost-daily-streak');
        setCmdOutput('Boosted Daily Streak +7 Days!');
        break;
      case 'skiptut':
        await runAction('skip-tutorial');
        setCmdOutput('Completed interactive tutorial.');
        break;
      case 'maxall':
        await runAction('max-everything');
        setCmdOutput('MAX EVERYTHING activated!');
        break;
      default:
        setCmdOutput(`Unknown command "/${cmd}". Type /help for commands.`);
        return;
    }
    setCmdInput('');
  };

  const toggleReportStatus = async (report: AdminReportItem) => {
    if (!token) return;
    const nextStatus = report.status === 'fixed' ? 'open' : 'fixed';
    const res = await fetch(`/api/admin/reports/${encodeURIComponent(report.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { report: AdminReportItem };
      setReports((prev) => prev.map((r) => (r.id === report.id ? data.report : r)));
    }
  };

  const deleteReport = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPwdMsg(null);
    if (!currentPwd.trim() || nextPwd.trim().length < 6) {
      setPwdMsg({ ok: false, text: 'Enter current password and a new password (min 6 chars).' });
      return;
    }
    setChangingPwd(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPasscode: currentPwd.trim(),
          newPasscode: nextPwd.trim(),
        }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setPwdMsg({ ok: false, text: data.error || 'Could not update password.' });
        return;
      }
      onTokenChange(data.token);
      setCurrentPwd('');
      setNextPwd('');
      setPwdMsg({ ok: true, text: 'Owner admin password updated!' });
    } catch {
      setPwdMsg({ ok: false, text: 'Network error updating password.' });
    } finally {
      setChangingPwd(false);
    }
  };

  const openReportCount = reports.filter((r) => r.status === 'open').length;
  const pendingClothesCount = customClothesList.filter((c) => c.status === 'pending').length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 p-3 sm:p-4">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-red-500/35 bg-zinc-950 p-4 sm:p-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/40 bg-red-600/20 text-red-400">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Owner Admin Console
              </h2>
              <p className="text-[11px] text-zinc-400">
                {authenticated
                  ? 'Authenticated owner session · Full restaurant override'
                  : mode === 'unclaimed'
                    ? 'First-run owner claim available (locks after setup)'
                    : 'Locked — Owner passcode required'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin"
              className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loadingStatus ? (
          <div className="py-10 text-center text-xs text-zinc-400">
            Checking server admin lock...
          </div>
        ) : !authenticated && mode === 'unclaimed' ? (
          <form onSubmit={handleClaim} className="mt-4 space-y-3.5">
            <div className="rounded-xl border border-amber-400/30 bg-amber-950/25 p-3 text-xs text-amber-200 leading-relaxed">
              Claim exclusive owner admin access by setting your private passcode now. Once claimed,
              nobody else can claim or open this panel without your passcode.
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Create Owner Passcode (min 6 chars)
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
                placeholder="Enter private passcode..."
                className="w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Confirm Passcode
              </label>
              <input
                type="password"
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="Repeat passcode..."
                className="w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{submitting ? 'Claiming...' : 'Claim Owner Admin'}</span>
              </button>
            </div>
          </form>
        ) : !authenticated ? (
          <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-3 text-xs text-zinc-300">
              <Lock className="h-4 w-4 text-red-400 shrink-0" />
              <span>
                Admin access is server-locked. Only the owner with the verified passcode can unlock
                kitchen controls, live inspector, or player reports.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Owner Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
                placeholder="Enter owner passcode..."
                className="w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>{submitting ? 'Verifying...' : 'Unlock Admin'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Live Owner Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-2.5 text-xs">
              <div>
                <div className="text-[10px] text-zinc-500">Shift / Clock</div>
                <div className="font-mono-tabular font-bold text-white">
                  #{hud.shiftNumber} · {hud.shiftClockLabel}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Balance</div>
                <div className="font-mono-tabular font-bold text-emerald-400">
                  {formatRiyal(hud.money, lang)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Rating / Streak</div>
                <div className="font-mono-tabular font-bold text-amber-300">
                  {hud.rating.toFixed(1)}★ · {hud.streak}x
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Active Tickets</div>
                <div className="font-mono-tabular font-bold text-sky-300">
                  {hud.tickets.length} open
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Staff On Duty</div>
                <div className="font-mono-tabular font-bold text-zinc-200">
                  {hud.workers.length}/{WORKER_CATALOG.length} active
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Shift Goal</div>
                <div className="font-mono-tabular font-bold text-red-300">
                  {hud.shiftOrdersServed}/{hud.shiftOrderTarget} served
                </div>
              </div>
            </div>

            {/* 10 Tabs: Controls | Abuse | World | Players | Live | Announce | Clothes | Updates | Server | Reports */}
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-1.5 rounded-lg bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setTab('controls')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'controls'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Zap className="h-3.5 w-3.5 shrink-0" />
                <span>Controls</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('abuse');
                  void fetchServerData();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-bold transition-colors ${
                  tab === 'abuse'
                    ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow'
                    : 'text-amber-300 hover:bg-amber-500/15 hover:text-amber-200'
                }`}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span>Abuse</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('world')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'world'
                    ? 'bg-emerald-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span>World</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('players');
                  void fetchStaffAdmins();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'players'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span>Players ({party.players.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('live')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'live'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Activity className="h-3.5 w-3.5 shrink-0" />
                <span>Live ({hud.tickets.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('announce');
                  void fetchAnnouncements();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'announce'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Megaphone className="h-3.5 w-3.5 shrink-0" />
                <span>Announce</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('clothes');
                  void fetchCustomClothes();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'clothes'
                    ? 'bg-sky-500 text-zinc-950 font-bold'
                    : pendingClothesCount > 0
                      ? 'text-sky-300 bg-sky-500/10 hover:bg-sky-500/20'
                      : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 shrink-0" />
                <span>Clothes ({pendingClothesCount})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('updates');
                  void fetchPendingUpdates();
                }}
                className={`relative inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-bold transition-colors ${
                  tab === 'updates'
                    ? 'bg-emerald-500 text-zinc-950'
                    : updateState?.pendingBuildId
                      ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50 hover:bg-amber-500/30'
                      : 'text-zinc-400 hover:text-white'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Updates{updateState?.pendingBuildId ? ' (1)' : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('server');
                  setConfirmLbReset(false);
                  void fetchServerData();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'server'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Server className="h-3.5 w-3.5 shrink-0" />
                <span>Server</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('reports');
                  fetchReports();
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  tab === 'reports'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Flag className="h-3.5 w-3.5 shrink-0" />
                <span>Reports ({openReportCount})</span>
              </button>
            </div>

            {updateState?.pendingBuildId && tab !== 'updates' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/50 bg-amber-950/35 px-3 py-2 text-xs text-amber-100">
                <div className="flex items-center gap-2 min-w-0">
                  <RotateCw className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="truncate font-semibold">
                    Pending Update ready: <strong>v{updateState.pendingWebVersion}</strong> —{' '}
                    {updateState.pendingTitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTab('updates');
                    void fetchPendingUpdates();
                  }}
                  className="shrink-0 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-zinc-950 hover:bg-amber-300"
                >
                  Open Updates
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            {tab === 'controls' ? (
              <div className="space-y-4">
                {/* 0. Quick Action Finder + /command Terminal */}
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/90 px-2.5 py-2">
                  <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={controlFilter}
                    onChange={(e) => setControlFilter(e.target.value)}
                    placeholder="Quick-find any owner action (e.g. badges, freeze, convoy, gravity, party, 1M, fly)..."
                    className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                  {controlFilter && (
                    <button
                      type="button"
                      onClick={() => setControlFilter('')}
                      className="text-[11px] font-semibold text-zinc-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {controlFilter.trim() && (
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-2.5">
                    {(
                      [
                        { id: 'max-everything', label: 'Max Everything (God Setup)' },
                        { id: 'add-credits', label: 'Admin Abuse: +500 Credits' },
                        { id: 'add-1000000', label: '+1,000,000 SAR' },
                        { id: 'mega-jackpot', label: 'Mega Jackpot (+250K)' },
                        { id: 'mega-kitchen', label: 'Mega Kitchen Overdrive' },
                        { id: 'infinite-stock', label: 'Fill Stock 999' },
                        { id: 'unlock-all-badges', label: 'Unlock All 30 Badges' },
                        { id: 'boost-career-stats', label: '+10 Shifts & +250 Burgers' },
                        { id: 'boost-daily-streak', label: '+7 Day Streak' },
                        { id: 'toggle-freeze-customers', label: 'Freeze Customers' },
                        { id: 'toggle-infinite-patience', label: 'Infinite Guest Patience' },
                        { id: 'seat-all-guests', label: 'Seat All Guests' },
                        { id: 'clear-guests', label: 'Clear All Guests' },
                        { id: 'spawn-car-convoy', label: 'Spawn VIP Car Convoy' },
                        { id: 'spawn-sheru-bhai', label: 'Spawn Sheru Bhai & Guards' },
                        { id: 'farewell-sheru-bhai', label: 'Sheru Leaves (Cutscene)' },
                        { id: 'toggle-party-lights', label: 'Party Neon Lights' },
                        { id: 'toggle-low-gravity', label: 'Low Gravity Moon Jump' },
                        { id: 'toggle-weather-lock', label: 'Lock Weather' },
                        { id: 'reset-equipment', label: 'Reset Kitchen Equipment' },
                        { id: 'skip-tutorial', label: 'Finish Tutorial' },
                        { id: 'toggle-fly', label: 'Toggle Fly' },
                        { id: 'toggle-noclip', label: 'Toggle Noclip' },
                        { id: 'toggle-godmode', label: 'Toggle God Mode' },
                        { id: 'serve-all', label: 'Serve All Orders' },
                        { id: 'tp-roof', label: 'Teleport Roof' },
                      ] as Array<{ id: AdminActionId; label: string }>
                    )
                      .filter(
                        (item) =>
                          item.label.toLowerCase().includes(controlFilter.trim().toLowerCase()) ||
                          item.id.toLowerCase().includes(controlFilter.trim().toLowerCase())
                      )
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => runAction(item.id)}
                          className="rounded-lg border border-emerald-400/35 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/40"
                        >
                          {item.label}
                        </button>
                      ))}
                  </div>
                )}

                <form
                  onSubmit={handleRunSlashCommand}
                  className="rounded-xl border border-red-500/25 bg-zinc-900/95 p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-red-400 shrink-0" />
                    <input
                      type="text"
                      value={cmdInput}
                      onChange={(e) => setCmdInput(e.target.value)}
                      placeholder="Type command: /maxall, /freezecust, /partylights, /lowgrav, /unlockbadges, /convoy, /help..."
                      className="flex-1 rounded-md border border-white/12 bg-zinc-950 px-2.5 py-1.5 font-mono-tabular text-xs text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 shrink-0"
                    >
                      Execute
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {[
                      '/maxall',
                      '/omni',
                      '/megakitchen',
                      '/1m',
                      '/vip10',
                      '/convoy',
                      '/partylights',
                      '/lowgrav',
                      '/unlockbadges',
                      '/serveall',
                      '/turbo',
                      '/infstock',
                      '/help',
                    ].map((quickCmd) => (
                      <button
                        key={quickCmd}
                        type="button"
                        onClick={() => setCmdInput(quickCmd)}
                        className="rounded bg-zinc-950 border border-white/10 px-2 py-0.5 font-mono-tabular text-[10px] text-zinc-300 hover:border-red-400/50 hover:text-white"
                      >
                        {quickCmd}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-lg border border-amber-400/25 bg-zinc-950/80 p-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        /event &lt;name&gt; [my|all]
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEventScope('my')}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            eventScope === 'my'
                              ? 'bg-sky-600 text-white'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white'
                          }`}
                        >
                          This Server (my)
                        </button>
                        <button
                          type="button"
                          onClick={() => setEventScope('all')}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            eventScope === 'all'
                              ? 'bg-amber-500 text-zinc-950'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white'
                          }`}
                        >
                          Every Server (all)
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {OWNER_EVENT_CATALOG.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            const cmd = `/event ${ev.id} ${eventScope}`;
                            setCmdInput(cmd);
                            if (onRunEventCommand) {
                              void onRunEventCommand(cmd).then((res) => setCmdOutput(res.message));
                            }
                          }}
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            ev.id === 'stop'
                              ? 'border-rose-500/40 bg-rose-950/40 text-rose-200 hover:bg-rose-900/60'
                              : eventScope === 'all'
                                ? 'border-amber-400/35 bg-amber-950/30 text-amber-200 hover:bg-amber-900/50'
                                : 'border-sky-400/35 bg-sky-950/30 text-sky-200 hover:bg-sky-900/50'
                          }`}
                        >
                          {ev.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                  {cmdOutput && (
                    <div className="font-mono-tabular text-[11px] text-emerald-300 px-1">
                      &gt; {cmdOutput}
                    </div>
                  )}
                </form>

                {/* 0.5 Owner Omni-Tool Command Center (raed020160 Only) */}
                <div className="rounded-xl border border-amber-400/45 bg-gradient-to-br from-amber-950/35 via-zinc-900 to-zinc-900 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Wand2 className="h-4 w-4 text-amber-300 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-amber-200">
                          Owner Omni-Tool — World Manipulator (raed020160 Only · Shortcut T)
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Grab & move any object, clone, scale, rotate, paint, spawn props/cars/VIPs, blink-teleport, launch skyward, or delete.
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (onToggleOmniTool) {
                            onToggleOmniTool();
                          } else {
                            void runAction('omni-toggle');
                          }
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          hud.omniToolActive
                            ? 'bg-amber-400 text-zinc-950 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                            : 'border border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                        }`}
                      >
                        {hud.omniToolActive ? 'Omni-Tool EQUIPPED' : 'Equip Omni-Tool'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUndoOmniTool?.()}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        <span>Undo ({hud.omniToolUndoCount ?? 0})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onResetOmniToolWorld?.()}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-950/40 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/55"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Props</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: 'grab', label: 'Move / Grab', icon: Move },
                        { id: 'clone', label: 'Clone Prop', icon: Copy },
                        { id: 'scale', label: 'Scale ±', icon: Maximize2 },
                        { id: 'rotate', label: 'Rotate ±45°', icon: RotateCw },
                        { id: 'paint', label: 'Paint Glow', icon: Palette },
                        { id: 'spawn', label: 'Spawn Prop', icon: Sparkles },
                        { id: 'teleport', label: 'Blink TP', icon: Navigation },
                        { id: 'launch', label: 'Launch Sky', icon: Rocket },
                        { id: 'delete', label: 'Hide / Del', icon: Trash2 },
                      ] as const
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = (hud.omniToolMode ?? 'grab') === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            if (!hud.omniToolActive) onToggleOmniTool?.();
                            onSetOmniToolMode?.(m.id);
                          }}
                          className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-amber-300 bg-amber-400 text-zinc-950'
                              : 'border-white/12 bg-zinc-950/80 text-zinc-200 hover:bg-zinc-800'
                          }`}
                        >
                          <Icon className="h-3 w-3 shrink-0" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
                      Spawn Preset:
                    </span>
                    {(
                      [
                        { id: 'burger', label: 'Burger' },
                        { id: 'fries', label: 'Fries' },
                        { id: 'table', label: 'Table' },
                        { id: 'customer', label: 'Guest' },
                        { id: 'vip', label: 'VIP Guest' },
                        { id: 'car', label: 'Car' },
                        { id: 'crate', label: 'Crate' },
                      ] as const
                    ).map((p) => {
                      const selected = (hud.omniToolSpawnKind ?? 'burger') === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            if (!hud.omniToolActive) onToggleOmniTool?.();
                            onSetOmniToolSpawnKind?.(p.id);
                          }}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                            selected
                              ? 'border-sky-300 bg-sky-500 text-zinc-950'
                              : 'border-white/10 bg-zinc-950 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1. Economy & Score Boosters */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Economy, Tips & Kitchen Stock
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('add-100')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/45"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>+100 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-1000')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/45"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>+1,000 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-10000')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/45"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>+10,000 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-50000')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-950/50 px-2.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/55"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>+50,000 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-tips-500')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/35 px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-900/45"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>+500 Tips</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('double-money')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/45"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>2x Cash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('max-stock')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/35 px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-900/45"
                    >
                      <Package className="h-3.5 w-3.5" />
                      <span>Restock 50+</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('infinite-stock')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/35 px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-900/45"
                    >
                      <InfinityIcon className="h-3.5 w-3.5" />
                      <span>Fill Stock 999</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-100000')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/65"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      <span>+100,000 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('max-tips')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-950/50 px-2.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/60"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>+5,000 Tips</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('mega-jackpot')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/65 bg-gradient-to-r from-amber-500/25 to-emerald-500/25 px-2.5 py-2 text-xs font-bold text-amber-200 hover:from-amber-500/35 hover:to-emerald-500/35 col-span-2"
                    >
                      <Crown className="h-3.5 w-3.5 text-amber-300" />
                      <span>Mega Jackpot (+250K SAR)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-double-payout')}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.doublePayoutMode
                          ? 'border-emerald-300 bg-emerald-400 text-zinc-950'
                          : 'border-emerald-500/35 bg-emerald-950/35 text-emerald-200 hover:bg-emerald-900/45'
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>{hud.doublePayoutMode ? '2x Payouts ON' : '2x Payouts'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-infinite-supplies')}
                      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.infiniteSupplies
                          ? 'border-amber-300 bg-amber-400 text-zinc-950'
                          : 'border-amber-500/35 bg-amber-950/35 text-amber-200 hover:bg-amber-900/45'
                      }`}
                    >
                      <InfinityIcon className="h-3.5 w-3.5" />
                      <span>{hud.infiniteSupplies ? 'Inf. Stock ON' : 'Inf. Ingredients'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('serve-walkins')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/45"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Serve Walk-Ins</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('dispatch-online')}
                      className="flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-950/35 px-2.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-900/45"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Dispatch Apps</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-1000000')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-300/60 bg-gradient-to-r from-emerald-900/70 to-amber-900/70 px-2.5 py-2 text-xs font-bold text-amber-200 hover:from-emerald-800/80 hover:to-amber-800/80"
                    >
                      <DollarSign className="h-3.5 w-3.5 text-amber-300" />
                      <span>+1,000,000 SAR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-tips-10000')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-950/55 px-2.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/65"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>+10,000 Tips</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('mega-kitchen')}
                      className="flex items-center gap-1.5 rounded-lg border border-red-400/60 bg-gradient-to-r from-red-600/35 to-orange-500/35 px-2.5 py-2 text-xs font-bold text-red-100 hover:from-red-600/50 hover:to-orange-500/50 col-span-2"
                    >
                      <Flame className="h-3.5 w-3.5 text-orange-300" />
                      <span>MEGA KITCHEN OVERDRIVE</span>
                    </button>
                  </div>

                  {/* Admin Abuse Credits Drops */}
                  <div className="mt-2 rounded-xl border border-amber-400/35 bg-amber-950/20 p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                        <Coins className="h-3.5 w-3.5 text-amber-300" />
                        <span>Admin Abuse · Credits Drops</span>
                      </span>
                      <span className="font-mono-tabular font-bold text-amber-300">
                        {(hud.careerStats.credits ?? 0).toLocaleString()} Credits
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {[100, 500, 5000, 10000, 50000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => runAction('add-credits', amt)}
                          className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold font-mono-tabular ${
                            amt === 10000
                              ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60'
                              : 'border-amber-400/35 bg-zinc-950/90 text-amber-200 hover:bg-amber-900/45'
                          }`}
                        >
                          +{amt.toLocaleString()} Cr
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-2">
                    <span className="text-[11px] font-semibold text-zinc-400">Custom Cash:</span>
                    <input
                      type="number"
                      min={1}
                      max={1000000}
                      value={customCashInput}
                      onChange={(e) => setCustomCashInput(e.target.value)}
                      className="w-24 rounded-md border border-white/15 bg-zinc-950 px-2 py-1 font-mono-tabular text-xs text-white focus:border-emerald-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          'custom-cash',
                          Math.max(1, Math.min(1_000_000, Number(customCashInput) || 500))
                        )
                      }
                      className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      Grant SAR
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('reset-money')}
                      className="ml-auto inline-flex items-center gap-1 rounded-md border border-white/12 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-300 hover:bg-red-950/50 hover:text-red-200"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset Cash</span>
                    </button>
                  </div>
                </div>

                {/* 2. Orders, Challenges & Chef Powers */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Orders, Daily Challenges & Chef Powers
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('spawn-customer')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-amber-400" />
                      <span>Spawn Guest</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-online')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Spawn App Order</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('party-rush')}
                      className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50"
                    >
                      <Flame className="h-3.5 w-3.5 text-red-400" />
                      <span>VIP Rush Wave</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('serve-all')}
                      className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Serve All Orders</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('instant-cook')}
                      className="flex items-center gap-2 rounded-lg border border-orange-500/35 bg-orange-950/35 px-3 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-900/45"
                    >
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      <span>Instant Cook All</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clean-burnt')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-orange-300" />
                      <span>Clean Burnt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('max-rating')}
                      className="flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/45"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-400" />
                      <span>5.0★ + 10 Streak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('complete-challenge')}
                      className="flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/45"
                    >
                      <Trophy className="h-3.5 w-3.5 text-amber-400" />
                      <span>Win Challenge</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('roll-challenge')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-amber-300" />
                      <span>New Challenge</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-online-pause')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.onlineOrdersEnabled
                          ? 'border-emerald-500/35 bg-emerald-950/35 text-emerald-200 hover:bg-emerald-900/45'
                          : 'border-amber-500/35 bg-amber-950/35 text-amber-200 hover:bg-amber-900/45'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{hud.onlineOrdersEnabled ? 'Apps: LIVE' : 'Apps: PAUSED'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clear-orders')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-red-950/50 hover:text-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear Orders</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('mega-rush')}
                      className="flex items-center gap-2 rounded-lg border border-red-400/50 bg-red-950/55 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/65"
                    >
                      <Flame className="h-3.5 w-3.5 text-red-300" />
                      <span>Mega Rush (10)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('auto-clean-kitchen')}
                      className="flex items-center gap-2 rounded-lg border border-emerald-400/45 bg-emerald-950/45 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/55"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Deep Clean & 5★</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('extend-shift')}
                      className="flex items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-950/40 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900/50"
                    >
                      <Clock className="h-3.5 w-3.5 text-sky-300" />
                      <span>+3m Shift Time</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('finish-shift-goal')}
                      className="flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Finish Goal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('add-streak-25')}
                      className="flex items-center gap-2 rounded-lg border border-orange-400/40 bg-orange-950/40 px-3 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-900/50"
                    >
                      <Zap className="h-3.5 w-3.5 text-orange-300" />
                      <span>+25 Streak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-turbo-kitchen')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.turboKitchen
                          ? 'border-orange-300 bg-orange-500 text-zinc-950'
                          : 'border-orange-500/35 bg-orange-950/35 text-orange-200 hover:bg-orange-900/45'
                      }`}
                    >
                      <Flame className="h-3.5 w-3.5" />
                      <span>{hud.turboKitchen ? '3x Turbo Cook ON' : '3x Turbo Cook'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-unlimited-shift')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.unlimitedShiftMode
                          ? 'border-amber-300 bg-amber-400 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <InfinityIcon className="h-3.5 w-3.5" />
                      <span>{hud.unlimitedShiftMode ? 'Endless Shift ON' : 'Endless Shift'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-vip-guest')}
                      className="flex items-center gap-2 rounded-lg border border-amber-400/45 bg-amber-950/45 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/55"
                    >
                      <Crown className="h-3.5 w-3.5 text-amber-300" />
                      <span>Spawn VIP Guest</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-sheru-bhai')}
                      className="flex items-center gap-2 rounded-lg border border-amber-300/75 bg-gradient-to-r from-amber-500/25 to-yellow-600/20 px-3 py-2 text-xs font-bold text-amber-100 hover:from-amber-500/35 hover:to-yellow-500/30 shadow-sm"
                    >
                      <Crown className="h-3.5 w-3.5 text-amber-300" />
                      <span>Spawn Sheru Bhai</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('farewell-sheru-bhai')}
                      className="flex items-center gap-2 rounded-lg border border-red-400/55 bg-red-950/45 px-3 py-2 text-xs font-bold text-red-200 hover:bg-red-900/55 whitespace-nowrap shrink-0"
                    >
                      <Crown className="h-3.5 w-3.5 text-red-300" />
                      <span>Sheru Leaves (Cutscene)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('refill-patience')}
                      className="flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50"
                    >
                      <Clock className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Refill Patience</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clear-missed')}
                      className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-950/40 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      <span>Clear Missed & 5★</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-vip-wave-10')}
                      className="flex items-center gap-2 rounded-lg border border-amber-400/55 bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/70"
                    >
                      <Crown className="h-3.5 w-3.5 text-amber-300" />
                      <span>10 VIP Wave</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('make-all-vip')}
                      className="flex items-center gap-2 rounded-lg border border-amber-300/45 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>All Guests → VIP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('serve-25-instant')}
                      className="flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-950/55 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/65"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>+25 Instant Orders</span>
                    </button>
                  </div>

                  {/* Owner Direct Tray Spawner */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-2">
                    <span className="text-[11px] font-semibold text-zinc-400">Spawn Tray:</span>
                    <select
                      value={selfMenuIdx}
                      onChange={(e) => setSelfMenuIdx(Number(e.target.value))}
                      className="flex-1 min-w-[160px] rounded-md border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-red-500 focus:outline-none"
                    >
                      {Object.values(ARBISH_MENU).map((item, idx) => (
                        <option key={item.id} value={idx}>
                          {item.shortName} ({item.price} SAR)
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => runAction('give-self-item', selfMenuIdx)}
                      className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500 shrink-0"
                    >
                      Give Self
                    </button>
                  </div>
                </div>

                {/* 3. Staff, Modes & Time */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Staff, Gameplay Modes & Time Control
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('hire-all-workers')}
                      className="flex items-center gap-2 rounded-lg border border-sky-500/35 bg-sky-950/35 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-900/45"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Hire All Staff</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('fire-all-workers')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                    >
                      <UserMinus className="h-3.5 w-3.5 text-red-400" />
                      <span>Dismiss Staff</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-godmode')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.godMode
                          ? 'border-amber-400 bg-amber-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>{hud.godMode ? 'God Mode ON' : 'God Mode'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-auto-serve')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.autoServeMode
                          ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{hud.autoServeMode ? 'Auto-Serve ON' : 'Turbo Auto-Serve'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-afk')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.afkMode
                          ? 'border-amber-400 bg-amber-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Coffee className="h-3.5 w-3.5" />
                      <span>{hud.afkMode ? 'AFK Mode ON' : 'AFK Mode'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-freeze-clock')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.freezeClock
                          ? 'border-sky-400 bg-sky-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <PauseCircle className="h-3.5 w-3.5" />
                      <span>{hud.freezeClock ? 'Clock Frozen' : 'Freeze Clock'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-fly')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.flyMode
                          ? 'border-cyan-400 bg-cyan-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Feather className="h-3.5 w-3.5" />
                      <span>{hud.flyMode ? 'Fly Mode ON' : 'Fly Mode'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-noclip')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.noclip
                          ? 'border-fuchsia-400 bg-fuchsia-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>{hud.noclip ? 'Noclip ON' : 'Noclip Walls'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-speed')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.speedBoost
                          ? 'border-yellow-400 bg-yellow-400 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>{hud.speedBoost ? '2x Speed ON' : '2x Walk Speed'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-super-speed')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.superSpeed
                          ? 'border-orange-400 bg-orange-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>{hud.superSpeed ? '4x Speed ON' : '4x Super Speed'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-super-jump')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.superJump
                          ? 'border-lime-400 bg-lime-400 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{hud.superJump ? 'Super Jump ON' : 'Super Jump'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-bright-lights')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.brightLights
                          ? 'border-amber-300 bg-amber-300 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" />
                      <span>{hud.brightLights ? 'Bright Lights ON' : 'Full Bright'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-neon-overdrive')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.neonOverdrive
                          ? 'border-rose-400 bg-rose-500 text-white'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{hud.neonOverdrive ? 'Neon Overdrive ON' : 'Neon Overdrive'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-wide-fov')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.cameraFov >= 80
                          ? 'border-indigo-400 bg-indigo-500 text-white'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>{hud.cameraFov >= 80 ? 'Wide FOV 85° ON' : 'Wide FOV 85°'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-freecam')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.freeCam
                          ? 'border-sky-400 bg-sky-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>{hud.freeCam ? 'Free Cam ON' : 'Free Cam'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-car')}
                      className="flex items-center gap-2 rounded-lg border border-sky-500/35 bg-sky-950/35 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900/45"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-sky-400" />
                      <span>Spawn VIP Car</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clear-hands')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Clear Hands</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('skip-time')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Clock className="h-3.5 w-3.5 text-sky-400" />
                      <span>+2h Clock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-noon')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Sun className="h-3.5 w-3.5 text-amber-300" />
                      <span>Noon (12 PM)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-sunset')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Sunset className="h-3.5 w-3.5 text-orange-400" />
                      <span>Sunset (6 PM)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-rush')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Flame className="h-3.5 w-3.5 text-red-400" />
                      <span>Dinner (8 PM)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-night')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Moon className="h-3.5 w-3.5 text-indigo-300" />
                      <span>Night (11 PM)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-latenight')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Moon className="h-3.5 w-3.5 text-purple-300" />
                      <span>Closing (2 AM)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-weather-sunny')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.weather === 'sunny'
                          ? 'border-amber-400 bg-amber-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" />
                      <span>Sunny Weather</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-weather-cloudy')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.weather === 'cloudy'
                          ? 'border-zinc-300 bg-zinc-200 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <Cloud className="h-3.5 w-3.5" />
                      <span>Cloudy Weather</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('set-weather-rainy')}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        hud.weather === 'rainy'
                          ? 'border-sky-400 bg-sky-500 text-zinc-950'
                          : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <CloudRain className="h-3.5 w-3.5" />
                      <span>Rainy Weather</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clear-traffic')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Car className="h-3.5 w-3.5 text-rose-400" />
                      <span>Clear Traffic</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('reset-traffic')}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Car className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Restore Traffic</span>
                    </button>
                  </div>
                </div>

                {/* 4. Fast Teleports & Shift Jump */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 mr-1">
                      <MapPin className="h-3.5 w-3.5 text-red-400" />
                      <span>TP:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => runAction('tp-counter')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Counter
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-grill')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Grill
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-fryer')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Fryer
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-prep')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Prep
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-storage')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Storage
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-loft')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Floor 2
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-bathroom')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Restroom
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-drinks')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Drinks
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-plaza')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Plaza
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-street')}
                      className="rounded bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Street
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('tp-roof')}
                      className="rounded bg-amber-900/50 border border-amber-400/35 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-800/60"
                    >
                      Roof
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <label className="text-xs font-semibold text-zinc-300 shrink-0">
                      Jump Shift:
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999999}
                      value={shiftInput}
                      onChange={(e) => setShiftInput(e.target.value)}
                      className="w-20 rounded-md border border-white/15 bg-zinc-950 px-2 py-1 font-mono-tabular text-xs text-white focus:border-red-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          'jump-shift',
                          Math.max(1, Math.min(999999, Number(shiftInput) || 1))
                        )
                      }
                      className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Jump
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('jump-shift-plus5')}
                      className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/30"
                    >
                      +5 Shifts
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('complete-shift')}
                      className="ml-auto rounded-lg bg-emerald-600/85 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      End Shift
                    </button>
                  </div>
                </div>

                {/* 5. Career Stats Reset & Owner Password Update */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900 p-3 text-xs">
                  <div className="text-zinc-300">
                    Career Highs:{' '}
                    <span className="font-mono-tabular font-bold text-white">
                      {hud.careerStats.totalBurgersServed} burgers
                    </span>{' '}
                    ·{' '}
                    <span className="font-mono-tabular font-bold text-emerald-400">
                      {formatRiyal(hud.careerStats.totalMoneyEarned, lang)}
                    </span>{' '}
                    ·{' '}
                    <span className="font-mono-tabular font-bold text-amber-300">
                      Best {formatRiyal(hud.careerStats.highestShiftScore, lang)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction('reset-career')}
                    className="rounded-lg border border-red-500/35 bg-red-950/40 px-2.5 py-1 text-[11px] font-semibold text-red-200 hover:bg-red-900/55 shrink-0"
                  >
                    Reset Career
                  </button>
                </div>

                {mode !== 'env-locked' && (
                  <form
                    onSubmit={handleChangePassword}
                    className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      <KeyRound className="h-3.5 w-3.5 text-amber-400" />
                      <span>Change Owner Password</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="password"
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        placeholder="Current password"
                        className="rounded-lg border border-white/12 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-red-500 focus:outline-none"
                      />
                      <input
                        type="password"
                        value={nextPwd}
                        onChange={(e) => setNextPwd(e.target.value)}
                        placeholder="New password (min 6)"
                        className="rounded-lg border border-white/12 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-red-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={changingPwd}
                        className="rounded-lg bg-zinc-800 border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
                      >
                        {changingPwd ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                    {pwdMsg && (
                      <div
                        className={`text-[11px] font-medium ${
                          pwdMsg.ok ? 'text-emerald-400' : 'text-red-300'
                        }`}
                      >
                        {pwdMsg.text}
                      </div>
                    )}
                  </form>
                )}
              </div>
            ) : tab === 'world' ? (
              <div className="space-y-4">
                {/* 1. One-Click Owner God Preset */}
                <div className="rounded-xl border border-amber-400/45 bg-gradient-to-r from-amber-950/45 via-zinc-900 to-emerald-950/35 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                      <Crown className="h-4 w-4 text-amber-300" />
                      <span>One-Click Owner God Preset</span>
                    </div>
                    <p className="text-[11px] text-zinc-300 mt-0.5">
                      Instantly sets 1M+ SAR, 999 stock, 5.0★ rating, all {CAREER_BADGES.length} badges, full staff roster, God Mode, Turbo & Infinite Patience.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction('max-everything')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 px-4 py-2 text-xs font-extrabold text-zinc-950 shadow-lg hover:brightness-110 shrink-0"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Activate Max Everything</span>
                  </button>
                </div>

                {/* 2. Crowd, Guest AI & Kitchen Control */}
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    <Users className="h-3.5 w-3.5 text-sky-400" />
                    <span>Crowd, Guest AI & Kitchen Equipment</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('toggle-freeze-customers')}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.freezeCustomers
                          ? 'border-sky-300 bg-sky-500/25 text-sky-200'
                          : 'border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                        <span>Freeze Guests</span>
                      </span>
                      <span className="text-[10px] font-mono-tabular">
                        {hud.freezeCustomers ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-infinite-patience')}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.infinitePatience
                          ? 'border-emerald-300 bg-emerald-500/25 text-emerald-200'
                          : 'border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <InfinityIcon className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Infinite Patience</span>
                      </span>
                      <span className="text-[10px] font-mono-tabular">
                        {hud.infinitePatience ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('seat-all-guests')}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Seat All Queuers</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('spawn-car-convoy')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-950/35 px-2.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/45"
                    >
                      <Car className="h-3.5 w-3.5 text-amber-300" />
                      <span>VIP Car Convoy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('reset-equipment')}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-amber-300" />
                      <span>Reset Stations</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('clear-guests')}
                      className="flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/35 px-2.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/45"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-300" />
                      <span>Clear All Guests</span>
                    </button>
                  </div>
                </div>

                {/* 3. Atmosphere, Clock Slider & Movement Physics Studio */}
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    <Gauge className="h-3.5 w-3.5 text-amber-400" />
                    <span>Atmosphere, Shift Clock & Physics Studio</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('toggle-weather-lock')}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.weatherLocked
                          ? 'border-amber-300 bg-amber-500/25 text-amber-200'
                          : 'border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-amber-300" />
                        <span>Lock Weather ({hud.weather})</span>
                      </span>
                      <span className="text-[10px] font-mono-tabular">
                        {hud.weatherLocked ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-party-lights')}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.partyLights
                          ? 'border-fuchsia-400 bg-fuchsia-500/25 text-fuchsia-200'
                          : 'border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
                        <span>Party Neon Show</span>
                      </span>
                      <span className="text-[10px] font-mono-tabular">
                        {hud.partyLights ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('toggle-low-gravity')}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        hud.lowGravity
                          ? 'border-indigo-300 bg-indigo-500/25 text-indigo-200'
                          : 'border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Feather className="h-3.5 w-3.5 text-indigo-300" />
                        <span>Low Gravity Jump</span>
                      </span>
                      <span className="text-[10px] font-mono-tabular">
                        {hud.lowGravity ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {/* Speed Multiplier Preset Pills + Slider */}
                  <div className="rounded-lg border border-white/10 bg-zinc-950 p-2.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-300">
                        Player Speed Multiplier
                      </span>
                      <span className="font-mono-tabular font-bold text-emerald-300">
                        {hud.adminSpeedMult ?? 1}x
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[1, 2, 3, 5, 8].map((mult) => (
                        <button
                          key={mult}
                          type="button"
                          onClick={() => runAction('set-speed-mult', mult)}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-bold font-mono-tabular transition-colors ${
                            (hud.adminSpeedMult ?? 1) === mult
                              ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          {mult}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Shift Clock Hour Slider (12 PM -> 3 AM) */}
                  <div className="rounded-lg border border-white/10 bg-zinc-950 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
                        <Clock className="h-3.5 w-3.5 text-sky-400" />
                        <span>Shift Sky & Clock Hour ({hud.shiftClockLabel})</span>
                      </span>
                      <span className="font-mono-tabular font-bold text-sky-300">
                        {(() => {
                          const h24 = Math.floor(clockSliderHour) % 24;
                          const min = clockSliderHour % 1 >= 0.5 ? '30' : '00';
                          const ampm = h24 >= 12 ? 'PM' : 'AM';
                          const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
                          return `${h12}:${min} ${ampm}`;
                        })()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="range"
                        min={12}
                        max={27}
                        step={0.5}
                        value={clockSliderHour}
                        onChange={(e) => setClockSliderHour(Number(e.target.value))}
                        className="flex-1 accent-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => runAction('set-clock-hour', clockSliderHour)}
                        className="rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500 shrink-0"
                      >
                        Apply Hour
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4. Badges, Streaks & Career Progression */}
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      <Trophy className="h-3.5 w-3.5 text-amber-400" />
                      <span>Badges, Streaks & Career Progression</span>
                    </div>
                    <div className="text-[11px] font-mono-tabular text-zinc-300">
                      Badges <strong className="text-amber-300">{hud.careerStats.unlockedBadges.length}/{CAREER_BADGES.length}</strong> · Streak{' '}
                      <strong className="text-emerald-300">{hud.careerStats.dailyStreak}d</strong> · Shifts{' '}
                      <strong className="text-white">{hud.careerStats.shiftsCompleted}</strong>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => runAction('unlock-all-badges')}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/45"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      <span>Unlock All Badges</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('boost-career-stats')}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-950/35 px-2.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45"
                    >
                      <Trophy className="h-3.5 w-3.5 text-emerald-300" />
                      <span>+10 Shifts / 250 Burgers</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('boost-daily-streak')}
                      className="flex items-center gap-1.5 rounded-lg border border-orange-400/35 bg-orange-950/35 px-2.5 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-900/45"
                    >
                      <Flame className="h-3.5 w-3.5 text-orange-300" />
                      <span>+7 Day Streak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction('skip-tutorial')}
                      className="flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-950/35 px-2.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900/45"
                    >
                      <Check className="h-3.5 w-3.5 text-sky-300" />
                      <span>Finish Tutorial</span>
                    </button>
                  </div>
                </div>

                {/* 5. Session Action Audit Log */}
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      <History className="h-3.5 w-3.5 text-zinc-300" />
                      <span>Session Action History ({actionLog.length})</span>
                    </div>
                    {actionLog.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActionLog([])}
                        className="text-[11px] font-semibold text-zinc-400 hover:text-white"
                      >
                        Clear Log
                      </button>
                    )}
                  </div>
                  {actionLog.length === 0 ? (
                    <div className="text-[11px] text-zinc-500">
                      No owner actions executed yet in this session.
                    </div>
                  ) : (
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {actionLog.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-mono-tabular"
                        >
                          <span className="text-emerald-300">{entry.label}</span>
                          <span className="text-zinc-500">{entry.time}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : tab === 'players' ? (
              <div className="space-y-4">
                {/* Exclusive Owner-Only Access Lock Notice */}
                <div className="rounded-xl border border-amber-400/40 bg-amber-950/20 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Crown className="h-4 w-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-amber-200">
                        Exclusive Access Lock — raed020160 Only
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        All admin tools, Omni-Tool world editing, server controls, and game powers are strictly locked to verified owner <span className="font-bold text-white">raed020160</span>. Staff delegation is disabled.
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    <Lock className="h-3 w-3" />
                    <span>OWNER ONLY</span>
                  </span>
                </div>

                {!party.connected ? (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-4 text-xs text-amber-200 leading-relaxed">
                    Not connected to an online server or party yet. Join <span className="font-bold">Public Online</span> or a <span className="font-bold">Party Co-op</span> room from the Start Screen to moderate live players (Kick, Ban, Fly, Freeze, Mute, TP, Bring, Broadcast).
                  </div>
                ) : (
                  <>
                    {/* Server Announcement Broadcast */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const msg = broadcastInput.trim();
                        if (!msg) return;
                        onModeratePlayer('broadcast', { message: msg });
                        setBroadcastInput('');
                      }}
                      className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Megaphone className="h-3.5 w-3.5 text-amber-400" />
                          <span>Server Announcement · Room {party.roomCode}</span>
                        </span>
                        <span className="font-mono-tabular text-emerald-400">
                          {party.players.length} Online
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={broadcastInput}
                          onChange={(e) => setBroadcastInput(e.target.value)}
                          placeholder="Broadcast banner message to all players..."
                          className="flex-1 rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                        >
                          Broadcast
                        </button>
                      </div>
                    </form>

                    {/* Global Room Moderation */}
                    <div>
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Room-Wide Moderation & Party Drops
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onModeratePlayer(
                              party.allFrozen ? 'unfreeze-all-players' : 'freeze-all-players'
                            )
                          }
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            party.allFrozen
                              ? 'border-sky-400 bg-sky-500 text-zinc-950'
                              : 'border-sky-500/35 bg-sky-950/35 text-sky-200 hover:bg-sky-900/45'
                          }`}
                        >
                          <Snowflake className="h-3.5 w-3.5" />
                          <span>{party.allFrozen ? 'Unfreeze All' : 'Freeze All'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('fly-all-players')}
                          className="flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-950/35 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/45"
                        >
                          <Feather className="h-3.5 w-3.5" />
                          <span>Fly All Players</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('bring-all-players')}
                          className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          <MapPin className="h-3.5 w-3.5 text-red-400" />
                          <span>Bring All Here</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('unmute-all-players')}
                          className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Unmute All</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('give-player-cash')}
                          className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45"
                        >
                          <DollarSign className="h-3.5 w-3.5" />
                          <span>Party +500 SAR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('give-all-credits', { reason: '250' })}
                          className="flex items-center gap-2 rounded-lg border border-amber-400/45 bg-amber-950/40 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
                        >
                          <Coins className="h-3.5 w-3.5 text-amber-300" />
                          <span>Abuse: +250 Cr ALL</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('give-all-credits', { reason: '1000' })}
                          className="flex items-center gap-2 rounded-lg border border-amber-300/60 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
                        >
                          <Coins className="h-3.5 w-3.5 text-amber-300" />
                          <span>Abuse: +1,000 Cr ALL</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('send-all-plaza')}
                          className="flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/45"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          <span>Send All to Plaza</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('clear-chat')}
                          className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-amber-300" />
                          <span>Clear Chat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onModeratePlayer('kick-all-players')}
                          className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50 col-span-2 sm:col-span-2"
                        >
                          <UserMinus className="h-3.5 w-3.5 text-red-400" />
                          <span>Kick All Non-Admins</span>
                        </button>
                      </div>

                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-2 text-xs">
                          <span className="text-[11px] font-semibold text-zinc-400">Player Gift Item:</span>
                          <select
                            value={playerGiftMenuId}
                            onChange={(e) => setPlayerGiftMenuId(e.target.value as MenuItemId)}
                            className="flex-1 min-w-[140px] rounded-md border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-emerald-400 focus:outline-none"
                          >
                            {Object.values(ARBISH_MENU).map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.shortName}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 p-2 text-xs">
                          <span className="text-[11px] font-semibold text-zinc-400 shrink-0">Party Drop:</span>
                          <input
                            type="number"
                            min={1}
                            max={1000000}
                            value={partyCashInput}
                            onChange={(e) => setPartyCashInput(e.target.value)}
                            className="w-24 rounded-md border border-white/15 bg-zinc-950 px-2 py-1 font-mono-tabular text-xs text-white focus:border-emerald-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onModeratePlayer('give-player-cash', {
                                reason: String(
                                  Math.max(1, Math.min(1_000_000, Number(partyCashInput) || 500))
                                ),
                              })
                            }
                            className="ml-auto rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                          >
                            Drop SAR
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Connected Players Roster */}
                    <div>
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Active Players ({party.players.length})
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {party.players.map((p) => {
                          const isSelf = p.id === party.localPlayerId;
                          return (
                            <div
                              key={p.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span
                                  className="h-3 w-3 rounded-full shrink-0 border border-white/25"
                                  style={{
                                    backgroundColor: `#${p.shirtColor.toString(16).padStart(6, '0')}`,
                                  }}
                                />
                                <span className="font-semibold text-white truncate">{p.name}</span>
                                {(p.isOwner || isOwnerUsername(p.name)) && (
                                  <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                                    <Crown className="h-2.5 w-2.5 text-amber-300" />
                                    <span>OWNER</span>
                                  </span>
                                )}
                                {isSelf && (
                                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold text-zinc-300">
                                    YOU
                                  </span>
                                )}
                                {p.isHost && (
                                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                    HOST
                                  </span>
                                )}
                                {p.isAdmin && (
                                  <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-300">
                                    ADMIN
                                  </span>
                                )}
                                {p.isStaffAdmin && !p.isAdmin && (
                                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                    STAFF ADMIN
                                  </span>
                                )}
                                {p.flying && (
                                  <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                                    FLY
                                  </span>
                                )}
                                {p.speedBoost && (
                                  <span className="rounded bg-yellow-500/20 px-1.5 py-0.5 text-[10px] font-bold text-yellow-300">
                                    2X
                                  </span>
                                )}
                                {p.noclip && (
                                  <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-300">
                                    NOCLIP
                                  </span>
                                )}
                                {p.frozen && (
                                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                                    FROZEN
                                  </span>
                                )}
                                {p.muted && (
                                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                                    MUTED
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1 shrink-0">
                                {!isSelf && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('tp-to-player', { targetPlayerId: p.id })
                                      }
                                      className="rounded bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700"
                                    >
                                      TP To
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('bring-player', { targetPlayerId: p.id })
                                      }
                                      className="rounded bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700"
                                    >
                                      Bring
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('player-fly', { targetPlayerId: p.id })
                                  }
                                  className={`rounded px-2 py-1 text-[10px] font-semibold ${
                                    p.flying
                                      ? 'bg-cyan-500 text-zinc-950'
                                      : 'bg-zinc-800 text-cyan-300 hover:bg-zinc-700'
                                  }`}
                                >
                                  Fly
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('player-speed', { targetPlayerId: p.id })
                                  }
                                  className={`rounded px-2 py-1 text-[10px] font-semibold ${
                                    p.speedBoost
                                      ? 'bg-yellow-400 text-zinc-950'
                                      : 'bg-zinc-800 text-yellow-300 hover:bg-zinc-700'
                                  }`}
                                >
                                  2x Spd
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('player-noclip', { targetPlayerId: p.id })
                                  }
                                  className={`rounded px-2 py-1 text-[10px] font-semibold ${
                                    p.noclip
                                      ? 'bg-fuchsia-500 text-zinc-950'
                                      : 'bg-zinc-800 text-fuchsia-300 hover:bg-zinc-700'
                                  }`}
                                >
                                  Noclip
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('give-player-tray', { targetPlayerId: p.id })
                                  }
                                  className="rounded bg-emerald-950/60 border border-emerald-500/30 px-2 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-900/60"
                                >
                                  Gift Tray
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('give-player-item', {
                                      targetPlayerId: p.id,
                                      reason: `tray-${playerGiftMenuId}`,
                                    })
                                  }
                                  className="rounded bg-amber-950/60 border border-amber-500/30 px-2 py-1 text-[10px] font-semibold text-amber-300 hover:bg-amber-900/60"
                                >
                                  Gift Item
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onModeratePlayer('give-player-credits', {
                                      targetPlayerId: p.id,
                                      reason: '250',
                                    })
                                  }
                                  className="inline-flex items-center gap-0.5 rounded bg-yellow-950/60 border border-yellow-500/35 px-2 py-1 text-[10px] font-semibold text-yellow-200 hover:bg-yellow-900/60"
                                >
                                  <Coins className="h-3 w-3" />
                                  <span>+250 Cr</span>
                                </button>
                                {!isSelf && (
                                  <>
                                    {!p.isOwner && !isOwnerUsername(p.name) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onModeratePlayer(
                                            p.isStaffAdmin
                                              ? 'revoke-staff-admin'
                                              : 'grant-staff-admin',
                                            { targetPlayerId: p.id }
                                          );
                                          window.setTimeout(() => void fetchStaffAdmins(), 250);
                                        }}
                                        className={`inline-flex items-center gap-0.5 rounded px-2 py-1 text-[10px] font-semibold ${
                                          p.isStaffAdmin
                                            ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                                            : 'border border-emerald-500/40 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/60'
                                        }`}
                                      >
                                        <ShieldCheck className="h-3 w-3" />
                                        <span>{p.isStaffAdmin ? 'Revoke Admin' : 'Give Admin'}</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('player-freeze', { targetPlayerId: p.id })
                                      }
                                      className={`rounded px-2 py-1 text-[10px] font-semibold ${
                                        p.frozen
                                          ? 'bg-sky-500 text-zinc-950'
                                          : 'bg-zinc-800 text-sky-300 hover:bg-zinc-700'
                                      }`}
                                    >
                                      {p.frozen ? 'Unfreeze' : 'Freeze'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('player-mute', { targetPlayerId: p.id })
                                      }
                                      className={`inline-flex items-center gap-0.5 rounded px-2 py-1 text-[10px] font-semibold ${
                                        p.muted
                                          ? 'bg-rose-500 text-white'
                                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                      }`}
                                    >
                                      {p.muted ? (
                                        <VolumeX className="h-3 w-3" />
                                      ) : (
                                        <Volume2 className="h-3 w-3" />
                                      )}
                                      <span>{p.muted ? 'Unmute' : 'Mute'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('kick-player', { targetPlayerId: p.id })
                                      }
                                      className="rounded bg-amber-600/80 px-2 py-1 text-[10px] font-semibold text-white hover:bg-amber-500"
                                    >
                                      Kick
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onModeratePlayer('ban-player', { targetPlayerId: p.id })
                                      }
                                      className="inline-flex items-center gap-0.5 rounded bg-red-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-500"
                                    >
                                      <Ban className="h-3 w-3" />
                                      <span>Ban</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Banned List */}
                    {party.banned.length > 0 && (
                      <div>
                        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-400">
                          Banned Players ({party.banned.length})
                        </div>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                          {party.banned.map((b) => (
                            <div
                              key={b.clientId}
                              className="flex items-center justify-between gap-2 rounded-lg border border-red-500/30 bg-red-950/20 px-3 py-1.5 text-xs"
                            >
                              <div className="min-w-0">
                                <span className="font-semibold text-white">{b.name}</span>
                                <span className="ml-2 text-[11px] text-red-300/80">{b.reason}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onModeratePlayer('unban-player', { clientId: b.clientId })
                                }
                                className="rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-emerald-500 shrink-0"
                              >
                                Unban
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : tab === 'live' ? (
              <div className="space-y-4">
                {/* Live Order Queue Inspector */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Live Order Queue ({hud.tickets.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => runAction('serve-all')}
                        className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                      >
                        Serve All
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction('clear-orders')}
                        className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-300 hover:bg-red-950/60"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>
                  {hud.tickets.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-zinc-900 p-4 text-center text-xs text-zinc-400">
                      No active orders in queue right now.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {hud.tickets.map((tk) => (
                        <div
                          key={tk.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">
                              #{tk.id} · {tk.customerName} — {ARBISH_MENU[tk.itemId].shortName}
                            </div>
                            <div className="text-[10px] text-zinc-400">
                              {tk.source === 'online'
                                ? `${tk.platform ?? 'Online'} (${tk.neighborhood ?? 'Makkah'})`
                                : 'Walk-In'}{' '}
                              · {tk.taken ? 'Cooking/Waiting' : 'Pending Accept'} ·{' '}
                              {Math.ceil(tk.patience)}s left
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {!tk.taken && (
                              <button
                                type="button"
                                onClick={() => runAction('accept-ticket', tk.id)}
                                className="rounded bg-sky-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-500"
                              >
                                Accept
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => runAction('serve-ticket', tk.id)}
                              className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                            >
                              Serve
                            </button>
                            <button
                              type="button"
                              onClick={() => runAction('cancel-ticket', tk.id)}
                              aria-label="Cancel order"
                              className="rounded bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Per-Ingredient Kitchen Stock */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Individual Supply Stock (+25 Quick Add)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {STOCK_ITEMS.map((item, idx) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] text-zinc-400 truncate">{item.label}</div>
                          <div className="font-mono-tabular font-bold text-white">
                            {hud.stock[item.key]}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => runAction('restock-item', idx)}
                          className="rounded bg-amber-500/20 border border-amber-400/35 px-2 py-0.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/35"
                        >
                          +25
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Individual Staff Roster */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Individual Staff Roster (Free Admin Hire/Dismiss)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {WORKER_CATALOG.map((w, idx) => {
                      const active = hud.workers.includes(w.role);
                      const info = WORKER_LABELS[lang][w.role];
                      return (
                        <button
                          key={w.role}
                          type="button"
                          onClick={() => runAction(active ? 'fire-worker' : 'hire-worker', idx)}
                          className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-emerald-500/50 bg-emerald-950/35 text-emerald-200 hover:bg-red-950/40'
                              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          <div className="font-semibold truncate">{info.name}</div>
                          <div className="text-[10px] text-zinc-400 truncate">
                            {info.title} · {active ? 'On Duty' : 'Hire'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : tab === 'announce' ? (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!token || annMessage.trim().length < 3) return;
                    setAnnBusy(true);
                    setError(null);
                    try {
                      const res = await fetch('/api/admin/announcements', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                          title: annTitle.trim(),
                          message: annMessage.trim(),
                          tag: annTag,
                          pinned: annPinned,
                          broadcastLive: annBroadcastLive,
                        }),
                      });
                      const data = (await res.json().catch(() => null)) as {
                        announcements?: OwnerAnnouncement[];
                        error?: string;
                      } | null;
                      if (!res.ok) {
                        setError(data?.error || 'Could not publish announcement.');
                      } else if (Array.isArray(data?.announcements)) {
                        setAdminAnnouncements(data.announcements);
                        onAnnouncementsChange?.(data.announcements);
                        setAnnTitle('');
                        setAnnMessage('');
                      }
                    } catch {
                      setError('Unable to reach server.');
                    } finally {
                      setAnnBusy(false);
                    }
                  }}
                  className="rounded-xl border border-amber-400/35 bg-amber-500/[0.06] p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Megaphone className="h-3.5 w-3.5" />
                      <span>Public Owner Announcement (Visible to All Players)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {(['plan', 'event', 'update', 'notice'] as AnnouncementTag[]).map((tg) => (
                        <button
                          key={tg}
                          type="button"
                          onClick={() => setAnnTag(tg)}
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            annTag === tg
                              ? 'bg-amber-400 text-zinc-950'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {tg}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      {
                        label: 'Next Update',
                        tag: 'plan' as AnnouncementTag,
                        title: 'Next Update Plan',
                        msg: 'Working on new burgers, faster unlimited waves, and fresh restaurant upgrades!',
                      },
                      {
                        label: 'Live Event',
                        tag: 'event' as AnnouncementTag,
                        title: 'Live Owner Party Event',
                        msg: 'Join Public Online right now — raed020160 is hosting bonus SAR drops & VIP rush waves!',
                      },
                      {
                        label: 'Maintenance',
                        tag: 'notice' as AnnouncementTag,
                        title: 'Quick Server Restart Soon',
                        msg: 'Deploying a quick update soon — finish your current shift so scores save!',
                      },
                      {
                        label: 'Patch Notes',
                        tag: 'update' as AnnouncementTag,
                        title: 'Fresh Update Live!',
                        msg: 'New queue line behavior, escalating unlimited shifts, and owner tools are now live!',
                      },
                    ].map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => {
                          setAnnTag(tpl.tag);
                          setAnnTitle(tpl.title);
                          setAnnMessage(tpl.msg);
                        }}
                        className="rounded border border-white/10 bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 hover:border-amber-400/50 hover:text-amber-200"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    maxLength={80}
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Headline (e.g. What raed020160 is adding next)"
                    className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={annMessage}
                    onChange={(e) => setAnnMessage(e.target.value)}
                    placeholder="Write what you plan to do, upcoming features, events, or notes for players..."
                    className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none resize-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={annPinned}
                          onChange={(e) => setAnnPinned(e.target.checked)}
                          className="rounded border-white/20 bg-zinc-900 text-amber-400"
                        />
                        <Pin className="h-3.5 w-3.5 text-amber-300" />
                        <span>Pin to top</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={annBroadcastLive}
                          onChange={(e) => setAnnBroadcastLive(e.target.checked)}
                          className="rounded border-white/20 bg-zinc-900 text-amber-400"
                        />
                        <span>Broadcast popup live</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={annBusy || annMessage.trim().length < 3}
                      className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
                    >
                      {annBusy ? 'Publishing...' : 'Publish Announcement'}
                    </button>
                  </div>
                </form>

                <div className="space-y-2 max-h-[38vh] overflow-y-auto pr-1">
                  {adminAnnouncements.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-zinc-900 p-5 text-center text-xs text-zinc-400">
                      No announcements published yet.
                    </div>
                  ) : (
                    adminAnnouncements.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="font-bold text-amber-300">{item.author}</span>
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-zinc-300">
                              {item.tag}
                            </span>
                            {item.pinned && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                PINNED
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                if (!token) return;
                                const res = await fetch(
                                  `/api/admin/announcements/${encodeURIComponent(item.id)}`,
                                  {
                                    method: 'PATCH',
                                    headers: {
                                      'Content-Type': 'application/json',
                                      Authorization: `Bearer ${token}`,
                                    },
                                    body: JSON.stringify({ pinned: !item.pinned }),
                                  }
                                );
                                if (res.ok) {
                                  const d = (await res.json()) as {
                                    announcements?: OwnerAnnouncement[];
                                  };
                                  if (Array.isArray(d.announcements)) {
                                    setAdminAnnouncements(d.announcements);
                                    onAnnouncementsChange?.(d.announcements);
                                  }
                                }
                              }}
                              className="rounded bg-zinc-800 p-1 text-zinc-300 hover:text-amber-300"
                              title={item.pinned ? 'Unpin' : 'Pin'}
                            >
                              {item.pinned ? (
                                <PinOff className="h-3.5 w-3.5" />
                              ) : (
                                <Pin className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!token) return;
                                const res = await fetch(
                                  `/api/admin/announcements/${encodeURIComponent(item.id)}`,
                                  {
                                    method: 'DELETE',
                                    headers: { Authorization: `Bearer ${token}` },
                                  }
                                );
                                if (res.ok) {
                                  const d = (await res.json()) as {
                                    announcements?: OwnerAnnouncement[];
                                  };
                                  if (Array.isArray(d.announcements)) {
                                    setAdminAnnouncements(d.announcements);
                                    onAnnouncementsChange?.(d.announcements);
                                  }
                                }
                              }}
                              className="rounded bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        {item.title && (
                          <div className="text-xs font-bold text-white">{item.title}</div>
                        )}
                        <p className="text-xs text-zinc-300 whitespace-pre-wrap">{item.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : tab === 'abuse' ? (
              <div className="space-y-4">
                {(() => {
                  const triggerAbuse = async (payload: {
                    abuseAction: string;
                    message?: string;
                    liveTyping?: boolean;
                    amount?: number;
                    count?: number;
                    item?: string;
                    silentBusy?: boolean;
                  }) => {
                    if (!onRunGlobalAbuse) return;
                    if (!payload.silentBusy) setAbuseBusy(true);
                    const res = await onRunGlobalAbuse({
                      abuseAction: payload.abuseAction,
                      scope: abuseScope,
                      targetScope: abuseTargetScope,
                      message: payload.message,
                      liveTyping: payload.liveTyping,
                      amount: payload.amount,
                      count: payload.count,
                      item: payload.item,
                    });
                    if (!payload.silentBusy) setAbuseBusy(false);
                    setAbuseStatus({ ok: res.ok, text: res.message });
                  };

                  return (
                    <>
                      {/* Global Admin Abuse Header & Target Scope */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-400/45 bg-gradient-to-r from-red-950/55 via-amber-950/40 to-zinc-900 p-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-500/20 text-amber-300 shrink-0">
                            <Flame className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <div className="text-xs font-extrabold text-amber-200">
                              Global Admin Abuse Command Center
                            </div>
                            <div className="text-[11px] text-zinc-400">
                              Blast announcements, customers, VIPs, credits, coupons & boosts live across every active server.
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md border border-emerald-400/35 bg-emerald-950/40 px-2 py-1 font-mono-tabular text-[11px] font-bold text-emerald-300">
                            {serverOverview?.activeRooms ?? (party.connected ? 1 : 0)} server(s) ·{' '}
                            {serverOverview?.totalConnectedPeers ?? party.players.length} online
                          </span>
                          <div className="inline-flex rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setAbuseScope('all')}
                              className={`rounded-md px-2.5 py-1 font-bold transition-colors ${
                                abuseScope === 'all'
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              Every Server
                            </button>
                            <button
                              type="button"
                              onClick={() => setAbuseScope('my')}
                              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                                abuseScope === 'my'
                                  ? 'bg-sky-600 text-white'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              This Server
                            </button>
                          </div>
                        </div>
                      </div>

                      {abuseStatus && (
                        <div
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                            abuseStatus.ok
                              ? 'border-emerald-400/40 bg-emerald-950/35 text-emerald-200'
                              : 'border-red-500/40 bg-red-950/40 text-red-200'
                          }`}
                        >
                          {abuseStatus.text}
                        </div>
                      )}

                      {/* 1. Live Global Announcement Across Every Server */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (abuseLiveTimerRef.current !== null) {
                            window.clearTimeout(abuseLiveTimerRef.current);
                            abuseLiveTimerRef.current = null;
                          }
                          const trimmed = abuseAnnounceText.trim();
                          if (!trimmed) return;
                          void triggerAbuse({
                            abuseAction: 'announce-live',
                            message: trimmed,
                            liveTyping: false,
                          });
                        }}
                        className="rounded-xl border border-amber-400/35 bg-zinc-900 p-3 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                            <Megaphone className="h-3.5 w-3.5" />
                            <span>
                              Live Announcement ({abuseScope === 'all' ? 'Every Server Live' : 'This Server Live'})
                            </span>
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={abuseLiveTyping}
                              onChange={(e) => setAbuseLiveTyping(e.target.checked)}
                              className="rounded border-white/20 bg-zinc-950 text-amber-400"
                            />
                            <span>Stream Live as You Type</span>
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            maxLength={180}
                            value={abuseAnnounceText}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAbuseAnnounceText(val);
                              if (!abuseLiveTyping) return;
                              if (abuseLiveTimerRef.current !== null) {
                                window.clearTimeout(abuseLiveTimerRef.current);
                              }
                              abuseLiveTimerRef.current = window.setTimeout(() => {
                                abuseLiveTimerRef.current = null;
                                const cleaned = val.trim();
                                if (!cleaned) {
                                  void triggerAbuse({
                                    abuseAction: 'clear-announce',
                                    silentBusy: true,
                                  });
                                } else {
                                  void triggerAbuse({
                                    abuseAction: 'announce-live',
                                    message: cleaned,
                                    liveTyping: true,
                                    silentBusy: true,
                                  });
                                }
                              }, 140);
                            }}
                            placeholder="Type a live announcement for every server right now..."
                            className="flex-1 min-w-[200px] rounded-lg border border-amber-400/35 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={abuseBusy || !abuseAnnounceText.trim()}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-45"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Broadcast Now</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAbuseAnnounceText('');
                              void triggerAbuse({ abuseAction: 'clear-announce' });
                            }}
                            className="rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'ADMIN ABUSE LIVE IN EVERY SERVER!',
                            'CREDIT RAIN DROPPING RIGHT NOW!',
                            'VIP CONVOY ENTERING EVERY KITCHEN!',
                            '15% OFF COUPON DROP — CHECK SUPPLIES!',
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setAbuseAnnounceText(preset);
                                void triggerAbuse({
                                  abuseAction: 'announce-live',
                                  message: preset,
                                  liveTyping: false,
                                });
                              }}
                              className="rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 hover:border-amber-400/50 hover:text-amber-200"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </form>

                      {/* 2. Spawn Customers & VIPs in Every Server */}
                      <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                            <Crown className="h-3.5 w-3.5 text-amber-300" />
                            <span>
                              Spawn Customers & VIPs ({abuseScope === 'all' ? 'Every Server' : 'This Server'})
                            </span>
                          </span>
                          <div className="flex items-center gap-1 text-[11px]">
                            <span className="text-zinc-400 mr-1">Spawn Count:</span>
                            {[1, 3, 5, 10].map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => setAbuseSpawnCount(cnt)}
                                className={`rounded px-2 py-0.5 font-mono-tabular font-bold ${
                                  abuseSpawnCount === cnt
                                    ? 'bg-red-600 text-white'
                                    : 'bg-zinc-950 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {cnt}×
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'spawn-customer',
                                count: abuseSpawnCount,
                              })
                            }
                            className="flex items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-950/35 px-3 py-2 text-xs font-bold text-sky-200 hover:bg-sky-900/50"
                          >
                            <UserPlus className="h-4 w-4 text-sky-300 shrink-0" />
                            <span>Spawn {abuseSpawnCount}× Customers</span>
                          </button>
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'spawn-vip',
                                count: abuseSpawnCount,
                              })
                            }
                            className="flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950/45 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900/55"
                          >
                            <Crown className="h-4 w-4 text-amber-300 shrink-0" />
                            <span>Spawn {abuseSpawnCount}× VIPs</span>
                          </button>
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({ abuseAction: 'spawn-vip-convoy' })
                            }
                            className="flex items-center gap-2 rounded-lg border border-amber-300/60 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                          >
                            <Car className="h-4 w-4 text-amber-300 shrink-0" />
                            <span>VIP Rolls-Royce Convoy</span>
                          </button>
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'spawn-online',
                                count: abuseSpawnCount,
                              })
                            }
                            className="flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-950/35 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/50"
                          >
                            <ShoppingBag className="h-4 w-4 text-emerald-300 shrink-0" />
                            <span>Spawn {abuseSpawnCount}× App Orders</span>
                          </button>
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() => void triggerAbuse({ abuseAction: 'mega-rush' })}
                            className="flex items-center gap-2 rounded-lg border border-red-400/50 bg-gradient-to-r from-red-600/35 to-orange-500/35 px-3 py-2 text-xs font-bold text-red-100 hover:from-red-600/50 hover:to-orange-500/50 col-span-2 sm:col-span-2"
                          >
                            <Flame className="h-4 w-4 text-orange-300 shrink-0" />
                            <span>MEGA RUSH WAVE (Customers + VIPs + Couriers)</span>
                          </button>
                        </div>
                      </div>

                      {/* 3. Credits & Coupons to Others / All in Every Server */}
                      <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                            <Coins className="h-3.5 w-3.5 text-amber-300" />
                            <span>Credits & 15% Coupons Drop</span>
                          </span>
                          <div className="inline-flex rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setAbuseTargetScope('others')}
                              className={`rounded-md px-2.5 py-0.5 font-bold transition-colors ${
                                abuseTargetScope === 'others'
                                  ? 'bg-emerald-500 text-zinc-950'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              Other Players Only
                            </button>
                            <button
                              type="button"
                              onClick={() => setAbuseTargetScope('all')}
                              className={`rounded-md px-2.5 py-0.5 font-semibold transition-colors ${
                                abuseTargetScope === 'all'
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              Everyone (Incl. Me)
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                          {[100, 500, 1000, 5000, 10000].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              disabled={abuseBusy}
                              onClick={() =>
                                void triggerAbuse({
                                  abuseAction: 'give-credits',
                                  amount: amt,
                                })
                              }
                              className={`rounded-lg border px-2.5 py-2 text-xs font-bold font-mono-tabular ${
                                amt === 10000
                                  ? 'border-emerald-400/55 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/65'
                                  : 'border-amber-400/40 bg-zinc-950 text-amber-200 hover:bg-amber-900/45'
                              }`}
                            >
                              +{amt.toLocaleString()} Cr
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="number"
                            min={1}
                            max={100000}
                            value={abuseCreditInput}
                            onChange={(e) => setAbuseCreditInput(e.target.value)}
                            className="w-28 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 font-mono-tabular text-xs text-white focus:border-amber-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'give-credits',
                                amount: Math.max(
                                  1,
                                  Math.min(100_000, Math.round(Number(abuseCreditInput) || 500))
                                ),
                              })
                            }
                            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                          >
                            Drop Credits ({abuseTargetScope === 'others' ? 'Others' : 'Everyone'})
                          </button>
                          <button
                            type="button"
                            disabled={abuseBusy}
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'give-coupon-25',
                                amount: 1,
                              })
                            }
                            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-600/25 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-600/40"
                          >
                            <Ticket className="h-3.5 w-3.5 text-emerald-300" />
                            <span>Gift 15% Coupon</span>
                          </button>
                        </div>
                      </div>

                      {/* 4. Cash Drops, Global Buffs, Weather & Mayhem ("and more") */}
                      <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 space-y-2.5">
                        <div className="text-xs font-bold text-white">
                          Cash Drops, Kitchen Powers & Chaos ({abuseScope === 'all' ? 'Every Server' : 'This Server'})
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void triggerAbuse({ abuseAction: 'give-cash', amount: 1000 })
                            }
                            className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50"
                          >
                            <DollarSign className="h-3.5 w-3.5" />
                            <span>+1,000 SAR Drop</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void triggerAbuse({ abuseAction: 'give-cash', amount: 10000 })
                            }
                            className="flex items-center gap-2 rounded-lg border border-emerald-400/55 bg-emerald-950/55 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/65"
                          >
                            <DollarSign className="h-3.5 w-3.5" />
                            <span>+10,000 SAR Jackpot</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'instant-cook' })}
                            className="flex items-center gap-2 rounded-lg border border-orange-400/45 bg-orange-950/40 px-3 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-900/55"
                          >
                            <Flame className="h-3.5 w-3.5" />
                            <span>Instant Cook All</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'serve-all' })}
                            className="flex items-center gap-2 rounded-lg border border-emerald-400/45 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/55"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Serve All Orders</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'refill-patience' })}
                            className="flex items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-950/35 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-900/50"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            <span>Refill Patience</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'max-stock' })}
                            className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
                          >
                            <Package className="h-3.5 w-3.5" />
                            <span>99× Restock All</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'turbo-kitchen' })}
                            className="flex items-center gap-2 rounded-lg border border-orange-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-950/45"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            <span>Toggle 3× Turbo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'double-payout' })}
                            className="flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950/45"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Toggle 2× Payouts</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'clean-kitchen' })}
                            className="flex items-center gap-2 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                          >
                            <Award className="h-3.5 w-3.5 text-amber-300" />
                            <span>Spotless & 5.0★</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'party-lights' })}
                            className="flex items-center gap-2 rounded-lg border border-fuchsia-400/45 bg-fuchsia-950/35 px-3 py-2 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-900/50"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Party Disco Lights</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'low-gravity' })}
                            className="flex items-center gap-2 rounded-lg border border-indigo-400/45 bg-indigo-950/35 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-900/50"
                          >
                            <Rocket className="h-3.5 w-3.5" />
                            <span>Low Gravity Moon</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'fly-all' })}
                            className="flex items-center gap-2 rounded-lg border border-cyan-400/45 bg-cyan-950/35 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50"
                          >
                            <Feather className="h-3.5 w-3.5" />
                            <span>Toggle Fly Players</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'speed-all' })}
                            className="flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-950/45"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            <span>Toggle 2× Speed</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'send-all-plaza' })}
                            className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/45"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Summon to Plaza</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'weather-rainy' })}
                            className="flex items-center gap-2 rounded-lg border border-sky-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-950/45"
                          >
                            <CloudRain className="h-3.5 w-3.5" />
                            <span>Makkah Rainstorm</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'weather-sunny' })}
                            className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/45"
                          >
                            <Sun className="h-3.5 w-3.5" />
                            <span>Sunny Clear Sky</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'set-night' })}
                            className="flex items-center gap-2 rounded-lg border border-indigo-400/40 bg-zinc-950 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-950/45"
                          >
                            <Moon className="h-3.5 w-3.5" />
                            <span>Late Night Rush</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void triggerAbuse({ abuseAction: 'clear-chat' })}
                            className="flex items-center gap-2 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-red-950/45 hover:text-red-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Clear Chat</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                          <span className="text-[11px] font-semibold text-zinc-400">
                            Gift Tray ({abuseTargetScope === 'others' ? 'Others' : 'Everyone'}):
                          </span>
                          <select
                            value={abuseGiftMenuId}
                            onChange={(e) => setAbuseGiftMenuId(e.target.value as MenuItemId)}
                            className="flex-1 min-w-[160px] rounded-md border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-emerald-400 focus:outline-none"
                          >
                            {Object.values(ARBISH_MENU).map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.shortName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              void triggerAbuse({
                                abuseAction: 'give-item',
                                item: `tray-${abuseGiftMenuId}`,
                              })
                            }
                            className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500"
                          >
                            Gift Tray Live
                          </button>
                        </div>
                      </div>

                      {/* 5. Global Live Events Launcher */}
                      {onRunEventCommand && (
                        <div className="rounded-xl border border-amber-400/30 bg-zinc-900 p-3 space-y-2">
                          <div className="text-xs font-bold text-amber-300">
                            Launch Live Event ({abuseScope === 'all' ? 'Every Server' : 'This Server'})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {OWNER_EVENT_CATALOG.map((ev) => (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => {
                                  const cmd = `/event ${ev.id} ${abuseScope}`;
                                  void onRunEventCommand(cmd).then((res) =>
                                    setAbuseStatus({ ok: res.ok, text: res.message })
                                  );
                                }}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                  ev.id === 'stop'
                                    ? 'border-rose-500/45 bg-rose-950/45 text-rose-200 hover:bg-rose-900/60'
                                    : 'border-amber-400/35 bg-amber-950/35 text-amber-200 hover:bg-amber-900/55'
                                }`}
                              >
                                {ev.shortLabel}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : tab === 'updates' ? (
              (() => {
                const ownerRoomCode = (party.roomCode || 'PUBLIC').toUpperCase();
                const hasPending = Boolean(updateState?.pendingBuildId);
                const ownerPreviewActive = Boolean(
                  updateState?.previewRooms?.includes(ownerRoomCode)
                );
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                          Owner Pending Update Center
                        </span>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Every game update waits here for owner review. Check it on your server only first, or publish it live to every server.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void fetchPendingUpdates()}
                        className="inline-flex items-center gap-1 rounded bg-zinc-900 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${loadingUpdates ? 'animate-spin' : ''}`}
                        />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {/* Status Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/25 p-2.5">
                        <div className="text-[10px] text-emerald-300/80">Live (All Servers)</div>
                        <div className="font-mono-tabular text-sm font-bold text-white">
                          v{updateState?.publishedWebVersion || '3.7'}
                        </div>
                      </div>
                      <div
                        className={`rounded-xl border p-2.5 ${
                          hasPending
                            ? 'border-amber-400/50 bg-amber-950/35'
                            : 'border-white/10 bg-zinc-900'
                        }`}
                      >
                        <div className="text-[10px] text-amber-200/90">Pending Update</div>
                        <div className="font-mono-tabular text-sm font-bold text-white">
                          {hasPending ? `v${updateState?.pendingWebVersion}` : 'None'}
                        </div>
                      </div>
                      <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 p-2.5">
                        <div className="text-[10px] text-sky-300/80">My Server Room</div>
                        <div className="font-mono-tabular text-sm font-bold text-white truncate">
                          {ownerRoomCode}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                        <div className="text-[10px] text-zinc-400">Preview Servers</div>
                        <div className="font-mono-tabular text-sm font-bold text-sky-300">
                          {updateState?.previewRooms?.length ?? 0}
                        </div>
                      </div>
                    </div>

                    {updateFeedback && (
                      <div
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                          updateFeedback.ok
                            ? 'border-emerald-400/45 bg-emerald-950/40 text-emerald-100'
                            : 'border-red-400/45 bg-red-950/40 text-red-200'
                        }`}
                      >
                        {updateFeedback.text}
                      </div>
                    )}

                    {/* Pending Update Review Card */}
                    {hasPending ? (
                      <div className="rounded-2xl border-2 border-amber-400/55 bg-gradient-to-br from-amber-950/45 via-zinc-950 to-emerald-950/30 p-4 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                              <Sparkles className="h-3 w-3" />
                              <span>Pending Approval · v{updateState?.pendingWebVersion}</span>
                            </div>
                            <h3 className="mt-1.5 text-sm font-bold text-white">
                              {updateState?.pendingTitle}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-300 leading-relaxed">
                              {updateState?.pendingNotes}
                            </p>
                          </div>
                          {ownerPreviewActive && (
                            <span className="rounded-lg border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-200">
                              Testing on {ownerRoomCode} Only
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            disabled={updateActionBusy}
                            onClick={() =>
                              void handleToggleServerPreview(ownerRoomCode, !ownerPreviewActive)
                            }
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors disabled:opacity-50 ${
                              ownerPreviewActive
                                ? 'border-sky-400/60 bg-sky-600 text-white hover:bg-sky-500'
                                : 'border-sky-400/50 bg-sky-950/60 text-sky-100 hover:bg-sky-900/70'
                            }`}
                          >
                            <Server className="h-4 w-4" />
                            <span>
                              {ownerPreviewActive
                                ? `Stop Preview on My Server (${ownerRoomCode})`
                                : `Check Update on My Server Only (${ownerRoomCode})`}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={updateActionBusy}
                            onClick={() => void handlePublishUpdateAllServers()}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-zinc-950 shadow-[0_6px_18px_rgba(16,185,129,0.35)] hover:bg-emerald-400 transition-colors disabled:opacity-50"
                          >
                            <Rocket className="h-4 w-4" />
                            <span>Publish Update to All Servers</span>
                          </button>
                        </div>

                        <div className="text-[11px] text-zinc-400">
                          Build ID: <span className="font-mono-tabular text-zinc-300">{updateState?.pendingBuildId}</span>
                          {updateState?.detectedAt && (
                            <>
                              {' '}· Detected{' '}
                              {new Date(updateState.detectedAt).toLocaleString()}
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 text-xs text-emerald-100 flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>
                          All servers are currently up to date on{' '}
                          <strong className="font-mono-tabular">
                            v{updateState?.publishedWebVersion || '3.7'}
                          </strong>
                          . No pending updates waiting right now.
                        </span>
                      </div>
                    )}

                    {/* Stage New Pending Update Form */}
                    <form
                      onSubmit={(e) => void handleStagePendingUpdate(e)}
                      className="rounded-xl border border-white/10 bg-zinc-900/75 p-3.5 space-y-2.5"
                    >
                      <div className="text-xs font-bold text-white">
                        Stage a New Pending Update
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={stageVersionInput}
                          onChange={(e) => setStageVersionInput(e.target.value)}
                          placeholder="Version (e.g. 3.9)"
                          className="rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={stageTitleInput}
                          onChange={(e) => setStageTitleInput(e.target.value)}
                          placeholder="Update title..."
                          className="sm:col-span-2 rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                        />
                      </div>
                      <textarea
                        value={stageNotesInput}
                        onChange={(e) => setStageNotesInput(e.target.value)}
                        rows={2}
                        placeholder="Describe what's new in this pending update..."
                        className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={updateActionBusy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30 disabled:opacity-50"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        <span>Stage Pending Update</span>
                      </button>
                    </form>

                    {/* Active Rooms Preview Status */}
                    {updateRooms.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Active Servers ({updateRooms.length})
                        </div>
                        <div className="space-y-1">
                          {updateRooms.map((r) => (
                            <div
                              key={r.code}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono-tabular font-bold text-white">
                                  {r.code}
                                </span>
                                <span className="text-zinc-400">
                                  {r.players} player(s) · Shift {r.shift}
                                </span>
                                {r.previewActive && (
                                  <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                                    PREVIEW ACTIVE
                                  </span>
                                )}
                              </div>
                              {hasPending && (
                                <button
                                  type="button"
                                  disabled={updateActionBusy}
                                  onClick={() =>
                                    void handleToggleServerPreview(r.code, !r.previewActive)
                                  }
                                  className="rounded border border-white/15 bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                                >
                                  {r.previewActive ? 'Stop Preview' : 'Preview Here'}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Release History */}
                    {(updateState?.history?.length ?? 0) > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Release History
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {updateState!.history.map((item, idx) => (
                            <div
                              key={`${item.buildId}-${idx}`}
                              className="rounded-lg border border-white/10 bg-zinc-900/70 px-3 py-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white">
                                  v{item.webVersion} · {item.title}
                                </span>
                                <span className="text-[10px] font-mono-tabular text-zinc-400">
                                  {new Date(item.publishedAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-zinc-400">{item.notes}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : tab === 'server' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Server Overview & Records Moderator
                  </span>
                  <button
                    type="button"
                    onClick={() => void fetchServerData()}
                    className="inline-flex items-center gap-1 rounded bg-zinc-900 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                  >
                    <RefreshCw className={`h-3 w-3 ${loadingServer ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {/* Server Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <div className="text-[10px] text-zinc-500">Active Rooms</div>
                    <div className="font-mono-tabular text-sm font-bold text-white">
                      {serverOverview?.activeRooms ?? 0}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <div className="text-[10px] text-zinc-500">Players Online</div>
                    <div className="font-mono-tabular text-sm font-bold text-emerald-400">
                      {serverOverview?.totalConnectedPeers ?? 0}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <div className="text-[10px] text-zinc-500">Leaderboard Players</div>
                    <div className="font-mono-tabular text-sm font-bold text-amber-300">
                      {serverLeaderboard.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                    <div className="text-[10px] text-zinc-500">Claimed Names</div>
                    <div className="font-mono-tabular text-sm font-bold text-sky-300">
                      {serverUsernames.length}
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  value={serverSearch}
                  onChange={(e) => setServerSearch(e.target.value)}
                  placeholder="Filter leaderboard players or claimed usernames..."
                  className="w-full rounded-lg border border-white/12 bg-zinc-900 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                />

                {/* Leaderboard Moderator */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Leaderboard Entries ({serverLeaderboard.length})
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!token) return;
                        if (!confirmLbReset) {
                          setConfirmLbReset(true);
                          return;
                        }
                        const res = await fetch('/api/admin/leaderboard/reset', {
                          method: 'POST',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (res.ok) {
                          setConfirmLbReset(false);
                          void fetchServerData();
                        }
                      }}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        confirmLbReset
                          ? 'bg-red-600 text-white hover:bg-red-500'
                          : 'bg-zinc-900 border border-red-500/35 text-red-300 hover:bg-red-950/50'
                      }`}
                    >
                      {confirmLbReset ? 'Click Again to Reset All' : 'Reset Leaderboard'}
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {serverLeaderboard.filter((e) =>
                      e.playerName.toLowerCase().includes(serverSearch.trim().toLowerCase())
                    ).length === 0 ? (
                      <div className="rounded-xl border border-white/10 bg-zinc-900 p-4 text-center text-xs text-zinc-500">
                        No matching leaderboard entries.
                      </div>
                    ) : (
                      serverLeaderboard
                        .filter((e) =>
                          e.playerName.toLowerCase().includes(serverSearch.trim().toLowerCase())
                        )
                        .map((entry) => (
                          <div
                            key={entry.clientId}
                            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">
                                {entry.playerName}
                              </div>
                              <div className="font-mono-tabular text-[10px] text-zinc-400">
                                Shift {entry.highestShiftReached} · {entry.totalBurgersServed} burgers ·{' '}
                                {formatRiyal(entry.totalMoneyEarned, lang)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!token) return;
                                const res = await fetch(
                                  `/api/admin/leaderboard/${encodeURIComponent(entry.clientId)}`,
                                  {
                                    method: 'DELETE',
                                    headers: { Authorization: `Bearer ${token}` },
                                  }
                                );
                                if (res.ok) {
                                  void fetchServerData();
                                }
                              }}
                              className="rounded bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white shrink-0"
                              title="Remove from leaderboard"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* Claimed Usernames Manager */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Claimed Usernames ({serverUsernames.length})
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {serverUsernames
                      .filter((u) =>
                        u.name.toLowerCase().includes(serverSearch.trim().toLowerCase())
                      )
                      .map((u) => {
                        const isOwnerRec = isOwnerUsername(u.name);
                        return (
                          <div
                            key={u.key}
                            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs"
                          >
                            <div className="min-w-0 flex items-center gap-2">
                              <span className="font-semibold text-white truncate">{u.name}</span>
                              {isOwnerRec && (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                  OWNER LOCKED
                                </span>
                              )}
                              <span className="font-mono-tabular text-[10px] text-zinc-500 hidden sm:inline">
                                {new Date(u.lockedAt).toLocaleDateString()}
                              </span>
                            </div>
                            {!isOwnerRec && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!token) return;
                                  const res = await fetch(
                                    `/api/admin/usernames/${encodeURIComponent(u.key)}`,
                                    {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${token}` },
                                    }
                                  );
                                  if (res.ok) {
                                    void fetchServerData();
                                  }
                                }}
                                className="rounded bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-300 hover:bg-red-600 hover:text-white shrink-0"
                              >
                                Release
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            ) : tab === 'clothes' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {(['pending', 'approved', 'rejected', 'all'] as const).map((flt) => (
                      <button
                        key={flt}
                        type="button"
                        onClick={() => setClothesFilter(flt)}
                        className={`rounded px-2.5 py-1 text-[11px] font-semibold capitalize ${
                          clothesFilter === flt
                            ? 'bg-sky-500 text-zinc-950 font-bold'
                            : 'bg-zinc-900 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {flt}
                      </button>
                    ))}
                    <span className="ml-1.5 text-[11px] text-zinc-500">
                      {customClothesList.length} total · {pendingClothesCount} pending
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pendingClothesCount > 0 && (
                      <button
                        type="button"
                        disabled={aiReviewingPending}
                        onClick={() => void handleAiReviewPending()}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <Bot className={`h-3 w-3 ${aiReviewingPending ? 'animate-pulse' : ''}`} />
                        <span>
                          {aiReviewingPending
                            ? 'AI Checking...'
                            : `AI Check Pending (${pendingClothesCount})`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void fetchCustomClothes()}
                      className="inline-flex items-center gap-1 rounded bg-zinc-900 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {aiClothesBanner && (
                  <div
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                      aiClothesBanner.ok
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : 'border-red-500/40 bg-red-950/35 text-red-200'
                    }`}
                  >
                    {aiClothesBanner.text}
                  </div>
                )}

                <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                  {loadingClothes ? (
                    <div className="py-8 text-center text-xs text-zinc-400">
                      Loading custom clothes submissions...
                    </div>
                  ) : customClothesList.filter(
                      (c) => clothesFilter === 'all' || c.status === clothesFilter
                    ).length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-zinc-900 p-6 text-center text-xs text-zinc-400">
                      No custom clothes submissions in this view.
                    </div>
                  ) : (
                    customClothesList
                      .filter((c) => clothesFilter === 'all' || c.status === clothesFilter)
                      .map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3 flex flex-col sm:flex-row gap-3 items-start ${
                            item.status === 'approved'
                              ? 'border-emerald-500/35 bg-emerald-950/15'
                              : item.status === 'rejected'
                                ? 'border-red-500/35 bg-red-950/15'
                                : 'border-amber-400/40 bg-zinc-900'
                          }`}
                        >
                          <div className="h-20 w-20 rounded-lg border border-white/15 bg-zinc-950 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={item.imageDataUrl}
                              alt={item.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5 w-full">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-white">{item.name}</span>
                                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                                  by {item.creatorName}
                                </span>
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                    item.status === 'approved'
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : item.status === 'rejected'
                                        ? 'bg-red-500/20 text-red-300'
                                        : 'bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <span className="font-mono-tabular text-[10px] text-zinc-500">
                                {item.id}
                              </span>
                            </div>

                            <input
                              type="text"
                              value={clothesNoteById[item.id] ?? item.reviewNote ?? ''}
                              onChange={(e) =>
                                setClothesNoteById((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder="Optional owner review note..."
                              maxLength={140}
                              className="w-full rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1 text-[11px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400/60"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                              <span className="font-mono-tabular text-[10px] text-zinc-500">
                                {new Date(item.createdAt).toLocaleString()}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {item.status !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleReviewClothes(item.id, 'approved')}
                                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Approve</span>
                                  </button>
                                )}
                                {item.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleReviewClothes(item.id, 'rejected')}
                                    className="inline-flex items-center gap-1 rounded bg-red-600/85 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-red-500"
                                  >
                                    <X className="h-3 w-3" />
                                    <span>Reject</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteClothes(item.id)}
                                  aria-label="Delete submission"
                                  className="rounded bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {(['all', 'open', 'fixed'] as const).map((flt) => (
                      <button
                        key={flt}
                        type="button"
                        onClick={() => setReportFilter(flt)}
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          reportFilter === flt
                            ? 'bg-red-600 text-white'
                            : 'bg-zinc-900 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {flt}
                      </button>
                    ))}
                    <span className="ml-1.5 text-[11px] text-zinc-500">
                      {reports.length} total · {openReportCount} open
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!token) return;
                        const res = await fetch('/api/admin/reports/mark-all-fixed', {
                          method: 'POST',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (res.ok) {
                          const d = (await res.json()) as { reports?: AdminReportItem[] };
                          if (Array.isArray(d.reports)) setReports(d.reports);
                        }
                      }}
                      className="rounded bg-emerald-600/85 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                    >
                      Mark All Fixed
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!token) return;
                        const res = await fetch('/api/admin/reports/clear-fixed', {
                          method: 'POST',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (res.ok) {
                          const d = (await res.json()) as { reports?: AdminReportItem[] };
                          if (Array.isArray(d.reports)) setReports(d.reports);
                        }
                      }}
                      className="rounded bg-zinc-900 border border-white/10 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-red-950/50 hover:text-red-200"
                    >
                      Clear Fixed
                    </button>
                    <button
                      type="button"
                      onClick={fetchReports}
                      className="inline-flex items-center gap-1 rounded bg-zinc-900 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[46vh] overflow-y-auto pr-1">
                  {loadingReports ? (
                    <div className="py-8 text-center text-xs text-zinc-400">
                      Loading player reports...
                    </div>
                  ) : reports.filter((r) => reportFilter === 'all' || r.status === reportFilter)
                      .length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-zinc-900 p-6 text-center text-xs text-zinc-400">
                      No player reports match this filter.
                    </div>
                  ) : (
                    reports
                      .filter((r) => reportFilter === 'all' || r.status === reportFilter)
                      .map((rep) => (
                      <div
                        key={rep.id}
                        className={`rounded-xl border p-3 ${
                          rep.status === 'fixed'
                            ? 'border-emerald-500/30 bg-emerald-950/15'
                            : 'border-amber-400/35 bg-zinc-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono-tabular font-bold text-white">
                              {rep.id}
                            </span>
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-300">
                              {rep.category}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                                rep.status === 'fixed'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {rep.status}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-[10px] text-zinc-500">
                            Shift {rep.context.shiftNumber} · {rep.context.device} ·{' '}
                            {rep.context.station}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-zinc-200 whitespace-pre-wrap break-words">
                          {rep.message}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-[10px] text-zinc-500">
                            {new Date(rep.createdAt).toLocaleString()}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleReportStatus(rep)}
                              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                rep.status === 'fixed'
                                  ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
                              }`}
                            >
                              <Check className="h-3 w-3" />
                              <span>{rep.status === 'fixed' ? 'Reopen' : 'Mark Fixed'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteReport(rep.id)}
                              aria-label="Delete report"
                              className="rounded bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

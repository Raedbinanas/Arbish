import React, { useEffect, useState } from 'react';
import {
  BellOff,
  Check,
  Loader2,
  Search,
  Send,
  Settings,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Language } from '../game/i18n';
import { getClientId } from '../game/OnlineClient';
import { DISCORD_SERVER_URL } from '../game/shareUrl';
import {
  FriendPlayerSummary,
  FriendsStateSnapshot,
  GameInviteRecord,
} from '../game/types';

interface FriendsModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  currentRoomCode: string | null;
  allowInvites: boolean;
  state: FriendsStateSnapshot;
  onRefresh: () => void;
  onStateChange: (next: FriendsStateSnapshot) => void;
  onInviteFriend: (friend: FriendPlayerSummary) => Promise<{ ok: boolean; message?: string }>;
  onAcceptInvite: (invite: GameInviteRecord) => Promise<void>;
  onDeclineInvite: (invite: GameInviteRecord) => Promise<void>;
  onOpenSettings: () => void;
  onClose: () => void;
}

type FriendsTab = 'friends' | 'search' | 'requests';

export const FriendsModal: React.FC<FriendsModalProps> = ({
  open,
  lang,
  playerName,
  currentRoomCode,
  allowInvites,
  state,
  onRefresh,
  onStateChange,
  onInviteFriend,
  onAcceptInvite,
  onDeclineInvite,
  onOpenSettings,
  onClose,
}) => {
  const isAr = lang === 'ar';
  const clientId = getClientId();
  const [tab, setTab] = useState<FriendsTab>('friends');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<FriendPlayerSummary[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const incomingCount = state.incomingRequests.length + state.pendingInvites.length;

  const wasOpenRef = React.useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      onRefresh();
      setFeedback(null);
      if (incomingCount > 0 && state.friends.length === 0) {
        setTab('requests');
      }
    }
  }, [open, onRefresh, incomingCount, state.friends.length]);

  useEffect(() => {
    if (!open || tab !== 'search') return;
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      void fetch(
        `/api/friends/search?clientId=${encodeURIComponent(clientId)}&q=${encodeURIComponent(query.trim())}`,
        { cache: 'no-store' }
      )
        .then((res) => (res.ok ? res.json() : { results: [] }))
        .then((data: { results?: FriendPlayerSummary[] }) => {
          if (!cancelled) {
            setSearchResults(Array.isArray(data.results) ? data.results : []);
            setSearching(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setSearchResults([]);
            setSearching(false);
          }
        });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, tab, query, clientId, state.friends.length, state.outgoingRequests.length, state.incomingRequests.length]);

  if (!open) return null;

  const formatModeBadge = (p: FriendPlayerSummary) => {
    if (!p.online) {
      return { label: isAr ? 'غير متصل' : 'Offline', cls: 'text-zinc-500 border-zinc-700/80 bg-zinc-900' };
    }
    if (p.mode === 'party') {
      return {
        label: isAr ? 'في بارتي' : 'In Party',
        cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15',
      };
    }
    if (p.mode === 'public') {
      return {
        label: isAr ? 'سيرفر عام' : 'Public',
        cls: 'text-sky-300 border-sky-400/40 bg-sky-500/15',
      };
    }
    return {
      label: isAr ? 'يلعب فردي' : 'Solo',
      cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15',
    };
  };

  const handleSendRequest = async (target: FriendPlayerSummary) => {
    setBusyId(target.clientId);
    setFeedback(null);
    try {
      const res = await fetch('/api/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          fromName: playerName.trim() || 'Player',
          targetClientId: target.clientId,
        }),
      });
      const data = (await res.json()) as Partial<FriendsStateSnapshot> & {
        ok?: boolean;
        status?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({ kind: 'err', text: data.error || (isAr ? 'تعذر إرسال الطلب.' : 'Could not send request.') });
        return;
      }
      if (Array.isArray(data.friends)) {
        onStateChange({
          friends: data.friends,
          incomingRequests: data.incomingRequests ?? [],
          outgoingRequests: data.outgoingRequests ?? [],
          pendingInvites: data.pendingInvites ?? [],
        });
      }
      setSearchResults((prev) =>
        prev.map((row) =>
          row.clientId === target.clientId
            ? {
                ...row,
                relationship: data.status === 'accepted' || data.status === 'already-friends' ? 'friend' : 'outgoing',
              }
            : row
        )
      );
      setFeedback({
        kind: 'ok',
        text:
          data.status === 'accepted'
            ? isAr
              ? `أصبحت الآن صديقاً مع ${target.name}!`
              : `You and ${target.name} are now friends!`
            : isAr
              ? `تم إرسال طلب صداقة إلى ${target.name}`
              : `Friend request sent to ${target.name}`,
      });
    } catch {
      setFeedback({ kind: 'err', text: isAr ? 'تعذر الاتصال بالخادم.' : 'Server unavailable.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRespondRequest = async (requestId: string, action: 'accept' | 'decline') => {
    setBusyId(requestId);
    setFeedback(null);
    try {
      const res = await fetch('/api/friends/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, requestId, action }),
      });
      const data = (await res.json()) as Partial<FriendsStateSnapshot> & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ kind: 'err', text: data.error || 'Could not update request.' });
        return;
      }
      if (Array.isArray(data.friends)) {
        onStateChange({
          friends: data.friends,
          incomingRequests: data.incomingRequests ?? [],
          outgoingRequests: data.outgoingRequests ?? [],
          pendingInvites: data.pendingInvites ?? [],
        });
      }
      setFeedback({
        kind: 'ok',
        text:
          action === 'accept'
            ? isAr
              ? 'تم قبول طلب الصداقة!'
              : 'Friend request accepted!'
            : isAr
              ? 'تم رفض الطلب.'
              : 'Request declined.',
      });
    } catch {
      setFeedback({ kind: 'err', text: isAr ? 'تعذر الاتصال بالخادم.' : 'Server unavailable.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveFriend = async (friend: FriendPlayerSummary) => {
    setBusyId(friend.clientId);
    setFeedback(null);
    try {
      const res = await fetch('/api/friends/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, friendClientId: friend.clientId }),
      });
      const data = (await res.json()) as Partial<FriendsStateSnapshot> & { ok?: boolean };
      if (res.ok && data.ok && Array.isArray(data.friends)) {
        onStateChange({
          friends: data.friends,
          incomingRequests: data.incomingRequests ?? [],
          outgoingRequests: data.outgoingRequests ?? [],
          pendingInvites: data.pendingInvites ?? [],
        });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleInvite = async (friend: FriendPlayerSummary) => {
    setBusyId(friend.clientId);
    setFeedback(null);
    try {
      const result = await onInviteFriend(friend);
      setFeedback({
        kind: result.ok ? 'ok' : 'err',
        text:
          result.message ||
          (result.ok
            ? isAr
              ? `تم إرسال دعوة إلى ${friend.name}`
              : `Invite sent to ${friend.name}`
            : isAr
              ? 'تعذر إرسال الدعوة.'
              : 'Could not send invite.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      data-gamepad-scope="friends-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-3 sm:p-4"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="flex w-full max-w-lg max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-[0_24px_80px_rgba(0,0,0,0.92)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-300">
              <Users className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-white truncate">
                {isAr ? 'الأصدقاء والدعوات' : 'Friends & Invites'}
              </h2>
              <p className="text-[11px] text-zinc-400 truncate">
                {currentRoomCode
                  ? isAr
                    ? `في الغرفة ${currentRoomCode}`
                    : `In room ${currentRoomCode}`
                  : isAr
                    ? 'تلعب فردي — الدعوة ستنشئ بارتي تلقائياً'
                    : 'Playing solo — inviting creates a party automatically'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="rounded-lg border border-white/10 bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Invite Setting Status Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/70 px-5 py-2 text-[11px]">
          <span className={allowInvites ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'}>
            {allowInvites
              ? isAr
                ? 'استقبال الدعوات مفعّل (فردي وبارتي)'
                : 'Receiving invites is ON (solo & party)'
              : isAr
                ? 'لقد أوقفت استقبال الدعوات من الإعدادات'
                : 'Receiving invites is turned OFF in Settings'}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700 shrink-0"
          >
            <Settings className="h-3 w-3" />
            <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 bg-zinc-900/40 p-2">
          <button
            type="button"
            onClick={() => setTab('friends')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
              tab === 'friends' ? 'bg-sky-500 text-slate-950' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            {isAr ? `الأصدقاء (${state.friends.length})` : `Friends (${state.friends.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('search')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
              tab === 'search' ? 'bg-amber-400 text-slate-950' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>{isAr ? 'بحث' : 'Search'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`relative rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
              tab === 'requests' ? 'bg-emerald-500 text-slate-950' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            {isAr ? 'الطلبات' : 'Requests'}
            {incomingCount > 0 && (
              <span className="ms-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                {incomingCount}
              </span>
            )}
          </button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`mx-4 mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
              feedback.kind === 'ok'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {tab === 'friends' && (
            <>
              {state.friends.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-6 text-center space-y-2">
                  <Users className="mx-auto h-7 w-7 text-zinc-500" />
                  <div className="text-sm font-semibold text-zinc-200">
                    {isAr ? 'لا يوجد أصدقاء بعد' : 'No friends yet'}
                  </div>
                  <p className="text-xs text-zinc-400">
                    {isAr
                      ? 'ابحث عن اسم اللاعب لإضافته ودعوته للعب معك.'
                      : 'Search a player by name to add them and invite them into your party.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('search')}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>{isAr ? 'ابحث عن لاعبين' : 'Search Players'}</span>
                  </button>
                </div>
              ) : (
                state.friends.map((friend) => {
                  const badge = formatModeBadge(friend);
                  const isBusy = busyId === friend.clientId;
                  return (
                    <div
                      key={friend.clientId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              friend.online ? 'bg-emerald-400' : 'bg-zinc-600'
                            }`}
                          />
                          <span className="font-semibold text-sm text-white truncate">
                            {friend.name}
                          </span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>
                        {!friend.allowInvites && (
                          <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-zinc-400">
                            <BellOff className="h-3 w-3" />
                            <span>{isAr ? 'الدعوات مغلقة من الإعدادات' : 'Invites turned off'}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={!friend.allowInvites || isBusy}
                          onClick={() => void handleInvite(friend)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          <span>{isAr ? 'دعوة' : 'Invite'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRemoveFriend(friend)}
                          title={isAr ? 'إزالة صديق' : 'Remove friend'}
                          className="rounded-lg border border-white/10 bg-zinc-800 p-1.5 text-zinc-400 hover:text-rose-300 hover:bg-zinc-700 disabled:opacity-40"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'search' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم اللاعب...' : 'Search by player name...'}
                  autoFocus
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 py-2.5 ps-9 pe-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                />
              </div>

              {searching ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  <span>{isAr ? 'جاري البحث...' : 'Searching players...'}</span>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-5 text-center text-xs text-zinc-400">
                  {query.trim()
                    ? isAr
                      ? 'لا يوجد لاعب بهذا الاسم.'
                      : 'No players found matching that name.'
                    : isAr
                      ? 'اكتب اسم لاعب للبحث عنه.'
                      : 'No other online players right now — type a name to search.'}
                </div>
              ) : (
                searchResults.map((p) => {
                  const badge = formatModeBadge(p);
                  const isBusy = busyId === p.clientId;
                  return (
                    <div
                      key={p.clientId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              p.online ? 'bg-emerald-400' : 'bg-zinc-600'
                            }`}
                          />
                          <span className="font-semibold text-sm text-white truncate">{p.name}</span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {p.relationship === 'friend' ? (
                          <button
                            type="button"
                            disabled={!p.allowInvites || isBusy}
                            onClick={() => void handleInvite(p)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>{isAr ? 'دعوة' : 'Invite'}</span>
                          </button>
                        ) : p.relationship === 'outgoing' ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300">
                            <Check className="h-3.5 w-3.5 text-amber-300" />
                            <span>{isAr ? 'بانتظار الموافقة' : 'Pending'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSendRequest(p)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-40"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserPlus className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {p.relationship === 'incoming'
                                ? isAr
                                  ? 'قبول'
                                  : 'Accept'
                                : isAr
                                  ? 'إضافة'
                                  : 'Add Friend'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-4">
              {state.pendingInvites.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                    {isAr ? 'دعوات اللعب المباشرة' : 'Live Party Invites'}
                  </div>
                  {state.pendingInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/10 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white truncate">{inv.fromName}</div>
                        <div className="text-[11px] text-emerald-200/90">
                          {isAr
                            ? `يدعوك للانضمام للغرفة ${inv.roomCode}`
                            : `Invited you to room ${inv.roomCode}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void onAcceptInvite(inv)}
                          className="rounded-lg bg-emerald-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-300"
                        >
                          {isAr ? 'انضمام' : 'Join'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeclineInvite(inv)}
                          className="rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:bg-zinc-700"
                        >
                          {isAr ? 'تجاهل' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wide text-zinc-400">
                  {isAr ? 'طلبات الصداقة الواردة' : 'Incoming Friend Requests'}
                </div>
                {state.incomingRequests.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 text-center text-xs text-zinc-500">
                    {isAr ? 'لا توجد طلبات واردة.' : 'No incoming friend requests.'}
                  </div>
                ) : (
                  state.incomingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-3 py-2.5"
                    >
                      <span className="font-semibold text-sm text-white truncate">{req.fromName}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => void handleRespondRequest(req.id, 'accept')}
                          className="rounded-lg bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-40"
                        >
                          {isAr ? 'قبول' : 'Accept'}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => void handleRespondRequest(req.id, 'decline')}
                          className="rounded-lg border border-white/15 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:bg-zinc-700 disabled:opacity-40"
                        >
                          {isAr ? 'رفض' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {state.outgoingRequests.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-zinc-400">
                    {isAr ? 'طلبات أرسلتها' : 'Sent Requests'}
                  </div>
                  {state.outgoingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/60 px-3 py-2"
                    >
                      <span className="text-xs font-medium text-zinc-200 truncate">{req.toName}</span>
                      <span className="text-[10px] font-semibold text-amber-300">
                        {isAr ? 'بانتظار الموافقة' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
          <span className="text-[11px] text-zinc-400">
            {isAr ? 'مجتمع My shift at Arbish Bites الرسمي' : 'Official My shift at Arbish Bites community'}
          </span>
          <a
            href={DISCORD_SERVER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4752C4] transition-colors whitespace-nowrap shrink-0"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current shrink-0">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
            <span>{isAr ? 'انضم إلى ديسكورد الآن.' : 'Join Discord Now.'}</span>
          </a>
        </div>
      </div>
    </div>
  );
};

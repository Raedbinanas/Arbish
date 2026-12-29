import React, { useCallback, useEffect, useState } from 'react';
import { buildShareGameUrl } from '../game/shareUrl';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  GmailMessageSummary,
  getGmailAccessToken,
  gmailSignIn,
  gmailSignOut,
  initGmailAuth,
  isGmailConfigured,
  listGmailMessages,
  modifyGmailMessageLabels,
  sendGmailMessage,
  trashGmailMessage,
} from '../game/gmail';
import { Language, UI_TEXT, formatRiyal } from '../game/i18n';
import { GameHudSnapshot, PartyRoomSnapshot } from '../game/types';

interface GmailModalProps {
  open: boolean;
  lang: Language;
  hud: GameHudSnapshot;
  party: PartyRoomSnapshot;
  playerName: string;
  onClose: () => void;
}

type PendingConfirmation =
  | {
      kind: 'send';
      to: string;
      subject: string;
      body: string;
    }
  | {
      kind: 'trash';
      message: GmailMessageSummary;
    }
  | {
      kind: 'toggle-read';
      message: GmailMessageSummary;
      markRead: boolean;
    };

export const GmailModal: React.FC<GmailModalProps> = ({
  open,
  lang,
  hud,
  party,
  playerName,
  onClose,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [tab, setTab] = useState<'inbox' | 'compose'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageSummary | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);

  const configured = isGmailConfigured();
  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];

  const loadInbox = useCallback(async (token: string, query = '') => {
    setLoadingList(true);
    setErrorMsg(null);
    try {
      const list = await listGmailMessages(token, query, 15);
      setMessages(list);
      setSelectedMessage((prev) =>
        prev ? list.find((m) => m.id === prev.id) ?? list[0] ?? null : list[0] ?? null
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load Gmail inbox.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !configured) return;
    const unsubscribe = initGmailAuth(
      (authUser, token) => {
        setUser(authUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setMessages([]);
        setSelectedMessage(null);
      }
    );
    return () => unsubscribe();
  }, [open, configured]);

  useEffect(() => {
    if (open && accessToken && messages.length === 0 && !loadingList) {
      void loadInbox(accessToken, searchQuery);
    }
  }, [open, accessToken, messages.length, loadingList, loadInbox, searchQuery]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await gmailSignIn();
      setUser(res.user);
      setAccessToken(res.accessToken);
      await loadInbox(res.accessToken, searchQuery);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await gmailSignOut();
    setUser(null);
    setAccessToken(null);
    setMessages([]);
    setSelectedMessage(null);
    setPendingConfirm(null);
    setStatusMsg(null);
  };

  const fillPartyInviteTemplate = () => {
    const code = party.isPrivateParty && party.roomCode ? party.roomCode : 'PUBLIC';
    const inviteUrl = buildShareGameUrl({
      partyRoomCode: party.isPrivateParty && party.roomCode ? party.roomCode : null,
    });
    setComposeSubject(
      party.isPrivateParty && party.roomCode
        ? `Join my Arbish Bites Party (${party.roomCode})!`
        : 'Join me in Arbish Bites Makkah!'
    );
    setComposeBody(
      `Hey! ${playerName.trim() || 'Chef'} invited you to play Arbish Bites.\n\nParty Code: ${code}\nJoin Link: ${inviteUrl}`
    );
  };

  const fillShiftSummaryTemplate = () => {
    setComposeSubject(`Arbish Bites Shift #${hud.shiftNumber} Report`);
    setComposeBody(
      `Chef: ${playerName.trim() || 'Arbish Chef'}\nShift: #${hud.shiftNumber}\nOrders Served: ${hud.ordersServed}\nEarnings: ${formatRiyal(hud.money, lang)}\nTips: ${formatRiyal(hud.tips, lang)}\nRating: ${hud.rating.toFixed(1)}★\nBest Streak: ${hud.bestStreak}x`
    );
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    const token = accessToken || (await getGmailAccessToken());
    if (!token) {
      setPendingConfirm(null);
      setErrorMsg('Please sign in with Google again to continue.');
      return;
    }

    setActionBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      if (pendingConfirm.kind === 'send') {
        await sendGmailMessage(
          token,
          pendingConfirm.to,
          pendingConfirm.subject,
          pendingConfirm.body
        );
        setStatusMsg(isAr ? 'تم إرسال الرسالة عبر Gmail بنجاح.' : 'Email sent via Gmail.');
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        setTab('inbox');
        await loadInbox(token, searchQuery);
      } else if (pendingConfirm.kind === 'trash') {
        await trashGmailMessage(token, pendingConfirm.message.id);
        setStatusMsg(isAr ? 'تم نقل الرسالة إلى المهملات.' : 'Moved message to Trash.');
        setSelectedMessage(null);
        await loadInbox(token, searchQuery);
      } else if (pendingConfirm.kind === 'toggle-read') {
        await modifyGmailMessageLabels(
          token,
          pendingConfirm.message.id,
          pendingConfirm.markRead ? [] : ['UNREAD'],
          pendingConfirm.markRead ? ['UNREAD'] : []
        );
        setStatusMsg(
          pendingConfirm.markRead
            ? isAr
              ? 'تم تحديد الرسالة كمقروءة.'
              : 'Marked as read.'
            : isAr
              ? 'تم تحديد الرسالة كغير مقروءة.'
              : 'Marked as unread.'
        );
        await loadInbox(token, searchQuery);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gmail operation failed.');
    } finally {
      setActionBusy(false);
      setPendingConfirm(null);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
              <Mail className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">{t.gmailTitle}</h2>
              <p className="text-xs text-zinc-400">
                {isAr
                  ? 'اقرأ رسائلك أو أرسل دعوات البارتي وملخصات الورديات عبر حسابك في Google'
                  : 'Read your inbox or send party invites and shift summaries directly through Gmail'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Auth Gate */}
        {!configured ? (
          <div className="mt-5 rounded-xl border border-amber-400/35 bg-amber-950/25 p-5 text-center space-y-2">
            <AlertTriangle className="mx-auto h-7 w-7 text-amber-400" />
            <div className="text-sm font-bold text-white">
              {isAr ? 'إعداد Gmail في انتظار التفعيل' : 'Gmail Workspace Setup Pending'}
            </div>
            <p className="text-xs text-zinc-300 max-w-md mx-auto">
              {isAr
                ? 'سيتم تفعيل زر تسجيل الدخول بحساب Google تلقائياً فور توفر ملف إعداد Firebase للتطبيق.'
                : 'Google Sign-In for Gmail activates automatically once the workspace Firebase client configuration is attached to this applet.'}
            </p>
          </div>
        ) : !user || !accessToken ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-white/10 bg-zinc-900/75 p-6 text-center space-y-4">
            <Mail className="h-9 w-9 text-rose-400" />
            <div className="space-y-1 max-w-sm">
              <div className="text-sm font-bold text-white">
                {isAr ? 'ربط حساب Gmail الخاص بك' : 'Connect Your Gmail Account'}
              </div>
              <p className="text-xs text-zinc-400">
                {isAr
                  ? 'لن يتم إرسال أو حذف أي رسالة بدون تأكيدك الصريح داخل اللعبة.'
                  : 'No email is ever sent, trashed, or modified without your explicit in-app confirmation.'}
              </p>
            </div>

            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleGoogleSignIn()}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {signingIn ? 'Signing in...' : 'Sign in with Google'}
                </span>
                <span style={{ display: 'none' }}>Sign in with Google</span>
              </div>
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {/* Signed-in Bar & Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Google account'}
                    className="h-7 w-7 rounded-full border border-white/20"
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {user.displayName || user.email}
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate">{user.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTab('inbox')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    tab === 'inbox'
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5" />
                  <span>{isAr ? 'البريد' : 'Inbox'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('compose')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    tab === 'compose'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isAr ? 'إنشاء رسالة' : 'Compose'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isAr ? 'خروج' : 'Sign out'}</span>
                </button>
              </div>
            </div>

            {tab === 'inbox' ? (
              <div className="space-y-3">
                {/* Search Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (accessToken) void loadInbox(accessToken, searchQuery);
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isAr ? 'ابحث في Gmail (مثال: is:unread)' : 'Search Gmail (e.g. is:unread)'
                      }
                      className="w-full rounded-lg border border-white/12 bg-zinc-900 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loadingList}
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700"
                  >
                    {loadingList ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    <span>{isAr ? 'تحديث' : 'Refresh'}</span>
                  </button>
                </form>

                {/* Split Inbox + Reader */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  <div className="sm:col-span-2 max-h-72 overflow-y-auto space-y-1.5 pr-1">
                    {messages.length === 0 && !loadingList ? (
                      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4 text-center text-xs text-zinc-400">
                        {isAr ? 'لا توجد رسائل مطابقة.' : 'No messages found.'}
                      </div>
                    ) : (
                      messages.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMessage(m)}
                          className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                            selectedMessage?.id === m.id
                              ? 'border-rose-400/50 bg-rose-950/25'
                              : 'border-white/10 bg-zinc-900/80 hover:bg-zinc-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`text-xs truncate ${
                                m.unread ? 'font-bold text-white' : 'font-medium text-zinc-300'
                              }`}
                            >
                              {m.subject}
                            </span>
                            {m.unread && <span className="h-2 w-2 rounded-full bg-rose-400 shrink-0" />}
                          </div>
                          <div className="mt-0.5 text-[10px] text-zinc-400 truncate">{m.from}</div>
                        </button>
                      ))
                    )}
                  </div>

                  <div className="sm:col-span-3 rounded-xl border border-white/10 bg-zinc-900/85 p-3.5 min-h-[14rem] flex flex-col justify-between">
                    {selectedMessage ? (
                      <>
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-white leading-snug">
                              {selectedMessage.subject}
                            </h3>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                title={selectedMessage.unread ? 'Mark Read' : 'Mark Unread'}
                                onClick={() =>
                                  setPendingConfirm({
                                    kind: 'toggle-read',
                                    message: selectedMessage,
                                    markRead: selectedMessage.unread,
                                  })
                                }
                                className="rounded-md bg-zinc-800 p-1.5 text-zinc-300 hover:text-white"
                              >
                                <MailOpen className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Move to Trash"
                                onClick={() =>
                                  setPendingConfirm({
                                    kind: 'trash',
                                    message: selectedMessage,
                                  })
                                }
                                className="rounded-md bg-zinc-800 p-1.5 text-red-300 hover:bg-red-950/60"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            <div>From: {selectedMessage.from}</div>
                            {selectedMessage.date && <div>Date: {selectedMessage.date}</div>}
                          </div>
                          <div className="border-t border-white/10 pt-2 text-xs text-zinc-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                            {selectedMessage.bodyText || selectedMessage.snippet}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="m-auto text-xs text-zinc-500">
                        {isAr ? 'اختر رسالة لقراءتها' : 'Select a message to read'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!composeTo.trim()) {
                    setErrorMsg(
                      isAr ? 'يرجى كتابة البريد الإلكتروني للمستلم.' : 'Recipient email is required.'
                    );
                    return;
                  }
                  setPendingConfirm({
                    kind: 'send',
                    to: composeTo.trim(),
                    subject: composeSubject.trim() || 'Arbish Bites',
                    body: composeBody,
                  });
                }}
                className="space-y-2.5 rounded-xl border border-white/10 bg-zinc-900/85 p-3.5"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={fillPartyInviteTemplate}
                    className="rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    {isAr ? 'تعبئة دعوة البارتي' : 'Insert Party Invite'}
                  </button>
                  <button
                    type="button"
                    onClick={fillShiftSummaryTemplate}
                    className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    {isAr ? 'تعبئة ملخص الوردية' : 'Insert Shift Summary'}
                  </button>
                </div>

                <input
                  type="email"
                  required
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder={isAr ? 'إلى (البريد الإلكتروني)...' : 'To (recipient@example.com)'}
                  className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder={isAr ? 'الموضوع...' : 'Subject'}
                  className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                />
                <textarea
                  rows={5}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder={isAr ? 'اكتب رسالتك هنا...' : 'Write your message...'}
                  className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isAr ? 'مراجعة وإرسال' : 'Review & Send'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {statusMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3 py-2 text-xs text-emerald-200">
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mt-3 rounded-lg border border-red-500/45 bg-red-950/35 px-3 py-2 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Explicit Confirmation Dialog before any Gmail write/mutate action */}
        {pendingConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4">
            <div className="w-full max-w-md rounded-2xl border border-amber-400/45 bg-zinc-950 p-5 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-amber-300">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3 className="font-display text-base font-bold text-white">
                  {pendingConfirm.kind === 'send'
                    ? isAr
                      ? 'تأكيد إرسال البريد الإلكتروني'
                      : 'Confirm Send Email'
                    : pendingConfirm.kind === 'trash'
                      ? isAr
                        ? 'تأكيد نقل الرسالة للمهملات'
                        : 'Confirm Move to Trash'
                      : isAr
                        ? 'تأكيد تحديث حالة القراءة'
                        : 'Confirm Label Update'}
                </h3>
              </div>

              <div className="rounded-lg border border-white/10 bg-zinc-900 p-3 text-xs text-zinc-200 space-y-1">
                {pendingConfirm.kind === 'send' ? (
                  <>
                    <div>
                      <span className="text-zinc-400">To: </span>
                      <span className="font-semibold">{pendingConfirm.to}</span>
                    </div>
                    <div>
                      <span className="text-zinc-400">Subject: </span>
                      <span className="font-semibold">{pendingConfirm.subject}</span>
                    </div>
                    <p className="mt-1 line-clamp-3 text-zinc-300">{pendingConfirm.body}</p>
                  </>
                ) : (
                  <div>
                    <span className="text-zinc-400">Subject: </span>
                    <span className="font-semibold">{pendingConfirm.message.subject}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setPendingConfirm(null)}
                  className="rounded-lg border border-white/12 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void executeConfirmedAction()}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white ${
                    pendingConfirm.kind === 'trash'
                      ? 'bg-red-600 hover:bg-red-500'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  {actionBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isAr ? 'تأكيد التنفيذ' : 'Confirm'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

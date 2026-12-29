import React, { useCallback, useEffect, useState } from 'react';
import {
  Crown,
  Loader2,
  Megaphone,
  Pin,
  PinOff,
  RefreshCw,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import { AnnouncementTag, isOwnerUsername, OWNER_USERNAME, OwnerAnnouncement } from '../game/types';

interface AnnouncementsModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  adminToken: string | null;
  announcements: OwnerAnnouncement[];
  onAnnouncementsChange: (items: OwnerAnnouncement[]) => void;
  onOpenAdmin: () => void;
  onClose: () => void;
}

export const AnnouncementsModal: React.FC<AnnouncementsModalProps> = ({
  open,
  lang,
  playerName,
  adminToken,
  announcements,
  onAnnouncementsChange,
  onOpenAdmin,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [tagInput, setTagInput] = useState<AnnouncementTag>('plan');
  const [pinInput, setPinInput] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/announcements');
      if (!res.ok) throw new Error('Failed to load');
      const data = (await res.json()) as { announcements?: OwnerAnnouncement[] };
      if (Array.isArray(data.announcements)) {
        onAnnouncementsChange(data.announcements);
      }
    } catch {
      setError('Could not refresh announcements.');
    } finally {
      setLoading(false);
    }
  }, [onAnnouncementsChange]);

  useEffect(() => {
    if (!open) return;
    void fetchAnnouncements();
  }, [open, fetchAnnouncements]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const canManage = Boolean(adminToken);

  const tagLabel = (tag: AnnouncementTag) => {
    switch (tag) {
      case 'plan':
        return t.announceTagPlan;
      case 'event':
        return t.announceTagEvent;
      case 'update':
        return t.announceTagUpdate;
      case 'notice':
        return t.announceTagNotice;
    }
  };

  const tagStyle = (tag: AnnouncementTag) => {
    switch (tag) {
      case 'plan':
        return 'border-sky-400/40 bg-sky-500/15 text-sky-300';
      case 'event':
        return 'border-amber-400/40 bg-amber-500/15 text-amber-300';
      case 'update':
        return 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300';
      case 'notice':
        return 'border-red-400/40 bg-red-500/15 text-red-300';
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const msg = messageInput.trim();
    if (msg.length < 3) {
      setError('Message must be at least 3 characters.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          title: titleInput.trim(),
          message: msg,
          tag: tagInput,
          pinned: pinInput,
          broadcastLive: true,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        announcements?: OwnerAnnouncement[];
        error?: string;
      } | null;
      if (!res.ok) {
        setError(data?.error || 'Could not publish announcement.');
        return;
      }
      if (Array.isArray(data?.announcements)) {
        onAnnouncementsChange(data.announcements);
      }
      setTitleInput('');
      setMessageInput('');
    } catch {
      setError('Unable to reach server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (item: OwnerAnnouncement) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/announcements/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ pinned: !item.pinned }),
      });
      if (res.ok) {
        const data = (await res.json()) as { announcements?: OwnerAnnouncement[] };
        if (Array.isArray(data.announcements)) {
          onAnnouncementsChange(data.announcements);
        }
      }
    } catch {
      // Ignore
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { announcements?: OwnerAnnouncement[] };
        if (Array.isArray(data.announcements)) {
          onAnnouncementsChange(data.announcements);
        }
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border fest-modal-surface p-4 sm:p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <Megaphone className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-white">{t.announceTitle}</h2>
                <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1.5 py-0 text-[10px] font-extrabold text-amber-300">
                  <Crown className="h-2.5 w-2.5" />
                  <span>{t.ownerBadge}</span>
                </span>
              </div>
              <p className="text-xs text-zinc-400">{t.announceSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void fetchAnnouncements()}
              disabled={loading}
              aria-label={t.leaderboardRefresh}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{t.leaderboardRefresh}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
          {/* Owner Composer (only when authenticated as raed020160 Owner Admin) */}
          {canManage ? (
            <form
              onSubmit={handlePublish}
              className="rounded-xl border border-amber-400/35 bg-amber-500/[0.06] p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Crown className="h-3.5 w-3.5" />
                  <span>{t.announcePostTitle}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(['plan', 'event', 'update', 'notice'] as AnnouncementTag[]).map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => setTagInput(tg)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        tagInput === tg
                          ? 'bg-amber-400 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {tagLabel(tg)}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                maxLength={80}
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder={t.announceHeadingPlaceholder}
                className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 text-xs font-semibold text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />

              <textarea
                rows={3}
                maxLength={600}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={t.announceMessagePlaceholder}
                className="w-full rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pinInput}
                    onChange={(e) => setPinInput(e.target.checked)}
                    className="rounded border-white/20 bg-zinc-900 text-amber-400 focus:ring-amber-400"
                  />
                  <Pin className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.announcePinOnPublish}</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting || messageInput.trim().length < 3}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Megaphone className="h-3.5 w-3.5" />
                  )}
                  <span>{t.announcePostBtn}</span>
                </button>
              </div>
            </form>
          ) : (
            isOwnerUsername(playerName) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                <span>{t.announceOwnerSignInHint}</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-red-500/40 bg-red-950/60 px-2.5 py-1 text-xs font-semibold text-red-200 hover:bg-red-900/70"
                >
                  <Shield className="h-3 w-3" />
                  <span>{t.adminBtn}</span>
                </button>
              </div>
            )
          )}

          {error && (
            <div className="rounded-lg border border-red-500/35 bg-red-950/35 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Announcements Feed */}
          {loading && announcements.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-zinc-900/50 py-10 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              <span>{t.leaderboardLoading}</span>
            </div>
          ) : announcements.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-10 text-center text-xs text-zinc-400">
              {t.announceEmpty}
            </div>
          ) : (
            <div className="space-y-2.5">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    item.pinned
                      ? 'border-amber-400/40 bg-amber-500/[0.06]'
                      : 'border-white/10 bg-zinc-900/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-white">
                        <Crown className="h-3.5 w-3.5 text-amber-300" />
                        <span>{item.author || OWNER_USERNAME}</span>
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0 text-[10px] font-bold uppercase ${tagStyle(
                          item.tag
                        )}`}
                      >
                        {tagLabel(item.tag)}
                      </span>
                      {item.pinned && (
                        <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0 text-[10px] font-bold text-amber-300">
                          <Pin className="h-2.5 w-2.5" />
                          <span>{t.announcePinned}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-tabular text-[10px] text-zinc-500">
                        {new Date(item.createdAt).toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleTogglePin(item)}
                            title={item.pinned ? t.announceUnpinBtn : t.announcePinBtn}
                            className="rounded border border-white/10 bg-zinc-950 p-1 text-zinc-400 hover:text-amber-300 transition-colors"
                          >
                            {item.pinned ? (
                              <PinOff className="h-3 w-3" />
                            ) : (
                              <Pin className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item.id)}
                            title={t.announceDeleteBtn}
                            className="rounded border border-white/10 bg-zinc-950 p-1 text-zinc-400 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {item.title && (
                    <h3 className="font-display text-sm font-bold text-zinc-100">{item.title}</h3>
                  )}
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end border-t border-white/10 pt-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Crown, Megaphone, Radio, Trash2, X } from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import { ServerAnnouncementBanner as ServerAnnouncementData } from '../game/types';

interface ServerAnnouncementBannerProps {
  announcement: ServerAnnouncementData | null;
  lang: Language;
  isOwner: boolean;
  isLocalPreview?: boolean;
  onClearAll?: () => void;
}

export function ServerAnnouncementBanner({
  announcement,
  lang,
  isOwner,
  isLocalPreview = false,
  onClearAll,
}: ServerAnnouncementBannerProps) {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const [now, setNow] = useState(() => Date.now());
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  const announcementKey = announcement
    ? `${announcement.id ?? ''}:${announcement.ts}:${announcement.text}`
    : null;

  useEffect(() => {
    if (!announcement) return;
    setNow(Date.now());
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => window.clearInterval(interval);
  }, [announcement]);

  useEffect(() => {
    if (announcement?.liveTyping) {
      setDismissedKey(null);
    }
  }, [announcement?.liveTyping, announcement?.text]);

  if (!announcement || !announcement.text.trim()) return null;

  const expiresAt = announcement.expiresAt ?? announcement.ts + 30_000;
  const remainingMs = expiresAt - now;
  if (remainingMs <= 0) return null;
  if (dismissedKey && dismissedKey === announcementKey) return null;

  const totalMs = Math.max(1000, expiresAt - announcement.ts);
  const progressPct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 sm:top-3 z-[60] flex justify-center px-3">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        role="status"
        aria-live="polite"
        className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-xl border-2 border-amber-400/80 bg-zinc-950/96 shadow-[0_14px_40px_rgba(245,158,11,0.35)] backdrop-blur-md"
      >
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-500/20 text-amber-300">
            <Megaphone className="h-4 w-4 animate-pulse" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded border border-amber-400/60 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                <Crown className="h-2.5 w-2.5 text-amber-300" />
                <span>{announcement.sender || 'raed020160'}</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                {t.serverAnnouncementBannerLabel}
              </span>
              {announcement.liveTyping && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/25 border border-rose-400/60 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-rose-200">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-rose-300" />
                  <span>{t.announceLiveBadge}</span>
                </span>
              )}
              {isLocalPreview && (
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-300">
                  {t.announcePreviewBadge}
                </span>
              )}
            </div>

            <div className="mt-1 text-sm sm:text-base font-bold leading-snug text-white break-words">
              {announcement.text}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {isOwner && onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                title={t.announceClearBtn}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/60 px-2 py-1 text-[10px] font-bold text-red-200 hover:bg-red-900/75 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
                <span className="hidden sm:inline">{t.announceClearBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDismissedKey(announcementKey)}
              aria-label="Dismiss announcement"
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="h-1 w-full bg-zinc-900">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 transition-[width] duration-200 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

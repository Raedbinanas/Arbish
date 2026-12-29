import React, { useEffect, useState } from 'react';
import {
  Check,
  Crown,
  FastForward,
  Music,
  Shield,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatRiyal, Language, UI_TEXT } from '../game/i18n';
import {
  SHERU_BHAI_OFFER_AMOUNT,
  SHERU_BHAI_PORTRAIT_SRC,
  SHERU_BHAI_SONG_ID,
  SheruBhaiEventSnapshot,
} from '../game/types';

interface SheruBhaiModalProps {
  event: SheruBhaiEventSnapshot | null;
  lang: Language;
  onSkipCutscene: () => void;
  onAcceptDeal: () => void;
  onDeclineDeal: () => void;
}

export const SheruBhaiModal: React.FC<SheruBhaiModalProps> = ({
  event,
  lang,
  onSkipCutscene,
  onAcceptDeal,
  onDeclineDeal,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const [songMuted, setSongMuted] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!event || event.phase === 'cutscene') {
      setSongMuted(false);
      setImgError(false);
    }
  }, [event?.phase]);

  if (
    !event ||
    (event.phase !== 'cutscene' &&
      event.phase !== 'offer' &&
      event.phase !== 'takeover-cutscene' &&
      event.phase !== 'farewell-cutscene')
  ) {
    return null;
  }

  const isTakeover = event.phase === 'takeover-cutscene';
  const isFarewell = event.phase === 'farewell-cutscene';
  const isCutscene = event.phase === 'cutscene' || isTakeover || isFarewell;
  const subtitle = isFarewell
    ? event.cutsceneStep <= 0
      ? t.sheruFarewellSubtitle0
      : event.cutsceneStep === 1
        ? t.sheruFarewellSubtitle1
        : t.sheruFarewellSubtitle2
    : isTakeover
      ? event.cutsceneStep <= 0
        ? t.sheruTakeoverSubtitle0
        : event.cutsceneStep === 1
          ? t.sheruTakeoverSubtitle1
          : t.sheruTakeoverSubtitle2
      : event.cutsceneStep <= 0
        ? t.sheruSubtitle0
        : event.cutsceneStep === 1
          ? t.sheruSubtitle1
          : t.sheruSubtitle2;

  const badgeLabel = isFarewell
    ? t.sheruFarewellBadge
    : isTakeover
      ? t.sheruTakeoverBadge
      : t.sheruBadge;
  const titleLabel = isFarewell
    ? t.sheruFarewellTitle
    : isTakeover
      ? t.sheruTakeoverTitle
      : t.sheruTitle;

  const youtubeSrc = `https://www.youtube.com/embed/${SHERU_BHAI_SONG_ID}?autoplay=1&loop=1&playlist=${SHERU_BHAI_SONG_ID}&playsinline=1&rel=0&modestbranding=1${
    songMuted ? '&mute=1' : '&mute=0'
  }`;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="pointer-events-auto fixed inset-0 z-40 flex flex-col justify-between"
    >
      {/* Single persistent YouTube player when event songActive is true */}
      {event.songActive && (
        <div
          className={`fixed z-[60] overflow-hidden rounded-xl border border-amber-400/50 bg-zinc-950 shadow-2xl transition-all duration-300 ${
            isCutscene
              ? 'top-20 right-4 w-52 sm:w-56'
              : 'bottom-3 right-3 w-48 sm:w-56'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
            <span className="flex items-center gap-1.5 truncate">
              <Music className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{t.sheruSongLabel}</span>
            </span>
            <button
              type="button"
              onClick={() => setSongMuted((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700"
              title={songMuted ? 'Unmute Song' : 'Mute Song'}
            >
              {songMuted ? (
                <VolumeX className="h-3 w-3 text-rose-400" />
              ) : (
                <Volume2 className="h-3 w-3 text-emerald-400" />
              )}
            </button>
          </div>
          <iframe
            key={songMuted ? 'sheru-song-muted' : 'sheru-song-unmuted'}
            src={youtubeSrc}
            title="Sheru Bhai Theme Song"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            className="h-24 sm:h-28 w-full border-0 bg-black"
          />
        </div>
      )}

      {isCutscene ? (
        <>
          {/* Cinema Letterbox Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/35 bg-zinc-950/95 px-5 py-3.5 shadow-xl">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 overflow-hidden rounded-lg border border-amber-400/60 bg-zinc-900 shrink-0">
                {!imgError ? (
                  <img
                    src={SHERU_BHAI_PORTRAIT_SRC}
                    alt="Sheru Bhai"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-amber-300">
                    <Crown className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  <span>{badgeLabel}</span>
                </div>
                <div className="font-display text-lg font-bold text-white truncate">
                  {titleLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-amber-200">
                {isFarewell ? (
                  <>
                    <Crown className="h-3.5 w-3.5 text-red-400" />
                    <span>ARBISH BITES</span>
                  </>
                ) : isTakeover ? (
                  <>
                    <Crown className="h-3.5 w-3.5 text-amber-400" />
                    <span>SHERU BITES</span>
                  </>
                ) : (
                  <>
                    <Shield className="h-3.5 w-3.5 text-amber-400" />
                    <span>2× Bodyguards</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={onSkipCutscene}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 shadow-md hover:bg-amber-400 transition-colors"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>{t.sheruSkipCutscene}</span>
              </button>
            </div>
          </div>

          {/* Center Cutscene Window */}
          <div className="flex-1 pointer-events-none" />

          {/* Cinema Letterbox Bottom Subtitle & Progress Bar */}
          <div className="border-t border-amber-400/35 bg-zinc-950/95 px-5 py-4 shadow-xl">
            <div className="mx-auto max-w-3xl space-y-2.5 text-center">
              <p className="text-sm sm:text-base font-semibold leading-relaxed text-amber-50">
                {subtitle}
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-[width] duration-150"
                  style={{ width: `${Math.round(event.cutsceneProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Buyout Decision Card */
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-400/55 bg-zinc-950 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Portrait Card */}
              <div className="md:col-span-5 flex flex-col justify-between border-b md:border-b-0 md:border-e border-white/10 bg-zinc-900 p-4 space-y-3">
                <div className="relative overflow-hidden rounded-xl border border-amber-400/50 bg-zinc-950 aspect-[4/5]">
                  {!imgError ? (
                    <img
                      src={SHERU_BHAI_PORTRAIT_SRC}
                      alt="Sheru Bhai"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-amber-300 p-4 text-center">
                      <Crown className="h-12 w-12" />
                      <span className="font-display text-lg font-bold">Sheru Bhai</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent px-3.5 pt-8 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-lg font-bold text-white leading-tight">
                          Sheru Bhai
                        </div>
                        <div className="text-[11px] font-semibold text-amber-300">
                          Arban Tarban Tycoon · +2 Bodyguards
                        </div>
                      </div>
                      <Crown className="h-5 w-5 text-amber-400 shrink-0" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-amber-400/30 bg-zinc-950 px-3 py-2 text-xs text-amber-200">
                  <Music className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="truncate font-semibold">{t.sheruSongLabel}</span>
                </div>
              </div>

              {/* Right Buyout Terms & Actions */}
              <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-6 space-y-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      <Crown className="h-3.5 w-3.5" />
                      <span>{t.sheruBadge}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
                      <Shield className="h-3.5 w-3.5 text-sky-400" />
                      <span>Escorted by 2 Bodyguards</span>
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold text-white leading-tight">
                      {t.sheruOfferHeadline}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      {t.sheruOfferDesc}
                    </p>
                  </div>

                  {/* Highlighted Offer Sum Card */}
                  <div className="rounded-xl border border-amber-400/50 bg-gradient-to-br from-amber-500/15 via-zinc-900 to-zinc-950 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Sheru Bhai Cash Offer
                    </div>
                    <div className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {t.sheruOfferAmountLabel}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular rounded-md bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-sm font-bold text-emerald-300">
                        +{formatRiyal(SHERU_BHAI_OFFER_AMOUNT, lang, 0)}
                      </span>
                      <span className="font-mono-tabular rounded-md bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                        +250 Credits
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={onAcceptDeal}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-5 py-3.5 text-sm font-extrabold text-zinc-950 shadow-lg hover:from-amber-400 hover:to-yellow-300 transition-colors"
                  >
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{t.sheruAcceptBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onDeclineDeal}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-5 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 hover:border-white/25 transition-colors"
                  >
                    <X className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>{t.sheruDeclineBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

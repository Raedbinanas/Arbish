import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Download,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import {
  BURGER_100_CARD_CLOSED_SRC,
  BURGER_100_CARD_OPEN_SRC,
  BURGER_100_TARGET,
  Burger100RewardCard,
  CareerStats,
  OFFICIAL_RESTAURANT_ADDRESS_LINES,
} from '../game/types';

interface Burger100CouponModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  careerStats: CareerStats;
  soloBurgersThisRun?: number;
  onClose: () => void;
}

function downloadBurger100CardPng(opts: {
  code: string;
  playerName: string;
  unlockedAtIso: string;
  burgersServed: number;
}): void {
  const width = 1120;
  const height = 760;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const drawFrameAndSave = (cardImg: HTMLImageElement | null) => {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#3B0A14');
    bg.addColorStop(0.5, '#1D090E');
    bg.addColorStop(1, '#0F0B0A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 22, width - 44, height - 44);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, width - 68, height - 68);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FCD34D';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText('ARBISH BITES · 100 SOLO BURGERS ACHIEVEMENT', width / 2, 74);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 38px system-ui, sans-serif';
    ctx.fillText('KEEP THIS CARD & GET 15% OFF!', width / 2, 120);

    const boxX = 80;
    const boxY = 148;
    const boxW = width - 160;
    const boxH = 420;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.fill();

    if (cardImg) {
      const scale = Math.min((boxW - 28) / cardImg.width, (boxH - 28) / cardImg.height);
      const drawW = cardImg.width * scale;
      const drawH = cardImg.height * scale;
      ctx.drawImage(
        cardImg,
        boxX + (boxW - drawW) / 2,
        boxY + (boxH - drawH) / 2,
        drawW,
        drawH
      );
    }

    const dateText = new Date(opts.unlockedAtIso).toLocaleDateString('en-US', {
      dateStyle: 'medium',
    });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '800 20px monospace';
    ctx.fillText(`COUPON CODE: ${opts.code} (15% OFF)`, 80, 616);

    ctx.fillStyle = '#E4E4E7';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(
      `Chef: ${opts.playerName || 'Guest'} · ${opts.burgersServed} Solo Burgers · ${dateText}`,
      80,
      650
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(OFFICIAL_RESTAURANT_ADDRESS_LINES.join(' · '), width - 80, 650);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(
      'Take a screenshot or show this opened 15% OFF coupon at Arbish Bites Naseem Square.',
      width / 2,
      696
    );

    const link = document.createElement('a');
    link.download = `arbish-burger-100-coupon-${opts.code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => drawFrameAndSave(img);
  img.onerror = () => drawFrameAndSave(null);
  img.src = BURGER_100_CARD_OPEN_SRC;
}

export const Burger100CouponModal: React.FC<Burger100CouponModalProps> = ({
  open,
  lang,
  playerName,
  careerStats,
  soloBurgersThisRun = 0,
  onClose,
}) => {
  const cardList = Array.isArray(careerStats.burger100Cards) ? careerStats.burger100Cards : [];
  const latestCard = cardList.length > 0 ? cardList[cardList.length - 1] : null;
  const [activeCard, setActiveCard] = useState<Burger100RewardCard | null>(latestCard);
  // Always start closed on Picture 2; clicking it opens Picture 1.
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [cleanScreenshotMode, setCleanScreenshotMode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsCardOpen(false);
      setCleanScreenshotMode(false);
      return;
    }
    setIsCardOpen(false);
    const updated = Array.isArray(careerStats.burger100Cards) ? careerStats.burger100Cards : [];
    if (updated.length > 0) {
      setActiveCard((prev) => {
        if (prev && updated.some((c) => c.id === prev.id)) return prev;
        return updated[updated.length - 1];
      });
    } else {
      setActiveCard(null);
    }
  }, [open, careerStats.burger100Cards]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const isUnlocked = Boolean(activeCard);
  const bestSolo = Math.max(careerStats.bestSoloBurgersInOneGame ?? 0, soloBurgersThisRun);
  const progressPct = Math.min(100, Math.round((bestSolo / BURGER_100_TARGET) * 100));
  const displayCode = activeCard?.code ?? 'ARBBURG-LOCKED';
  const displayDate = activeCard?.unlockedAt ?? new Date().toISOString();

  const handleToggleCard = () => {
    if (cleanScreenshotMode) return;
    setIsCardOpen((prev) => !prev);
  };

  const handleCopyCode = () => {
    if (!isUnlocked) return;
    navigator.clipboard?.writeText(displayCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyAddress = () => {
    navigator.clipboard
      ?.writeText(OFFICIAL_RESTAURANT_ADDRESS_LINES.join('\n'))
      .catch(() => {});
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 1800);
  };

  const handleDownload = () => {
    if (!isUnlocked) return;
    downloadBurger100CardPng({
      code: displayCode,
      playerName,
      unlockedAtIso: displayDate,
      burgersServed: activeCard?.burgersServed ?? BURGER_100_TARGET,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-3 sm:p-5"
      onClick={cleanScreenshotMode ? () => setCleanScreenshotMode(false) : undefined}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => {
          if (cleanScreenshotMode) {
            e.stopPropagation();
            setCleanScreenshotMode(false);
          }
        }}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-rose-400/45 bg-zinc-950 p-4 sm:p-6 shadow-2xl"
      >
        {!cleanScreenshotMode && (
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {t.burger100CardModalTitle}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isUnlocked ? t.burger100CardTapPrompt : t.burger100CardLockedHint}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="rounded-lg bg-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Solo progress strip when locked */}
        {!cleanScreenshotMode && !isUnlocked && (
          <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/25 p-3">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-amber-200">{t.burger100ProgressLabel}</span>
              <span className="font-mono-tabular text-white">
                {Math.min(BURGER_100_TARGET, bestSolo)} / {BURGER_100_TARGET} ({progressPct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Interactive Folding Burger Coupon — Click Picture 2 to Open Picture 1 */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border-2 border-rose-400/45 bg-gradient-to-br from-[#450A14] via-[#21070C] to-[#110C0B] p-4 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-white/10" />

          <div className="relative flex flex-col items-center gap-4">
            <div className="flex w-full items-center justify-between gap-2 text-[11px]">
              <span className="font-bold uppercase tracking-[0.15em] text-amber-300">
                Arbish Bites · 100 Solo Burgers · 15% OFF
              </span>
              <span className="font-mono-tabular font-bold text-rose-200">
                {isCardOpen ? t.kidsCardOpenedState : t.kidsCardClosedState}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleCard}
              aria-pressed={isCardOpen}
              className="group relative flex w-full flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/95 p-3 sm:p-5 shadow-xl transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
            >
              {!isCardOpen ? (
                <div className="relative flex flex-col items-center">
                  <img
                    src={BURGER_100_CARD_CLOSED_SRC}
                    alt="Closed Arbish Bites Foldable Burger Card"
                    referrerPolicy="no-referrer"
                    className={`max-h-[280px] sm:max-h-[320px] w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] ${
                      !isUnlocked ? 'grayscale opacity-80' : ''
                    }`}
                  />
                  {!isUnlocked && (
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 px-3 py-1 text-xs font-bold text-amber-300">
                      <Lock className="h-3.5 w-3.5" />
                      <span>
                        {t.burger100CardLockedBadge} ({Math.min(BURGER_100_TARGET, bestSolo)}/100)
                      </span>
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative flex flex-col items-center w-full animate-in fade-in zoom-in-95 duration-200">
                  <img
                    src={BURGER_100_CARD_OPEN_SRC}
                    alt="Opened Arbish Bites 15% Off Coupon Card"
                    referrerPolicy="no-referrer"
                    className={`max-h-[300px] sm:max-h-[350px] w-full object-contain ${
                      !isUnlocked ? 'grayscale opacity-80' : ''
                    }`}
                  />
                </div>
              )}

              {!cleanScreenshotMode && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-sm">
                  {isCardOpen ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.kidsCardTapToClose}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.kidsCardTapToOpen}</span>
                    </>
                  )}
                </div>
              )}
            </button>

            {/* Reward Details Strip */}
            <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-rose-400/35 bg-black/45 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  {isUnlocked ? t.burger100CardUnlockedBadge : t.burger100CardLockedBadge}
                </div>
                <div className="mt-0.5 font-mono-tabular text-base font-black tracking-widest text-white">
                  {displayCode}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-300">
                  {isUnlocked
                    ? `${playerName || 'Guest'} · ${new Date(displayDate).toLocaleDateString('en-US', { dateStyle: 'medium' })} · 15% OFF · +${activeCard?.creditsAwarded ?? 250} Cr`
                    : t.burger100CardLockedHint}
                </div>
              </div>

              <div
                dir="ltr"
                className="rounded-xl border border-amber-300/30 bg-black/45 p-3 text-left"
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span>{t.couponAddressLabel}</span>
                  </span>
                  {!cleanScreenshotMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyAddress();
                      }}
                      className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-zinc-200 hover:bg-zinc-800"
                    >
                      {copiedAddr ? (
                        <>
                          <Check className="h-2.5 w-2.5 text-emerald-400" />
                          <span>{t.couponCopiedAddress}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-2.5 w-2.5" />
                          <span>{t.couponCopyAddress}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <div className="mt-1 font-mono-tabular text-[11px] font-bold text-white leading-snug">
                  {OFFICIAL_RESTAURANT_ADDRESS_LINES.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {cleanScreenshotMode ? (
          <div className="mt-3 text-center text-xs font-semibold text-zinc-400 flex items-center justify-center gap-1.5">
            <Minimize2 className="h-3.5 w-3.5" />
            <span>{t.couponCleanShotExit}</span>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleCard}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_18px_rgba(225,29,72,0.35)] hover:bg-rose-500 transition-colors"
                >
                  {isCardOpen ? (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      <span>{t.kidsCardCloseBtn}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>{t.kidsCardOpenBtn}</span>
                    </>
                  )}
                </button>

                {isUnlocked && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30 transition-colors"
                    >
                      {savedNotice ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400" />
                          <span>{t.couponScreenshotSaved}</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          <span>{t.couponScreenshotBtn}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsCardOpen(true);
                        setCleanScreenshotMode(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
                    >
                      <Camera className="h-4 w-4 text-sky-300" />
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>{t.couponCleanShotMode}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{t.couponCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.couponCopyCode}</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
              >
                {t.close}
              </button>
            </div>

            {cardList.length > 1 && (
              <div className="rounded-xl border border-white/10 bg-zinc-900/75 p-3">
                <div className="text-[11px] font-bold text-zinc-400 mb-2">
                  {t.burger100CardEarnedHistory} ({cardList.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...cardList].reverse().map((c) => {
                    const selected = activeCard?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveCard(c)}
                        className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition-colors ${
                          selected
                            ? 'border-rose-400 bg-rose-600/30 text-white'
                            : 'border-white/10 bg-zinc-950 text-zinc-300 hover:border-amber-400/40'
                        }`}
                      >
                        {c.code} · Shift {c.shiftNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

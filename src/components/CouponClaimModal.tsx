import React, { useEffect, useState } from 'react';
import { Camera, Check, Copy, Download, MapPin, Maximize2, Minimize2, Sparkles, X } from 'lucide-react';
import { COUPON_CREDIT_MILESTONE, getCouponMilestoneProgress } from '../game/badges';
import { Language, UI_TEXT } from '../game/i18n';
import {
  CareerStats,
  ClaimedCouponVoucher,
  OFFICIAL_RESTAURANT_ADDRESS_LINES,
} from '../game/types';
import { ArbishCouponBadge } from './ArbishCouponBadge';

interface CouponClaimModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  careerStats: CareerStats;
  onClaimCoupon: () => ClaimedCouponVoucher | null;
  onClose: () => void;
}

const ENGLISH_CASHIER_INSTRUCTION =
  'Take a screenshot or a photo go to the official restaurant and show him the photo you will get 15% discount.';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawScallopedSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number
): void {
  const innerR = outerR * 0.95;
  const lobes = 26;
  const step = (Math.PI * 2) / lobes;

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < lobes; i++) {
    const a0 = i * step;
    const aMid = a0 + step * 0.5;
    const a1 = (i + 1) * step;
    const x0 = cx + Math.cos(a0) * innerR;
    const y0 = cy + Math.sin(a0) * innerR;
    const xCtrl = cx + Math.cos(aMid) * outerR;
    const yCtrl = cy + Math.sin(aMid) * outerR;
    const x1 = cx + Math.cos(a1) * innerR;
    const y1 = cy + Math.sin(a1) * innerR;
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(xCtrl, yCtrl, x1, y1);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(
    cx - outerR * 0.16,
    cy - outerR * 0.22,
    outerR * 0.1,
    cx,
    cy,
    outerR
  );
  grad.addColorStop(0, '#D63232');
  grad.addColorStop(0.65, '#B92020');
  grad.addColorStop(1, '#8B1414');
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(250, 245, 240, 0.7)';
  ctx.stroke();

  // Inner subtle ring & bridging side arcs
  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.78, Math.PI * 0.95, Math.PI * 1.28);
  ctx.strokeStyle = 'rgba(250, 245, 240, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.78, Math.PI * -0.28, Math.PI * 0.05);
  ctx.stroke();

  // Top text "ARBISH BITES"
  ctx.fillStyle = '#FAF5F0';
  ctx.font = `800 ${Math.round(outerR * 0.125)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ARBISH BITES', cx, cy - outerR * 0.67);

  // Stacked slanted center lines
  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, 0, -0.17, 1, 0, 0);
  ctx.fillStyle = '#FAF5F0';
  ctx.font = `900 ${Math.round(outerR * 0.29)}px Impact, Arial Narrow, system-ui, sans-serif`;
  ctx.fillText('DISCOUNT', 0, -outerR * 0.2);
  ctx.fillText('COUPON', outerR * 0.03, outerR * 0.09);
  ctx.font = `900 ${Math.round(outerR * 0.275)}px Impact, Arial Narrow, system-ui, sans-serif`;
  ctx.fillText('15% OFF', -outerR * 0.02, outerR * 0.39);
  ctx.restore();

  // Bottom text "SMASH TO PERFECTION"
  ctx.fillStyle = '#FAF5F0';
  ctx.font = `800 ${Math.round(outerR * 0.11)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText('SMASH TO PERFECTION', cx, cy + outerR * 0.74);

  ctx.restore();
}

function downloadCouponVoucherPng(opts: {
  code: string;
  playerName: string;
  claimedAtIso: string;
  isClaimed: boolean;
}): void {
  const width = 1120;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep burgundy Arbish menu card background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#4A0814');
  bg.addColorStop(0.5, '#2E050D');
  bg.addColorStop(1, '#120307');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Gold/cream outer double border frame
  ctx.strokeStyle = 'rgba(250, 224, 178, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.strokeStyle = 'rgba(250, 245, 240, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Scalloped crimson seal on left
  drawScallopedSealOnCanvas(ctx, 215, 285, 138);

  // Official code pill under seal
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(75, 458, 280, 74, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FCD34D';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFICIAL COUPON CODE', 215, 480);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 30px monospace';
  ctx.fillText(opts.code, 215, 512);

  // Status badge & date under code
  ctx.fillStyle = opts.isClaimed ? '#6EE7B7' : '#FDE68A';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText(opts.isClaimed ? 'CLAIMED OFFICIAL VOUCHER' : '15% DISCOUNT VOUCHER', 215, 566);

  const dateText = new Date(opts.claimedAtIso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  ctx.fillStyle = 'rgba(250, 245, 240, 0.72)';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`Player: ${opts.playerName || 'Guest'} · ${dateText}`, 215, 598);

  // Right column details
  const rx = 410;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('ARBISH BITES — OFFICIAL RESTAURANT VOUCHER', rx, 98);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('15% OFF DISCOUNT', rx, 162);

  // Divider
  ctx.strokeStyle = 'rgba(250, 245, 240, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx, 195);
  ctx.lineTo(width - 70, 195);
  ctx.stroke();

  // Instruction box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.strokeStyle = 'rgba(250, 245, 240, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rx, 218, 630, 152, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FAF5F0';
  ctx.font = '700 26px system-ui, sans-serif';
  wrapCanvasText(ctx, ENGLISH_CASHIER_INSTRUCTION, rx + 26, 266, 578, 38);

  // Address section
  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('OFFICIAL RESTAURANT ADDRESS', rx, 422);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.beginPath();
  ctx.roundRect(rx, 442, 630, 196, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px system-ui, sans-serif';
  OFFICIAL_RESTAURANT_ADDRESS_LINES.forEach((line, idx) => {
    ctx.fillText(line, rx + 28, 488 + idx * 40);
  });

  const link = document.createElement('a');
  link.download = `arbish-bites-15-coupon-${opts.code}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const CouponClaimModal: React.FC<CouponClaimModalProps> = ({
  open,
  lang,
  playerName,
  careerStats,
  onClaimCoupon,
  onClose,
}) => {
  const claimedList = Array.isArray(careerStats.claimedCoupons) ? careerStats.claimedCoupons : [];
  const latestClaimed = claimedList.length > 0 ? claimedList[claimedList.length - 1] : null;
  const [activeVoucher, setActiveVoucher] = useState<ClaimedCouponVoucher | null>(latestClaimed);
  const [cleanScreenshotMode, setCleanScreenshotMode] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  useEffect(() => {
    if (!open) {
      setCleanScreenshotMode(false);
      return;
    }
    const updatedClaimed = Array.isArray(careerStats.claimedCoupons)
      ? careerStats.claimedCoupons
      : [];
    if (updatedClaimed.length > 0) {
      setActiveVoucher((prev) => {
        if (prev && updatedClaimed.some((v) => v.id === prev.id)) return prev;
        return updatedClaimed[updatedClaimed.length - 1];
      });
    } else {
      setActiveVoucher(null);
    }
  }, [open, careerStats.claimedCoupons]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const couponProgress = getCouponMilestoneProgress(careerStats);
  const unclaimedCount = couponProgress.couponsAvailable;

  // Determine the voucher card currently being presented:
  // Either a selected claimed voucher OR a preview of the ready-to-claim coupon.
  const displayCode =
    activeVoucher?.code ?? couponProgress.latestCode ?? 'ARB15-LOCKED';
  const isVoucherClaimed = Boolean(activeVoucher);
  const canShowVoucher = isVoucherClaimed || unclaimedCount > 0;
  const displayClaimedAt = activeVoucher?.claimedAt ?? new Date().toISOString();

  const handleClaimNow = () => {
    const voucher = onClaimCoupon();
    if (voucher) {
      setActiveVoucher(voucher);
    }
  };

  const handleDownloadScreenshot = () => {
    if (!canShowVoucher) return;
    downloadCouponVoucherPng({
      code: displayCode,
      playerName,
      claimedAtIso: displayClaimedAt,
      isClaimed: isVoucherClaimed,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleCopyCode = () => {
    if (!canShowVoucher) return;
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-3 sm:p-5 backdrop-blur-sm"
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
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-amber-400/35 bg-zinc-950 p-4 sm:p-6 shadow-2xl"
      >
        {!cleanScreenshotMode && (
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {t.couponVoucherTitle}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {unclaimedCount > 0
                  ? `${unclaimedCount}× ${t.coupon25Label}`
                  : isVoucherClaimed
                    ? t.couponClaimedBadge
                    : t.couponMilestoneHint}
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

        {/* Official Arbish Bites Voucher Card — Designed cleanly for Screenshots & Cashier Photos */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border-2 border-amber-300/45 bg-gradient-to-br from-[#520816] via-[#34050E] to-[#160307] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-white/15" />

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Left: Scalloped Crimson Seal + Code */}
            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <ArbishCouponBadge size={112} locked={!canShowVoucher} />

              {canShowVoucher ? (
                <div className="w-full min-w-[164px] rounded-xl border border-amber-300/45 bg-black/45 px-3 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {isVoucherClaimed ? t.couponClaimedBadge : t.couponReadyBadge}
                  </div>
                  <div className="mt-0.5 font-mono-tabular text-base font-black tracking-widest text-white">
                    {displayCode}
                  </div>
                  <div className="mt-0.5 text-[10px] text-zinc-300">
                    {playerName || 'Guest'} ·{' '}
                    {new Date(displayClaimedAt).toLocaleDateString('en-US', {
                      dateStyle: 'medium',
                    })}
                  </div>
                </div>
              ) : (
                <div className="w-full min-w-[164px] rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-center">
                  <div className="font-mono-tabular text-xs font-bold text-amber-300">
                    {couponProgress.currentIntoTier.toLocaleString()} /{' '}
                    {COUPON_CREDIT_MILESTONE.toLocaleString()} Cr
                  </div>
                </div>
              )}
            </div>

            {/* Right: Instruction Text & Official Restaurant Address */}
            <div className="flex-1 min-w-0 space-y-3.5 text-center sm:text-start">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-300">
                  Arbish Bites
                </div>
                <div className="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
                  15% OFF
                </div>
              </div>

              {/* Exact requested instruction text */}
              <div
                dir="ltr"
                className="rounded-xl border border-white/20 bg-white/10 p-3.5 text-sm font-semibold leading-relaxed text-amber-50 text-left"
              >
                {ENGLISH_CASHIER_INSTRUCTION}
              </div>

              {lang === 'ar' && (
                <div className="rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-100">
                  {t.couponShowCashierText}
                </div>
              )}

              {/* Official Makkah Restaurant Address */}
              <div
                dir="ltr"
                className="rounded-xl border border-amber-300/35 bg-black/45 p-3.5 text-left"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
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
                <div className="mt-1.5 space-y-0.5 font-mono-tabular text-sm font-bold text-white leading-snug">
                  {OFFICIAL_RESTAURANT_ADDRESS_LINES.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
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
            {/* Primary Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {unclaimedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClaimNow}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_18px_rgba(220,38,38,0.4)] hover:bg-red-500 transition-colors"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {t.couponClaimAction} ({unclaimedCount})
                    </span>
                  </button>
                )}

                {canShowVoucher && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownloadScreenshot}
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
                      onClick={() => setCleanScreenshotMode(true)}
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

            {/* Claimed Voucher History Switcher */}
            {claimedList.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-zinc-900/75 p-3">
                <div className="text-[11px] font-bold text-zinc-400 mb-2">
                  {t.couponPreviousClaimed} ({claimedList.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...claimedList].reverse().map((v) => {
                    const selected = activeVoucher?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveVoucher(v)}
                        className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition-colors ${
                          selected
                            ? 'border-red-400 bg-red-600/30 text-white'
                            : 'border-white/10 bg-zinc-950 text-zinc-300 hover:border-amber-400/40'
                        }`}
                      >
                        {v.code} · 15%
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

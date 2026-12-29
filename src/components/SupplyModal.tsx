import React, { useEffect, useState } from 'react';
import { AlertTriangle, Camera, Check, Coins, Copy, Package, ShoppingCart, Sparkles, Ticket, X } from 'lucide-react';
import { COUPON_DISCOUNT_RATE, CREDIT_PACK_SAR_COST, getCouponMilestoneProgress } from '../game/badges';
import { formatRiyal, Language, SUPPLY_LABELS, UI_TEXT } from '../game/i18n';
import { CareerStats, SUPPLY_CATALOG, SupplyItemId, SupplyStock } from '../game/types';
import { ArbishCouponBadge } from './ArbishCouponBadge';

interface SupplyModalProps {
  open: boolean;
  lang: Language;
  money: number;
  stock: SupplyStock;
  credits?: number;
  coupons25?: number;
  couponCodes?: string[];
  claimedCount?: number;
  onOrderPack: (id: SupplyItemId, emergency?: boolean, useCoupon?: boolean) => void;
  onBuyCreditsWithMoney?: (packs?: number) => boolean;
  onOpenClaimModal?: () => void;
  onClose: () => void;
}

export const SupplyModal: React.FC<SupplyModalProps> = ({
  open,
  lang,
  money,
  stock,
  credits = 0,
  coupons25 = 0,
  couponCodes = [],
  claimedCount = 0,
  onOrderPack,
  onBuyCreditsWithMoney,
  onOpenClaimModal,
  onClose,
}) => {
  const [applyCoupon, setApplyCoupon] = useState(coupons25 > 0);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (coupons25 <= 0) {
      setApplyCoupon(false);
    } else if (open) {
      setApplyCoupon(true);
    }
  }, [coupons25, open]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const labels = SUPPLY_LABELS[lang];
  const isRtl = lang === 'ar';
  const couponProgress = getCouponMilestoneProgress({
    credits,
    coupons25,
    coupon25Codes: couponCodes,
  } as CareerStats);
  const useDiscount = coupons25 > 0 && applyCoupon;
  const latestCode = couponProgress.latestCode;

  const handleCopyCode = () => {
    if (!latestCode) return;
    navigator.clipboard?.writeText(latestCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-zinc-950/75 p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg border border-amber-400/35 bg-amber-500/15 p-2">
              <Package className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {t.supplyMarketTitle}
              </h2>
              <p className="text-xs text-zinc-400">{t.supplyMarketSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 font-mono-tabular text-xs font-bold text-amber-300">
              <Coins className="h-3.5 w-3.5 shrink-0" />
              <span>{credits.toLocaleString()}</span>
            </span>
            <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono-tabular text-xs font-bold text-emerald-300">
              {formatRiyal(money, lang)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="rounded-lg bg-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 10,000 Credits -> 15% Off Coupon Banner */}
        <div
          className={`mt-3.5 rounded-xl border p-3 ${
            coupons25 > 0
              ? 'border-red-500/45 bg-gradient-to-r from-red-950/55 via-red-900/20 to-zinc-900'
              : 'border-white/10 bg-zinc-900/80'
          }`}
        >
          {coupons25 > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ArbishCouponBadge size={68} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-red-100">
                    <span>{t.coupon25UnlockedTitle}</span>
                    <span className="rounded bg-red-600/35 border border-red-400/40 px-1.5 py-0.5 font-mono-tabular text-[10px] text-red-100">
                      {coupons25}× 15% OFF
                    </span>
                  </div>
                  {latestCode && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-300">
                      <span className="font-mono-tabular font-bold tracking-wider text-amber-300">
                        {latestCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-2.5 w-2.5 text-emerald-400" />
                            <span>{t.couponCopied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-2.5 w-2.5" />
                            <span>{t.couponCopyCode}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenClaimModal && (
                  <button
                    type="button"
                    onClick={onOpenClaimModal}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/55 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30 transition-colors shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.couponClaimBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setApplyCoupon((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
                    useDiscount
                      ? 'border-red-400 bg-red-600 text-white shadow-[0_4px_14px_rgba(220,38,38,0.35)]'
                      : 'border-red-400/45 bg-zinc-900 text-red-200 hover:bg-red-500/15'
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5" />
                  <span>{t.couponUseInSupply}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <ArbishCouponBadge size={54} locked={claimedCount === 0} />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-300">
                    {t.couponMilestoneHint}
                  </span>
                  <div className="flex items-center gap-2">
                    {claimedCount > 0 && onOpenClaimModal && (
                      <button
                        type="button"
                        onClick={onOpenClaimModal}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                      >
                        <Camera className="h-3 w-3" />
                        <span>{t.couponViewClaimedBtn} ({claimedCount})</span>
                      </button>
                    )}
                    <span className="font-mono-tabular text-[11px] font-bold text-amber-300">
                      {couponProgress.currentIntoTier.toLocaleString()} / 10,000 Cr
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400 transition-all"
                    style={{ width: `${couponProgress.pct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Buy Credits with In-Game Money (100 Credits for 10,000 SAR) */}
        {onBuyCreditsWithMoney && (
          <div className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="rounded-lg border border-amber-400/35 bg-amber-500/20 p-2 shrink-0">
                  <Coins className="h-4 w-4 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-white">
                      {t.buyCreditsTitle}
                    </span>
                    <span className="rounded border border-amber-400/35 bg-zinc-900/90 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-300">
                      {t.buyCreditsRateTag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-300">{t.buyCreditsDesc}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={money < CREDIT_PACK_SAR_COST}
                  onClick={() => onBuyCreditsWithMoney(1)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    money >= CREDIT_PACK_SAR_COST
                      ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400 shadow-[0_4px_14px_rgba(245,158,11,0.3)]'
                      : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                  }`}
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span>
                    {t.buyCreditsBtn} ({formatRiyal(CREDIT_PACK_SAR_COST, lang, 0)})
                  </span>
                </button>
                {money >= CREDIT_PACK_SAR_COST * 5 && (
                  <button
                    type="button"
                    onClick={() => onBuyCreditsWithMoney(5)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30 transition-colors"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    <span>
                      {t.buyCreditsBulkBtn} ({formatRiyal(CREDIT_PACK_SAR_COST * 5, lang, 0)})
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SUPPLY_CATALOG.map((item) => {
            const count = stock[item.id] ?? 0;
            const isOut = count === 0;
            const isLow = count <= 3;
            const finalCost = useDiscount
              ? Math.max(1, Math.round(item.cost * (1 - COUPON_DISCOUNT_RATE)))
              : item.cost;
            const canAfford = money >= finalCost;
            const copy = labels[item.id];

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3 transition-colors ${
                  isOut
                    ? 'border-red-500/55 bg-red-950/25'
                    : isLow
                      ? 'border-amber-400/45 bg-amber-950/20'
                      : 'border-white/10 bg-zinc-900/85'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white truncate">
                      {copy.name}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {copy.desc}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-tabular text-xs font-bold shrink-0 ${
                      isOut
                        ? 'bg-red-500/25 text-red-300'
                        : isLow
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-zinc-800 text-emerald-300'
                    }`}
                  >
                    {isLow && <AlertTriangle className="h-3 w-3" />}
                    <span>
                      {count} {t.inStock}
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {isLow && (
                    <button
                      type="button"
                      onClick={() => onOrderPack(item.id, true)}
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
                    >
                      {t.emergencyCrate}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onOrderPack(item.id, false, useDiscount)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      canAfford
                        ? useDiscount
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'bg-red-600 text-white hover:bg-red-500'
                        : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>
                      {t.orderPack} +{item.packSize} (
                      {useDiscount && (
                        <span className="line-through opacity-70 mr-1">
                          {formatRiyal(item.cost, lang, 0)}
                        </span>
                      )}
                      {formatRiyal(finalCost, lang, 0)})
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

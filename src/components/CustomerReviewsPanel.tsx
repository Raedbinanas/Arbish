import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Crown,
  Smartphone,
  Star,
  User,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { Language, MENU_LOCALIZED, UI_TEXT } from '../game/i18n';
import { ARBISH_MENU, CustomerReview } from '../game/types';

type ReviewFilter = 'all' | 'walk-in' | 'family' | 'online' | 'low';

interface CustomerReviewsPanelProps {
  reviews: CustomerReview[];
  rating: number;
  totalReviewsCount: number;
  lang: Language;
  onClose?: () => void;
  embedded?: boolean;
}

export const CustomerReviewsPanel: React.FC<CustomerReviewsPanelProps> = ({
  reviews,
  rating,
  totalReviewsCount,
  lang,
  onClose,
  embedded = false,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const menuCopy = MENU_LOCALIZED[lang];
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const stats = useMemo(() => {
    if (reviews.length === 0) {
      return { avgTime: 5.0, avgOrder: 5.0 };
    }
    const timeSum = reviews.reduce((acc, r) => acc + r.timeRating, 0);
    const orderSum = reviews.reduce((acc, r) => acc + r.orderRating, 0);
    return {
      avgTime: Number((timeSum / reviews.length).toFixed(1)),
      avgOrder: Number((orderSum / reviews.length).toFixed(1)),
    };
  }, [reviews]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (filter === 'walk-in') return r.channel === 'walk-in';
      if (filter === 'family') return Boolean(r.isFamily);
      if (filter === 'online') return r.channel === 'online';
      if (filter === 'low') return r.stars <= 3.0;
      return true;
    });
  }, [reviews, filter]);

  const filterTabs: Array<{ id: ReviewFilter; label: string }> = [
    { id: 'all', label: t.reviewsFilterAll },
    { id: 'walk-in', label: t.reviewsFilterWalkIn },
    { id: 'family', label: t.reviewsFilterFamily },
    { id: 'online', label: t.reviewsFilterOnline },
    { id: 'low', label: t.reviewsFilterLow },
  ];

  const getStarTone = (stars: number) => {
    if (stars >= 4.4) return 'text-emerald-300 border-emerald-500/35 bg-emerald-500/15';
    if (stars >= 3.2) return 'text-amber-300 border-amber-400/35 bg-amber-500/15';
    return 'text-rose-300 border-rose-500/40 bg-rose-500/15';
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={
        embedded
          ? 'rounded-xl border border-amber-400/30 bg-zinc-950/90 p-3'
          : 'pointer-events-auto w-[min(94vw,26rem)] rounded-xl border border-amber-400/45 bg-zinc-950/96 p-3 shadow-[0_18px_46px_rgba(0,0,0,0.78)]'
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/45 bg-amber-500/15 text-amber-300 shrink-0">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs font-bold text-white truncate">
              {t.reviewsTitle}
            </div>
            <div className="text-[10px] text-zinc-400 truncate">{t.reviewsSubtitle}</div>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Summary Tiles */}
      <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
        <div className="rounded-lg border border-amber-400/30 bg-zinc-900/90 px-1.5 py-1.5">
          <div className="text-[9px] text-zinc-400">{t.reviewsOverall}</div>
          <div className="mt-0.5 font-mono-tabular text-xs font-extrabold text-amber-300">
            {rating.toFixed(1)}★
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-900/90 px-1.5 py-1.5">
          <div className="text-[9px] text-zinc-400">{t.reviewsCountLabel}</div>
          <div className="mt-0.5 font-mono-tabular text-xs font-bold text-white">
            {totalReviewsCount}
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-900/90 px-1.5 py-1.5">
          <div className="text-[9px] text-zinc-400">{t.reviewsTimeAvg}</div>
          <div className="mt-0.5 font-mono-tabular text-xs font-bold text-sky-300">
            {stats.avgTime.toFixed(1)}★
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-zinc-900/90 px-1.5 py-1.5">
          <div className="text-[9px] text-zinc-400">{t.reviewsOrderAvg}</div>
          <div className="mt-0.5 font-mono-tabular text-xs font-bold text-emerald-300">
            {stats.avgOrder.toFixed(1)}★
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-2 flex flex-wrap gap-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-amber-400 text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Review List */}
      <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto pr-0.5">
        {reviews.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-zinc-900/70 px-3 py-4 text-center text-[11px] text-zinc-400">
            {t.reviewsEmpty}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-zinc-900/70 px-3 py-4 text-center text-[11px] text-zinc-400">
            {t.reviewsEmptyFiltered}
          </div>
        ) : (
          filtered.map((rev) => {
            const localizedItems = rev.itemIds
              .map((id) => menuCopy[id]?.shortName ?? ARBISH_MENU[id]?.shortName ?? id)
              .join(' + ');
            return (
              <div
                key={rev.id}
                className={`rounded-lg border px-2.5 py-2 ${
                  rev.outcome === 'timeout'
                    ? 'border-rose-500/40 bg-rose-950/25'
                    : 'border-white/10 bg-zinc-900/90'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-white">
                      {rev.channel === 'online' ? (
                        <Smartphone className="h-3 w-3 text-emerald-400 shrink-0" />
                      ) : rev.isFamily ? (
                        <Users className="h-3 w-3 text-sky-400 shrink-0" />
                      ) : (
                        <User className="h-3 w-3 text-amber-300 shrink-0" />
                      )}
                      <span className="truncate">{rev.customerName}</span>
                      {rev.isVip && (
                        <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/50 bg-amber-500/15 px-1 py-0 text-[9px] font-extrabold text-amber-300">
                          <Crown className="h-2.5 w-2.5" />
                          <span>VIP</span>
                        </span>
                      )}
                      {rev.isFamily && (
                        <span className="rounded border border-sky-400/45 bg-sky-500/15 px-1 py-0 text-[9px] font-bold text-sky-300">
                          {rev.familyLabel ?? t.familyTag}
                        </span>
                      )}
                      {rev.isKid && (
                        <span className="rounded border border-pink-400/45 bg-pink-500/15 px-1 py-0 text-[9px] font-bold text-pink-300">
                          {t.kidTag}
                        </span>
                      )}
                      {rev.platform && (
                        <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-1 py-0 text-[9px] font-bold text-emerald-300">
                          {rev.platform}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[10px] font-medium text-zinc-300">
                      {localizedItems}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono-tabular text-[11px] font-extrabold shrink-0 ${getStarTone(
                      rev.stars
                    )}`}
                  >
                    <span>{rev.stars.toFixed(1)}</span>
                    <Star className="h-2.5 w-2.5 fill-current" />
                  </span>
                </div>

                {/* Sub-metrics: Wait Time + Order Accuracy + Shift/Clock */}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular">
                  <span className="inline-flex items-center gap-1 rounded bg-zinc-950/90 px-1.5 py-0.5 text-sky-300">
                    <Clock className="h-2.5 w-2.5" />
                    <span>
                      {t.reviewsTimeTag}: {rev.timeRating.toFixed(1)}★ ({rev.waitSeconds}s ·{' '}
                      {rev.outcome === 'timeout' ? t.reviewsTimedOut : rev.speedTier})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-zinc-950/90 px-1.5 py-0.5 text-emerald-300">
                    <Utensils className="h-2.5 w-2.5" />
                    <span>
                      {t.reviewsOrderTag}: {rev.orderRating.toFixed(1)}★ ({rev.accuracyPct}%)
                    </span>
                  </span>
                  {rev.wrongDishAttempted && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-300">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      <span>{t.reviewsWrongDish}</span>
                    </span>
                  )}
                  <span className="ms-auto text-[9px] text-zinc-500">
                    S{rev.shiftNumber} · {rev.clockLabel}
                  </span>
                </div>

                <p className="mt-1 text-[10px] leading-snug text-zinc-400">
                  {isRtl ? rev.commentAr : rev.commentEn}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

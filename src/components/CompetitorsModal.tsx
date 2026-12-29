import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  MapPin,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Timer,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { formatRiyal, Language, UI_TEXT } from '../game/i18n';
import {
  GameHudSnapshot,
  NEIGHBOR_RESTAURANTS,
  NeighborRestaurantDef,
  NeighborRestaurantId,
} from '../game/types';

interface CompetitorsModalProps {
  open: boolean;
  lang: Language;
  hud: GameHudSnapshot;
  focusedId?: NeighborRestaurantId;
  onSelectFocus?: (id: NeighborRestaurantId | undefined) => void;
  onVisitRestaurant: (restaurantId: NeighborRestaurantId) => void;
  onOrderItem: (
    restaurantId: NeighborRestaurantId,
    itemId: string
  ) => { ok: boolean; reason?: string };
  onClose: () => void;
}

type CategoryFilter = 'all' | 'competitor' | 'plaza';

function buffBadgeCopy(
  kind: NeighborRestaurantDef['items'][number]['buffKind'],
  t: (typeof UI_TEXT)[Language]
): { label: string; badgeClass: string; Icon: typeof Zap } {
  switch (kind) {
    case 'speed':
      return {
        label: t.buffSpeedShort,
        badgeClass: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
        Icon: Zap,
      };
    case 'patience':
      return {
        label: t.buffPatienceShort,
        badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
        Icon: Timer,
      };
    case 'payout':
      return {
        label: t.buffPayoutShort,
        badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
        Icon: Coins,
      };
  }
}

export const CompetitorsModal: React.FC<CompetitorsModalProps> = ({
  open,
  lang,
  hud,
  focusedId,
  onSelectFocus,
  onVisitRestaurant,
  onOrderItem,
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [feedback, setFeedback] = useState<{
    id: string;
    ok: boolean;
    text: string;
  } | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!open) {
      setFeedback(null);
      return;
    }
    if (focusedId) {
      const targetDef = NEIGHBOR_RESTAURANTS.find((r) => r.id === focusedId);
      if (targetDef) {
        setFilter('all');
        const timer = window.setTimeout(() => {
          cardRefs.current[focusedId]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 60);
        return () => window.clearTimeout(timer);
      }
    }
  }, [open, focusedId]);

  const visitedSet = useMemo(
    () => new Set<NeighborRestaurantId>(hud.careerStats.visitedRestaurants ?? []),
    [hud.careerStats.visitedRestaurants]
  );
  const visitedCount = visitedSet.size;
  const totalCount = NEIGHBOR_RESTAURANTS.length;

  const sortedRestaurants = useMemo(() => {
    const filtered = NEIGHBOR_RESTAURANTS.filter((r) =>
      filter === 'all' ? true : r.category === filter
    );
    return [...filtered].sort((a, b) => {
      if (a.id === focusedId) return -1;
      if (b.id === focusedId) return 1;
      if (a.category !== b.category) return a.category === 'competitor' ? -1 : 1;
      return b.marketSharePct - a.marketSharePct;
    });
  }, [filter, focusedId]);

  if (!open) return null;

  const chainCount = NEIGHBOR_RESTAURANTS.filter((r) => r.category === 'competitor').length;
  const plazaCount = NEIGHBOR_RESTAURANTS.filter((r) => r.category === 'plaza').length;

  const arbishShare = Math.max(
    6,
    Math.min(28, Math.round(8 + (hud.rating - 3) * 6 + Math.min(8, hud.ordersServed * 0.4)))
  );

  const handleOrderClick = (rest: NeighborRestaurantDef, itemId: string) => {
    const res = onOrderItem(rest.id, itemId);
    const item = rest.items.find((it) => it.id === itemId);
    if (res.ok && item) {
      setFeedback({
        id: `${rest.id}:${itemId}`,
        ok: true,
        text: isRtl
          ? `تم شراء ${item.nameAr} (+${item.creditsReward} رصيد)`
          : `Ordered ${item.nameEn} (+${item.creditsReward} Cr)`,
      });
    } else {
      setFeedback({
        id: `${rest.id}:${itemId}`,
        ok: false,
        text:
          res.reason ||
          (isRtl ? 'رصيد الريال غير كافٍ لهذا الطلب' : 'Not enough SAR to order this item'),
      });
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/30 bg-zinc-950/95 text-zinc-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 bg-zinc-900/90 px-4 py-3.5 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  {t.competitorsTitle}
                </h2>
                <p className="text-xs text-zinc-400">{t.competitorsSubtitle}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.competitorsCloseBtn}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">{t.competitorsCloseBtn}</span>
          </button>
        </div>

        {/* Arbish Standing + Progress Summary Strip */}
        <div className="grid grid-cols-1 gap-2.5 border-b border-zinc-800/80 bg-zinc-900/60 px-4 py-3 sm:grid-cols-3 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-950/35 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-300">
                <Crown className="h-3.5 w-3.5 text-amber-300" />
                <span>{t.competitorsArbishBadge}</span>
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-zinc-200 font-mono-tabular">
                <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {hud.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {arbishShare}%
                </span>
                <span className="text-zinc-300 font-semibold">{formatRiyal(hud.money, lang)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-3.5 py-2.5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                {t.competitorsVisitedProgress}
              </div>
              <div className="mt-0.5 font-mono-tabular text-base font-extrabold text-white">
                {visitedCount} / {totalCount}
              </div>
              <div className="text-[10px] text-emerald-200/80">{t.competitorsAllVisitedBonus}</div>
            </div>
            <Compass className="h-6 w-6 shrink-0 text-emerald-400" />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-zinc-900 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                {t.competitorsOrdersPlaced}
              </div>
              <div className="mt-0.5 flex items-center gap-3 font-mono-tabular">
                <span className="text-base font-extrabold text-white">
                  {hud.careerStats.neighborOrdersCount ?? 0}
                </span>
                <span className="text-xs font-bold text-amber-300">
                  {hud.careerStats.credits ?? 0} Cr
                </span>
              </div>
              {hud.activeNeighborBuff && (
                <div className="mt-0.5 text-[10px] font-semibold text-sky-300 font-mono-tabular">
                  {buffBadgeCopy(hud.activeNeighborBuff.buffKind, t).label} ·{' '}
                  {Math.ceil(hud.activeNeighborBuff.timeLeft)}s
                </div>
              )}
            </div>
            <Flame className="h-6 w-6 shrink-0 text-amber-400" />
          </div>
        </div>

        {/* Filter Tabs + Inline Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                onSelectFocus?.(undefined);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                filter === 'all'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {t.competitorsFilterAll} ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter('competitor');
                onSelectFocus?.(undefined);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                filter === 'competitor'
                  ? 'bg-red-500 text-white'
                  : 'border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {t.competitorsFilterChains} ({chainCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter('plaza');
                onSelectFocus?.(undefined);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                filter === 'plaza'
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {t.competitorsFilterPlaza} ({plazaCount})
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                feedback.ok
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* Scrollable Restaurant Cards */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {sortedRestaurants.map((rest) => {
              const isVisited = visitedSet.has(rest.id);
              const isInside = hud.activeNeighborRestaurantId === rest.id;
              const isFocused = focusedId === rest.id;
              const displayName = isRtl ? rest.nameAr : rest.nameEn;
              const altName = isRtl ? rest.nameEn : rest.nameAr;

              return (
                <div
                  key={rest.id}
                  ref={(el) => {
                    cardRefs.current[rest.id] = el;
                  }}
                  className={`flex flex-col justify-between rounded-xl border bg-zinc-900/95 p-4 transition-colors ${
                    isFocused || isInside
                      ? 'border-amber-400 ring-1 ring-amber-400/40'
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    {/* Brand Accent Top Bar */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className="mt-0.5 h-10 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: rest.accentHex }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-extrabold text-white truncate">
                              {displayName}
                            </h3>
                            <span className="text-[11px] text-zinc-400 truncate">{altName}</span>
                          </div>
                          <p className="text-xs text-zinc-400">
                            {isRtl ? rest.subtitleAr : rest.subtitleEn}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {isInside ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                            <MapPin className="h-3 w-3" />
                            {t.competitorsInsideBadge}
                          </span>
                        ) : isVisited ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            {t.competitorsVisitedBadge}
                          </span>
                        ) : null}
                        <span className="rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300">
                          {rest.category === 'competitor'
                            ? t.competitorsFilterChains
                            : t.competitorsFilterPlaza}
                        </span>
                      </div>
                    </div>

                    {/* Metrics + Visit Action */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2">
                      <div className="flex items-center gap-4 text-xs font-mono-tabular">
                        <span className="inline-flex items-center gap-1 text-zinc-200">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold">{rest.rivalRating.toFixed(1)}</span>
                          <span className="text-[10px] text-zinc-500">{t.competitorsRating}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-200">
                          <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                          <span className="font-bold">{rest.marketSharePct}%</span>
                          <span className="text-[10px] text-zinc-500">
                            {t.competitorsMarketShare}
                          </span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onVisitRestaurant(rest.id);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{t.competitorsVisitBtn}</span>
                      </button>
                    </div>

                    {/* Menu Items */}
                    <div className="mt-3 space-y-2">
                      {rest.items.map((item) => {
                        const badge = buffBadgeCopy(item.buffKind, t);
                        const BuffIcon = badge.Icon;
                        const canAfford = hud.money >= item.price;

                        return (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800/90 bg-zinc-950/60 px-3 py-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-zinc-100">
                                  {isRtl ? item.nameAr : item.nameEn}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold font-mono-tabular ${badge.badgeClass}`}
                                >
                                  <BuffIcon className="h-2.5 w-2.5" />
                                  {badge.label} · {item.durationSec}s
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-2.5 text-[11px] text-zinc-400 font-mono-tabular">
                                <span className="font-semibold text-zinc-200">
                                  {formatRiyal(item.price, lang)}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
                                  <Sparkles className="h-3 w-3" />+{item.creditsReward} Cr
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => handleOrderClick(rest, item.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                canAfford
                                  ? 'border border-emerald-400/45 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/35'
                                  : 'cursor-not-allowed border border-zinc-800 bg-zinc-900 text-zinc-500'
                              }`}
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>{t.competitorsOrderBtn}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

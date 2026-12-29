import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coffee,
  Coins,
  Crown,
  DollarSign,
  Flame,
  Flag,
  Footprints,
  Gem,
  Lock,
  Medal,
  Moon,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { ArbishCouponBadge } from './ArbishCouponBadge';
import { Burger100CouponBadge } from './Burger100CouponBadge';
import { formatRiyal, Language, UI_TEXT } from '../game/i18n';
import {
  CAREER_BADGES,
  CareerBadgeIconKey,
  getBadgeProgress,
  getCouponMilestoneProgress,
  getNextMilestoneBadge,
  isBadgeUnlocked,
} from '../game/badges';
import { CareerBadgeId, CareerStats, StationId, detectMobileOrTablet } from '../game/types';

type ReportCategory = 'bug' | 'lag' | 'map' | 'orders' | 'other';
type BadgeFilter = 'all' | 'earned' | 'locked';

const BADGE_ICONS: Record<CareerBadgeIconKey, React.ComponentType<{ className?: string }>> = {
  utensils: Utensils,
  award: Award,
  flame: Flame,
  star: Star,
  moon: Moon,
  crown: Crown,
  zap: Zap,
  sparkles: Sparkles,
  shield: Shield,
  trophy: Trophy,
  rocket: Rocket,
  gem: Gem,
  target: Target,
  coins: Coins,
  medal: Medal,
  coffee: Coffee,
  footprints: Footprints,
};

interface ReportModalProps {
  open: boolean;
  lang: Language;
  shiftNumber: number;
  activeStation: StationId | null;
  careerStats: CareerStats;
  onOpenCouponClaim?: () => void;
  onOpenBurger100Card?: () => void;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  lang,
  shiftNumber,
  activeStation,
  careerStats,
  onOpenCouponClaim,
  onOpenBurger100Card,
  onClose,
}) => {
  const [category, setCategory] = useState<ReportCategory>('bug');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [badgeFilter, setBadgeFilter] = useState<BadgeFilter>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<CareerBadgeId | null>(null);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const totalOrders = careerStats.totalOrdersServed;
  const earnedCount = CAREER_BADGES.filter((b) =>
    isBadgeUnlocked(b, careerStats)
  ).length;
  const nextMilestone = getNextMilestoneBadge(careerStats);
  const spotlightBadge =
    (selectedBadgeId ? CAREER_BADGES.find((b) => b.id === selectedBadgeId) : null) ??
    nextMilestone ??
    CAREER_BADGES[CAREER_BADGES.length - 1];
  const spotlightProgress = getBadgeProgress(spotlightBadge, careerStats);
  const spotlightUnlocked = spotlightProgress.unlocked;
  const spotlightProgressPct = spotlightProgress.pct;
  const spotlightRemaining = spotlightProgress.remaining;
  const spotlightUnit = lang === 'ar' ? spotlightBadge.unitAr : spotlightBadge.unitEn;

  const visibleBadges = CAREER_BADGES.filter((badge) => {
    const unlocked = isBadgeUnlocked(badge, careerStats);
    if (badgeFilter === 'earned') return unlocked;
    if (badgeFilter === 'locked') return !unlocked;
    return true;
  });

  const categories: Array<{ id: ReportCategory; label: string }> = [
    { id: 'bug', label: t.reportCatBug },
    { id: 'lag', label: t.reportCatLag },
    { id: 'map', label: t.reportCatMap },
    { id: 'orders', label: t.reportCatOrders },
    { id: 'other', label: t.reportCatOther },
  ];

  const handleClose = () => {
    setError(null);
    setSubmittedId(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError(t.reportMinLength);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const isMobile =
        typeof window !== 'undefined' && (detectMobileOrTablet() || window.innerWidth < 1024);

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          message: trimmed,
          context: {
            shiftNumber,
            station: activeStation ?? 'none',
            device: isMobile ? 'mobile' : 'desktop',
            lang,
          },
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not submit report.');
        return;
      }
      setSubmittedId(data.id ?? 'RPT-OK');
      setMessage('');
    } catch {
      setError('Network error while sending report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/75 p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <Flag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">{t.reportTitle}</h2>
              <p className="text-xs text-zinc-400">{t.reportSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Career Statistics Section */}
        <div className="mt-4 rounded-xl border border-white/10 bg-zinc-900/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-300">
                <Trophy className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">{t.careerTitle}</h3>
                <p className="text-[11px] text-zinc-400">{t.careerSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono-tabular">
              <Coins className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-bold text-amber-300">
                {(careerStats.credits ?? 0).toLocaleString()} {t.creditsLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.careerHighShift}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-amber-300">#{careerStats.highestShiftReached}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-lg border border-white/10 bg-zinc-950/90 p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                <Utensils className="h-3 w-3 text-red-400" />
                <span>{t.careerBurgers}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-base font-bold text-white">
                {careerStats.totalBurgersServed}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/90 p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                <DollarSign className="h-3 w-3 text-emerald-400" />
                <span>{t.careerEarned}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-emerald-400">
                {formatRiyal(careerStats.totalMoneyEarned, lang)}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/90 p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                <Award className="h-3 w-3 text-amber-400" />
                <span>{t.careerBestShift}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-amber-300">
                {formatRiyal(careerStats.highestShiftScore, lang)}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/90 p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                <Flame className="h-3 w-3 text-orange-400" />
                <span>{t.careerBestStreak}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-base font-bold text-orange-300">
                {careerStats.highestStreak}x
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 border-t border-white/10 pt-2">
            <span>
              {t.careerOrders}:{' '}
              <strong className="font-mono-tabular text-zinc-200">
                {careerStats.totalOrdersServed}
              </strong>
            </span>
            <span>
              {t.careerShiftsDone}:{' '}
              <strong className="font-mono-tabular text-zinc-200">
                {careerStats.shiftsCompleted}
              </strong>
            </span>
            <span>
              {t.careerChallenges}:{' '}
              <strong className="font-mono-tabular text-zinc-200">
                {careerStats.challengesCompleted}
              </strong>
            </span>
            {(() => {
              const couponProgress = getCouponMilestoneProgress(careerStats);
              const claimedLen = careerStats.claimedCoupons?.length ?? 0;
              return (
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <ArbishCouponBadge
                    size={20}
                    locked={couponProgress.couponsAvailable <= 0 && claimedLen === 0}
                  />
                  <span>{t.coupon25Label}:</span>
                  <strong className="font-mono-tabular text-red-300">
                    {couponProgress.couponsAvailable > 0
                      ? `${couponProgress.couponsAvailable}× (${couponProgress.latestCode ?? '15%'})`
                      : `${couponProgress.currentIntoTier.toLocaleString()} / 10,000 Cr`}
                  </strong>
                  {(couponProgress.couponsAvailable > 0 || claimedLen > 0) && onOpenCouponClaim && (
                    <button
                      type="button"
                      onClick={onOpenCouponClaim}
                      className="rounded border border-amber-400/50 bg-red-600/30 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-600/50"
                    >
                      {couponProgress.couponsAvailable > 0
                        ? t.couponClaimBtn
                        : `${t.couponViewClaimedBtn} (${claimedLen})`}
                    </button>
                  )}
                </span>
              );
            })()}
          </div>

          {onOpenBurger100Card && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/25 px-3 py-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <Burger100CouponBadge
                  size={34}
                  locked={(careerStats.burger100Cards?.length ?? 0) === 0}
                />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {t.burger100CardModalTitle}
                  </div>
                  <div className="text-[10px] text-rose-200/85 truncate">
                    {(careerStats.burger100Cards?.length ?? 0) > 0
                      ? `${careerStats.burger100Cards?.length}× · ${t.kidsCardTapToOpen}`
                      : `${Math.min(100, careerStats.bestSoloBurgersInOneGame ?? 0)} / 100 ${lang === 'ar' ? 'برجر فردي في لعبة واحدة' : 'burgers in 1 solo game'}`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenBurger100Card}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors shrink-0 ${
                  (careerStats.burger100Cards?.length ?? 0) > 0
                    ? 'border-rose-400/60 bg-rose-600/35 text-white hover:bg-rose-600/55'
                    : 'border-white/15 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>{t.kidsCardOpenBtn}</span>
              </button>
            </div>
          )}

          {/* Career Milestone Badges Showcase */}
          <div className="mt-4 border-t border-white/10 pt-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-display font-bold text-white">{t.careerBadgesTitle}</span>
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
                <span className="font-mono-tabular text-amber-300 font-semibold">
                  {t.careerBadgesEarned(earnedCount, CAREER_BADGES.length)}
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-zinc-950/90 p-0.5 border border-white/10">
                {(
                  [
                    { id: 'all', label: t.careerBadgeFilterAll },
                    { id: 'earned', label: t.careerBadgeFilterEarned },
                    { id: 'locked', label: t.careerBadgeFilterLocked },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBadgeFilter(tab.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      badgeFilter === tab.id
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected / Next Milestone Progress Tracker */}
            <div className="mb-3 rounded-lg border border-white/10 bg-zinc-950/85 px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-zinc-100">
                  {lang === 'ar' ? spotlightBadge.nameAr : spotlightBadge.nameEn}
                </span>
                <span className="font-mono-tabular text-[11px] text-zinc-300">
                  {spotlightProgress.current.toLocaleString()} /{' '}
                  {spotlightProgress.target.toLocaleString()} {spotlightUnit}
                  <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                    ·
                  </span>
                  <span className="font-semibold text-amber-300">
                    +{spotlightBadge.creditReward.toLocaleString()} {t.creditsLabel}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    spotlightUnlocked ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  style={{ width: `${spotlightProgressPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-400">
                {spotlightUnlocked
                  ? earnedCount === CAREER_BADGES.length && !nextMilestone
                    ? t.careerBadgeAllEarned
                    : `${t.careerBadgeUnlocked} · ${
                        lang === 'ar' ? spotlightBadge.descAr : spotlightBadge.descEn
                      }`
                  : spotlightBadge.metric === 'orders'
                    ? t.careerBadgeMoreToGo(
                        spotlightRemaining,
                        lang === 'ar' ? spotlightBadge.nameAr : spotlightBadge.nameEn
                      )
                    : `${spotlightRemaining.toLocaleString()} ${spotlightUnit} · ${
                        lang === 'ar' ? spotlightBadge.descAr : spotlightBadge.descEn
                      }`}
              </p>
            </div>

            {/* Interactive Badges Grid */}
            <div className="grid max-h-[340px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 overflow-y-auto pr-1">
              {visibleBadges.map((badge) => {
                const progress = getBadgeProgress(badge, careerStats);
                const unlocked = progress.unlocked;
                const isSelected = spotlightBadge.id === badge.id;
                const IconComp = BADGE_ICONS[badge.icon];
                const badgeName = lang === 'ar' ? badge.nameAr : badge.nameEn;
                const badgeDesc = lang === 'ar' ? badge.descAr : badge.descEn;
                const badgeUnit = lang === 'ar' ? badge.unitAr : badge.unitEn;

                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedBadgeId(badge.id)}
                    className={`group flex flex-col justify-between rounded-lg border p-2.5 text-start transition-colors ${
                      isSelected
                        ? 'border-amber-400/55 bg-zinc-900'
                        : unlocked
                          ? 'border-white/15 bg-zinc-950/90 hover:border-white/25'
                          : 'border-white/8 bg-zinc-950/50 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          unlocked
                            ? badge.frameClass
                            : 'border-white/10 bg-zinc-900/80 opacity-60'
                        }`}
                      >
                        <IconComp
                          className={`h-4 w-4 ${unlocked ? badge.iconClass : 'text-zinc-500'}`}
                        />
                        {!unlocked && (
                          <Lock className="absolute -bottom-1 -right-1 h-3 w-3 rounded bg-zinc-950 p-0.5 text-zinc-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-xs font-bold ${
                            unlocked ? badge.titleClass : 'text-zinc-400'
                          }`}
                        >
                          {badgeName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular text-zinc-400">
                          <span>
                            {badge.target.toLocaleString()} {badgeUnit}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-semibold">
                            +{badge.creditReward.toLocaleString()} Cr
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={unlocked ? 'text-emerald-400 font-semibold' : 'text-zinc-500'}>
                            {unlocked ? t.careerBadgeUnlocked : t.careerBadgeLocked}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p
                      className={`mt-2 text-[11px] leading-snug ${
                        unlocked ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {badgeDesc}
                    </p>
                  </button>
                );
              })}
            </div>
            {visibleBadges.length === 0 && (
              <div className="rounded-lg border border-white/8 bg-zinc-950/60 py-4 text-center text-xs text-zinc-500">
                {badgeFilter === 'earned'
                  ? t.careerBadgeMoreToGo(
                      Math.max(0, CAREER_BADGES[0].target - totalOrders),
                      lang === 'ar' ? CAREER_BADGES[0].nameAr : CAREER_BADGES[0].nameEn
                    )
                  : t.careerBadgeAllEarned}
              </div>
            )}
          </div>
        </div>

        {submittedId ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-4">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {t.reportSuccessTitle} ({submittedId})
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-300">{t.reportSuccessDesc}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="rounded-lg border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                {t.reportBtn} +
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                {t.close}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                {t.reportCategory}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors text-center ${
                      category === cat.id
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="arbish-report-message"
                className="block text-xs font-semibold text-zinc-300 mb-1.5"
              >
                {t.reportMessageLabel}
              </label>
              <textarea
                id="arbish-report-message"
                rows={3}
                maxLength={600}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.reportPlaceholder}
                className="w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500">
                <span>{t.reportContextNote}</span>
                <span className="font-mono-tabular">{message.trim().length}/600</span>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                {t.close}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
              >
                {submitting ? t.reportSubmitting : t.reportSubmit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

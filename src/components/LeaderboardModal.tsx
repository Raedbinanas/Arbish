import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Check,
  Coffee,
  Coins,
  Crown,
  DollarSign,
  Flame,
  Footprints,
  Gem,
  Loader2,
  Medal,
  Moon,
  RefreshCw,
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
import { CAREER_BADGES, CareerBadgeDef, CareerBadgeIconKey } from '../game/badges';
import { formatRiyal, Language, UI_TEXT } from '../game/i18n';
import { getClientId } from '../game/OnlineClient';
import {
  CareerBadgeId,
  CareerStats,
  isOwnerUsername,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardSortKey,
} from '../game/types';

interface LeaderboardModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  careerStats: CareerStats;
  onClose: () => void;
}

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

function getBadgeMeta(badgeId: CareerBadgeId | null): CareerBadgeDef | null {
  if (!badgeId) return null;
  return CAREER_BADGES.find((b) => b.id === badgeId) ?? null;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  lang,
  playerName,
  careerStats,
  onClose,
}) => {
  const [sort, setSort] = useState<LeaderboardSortKey>('shift');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const loadLeaderboard = useCallback(
    async (activeSort: LeaderboardSortKey) => {
      setLoading(true);
      setError(null);
      try {
        const clientId = getClientId();
        const trimmedName = playerName.trim();
        if (
          trimmedName.length >= 2 &&
          !isOwnerUsername(trimmedName) &&
          (careerStats.totalOrdersServed > 0 ||
            careerStats.totalBurgersServed > 0 ||
            (careerStats.totalBurgersGrilled ?? 0) > 0 ||
            (careerStats.totalCleanups ?? 0) > 0 ||
            careerStats.totalMoneyEarned > 0 ||
            careerStats.highestShiftReached > 1)
        ) {
          await fetch('/api/leaderboard/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clientId,
              playerName: trimmedName,
              stats: careerStats,
            }),
          }).catch(() => {});
        }

        const res = await fetch(
          `/api/leaderboard?sort=${encodeURIComponent(activeSort)}&clientId=${encodeURIComponent(clientId)}`
        );
        if (!res.ok) {
          throw new Error('Failed to load leaderboard');
        }
        const json = (await res.json()) as LeaderboardResponse;
        setData(json);
      } catch {
        setError(UI_TEXT[lang].leaderboardLoadError);
      } finally {
        setLoading(false);
      }
    },
    [playerName, careerStats, lang]
  );

  useEffect(() => {
    if (!open) return;
    void loadLeaderboard(sort);
  }, [open, sort, loadLeaderboard]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const sortTabs: Array<{
    id: LeaderboardSortKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'shift', label: t.leaderboardSortShift, icon: Award },
    { id: 'burgers', label: t.leaderboardSortBurgers, icon: Utensils },
    { id: 'money', label: t.leaderboardSortMoney, icon: DollarSign },
  ];

  const myRankForTab =
    sort === 'burgers'
      ? data?.myRanks.burgers
      : sort === 'money'
        ? data?.myRanks.money
        : data?.myRanks.shift;

  const entries = data?.entries ?? [];
  const currentDailyStreak = Math.max(0, careerStats.dailyStreak ?? 0);
  const bestDailyStreak = Math.max(currentDailyStreak, careerStats.bestDailyStreak ?? 0);
  const totalBurgersGrilled = Math.max(0, careerStats.totalBurgersGrilled ?? 0);
  const unlockedBadgesCount = careerStats.unlockedBadges?.length ?? 0;
  const totalBadgesCount = CAREER_BADGES.length;
  const challengesDone = Math.max(0, careerStats.challengesCompleted ?? 0);
  const dailyMissionsDone = Math.max(0, careerStats.dailyMissionsCompleted ?? 0);
  const hasSevenDayStreak = bestDailyStreak >= 7 || currentDailyStreak >= 7;
  const streakTrackerProgress = hasSevenDayStreak ? 7 : Math.min(7, currentDailyStreak);
  const remainingDaysForBadge = Math.max(0, 7 - Math.min(7, currentDailyStreak));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">{t.leaderboardTitle}</h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span>{t.leaderboardSubtitle}</span>
                {data && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-zinc-300">
                      {t.leaderboardPlayersCount(data.totalPlayers)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadLeaderboard(sort)}
              disabled={loading}
              aria-label={t.leaderboardRefresh}
              title={t.leaderboardRefresh}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors whitespace-nowrap"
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

        {/* Category Segmented Control */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-zinc-900/90 p-1">
          {sortTabs.map((tab) => {
            const Icon = tab.icon;
            const active = sort === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSort(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Local Player Standing Summary */}
        <div className="mt-3 rounded-xl border border-white/10 bg-zinc-900/70 px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-200">{t.leaderboardYourStanding}</span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span className="font-mono-tabular font-bold text-amber-300">
                {myRankForTab ? `#${myRankForTab}` : '—'}
              </span>
              {playerName.trim().length >= 2 && (
                <>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-semibold text-white">{playerName.trim()}</span>
                </>
              )}
            </div>
            {data?.myRanks && (
              <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-zinc-400">
                <span>
                  {t.leaderboardSortShift}: {data.myRanks.shift ? `#${data.myRanks.shift}` : '—'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.leaderboardSortBurgers}:{' '}
                  {data.myRanks.burgers ? `#${data.myRanks.burgers}` : '—'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.leaderboardSortMoney}: {data.myRanks.money ? `#${data.myRanks.money}` : '—'}
                </span>
              </div>
            )}
          </div>
          {!myRankForTab && (
            <p className="mt-1.5 text-[11px] text-zinc-400">
              {isOwnerUsername(playerName) ? t.leaderboardOwnerExcludedHint : t.leaderboardUnrankedHint}
            </p>
          )}
        </div>

        {/* Career Achievements & Daily Streaks */}
        <div
          data-testid="career-stats-daily-streaks"
          className="mt-3 rounded-xl border border-white/10 bg-zinc-900/75 p-3.5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {t.dailyStreaksCareerLabel}
              </span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Award className="h-3.5 w-3.5 text-amber-400" />
                <span>{t.leaderboardAchievementsHeading}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono-tabular text-zinc-400">
              <span>
                {t.leaderboardCreditsLabel}:{' '}
                <strong className="text-amber-300">{(careerStats.credits ?? 0).toLocaleString()}</strong>
              </span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span>
                {t.leaderboardMoneyCol}:{' '}
                <strong className="text-emerald-400">
                  {formatRiyal(careerStats.totalMoneyEarned, lang, 0)}
                </strong>
              </span>
            </div>
          </div>

          {/* 8 Career Achievement Stat Tiles */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg border border-orange-400/25 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Flame className="h-3 w-3 text-orange-400 shrink-0" />
                <span className="truncate">{t.leaderboardHighestDailyStreak}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-amber-300">
                {t.dailyStreaksDayUnit(bestDailyStreak)}
              </div>
            </div>

            <div className="rounded-lg border border-red-400/25 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Flame className="h-3 w-3 text-red-400 shrink-0" />
                <span className="truncate">{t.leaderboardBurgersGrilled}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-orange-300">
                {totalBurgersGrilled.toLocaleString()}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Utensils className="h-3 w-3 text-amber-300 shrink-0" />
                <span className="truncate">{t.leaderboardBurgersCol}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-white">
                {careerStats.totalBurgersServed.toLocaleString()}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Zap className="h-3 w-3 text-orange-300 shrink-0" />
                <span className="truncate">{t.leaderboardBestStreak}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-orange-300">
                {careerStats.highestStreak}x
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Trophy className="h-3 w-3 text-amber-400 shrink-0" />
                <span className="truncate">{t.leaderboardShiftCol}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-amber-300">
                #{careerStats.highestShiftReached}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <DollarSign className="h-3 w-3 text-emerald-400 shrink-0" />
                <span className="truncate">{t.leaderboardBestShiftScore}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-emerald-300">
                {formatRiyal(careerStats.highestShiftScore, lang, 0)}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Target className="h-3 w-3 text-sky-400 shrink-0" />
                <span className="truncate">{t.leaderboardShiftsDone}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-zinc-100">
                {careerStats.shiftsCompleted.toLocaleString()}
                <span className="ms-1 text-[11px] font-normal text-zinc-400">
                  ({careerStats.totalOrdersServed.toLocaleString()} {t.leaderboardTotalOrders})
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-950/65 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Medal className="h-3 w-3 text-amber-300 shrink-0" />
                <span className="truncate">{t.leaderboardBadgesUnlocked}</span>
              </div>
              <div className="mt-1 font-mono-tabular text-sm font-bold text-amber-200">
                {unlockedBadgesCount}/{totalBadgesCount}
                <span className="ms-1 text-[11px] font-normal text-zinc-400">
                  · {challengesDone + dailyMissionsDone}★
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-white/8 pt-3 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-7 space-y-2">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div>
                  <div className="text-[11px] text-zinc-400">{t.dailyStreaksCurrentLabel}</div>
                  <div className="font-mono-tabular text-sm font-bold text-orange-300">
                    {t.dailyStreaksDayUnit(currentDailyStreak)}
                  </div>
                </div>
                <div className="h-6 w-px bg-white/10" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-zinc-400">{t.dailyStreaksBestLabel}</div>
                  <div className="font-mono-tabular text-sm font-bold text-amber-300">
                    {t.dailyStreaksDayUnit(bestDailyStreak)}
                  </div>
                </div>
                <div className="h-6 w-px bg-white/10" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-zinc-400">{t.leaderboardChallengesDone}</div>
                  <div className="font-mono-tabular text-sm font-bold text-emerald-300">
                    {challengesDone}
                    <span className="ms-1 text-[11px] font-normal text-zinc-400">
                      ({dailyMissionsDone} {t.leaderboardDailyMissionsDone})
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5" aria-label={t.dailyStreaksTitle}>
                {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                  const completed = dayNum <= streakTrackerProgress;
                  return (
                    <div
                      key={dayNum}
                      className={`flex flex-col items-center justify-center rounded-md border py-1 text-[10px] font-mono-tabular font-semibold transition-colors ${
                        completed
                          ? 'border-orange-400/50 bg-orange-500/20 text-orange-200'
                          : 'border-white/10 bg-zinc-950/60 text-zinc-500'
                      }`}
                    >
                      {completed ? (
                        <Check className="h-3 w-3 text-orange-300" />
                      ) : (
                        <span className="h-3 leading-3">{dayNum}</span>
                      )}
                      <span className="mt-0.5 text-[9px] opacity-80">{t.dailyStreaksDayShort(dayNum)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-5">
              <div
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 ${
                  hasSevenDayStreak
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                    : 'border-white/10 bg-zinc-950/65 text-zinc-400'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    hasSevenDayStreak
                      ? 'border-amber-400/60 bg-amber-500/25 text-amber-300'
                      : 'border-white/10 bg-zinc-900 text-zinc-500'
                  }`}
                >
                  <Flame className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-bold ${
                        hasSevenDayStreak ? 'text-amber-300' : 'text-zinc-300'
                      }`}
                    >
                      {t.dailyStreaksSevenDayBadge}
                    </span>
                    {hasSevenDayStreak && <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                    {hasSevenDayStreak
                      ? t.dailyStreaksUnlockedHint
                      : t.dailyStreaksProgressHint(remainingDaysForBadge)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rankings Table / List */}
        <div className="mt-3.5">
          {loading && !data ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-zinc-900/50 py-10 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              <span>{t.leaderboardLoading}</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/35 bg-red-950/30 p-4 text-center text-xs text-red-200">
              {error}
            </div>
          ) : entries.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-zinc-900/50 px-4 py-8 text-center text-xs text-zinc-400">
              {t.leaderboardEmpty}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/50">
              {/* Column Header */}
              <div className="grid grid-cols-12 items-center gap-2 border-b border-white/10 bg-zinc-900/95 px-3 py-2 text-[11px] font-semibold text-zinc-400">
                <div className="col-span-2 sm:col-span-1">{t.leaderboardRankCol}</div>
                <div className="col-span-4 sm:col-span-5">{t.leaderboardPlayerCol}</div>
                <div
                  className={`col-span-2 text-end ${
                    sort === 'shift' ? 'text-amber-300 font-bold' : ''
                  }`}
                >
                  {t.leaderboardShiftCol}
                </div>
                <div
                  className={`col-span-2 text-end ${
                    sort === 'burgers' ? 'text-orange-300 font-bold' : ''
                  }`}
                >
                  {t.leaderboardBurgersCol}
                </div>
                <div
                  className={`col-span-2 text-end ${
                    sort === 'money' ? 'text-emerald-300 font-bold' : ''
                  }`}
                >
                  {t.leaderboardMoneyCol}
                </div>
              </div>

              <div className="divide-y divide-white/8">
                {entries.map((entry: LeaderboardEntry) => {
                  const rowKey = `${entry.rank}-${entry.playerName}`;
                  const isExpanded = expandedRow === rowKey;
                  const badgeMeta = getBadgeMeta(entry.highestBadgeId);
                  const badgeTitle = badgeMeta
                    ? lang === 'ar'
                      ? badgeMeta.nameAr
                      : badgeMeta.nameEn
                    : null;
                  const BadgeIcon = badgeMeta ? BADGE_ICONS[badgeMeta.icon] : null;
                  const entryBestDaily = Math.max(entry.dailyStreak ?? 0, entry.bestDailyStreak ?? 0);
                  const entryHasSevenDayBadge = entryBestDaily >= 7;
                  const rankColor =
                    entry.rank === 1
                      ? 'text-amber-300'
                      : entry.rank === 2
                        ? 'text-zinc-200'
                        : entry.rank === 3
                          ? 'text-orange-300'
                          : 'text-zinc-400';

                  return (
                    <div
                      key={rowKey}
                      className={entry.isSelf ? 'bg-amber-500/[0.08]' : 'hover:bg-zinc-900/75'}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedRow(isExpanded ? null : rowKey)}
                        className="grid w-full grid-cols-12 items-center gap-2 px-3 py-2.5 text-start transition-colors"
                      >
                        <div
                          className={`col-span-2 sm:col-span-1 font-mono-tabular text-xs font-bold ${rankColor}`}
                        >
                          #{entry.rank}
                        </div>

                        <div className="col-span-4 sm:col-span-5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            {entry.isOwner && (
                              <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                            )}
                            <span className="truncate text-xs font-semibold text-white">
                              {entry.playerName}
                            </span>
                            {entry.isSelf && (
                              <span className="text-[11px] font-semibold text-amber-300 shrink-0">
                                ({t.leaderboardYouLabel})
                              </span>
                            )}
                            {entryHasSevenDayBadge && (
                              <span
                                title={t.dailyStreaksSevenDayBadge}
                                className="inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 shrink-0"
                              >
                                <Flame className="h-2.5 w-2.5 text-orange-400" />
                                <span>{t.dailyStreaksSevenDayBadge}</span>
                              </span>
                            )}
                          </div>
                          {badgeTitle && badgeMeta && BadgeIcon && (
                            <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-zinc-400">
                              <BadgeIcon className={`h-3 w-3 shrink-0 ${badgeMeta.iconClass}`} />
                              <span className="truncate">{badgeTitle}</span>
                            </div>
                          )}
                        </div>

                        <div
                          className={`col-span-2 text-end font-mono-tabular text-xs ${
                            sort === 'shift' ? 'font-bold text-amber-300' : 'text-zinc-300'
                          }`}
                        >
                          #{entry.highestShiftReached}
                        </div>

                        <div
                          className={`col-span-2 text-end font-mono-tabular text-xs ${
                            sort === 'burgers' ? 'font-bold text-orange-300' : 'text-zinc-300'
                          }`}
                        >
                          {entry.totalBurgersServed}
                        </div>

                        <div
                          className={`col-span-2 text-end font-mono-tabular text-xs ${
                            sort === 'money' ? 'font-bold text-emerald-400' : 'text-zinc-300'
                          }`}
                        >
                          {formatRiyal(entry.totalMoneyEarned, lang, 0)}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/8 bg-zinc-950/70 px-3 py-2.5 text-[11px] text-zinc-400 sm:grid-cols-4">
                          <span>
                            {t.leaderboardHighestDailyStreak}:{' '}
                            <strong className="font-mono-tabular text-amber-300">
                              {t.dailyStreaksDayUnit(entryBestDaily)}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardBurgersGrilled}:{' '}
                            <strong className="font-mono-tabular text-orange-300">
                              {(entry.totalBurgersGrilled ?? 0).toLocaleString()}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardBestShiftScore}:{' '}
                            <strong className="font-mono-tabular text-emerald-300">
                              {formatRiyal(entry.highestShiftScore, lang, 0)}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardBestStreak}:{' '}
                            <strong className="font-mono-tabular text-orange-300">
                              {entry.highestStreak}x
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardShiftsDone}:{' '}
                            <strong className="font-mono-tabular text-zinc-200">
                              {entry.shiftsCompleted}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardTotalOrders}:{' '}
                            <strong className="font-mono-tabular text-zinc-200">
                              {entry.totalOrdersServed}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardChallengesDone}:{' '}
                            <strong className="font-mono-tabular text-emerald-300">
                              {entry.challengesCompleted ?? 0}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardBadgesUnlocked}:{' '}
                            <strong className="font-mono-tabular text-amber-200">
                              {entry.unlockedBadgesCount ?? 0}/{totalBadgesCount}
                            </strong>
                          </span>
                          <span>
                            {t.leaderboardMessesCleaned}:{' '}
                            <strong className="font-mono-tabular text-amber-300">
                              {(entry.totalCleanups ?? 0).toLocaleString()}
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

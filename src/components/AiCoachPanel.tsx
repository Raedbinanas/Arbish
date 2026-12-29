import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Car,
  Loader2,
  Navigation,
  Package,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, MENU_LOCALIZED, STATION_LABELS, UI_TEXT } from '../game/i18n';
import {
  AiCoachAdvice,
  GameHudSnapshot,
  PlayerRoleId,
  StationId,
} from '../game/types';

interface AiCoachPanelProps {
  hud: GameHudSnapshot;
  lang: Language;
  playerRole: PlayerRoleId;
  onJumpStation: (station: StationId) => void;
  onOrderSupplyClick: () => void;
  onBoardBlueCar: () => void;
  onClose: () => void;
}

export const AiCoachPanel: React.FC<AiCoachPanelProps> = ({
  hud,
  lang,
  playerRole,
  onJumpStation,
  onOrderSupplyClick,
  onBoardBlueCar,
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const stationCopy = STATION_LABELS[lang];
  const menuCopy = MENU_LOCALIZED[lang];

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<AiCoachAdvice | null>(null);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const hasAutoQueriedRef = useRef(false);

  const lowStockItems = Object.entries(hud.stock)
    .filter(([, count]) => count <= 3)
    .map(([item, count]) => ({ item, count }));

  const buildCompactSnapshot = useCallback(() => {
    return {
      shiftNumber: hud.shiftNumber,
      clock: hud.shiftClockLabel,
      timeLeftSeconds: Math.round(hud.shiftTimeLeft),
      unlimitedShiftMode: hud.unlimitedShiftMode,
      ordersServed: hud.shiftOrdersServed,
      orderTarget: hud.shiftOrderTarget,
      shiftDepartureReady: hud.shiftDepartureReady,
      blueCarDistanceMeters: hud.blueCarDistance,
      tutorialMode: hud.tutorialMode,
      tutorialStep: hud.tutorialStep,
      playerRole,
      activeStation: hud.activeStation,
      heldItem: hud.heldItem,
      heldLabel: hud.heldLabel,
      money: Math.round(hud.money * 100) / 100,
      streak: hud.streak,
      weather: hud.weather,
      isRushShift: hud.isRushShift,
      activeRandomEvent: hud.activeRandomEvent,
      workersCount: hud.workers.length,
      lowStockItems,
      tickets: hud.tickets.slice(0, 6).map((tk) => ({
        id: tk.id,
        source: tk.source,
        platform: tk.platform,
        itemId: tk.itemId,
        itemName: menuCopy[tk.itemId]?.name ?? tk.itemId,
        steps: menuCopy[tk.itemId]?.steps ?? [],
        taken: tk.taken,
        seatLabel: tk.seatLabel,
        patienceSec: Math.round(tk.patience),
      })),
      grillSlots: hud.grillSlots.map((g) => ({
        slot: g.index + 1,
        state: g.state,
        progressPct: Math.round(g.progress * 100),
      })),
      fryerSlots: hud.fryerSlots.map((f) => ({
        slot: f.index + 1,
        kind: f.kind,
        state: f.state,
        progressPct: Math.round(f.progress * 100),
      })),
      assembly: {
        layers: hud.assembly.layers,
        matchedItem: hud.assembly.matchedItem,
      },
      drinkSlot: hud.drinkSlot,
    };
  }, [hud, playerRole, lowStockItems, menuCopy]);

  const askCoach = useCallback(
    async (customQuestion?: string) => {
      if (loading) return;
      const trimmed = (customQuestion ?? '').trim();
      setLoading(true);
      setError(null);

      try {
        const res = await fetch('/api/ai/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang,
            question: trimmed || undefined,
            snapshot: buildCompactSnapshot(),
            history: history.slice(-4),
          }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          advice?: AiCoachAdvice;
          error?: string;
        } | null;

        if (!res.ok || !data?.ok || !data.advice) {
          setError(
            data?.error ||
              (isRtl
                ? 'تعذر الاتصال بمدرب الذكاء الاصطناعي.'
                : 'Could not reach AI Coach right now.')
          );
          return;
        }

        setAdvice(data.advice);
        const summaryText = `${data.advice.headline}: ${data.advice.steps.join(' | ')}`;
        setHistory((prev) => [
          ...prev.slice(-4),
          ...(trimmed ? [{ role: 'user' as const, text: trimmed }] : []),
          { role: 'assistant' as const, text: summaryText },
        ]);
      } catch {
        setError(
          isRtl
            ? 'خطأ في الشبكة أثناء سؤال المساعد.'
            : 'Network error while asking AI Coach.'
        );
      } finally {
        setLoading(false);
      }
    },
    [loading, lang, buildCompactSnapshot, history, isRtl]
  );

  useEffect(() => {
    if (hasAutoQueriedRef.current) return;
    hasAutoQueriedRef.current = true;
    void askCoach();
  }, [askCoach]);

  const quickChips = [
    t.aiCoachQuickNow,
    t.aiCoachQuickUrgent,
    t.aiCoachQuickOrder,
    t.aiCoachQuickEndShift,
  ];

  const recStation =
    advice && advice.recommendedStation && advice.recommendedStation !== 'none'
      ? (advice.recommendedStation as StationId)
      : null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="pointer-events-auto w-[min(92vw,23rem)] rounded-xl border border-amber-400/50 bg-zinc-950/96 p-3 shadow-[0_16px_42px_rgba(0,0,0,0.72)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/45 bg-amber-500/15 text-amber-300 shrink-0">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-display text-xs font-bold text-white truncate">
              <span>{t.aiCoachTitle}</span>
              <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
            </div>
            <div className="text-[10px] text-zinc-400 truncate">{t.aiCoachSubtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => void askCoach()}
            title={t.aiCoachRefreshBtn}
            className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.aiCoachRefreshBtn}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick question chips */}
      <div className="mt-2 flex flex-wrap gap-1">
        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={loading}
            onClick={() => void askCoach(chip)}
            className="rounded-md border border-white/10 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-200 hover:border-amber-400/40 hover:bg-zinc-800 disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Live AI Advice Card */}
      <div className="mt-2.5">
        {loading && !advice && (
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-900/80 px-3 py-3 text-xs text-zinc-300">
            <Loader2 className="h-4 w-4 animate-spin text-amber-400 shrink-0" />
            <span>{t.aiCoachThinking}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-500/45 bg-rose-950/45 px-2.5 py-2 text-[11px] text-rose-200">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {advice && (
          <div
            className={`rounded-lg border p-2.5 ${
              advice.urgency === 'urgent'
                ? 'border-rose-500/55 bg-rose-950/35'
                : advice.urgency === 'tip'
                  ? 'border-sky-400/45 bg-sky-950/30'
                  : 'border-amber-400/40 bg-zinc-900/95'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded px-1.5 py-0.5 font-mono-tabular text-[9px] font-extrabold uppercase tracking-wider ${
                  advice.urgency === 'urgent'
                    ? 'bg-rose-500/25 text-rose-200'
                    : advice.urgency === 'tip'
                      ? 'bg-sky-500/20 text-sky-200'
                      : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {advice.urgency === 'urgent'
                  ? t.aiCoachUrgentTag
                  : advice.urgency === 'tip'
                    ? t.aiCoachTipTag
                    : t.aiCoachNextTag}
              </span>
              {loading && <Loader2 className="h-3 w-3 animate-spin text-amber-300" />}
            </div>

            <div className="mt-1.5 font-display text-xs font-bold text-white leading-snug">
              {advice.headline}
            </div>

            {advice.steps.length > 0 && (
              <ol className="mt-1.5 space-y-1 text-[11px] leading-snug text-zinc-200">
                {advice.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono-tabular text-[9px] font-bold text-amber-300">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {recStation && stationCopy[recStation] && (
                <button
                  type="button"
                  onClick={() => onJumpStation(recStation)}
                  className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold text-zinc-950 hover:bg-amber-300"
                >
                  <Navigation className="h-3 w-3" />
                  <span>
                    {t.aiCoachGoStation} {stationCopy[recStation]}
                  </span>
                </button>
              )}
              {hud.shiftDepartureReady &&
                hud.blueCarDistance !== null &&
                hud.blueCarDistance <= 4.6 && (
                  <button
                    type="button"
                    onClick={onBoardBlueCar}
                    className="inline-flex items-center gap-1 rounded-md bg-sky-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 hover:bg-sky-400"
                  >
                    <Car className="h-3 w-3" />
                    <span>{t.shiftDepartureBoardBtn} (E)</span>
                  </button>
                )}
              {lowStockItems.length > 0 && (
                <button
                  type="button"
                  onClick={onOrderSupplyClick}
                  className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25"
                >
                  <Package className="h-3 w-3" />
                  <span>{t.suppliesBtn} (B)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Ask custom question */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = question.trim();
          if (!trimmed || loading) return;
          setQuestion('');
          void askCoach(trimmed);
        }}
        className="mt-2.5 flex items-center gap-1.5"
      >
        <input
          type="text"
          maxLength={220}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t.aiCoachAskPlaceholder}
          className="flex-1 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-[11px] text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-2.5 py-1.5 text-zinc-950 hover:bg-amber-400 disabled:opacity-45"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
};

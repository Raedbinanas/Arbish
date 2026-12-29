import React from 'react';
import {
  ArrowUpCircle,
  Banknote,
  CheckCircle2,
  Flame,
  Gauge,
  HeartHandshake,
  Layers,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { formatRiyal, Language, STAT_UPGRADE_LABELS, UI_TEXT } from '../game/i18n';
import {
  getNextStatUpgradeCost,
  STAT_UPGRADE_CATALOG,
  StatUpgradeConfig,
  StatUpgradeId,
} from '../game/types';

interface StatsUpgradesModalProps {
  open: boolean;
  lang: Language;
  money: number;
  statUpgrades: Partial<Record<StatUpgradeId, number>>;
  onUpgrade: (id: StatUpgradeId) => boolean;
  onClose: () => void;
}

const ACCENT_CLASSES: Record<
  StatUpgradeConfig['accent'],
  {
    border: string;
    bg: string;
    iconBox: string;
    iconColor: string;
    pipActive: string;
    badge: string;
  }
> = {
  emerald: {
    border: 'border-emerald-400/35',
    bg: 'bg-emerald-950/20',
    iconBox: 'border-emerald-400/40 bg-emerald-500/15',
    iconColor: 'text-emerald-300',
    pipActive: 'bg-emerald-400',
    badge: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/40',
  },
  amber: {
    border: 'border-amber-400/35',
    bg: 'bg-amber-950/20',
    iconBox: 'border-amber-400/40 bg-amber-500/15',
    iconColor: 'text-amber-300',
    pipActive: 'bg-amber-400',
    badge: 'text-amber-200 bg-amber-500/20 border-amber-400/40',
  },
  sky: {
    border: 'border-sky-400/35',
    bg: 'bg-sky-950/20',
    iconBox: 'border-sky-400/40 bg-sky-500/15',
    iconColor: 'text-sky-300',
    pipActive: 'bg-sky-400',
    badge: 'text-sky-200 bg-sky-500/20 border-sky-400/40',
  },
  rose: {
    border: 'border-rose-400/35',
    bg: 'bg-rose-950/20',
    iconBox: 'border-rose-400/40 bg-rose-500/15',
    iconColor: 'text-rose-300',
    pipActive: 'bg-rose-400',
    badge: 'text-rose-200 bg-rose-500/20 border-rose-400/40',
  },
  orange: {
    border: 'border-orange-400/35',
    bg: 'bg-orange-950/20',
    iconBox: 'border-orange-400/40 bg-orange-500/15',
    iconColor: 'text-orange-300',
    pipActive: 'bg-orange-400',
    badge: 'text-orange-200 bg-orange-500/20 border-orange-400/40',
  },
  violet: {
    border: 'border-violet-400/35',
    bg: 'bg-violet-950/20',
    iconBox: 'border-violet-400/40 bg-violet-500/15',
    iconColor: 'text-violet-300',
    pipActive: 'bg-violet-400',
    badge: 'text-violet-200 bg-violet-500/20 border-violet-400/40',
  },
};

function renderUpgradeIcon(id: StatUpgradeId, className: string) {
  switch (id) {
    case 'customer-pay':
      return <Banknote className={className} />;
    case 'staff-capacity':
      return <Layers className={className} />;
    case 'staff-speed':
      return <Users className={className} />;
    case 'player-speed':
      return <Gauge className={className} />;
    case 'kitchen-speed':
      return <Flame className={className} />;
    case 'customer-patience':
      return <HeartHandshake className={className} />;
  }
}

export const StatsUpgradesModal: React.FC<StatsUpgradesModalProps> = ({
  open,
  lang,
  money,
  statUpgrades,
  onUpgrade,
  onClose,
}) => {
  if (!open) return null;

  const isRtl = lang === 'ar';
  const t = UI_TEXT[lang];
  const copy = STAT_UPGRADE_LABELS[lang];
  const totalLevels = STAT_UPGRADE_CATALOG.reduce(
    (sum, item) => sum + Math.min(item.maxLevel, Math.max(0, Number(statUpgrades[item.id] ?? 0))),
    0
  );
  const maxTotalLevels = STAT_UPGRADE_CATALOG.reduce((sum, item) => sum + item.maxLevel, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/80 p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg border border-amber-400/40 bg-amber-500/15 p-2">
              <Zap className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">{copy.modalTitle}</h2>
              <p className="text-xs text-zinc-400">{copy.modalSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 font-mono-tabular text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {copy.totalUpgrades} {totalLevels}/{maxTotalLevels}
              </span>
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

        {/* Upgrade Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STAT_UPGRADE_CATALOG.map((cfg) => {
            const currentLevel = Math.min(
              cfg.maxLevel,
              Math.max(0, Math.floor(Number(statUpgrades[cfg.id] ?? 0)))
            );
            const nextCost = getNextStatUpgradeCost(cfg.id, currentLevel);
            const isMax = nextCost === null;
            const canAfford = !isMax && money >= nextCost;
            const itemCopy = copy.items[cfg.id];
            const accent = ACCENT_CLASSES[cfg.accent];

            return (
              <div
                key={cfg.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${accent.border} ${accent.bg}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`rounded-lg border p-2 shrink-0 ${accent.iconBox}`}>
                        {renderUpgradeIcon(cfg.id, `h-4 w-4 ${accent.iconColor}`)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white leading-tight">
                          {itemCopy.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] leading-snug text-zinc-300/90">
                          {itemCopy.subtitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${accent.badge}`}
                    >
                      {copy.levelTag(currentLevel, cfg.maxLevel)}
                    </span>
                  </div>

                  {/* Level Progress Pips */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {Array.from({ length: cfg.maxLevel }, (_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          idx < currentLevel ? accent.pipActive : 'bg-zinc-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Current -> Next + Action Button */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <div className="text-[11px] text-zinc-300">
                    <span className="text-zinc-400">{copy.currentEffect}: </span>
                    <span className="font-mono-tabular font-bold text-white">
                      {itemCopy.effectFormat(currentLevel)}
                    </span>
                    {!isMax && (
                      <>
                        <span className="mx-1 text-zinc-500">→</span>
                        <span className="font-mono-tabular font-bold text-emerald-300">
                          {itemCopy.effectFormat(currentLevel + 1)}
                        </span>
                      </>
                    )}
                  </div>

                  {isMax ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{copy.maxReached}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpgrade(cfg.id)}
                      disabled={!canAfford}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
                        canAfford
                          ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300 shadow'
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" />
                      <span>
                        {copy.upgradeAction} · {formatRiyal(nextCost, lang, 0)}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/75 px-3.5 py-2.5 text-[11px] text-zinc-400">
          <span>{copy.tipHint}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-800 px-3 py-1.5 font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

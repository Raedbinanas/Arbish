import React from 'react';
import {
  Check,
  Crown,
  Flame,
  Package,
  Sparkles,
  TrendingUp,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import { BOSS_UNLOCK_COST, GameHudSnapshot } from '../game/types';

export type BossCommandAction =
  | 'toggle-speed'
  | 'toggle-auto'
  | 'toggle-fly'
  | 'toggle-turbo'
  | 'toggle-stock'
  | 'toggle-double'
  | 'serve-all'
  | 'cook-all'
  | 'hire-all';

interface BossModalProps {
  open: boolean;
  lang: Language;
  hud: GameHudSnapshot;
  onUnlockBoss: () => boolean;
  onBossCommand: (action: BossCommandAction) => void;
  onClose: () => void;
}

export const BossModal: React.FC<BossModalProps> = ({
  open,
  lang,
  hud,
  onUnlockBoss,
  onBossCommand,
  onClose,
}) => {
  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const canAfford = hud.money >= BOSS_UNLOCK_COST;
  const needSar = Math.max(0, Math.ceil(BOSS_UNLOCK_COST - hud.money));

  const toggleCards: Array<{
    action: BossCommandAction;
    label: string;
    active: boolean;
    icon: React.ReactNode;
  }> = [
    {
      action: 'toggle-speed',
      label: t.bossToggleSpeed,
      active: hud.superSpeed,
      icon: <Zap className="h-4 w-4" />,
    },
    {
      action: 'toggle-auto',
      label: t.bossToggleAutoAll,
      active: hud.autoServeMode,
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      action: 'toggle-fly',
      label: t.bossToggleFly,
      active: hud.flyMode,
      icon: <Wind className="h-4 w-4" />,
    },
    {
      action: 'toggle-turbo',
      label: t.bossToggleTurbo,
      active: hud.turboKitchen,
      icon: <Flame className="h-4 w-4" />,
    },
    {
      action: 'toggle-stock',
      label: t.bossToggleInfiniteStock,
      active: hud.infiniteSupplies,
      icon: <Package className="h-4 w-4" />,
    },
    {
      action: 'toggle-double',
      label: t.bossToggleDoublePay,
      active: hud.doublePayoutMode,
      icon: <TrendingUp className="h-4 w-4" />,
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/92 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/50 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/25 bg-zinc-950 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/60 bg-amber-500/20 text-amber-300">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-amber-300">
                {t.bossModalTitle}
              </h2>
              <p className="text-xs text-zinc-400">{t.bossModalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          {!hud.bossMode ? (
            <>
              <div className="rounded-xl border border-amber-400/40 bg-zinc-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      {t.bossUnlockCostLabel}
                    </div>
                    <div className="font-mono-tabular mt-0.5 text-2xl font-black text-white">
                      {BOSS_UNLOCK_COST.toLocaleString()} SAR
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Balance
                    </div>
                    <div
                      className={`font-mono-tabular text-base font-extrabold ${
                        canAfford ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {hud.money.toLocaleString(undefined, { maximumFractionDigits: 0 })} SAR
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-amber-300">
                    <Zap className="h-4 w-4" />
                    <span>{t.bossPerkSpeedTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">{t.bossPerkSpeedDesc}</p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-amber-300">
                    <Sparkles className="h-4 w-4" />
                    <span>{t.bossPerkEverythingTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {t.bossPerkEverythingDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => {
                  onUnlockBoss();
                }}
                className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-black transition-colors ${
                  canAfford
                    ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                    : 'cursor-not-allowed border border-zinc-700 bg-zinc-800 text-zinc-400'
                }`}
              >
                <Crown className="h-4 w-4" />
                <span>{canAfford ? t.bossUnlockBtn : t.bossNeedMoney(needSar)}</span>
              </button>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 p-4">
                <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                  <Crown className="h-4 w-4" />
                  <span>{t.bossActiveBadge}</span>
                </div>
                <p className="mt-1 text-xs text-zinc-200">{t.bossActiveDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {toggleCards.map((item) => (
                  <button
                    key={item.action}
                    type="button"
                    onClick={() => onBossCommand(item.action)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors ${
                      item.active
                        ? 'border-amber-400 bg-amber-500/20 text-white'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-bold">
                      <span className={item.active ? 'text-amber-300' : 'text-zinc-400'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-black ${
                        item.active
                          ? 'bg-amber-400 text-zinc-950'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {item.active ? <Check className="h-3 w-3" /> : null}
                      {item.active ? 'ON' : 'OFF'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => onBossCommand('serve-all')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/20 px-3 py-3 text-xs font-extrabold text-emerald-200 transition-colors hover:bg-emerald-500/30"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.bossActionServeAll}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBossCommand('cook-all')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-orange-400/45 bg-orange-500/20 px-3 py-3 text-xs font-extrabold text-orange-200 transition-colors hover:bg-orange-500/30"
                >
                  <Flame className="h-4 w-4" />
                  <span>{t.bossActionCookAll}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBossCommand('hire-all')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/20 px-3 py-3 text-xs font-extrabold text-amber-200 transition-colors hover:bg-amber-500/30"
                >
                  <Users className="h-4 w-4" />
                  <span>{t.bossActionHireAll}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

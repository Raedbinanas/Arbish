import React, { useState } from 'react';
import {
  CloudSun,
  DollarSign,
  Feather,
  Flame,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import { GameHudSnapshot, StaffAdminActionId } from '../game/types';

interface StaffAdminModalProps {
  open: boolean;
  lang: Language;
  token: string | null;
  hud: GameHudSnapshot;
  onExecuteCommand: (action: StaffAdminActionId) => void;
  onRevoked: () => void;
  onClose: () => void;
}

export const StaffAdminModal: React.FC<StaffAdminModalProps> = ({
  open,
  lang,
  token,
  hud,
  onExecuteCommand,
  onRevoked,
  onClose,
}) => {
  const [busyAction, setBusyAction] = useState<StaffAdminActionId | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const runHelperAction = async (action: StaffAdminActionId) => {
    if (!token) {
      setError(t.staffAdminRevokedMsg);
      onRevoked();
      return;
    }
    setBusyAction(action);
    setError(null);
    try {
      const res = await fetch('/api/staff-admin/authorize-action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });
      if (res.status === 401 || res.status === 403) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || t.staffAdminRevokedMsg);
        if (res.status === 401) {
          onRevoked();
        }
        return;
      }
      if (!res.ok) {
        setError('Could not run command.');
        return;
      }
      onExecuteCommand(action);
    } catch {
      setError('Server connection error.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-emerald-500/35 bg-zinc-950 p-4 sm:p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-white">
                  {t.staffAdminTitle}
                </h2>
                <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  {t.staffAdminGrantedBadge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">{t.staffAdminSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Limited Scope Notice */}
        <div className="mt-3 rounded-xl border border-white/10 bg-zinc-900/75 px-3 py-2 text-[11px] text-zinc-300">
          {t.staffAdminSafeNote}
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Kitchen Helpers */}
        <div className="mt-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            {t.staffAdminKitchenGroup}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('add-100')}
              className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45 disabled:opacity-50 transition-colors"
            >
              <DollarSign className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>+100 SAR</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('max-stock')}
              className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <Package className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>Restock All</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('instant-cook')}
              className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <Flame className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              <span>Instant Cook</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('clean-burnt')}
              className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <span>Clean Burnt</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('spawn-customer')}
              className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>Spawn Guest</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('cycle-weather')}
              className="flex items-center gap-2 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <CloudSun className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span>Cycle Weather</span>
            </button>
          </div>
        </div>

        {/* Movement & Lighting */}
        <div className="mt-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            {t.staffAdminMovementGroup}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('toggle-fly')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                hud.flyMode
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <Feather className="h-3.5 w-3.5 shrink-0" />
              <span>Fly</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('toggle-speed')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                hud.speedBoost
                  ? 'border-yellow-400 bg-yellow-500/20 text-yellow-200'
                  : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>2x Speed</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('toggle-bright-lights')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                hud.brightLights
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <Sun className="h-3.5 w-3.5 shrink-0" />
              <span>Lights</span>
            </button>
          </div>
        </div>

        {/* Quick Teleports */}
        <div className="mt-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            {t.staffAdminTeleportGroup}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('tp-counter')}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>Counter</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('tp-grill')}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              <span>Grill</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runHelperAction('tp-plaza')}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span>Plaza</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

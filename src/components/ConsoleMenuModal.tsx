import React from 'react';
import {
  Award,
  BookOpen,
  Camera,
  Cast,
  Check,
  Coffee,
  Gamepad2,
  History,
  Home,
  Megaphone,
  Music,
  Package,
  Play,
  Radio,
  Shirt,
  SlidersHorizontal,
  Trophy,
  Tv,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatRiyal, Language, STATION_LABELS, UI_TEXT } from '../game/i18n';
import { GameHudSnapshot, IngredientId, StationId } from '../game/types';

interface ConsoleMenuModalProps {
  open: boolean;
  lang: Language;
  hud: GameHudSnapshot;
  muted: boolean;
  musicEnabled: boolean;
  consoleModeActive: boolean;
  onResume: () => void;
  onJumpStation: (station: StationId) => void;
  onAcceptNextOrder: () => void;
  onServeWalkIn: () => void;
  onDispatchNextOnline: () => void;
  onAddIngredient: (ing: IngredientId) => void;
  onPlateOrder: () => void;
  onToggleAfk: () => void;
  onToggleFreeCam: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleConsoleMode: () => void;
  onOpenSupplies: () => void;
  onOpenUniform: () => void;
  onOpenConsoleHub: () => void;
  onOpenController: () => void;
  onOpenCast: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onOpenLeaderboard: () => void;
  onOpenReport: () => void;
  onOpenAnnouncements: () => void;
  onOpenUpdates: () => void;
  onReturnLobby: () => void;
}

const STATIONS: StationId[] = [
  'counter',
  'grill',
  'fryer',
  'prep',
  'drinks',
  'storefront',
  'loft',
  'storage',
];

export const ConsoleMenuModal: React.FC<ConsoleMenuModalProps> = ({
  open,
  lang,
  hud,
  muted,
  musicEnabled,
  consoleModeActive,
  onResume,
  onJumpStation,
  onAcceptNextOrder,
  onServeWalkIn,
  onDispatchNextOnline,
  onAddIngredient,
  onPlateOrder,
  onToggleAfk,
  onToggleFreeCam,
  onToggleMute,
  onToggleMusic,
  onToggleConsoleMode,
  onOpenSupplies,
  onOpenUniform,
  onOpenConsoleHub,
  onOpenController,
  onOpenCast,
  onOpenSettings,
  onOpenGuide,
  onOpenLeaderboard,
  onOpenReport,
  onOpenAnnouncements,
  onOpenUpdates,
  onReturnLobby,
}) => {
  if (!open) return null;

  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];
  const stLabels = STATION_LABELS[lang];
  const isXbox = hud.controllerPromptStyle === 'xbox';
  const selectBadge = isXbox ? 'A' : '✕';
  const backBadge = isXbox ? 'B' : '○';

  return (
    <div
      data-gamepad-scope="console-pause-menu"
      className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/82 p-3 sm:p-5"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] space-y-4"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png"
              alt="My Shift at Arbish Bites"
              className="h-11 w-auto shrink-0 rounded-xl border border-white/15 object-contain shadow-md"
            />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {isAr ? 'My Shift at Arbish Bites · قائمة الكونسول' : 'My Shift at Arbish Bites · Console Menu'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono-tabular">
                <span>
                  {t.shift} #{hud.shiftNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-semibold">
                  {formatRiyal(hud.money, lang, 0)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {hud.controllerName
                    ? hud.controllerName
                    : isAr
                      ? 'وضع الكونسول والتلفاز'
                      : 'Console & TV Mode'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-500 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>{isAr ? 'متابعة اللعب' : 'Resume Shift'}</span>
            </button>
            <button
              type="button"
              onClick={onResume}
              aria-label={t.close}
              className="rounded-lg border border-white/12 bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Kitchen Station Warp */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            {isAr ? 'الانتقال السريع لمحطات المطبخ' : 'Instant Station Warp'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STATIONS.map((st) => {
              const active = hud.activeStation === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    onJumpStation(st);
                    onResume();
                  }}
                  className={`flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-red-400/60 bg-red-600 text-white'
                      : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {stLabels[st]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fast Order & Prep Actions (Great for Controller Players!) */}
        <div className="space-y-2 rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Utensils className="h-3.5 w-3.5" />
              <span>{isAr ? 'اختصارات الطلبات والتحضير' : 'Controller Kitchen Shortcuts'}</span>
            </span>
            <span className="text-[11px] text-zinc-400 font-mono-tabular">
              {hud.assembly.layers.length > 0
                ? `${t.board}: ${hud.assembly.layers.length}`
                : hud.heldLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                onAcceptNextOrder();
                onResume();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600/90 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{t.acceptNextBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onServeWalkIn();
                onResume();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-600/20 px-3 py-2 text-xs font-bold text-sky-200 hover:bg-sky-600/35"
            >
              <span>{t.serveGuestBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDispatchNextOnline();
                onResume();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-600/20 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-600/35"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>{t.dispatchRiderBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlateOrder();
                onResume();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              <span>{t.plateTray}</span>
            </button>
          </div>

          {/* Quick Prep Board Layer Buttons */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(
              [
                { id: 'bottom-bun', label: t.bottomBun },
                { id: 'cheese', label: t.cheese },
                { id: 'lettuce', label: t.lettuce },
                { id: 'tomato', label: t.tomato },
                { id: 'jalapeno', label: t.jalapeno },
                { id: 'classic-sauce', label: t.classicSauce },
                { id: 'cheese-sauce', label: t.cheeseSauce },
                { id: 'spicy-sauce', label: t.spicySauce },
                { id: 'top-bun', label: t.topBun },
              ] as Array<{ id: IngredientId; label: string }>
            ).map((ing) => (
              <button
                key={ing.id}
                type="button"
                onClick={() => onAddIngredient(ing.id)}
                className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-800 whitespace-nowrap"
              >
                + {ing.label}
              </button>
            ))}
          </div>
        </div>

        {/* Display, Audio & Mode Toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={onToggleConsoleMode}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              consoleModeActive
                ? 'border-sky-400/55 bg-sky-600/25 text-sky-200'
                : 'border-white/12 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Tv className="h-3.5 w-3.5" />
            <span>{isAr ? 'شاشة الكونسول' : 'TV HUD'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleAfk}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              hud.afkMode
                ? 'border-amber-400 bg-amber-500 text-zinc-950'
                : 'border-white/12 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Coffee className="h-3.5 w-3.5" />
            <span>{t.afkBtn}</span>
          </button>
          <button
            type="button"
            onClick={onToggleFreeCam}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              hud.freeCam
                ? 'border-sky-400 bg-sky-500 text-zinc-950'
                : 'border-white/12 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{t.freeCam}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              muted
                ? 'border-red-400/50 bg-red-950/40 text-red-200'
                : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{muted ? (isAr ? 'مكتوم' : 'Muted') : isAr ? 'الصوت' : 'Audio'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              musicEnabled && !muted
                ? 'border-emerald-400/45 bg-emerald-950/35 text-emerald-200'
                : 'border-white/12 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span>{isAr ? 'الموسيقى' : 'Music'}</span>
          </button>
        </div>

        {/* Modals & Screens */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenSupplies();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
          >
            <Package className="h-4 w-4 text-amber-400" />
            <span>{t.suppliesBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenUniform();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            <Shirt className="h-4 w-4 text-amber-300" />
            <span>{t.uniformBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenConsoleHub();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-600/20 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-600/30"
          >
            <Tv className="h-4 w-4 text-sky-300" />
            <span>{isAr ? 'تشغيل PS5 / Xbox مجاناً' : 'PS5 / Xbox Setup'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenController();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-blue-400/40 bg-blue-600/20 px-3 py-2.5 text-xs font-semibold text-blue-200 hover:bg-blue-600/30"
          >
            <Gamepad2 className="h-4 w-4 text-blue-300" />
            <span>{t.controllerBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenCast();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-600/15 px-3 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/25"
          >
            <Cast className="h-4 w-4 text-emerald-400" />
            <span>{t.castBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenSettings();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            <SlidersHorizontal className="h-4 w-4 text-sky-300" />
            <span>{t.settingsBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenGuide();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            <BookOpen className="h-4 w-4 text-red-400" />
            <span>{isAr ? 'دليل المطبخ والوصفات' : 'Kitchen Guide'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenLeaderboard();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-amber-200 hover:bg-zinc-800"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>{t.leaderboardBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenReport();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            <Award className="h-4 w-4 text-amber-300" />
            <span>{t.reportBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenAnnouncements();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-amber-200 hover:bg-zinc-800"
          >
            <Megaphone className="h-4 w-4 text-amber-300" />
            <span>{t.announceBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenUpdates();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-zinc-800"
          >
            <History className="h-4 w-4 text-sky-300" />
            <span>{t.updateLogBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onReturnLobby();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-900/50"
          >
            <Home className="h-4 w-4 text-red-400" />
            <span>{isAr ? 'العودة للشاشة الرئيسية' : 'Return to Lobby'}</span>
          </button>
        </div>

        {/* Controller Legend Footer */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-2.5 text-[11px] text-zinc-400">
          <span>
            <strong className="text-sky-300 font-mono-tabular">D-Pad / L-Stick</strong>{' '}
            {isAr ? 'تنقل' : 'Navigate'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-emerald-300 font-mono-tabular">{selectBadge}</strong>{' '}
            {isAr ? 'اختيار' : 'Select'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-rose-300 font-mono-tabular">{backBadge}</strong>{' '}
            {isAr ? 'رجوع / متابعة' : 'Resume'}
          </span>
        </div>
      </div>
    </div>
  );
};

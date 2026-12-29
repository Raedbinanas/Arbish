import React, { useState } from 'react';
import {
  Bell,
  Blocks,
  Camera,
  Car,
  Cast,
  Crosshair,
  Crown,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  Flame,
  Gamepad2,
  Gauge,
  Home,
  Keyboard,
  Languages,
  Lock,
  Mail,
  Moon,
  MousePointer,
  Music,
  Palette,
  RotateCcw,
  Shirt,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Tv,
  Users,
  Volume2,
  VolumeX,
  Bike,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { FESTIVAL_THEME_LABELS, Language, UI_TEXT } from '../game/i18n';
import { getLanguageMeta, isRtlLanguage } from '../game/languages';
import { getFestivalUiTheme } from '../game/festivalUi';
import {
  DEV_STUDIO_NAME,
  FESTIVAL_THEME_PRESETS,
  FestivalThemeId,
  GameSettings,
  GraphicsQualityMode,
  ShiftEndMode,
  STUDIO_LOGO_ASSET_URL,
  STUDIO_NAME,
  TouchControlsVisibilityMode,
  colorNumberToHex,
  getSheruThemePassStatus,
} from '../game/types';
import { FestivalBadge } from './FestivalDecorations';

type SettingsTabId = 'audio' | 'graphics' | 'controls' | 'hud';

interface SettingsModalProps {
  open: boolean;
  lang: Language;
  masterVolume: number;
  muted: boolean;
  musicEnabled: boolean;
  kitchenAmbienceEnabled: boolean;
  uniformColor: number;
  graphicsQuality: GraphicsQualityMode;
  gameSettings: GameSettings;
  showGmail?: boolean;
  sheruDeparted?: boolean;
  onChangeMasterVolume: (vol: number) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleKitchenAmbience: () => void;
  onChangeGraphicsQuality: (mode: GraphicsQualityMode) => void;
  onChangeGameSettings: (next: GameSettings) => void;
  onResetGameSettings: () => void;
  onChangeLang: (next: Language) => void;
  onOpenLanguagePicker: () => void;
  onOpenUniform: () => void;
  onOpenCarCustomize?: () => void;
  onOpenBikeCustomize?: () => void;
  onOpenController: () => void;
  onOpenCast: () => void;
  onOpenFriends?: () => void;
  onOpenConsoleHub?: () => void;
  onOpenGmail: () => void;
  onClose: () => void;
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  isAr: boolean;
  label: string;
  accent?: 'emerald' | 'sky' | 'amber';
  onToggle: () => void;
}> = ({ checked, isAr, label, accent = 'emerald', onToggle }) => {
  const activeCls =
    accent === 'sky'
      ? 'border-sky-400 bg-sky-500'
      : accent === 'amber'
        ? 'border-amber-400 bg-amber-500'
        : 'border-emerald-400 bg-emerald-500';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
        checked ? activeCls : 'border-white/15 bg-zinc-800'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked
            ? isAr
              ? '-translate-x-5'
              : 'translate-x-5'
            : isAr
              ? '-translate-x-1'
              : 'translate-x-1'
        }`}
      />
    </button>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  lang,
  masterVolume,
  muted,
  musicEnabled,
  kitchenAmbienceEnabled,
  uniformColor,
  graphicsQuality,
  gameSettings,
  showGmail = false,
  sheruDeparted = false,
  onChangeMasterVolume,
  onToggleMute,
  onToggleMusic,
  onToggleKitchenAmbience,
  onChangeGraphicsQuality,
  onChangeGameSettings,
  onResetGameSettings,
  onChangeLang,
  onOpenLanguagePicker,
  onOpenUniform,
  onOpenCarCustomize,
  onOpenBikeCustomize,
  onOpenController,
  onOpenCast,
  onOpenFriends,
  onOpenConsoleHub,
  onOpenGmail,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTabId>('audio');

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isAr = isRtlLanguage(lang);
  const activeLangMeta = getLanguageMeta(lang);
  const fest = getFestivalUiTheme(gameSettings.festivalTheme);
  const volumePct = Math.round(masterVolume * 100);
  const sensLabel = `${gameSettings.mouseSensitivity.toFixed(2)}x`;

  const updateSetting = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    onChangeGameSettings({
      ...gameSettings,
      [key]: value,
    });
  };

  const tabs: Array<{ id: SettingsTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'audio', label: t.settingsTabAudio, icon: Volume2 },
    { id: 'graphics', label: t.settingsTabGraphics, icon: Sparkles },
    { id: 'controls', label: t.settingsTabControls, icon: MousePointer },
    { id: 'hud', label: t.settingsTabHud, icon: Keyboard },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/88 p-3 sm:p-4">
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className={`w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 transition-colors ${fest.modalSurfaceClass}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${fest.badgeClass}`}>
              <SlidersHorizontal className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-white">{t.settingsTitle}</h2>
                <FestivalBadge theme={gameSettings.festivalTheme} lang={lang} compact />
              </div>
              <p className="text-xs text-zinc-400">{t.settingsSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className={`mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl border p-1 ${fest.cardSurfaceClass}`}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? fest.activeTabClass
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="mt-4 space-y-3">
          {activeTab === 'audio' && (
            <>
              {/* Master Volume Slider + Mute All */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {muted ? (
                      <VolumeX className="h-4 w-4 text-red-400 shrink-0" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-bold text-white">{t.masterVolumeLabel}</div>
                      <div className="text-[11px] text-zinc-400">
                        {muted ? (isAr ? 'الصوت مكتوم بالكامل' : 'Audio muted') : `${volumePct}%`}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={!muted}
                    onClick={onToggleMute}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      muted
                        ? 'border border-red-500/45 bg-red-600/20 text-red-200 hover:bg-red-600/30'
                        : 'border border-emerald-500/40 bg-emerald-600/20 text-emerald-200 hover:bg-emerald-600/30'
                    }`}
                  >
                    {muted
                      ? isAr
                        ? 'إلغاء الكتم'
                        : 'Unmute All'
                      : isAr
                        ? 'الصوت مفعل'
                        : 'Audio ON'}
                  </button>
                </div>

                <div className="flex items-center gap-3" dir="ltr">
                  <VolumeX className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={2}
                    value={volumePct}
                    aria-label={t.masterVolumeLabel}
                    onChange={(e) => onChangeMasterVolume(Number(e.target.value) / 100)}
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-red-500"
                  />
                  <span className="w-10 text-right font-mono-tabular text-xs font-semibold text-zinc-200">
                    {volumePct}%
                  </span>
                </div>
              </div>

              {/* Background Music Toggle */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-300 shrink-0">
                    <Music className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{t.musicLabel}</div>
                    <div className="text-[11px] text-zinc-400">
                      {musicEnabled ? t.musicOn : t.musicOff}
                    </div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={musicEnabled}
                  isAr={isAr}
                  label={t.musicLabel}
                  accent="sky"
                  onToggle={onToggleMusic}
                />
              </div>

              {/* Kitchen Ambience Toggle */}
              <div
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  kitchenAmbienceEnabled
                    ? 'border-amber-400/40 bg-amber-500/[0.07]'
                    : 'border-white/10 bg-zinc-900/90'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
                    <Flame className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.kitchenAmbienceLabel}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          kitchenAmbienceEnabled
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {kitchenAmbienceEnabled ? (isAr ? 'مفعل' : 'ON') : isAr ? 'مكتوم' : 'MUTED'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.kitchenAmbienceDesc}
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={kitchenAmbienceEnabled}
                  isAr={isAr}
                  label={t.kitchenAmbienceLabel}
                  onToggle={onToggleKitchenAmbience}
                />
              </div>

              {/* Dedicated Sound Effects Toggle & Volume Slider */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shrink-0">
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{t.sfxLabel}</span>
                        <span className="font-mono-tabular text-[11px] font-semibold text-emerald-300">
                          {gameSettings.sfxEnabled
                            ? `${Math.round(gameSettings.sfxVolume * 100)}%`
                            : isAr
                              ? 'مكتوم'
                              : 'OFF'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">{t.sfxDesc}</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={gameSettings.sfxEnabled}
                    isAr={isAr}
                    label={t.sfxLabel}
                    onToggle={() => updateSetting('sfxEnabled', !gameSettings.sfxEnabled)}
                  />
                </div>

                <div className="border-t border-white/10 pt-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-zinc-300">
                      {t.sfxVolumeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.setSfxEnabled(true);
                        soundEngine.setSfxVolume(gameSettings.sfxVolume);
                        soundEngine.setChimePitch(gameSettings.chimePitch);
                        if (!gameSettings.sfxEnabled) {
                          updateSetting('sfxEnabled', true);
                        }
                        soundEngine.playOrderAccept();
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{t.testSoundBtn}</span>
                    </button>
                  </div>
                  <div
                    className={`flex items-center gap-3 transition-opacity ${
                      gameSettings.sfxEnabled ? 'opacity-100' : 'opacity-45'
                    }`}
                    dir="ltr"
                  >
                    <VolumeX className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={Math.round(gameSettings.sfxVolume * 100)}
                      aria-label={t.sfxVolumeLabel}
                      onChange={(e) => {
                        const nextVol = Number(e.target.value) / 100;
                        soundEngine.setSfxVolume(nextVol);
                        updateSetting('sfxVolume', nextVol);
                      }}
                      className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-500"
                    />
                    <span className="w-10 text-right font-mono-tabular text-xs font-semibold text-zinc-200">
                      {Math.round(gameSettings.sfxVolume * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Kitchen Sizzles & Bell Chimes Pitch Customization Panel */}
              <div className="rounded-xl border border-amber-400/25 bg-zinc-900/95 p-3.5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
                      <SlidersHorizontal className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{t.pitchPanelTitle}</div>
                      <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                        {t.pitchPanelDesc}
                      </p>
                    </div>
                  </div>
                  {(Math.abs(gameSettings.sizzlePitch - 1) > 0.01 ||
                    Math.abs(gameSettings.chimePitch - 1) > 0.01) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.setSizzlePitch(1);
                        soundEngine.setChimePitch(1);
                        onChangeGameSettings({
                          ...gameSettings,
                          sizzlePitch: 1.0,
                          chimePitch: 1.0,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors shrink-0"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>1.00x</span>
                    </button>
                  )}
                </div>

                {/* Kitchen Sizzle Pitch */}
                <div className="rounded-lg border border-white/8 bg-zinc-950/70 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span className="text-xs font-semibold text-white">{t.sizzlePitchLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-amber-300">
                        {gameSettings.sizzlePitch.toFixed(2)}x
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.setSfxEnabled(true);
                          soundEngine.setSfxVolume(gameSettings.sfxVolume);
                          soundEngine.setSizzlePitch(gameSettings.sizzlePitch);
                          if (!gameSettings.sfxEnabled) {
                            updateSetting('sfxEnabled', true);
                          }
                          soundEngine.playSizzle(0.95);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
                      >
                        <Flame className="h-3 w-3" />
                        <span>{t.testSoundBtn}</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { val: 0.75, label: `${t.pitchLowPreset} (0.75x)` },
                        { val: 1.0, label: `${t.pitchNormalPreset} (1.00x)` },
                        { val: 1.3, label: `${t.pitchHighPreset} (1.30x)` },
                      ] as const
                    ).map((preset) => {
                      const active = Math.abs(gameSettings.sizzlePitch - preset.val) < 0.02;
                      return (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.setSizzlePitch(preset.val);
                            updateSetting('sizzlePitch', preset.val);
                            soundEngine.playSizzle(0.9);
                          }}
                          className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-500 text-zinc-950'
                              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3" dir="ltr">
                    <span className="font-mono-tabular text-[10px] text-zinc-500">0.60x</span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.5}
                      step={0.05}
                      value={gameSettings.sizzlePitch}
                      aria-label={t.sizzlePitchLabel}
                      onChange={(e) => {
                        const nextPitch = Number(e.target.value);
                        soundEngine.setSizzlePitch(nextPitch);
                        updateSetting('sizzlePitch', nextPitch);
                      }}
                      className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
                    />
                    <span className="font-mono-tabular text-[10px] text-zinc-500">1.50x</span>
                  </div>
                </div>

                {/* Bell Chime Pitch */}
                <div className="rounded-lg border border-white/8 bg-zinc-950/70 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bell className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                      <span className="text-xs font-semibold text-white">{t.chimePitchLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-sky-300">
                        {gameSettings.chimePitch.toFixed(2)}x
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.setSfxEnabled(true);
                          soundEngine.setSfxVolume(gameSettings.sfxVolume);
                          soundEngine.setChimePitch(gameSettings.chimePitch);
                          if (!gameSettings.sfxEnabled) {
                            updateSetting('sfxEnabled', true);
                          }
                          soundEngine.playDoorChime();
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
                      >
                        <Bell className="h-3 w-3" />
                        <span>{t.testSoundBtn}</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { val: 0.75, label: `${t.pitchLowPreset} (0.75x)` },
                        { val: 1.0, label: `${t.pitchNormalPreset} (1.00x)` },
                        { val: 1.3, label: `${t.pitchHighPreset} (1.30x)` },
                      ] as const
                    ).map((preset) => {
                      const active = Math.abs(gameSettings.chimePitch - preset.val) < 0.02;
                      return (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.setChimePitch(preset.val);
                            updateSetting('chimePitch', preset.val);
                            soundEngine.playReadyDing(0.9);
                          }}
                          className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                            active
                              ? 'border-sky-400 bg-sky-500 text-zinc-950'
                              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3" dir="ltr">
                    <span className="font-mono-tabular text-[10px] text-zinc-500">0.60x</span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.5}
                      step={0.05}
                      value={gameSettings.chimePitch}
                      aria-label={t.chimePitchLabel}
                      onChange={(e) => {
                        const nextPitch = Number(e.target.value);
                        soundEngine.setChimePitch(nextPitch);
                        updateSetting('chimePitch', nextPitch);
                      }}
                      className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-sky-500"
                    />
                    <span className="font-mono-tabular text-[10px] text-zinc-500">1.50x</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'graphics' && (
            <>
              {/* Roblox Version Link */}
              <div className="rounded-xl border border-sky-400/30 bg-zinc-900/95 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-500/15 text-sky-300 shrink-0">
                    <Blocks className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-white">{t.robloxLinkLabel}</span>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.robloxLinkDesc}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/roblox"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{t.robloxOpenLinkBtn}</span>
                  </a>
                  <a
                    href="/api/download/roblox-place"
                    download="My Shift at Arbish Bites.rbxlx"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t.robloxDownloadPlaceBtn}</span>
                  </a>
                </div>
              </div>

              {/* Game Look & Festival Theme Selector */}
              <div className="rounded-xl border border-amber-400/25 bg-zinc-900/95 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
                    <Palette className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.festivalThemeLabel}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.festivalThemeDesc}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {(() => {
                    const sheruPass = getSheruThemePassStatus();
                    return FESTIVAL_THEME_PRESETS.map((preset) => {
                      const active = gameSettings.festivalTheme === preset.id;
                      const isSheruPreset = preset.id === 'sheru';
                      const sheruExpired = isSheruPreset && (sheruDeparted || sheruPass.status === 'expired');
                      const copy = FESTIVAL_THEME_LABELS[lang][preset.id];
                      const subTag = isSheruPreset
                        ? sheruDeparted
                          ? t.sheruThemeDepartedTag
                          : sheruPass.status === 'expired'
                            ? t.sheruThemeExpiredTag
                            : sheruPass.status === 'active'
                              ? t.sheruThemeRemainingTag(
                                  Math.floor(sheruPass.remainingMs / 3600000),
                                  Math.max(1, Math.floor((sheruPass.remainingMs % 3600000) / 60000))
                                )
                              : t.sheruThemeOneDayTag
                        : copy.tag;
                      const ThemeIcon =
                        preset.id === 'sheru'
                          ? sheruExpired
                            ? Lock
                            : Crown
                          : preset.id === 'eid'
                            ? Sparkles
                            : preset.id === 'ramadan'
                              ? Moon
                              : Sun;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={sheruExpired}
                          onClick={() => {
                            if (sheruExpired) return;
                            updateSetting('festivalTheme', preset.id as FestivalThemeId);
                          }}
                          className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-start transition-colors ${
                            sheruExpired
                              ? 'cursor-not-allowed border-white/5 bg-zinc-950/45 text-zinc-500 opacity-60'
                              : active
                                ? 'border-white/50 bg-zinc-800 text-white shadow'
                                : 'border-white/10 bg-zinc-950/85 text-zinc-300 hover:border-white/25 hover:bg-zinc-800/70'
                          }`}
                        >
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15"
                            style={{
                              backgroundColor: sheruExpired ? '#27272a' : `${preset.accentHex}26`,
                              color: sheruExpired ? '#71717a' : preset.accentHex,
                            }}
                          >
                            <ThemeIcon className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-bold text-white">
                              {copy.name}
                            </span>
                            <span
                              className={`block truncate text-[10px] ${
                                isSheruPreset && sheruPass.status === 'active'
                                  ? 'font-semibold text-amber-300'
                                  : isSheruPreset && sheruExpired
                                    ? 'text-red-400/80'
                                    : 'text-zinc-400'
                              }`}
                            >
                              {subTag}
                            </span>
                          </span>
                          {active && !sheruExpired && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: preset.accentHex }}
                            />
                          )}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Graphics Quality Selector */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shrink-0">
                    <Gauge className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.graphicsQualityLabel}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.graphicsQualityDesc}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'performance', label: t.graphicsPerf },
                      { id: 'balanced', label: t.graphicsBalanced },
                      { id: 'high', label: t.graphicsHigh },
                    ] as const
                  ).map((opt) => {
                    const active = graphicsQuality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeGraphicsQuality(opt.id)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-emerald-400 bg-emerald-500 text-zinc-950 shadow'
                            : 'border-white/10 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GTA 6 Cinematic Post FX */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.cinematicPostFxLabel}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.cinematicPostFxDesc}
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={gameSettings.cinematicPostFx}
                  isAr={isAr}
                  label={t.cinematicPostFxLabel}
                  accent="amber"
                  onToggle={() => updateSetting('cinematicPostFx', !gameSettings.cinematicPostFx)}
                />
              </div>

              {/* Wet Road Reflections */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-500/15 text-sky-300 shrink-0">
                    <Droplets className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.wetRoadReflectionsLabel}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.wetRoadReflectionsDesc}
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={gameSettings.wetRoadReflections}
                  isAr={isAr}
                  label={t.wetRoadReflectionsLabel}
                  accent="sky"
                  onToggle={() =>
                    updateSetting('wetRoadReflections', !gameSettings.wetRoadReflections)
                  }
                />
              </div>

              {/* Base FOV Slider */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-sky-400 shrink-0" />
                    <span className="text-xs font-bold text-white">{t.cameraBaseFovLabel}</span>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-sky-300">
                    {gameSettings.cameraBaseFov}°
                  </span>
                </div>
                <div className="flex items-center gap-3" dir="ltr">
                  <span className="font-mono-tabular text-[11px] text-zinc-500">48°</span>
                  <input
                    type="range"
                    min={48}
                    max={84}
                    step={2}
                    value={gameSettings.cameraBaseFov}
                    aria-label={t.cameraBaseFovLabel}
                    onChange={(e) => updateSetting('cameraBaseFov', Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-sky-500"
                  />
                  <span className="font-mono-tabular text-[11px] text-zinc-500">84°</span>
                </div>
              </div>

              {/* Light Level & Brightness */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
                      <Sun className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{t.lightLevelLabel}</div>
                      <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                        {t.lightLevelDesc}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-amber-300 shrink-0">
                    {Math.round(gameSettings.lightLevel * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { val: 0.65, label: t.lightLevelDim },
                      { val: 1.0, label: t.lightLevelNormal },
                      { val: 1.45, label: t.lightLevelBright },
                    ] as const
                  ).map((preset) => {
                    const active = Math.abs(gameSettings.lightLevel - preset.val) < 0.03;
                    return (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => updateSetting('lightLevel', preset.val)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-amber-400 bg-amber-500 text-zinc-950 shadow'
                            : 'border-white/10 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3" dir="ltr">
                  <span className="font-mono-tabular text-[11px] text-zinc-500">50%</span>
                  <input
                    type="range"
                    min={0.5}
                    max={1.8}
                    step={0.05}
                    value={gameSettings.lightLevel}
                    aria-label={t.lightLevelLabel}
                    onChange={(e) => updateSetting('lightLevel', Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
                  />
                  <span className="font-mono-tabular text-[11px] text-zinc-500">180%</span>
                </div>
              </div>

              {/* Show FPS Counter */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shrink-0">
                    <Gauge className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.showFpsCounterLabel}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {t.showFpsCounterDesc}
                    </p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={gameSettings.showFpsCounter}
                  isAr={isAr}
                  label={t.showFpsCounterLabel}
                  onToggle={() => updateSetting('showFpsCounter', !gameSettings.showFpsCounter)}
                />
              </div>
            </>
          )}

          {activeTab === 'controls' && (
            <>
              {/* Mouse Look Sensitivity */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MousePointer className="h-4 w-4 text-sky-400 shrink-0" />
                    <span className="text-xs font-bold text-white">{t.mouseSensitivityLabel}</span>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-sky-300">
                    {sensLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3" dir="ltr">
                  <span className="font-mono-tabular text-[11px] text-zinc-500">0.4x</span>
                  <input
                    type="range"
                    min={0.4}
                    max={2.5}
                    step={0.05}
                    value={gameSettings.mouseSensitivity}
                    aria-label={t.mouseSensitivityLabel}
                    onChange={(e) => updateSetting('mouseSensitivity', Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-sky-500"
                  />
                  <span className="font-mono-tabular text-[11px] text-zinc-500">2.5x</span>
                </div>
              </div>

              {/* Default Camera View (1st vs 3rd Person GTA 6) */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Camera className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="text-xs font-bold text-white">{t.defaultThirdPersonLabel}</span>
                </div>
                <div className="inline-flex items-center rounded-lg border border-white/12 bg-zinc-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => updateSetting('defaultThirdPerson', false)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      !gameSettings.defaultThirdPerson
                        ? 'bg-sky-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {t.cameraFirstPerson}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSetting('defaultThirdPerson', true)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      gameSettings.defaultThirdPerson
                        ? 'bg-amber-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {t.cameraThirdPerson}
                  </button>
                </div>
              </div>

              {/* Invert Mouse Y + Head Bob + Auto Sprint Hold W */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <span className="text-xs font-bold text-white">{t.invertMouseYLabel}</span>
                <ToggleSwitch
                  checked={gameSettings.invertMouseY}
                  isAr={isAr}
                  label={t.invertMouseYLabel}
                  accent="sky"
                  onToggle={() => updateSetting('invertMouseY', !gameSettings.invertMouseY)}
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">{t.cameraHeadBobLabel}</div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{t.cameraHeadBobDesc}</p>
                </div>
                <ToggleSwitch
                  checked={gameSettings.cameraHeadBob}
                  isAr={isAr}
                  label={t.cameraHeadBobLabel}
                  onToggle={() => updateSetting('cameraHeadBob', !gameSettings.cameraHeadBob)}
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-start gap-2 min-w-0">
                  <Zap className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.autoSprintHoldWLabel}</div>
                    <p className="mt-0.5 text-[11px] text-zinc-400">{t.autoSprintHoldWDesc}</p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={gameSettings.autoSprintHoldW}
                  isAr={isAr}
                  label={t.autoSprintHoldWLabel}
                  onToggle={() => updateSetting('autoSprintHoldW', !gameSettings.autoSprintHoldW)}
                />
              </div>

              {/* Sprint Mode & Crouch Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-3">
                  <span className="text-xs font-bold text-white">{t.sprintModeLabel}</span>
                  <div className="inline-flex rounded-lg border border-white/12 bg-zinc-950 p-0.5">
                    <button
                      type="button"
                      onClick={() => updateSetting('sprintHoldMode', false)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        !gameSettings.sprintHoldMode
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {t.inputToggleMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSetting('sprintHoldMode', true)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        gameSettings.sprintHoldMode
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {t.inputHoldMode}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-3">
                  <span className="text-xs font-bold text-white">{t.crouchModeLabel}</span>
                  <div className="inline-flex rounded-lg border border-white/12 bg-zinc-950 p-0.5">
                    <button
                      type="button"
                      onClick={() => updateSetting('crouchHoldMode', false)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        !gameSettings.crouchHoldMode
                          ? 'bg-amber-500 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {t.inputToggleMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSetting('crouchHoldMode', true)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        gameSettings.crouchHoldMode
                          ? 'bg-amber-500 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {t.inputHoldMode}
                    </button>
                  </div>
                </div>
              </div>

              {/* On-Screen Touch Pad Visibility */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-bold text-white">{t.touchControlsModeLabel}</span>
                </div>
                <div className="inline-flex rounded-lg border border-white/12 bg-zinc-950 p-0.5">
                  {(
                    [
                      { id: 'auto', label: t.touchAutoMode },
                      { id: 'always', label: t.touchAlwaysMode },
                      { id: 'hidden', label: t.touchHiddenMode },
                    ] as Array<{ id: TouchControlsVisibilityMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSetting('touchControlsMode', opt.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        gameSettings.touchControlsMode === opt.id
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shift Completion Mode: Drive Home & Sleep vs End Normally */}
              <div className="rounded-xl border border-sky-400/30 bg-zinc-900/90 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Home className="mt-0.5 h-4 w-4 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{t.shiftEndModeLabel}</div>
                    <p className="mt-0.5 text-[11px] text-zinc-400">{t.shiftEndModeDesc}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'drive-home',
                        title: t.shiftEndModeDriveHome,
                        desc: t.shiftEndModeDriveHomeDesc,
                      },
                      {
                        id: 'normal',
                        title: t.shiftEndModeNormal,
                        desc: t.shiftEndModeNormalDesc,
                      },
                    ] as Array<{ id: ShiftEndMode; title: string; desc: string }>
                  ).map((opt) => {
                    const active = (gameSettings.shiftEndMode ?? 'drive-home') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting('shiftEndMode', opt.id)}
                        className={`rounded-lg border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-white/10 bg-zinc-950/80 text-zinc-300 hover:bg-zinc-800/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span>{opt.title}</span>
                          {active && <span className="text-[10px] text-sky-300">●</span>}
                        </div>
                        <p className="mt-1 text-[10px] text-zinc-400 leading-snug">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Controller Settings Modal Shortcut */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenController();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-blue-400/35 bg-blue-950/35 px-3.5 py-2.5 text-xs font-semibold text-blue-200 hover:bg-blue-900/45 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-blue-400" />
                  <span>{t.controllerModalTitle}</span>
                </span>
                <span className="text-[11px] text-blue-300">{t.controllerBtn} →</span>
              </button>
            </>
          )}

          {activeTab === 'hud' && (
            <>
              {/* Language Selector (105+ Languages) */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Languages className="h-4 w-4 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white">{t.languageOptionLabel}</div>
                    <div data-no-translate="true" className="text-[11px] text-sky-300">
                      {activeLangMeta.nativeName} ({activeLangMeta.name})
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center rounded-lg border border-white/12 bg-zinc-950 p-0.5">
                    <button
                      type="button"
                      onClick={() => onChangeLang('en')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        lang === 'en' ? 'bg-sky-500 text-zinc-950' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLang('ar')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        lang === 'ar' ? 'bg-sky-500 text-zinc-950' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      العربية
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLanguagePicker();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30 transition-colors whitespace-nowrap"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>All 105+ Languages</span>
                  </button>
                </div>
              </div>

              {/* Crosshair & Toast Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                  <div className="flex items-center gap-2">
                    <Crosshair className="h-4 w-4 text-amber-300 shrink-0" />
                    <span className="text-xs font-bold text-white">{t.showCrosshairLabel}</span>
                  </div>
                  <ToggleSwitch
                    checked={gameSettings.showCrosshair}
                    isAr={isAr}
                    label={t.showCrosshairLabel}
                    accent="amber"
                    onToggle={() => updateSetting('showCrosshair', !gameSettings.showCrosshair)}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-emerald-300 shrink-0" />
                    <span className="text-xs font-bold text-white">{t.showToastPopupsLabel}</span>
                  </div>
                  <ToggleSwitch
                    checked={gameSettings.showToastPopups}
                    isAr={isAr}
                    label={t.showToastPopupsLabel}
                    onToggle={() => updateSetting('showToastPopups', !gameSettings.showToastPopups)}
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between gap-2 rounded-xl border border-sky-400/25 bg-sky-950/25 p-3.5">
                  <div className="min-w-0 flex items-center gap-2">
                    <Users className="h-4 w-4 text-sky-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{t.allowFriendInvitesLabel}</div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr
                          ? 'اسمح للأصدقاء بإرسال دعوات لك أثناء اللعب الفردي أو البارتي'
                          : 'Let friends invite you while playing solo or in a party'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onOpenFriends && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenFriends();
                        }}
                        className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/25"
                      >
                        {t.friendsBtn}
                      </button>
                    )}
                    <ToggleSwitch
                      checked={gameSettings.allowFriendInvites ?? true}
                      isAr={isAr}
                      label={t.allowFriendInvitesLabel}
                      accent="sky"
                      onToggle={() =>
                        updateSetting('allowFriendInvites', !(gameSettings.allowFriendInvites ?? true))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Quick Shortcuts: Uniform, Controller, Cast TV, Console, Gmail */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUniform();
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/12 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Shirt className="h-4 w-4 text-amber-300" />
                    <span>{t.uniformBtn}</span>
                  </span>
                  <span
                    className="h-3 w-3 rounded-full border border-white/40"
                    style={{ backgroundColor: colorNumberToHex(uniformColor) }}
                  />
                </button>

                {onOpenCarCustomize && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCarCustomize();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-950/35 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-900/45 transition-colors"
                  >
                    <Car className="h-4 w-4 text-sky-400" />
                    <span>{t.carBtn}</span>
                  </button>
                )}

                {onOpenBikeCustomize && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBikeCustomize();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/35 px-3 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45 transition-colors"
                  >
                    <Bike className="h-4 w-4 text-emerald-400" />
                    <span>{t.bikeBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCast();
                  }}
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/35 px-3 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/45 transition-colors"
                >
                  <Cast className="h-4 w-4 text-emerald-400" />
                  <span>{t.castBtn}</span>
                </button>

                {onOpenConsoleHub && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenConsoleHub();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
                  >
                    <Tv className="h-4 w-4 text-sky-300" />
                    <span>{isAr ? 'PS5 / Xbox (مجاني)' : 'PS5 / Xbox (Free)'}</span>
                  </button>
                )}

                {showGmail && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGmail();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/30 px-3 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/40 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-rose-400" />
                    <span>{t.gmailBtn}</span>
                  </button>
                )}
              </div>

              {/* GTA 6 & Kitchen Shortcuts Quick Reference */}
              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Keyboard className="h-4 w-4" />
                  <span>{t.quickReferenceTitle}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-zinc-300">
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-amber-300">O</kbd>{' '}
                    {t.thirdPersonCamBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-amber-300">U</kbd>{' '}
                    {t.flashlightBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-amber-300">`</kbd>{' '}
                    {t.cruiseWalkBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-amber-300">G</kbd>{' '}
                    {t.emoteBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-emerald-300">J</kbd>{' '}
                    {t.acceptNextKeyBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-emerald-300">Y</kbd>{' '}
                    {t.serveDispatchKeyBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-sky-300">Tab</kbd>{' '}
                    {t.smartStationBtn}
                  </div>
                  <div>
                    <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-tabular text-sky-300">M</kbd>{' '}
                    {t.muteKeyBtn}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onResetGameSettings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.resetSettingsDefaults}</span>
          </button>
          <div
            data-no-translate="true"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
          >
            <img
              src={STUDIO_LOGO_ASSET_URL}
              alt={STUDIO_NAME}
              className="h-4 w-4 rounded bg-white object-contain p-0.5 shrink-0"
            />
            <span className="font-bold text-red-400">{STUDIO_NAME}</span>
            <span className="text-zinc-500">·</span>
            <span className="text-amber-300">Dev: {DEV_STUDIO_NAME}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg px-5 py-2 text-xs font-semibold transition-colors ${fest.primaryButtonClass}`}
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

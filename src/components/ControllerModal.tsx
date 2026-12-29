import React, { useEffect, useState } from 'react';
import {
  Check,
  Gamepad2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import {
  GAMEPAD_CONTROL_MAPPINGS,
  GamepadButtonBindingDoc,
  detectControllerBrand,
  getGamepadButtonLabel,
  listConnectedControllers,
  resolvePromptStyle,
} from '../game/controller';
import { Language, UI_TEXT } from '../game/i18n';
import {
  ConnectedControllerInfo,
  ControllerSettings,
  DEFAULT_CONTROLLER_SETTINGS,
  GamepadLayoutPreset,
  GamepadPromptStyle,
} from '../game/types';

interface ControllerModalProps {
  open: boolean;
  lang: Language;
  settings: ControllerSettings;
  onChangeSettings: (next: ControllerSettings) => void;
  onTestRumble: () => void;
  onOpenConsoleHub?: () => void;
  onClose: () => void;
}

interface LiveGamepadSample {
  controllers: ConnectedControllerInfo[];
  leftStick: { x: number; y: number };
  rightStick: { x: number; y: number };
  l2: number;
  r2: number;
  pressedButtons: number[];
}

export const ControllerModal: React.FC<ControllerModalProps> = ({
  open,
  lang,
  settings,
  onChangeSettings,
  onTestRumble,
  onOpenConsoleHub,
  onClose,
}) => {
  const [live, setLive] = useState<LiveGamepadSample>({
    controllers: [],
    leftStick: { x: 0, y: 0 },
    rightStick: { x: 0, y: 0 },
    l2: 0,
    r2: 0,
    pressedButtons: [],
  });

  useEffect(() => {
    if (!open) return;
    let rafId = 0;

    const sample = () => {
      const controllers = listConnectedControllers();
      let lx = 0;
      let ly = 0;
      let rx = 0;
      let ry = 0;
      let l2 = 0;
      let r2 = 0;
      const pressedSet = new Set<number>();

      if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
        const pads = navigator.getGamepads();
        if (pads) {
          for (let i = 0; i < pads.length; i++) {
            const gp = pads[i];
            if (!gp || !gp.connected) continue;
            if (Math.abs(gp.axes[0] ?? 0) > Math.abs(lx)) lx = gp.axes[0] ?? 0;
            if (Math.abs(gp.axes[1] ?? 0) > Math.abs(ly)) ly = gp.axes[1] ?? 0;
            if (Math.abs(gp.axes[2] ?? 0) > Math.abs(rx)) rx = gp.axes[2] ?? 0;
            if (Math.abs(gp.axes[3] ?? 0) > Math.abs(ry)) ry = gp.axes[3] ?? 0;
            l2 = Math.max(l2, gp.buttons[6]?.value ?? (gp.buttons[6]?.pressed ? 1 : 0));
            r2 = Math.max(r2, gp.buttons[7]?.value ?? (gp.buttons[7]?.pressed ? 1 : 0));
            for (let b = 0; b < gp.buttons.length; b++) {
              if (gp.buttons[b]?.pressed) pressedSet.add(b);
            }
          }
        }
      }

      setLive({
        controllers,
        leftStick: { x: lx, y: ly },
        rightStick: { x: rx, y: ry },
        l2,
        r2,
        pressedButtons: Array.from(pressedSet).sort((a, b) => a - b),
      });

      rafId = window.requestAnimationFrame(sample);
    };

    rafId = window.requestAnimationFrame(sample);
    return () => window.cancelAnimationFrame(rafId);
  }, [open]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const resolvedStyle = resolvePromptStyle(settings.promptStyle, live.controllers);

  const actionLabelMap: Record<GamepadButtonBindingDoc['actionKey'], string> = {
    interact: t.controllerActInteract,
    jump: t.controllerActJump,
    crouch: t.controllerActCrouch,
    plateOrDrop: t.controllerActPlateOrDrop,
    prevStation: t.controllerActNextStation,
    nextStation: t.controllerActNextStation,
    zoom: t.controllerActZoom,
    sprint: t.controllerActSprint,
    turn180: t.controllerActTurn180,
    acceptOrder: t.controllerActAcceptOrder,
    dispatchOrder: t.controllerActDispatchOrder,
    plateOrder: t.controllerActPlateOrder,
    supplies: t.controllerActSupplies,
    guide: t.controllerActGuide,
    freeCam: t.controllerActFreeCam,
    resetCam: t.controllerActDispatchOrder,
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-600/20 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.28)]">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {t.controllerModalTitle}
              </h2>
              <p className="text-xs text-zinc-400">{t.controllerModalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg border border-white/10 bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Master Enable Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-zinc-900/90 p-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{t.controllerMasterLabel}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  settings.enabled
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                    : 'bg-zinc-800 text-zinc-400 border border-white/10'
                }`}
              >
                {settings.enabled ? t.controllerEnabledBadge : t.controllerDisabledBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">{t.controllerMasterDesc}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeSettings({
                ...settings,
                enabled: !settings.enabled,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors shrink-0 ${
              settings.enabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{settings.enabled ? t.controllerEnabledBadge : t.controllerDisabledBadge}</span>
          </button>
        </div>

        {/* Detected Devices & Live Tester */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-zinc-900/85 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                {t.controllerDevicesTitle} ({live.controllers.length})
              </div>
              {live.controllers.length > 0 && (
                <button
                  type="button"
                  onClick={onTestRumble}
                  className="inline-flex items-center gap-1 rounded-md border border-blue-400/40 bg-blue-600/20 px-2 py-1 text-[11px] font-semibold text-blue-200 hover:bg-blue-600/35 transition-colors"
                >
                  <Zap className="h-3 w-3 text-blue-300" />
                  <span>{t.controllerTestRumble}</span>
                </button>
              )}
            </div>

            {live.controllers.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/15 bg-zinc-950/70 p-3 text-center space-y-1">
                <div className="text-xs font-semibold text-zinc-200">{t.controllerNoDevices}</div>
                <p className="text-[11px] leading-relaxed text-zinc-400">
                  {t.controllerNoDevicesHint}
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {live.controllers.map((c) => {
                  const brand = detectControllerBrand(c.id);
                  return (
                    <div
                      key={`${c.index}-${c.id}`}
                      className="rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-3 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                          <span className="truncate text-xs font-bold text-white">
                            #{c.index + 1} · {brand.shortName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {c.isDualSense && (
                            <span className="rounded bg-blue-500/25 border border-blue-400/40 px-1.5 py-0.5 text-[9px] font-bold text-blue-200">
                              {t.controllerDualSenseBadge}
                            </span>
                          )}
                          {c.hasVibration && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                              {t.controllerHapticsSupported}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono-tabular">
                        <span className="truncate max-w-[13rem]" title={c.id}>
                          {c.id}
                        </span>
                        <span>{t.controllerButtonsAxesCount(c.buttonsCount, c.axesCount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Analog Sticks & Pressed Buttons */}
          <div className="rounded-xl border border-white/10 bg-zinc-900/85 p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>{t.controllerLiveTesterTitle}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Left Stick */}
              <div className="rounded-lg border border-white/8 bg-zinc-950/75 p-2 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-zinc-400 text-center">
                  {t.controllerLeftStick}
                </span>
                <div className="relative h-14 w-14 rounded-full border border-white/15 bg-zinc-900">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                  <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
                  <div
                    className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -ml-1.5 -mt-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.7)]"
                    style={{
                      transform: `translate(${live.leftStick.x * 20}px, ${live.leftStick.y * 20}px)`,
                    }}
                  />
                </div>
                <span className="font-mono-tabular text-[10px] text-zinc-400">
                  {live.leftStick.x.toFixed(2)}, {live.leftStick.y.toFixed(2)}
                </span>
              </div>

              {/* Right Stick */}
              <div className="rounded-lg border border-white/8 bg-zinc-950/75 p-2 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-zinc-400 text-center">
                  {t.controllerRightStick}
                </span>
                <div className="relative h-14 w-14 rounded-full border border-white/15 bg-zinc-900">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                  <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
                  <div
                    className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -ml-1.5 -mt-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.7)]"
                    style={{
                      transform: `translate(${live.rightStick.x * 20}px, ${live.rightStick.y * 20}px)`,
                    }}
                  />
                </div>
                <span className="font-mono-tabular text-[10px] text-zinc-400">
                  {live.rightStick.x.toFixed(2)}, {live.rightStick.y.toFixed(2)}
                </span>
              </div>
            </div>

            {/* L2 / R2 Trigger Bars */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono-tabular">
              <div className="space-y-0.5">
                <div className="flex justify-between text-zinc-400">
                  <span>{resolvedStyle === 'xbox' ? 'LT' : 'L2'}</span>
                  <span>{Math.round(live.l2 * 100)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full bg-sky-400 transition-all duration-75"
                    style={{ width: `${Math.round(live.l2 * 100)}%` }}
                  />
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between text-zinc-400">
                  <span>{resolvedStyle === 'xbox' ? 'RT' : 'R2'}</span>
                  <span>{Math.round(live.r2 * 100)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full bg-rose-500 transition-all duration-75"
                    style={{ width: `${Math.round(live.r2 * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Active Buttons */}
            <div className="rounded-lg border border-white/8 bg-zinc-950/75 px-2.5 py-2">
              <div className="text-[10px] font-semibold text-zinc-400 mb-1">
                {t.controllerButtonsPressed}
              </div>
              {live.pressedButtons.length === 0 ? (
                <div className="text-[11px] text-zinc-500">{t.controllerPressAnyHint}</div>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {live.pressedButtons.map((btnIdx) => (
                    <span
                      key={btnIdx}
                      className="rounded border border-blue-400/45 bg-blue-600/25 px-1.5 py-0.5 font-mono-tabular text-[11px] font-bold text-blue-200"
                    >
                      {getGamepadButtonLabel(btnIdx, resolvedStyle)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customization & Presets */}
        <div className="rounded-xl border border-white/10 bg-zinc-900/85 p-3.5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>{t.controllerPresetLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...DEFAULT_CONTROLLER_SETTINGS })}
              className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.controllerResetDefaults}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Layout Presets */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-zinc-300">
                {t.controllerPresetLabel}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'standard', label: t.controllerPresetStandard },
                    { id: 'lefty', label: t.controllerPresetLefty },
                    { id: 'one-hand', label: t.controllerPresetOneHand },
                  ] as Array<{ id: GamepadLayoutPreset; label: string }>
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChangeSettings({ ...settings, layoutPreset: preset.id })
                    }
                    className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      settings.layoutPreset === preset.id
                        ? 'border-blue-400/60 bg-blue-600/20 text-blue-200'
                        : 'border-white/10 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <span>{preset.label}</span>
                    {settings.layoutPreset === preset.id && (
                      <Check className="h-3.5 w-3.5 text-blue-300" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Button Prompt Icon Style */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-zinc-300">
                {t.controllerStyleLabel}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'auto', label: t.controllerStyleAuto },
                    { id: 'ps5', label: t.controllerStylePs5 },
                    { id: 'xbox', label: t.controllerStyleXbox },
                    { id: 'generic', label: t.controllerStyleGeneric },
                  ] as Array<{ id: GamepadPromptStyle; label: string }>
                ).map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      onChangeSettings({ ...settings, promptStyle: style.id })
                    }
                    className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      settings.promptStyle === style.id
                        ? 'border-red-400/60 bg-red-600/20 text-red-200'
                        : 'border-white/10 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
            <label className="block rounded-lg border border-white/8 bg-zinc-950/70 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">{t.controllerSensLabel}</span>
                <span className="font-mono-tabular font-bold text-blue-300">
                  {settings.lookSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.1}
                value={settings.lookSensitivity}
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    lookSensitivity: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-500 cursor-pointer"
              />
            </label>

            <label className="block rounded-lg border border-white/8 bg-zinc-950/70 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">{t.controllerDeadzoneLabel}</span>
                <span className="font-mono-tabular font-bold text-amber-300">
                  {Math.round(settings.deadzone * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.35}
                step={0.01}
                value={settings.deadzone}
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    deadzone: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Feature Switches */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() =>
                onChangeSettings({ ...settings, invertY: !settings.invertY })
              }
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                settings.invertY
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <span className="truncate">{t.controllerInvertY}</span>
              <span className="font-mono-tabular text-[10px]">
                {settings.invertY ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeSettings({ ...settings, vibration: !settings.vibration })
              }
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                settings.vibration
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <span className="truncate">{t.controllerVibration}</span>
              <span className="font-mono-tabular text-[10px]">
                {settings.vibration ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeSettings({
                  ...settings,
                  dpadAsMoveFallback: !settings.dpadAsMoveFallback,
                })
              }
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                settings.dpadAsMoveFallback
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-white/10 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <span className="truncate">{t.controllerDpadMove}</span>
              <span className="font-mono-tabular text-[10px]">
                {settings.dpadAsMoveFallback ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        {/* Control Map */}
        <div className="rounded-xl border border-white/10 bg-zinc-900/80 p-3.5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            {t.controllerControlMapTitle}
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/6 bg-zinc-950/65 px-2.5 py-1.5">
              <span className="font-mono-tabular font-bold text-blue-300">L-Stick</span>
              <span className="text-zinc-300">{t.controllerMapWalk}</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/6 bg-zinc-950/65 px-2.5 py-1.5">
              <span className="font-mono-tabular font-bold text-rose-300">R-Stick</span>
              <span className="text-zinc-300">{t.controllerMapLook}</span>
            </div>
            {GAMEPAD_CONTROL_MAPPINGS.map((row) => {
              const btnLabel =
                resolvedStyle === 'xbox'
                  ? row.xboxLabel
                  : resolvedStyle === 'generic'
                    ? row.genericLabel
                    : row.ps5Label;
              return (
                <div
                  key={`${row.buttonIndex}-${row.actionKey}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/6 bg-zinc-950/65 px-2.5 py-1.5"
                >
                  <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                    {btnLabel}
                  </span>
                  <span className="text-zinc-300 truncate">{actionLabelMap[row.actionKey]}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {onOpenConsoleHub ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenConsoleHub();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
            >
              <Tv className="h-3.5 w-3.5 text-sky-300" />
              <span>{lang === 'ar' ? 'اللعب مجاناً على PS5 / Xbox' : 'Play Free on PS5 / Xbox / TV'}</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

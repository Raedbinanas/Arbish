import React, { useMemo, useState } from 'react';
import { Car, Check, Palette, RotateCcw, Sparkles, X } from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import {
  CAR_CALIPER_HEX,
  CAR_PAINT_PRESETS,
  CAR_UNDERGLOW_HEX,
  CarBodyStyle,
  CarCaliperColor,
  CarPaintFinish,
  CarRimFinish,
  CarSpoilerStyle,
  CarTintLevel,
  CarUnderglowColor,
  PlayerCarConfig,
  sanitizeCarPlateText,
} from '../game/types';

interface CarCustomizeModalProps {
  open: boolean;
  lang: Language;
  config: PlayerCarConfig;
  onChangeConfig: (next: PlayerCarConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

function toHexString(num: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(num)))
    .toString(16)
    .padStart(6, '0')}`;
}

export const CarCustomizeModal: React.FC<CarCustomizeModalProps> = ({
  open,
  lang,
  config,
  onChangeConfig,
  onReset,
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const [plateDraft, setPlateDraft] = useState(config.plateText);

  React.useEffect(() => {
    setPlateDraft(config.plateText);
  }, [config.plateText, open]);

  const paintHex = useMemo(() => toHexString(config.paintColor), [config.paintColor]);
  const underglowHex = useMemo(
    () => (config.underglowColor === 'off' ? null : toHexString(CAR_UNDERGLOW_HEX[config.underglowColor])),
    [config.underglowColor]
  );
  const caliperHex = useMemo(() => toHexString(CAR_CALIPER_HEX[config.caliperColor]), [config.caliperColor]);

  const rimHex =
    config.rimFinish === 'silver'
      ? '#e2e8f0'
      : config.rimFinish === 'gold'
        ? '#f59e0b'
        : config.rimFinish === 'chrome'
          ? '#f8fafc'
          : '#27272a';

  const tintOpacity =
    config.tintLevel === 'light' ? 0.45 : config.tintLevel === 'limo' ? 0.94 : 0.76;

  if (!open) return null;

  const update = (patch: Partial<PlayerCarConfig>) => {
    onChangeConfig({ ...config, ...patch });
  };

  const bodyStyles: Array<{ id: CarBodyStyle; label: string }> = [
    { id: 'suv', label: t.carBodySuv },
    { id: 'sedan', label: t.carBodySedan },
  ];

  const paintFinishes: Array<{ id: CarPaintFinish; label: string }> = [
    { id: 'gloss', label: t.carFinishGloss },
    { id: 'matte', label: t.carFinishMatte },
    { id: 'chrome', label: t.carFinishChrome },
  ];

  const rimOptions: Array<{ id: CarRimFinish; label: string; swatch: string }> = [
    { id: 'dark', label: t.carRimDark, swatch: '#18181b' },
    { id: 'silver', label: t.carRimSilver, swatch: '#cbd5e1' },
    { id: 'gold', label: t.carRimGold, swatch: '#f59e0b' },
    { id: 'chrome', label: t.carRimChrome, swatch: '#f8fafc' },
  ];

  const caliperOptions: Array<{ id: CarCaliperColor; label: string; swatch: string }> = [
    { id: 'slate', label: t.carCaliperSlate, swatch: '#64748b' },
    { id: 'red', label: t.carCaliperRed, swatch: '#ef4444' },
    { id: 'yellow', label: t.carCaliperYellow, swatch: '#facc15' },
    { id: 'blue', label: t.carCaliperBlue, swatch: '#2563eb' },
    { id: 'lime', label: t.carCaliperLime, swatch: '#22c55e' },
  ];

  const tintOptions: Array<{ id: CarTintLevel; label: string }> = [
    { id: 'light', label: t.carTintLight },
    { id: 'medium', label: t.carTintMedium },
    { id: 'limo', label: t.carTintLimo },
  ];

  const spoilerOptions: Array<{ id: CarSpoilerStyle; label: string }> = [
    { id: 'none', label: t.carSpoilerNone },
    { id: 'lip', label: t.carSpoilerLip },
    { id: 'gt-wing', label: t.carSpoilerGtWing },
  ];

  const underglowOptions: Array<{ id: CarUnderglowColor; label: string; swatch: string }> = [
    { id: 'off', label: t.carUnderglowOff, swatch: '#27272a' },
    { id: 'blue', label: t.carUnderglowBlue, swatch: '#38bdf8' },
    { id: 'red', label: t.carUnderglowRed, swatch: '#ef4444' },
    { id: 'emerald', label: t.carUnderglowEmerald, swatch: '#10b981' },
    { id: 'gold', label: t.carUnderglowGold, swatch: '#fbbf24' },
    { id: 'purple', label: t.carUnderglowPurple, swatch: '#a855f7' },
    { id: 'white', label: t.carUnderglowWhite, swatch: '#f8fafc' },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/92 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sky-500/35 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-400">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">{t.carModalTitle}</h2>
              <p className="text-xs text-zinc-400">{t.carModalSub}</p>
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
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[340px_1fr]">
          {/* Left: Live Vehicle Preview + Plate */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  {t.carPreviewLabel}
                </span>
                <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                  {config.bodyStyle === 'suv' ? t.carBodySuv : t.carBodySedan}
                </span>
              </div>

              <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-b from-slate-900 via-zinc-900 to-zinc-950 px-2">
                <svg viewBox="0 0 320 150" className="h-full w-full">
                  <defs>
                    <linearGradient id="carSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity={config.paintFinish === 'chrome' ? 0.55 : config.paintFinish === 'gloss' ? 0.28 : 0.04} />
                      <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                    </linearGradient>
                  </defs>

                  {/* Asphalt line */}
                  <rect x="14" y="122" width="292" height="4" rx="2" fill="#27272a" />

                  {/* Underglow */}
                  {underglowHex && (
                    <rect
                      x="58"
                      y="117"
                      width="204"
                      height="6"
                      rx="3"
                      fill={underglowHex}
                      opacity="0.88"
                    />
                  )}

                  {/* Spoiler */}
                  {config.spoiler === 'lip' && (
                    <polygon
                      points={config.bodyStyle === 'suv' ? '44,50 60,50 60,55 46,55' : '40,68 62,68 62,73 42,73'}
                      fill="#18181b"
                    />
                  )}
                  {config.spoiler === 'gt-wing' && (
                    <g>
                      <rect x={config.bodyStyle === 'suv' ? 46 : 44} y={config.bodyStyle === 'suv' ? 42 : 56} width="3" height="14" fill="#18181b" />
                      <polygon
                        points={config.bodyStyle === 'suv' ? '36,40 62,42 60,46 34,44' : '34,54 62,56 60,60 32,58'}
                        fill="#111827"
                        stroke={paintHex}
                        strokeWidth="1.2"
                      />
                    </g>
                  )}

                  {/* Car Body */}
                  {config.bodyStyle === 'suv' ? (
                    <g>
                      {/* SUV chassis */}
                      <path
                        d="M 46 108 L 46 66 L 68 44 L 182 44 L 220 68 L 272 74 L 278 106 L 266 112 L 54 112 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 46 108 L 46 66 L 68 44 L 182 44 L 220 68 L 272 74 L 278 106 L 266 112 L 54 112 Z"
                        fill="url(#carSheen)"
                      />
                      {/* SUV Windows */}
                      <polygon
                        points="72,49 124,49 124,69 59,69"
                        fill="#0f172a"
                        opacity={tintOpacity}
                      />
                      <polygon
                        points="130,49 178,49 211,69 130,69"
                        fill="#0f172a"
                        opacity={tintOpacity}
                      />
                    </g>
                  ) : (
                    <g>
                      {/* Sedan chassis */}
                      <path
                        d="M 40 108 L 44 74 L 84 68 L 120 48 L 196 48 L 234 72 L 278 78 L 282 108 L 268 112 L 52 112 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 40 108 L 44 74 L 84 68 L 120 48 L 196 48 L 234 72 L 278 78 L 282 108 L 268 112 L 52 112 Z"
                        fill="url(#carSheen)"
                      />
                      {/* Sedan Windows */}
                      <polygon
                        points="96,69 122,52 156,52 156,69"
                        fill="#0f172a"
                        opacity={tintOpacity}
                      />
                      <polygon
                        points="162,52 193,52 224,70 162,70"
                        fill="#0f172a"
                        opacity={tintOpacity}
                      />
                    </g>
                  )}

                  {/* Lights, Grille, Side Details, Exhaust & Wheels */}
                  <rect x="270" y="78" width="10" height="8" rx="2" fill="#e0f2fe" />
                  <rect x="274" y="88" width="6" height="12" rx="1.5" fill="#18181b" />
                  <rect x="43" y="76" width="8" height="9" rx="2" fill="#ef4444" />
                  <rect x="44" y="86" width="5" height="3" rx="1" fill="#f8fafc" />
                  <rect x="38" y="102" width="10" height="4" rx="1.5" fill="#d4d4d8" />

                  {/* Roof Shark-Fin Antenna */}
                  <polygon
                    points={config.bodyStyle === 'suv' ? '82,44 92,44 85,37' : '124,48 134,48 127,41'}
                    fill="#18181b"
                  />

                  {/* Side Door Handles, Wing Mirror & Fender Vent */}
                  <rect x="197" y="69" width="10" height="6" rx="2" fill={paintHex} stroke="#09090b" strokeWidth="1" />
                  <rect x="165" y="78" width="11" height="3.2" rx="1.5" fill="#e4e4e7" />
                  <rect x="112" y="78" width="11" height="3.2" rx="1.5" fill="#e4e4e7" />
                  <rect x="208" y="81" width="5" height="11" rx="1" fill="#18181b" />
                  <line x1="88" y1="95" x2="215" y2="95" stroke="#09090b" strokeOpacity="0.35" strokeWidth="1.4" />

                  {/* Front & Rear Multi-Spoke Wheels */}
                  {[88, 228].map((wx) => (
                    <g key={wx} transform={`translate(${wx}, 110)`}>
                      <circle r="20" fill="#09090b" />
                      <circle r="14" fill="#18181b" stroke={rimHex} strokeWidth="3.2" />
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <line
                          key={deg}
                          x1="0"
                          y1="0"
                          x2={Math.cos((deg * Math.PI) / 180) * 12}
                          y2={Math.sin((deg * Math.PI) / 180) * 12}
                          stroke={rimHex}
                          strokeWidth="1.8"
                        />
                      ))}
                      <path d="M 5 -8 A 9 9 0 0 1 9 4" stroke={caliperHex} strokeWidth="3.2" fill="none" strokeLinecap="round" />
                      <circle r="4.5" fill={rimHex} />
                      <circle r="1.8" fill="#18181b" />
                    </g>
                  ))}
                </svg>

                {/* License Plate Preview */}
                <div className="absolute bottom-2 right-2 rounded border border-zinc-400 bg-white px-2.5 py-0.5 shadow">
                  <span className="font-mono text-[11px] font-black tracking-widest text-zinc-900">
                    {sanitizeCarPlateText(plateDraft || config.plateText)}
                  </span>
                </div>
              </div>
            </div>

            {/* License Plate Editor */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <label className="mb-1.5 block text-xs font-bold text-zinc-200">
                {t.carPlateLabel}
              </label>
              <input
                type="text"
                maxLength={8}
                dir="ltr"
                value={plateDraft}
                onChange={(e) => {
                  const nextRaw = e.target.value.toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 8);
                  setPlateDraft(nextRaw);
                  if (nextRaw.trim()) {
                    update({ plateText: sanitizeCarPlateText(nextRaw) });
                  }
                }}
                onBlur={() => {
                  const clean = sanitizeCarPlateText(plateDraft);
                  setPlateDraft(clean);
                  update({ plateText: clean });
                }}
                placeholder={t.carPlatePlaceholder}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm font-bold uppercase tracking-widest text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-zinc-400">{t.carPlateHint}</p>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-xs font-bold text-zinc-200 transition-colors hover:bg-zinc-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.carResetBtn}</span>
            </button>
          </div>

          {/* Right: Customization Categories */}
          <div className="flex flex-col gap-4">
            {/* Body Style */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 text-xs font-bold text-zinc-200">{t.carBodyLabel}</div>
              <div className="grid grid-cols-2 gap-2">
                {bodyStyles.map((item) => {
                  const active = config.bodyStyle === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ bodyStyle: item.id })}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="h-3.5 w-3.5 text-sky-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exterior Paint */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                  <Palette className="h-3.5 w-3.5 text-sky-400" />
                  <span>{t.carPaintPresetsLabel}</span>
                </span>
                <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-zinc-300">
                  <span>{t.carPaintCustomLabel}</span>
                  <input
                    type="color"
                    value={paintHex}
                    onChange={(e) => {
                      const num = parseInt(e.target.value.replace('#', ''), 16);
                      if (!Number.isNaN(num)) update({ paintColor: num });
                    }}
                    className="h-6 w-8 cursor-pointer rounded border border-zinc-600 bg-transparent p-0"
                  />
                </label>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {CAR_PAINT_PRESETS.map((preset) => {
                  const active = config.paintColor === preset.color;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => update({ paintColor: preset.color })}
                      title={lang === 'ar' ? preset.labelAr : preset.labelEn}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/15 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded border border-white/25"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="truncate">
                        {lang === 'ar' ? preset.labelAr : preset.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paint Finish & Tint */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.carFinishLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {paintFinishes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ paintFinish: item.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        config.paintFinish === item.id
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.carTintLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {tintOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ tintLevel: item.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        config.tintLevel === item.id
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Rims & Spoiler */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.carRimLabel}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {rimOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ rimFinish: item.id })}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                        config.rimFinish === item.id
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.carSpoilerLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {spoilerOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ spoiler: item.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        config.spoiler === item.id
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Brake Calipers */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 text-xs font-bold text-zinc-200">{t.carCaliperLabel}</div>
              <div className="grid grid-cols-5 gap-1.5">
                {caliperOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ caliperColor: item.id })}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                      config.caliperColor === item.id
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Neon Underglow */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>{t.carUnderglowLabel}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                {underglowOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ underglowColor: item.id })}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                      config.underglowColor === item.id
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-zinc-800 bg-zinc-950 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition-colors hover:bg-sky-400"
          >
            <Check className="h-4 w-4" />
            <span>{t.carDoneBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

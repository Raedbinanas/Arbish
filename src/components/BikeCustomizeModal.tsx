import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Bike, Check, Lock, Palette, QrCode, RotateCcw, Sparkles, Volume2, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { Language, UI_TEXT } from '../game/i18n';
import { getClientId } from '../game/OnlineClient';
import {
  CAR_CALIPER_HEX,
  CAR_PAINT_PRESETS,
  CAR_UNDERGLOW_HEX,
  CarCaliperColor,
  CarPaintFinish,
  CarRimFinish,
  CarSpoilerStyle,
  CarTintLevel,
  CarUnderglowColor,
  DeliveryBikeBodyStyle,
  DeliveryBikeConfig,
  DeliveryBikeHornSound,
} from '../game/types';

interface BikeCustomizeModalProps {
  open: boolean;
  lang: Language;
  config: DeliveryBikeConfig;
  onChangeConfig: (next: DeliveryBikeConfig) => void;
  onReset: () => void;
  onRideBike?: () => void;
  onClose: () => void;
}

function toHexString(num: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(num)))
    .toString(16)
    .padStart(6, '0')}`;
}

function sanitizeBikePlate(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .trim()
    .slice(0, 8);
  return cleaned || 'DELIV-1';
}

export const BikeCustomizeModal: React.FC<BikeCustomizeModalProps> = ({
  open,
  lang,
  config,
  onChangeConfig,
  onReset,
  onRideBike,
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';
  const [plateDraft, setPlateDraft] = useState(config.plateText);
  const [claimedPlate, setClaimedPlate] = useState<string | null>(null);
  const [plateStatus, setPlateStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'locked' | 'claiming'>('idle');
  const [plateMessage, setPlateMessage] = useState<string | null>(null);
  const clientId = useMemo(() => getClientId(), []);

  useEffect(() => {
    setPlateDraft(config.plateText);
  }, [config.plateText, open]);

  // Check if this player already claimed their one unique bike plate
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch(`/api/bike-plate/status?clientId=${encodeURIComponent(clientId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { claimed?: boolean; plate?: string | null } | null) => {
        if (cancelled || !data) return;
        if (data.claimed && data.plate) {
          setClaimedPlate(data.plate);
          setPlateDraft(data.plate);
          setPlateStatus('locked');
          setPlateMessage(
            lang === 'ar'
              ? `لوحتك الفريدة مسجلة ومقفلة: ${data.plate}`
              : `Your unique plate is registered & locked: ${data.plate}`
          );
          if (config.plateText !== data.plate) {
            onChangeConfig({ ...config, plateText: data.plate });
          }
        } else {
          setClaimedPlate(null);
          setPlateStatus('idle');
          setPlateMessage(null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, clientId]);

  // Live uniqueness check while typing a new plate (before claiming)
  useEffect(() => {
    if (!open || claimedPlate) return;
    const clean = plateDraft.toUpperCase().replace(/[^A-Z0-9 -]/g, '').trim();
    const key = clean.replace(/[^A-Z0-9]/g, '');
    if (key.length < 2) {
      setPlateStatus('invalid');
      setPlateMessage(
        lang === 'ar' ? 'اكتب حرفين إلى ٨ أحرف أو أرقام إنجليزية' : 'Enter 2–8 letters or numbers.'
      );
      return;
    }
    let cancelled = false;
    setPlateStatus('checking');
    const timer = window.setTimeout(() => {
      fetch(
        `/api/bike-plate/check?plate=${encodeURIComponent(clean)}&clientId=${encodeURIComponent(clientId)}`
      )
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            data: {
              available?: boolean;
              taken?: boolean;
              alreadyClaimed?: boolean;
              lockedPlate?: string;
              reason?: string;
            } | null
          ) => {
            if (cancelled || !data) return;
            if (data.alreadyClaimed && data.lockedPlate) {
              setClaimedPlate(data.lockedPlate);
              setPlateDraft(data.lockedPlate);
              setPlateStatus('locked');
              setPlateMessage(data.reason ?? `Locked to ${data.lockedPlate}`);
              onChangeConfig({ ...config, plateText: data.lockedPlate });
            } else if (data.available) {
              setPlateStatus('available');
              setPlateMessage(
                lang === 'ar'
                  ? 'متاحة! يمكنك تسجيلها كلوحتك الوحيدة'
                  : 'Available! Claim to lock as your unique plate.'
              );
            } else {
              setPlateStatus('taken');
              setPlateMessage(
                data.reason ??
                  (lang === 'ar'
                    ? 'هذه اللوحة محجوزة للاعب آخر'
                    : 'Already taken by another player.')
              );
            }
          }
        )
        .catch(() => {
          if (!cancelled) setPlateStatus('idle');
        });
    }, 260);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [plateDraft, open, claimedPlate, clientId, lang]);

  const handleClaimUniquePlate = async () => {
    if (claimedPlate) return;
    const clean = sanitizeBikePlate(plateDraft);
    setPlateStatus('claiming');
    setPlateMessage(null);
    try {
      const res = await fetch('/api/bike-plate/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, plate: clean }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        plate?: string;
        lockedPlate?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        if (data.lockedPlate) {
          setClaimedPlate(data.lockedPlate);
          setPlateDraft(data.lockedPlate);
          setPlateStatus('locked');
          onChangeConfig({ ...config, plateText: data.lockedPlate });
        } else {
          setPlateStatus('taken');
        }
        setPlateMessage(data.error ?? 'Could not claim this plate.');
        soundEngine.playErrorBuzz();
        return;
      }
      const finalPlate = data.plate ?? clean;
      setClaimedPlate(finalPlate);
      setPlateDraft(finalPlate);
      setPlateStatus('locked');
      setPlateMessage(
        lang === 'ar'
          ? `تم تسجيل لوحتك الفريدة بنجاح: ${finalPlate}`
          : `Claimed! Plate ${finalPlate} is permanently yours alone.`
      );
      onChangeConfig({ ...config, plateText: finalPlate });
      soundEngine.playReadyDing();
    } catch {
      setPlateStatus('taken');
      setPlateMessage(lang === 'ar' ? 'تعذر الاتصال بالخادم' : 'Unable to reach server right now.');
    }
  };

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
    config.tintLevel === 'light' ? 0.36 : config.tintLevel === 'limo' ? 0.94 : 0.68;

  if (!open) return null;

  const update = (patch: Partial<DeliveryBikeConfig>) => {
    onChangeConfig({ ...config, ...patch });
  };

  const bodyStyles: Array<{ id: DeliveryBikeBodyStyle; label: string }> = [
    { id: 'moped', label: t.bikeBodyMoped },
    { id: 'sport-bike', label: t.bikeBodySport },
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

  const rackOptions: Array<{ id: CarSpoilerStyle; label: string }> = [
    { id: 'none', label: t.bikeRackNone },
    { id: 'lip', label: t.bikeRackBox },
    { id: 'gt-wing', label: t.bikeRackWing },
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

  const hornOptions: Array<{ id: DeliveryBikeHornSound; label: string; isBell: boolean }> = [
    { id: 'scooter-beep', label: t.bikeHornScooterBeep, isBell: false },
    { id: 'dual-horn', label: t.bikeHornDualHorn, isBell: false },
    { id: 'air-horn', label: t.bikeHornAirHorn, isBell: false },
    { id: 'bike-bell', label: t.bikeHornBikeBell, isBell: true },
    { id: 'double-ding', label: t.bikeHornDoubleDing, isBell: true },
    { id: 'vintage-bulb', label: t.bikeHornVintageBulb, isBell: false },
  ];

  const previewHorn = (sound: DeliveryBikeHornSound) => {
    soundEngine.playBikeHorn(sound);
  };

  const isSport = config.bodyStyle === 'sport-bike';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/92 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-emerald-500/35 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">{t.bikeModalTitle}</h2>
              <p className="text-xs text-zinc-400">{t.bikeModalSub}</p>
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
          {/* Left: Live Bike Preview + Plate */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {t.bikePreviewLabel}
                </span>
                <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                  {isSport ? t.bikeBodySport : t.bikeBodyMoped}
                </span>
              </div>

              <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-b from-slate-900 via-zinc-900 to-zinc-950 px-2">
                <svg viewBox="0 0 320 155" className="h-full w-full">
                  <defs>
                    <linearGradient id="bikeSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor="#ffffff"
                        stopOpacity={
                          config.paintFinish === 'chrome'
                            ? 0.58
                            : config.paintFinish === 'gloss'
                              ? 0.3
                              : 0.05
                        }
                      />
                      <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                    </linearGradient>
                  </defs>

                  {/* Ground asphalt line */}
                  <rect x="20" y="129" width="280" height="4" rx="2" fill="#27272a" />

                  {/* Neon Underglow */}
                  {underglowHex && (
                    <rect
                      x="78"
                      y="124"
                      width="164"
                      height="6"
                      rx="3"
                      fill={underglowHex}
                      opacity="0.9"
                    />
                  )}

                  {/* Rear Rack Base */}
                  <rect x="58" y="69" width="44" height="5" rx="2" fill="#27272a" />

                  {/* Rear Insulated Delivery Box (for lip / gt-wing) */}
                  {config.spoiler !== 'none' && (
                    <g>
                      <rect
                        x="54"
                        y="36"
                        width="44"
                        height="36"
                        rx="4"
                        fill={paintHex}
                      />
                      <rect
                        x="54"
                        y="36"
                        width="44"
                        height="36"
                        rx="4"
                        fill="url(#bikeSheen)"
                      />
                      <rect x="52" y="50" width="48" height="8" rx="1" fill="#18181b" />
                      {/* Urban Spice Menu QR badge preview on rear edge */}
                      <rect x="55" y="38" width="12" height="10" rx="1" fill="#ffffff" stroke="#f59e0b" strokeWidth="1" />
                      <rect x="57" y="40" width="3" height="3" fill="#0f172a" />
                      <rect x="62" y="40" width="3" height="3" fill="#0f172a" />
                      <rect x="57" y="44" width="3" height="2.5" fill="#0f172a" />
                      <rect x="62" y="44" width="3" height="2.5" fill="#10b981" />
                    </g>
                  )}

                  {/* Aero Wing on Top of Delivery Box */}
                  {config.spoiler === 'gt-wing' && (
                    <g>
                      <rect x="64" y="28" width="3" height="10" fill="#18181b" />
                      <rect x="82" y="28" width="3" height="10" fill="#18181b" />
                      <polygon
                        points="46,24 94,27 92,31 44,28"
                        fill="#111827"
                        stroke={paintHex}
                        strokeWidth="1.2"
                      />
                    </g>
                  )}

                  {/* Vehicle Silhouette */}
                  {!isSport ? (
                    <g>
                      {/* Step-through Floorboard */}
                      <rect x="116" y="96" width="84" height="11" rx="3" fill="#1f2024" />
                      {/* Rear Moped Body */}
                      <path
                        d="M 74 96 L 78 68 L 138 68 L 146 96 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 74 96 L 78 68 L 138 68 L 146 96 Z"
                        fill="url(#bikeSheen)"
                      />
                      {/* Padded Seat */}
                      <rect x="96" y="61" width="54" height="10" rx="5" fill="#18181b" />
                      {/* Front Shield */}
                      <path
                        d="M 192 104 L 204 54 L 228 58 L 218 104 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 192 104 L 204 54 L 228 58 L 218 104 Z"
                        fill="url(#bikeSheen)"
                      />
                      {/* Front Visor */}
                      <polygon
                        points="206,54 202,28 214,28 218,54"
                        fill="#0f172a"
                        opacity={tintOpacity}
                        stroke="#94a3b8"
                        strokeOpacity="0.4"
                        strokeWidth="1"
                      />
                      {/* Handlebar */}
                      <rect x="196" y="48" width="18" height="6" rx="3" fill={rimHex} />
                      {/* Headlight & Taillight */}
                      <circle cx="228" cy="60" r="6" fill="#fef08a" />
                      <rect x="70" y="74" width="7" height="10" rx="2" fill="#ef4444" />
                      {/* Fork */}
                      <line x1="214" y1="68" x2="228" y2="108" stroke={rimHex} strokeWidth="5" strokeLinecap="round" />
                    </g>
                  ) : (
                    <g>
                      {/* Engine / Frame Core */}
                      <rect x="122" y="78" width="76" height="28" rx="4" fill="#1f2024" />
                      {/* Exhaust Pipe */}
                      <polygon points="82,92 146,102 146,109 80,100" fill="#cbd5e1" />
                      {/* Sport Tail */}
                      <polygon points="84,66 136,72 134,84 90,78" fill={paintHex} />
                      <polygon points="84,66 136,72 134,84 90,78" fill="url(#bikeSheen)" />
                      {/* Fuel Tank */}
                      <path
                        d="M 136 72 Q 164 46 196 64 L 194 78 L 136 78 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 136 72 Q 164 46 196 64 L 194 78 L 136 78 Z"
                        fill="url(#bikeSheen)"
                      />
                      {/* Front Fairing */}
                      <path
                        d="M 182 70 L 208 54 L 236 68 L 210 100 L 182 94 Z"
                        fill={paintHex}
                      />
                      <path
                        d="M 182 70 L 208 54 L 236 68 L 210 100 L 182 94 Z"
                        fill="url(#bikeSheen)"
                      />
                      {/* Stepped Sport Seat */}
                      <rect x="108" y="65" width="38" height="7" rx="3" fill="#18181b" />
                      {/* Angled Racing Windscreen Visor */}
                      <polygon
                        points="196,56 208,34 224,48 214,58"
                        fill="#0f172a"
                        opacity={tintOpacity}
                        stroke="#94a3b8"
                        strokeOpacity="0.45"
                        strokeWidth="1"
                      />
                      {/* Clip-on Handlebar & Fork */}
                      <rect x="190" y="54" width="14" height="5" rx="2" fill={rimHex} />
                      <line x1="210" y1="68" x2="232" y2="108" stroke={rimHex} strokeWidth="5.5" strokeLinecap="round" />
                      {/* Twin LED Headlight & Tail */}
                      <rect x="230" y="64" width="9" height="5" rx="1.5" fill="#e0f2fe" />
                      <rect x="82" y="68" width="7" height="6" rx="1.5" fill="#ef4444" />
                    </g>
                  )}

                  {/* Front & Rear Spoked Wheels with Visible Brake Calipers */}
                  {[92, isSport ? 232 : 228].map((wx) => {
                    const wheelR = isSport ? 22 : 19;
                    const wy = isSport ? 108 : 111;
                    return (
                      <g key={wx} transform={`translate(${wx}, ${wy})`}>
                        <circle r={wheelR} fill="#09090b" />
                        <circle r={wheelR - 5.5} fill="#18181b" stroke={rimHex} strokeWidth="2.8" />
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <line
                            key={deg}
                            x1="0"
                            y1="0"
                            x2={Math.cos((deg * Math.PI) / 180) * (wheelR - 7)}
                            y2={Math.sin((deg * Math.PI) / 180) * (wheelR - 7)}
                            stroke={rimHex}
                            strokeWidth="1.6"
                          />
                        ))}
                        <path
                          d={`M ${wheelR * 0.25} -${wheelR * 0.45} A ${wheelR * 0.48} ${wheelR * 0.48} 0 0 1 ${wheelR * 0.46} ${wheelR * 0.16}`}
                          stroke={caliperHex}
                          strokeWidth="3.2"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <circle r="4.2" fill={rimHex} />
                        <circle r="1.6" fill="#18181b" />
                      </g>
                    );
                  })}
                </svg>

                {/* License Plate Preview */}
                <div className="absolute bottom-2 right-2 rounded border border-zinc-400 bg-white px-2.5 py-0.5 shadow">
                  <span className="font-mono text-[11px] font-black tracking-widest text-zinc-900">
                    {claimedPlate || sanitizeBikePlate(plateDraft || config.plateText)}
                  </span>
                </div>
                {/* Urban Spice Menu QR Sticker Callout */}
                <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded border border-amber-400/50 bg-stone-950/90 px-2 py-0.5 text-[10px] font-bold text-amber-300 shadow">
                  <QrCode className="h-3 w-3 text-emerald-400" />
                  <span>{t.urbanSpiceQrLabel}</span>
                </div>
              </div>
            </div>

            {/* Unique 1-Per-Player License Plate Editor */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-zinc-200">
                  {t.bikePlateLabel}
                </label>
                {claimedPlate && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Lock className="h-2.5 w-2.5" />
                    <span>{lang === 'ar' ? 'مقفلة لك وحدك' : '1/1 Locked'}</span>
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  dir="ltr"
                  disabled={Boolean(claimedPlate)}
                  value={claimedPlate ?? plateDraft}
                  onChange={(e) => {
                    if (claimedPlate) return;
                    const nextRaw = e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9 -]/g, '')
                      .slice(0, 8);
                    setPlateDraft(nextRaw);
                  }}
                  placeholder={t.bikePlatePlaceholder}
                  className={`min-w-0 flex-1 rounded-lg border px-3 py-2 font-mono text-sm font-bold uppercase tracking-widest placeholder-zinc-500 focus:outline-none ${
                    claimedPlate
                      ? 'cursor-not-allowed border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                      : 'border-zinc-700 bg-zinc-900 text-white focus:border-emerald-400'
                  }`}
                />
                {!claimedPlate && (
                  <button
                    type="button"
                    disabled={plateStatus !== 'available'}
                    onClick={handleClaimUniquePlate}
                    className={`shrink-0 rounded-lg px-3 py-2 text-xs font-extrabold transition-colors ${
                      plateStatus === 'available'
                        ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                        : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {plateStatus === 'claiming'
                      ? '...'
                      : lang === 'ar'
                        ? 'حجز اللوحة'
                        : 'Claim'}
                  </button>
                )}
              </div>
              <p
                className={`mt-1.5 text-[11px] ${
                  plateStatus === 'taken' || plateStatus === 'invalid'
                    ? 'text-rose-400'
                    : plateStatus === 'available' || plateStatus === 'locked'
                      ? 'text-emerald-400'
                      : 'text-zinc-400'
                }`}
              >
                {plateMessage ??
                  (lang === 'ar'
                    ? 'لكل لاعب لوحة دراجة فريدة واحدة فقط لا تتكرر'
                    : 'One unique custom bike plate per player — no duplicates allowed.')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onReset();
                if (claimedPlate) {
                  onChangeConfig({ ...config, plateText: claimedPlate });
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-xs font-bold text-zinc-200 transition-colors hover:bg-zinc-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.carResetBtn}</span>
            </button>
          </div>

          {/* Right: Customization Categories */}
          <div className="flex flex-col gap-4">
            {/* Frame Style */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 text-xs font-bold text-zinc-200">{t.bikeBodyLabel}</div>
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
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exterior Paint */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                  <Palette className="h-3.5 w-3.5 text-emerald-400" />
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
                          ? 'border-emerald-400 bg-emerald-500/15 text-white'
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

            {/* Paint Finish & Visor Tint */}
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
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.bikeTintLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {tintOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ tintLevel: item.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        config.tintLevel === item.id
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Rims & Rear Delivery Box / Wing */}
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
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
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
                <div className="mb-2 text-xs font-bold text-zinc-200">{t.bikeRackLabel}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {rackOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => update({ spoiler: item.id })}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                        config.spoiler === item.id
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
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
                        ? 'border-emerald-400 bg-emerald-500/20 text-white'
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
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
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
                        ? 'border-emerald-400 bg-emerald-500/20 text-white'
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

            {/* Custom Horn & Bicycle Bell Sounds */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                  <Bell className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{t.bikeHornLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => previewHorn(config.hornSound)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{t.bikeHornTestBtn}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {hornOptions.map((item) => {
                  const active = config.hornSound === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        update({ hornSound: item.id });
                        previewHorn(item.id);
                      }}
                      className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {item.isBell ? (
                          <Bell className={`h-3 w-3 shrink-0 ${active ? 'text-amber-300' : 'text-zinc-400'}`} />
                        ) : (
                          <Volume2 className={`h-3 w-3 shrink-0 ${active ? 'text-emerald-300' : 'text-zinc-400'}`} />
                        )}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {active && <Check className="h-3 w-3 shrink-0 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-800 bg-zinc-950 px-5 py-3">
          {onRideBike && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRideBike();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2.5 text-sm font-extrabold text-amber-200 transition-colors hover:bg-amber-500/30"
            >
              <Bike className="h-4 w-4" />
              <span>{t.rideBikeBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition-colors hover:bg-emerald-400"
          >
            <Check className="h-4 w-4" />
            <span>{t.carDoneBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

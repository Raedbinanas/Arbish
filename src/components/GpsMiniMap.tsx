import React, { useMemo, useState } from 'react';
import {
  Compass,
  Home,
  Map as MapIcon,
  Minimize2,
  Navigation,
  Store,
  User,
} from 'lucide-react';
import { formatRiyal, Language } from '../game/i18n';
import { GpsDeliveryStop, GpsMapSnapshot } from '../game/types';

interface GpsMiniMapProps {
  gps: GpsMapSnapshot;
  lang: Language;
  isRtl: boolean;
  isCompactMobile: boolean;
  showTouchControls: boolean;
  onAcceptOrder?: (orderId: number) => void;
}

interface Point2D {
  x: number;
  z: number;
}

// Accurate expanded Makkah Boulevard city road coordinates sourced from models.ts
const MAIN_HIGHWAY = { x0: -460, x1: 640, z0: 53.5, z1: 93.5, medianZ: 73.5 };
const VIADUCT = { x0: -460, x1: 640, z0: 117, z1: 131 };
const REAR_LANE = { x0: -360, x1: 460, z0: -28.0, z1: -19.2 };
const FRONT_LANE = { x0: -360, x1: 460, z0: 13.5, z1: 21.5 };
const CONNECTOR_ROADS_X = [-265, -158, -78.5, 78.5, 245, 335];
const MEDIAN_GAPS_X = [-265, -158, -40, 40, 78.5, 184, 259, 335];

function pickNearestGapX(x: number): number {
  let best = MEDIAN_GAPS_X[0];
  let bestD = Math.abs(x - best);
  for (let i = 1; i < MEDIAN_GAPS_X.length; i++) {
    const d = Math.abs(x - MEDIAN_GAPS_X[i]);
    if (d < bestD) {
      bestD = d;
      best = MEDIAN_GAPS_X[i];
    }
  }
  return best;
}

function buildCityRoute(start: Point2D, end: Point2D, targetKind: 'delivery' | 'home' | 'work'): Point2D[] {
  const pts: Point2D[] = [start];
  const dx = Math.abs(end.x - start.x);

  if (dx < 18 && Math.abs(end.z - start.z) < 22) {
    pts.push(end);
    return pts;
  }

  // Long trips to Home / Work or across districts follow Makkah Highway lanes
  if (targetKind === 'home' || targetKind === 'work' || dx > 55) {
    const goingEast = end.x >= start.x;
    const hwyLaneZ = goingEast ? 63.5 : 83.5;

    // Exit onto frontage/highway connector if north of highway
    if (start.z < 50) {
      const startGap = Math.abs(start.z - end.z) < 12 && targetKind === 'delivery' ? start.x : pickNearestGapX(start.x);
      if (Math.abs(start.x - startGap) > 6 && start.z < 46) {
        pts.push({ x: start.x, z: 18.0 });
        pts.push({ x: startGap, z: 18.0 });
      } else {
        pts.push({ x: startGap, z: start.z });
      }
      pts.push({ x: startGap, z: hwyLaneZ });
    } else {
      pts.push({ x: start.x, z: hwyLaneZ });
    }

    const endGap = targetKind === 'home' ? 184 : targetKind === 'work' ? (Math.abs(start.x) < 60 ? 0 : 40) : pickNearestGapX(end.x);
    pts.push({ x: endGap, z: hwyLaneZ });

    if (end.z < 50) {
      pts.push({ x: endGap, z: targetKind === 'home' ? 44.5 : 18.0 });
      if (Math.abs(endGap - end.x) > 4) {
        pts.push({ x: end.x, z: targetKind === 'home' ? 44.5 : 18.0 });
      }
    }
    pts.push(end);
    return pts;
  }

  // Medium neighborhood hop uses the front boulevard strip directly
  if (start.z > 50) {
    const midGap = pickNearestGapX((start.x + end.x) * 0.5);
    pts.push({ x: midGap, z: start.z });
    pts.push({ x: midGap, z: 18.0 });
  } else {
    pts.push({ x: start.x, z: 18.0 });
  }
  pts.push({ x: end.x, z: 18.0 });
  pts.push(end);
  return pts;
}

function toPolylinePoints(pts: Point2D[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`).join(' ');
}

function formatEta(distanceM: number, speedKmh: number): string {
  const effectiveSpeedMs = Math.max(speedKmh / 3.6, 11.5);
  const secs = Math.max(1, Math.round(distanceM / effectiveSpeedMs));
  if (secs >= 60) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
  return `${secs}s`;
}

export const GpsMiniMap: React.FC<GpsMiniMapProps> = ({
  gps,
  lang,
  isRtl,
  isCompactMobile,
  showTouchControls,
  onAcceptOrder,
}) => {
  const [viewMode, setViewMode] = useState<'follow' | 'city'>('follow');
  const [headingUp, setHeadingUp] = useState<boolean>(true);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // Vehicle forward vector in ArbishEngine is (sin(carHeading), cos(carHeading))
  // Screen rotation CW from SVG UP (0, -1)
  const carAngleDeg = useMemo(() => {
    const deg = (Math.atan2(Math.sin(gps.carHeading), -Math.cos(gps.carHeading)) * 180) / Math.PI;
    return deg;
  }, [gps.carHeading]);

  const mapRotationDeg = viewMode === 'follow' && headingUp ? -carAngleDeg : 0;

  // Compact SVG mini-map dimensions
  const widthPx = isCompactMobile ? 132 : 176;
  const heightPx = isCompactMobile ? 94 : 120;

  const viewBox = useMemo(() => {
    if (viewMode === 'city') {
      return '-390 -64 870 220';
    }
    const halfW = isCompactMobile ? 76 : 86;
    const halfH = halfW * (heightPx / widthPx);
    return `${(gps.carX - halfW).toFixed(1)} ${(gps.carZ - halfH).toFixed(1)} ${(halfW * 2).toFixed(1)} ${(halfH * 2).toFixed(1)}`;
  }, [viewMode, gps.carX, gps.carZ, isCompactMobile, widthPx, heightPx]);

  const activeRoutePts = useMemo(() => {
    if (!gps.driveTarget) return [];
    return buildCityRoute(
      { x: gps.carX, z: gps.carZ },
      { x: gps.driveTarget.x, z: gps.driveTarget.z },
      gps.driveTarget.kind
    );
  }, [gps.carX, gps.carZ, gps.driveTarget]);

  // Queued next accepted stop leg (shows multi-stop preview route!)
  const nextQueuedLeg = useMemo(() => {
    if (!gps.driveTarget || gps.driveTarget.kind !== 'delivery') return null;
    const queued = gps.deliveryStops
      .filter((s) => s.status === 'accepted' && !s.isActive)
      .sort((a, b) => a.timeLeft - b.timeLeft)[0];
    if (!queued) return null;
    return buildCityRoute(
      { x: gps.driveTarget.x, z: gps.driveTarget.z },
      { x: queued.x, z: queued.z },
      'delivery'
    );
  }, [gps.driveTarget, gps.deliveryStops]);

  // Off-screen bearing arrow for active target in Follow mode
  const offscreenBearing = useMemo(() => {
    if (viewMode !== 'follow' || !gps.driveTarget) return null;
    const dx = gps.driveTarget.x - gps.carX;
    const dz = gps.driveTarget.z - gps.carZ;
    const halfW = isCompactMobile ? 76 : 86;
    const halfH = halfW * (heightPx / widthPx);
    const rad = (mapRotationDeg * Math.PI) / 180;
    const rx = dx * Math.cos(rad) - dz * Math.sin(rad);
    const rz = dx * Math.sin(rad) + dz * Math.cos(rad);
    if (Math.abs(rx) <= halfW * 0.86 && Math.abs(rz) <= halfH * 0.82) return null;
    const angle = (Math.atan2(rx, -rz) * 180) / Math.PI;
    const clampedX = Math.max(-0.43, Math.min(0.43, (rx / Math.max(1, Math.hypot(rx, rz))) * 0.45));
    const clampedY = Math.max(-0.4, Math.min(0.4, (rz / Math.max(1, Math.hypot(rx, rz))) * 0.42));
    return {
      leftPct: 50 + clampedX * 100,
      topPct: 50 + clampedY * 100,
      angleDeg: angle,
    };
  }, [viewMode, gps.driveTarget, gps.carX, gps.carZ, mapRotationDeg, isCompactMobile, widthPx, heightPx]);

  const targetAccent =
    gps.driveTarget?.kind === 'home'
      ? '#38bdf8'
      : gps.driveTarget?.kind === 'work'
        ? '#f59e0b'
        : '#10b981';

  const pendingStops = gps.deliveryStops.filter((s) => s.status === 'pending');
  const acceptedStops = gps.deliveryStops.filter((s) => s.status === 'accepted');

  // Avoid colliding with bottom-left touch joystick on mobile/tablet
  const placementClass =
    showTouchControls || isCompactMobile
      ? 'fixed left-2.5 top-[4.15rem] z-20'
      : 'fixed bottom-4 left-4 z-20';

  if (collapsed) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className={`pointer-events-auto ${placementClass}`}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label={isRtl ? 'إظهار الخريطة' : 'Show GPS Map'}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/92 px-3 py-2 text-xs font-semibold text-white shadow-xl hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
        >
          <Navigation className="h-3.5 w-3.5 text-emerald-400" />
          <span>{isRtl ? 'خريطة GPS' : 'GPS'}</span>
          {gps.driveTarget && (
            <>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="font-mono-tabular text-emerald-300">
                {gps.driveTarget.distance}m
              </span>
            </>
          )}
        </button>
      </div>
    );
  }

  const labelForStop = (s: GpsDeliveryStop) =>
    `${s.platform} #${s.orderId} — ${s.neighborhood} (${s.distance}m, ${
      s.tipMultiplier && s.tipMultiplier > 1 ? `${s.tipMultiplier}x ` : ''
    }+${formatRiyal(s.bonus, lang, 0)})`;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`pointer-events-auto ${placementClass} overflow-hidden rounded-xl border border-white/15 bg-slate-950/92 shadow-[0_16px_40px_rgba(2,6,23,0.68)]`}
      style={{ width: widthPx }}
    >
      {/* Compact Header Strip */}
      <div className="flex items-center justify-between gap-1 border-b border-white/10 px-1.5 py-1">
        <div className="flex items-center gap-1 min-w-0">
          <Navigation className="h-2.5 w-2.5 shrink-0" style={{ color: targetAccent }} />
          <span className="text-[10px] font-bold tracking-tight text-white whitespace-nowrap">
            {isRtl ? 'GPS' : 'GPS'}
          </span>
          {acceptedStops.length > 0 && (
            <span className="font-mono-tabular text-[9px] font-semibold text-emerald-300 whitespace-nowrap">
              · {acceptedStops.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {viewMode === 'follow' && (
            <button
              type="button"
              onClick={() => setHeadingUp((v) => !v)}
              title={headingUp ? 'Switch to North-Up' : 'Switch to Heading-Up'}
              className={`rounded px-1.5 py-0.5 font-mono-tabular text-[9px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                headingUp
                  ? 'bg-sky-500/25 text-sky-200'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {headingUp ? 'H↑' : 'N↑'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'follow' ? 'city' : 'follow'))}
            title={viewMode === 'follow' ? 'Full City Overview' : 'Follow Vehicle'}
            className="inline-flex items-center gap-0.5 rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-bold text-zinc-200 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0"
          >
            <MapIcon className="h-2.5 w-2.5 text-amber-300" />
            <span>{viewMode === 'follow' ? (isRtl ? 'المدينة' : 'City') : isRtl ? 'تتبع' : 'Zoom'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label={isRtl ? 'تصغير الخريطة' : 'Minimize GPS'}
            className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors shrink-0"
          >
            <Minimize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Live Map Viewport */}
      <div className="relative overflow-hidden bg-slate-900/95" style={{ width: widthPx, height: heightPx }}>
        {/* Subtle grid underlay */}
        <svg
          width={widthPx}
          height={heightPx}
          viewBox={viewBox}
          className="block h-full w-full"
          role="img"
          aria-label="Real-time city GPS navigation mini-map"
        >
          <defs>
            <pattern id="gps-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="0.6"
              />
            </pattern>
            <filter id="gps-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g
            transform={
              mapRotationDeg !== 0
                ? `rotate(${mapRotationDeg.toFixed(1)} ${gps.carX.toFixed(1)} ${gps.carZ.toFixed(1)})`
                : undefined
            }
          >
            {/* City ground base */}
            <rect x="-520" y="-120" width="1220" height="380" fill="#0b1220" />
            <rect x="-520" y="-120" width="1220" height="380" fill="url(#gps-grid)" />

            {/* Side-to-side Apartment & Commercial Strips */}
            <rect x="-345" y="-50" width="785" height="17" rx="1.5" fill="#111d32" />
            <rect x="-385" y="-10" width="112" height="16" rx="1.5" fill="#131f35" />
            <rect x="-256" y="-10" width="84" height="16" rx="1.5" fill="#131f35" />
            <rect x="-385" y="30" width="112" height="16" rx="1.5" fill="#15223a" />
            <rect x="-256" y="30" width="84" height="16" rx="1.5" fill="#15223a" />
            <rect x="214" y="-10" width="23" height="16" rx="1.5" fill="#131f35" />
            <rect x="254" y="-10" width="72" height="16" rx="1.5" fill="#131f35" />
            <rect x="344" y="-10" width="114" height="16" rx="1.5" fill="#131f35" />
            <rect x="214" y="30" width="23" height="16" rx="1.5" fill="#15223a" />
            <rect x="254" y="30" width="72" height="16" rx="1.5" fill="#15223a" />
            <rect x="344" y="30" width="114" height="16" rx="1.5" fill="#15223a" />
            <rect x="-400" y="96" width="360" height="16" rx="1.5" fill="#111d32" />
            <rect x="66" y="96" width="405" height="16" rx="1.5" fill="#111d32" />

            {/* Urban City Blocks (subtle land-use footprints) */}
            <rect x="-152" y="-18" width="66" height="31" rx="2" fill="#131e33" />
            <rect x="-70" y="-18" width="142" height="31" rx="2" fill="#131e33" />
            <rect x="86" y="-18" width="150" height="31" rx="2" fill="#131e33" />
            <rect x="-118" y="36" width="36" height="17" rx="1.5" fill="#17233a" />
            <rect x="82" y="36" width="84" height="17" rx="1.5" fill="#17233a" />
            <rect x="167" y="36" width="36" height="17.5" rx="1.5" fill="#12273a" />

            {/* Road Network — accurate to models.ts */}
            {/* Rear Service Boulevard */}
            <rect
              x={REAR_LANE.x0}
              y={REAR_LANE.z0}
              width={REAR_LANE.x1 - REAR_LANE.x0}
              height={REAR_LANE.z1 - REAR_LANE.z0}
              fill="#1e293b"
            />
            {/* Front Plaza Service Strip */}
            <rect
              x={FRONT_LANE.x0}
              y={FRONT_LANE.z0}
              width={FRONT_LANE.x1 - FRONT_LANE.x0}
              height={FRONT_LANE.z1 - FRONT_LANE.z0}
              fill="#1e293b"
            />
            {/* North/South Connector Avenues */}
            {CONNECTOR_ROADS_X.map((cx) => (
              <rect key={cx} x={cx - 5.6} y={-28} width={11.2} height={92} fill="#1e293b" />
            ))}
            {/* Front Customer Parking Lot (Arbish Bites) */}
            <rect x={-24.5} y={17.8} width={49} height={29.7} rx="1.2" fill="#243248" />
            {/* Main Divided 8-Lane Makkah Highway */}
            <rect
              x={MAIN_HIGHWAY.x0}
              y={MAIN_HIGHWAY.z0}
              width={MAIN_HIGHWAY.x1 - MAIN_HIGHWAY.x0}
              height={MAIN_HIGHWAY.z1 - MAIN_HIGHWAY.z0}
              fill="#273449"
            />
            {/* Highway dashed lane dividers */}
            <line
              x1={MAIN_HIGHWAY.x0}
              y1={63.5}
              x2={MAIN_HIGHWAY.x1}
              y2={63.5}
              stroke="rgba(226,232,240,0.22)"
              strokeWidth="0.7"
              strokeDasharray="6 6"
            />
            <line
              x1={MAIN_HIGHWAY.x0}
              y1={83.5}
              x2={MAIN_HIGHWAY.x1}
              y2={83.5}
              stroke="rgba(226,232,240,0.22)"
              strokeWidth="0.7"
              strokeDasharray="6 6"
            />
            {/* Highway concrete median with real crossover gaps */}
            {[
              [-460, -273],
              [-257, -166],
              [-150, -46],
              [-34, 32],
              [48, 73],
              [84, 172],
              [196, 250],
              [268, 327],
              [343, 640],
            ].map(([x0, x1]) => (
              <line
                key={x0}
                x1={x0}
                y1={MAIN_HIGHWAY.medianZ}
                x2={x1}
                y2={MAIN_HIGHWAY.medianZ}
                stroke="#64748b"
                strokeWidth="1.5"
              />
            ))}
            {/* Elevated Expressway Viaduct */}
            <rect
              x={VIADUCT.x0}
              y={VIADUCT.z0}
              width={VIADUCT.x1 - VIADUCT.x0}
              height={VIADUCT.z1 - VIADUCT.z0}
              fill="#1b2638"
              stroke="rgba(148,163,184,0.28)"
              strokeWidth="0.7"
            />

            {/* Dynamic Zebra Crosswalks & Traffic Signals */}
            {gps.trafficSignals.map((sig) => {
              const sigColor =
                sig.state === 'red'
                  ? '#ef4444'
                  : sig.state === 'yellow'
                    ? '#f59e0b'
                    : '#10b981';
              return (
                <g key={sig.id}>
                  <title>{`${sig.label} — ${sig.state.toUpperCase()} (${sig.timeLeft}s)`}</title>
                  {/* Zebra stripes perpendicular to road */}
                  {[-3.0, -1.5, 0, 1.5, 3.0].map((oz) => (
                    <rect
                      key={oz}
                      x={sig.x - 1.5}
                      y={sig.z + oz - 0.35}
                      width="3.0"
                      height="0.7"
                      fill="rgba(241,245,249,0.52)"
                    />
                  ))}
                  {/* Compact signal head dot on north curb */}
                  <circle
                    cx={sig.x - 2.6}
                    cy={sig.z - 5.2}
                    r={viewMode === 'city' ? 3.8 : 2.9}
                    fill={sigColor}
                    stroke="#0f172a"
                    strokeWidth="1.0"
                  />
                  {/* Live pedestrians crossing */}
                  {sig.pedestrians.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={p.x}
                      cy={p.z}
                      r={viewMode === 'city' ? 2.4 : 1.7}
                      fill="#f8fafc"
                      stroke="#0f172a"
                      strokeWidth="0.7"
                    />
                  ))}
                </g>
              );
            })}

            {/* Queued Next Order Route Leg (preview) */}
            {nextQueuedLeg && nextQueuedLeg.length >= 2 && (
              <polyline
                points={toPolylinePoints(nextQueuedLeg)}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.9"
                strokeOpacity="0.6"
                strokeDasharray="4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Active GPS Route Polyline */}
            {activeRoutePts.length >= 2 && (
              <>
                <polyline
                  points={toPolylinePoints(activeRoutePts)}
                  fill="none"
                  stroke={targetAccent}
                  strokeWidth="4.8"
                  strokeOpacity="0.28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={toPolylinePoints(activeRoutePts)}
                  fill="none"
                  stroke={targetAccent}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={gps.driveTarget?.kind === 'delivery' ? '6 3' : undefined}
                  filter="url(#gps-glow)"
                />
              </>
            )}

            {/* Landmarks: Competitors, Plaza, Arbish HQ, Home */}
            {gps.landmarks.map((lm) => {
              if (lm.kind === 'arbish') {
                return (
                  <g key={lm.id} transform={`translate(${lm.x}, ${lm.z})`}>
                    <rect
                      x="-6.2"
                      y="-5.8"
                      width="12.4"
                      height="11.6"
                      rx="2"
                      fill="#f59e0b"
                      stroke="#0f172a"
                      strokeWidth="1.2"
                    />
                    <text
                      y="2.4"
                      textAnchor="middle"
                      fontSize="6.5"
                      fontWeight="800"
                      fill="#0f172a"
                      transform={mapRotationDeg !== 0 ? `rotate(${-mapRotationDeg.toFixed(1)})` : undefined}
                    >
                      A
                    </text>
                  </g>
                );
              }
              if (lm.kind === 'home') {
                return (
                  <g key={lm.id} transform={`translate(${lm.x}, ${lm.z})`}>
                    <circle r="5.6" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.2" />
                    <text
                      y="2.2"
                      textAnchor="middle"
                      fontSize="6.2"
                      fontWeight="800"
                      fill="#0f172a"
                      transform={mapRotationDeg !== 0 ? `rotate(${-mapRotationDeg.toFixed(1)})` : undefined}
                    >
                      H
                    </text>
                  </g>
                );
              }
              return (
                <circle
                  key={lm.id}
                  cx={lm.x}
                  cy={lm.z}
                  r={lm.kind === 'competitor' ? 2.4 : 1.7}
                  fill={lm.accentHex ?? '#94a3b8'}
                  fillOpacity={lm.kind === 'competitor' ? 0.72 : 0.45}
                />
              );
            })}

            {/* Live Customer Positions */}
            {gps.customerDots.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.z}
                r={dot.kind === 'vip' ? 2.2 : dot.kind === 'family' ? 1.9 : 1.4}
                fill={
                  dot.kind === 'vip'
                    ? '#facc15'
                    : dot.kind === 'family'
                      ? '#c084fc'
                      : '#e2e8f0'
                }
                fillOpacity={0.85}
              />
            ))}

            {/* Pending Online Delivery Orders (clickable to accept!) */}
            {pendingStops.map((s) => (
              <g
                key={s.orderId}
                transform={`translate(${s.x}, ${s.z})`}
                className={onAcceptOrder ? 'cursor-pointer' : undefined}
                onClick={() => onAcceptOrder?.(s.orderId)}
              >
                <title>{`${labelForStop(s)} — ${isRtl ? 'اضغط للقبول' : 'Click to accept'}`}</title>
                <circle r="4.2" fill="#0f172a" fillOpacity="0.82" stroke="#f59e0b" strokeWidth="1.4" />
                <circle r="1.4" fill="#fbbf24" />
              </g>
            ))}

            {/* Queued Accepted Delivery Orders */}
            {acceptedStops
              .filter((s) => !s.isActive)
              .map((s) => (
                <g key={s.orderId} transform={`translate(${s.x}, ${s.z})`}>
                  <title>{labelForStop(s)}</title>
                  <rect
                    x="-3.6"
                    y="-3.6"
                    width="7.2"
                    height="7.2"
                    rx="1"
                    transform="rotate(45)"
                    fill="#38bdf8"
                    stroke="#0f172a"
                    strokeWidth="1.2"
                  />
                </g>
              ))}

            {/* Active Delivery Route Drop-Off Beacon */}
            {acceptedStops
              .filter((s) => s.isActive)
              .map((s) => (
                <g key={s.orderId} transform={`translate(${s.x}, ${s.z})`}>
                  <title>{labelForStop(s)}</title>
                  <circle
                    r="8.5"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                    className="animate-ping motion-reduce:animate-none"
                    style={{ transformOrigin: '0px 0px', animationDuration: '2s' }}
                  />
                  <circle r="5.2" fill="#10b981" stroke="#0f172a" strokeWidth="1.4" />
                  <circle r="1.8" fill="#ecfdf5" />
                </g>
              ))}

            {/* Active Home / Work Drive Beacon */}
            {gps.driveTarget && gps.driveTarget.kind !== 'delivery' && (
              <g transform={`translate(${gps.driveTarget.x}, ${gps.driveTarget.z})`}>
                <circle
                  r="9"
                  fill="none"
                  stroke={targetAccent}
                  strokeWidth="1.6"
                  strokeOpacity="0.65"
                  className="animate-ping motion-reduce:animate-none"
                  style={{ transformOrigin: '0px 0px', animationDuration: '2s' }}
                />
              </g>
            )}

            {/* Player SUV Marker */}
            <g
              transform={`translate(${gps.carX}, ${gps.carZ}) rotate(${carAngleDeg.toFixed(1)})`}
            >
              {/* Soft directional cone */}
              <path
                d="M 0 -2 L -7 -16 A 17 17 0 0 1 7 -16 Z"
                fill="rgba(56,189,248,0.16)"
              />
              {/* Crisp vehicle navigation chevron */}
              <path
                d="M 0 -6.4 L 4.8 4.4 L 0 2.0 L -4.8 4.4 Z"
                fill="#f8fafc"
                stroke="#0284c7"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </svg>

        {/* Off-screen Target Bearing Arrow */}
        {offscreenBearing && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${offscreenBearing.leftPct}%`,
              top: `${offscreenBearing.topPct}%`,
            }}
          >
            <div
              className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-950/90 border border-white/25 shadow-md"
              style={{ transform: `rotate(${offscreenBearing.angleDeg.toFixed(1)}deg)` }}
            >
              <Navigation className="h-3 w-3" style={{ color: targetAccent }} />
            </div>
          </div>
        )}

        {/* Rotating North Compass Chip */}
        <div
          className="pointer-events-none absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-950/85 border border-white/15"
          title="North"
        >
          <span
            className="font-mono-tabular text-[9px] font-extrabold text-amber-300 leading-none"
            style={{ transform: `rotate(${mapRotationDeg.toFixed(1)}deg)` }}
          >
            N
          </span>
        </div>

        {/* City Overview Quick Legend (subtle corner text) */}
        {viewMode === 'city' && !isCompactMobile && (
          <div className="pointer-events-none absolute bottom-1 left-1.5 flex items-center gap-2 rounded bg-slate-950/80 px-1.5 py-0.5 text-[9px] text-zinc-300">
            <span className="inline-flex items-center gap-1">
              <Store className="h-2.5 w-2.5 text-amber-400" />A
            </span>
            <span className="inline-flex items-center gap-1">
              <Home className="h-2.5 w-2.5 text-sky-400" />H
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="h-2.5 w-2.5 text-zinc-200" />{gps.customerDots.length}
            </span>
          </div>
        )}
      </div>

      {/* Clean Unboxed Telemetry Footer */}
      <div className="border-t border-white/10 px-1.5 py-1">
        {gps.driveTarget ? (
          <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 text-[9px]">
            <span className="font-semibold text-white truncate max-w-[82px]">
              {gps.driveTarget.label}
            </span>
            <div className="flex items-center gap-1 font-mono-tabular text-zinc-300">
              <span className="font-bold" style={{ color: targetAccent }}>
                {gps.driveTarget.distance}m
              </span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span>{formatEta(gps.driveTarget.distance, gps.speedKmh)}</span>
              {gps.driveTarget.bonus ? (
                <>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  {gps.driveTarget.tipMultiplier && gps.driveTarget.tipMultiplier > 1 ? (
                    <span
                      className={`font-extrabold ${
                        gps.driveTarget.tipMultiplier >= 2
                          ? 'text-amber-300'
                          : gps.driveTarget.tipMultiplier >= 1.5
                            ? 'text-emerald-300'
                            : 'text-sky-300'
                      }`}
                    >
                      {gps.driveTarget.tipMultiplier}x
                    </span>
                  ) : null}
                  <span className="font-bold text-emerald-300">
                    +{formatRiyal(gps.driveTarget.bonus, lang, 0)}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400">
            <span className="inline-flex items-center gap-1 truncate">
              <Compass className="h-3 w-3 text-zinc-500 shrink-0" />
              {pendingStops.length > 0
                ? isRtl
                  ? `${pendingStops.length} طلب متاح على الخريطة`
                  : `${pendingStops.length} pending order${pendingStops.length > 1 ? 's' : ''} pinned`
                : isRtl
                  ? 'لا يوجد مسار توصيل نشط'
                  : 'Free drive · Makkah Blvd'}
            </span>
            <span className="font-mono-tabular text-zinc-300 shrink-0">
              {gps.customerDots.length} <User className="inline h-2.5 w-2.5 -mt-0.5" />
            </span>
          </div>
        )}
        {/* Nearest Signal Alert Line (clean unboxed text) */}
        {gps.nearestSignal && (
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-white/10 pt-1 text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-semibold truncate">
              <span
                className="inline-block h-2 w-2 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    gps.nearestSignal.state === 'red'
                      ? '#ef4444'
                      : gps.nearestSignal.state === 'yellow'
                        ? '#f59e0b'
                        : '#10b981',
                }}
              />
              <span
                className={
                  gps.nearestSignal.state === 'red'
                    ? 'text-rose-300'
                    : gps.nearestSignal.state === 'yellow'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }
              >
                {gps.nearestSignal.state === 'red'
                  ? isRtl
                    ? 'قف'
                    : 'STOP'
                  : gps.nearestSignal.state === 'yellow'
                    ? isRtl
                      ? 'تمهل'
                      : 'SLOW'
                    : isRtl
                      ? 'انطلق'
                      : 'GO'}
              </span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-300 truncate">{gps.nearestSignal.label}</span>
            </span>
            <span className="font-mono-tabular text-zinc-300 shrink-0">
              {gps.nearestSignal.distance}m · {gps.nearestSignal.timeLeft}s
              {gps.nearestSignal.pedestrianActive ? (isRtl ? ' · مشاة' : ' · Walk') : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

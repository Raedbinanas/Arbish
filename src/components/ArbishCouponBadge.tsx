import React, { useId } from 'react';

interface ArbishCouponBadgeProps {
  /** Diameter in pixels (default 84 for full seal; < 40 renders crisp mini badge) */
  size?: number;
  /** Optional muted/locked preview when milestone isn't unlocked yet */
  locked?: boolean;
  /** Optional custom CSS class on wrapper */
  className?: string;
}

/**
 * Generates a smooth 24-lobe scalloped/bottle-cap circular SVG path centered at (cx, cy).
 */
function buildScallopedCirclePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  lobes = 24
): string {
  const step = (Math.PI * 2) / lobes;
  const parts: string[] = [];

  for (let i = 0; i < lobes; i++) {
    const a0 = i * step;
    const aMid = a0 + step * 0.5;
    const a1 = (i + 1) * step;

    const x0 = cx + Math.cos(a0) * innerR;
    const y0 = cy + Math.sin(a0) * innerR;
    const xCtrl = cx + Math.cos(aMid) * outerR;
    const yCtrl = cy + Math.sin(aMid) * outerR;
    const x1 = cx + Math.cos(a1) * innerR;
    const y1 = cy + Math.sin(a1) * innerR;

    if (i === 0) {
      parts.push(`M ${x0.toFixed(2)} ${y0.toFixed(2)}`);
    }
    parts.push(`Q ${xCtrl.toFixed(2)} ${yCtrl.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const SEAL_PATH = buildScallopedCirclePath(100, 100, 96, 91.5, 26);

export const ArbishCouponBadge: React.FC<ArbishCouponBadgeProps> = ({
  size = 84,
  locked = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `arbish-seal-bg-${uid}`;
  const rimGradId = `arbish-seal-rim-${uid}`;
  const topArcId = `arbish-seal-top-${uid}`;
  const bottomArcId = `arbish-seal-bottom-${uid}`;
  const isMini = size < 42;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label="Arbish Bites Discount Coupon 15% Off"
      className={`shrink-0 select-none ${
        locked ? 'opacity-55 grayscale-[35%]' : 'drop-shadow-[0_6px_14px_rgba(127,29,29,0.5)]'
      } ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx="42%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#D63232" />
          <stop offset="65%" stopColor="#B92020" />
          <stop offset="100%" stopColor="#8B1414" />
        </radialGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF5F0" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#F5DCD6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#8B1414" stopOpacity="0.85" />
        </linearGradient>

        {/* Top arc (left-to-right clockwise across top) */}
        <path id={topArcId} d="M 32 95 A 68 68 0 0 1 168 95" fill="none" />
        {/* Bottom arc (left-to-right counterclockwise across bottom so text reads upright) */}
        <path id={bottomArcId} d="M 22 104 A 78 78 0 0 0 178 104" fill="none" />
      </defs>

      {/* Outer scalloped crimson sticker */}
      <path d={SEAL_PATH} fill={`url(#${gradId})`} stroke={`url(#${rimGradId})`} strokeWidth="2.5" />

      {/* Subtle inner highlight ring */}
      <circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke="rgba(250, 245, 240, 0.2)"
        strokeWidth="1.2"
      />

      {isMini ? (
        <>
          <circle
            cx="100"
            cy="100"
            r="75"
            fill="none"
            stroke="rgba(250, 245, 240, 0.65)"
            strokeWidth="3.5"
          />
          <g transform="translate(100 100) skewX(-9) translate(-100 -100)">
            <text
              x="100"
              y="98"
              textAnchor="middle"
              fill="#FAF5F0"
              fontSize="62"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, 'Arial Narrow', sans-serif"
              letterSpacing="-1"
            >
              15%
            </text>
            <text
              x="100"
              y="144"
              textAnchor="middle"
              fill="#FAF5F0"
              fontSize="38"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, 'Arial Narrow', sans-serif"
              letterSpacing="1.5"
            >
              OFF
            </text>
          </g>
        </>
      ) : (
        <>
          {/* Fine cream side arcs bridging top "ARBISH BITES" and bottom "SMASH TO PERFECTION" */}
          <path
            d="M 25 112 A 76 76 0 0 1 56 38"
            fill="none"
            stroke="rgba(250, 245, 240, 0.6)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M 144 38 A 76 76 0 0 1 175 112"
            fill="none"
            stroke="rgba(250, 245, 240, 0.6)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Top curved brand mark */}
          <text
            fill="#FAF5F0"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="2.2"
          >
            <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
              ARBISH BITES
            </textPath>
          </text>

          {/* Center slanted bold stacked title matching reference seal */}
          <g transform="translate(100 100) skewX(-10) translate(-100 -100)">
            <text
              x="100"
              y="84"
              textAnchor="middle"
              fill="#FAF5F0"
              fontSize="29.5"
              fontWeight="900"
              fontFamily="'Impact', 'Arial Narrow', system-ui, sans-serif"
              letterSpacing="0.5"
            >
              DISCOUNT
            </text>
            <text
              x="103"
              y="114"
              textAnchor="middle"
              fill="#FAF5F0"
              fontSize="29.5"
              fontWeight="900"
              fontFamily="'Impact', 'Arial Narrow', system-ui, sans-serif"
              letterSpacing="0.5"
            >
              COUPON
            </text>
            <text
              x="98"
              y="146"
              textAnchor="middle"
              fill="#FAF5F0"
              fontSize="28"
              fontWeight="900"
              fontFamily="'Impact', 'Arial Narrow', system-ui, sans-serif"
              letterSpacing="0.4"
            >
              15% OFF
            </text>
          </g>

          {/* Bottom curved tagline */}
          <text
            fill="#FAF5F0"
            fontSize="12.5"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="1.8"
          >
            <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
              SMASH TO PERFECTION
            </textPath>
          </text>
        </>
      )}
    </svg>
  );
};

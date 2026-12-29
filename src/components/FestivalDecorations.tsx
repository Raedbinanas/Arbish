import React from 'react';
import {
  Crown,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { FESTIVAL_THEME_LABELS, Language } from '../game/i18n';
import { FestivalThemeId } from '../game/types';
import { getFestivalUiTheme } from '../game/festivalUi';

export const FestivalThemeIcon: React.FC<{
  theme: FestivalThemeId;
  className?: string;
}> = ({ theme, className = 'h-3.5 w-3.5' }) => {
  switch (theme) {
    case 'eid':
      return <Sparkles className={className} />;
    case 'ramadan':
      return <Moon className={className} />;
    case 'sheru':
      return <Crown className={className} />;
    default:
      return <Sun className={className} />;
  }
};

export const FestivalBadge: React.FC<{
  theme: FestivalThemeId;
  lang: Language;
  compact?: boolean;
}> = ({ theme, lang, compact = false }) => {
  if (theme === 'normal') return null;
  const ui = getFestivalUiTheme(theme);
  const label = FESTIVAL_THEME_LABELS[lang][theme];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border font-semibold whitespace-nowrap ${
        compact ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-[10px]'
      } ${ui.badgeClass}`}
    >
      <FestivalThemeIcon theme={theme} className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      <span>{label.name}</span>
    </span>
  );
};

/**
 * Decorative top garland / motif strip rendered inside storefront plaque & loading cards
 */
export const FestivalPlaqueMotif: React.FC<{ theme: FestivalThemeId }> = ({ theme }) => {
  if (theme === 'normal') return null;

  if (theme === 'ramadan' || theme === 'eid') {
    const lanternColor = theme === 'ramadan' ? '#f59e0b' : '#10b981';
    const accentColor = theme === 'ramadan' ? '#818cf8' : '#fbbf24';
    const xs = [55, 165, 300, 435, 545];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden">
        <svg viewBox="0 0 600 32" className="h-7 w-full" preserveAspectRatio="none">
          <path
            d="M0,3 Q150,15 300,3 T600,3"
            fill="none"
            stroke={lanternColor}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          {xs.map((x, idx) => (
            <g key={idx} transform={`translate(${x}, ${idx === 2 ? 4 : 8})`}>
              <line x1="0" y1="0" x2="0" y2="7" stroke={accentColor} strokeWidth="1.2" />
              <polygon
                points="-4,7 4,7 6,13 0,18 -6,13"
                fill={idx % 2 === 0 ? lanternColor : accentColor}
                fillOpacity="0.88"
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (theme === 'sheru') {
    const xs = [70, 185, 300, 415, 530];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden">
        <svg viewBox="0 0 600 28" className="h-6 w-full" preserveAspectRatio="none">
          <line x1="0" y1="3" x2="600" y2="3" stroke="#facc15" strokeWidth="1.4" strokeOpacity="0.6" />
          {xs.map((x, idx) => (
            <g key={idx} transform={`translate(${x}, 3)`}>
              <line x1="0" y1="0" x2="0" y2="6" stroke="#f8fafc" strokeWidth="1.1" strokeOpacity="0.55" />
              <polygon
                points="0,6 5,11 0,16 -5,11"
                fill={idx === 2 ? '#facc15' : '#fef08a'}
                fillOpacity="0.88"
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return null;
};

const AMBIENT_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  leftPct: `${((i * 19 + 7) % 94) + 3}%`,
  delaySec: `${((i * 0.7) % 6).toFixed(1)}s`,
  durationSec: `${(7 + (i % 5) * 1.4).toFixed(1)}s`,
  sizePx: 4 + (i % 3) * 2,
}));

/**
 * Lightweight ambient overlay particles for non-intrusive festival atmosphere
 * Only uses compositor transforms/opacity and disables under prefers-reduced-motion.
 */
export const FestivalAmbientOverlay: React.FC<{
  theme: FestivalThemeId;
  active: boolean;
}> = ({ theme, active }) => {
  if (!active || theme === 'normal') return null;

  const colorFor = (idx: number) => {
    switch (theme) {
      case 'eid':
        return idx % 2 === 0 ? 'rgba(16,185,129,0.55)' : 'rgba(251,191,36,0.6)';
      case 'ramadan':
        return idx % 2 === 0 ? 'rgba(245,158,11,0.65)' : 'rgba(129,140,248,0.55)';
      case 'sheru':
        return idx % 2 === 0 ? 'rgba(250,204,21,0.62)' : 'rgba(248,250,252,0.55)';
      default:
        return 'transparent';
    }
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-15 overflow-hidden fest-ambient-layer"
    >
      {AMBIENT_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="fest-ambient-flake"
          style={{
            left: p.leftPct,
            width: `${p.sizePx}px`,
            height: `${p.sizePx}px`,
            backgroundColor: colorFor(p.id),
            animationDelay: p.delaySec,
            animationDuration: p.durationSec,
          }}
        />
      ))}
    </div>
  );
};

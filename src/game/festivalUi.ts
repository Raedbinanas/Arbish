import { FestivalThemeId } from './types';

export interface FestivalUiTheme {
  id: FestivalThemeId;
  accentHex: string;
  secondaryHex: string;
  modalSurfaceClass: string;
  plaqueClass: string;
  plaqueGlowTopClass: string;
  plaqueGlowBottomClass: string;
  plaqueLineClass: string;
  hudStripClass: string;
  hudDockClass: string;
  cardSurfaceClass: string;
  primaryButtonClass: string;
  activeStationClass: string;
  activeTabClass: string;
  progressBarClass: string;
  brandTitleClass: string;
  brandSubClass: string;
  badgeClass: string;
}

export const FESTIVAL_UI_THEMES: Record<FestivalThemeId, FestivalUiTheme> = {
  normal: {
    id: 'normal',
    accentHex: '#ef4444',
    secondaryHex: '#3b82f6',
    modalSurfaceClass:
      'border-white/14 bg-zinc-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)]',
    plaqueClass:
      'border-white/12 bg-[#0B0C10] shadow-[0_0_32px_rgba(239,68,68,0.2)]',
    plaqueGlowTopClass: 'bg-red-600/20',
    plaqueGlowBottomClass: 'bg-blue-600/20',
    plaqueLineClass:
      'from-red-500 via-amber-400 to-blue-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]',
    hudStripClass:
      'border-white/15 bg-zinc-950/92 shadow-[0_10px_28px_rgba(0,0,0,0.45)]',
    hudDockClass:
      'border-white/15 bg-zinc-950/94 shadow-[0_12px_30px_rgba(0,0,0,0.52)]',
    cardSurfaceClass: 'border-white/10 bg-zinc-900/90',
    primaryButtonClass:
      'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-red-900/30 hover:from-red-500 hover:to-rose-500',
    activeStationClass:
      'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]',
    activeTabClass: 'bg-sky-500 text-zinc-950 shadow',
    progressBarClass: 'bg-gradient-to-r from-red-600 via-red-400 to-amber-300',
    brandTitleClass: 'text-red-400',
    brandSubClass: 'border-red-500/35 bg-[#0B0C10] shadow-[0_0_12px_rgba(239,68,68,0.28)]',
    badgeClass: 'border-red-400/40 bg-red-500/15 text-red-200',
  },
  eid: {
    id: 'eid',
    accentHex: '#10b981',
    secondaryHex: '#fbbf24',
    modalSurfaceClass:
      'border-emerald-400/38 bg-[#06140f]/95 shadow-[0_24px_80px_rgba(16,185,129,0.24)]',
    plaqueClass:
      'border-emerald-400/38 bg-gradient-to-br from-[#071d14] via-[#081711] to-[#1a1608] shadow-[0_0_34px_rgba(16,185,129,0.26)]',
    plaqueGlowTopClass: 'bg-emerald-400/24',
    plaqueGlowBottomClass: 'bg-amber-400/24',
    plaqueLineClass:
      'from-emerald-400 via-amber-300 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.65)]',
    hudStripClass:
      'border-emerald-400/32 bg-[#061510]/92 shadow-[0_10px_28px_rgba(16,185,129,0.22)]',
    hudDockClass:
      'border-emerald-400/32 bg-[#061510]/94 shadow-[0_12px_30px_rgba(251,191,36,0.18)]',
    cardSurfaceClass: 'border-emerald-400/20 bg-[#0b2119]/90',
    primaryButtonClass:
      'bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 text-white shadow-emerald-950/40 hover:from-emerald-500 hover:to-amber-400',
    activeStationClass:
      'bg-gradient-to-r from-emerald-500 to-amber-400 text-zinc-950 font-bold shadow-[0_0_12px_rgba(16,185,129,0.45)]',
    activeTabClass: 'bg-emerald-400 text-zinc-950 shadow',
    progressBarClass: 'bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300',
    brandTitleClass: 'text-emerald-300',
    brandSubClass: 'border-emerald-400/45 bg-[#081c15] shadow-[0_0_14px_rgba(16,185,129,0.32)]',
    badgeClass: 'border-emerald-400/45 bg-emerald-500/18 text-emerald-200',
  },
  ramadan: {
    id: 'ramadan',
    accentHex: '#f59e0b',
    secondaryHex: '#818cf8',
    modalSurfaceClass:
      'border-amber-400/38 bg-[#0c091a]/95 shadow-[0_24px_80px_rgba(245,158,11,0.24)]',
    plaqueClass:
      'border-amber-400/38 bg-gradient-to-br from-[#191224] via-[#0e0b1f] to-[#1e1409] shadow-[0_0_34px_rgba(245,158,11,0.26)]',
    plaqueGlowTopClass: 'bg-amber-400/26',
    plaqueGlowBottomClass: 'bg-indigo-500/26',
    plaqueLineClass:
      'from-amber-400 via-yellow-200 to-indigo-400 shadow-[0_0_10px_rgba(245,158,11,0.65)]',
    hudStripClass:
      'border-amber-400/32 bg-[#0d0a1c]/92 shadow-[0_10px_28px_rgba(245,158,11,0.2)]',
    hudDockClass:
      'border-amber-400/32 bg-[#0d0a1c]/94 shadow-[0_12px_30px_rgba(129,140,248,0.22)]',
    cardSurfaceClass: 'border-amber-400/20 bg-[#15102b]/90',
    primaryButtonClass:
      'bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 text-white shadow-amber-950/40 hover:from-amber-400 hover:to-indigo-500',
    activeStationClass:
      'bg-gradient-to-r from-amber-500 to-indigo-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.45)]',
    activeTabClass: 'bg-amber-400 text-zinc-950 shadow',
    progressBarClass: 'bg-gradient-to-r from-amber-400 via-yellow-200 to-indigo-400',
    brandTitleClass: 'text-amber-300',
    brandSubClass: 'border-amber-400/45 bg-[#130e24] shadow-[0_0_14px_rgba(245,158,11,0.32)]',
    badgeClass: 'border-amber-400/45 bg-amber-500/18 text-amber-200',
  },
  sheru: {
    id: 'sheru',
    accentHex: '#facc15',
    secondaryHex: '#f8fafc',
    modalSurfaceClass:
      'border-amber-300/45 bg-[#0b090e]/95 shadow-[0_24px_80px_rgba(250,204,21,0.22)]',
    plaqueClass:
      'border-amber-300/45 bg-gradient-to-br from-[#16120b] via-[#0c0a0f] to-[#1a160c] shadow-[0_0_34px_rgba(250,204,21,0.24)]',
    plaqueGlowTopClass: 'bg-amber-400/24',
    plaqueGlowBottomClass: 'bg-yellow-200/18',
    plaqueLineClass:
      'from-amber-400 via-yellow-200 to-amber-500 shadow-[0_0_10px_rgba(250,204,21,0.65)]',
    hudStripClass:
      'border-amber-300/38 bg-[#0e0b0a]/92 shadow-[0_10px_28px_rgba(250,204,21,0.18)]',
    hudDockClass:
      'border-amber-300/38 bg-[#0e0b0a]/94 shadow-[0_12px_30px_rgba(250,204,21,0.18)]',
    cardSurfaceClass: 'border-amber-400/24 bg-[#17130d]/90',
    primaryButtonClass:
      'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-zinc-950 font-bold shadow-amber-950/40 hover:from-amber-300 hover:to-yellow-300',
    activeStationClass:
      'bg-gradient-to-r from-amber-400 to-yellow-300 text-zinc-950 font-bold shadow-[0_0_12px_rgba(250,204,21,0.48)]',
    activeTabClass: 'bg-amber-400 text-zinc-950 shadow',
    progressBarClass: 'bg-gradient-to-r from-amber-400 via-yellow-200 to-white',
    brandTitleClass: 'text-amber-300',
    brandSubClass: 'border-amber-300/50 bg-[#141009] shadow-[0_0_14px_rgba(250,204,21,0.3)]',
    badgeClass: 'border-amber-300/50 bg-amber-500/20 text-amber-200',
  },
};

export function getFestivalUiTheme(theme: FestivalThemeId | undefined): FestivalUiTheme {
  if (!theme) return FESTIVAL_UI_THEMES.normal;
  return FESTIVAL_UI_THEMES[theme] ?? FESTIVAL_UI_THEMES.normal;
}

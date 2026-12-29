import React, { useEffect, useRef, useState } from 'react';
import { getFestivalUiTheme } from '../game/festivalUi';
import {
  DEV_STUDIO_NAME,
  FestivalThemeId,
  loadGameSettings,
  STUDIO_LOGO_ASSET_URL,
  STUDIO_NAME,
} from '../game/types';
import { FestivalPlaqueMotif } from './FestivalDecorations';

interface LoadingScreenProps {
  festivalTheme?: FestivalThemeId;
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  festivalTheme,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [showStudio, setShowStudio] = useState(false);
  const [studioVisible, setStudioVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const activeTheme = festivalTheme ?? loadGameSettings().festivalTheme;
  const fest = getFestivalUiTheme(activeTheme);

  useEffect(() => {
    const start = performance.now();
    const loadDuration = 5000;
    const studioDuration = 2100;
    let rafId = 0;
    let fadeInTimer = 0;
    let studioTimer = 0;
    let doneTimer = 0;
    let completed = false;

    const finishLoading = () => {
      if (completed) return;
      completed = true;
      setProgress(100);
      setShowStudio(true);
      fadeInTimer = window.setTimeout(() => setStudioVisible(true), 20);
      studioTimer = window.setTimeout(() => {
        setFadingOut(true);
        doneTimer = window.setTimeout(() => {
          onCompleteRef.current();
        }, 300);
      }, studioDuration);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / loadDuration);
      const eased = 1 - Math.pow(1 - ratio, 2.0);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishLoading();
      }
    };

    rafId = requestAnimationFrame(tick);
    const safetyTimer = window.setTimeout(finishLoading, loadDuration + 250);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(fadeInTimer);
      window.clearTimeout(studioTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090814] px-4 py-6 transition-opacity duration-300 select-none ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {showStudio ? (
        <div
          className={`flex flex-col items-center justify-center text-center px-6 transition-opacity duration-300 ${
            studioVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="text-xs sm:text-sm font-display font-semibold tracking-[0.42em] text-zinc-400 uppercase">
            A GAME BY
          </div>
          <div className="mt-4 flex flex-col items-center gap-3">
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#ff3630]/60 bg-white p-1.5 shadow-[0_0_32px_rgba(255,54,48,0.45)]">
              <img
                src={STUDIO_LOGO_ASSET_URL}
                alt={STUDIO_NAME}
                className="h-24 w-24 sm:h-32 sm:w-32 rounded-xl object-contain"
              />
            </div>
            <div className="flex items-baseline justify-center gap-2 sm:gap-2.5">
              <span className="font-script text-4xl sm:text-6xl leading-none text-[#ff3630] drop-shadow-[0_0_20px_rgba(255,48,42,0.85)]">
                Burger&apos;s
              </span>
              <span className="font-display text-2xl sm:text-4xl font-bold tracking-[0.18em] text-white uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.55)]">
                studio
              </span>
            </div>
          </div>
          <div
            className={`mt-4 h-0.5 w-36 rounded-full bg-gradient-to-r opacity-90 ${fest.plaqueLineClass}`}
          />
          <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm font-display tracking-wider text-zinc-300">
            <span className="uppercase tracking-[0.22em] text-zinc-400 font-semibold">Dev:</span>
            <span className="font-bold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.45)]">
              {DEV_STUDIO_NAME}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`relative w-full max-w-3xl overflow-hidden rounded-xl border ${fest.plaqueClass}`}
          >
            <FestivalPlaqueMotif theme={activeTheme} />
            <img
              src="/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png"
              alt="My Shift at Arbish Bites"
              className="block max-h-[76vh] w-full h-auto object-contain"
            />
          </div>

          {/* Slim Progress Bar */}
          <div className="mt-5 flex w-full max-w-md flex-col items-center gap-2">
            <div className="h-1.5 w-56 sm:w-72 overflow-hidden rounded-full bg-zinc-900 border border-white/10">
              <div
                className={`h-full rounded-full transition-[width] duration-75 ${fest.progressBarClass}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

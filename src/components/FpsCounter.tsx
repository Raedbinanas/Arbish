import React, { useEffect, useState } from 'react';

export const FpsCounter: React.FC = () => {
  const [fps, setFps] = useState<number>(60);

  useEffect(() => {
    let frameCount = 0;
    let lastSampleTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      frameCount += 1;
      const elapsed = now - lastSampleTime;
      if (elapsed >= 450) {
        const currentFps = Math.min(999, Math.max(1, Math.round((frameCount * 1000) / elapsed)));
        setFps(currentFps);
        frameCount = 0;
        lastSampleTime = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const valueColor =
    fps >= 50 ? 'text-emerald-400' : fps >= 30 ? 'text-amber-400' : 'text-red-400';
  const dotColor =
    fps >= 50 ? 'bg-emerald-400' : fps >= 30 ? 'bg-amber-400' : 'bg-red-400';

  return (
    <div
      aria-label={`Frames per second: ${fps}`}
      className="pointer-events-none select-none fixed bottom-[max(0.25rem,env(safe-area-inset-bottom))] right-1.5 sm:bottom-2.5 sm:right-2.5 z-30 flex items-center gap-1 rounded-md border border-white/15 bg-zinc-950/92 px-1.5 py-0.5 font-mono-tabular shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span className={`text-[10px] sm:text-xs font-bold leading-none ${valueColor}`}>{fps}</span>
      <span className="hidden sm:inline text-[9px] font-semibold uppercase tracking-wider text-zinc-400 leading-none">
        FPS
      </span>
    </div>
  );
};

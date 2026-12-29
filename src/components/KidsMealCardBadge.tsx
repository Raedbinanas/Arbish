import React from 'react';
import { Lock } from 'lucide-react';
import { KIDS_MEAL_CARD_CLOSED_SRC } from '../game/types';

interface KidsMealCardBadgeProps {
  size?: number;
  locked?: boolean;
  className?: string;
}

export const KidsMealCardBadge: React.FC<KidsMealCardBadgeProps> = ({
  size = 48,
  locked = false,
  className = '',
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-lg border ${
        locked
          ? 'border-white/15 bg-zinc-900/90 opacity-60 grayscale'
          : 'border-emerald-400/55 bg-gradient-to-br from-emerald-950 via-zinc-900 to-amber-950 shadow-[0_4px_14px_rgba(16,185,129,0.28)]'
      } ${className}`}
    >
      <img
        src={KIDS_MEAL_CARD_CLOSED_SRC}
        alt="Arbish Kids Meal Card"
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain p-0.5"
      />
      {locked && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/45">
          <Lock className="h-3.5 w-3.5 text-zinc-200" />
        </span>
      )}
    </div>
  );
};

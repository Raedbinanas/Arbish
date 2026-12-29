import React from 'react';
import { Lock } from 'lucide-react';
import { BURGER_100_CARD_CLOSED_SRC } from '../game/types';

interface Burger100CouponBadgeProps {
  size?: number;
  locked?: boolean;
  className?: string;
}

export const Burger100CouponBadge: React.FC<Burger100CouponBadgeProps> = ({
  size = 48,
  locked = false,
  className = '',
}) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-lg border ${
        locked
          ? 'border-white/15 bg-zinc-900/90 opacity-65 grayscale'
          : 'border-rose-400/60 bg-gradient-to-br from-rose-950 via-zinc-900 to-amber-950 shadow-[0_4px_14px_rgba(244,63,94,0.3)]'
      } ${className}`}
    >
      <img
        src={BURGER_100_CARD_CLOSED_SRC}
        alt="Arbish Bites 15% Off Burger Coupon"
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

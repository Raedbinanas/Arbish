import React, { useEffect, useState } from 'react';
import { ArrowUp, Check, Delete, Gamepad2, RotateCcw, Space, X } from 'lucide-react';
import { Language } from '../game/i18n';

interface ConsoleKeyboardModalProps {
  open: boolean;
  lang: Language;
  label: string;
  initialValue: string;
  maxLength?: number;
  uppercaseOnly?: boolean;
  onConfirm: (value: string) => void;
  onClose: () => void;
}

const KEY_ROWS_LOWER = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '-'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '_', '.'],
];

const QUICK_TAGS = ['MakkahChef', 'ArbishPro', 'SmashKing', 'GrillBoss', 'NightShift'];

export const ConsoleKeyboardModal: React.FC<ConsoleKeyboardModalProps> = ({
  open,
  lang,
  label,
  initialValue,
  maxLength = 18,
  uppercaseOnly = false,
  onConfirm,
  onClose,
}) => {
  const [text, setText] = useState(initialValue);
  const [shift, setShift] = useState(uppercaseOnly);

  useEffect(() => {
    if (open) {
      setText(initialValue);
      setShift(uppercaseOnly);
    }
  }, [open, initialValue, uppercaseOnly]);

  if (!open) return null;

  const isAr = lang === 'ar';

  const appendChar = (ch: string) => {
    const out = uppercaseOnly || shift ? ch.toUpperCase() : ch;
    setText((prev) => (prev.length >= maxLength ? prev : `${prev}${out}`));
  };

  return (
    <div
      data-gamepad-scope="console-keyboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-3 sm:p-4"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-2xl rounded-2xl border border-sky-400/40 bg-zinc-950 p-4 sm:p-5 shadow-[0_24px_80px_rgba(0,0,0,0.9)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-4.5 w-4.5 text-sky-400 shrink-0" />
            <span className="font-display text-sm sm:text-base font-bold text-white">
              {label || (isAr ? 'لوحة مفاتيح الكونسول' : 'Console On-Screen Keyboard')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="rounded-lg border border-white/12 bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Text Preview */}
        <div
          dir="ltr"
          className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5"
        >
          <span className="font-mono-tabular text-base sm:text-lg font-bold text-white tracking-wide break-all">
            {text || (
              <span className="text-zinc-500 font-normal">
                {isAr ? 'اختر الحروف بالأسفل...' : 'Select characters below...'}
              </span>
            )}
          </span>
          <span className="font-mono-tabular text-xs text-zinc-400 shrink-0">
            {text.length}/{maxLength}
          </span>
        </div>

        {/* 1-Tap Presets (only for non-uppercase username fields) */}
        {!uppercaseOnly && (
          <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
            <span className="text-[11px] font-semibold text-zinc-400 mr-1">
              {isAr ? 'أسماء سريعة:' : 'Quick Tags:'}
            </span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setText(tag.slice(0, maxLength))}
                className="rounded-lg border border-amber-400/35 bg-amber-500/12 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 whitespace-nowrap"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Key Grid */}
        <div dir="ltr" className="space-y-1.5">
          {KEY_ROWS_LOWER.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-10 gap-1 sm:gap-1.5">
              {row.map((raw) => {
                const display = uppercaseOnly || shift ? raw.toUpperCase() : raw;
                return (
                  <button
                    key={raw}
                    type="button"
                    onClick={() => appendChar(raw)}
                    className="flex h-10 sm:h-11 items-center justify-center rounded-lg border border-white/12 bg-zinc-900 font-mono-tabular text-sm sm:text-base font-bold text-zinc-100 hover:bg-zinc-800 active:bg-sky-600"
                  >
                    {display}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Bottom Control Row */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {!uppercaseOnly && (
              <button
                type="button"
                onClick={() => setShift((s) => !s)}
                className={`flex h-10 sm:h-11 items-center justify-center gap-1 rounded-lg border text-xs font-bold ${
                  shift
                    ? 'border-sky-400 bg-sky-600/30 text-sky-200'
                    : 'border-white/12 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>{shift ? 'CAPS' : 'abc'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => appendChar(' ')}
              className="flex h-10 sm:h-11 items-center justify-center gap-1 rounded-lg border border-white/12 bg-zinc-900 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              <Space className="h-3.5 w-3.5" />
              <span>{isAr ? 'مسافة' : 'Space'}</span>
            </button>
            <button
              type="button"
              onClick={() => setText((prev) => prev.slice(0, -1))}
              className="flex h-10 sm:h-11 items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Delete className="h-3.5 w-3.5" />
              <span>{isAr ? 'حذف' : 'Del'}</span>
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="flex h-10 sm:h-11 items-center justify-center gap-1 rounded-lg border border-white/12 bg-zinc-900 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isAr ? 'مسح' : 'Clear'}</span>
            </button>
            <button
              type="button"
              onClick={() => onConfirm(text)}
              className={`flex h-10 sm:h-11 items-center justify-center gap-1 rounded-lg bg-emerald-600 text-xs sm:text-sm font-bold text-white hover:bg-emerald-500 ${
                uppercaseOnly ? 'col-span-2' : ''
              }`}
            >
              <Check className="h-4 w-4" />
              <span>{isAr ? 'تأكيد' : 'Confirm'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

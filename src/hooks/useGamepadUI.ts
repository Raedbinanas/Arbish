import { useEffect, useRef, useState } from 'react';

interface UseGamepadUIOptions {
  enabled: boolean;
  uiActive: boolean;
  onBack?: () => void;
  onOptions?: () => void;
  onOpenVirtualKeyboard?: (input: HTMLInputElement) => void;
}

type Direction = 'up' | 'down' | 'left' | 'right';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[role="switch"]:not([disabled])',
  '[tabindex="0"]:not([disabled])',
].join(', ');

function isVisibleElement(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
  const style = getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none' || style.pointerEvents === 'none') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 2 && rect.height > 2;
}

function getActiveScopeRoot(): HTMLElement {
  const scopes = Array.from(document.querySelectorAll<HTMLElement>('[data-gamepad-scope]')).filter(
    (el) => isVisibleElement(el)
  );
  if (scopes.length > 0) {
    // Pick the topmost visible scope by computed z-index (fallback to last mounted in DOM)
    let best = scopes[scopes.length - 1];
    let bestZ = -Infinity;
    for (const s of scopes) {
      const z = Number.parseInt(getComputedStyle(s).zIndex || '0', 10);
      const score = Number.isFinite(z) ? z : 0;
      if (score >= bestZ) {
        bestZ = score;
        best = s;
      }
    }
    return best;
  }

  // Fallback to topmost fixed modal overlay if present
  const fixedOverlays = Array.from(document.querySelectorAll<HTMLElement>('.fixed.inset-0')).filter(
    (el) => isVisibleElement(el) && el.querySelector(FOCUSABLE_SELECTOR)
  );
  if (fixedOverlays.length > 0) {
    let best = fixedOverlays[fixedOverlays.length - 1];
    let bestZ = -Infinity;
    for (const ov of fixedOverlays) {
      const z = Number.parseInt(getComputedStyle(ov).zIndex || '0', 10);
      const score = Number.isFinite(z) ? z : 0;
      if (score >= bestZ) {
        bestZ = score;
        best = ov;
      }
    }
    return best;
  }

  return document.body;
}

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isVisibleElement);
}

function findBestCandidate(
  items: HTMLElement[],
  current: HTMLElement | null,
  dir: Direction
): HTMLElement | null {
  if (items.length === 0) return null;
  if (!current || !items.includes(current)) {
    return items[0];
  }

  const curRect = current.getBoundingClientRect();
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of items) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const ex = r.left + r.width / 2;
    const ey = r.top + r.height / 2;
    const dx = ex - cx;
    const dy = ey - cy;

    let primary = 0;
    let secondary = 0;
    if (dir === 'up') {
      if (dy >= -4) continue;
      primary = -dy;
      secondary = Math.abs(dx);
    } else if (dir === 'down') {
      if (dy <= 4) continue;
      primary = dy;
      secondary = Math.abs(dx);
    } else if (dir === 'left') {
      if (dx >= -4) continue;
      primary = -dx;
      secondary = Math.abs(dy);
    } else {
      if (dx <= 4) continue;
      primary = dx;
      secondary = Math.abs(dy);
    }

    // Weight perpendicular drift so rows/columns feel crisp and predictable
    const score = primary + secondary * 2.15;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  if (best) return best;

  // Gentle wrap-around for single-axis lists or edges
  const idx = items.indexOf(current);
  if (dir === 'down' || dir === 'right') {
    return items[(idx + 1) % items.length];
  }
  return items[(idx - 1 + items.length) % items.length];
}

function findScrollableContainer(root: HTMLElement): HTMLElement | null {
  if (root.scrollHeight > root.clientHeight + 8) return root;
  const nested = Array.from(root.querySelectorAll<HTMLElement>('*')).find((el) => {
    const style = getComputedStyle(el);
    return (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 8
    );
  });
  return nested ?? null;
}

function setNativeRangeValue(input: HTMLInputElement, deltaSteps: number) {
  const min = input.min !== '' ? Number(input.min) : 0;
  const max = input.max !== '' ? Number(input.max) : 100;
  const step = input.step && input.step !== 'any' ? Number(input.step) : (max - min) / 20 || 1;
  const cur = Number(input.value) || 0;
  const next = Math.max(min, Math.min(max, Number((cur + step * deltaSteps).toFixed(4))));
  if (next === cur) return;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setter) {
    setter.call(input, String(next));
  } else {
    input.value = String(next);
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function cycleSelectValue(select: HTMLSelectElement, delta: number) {
  if (select.options.length === 0) return;
  const nextIdx =
    (select.selectedIndex + delta + select.options.length) % select.options.length;
  select.selectedIndex = nextIdx;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

export function useGamepadUI({
  enabled,
  uiActive,
  onBack,
  onOptions,
  onOpenVirtualKeyboard,
}: UseGamepadUIOptions): { gamepadNavActive: boolean } {
  const [gamepadNavActive, setGamepadNavActive] = useState(false);

  const onBackRef = useRef(onBack);
  const onOptionsRef = useRef(onOptions);
  const onOpenKeyboardRef = useRef(onOpenVirtualKeyboard);
  onBackRef.current = onBack;
  onOptionsRef.current = onOptions;
  onOpenKeyboardRef.current = onOpenVirtualKeyboard;

  const prevButtonsRef = useRef<Map<number, boolean[]>>(new Map());
  const heldDirRef = useRef<{ dir: Direction | null; nextAt: number }>({
    dir: null,
    nextAt: 0,
  });

  useEffect(() => {
    const clearGamepadClass = () => {
      document.body.classList.remove('gamepad-nav-active');
      setGamepadNavActive(false);
    };
    window.addEventListener('pointerdown', clearGamepadClass);
    return () => {
      window.removeEventListener('pointerdown', clearGamepadClass);
      document.body.classList.remove('gamepad-nav-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('gamepad-nav-active');
      setGamepadNavActive(false);
      return;
    }

    let rafId = 0;

    const markNavActive = () => {
      if (!document.body.classList.contains('gamepad-nav-active')) {
        document.body.classList.add('gamepad-nav-active');
      }
      setGamepadNavActive((prev) => (prev ? prev : true));
    };

    const moveFocus = (dir: Direction) => {
      markNavActive();
      const root = getActiveScopeRoot();
      const active = document.activeElement as HTMLElement | null;

      // Adjust focused slider/select directly on Left/Right
      if (active && root.contains(active)) {
        if (
          active instanceof HTMLInputElement &&
          active.type === 'range' &&
          (dir === 'left' || dir === 'right')
        ) {
          setNativeRangeValue(active, dir === 'right' ? 1 : -1);
          return;
        }
        if (active instanceof HTMLSelectElement && (dir === 'left' || dir === 'right')) {
          cycleSelectValue(active, dir === 'right' ? 1 : -1);
          return;
        }
      }

      const items = getFocusableElements(root);
      const next = findBestCandidate(items, active && root.contains(active) ? active : null, dir);
      if (next) {
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };

    const activateFocused = () => {
      markNavActive();
      const root = getActiveScopeRoot();
      const items = getFocusableElements(root);
      let active = document.activeElement as HTMLElement | null;
      if (!active || !root.contains(active) || !items.includes(active)) {
        active = items[0] ?? null;
        if (active) {
          active.focus({ preventScroll: true });
          active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        return;
      }

      if (active instanceof HTMLInputElement) {
        const textLike =
          active.type === 'text' ||
          active.type === 'search' ||
          active.type === 'password' ||
          active.type === 'number' ||
          !active.type;
        if (textLike && !active.readOnly && !active.disabled) {
          if (onOpenKeyboardRef.current) {
            onOpenKeyboardRef.current(active);
          } else {
            active.focus();
          }
          return;
        }
        active.click();
        return;
      }

      if (active instanceof HTMLSelectElement) {
        cycleSelectValue(active, 1);
        return;
      }

      active.click();
    };

    const tick = (now: number) => {
      if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
        const pads = navigator.getGamepads();
        if (pads) {
          let activeDir: Direction | null = null;
          let scrollY = 0;

          for (let i = 0; i < pads.length; i++) {
            const gp = pads[i];
            if (!gp || !gp.connected) continue;

            const prev = prevButtonsRef.current.get(gp.index) ?? [];
            const next: boolean[] = new Array(gp.buttons.length);
            for (let b = 0; b < gp.buttons.length; b++) {
              const pressed = Boolean(gp.buttons[b]?.pressed);
              next[b] = pressed;

              if (pressed && !prev[b] && uiActive) {
                if (b === 0) {
                  activateFocused();
                } else if (b === 1) {
                  markNavActive();
                  onBackRef.current?.();
                } else if (b === 9) {
                  markNavActive();
                  onOptionsRef.current?.();
                } else if (b === 4) {
                  const scroller = findScrollableContainer(getActiveScopeRoot());
                  scroller?.scrollBy({ top: -180, behavior: 'smooth' });
                } else if (b === 5) {
                  const scroller = findScrollableContainer(getActiveScopeRoot());
                  scroller?.scrollBy({ top: 180, behavior: 'smooth' });
                }
              }
            }
            prevButtonsRef.current.set(gp.index, next);

            if (!uiActive) continue;

            const ax0 = gp.axes[0] ?? 0;
            const ax1 = gp.axes[1] ?? 0;
            const ry = gp.axes[3] ?? 0;

            if (gp.buttons[12]?.pressed || ax1 < -0.52) activeDir = 'up';
            else if (gp.buttons[13]?.pressed || ax1 > 0.52) activeDir = 'down';
            else if (gp.buttons[14]?.pressed || ax0 < -0.52) activeDir = 'left';
            else if (gp.buttons[15]?.pressed || ax0 > 0.52) activeDir = 'right';

            if (Math.abs(ry) > 0.25) {
              scrollY = ry;
            }
          }

          if (uiActive) {
            if (activeDir) {
              const held = heldDirRef.current;
              if (held.dir !== activeDir) {
                held.dir = activeDir;
                held.nextAt = now + 260;
                moveFocus(activeDir);
              } else if (now >= held.nextAt) {
                held.nextAt = now + 115;
                moveFocus(activeDir);
              }
            } else {
              heldDirRef.current.dir = null;
            }

            if (Math.abs(scrollY) > 0.25) {
              const scroller = findScrollableContainer(getActiveScopeRoot());
              if (scroller) {
                scroller.scrollTop += scrollY * 13;
              }
            }
          } else {
            heldDirRef.current.dir = null;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, uiActive]);

  return { gamepadNavActive };
}

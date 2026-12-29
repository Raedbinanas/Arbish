import {
  ConnectedControllerInfo,
  ControllerSettings,
  DEFAULT_CONTROLLER_SETTINGS,
  GamepadPromptStyle,
} from './types';

export const CONTROLLER_SETTINGS_STORAGE_KEY = 'arbish-controller-settings-v1';

export interface GamepadButtonBindingDoc {
  buttonIndex: number;
  ps5Label: string;
  xboxLabel: string;
  genericLabel: string;
  actionKey:
    | 'jump'
    | 'crouch'
    | 'interact'
    | 'plateOrDrop'
    | 'prevStation'
    | 'nextStation'
    | 'zoom'
    | 'sprint'
    | 'turn180'
    | 'supplies'
    | 'guide'
    | 'acceptOrder'
    | 'dispatchOrder'
    | 'plateOrder'
    | 'freeCam'
    | 'resetCam';
}

export const GAMEPAD_CONTROL_MAPPINGS: GamepadButtonBindingDoc[] = [
  {
    buttonIndex: 7,
    ps5Label: 'R2 / □',
    xboxLabel: 'RT / X',
    genericLabel: 'Btn 2 / 7',
    actionKey: 'interact',
  },
  {
    buttonIndex: 0,
    ps5Label: '✕ Cross',
    xboxLabel: 'A',
    genericLabel: 'Btn 0',
    actionKey: 'jump',
  },
  {
    buttonIndex: 1,
    ps5Label: '○ Circle',
    xboxLabel: 'B',
    genericLabel: 'Btn 1',
    actionKey: 'crouch',
  },
  {
    buttonIndex: 3,
    ps5Label: '△ Triangle',
    xboxLabel: 'Y',
    genericLabel: 'Btn 3',
    actionKey: 'plateOrDrop',
  },
  {
    buttonIndex: 4,
    ps5Label: 'L1 / R1',
    xboxLabel: 'LB / RB',
    genericLabel: 'Btn 4 / 5',
    actionKey: 'nextStation',
  },
  {
    buttonIndex: 6,
    ps5Label: 'L2',
    xboxLabel: 'LT',
    genericLabel: 'Btn 6',
    actionKey: 'zoom',
  },
  {
    buttonIndex: 10,
    ps5Label: 'L3',
    xboxLabel: 'LS',
    genericLabel: 'Btn 10',
    actionKey: 'sprint',
  },
  {
    buttonIndex: 11,
    ps5Label: 'R3',
    xboxLabel: 'RS',
    genericLabel: 'Btn 11',
    actionKey: 'turn180',
  },
  {
    buttonIndex: 12,
    ps5Label: 'D-Pad ↑',
    xboxLabel: 'D-Pad ↑',
    genericLabel: 'Btn 12',
    actionKey: 'acceptOrder',
  },
  {
    buttonIndex: 13,
    ps5Label: 'D-Pad ↓',
    xboxLabel: 'D-Pad ↓',
    genericLabel: 'Btn 13',
    actionKey: 'dispatchOrder',
  },
  {
    buttonIndex: 14,
    ps5Label: 'D-Pad ←',
    xboxLabel: 'D-Pad ←',
    genericLabel: 'Btn 14',
    actionKey: 'plateOrder',
  },
  {
    buttonIndex: 8,
    ps5Label: 'Create / D-→',
    xboxLabel: 'View / D-→',
    genericLabel: 'Btn 8 / 15',
    actionKey: 'supplies',
  },
  {
    buttonIndex: 9,
    ps5Label: 'Options',
    xboxLabel: 'Menu',
    genericLabel: 'Btn 9',
    actionKey: 'guide',
  },
  {
    buttonIndex: 17,
    ps5Label: 'Touchpad',
    xboxLabel: 'Share',
    genericLabel: 'Btn 17',
    actionKey: 'freeCam',
  },
];

export function detectControllerBrand(id: string): {
  isDualSense: boolean;
  isPlayStation: boolean;
  isXbox: boolean;
  brand: 'ps5' | 'xbox' | 'generic';
  shortName: string;
} {
  const lower = (id || '').toLowerCase();
  const isDualSense =
    lower.includes('dualsense') ||
    lower.includes('0ce6') ||
    (lower.includes('054c') && lower.includes('wireless controller'));
  const isPlayStation =
    isDualSense ||
    lower.includes('054c') ||
    lower.includes('sony') ||
    lower.includes('playstation') ||
    lower.includes('dualshock');
  const isXbox =
    lower.includes('xbox') ||
    lower.includes('045e') ||
    lower.includes('xinput') ||
    lower.includes('microsoft');

  const brand: 'ps5' | 'xbox' | 'generic' = isPlayStation
    ? 'ps5'
    : isXbox
      ? 'xbox'
      : 'generic';

  const cleaned = (id || 'Game Controller')
    .replace(/\s*\(STANDARD GAMEPAD[^)]*\)/gi, '')
    .replace(/\s*\(Vendor:\s*[0-9a-f]+\s*Product:\s*[0-9a-f]+\)/gi, '')
    .trim();

  const shortName = isDualSense
    ? 'PS5 DualSense'
    : isPlayStation
      ? cleaned || 'PlayStation Controller'
      : cleaned || 'USB / Bluetooth Accessory';

  return { isDualSense, isPlayStation, isXbox, brand, shortName };
}

export function listConnectedControllers(): ConnectedControllerInfo[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  const raw = navigator.getGamepads();
  if (!raw) return [];
  const result: ConnectedControllerInfo[] = [];
  for (let i = 0; i < raw.length; i++) {
    const gp = raw[i];
    if (!gp || !gp.connected) continue;
    const brand = detectControllerBrand(gp.id);
    const hasVibration = Boolean(
      (gp as Gamepad & { vibrationActuator?: { playEffect?: unknown } }).vibrationActuator
        ?.playEffect
    );
    result.push({
      index: gp.index,
      id: gp.id || `Controller #${gp.index + 1}`,
      mapping: gp.mapping || 'non-standard',
      buttonsCount: gp.buttons.length,
      axesCount: gp.axes.length,
      isDualSense: brand.isDualSense,
      isPlayStation: brand.isPlayStation,
      isXbox: brand.isXbox,
      hasVibration,
    });
  }
  return result;
}

export function resolvePromptStyle(
  pref: GamepadPromptStyle,
  controllers: ConnectedControllerInfo[]
): 'ps5' | 'xbox' | 'generic' {
  if (pref !== 'auto') return pref;
  if (controllers.some((c) => c.isPlayStation || c.isDualSense)) return 'ps5';
  if (controllers.some((c) => c.isXbox)) return 'xbox';
  if (controllers.length > 0) return 'ps5';
  return 'ps5';
}

export function applyAnalogDeadzone(
  rawX: number,
  rawY: number,
  deadzone: number
): { x: number; y: number; magnitude: number } {
  const dz = Math.max(0.02, Math.min(0.45, deadzone));
  const mag = Math.hypot(rawX, rawY);
  if (mag <= dz || mag < 1e-5) {
    return { x: 0, y: 0, magnitude: 0 };
  }
  const clipped = Math.min(1, (mag - dz) / (1 - dz));
  // Smooth non-linear curve for fine kitchen precision AND fast plaza turns
  const curved = Math.pow(clipped, 1.32);
  const scale = curved / mag;
  return {
    x: Math.max(-1, Math.min(1, rawX * scale)),
    y: Math.max(-1, Math.min(1, rawY * scale)),
    magnitude: curved,
  };
}

export function getGamepadButtonLabel(
  index: number,
  style: 'ps5' | 'xbox' | 'generic'
): string {
  if (style === 'ps5') {
    const map: Record<number, string> = {
      0: '✕ Cross',
      1: '○ Circle',
      2: '□ Square',
      3: '△ Triangle',
      4: 'L1',
      5: 'R1',
      6: 'L2',
      7: 'R2',
      8: 'Create',
      9: 'Options',
      10: 'L3',
      11: 'R3',
      12: 'D-↑',
      13: 'D-↓',
      14: 'D-←',
      15: 'D-→',
      16: 'PS',
      17: 'Touchpad',
    };
    return map[index] ?? `Btn ${index}`;
  }
  if (style === 'xbox') {
    const map: Record<number, string> = {
      0: 'A',
      1: 'B',
      2: 'X',
      3: 'Y',
      4: 'LB',
      5: 'RB',
      6: 'LT',
      7: 'RT',
      8: 'View',
      9: 'Menu',
      10: 'LS',
      11: 'RS',
      12: 'D-↑',
      13: 'D-↓',
      14: 'D-←',
      15: 'D-→',
      16: 'Xbox',
      17: 'Share',
    };
    return map[index] ?? `Btn ${index}`;
  }
  return `B${index}`;
}

export function playGamepadRumble(
  weakMagnitude: number,
  strongMagnitude: number,
  durationMs: number
) {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
  const raw = navigator.getGamepads();
  if (!raw) return;
  for (let i = 0; i < raw.length; i++) {
    const gp = raw[i] as
      | (Gamepad & {
          vibrationActuator?: {
            playEffect?: (
              type: string,
              params: {
                startDelay?: number;
                duration: number;
                weakMagnitude: number;
                strongMagnitude: number;
              }
            ) => Promise<unknown>;
          };
        })
      | null;
    if (!gp || !gp.connected) continue;
    const act = gp.vibrationActuator;
    if (act && typeof act.playEffect === 'function') {
      try {
        void act
          .playEffect('dual-rumble', {
            startDelay: 0,
            duration: Math.max(20, Math.min(800, durationMs)),
            weakMagnitude: Math.max(0, Math.min(1, weakMagnitude)),
            strongMagnitude: Math.max(0, Math.min(1, strongMagnitude)),
          })
          .catch(() => {});
      } catch {
        // Ignore unsupported vibration actuators
      }
    }
  }
}

export function loadControllerSettings(): ControllerSettings {
  try {
    if (typeof window === 'undefined') return { ...DEFAULT_CONTROLLER_SETTINGS };
    const raw = window.localStorage.getItem(CONTROLLER_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONTROLLER_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ControllerSettings>;
    return {
      enabled:
        typeof parsed.enabled === 'boolean'
          ? parsed.enabled
          : DEFAULT_CONTROLLER_SETTINGS.enabled,
      promptStyle:
        parsed.promptStyle === 'auto' ||
        parsed.promptStyle === 'ps5' ||
        parsed.promptStyle === 'xbox' ||
        parsed.promptStyle === 'generic'
          ? parsed.promptStyle
          : DEFAULT_CONTROLLER_SETTINGS.promptStyle,
      layoutPreset:
        parsed.layoutPreset === 'standard' ||
        parsed.layoutPreset === 'lefty' ||
        parsed.layoutPreset === 'one-hand'
          ? parsed.layoutPreset
          : DEFAULT_CONTROLLER_SETTINGS.layoutPreset,
      lookSensitivity:
        typeof parsed.lookSensitivity === 'number' && Number.isFinite(parsed.lookSensitivity)
          ? Math.max(0.4, Math.min(2.5, parsed.lookSensitivity))
          : DEFAULT_CONTROLLER_SETTINGS.lookSensitivity,
      deadzone:
        typeof parsed.deadzone === 'number' && Number.isFinite(parsed.deadzone)
          ? Math.max(0.05, Math.min(0.35, parsed.deadzone))
          : DEFAULT_CONTROLLER_SETTINGS.deadzone,
      invertY: Boolean(parsed.invertY),
      vibration:
        typeof parsed.vibration === 'boolean'
          ? parsed.vibration
          : DEFAULT_CONTROLLER_SETTINGS.vibration,
      dpadAsMoveFallback: Boolean(parsed.dpadAsMoveFallback),
    };
  } catch {
    return { ...DEFAULT_CONTROLLER_SETTINGS };
  }
}

export function saveControllerSettings(settings: ControllerSettings): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CONTROLLER_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // Ignore storage quota issues
  }
}

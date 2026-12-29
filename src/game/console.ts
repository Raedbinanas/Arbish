export type ConsolePlatformId = 'ps5' | 'xbox' | 'switch' | 'steamdeck' | 'smart-tv' | 'web';

export type ConsoleDisplayMode = 'auto' | 'on' | 'off';

export interface ConsolePlatformInfo {
  platform: ConsolePlatformId;
  isConsoleBrowser: boolean;
  recommendedPromptStyle: 'ps5' | 'xbox' | 'generic';
  labelEn: string;
  labelAr: string;
}

export const CONSOLE_DISPLAY_MODE_KEY = 'arbish-console-display-mode-v1';

export function detectConsolePlatform(): ConsolePlatformInfo {
  if (typeof navigator === 'undefined') {
    return {
      platform: 'web',
      isConsoleBrowser: false,
      recommendedPromptStyle: 'ps5',
      labelEn: 'Browser / Desktop',
      labelAr: 'متصفح الويب',
    };
  }

  const ua = navigator.userAgent || '';

  if (/PlayStation\s*5|PS5/i.test(ua)) {
    return {
      platform: 'ps5',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'ps5',
      labelEn: 'PlayStation 5',
      labelAr: 'بلايستيشن 5 (PS5)',
    };
  }
  if (/PlayStation\s*4|PlayStation/i.test(ua)) {
    return {
      platform: 'ps5',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'ps5',
      labelEn: 'PlayStation Console',
      labelAr: 'بلايستيشن',
    };
  }
  if (/Xbox\s*Series|Xbox\s*One|Xbox/i.test(ua)) {
    return {
      platform: 'xbox',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'xbox',
      labelEn: 'Xbox Console (Edge)',
      labelAr: 'إكسبوكس (Xbox Edge)',
    };
  }
  if (/Nintendo\s*Switch/i.test(ua)) {
    return {
      platform: 'switch',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'generic',
      labelEn: 'Nintendo Switch',
      labelAr: 'نينتندو سويتش',
    };
  }
  if (/SteamOS|Steam\s*Deck|Valve/i.test(ua)) {
    return {
      platform: 'steamdeck',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'xbox',
      labelEn: 'Steam Deck / SteamOS',
      labelAr: 'ستيم ديك (SteamOS)',
    };
  }
  if (/Tizen|Web0S|webOS|SmartTV|SMART-TV|BRAVIA|AppleTV|NetCast|HbbTV|Viera/i.test(ua)) {
    return {
      platform: 'smart-tv',
      isConsoleBrowser: true,
      recommendedPromptStyle: 'ps5',
      labelEn: 'Smart TV Browser',
      labelAr: 'تلفاز ذكي',
    };
  }

  return {
    platform: 'web',
    isConsoleBrowser: false,
    recommendedPromptStyle: 'ps5',
    labelEn: 'Desktop / Mobile Web',
    labelAr: 'متصفح الويب / الجوال',
  };
}

export function loadConsoleDisplayMode(): ConsoleDisplayMode {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(CONSOLE_DISPLAY_MODE_KEY);
      if (raw === 'auto' || raw === 'on' || raw === 'off') {
        return raw;
      }
    }
  } catch {
    // Ignore storage issues
  }
  return 'auto';
}

export function saveConsoleDisplayMode(mode: ConsoleDisplayMode): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CONSOLE_DISPLAY_MODE_KEY, mode);
    }
  } catch {
    // Ignore storage issues
  }
}

export function resolveConsoleModeActive(
  mode: ConsoleDisplayMode,
  controllerConnected: boolean,
  isConsoleBrowser: boolean
): boolean {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return isConsoleBrowser || controllerConnected;
}

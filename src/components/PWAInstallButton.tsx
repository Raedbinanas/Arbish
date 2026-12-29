import React, { useMemo, useState } from 'react';
import {
  AppWindow,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Laptop,
  Monitor,
  Smartphone,
  Tv,
  WifiOff,
  X,
} from 'lucide-react';
import { Language } from '../game/i18n';
import { resolvePlayableBaseUrl } from '../game/shareUrl';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

type BrowserKey =
  | 'safari-mac'
  | 'safari-ios'
  | 'chrome'
  | 'edge'
  | 'arc'
  | 'firefox'
  | 'opera-brave'
  | 'android';

type DesktopOs = 'mac' | 'windows' | 'linux';

interface BrowserDetection {
  key: BrowserKey;
  label: string;
  os: DesktopOs;
  isMobile: boolean;
  inIframe: boolean;
}

function detectBrowserInfo(): BrowserDetection {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { key: 'chrome', label: 'Browser', os: 'mac', isMobile: false, inIframe: false };
  }
  const ua = navigator.userAgent;
  const uaLow = ua.toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();

  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }

  const isIOS =
    /iphone|ipad|ipod/.test(uaLow) ||
    (platform === 'macintel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/.test(uaLow);
  const os: DesktopOs = platform.includes('win') || uaLow.includes('windows')
    ? 'windows'
    : platform.includes('linux') && !isAndroid
      ? 'linux'
      : 'mac';

  if (isIOS) {
    return { key: 'safari-ios', label: 'iPhone / iPad Browser', os: 'mac', isMobile: true, inIframe };
  }
  if (isAndroid) {
    return { key: 'android', label: 'Android Browser', os: 'linux', isMobile: true, inIframe };
  }
  if (uaLow.includes('edg/') || uaLow.includes('edga/') || uaLow.includes('edgios/')) {
    return { key: 'edge', label: 'Microsoft Edge', os, isMobile: false, inIframe };
  }
  if (uaLow.includes('firefox') || uaLow.includes('fxios')) {
    return { key: 'firefox', label: 'Mozilla Firefox', os, isMobile: false, inIframe };
  }
  if (uaLow.includes('opr/') || uaLow.includes('opera') || (navigator as unknown as { brave?: unknown }).brave) {
    return { key: 'opera-brave', label: 'Brave / Opera', os, isMobile: false, inIframe };
  }
  if (
    uaLow.includes('safari') &&
    !uaLow.includes('chrome') &&
    !uaLow.includes('chromium') &&
    !uaLow.includes('crios')
  ) {
    return { key: 'safari-mac', label: 'Safari (Mac)', os: 'mac', isMobile: false, inIframe };
  }
  // Arc identifies as Chrome-based; detect if Arc CSS var or title exists when available, else Chrome
  const isArc =
    typeof getComputedStyle === 'function' &&
    Boolean(getComputedStyle(document.documentElement).getPropertyValue('--arc-palette-background'));
  if (isArc) {
    return { key: 'arc', label: 'Arc Browser', os, isMobile: false, inIframe };
  }
  return { key: 'chrome', label: 'Google Chrome', os, isMobile: false, inIframe };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadDockShortcutFile(targetOs: DesktopOs, url: string): void {
  let filename = 'My Shift at Arbish Bites.webloc';
  let content = '';
  let mime = 'application/xml';

  if (targetOs === 'mac') {
    filename = 'My Shift at Arbish Bites.webloc';
    mime = 'application/x-apple-webloc';
    content = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>URL</key>
  <string>${escapeXml(url)}</string>
</dict>
</plist>
`;
  } else if (targetOs === 'windows') {
    filename = 'My Shift at Arbish Bites.url';
    mime = 'application/internet-shortcut';
    content = `[InternetShortcut]\r\nURL=${url}\r\n`;
  } else {
    filename = 'arbish-bites.desktop';
    mime = 'application/x-desktop';
    content = `[Desktop Entry]
Version=1.0
Type=Application
Name=My Shift at Arbish Bites
Comment=Play My Shift at Arbish Bites 3D
Exec=xdg-open ${url}
Terminal=false
Categories=Game;Simulation;
`;
  }

  const blob = new Blob([content], { type: mime });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloadedShortcut, setDownloadedShortcut] = useState<DesktopOs | null>(null);
  const browserInfo = useMemo(() => detectBrowserInfo(), []);

  const isAr = lang === 'ar';
  const appUrl = resolvePlayableBaseUrl();

  const copyAppUrl = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadShortcut = (targetOs: DesktopOs) => {
    if (!appUrl) return;
    downloadDockShortcutFile(targetOs, appUrl);
    setDownloadedShortcut(targetOs);
    window.setTimeout(() => setDownloadedShortcut(null), 2200);
  };

  const browserGuides: Array<{
    key: BrowserKey;
    title: string;
    badge: string;
    stepsEn: string;
    stepsAr: string;
    accent: string;
  }> = [
    {
      key: 'safari-mac',
      title: 'Safari (Mac)',
      badge: 'macOS Dock',
      stepsEn: 'Click File → Add to Dock… (or Share ↑ → Add to Dock) in the top Safari bar.',
      stepsAr: 'اختر File ← Add to Dock (أو زر المشاركة ↑ ← Add to Dock) لإضافتها لشريط Dock فوراً.',
      accent: 'text-sky-300',
    },
    {
      key: 'chrome',
      title: 'Chrome / Brave / Opera',
      badge: 'Mac Dock & Windows',
      stepsEn:
        'Click the Install icon in the address bar, or open Menu (⋮) → Cast, save, and share → Install page as app…',
      stepsAr:
        'اضغط أيقونة التثبيت في شريط العنوان أو القائمة (⋮) ← Cast, save, and share ← Install page as app لتثبيتها في Dock.',
      accent: 'text-emerald-300',
    },
    {
      key: 'edge',
      title: 'Microsoft Edge',
      badge: 'Dock & Taskbar',
      stepsEn:
        'Click the App available icon in the address bar, or open Menu (⋯) → Apps → Install this site as an app.',
      stepsAr:
        'اضغط أيقونة التطبيق في شريط العنوان أو القائمة (⋯) ← Apps ← Install this site as an app ثم ثبّتها في Dock.',
      accent: 'text-cyan-300',
    },
    {
      key: 'arc',
      title: 'Arc Browser',
      badge: 'Mac Dock / App',
      stepsEn:
        'Press ⌘T and type "Add to Dock" or use Menu → Install page as app, or drag the downloaded .webloc shortcut onto your Dock.',
      stepsAr:
        'اضغط ⌘T واكتب Add to Dock أو اسحب اختصار .webloc أدناه مباشرة إلى شريط Dock.',
      accent: 'text-violet-300',
    },
    {
      key: 'firefox',
      title: 'Mozilla Firefox',
      badge: 'Any OS',
      stepsEn:
        'Drag the padlock icon from the address bar to your Desktop/Dock, or download the 1-click Dock shortcut below.',
      stepsAr:
        'اسحب أيقونة القفل من شريط العنوان إلى سطح المكتب/Dock أو نزّل ملف اختصار Dock أدناه بنقرة واحدة.',
      accent: 'text-orange-300',
    },
    {
      key: 'safari-ios',
      title: 'iPhone / iPad (Any Browser)',
      badge: 'Home Screen',
      stepsEn: 'Tap the Share button (↑) in Safari or Chrome iOS, then choose "Add to Home Screen".',
      stepsAr: 'اضغط زر المشاركة (↑) ثم اختر "إضافة إلى الشاشة الرئيسية" لتشغيل اللعبة كبرنامج مستقل.',
      accent: 'text-amber-300',
    },
    {
      key: 'android',
      title: 'Android (Chrome / Samsung / Edge)',
      badge: 'Home Screen',
      stepsEn: 'Open browser menu (⋮) and tap "Install App" or "Add to Home screen".',
      stepsAr: 'افتح قائمة المتصفح (⋮) واضغط "تثبيت التطبيق" أو "إضافة للشاشة الرئيسية".',
      accent: 'text-lime-300',
    },
  ];

  // Put user's detected browser first so they immediately see their exact steps
  const sortedGuides = [...browserGuides].sort((a, b) => {
    const aMatch = a.key === browserInfo.key || (browserInfo.key === 'opera-brave' && a.key === 'chrome');
    const bMatch = b.key === browserInfo.key || (browserInfo.key === 'opera-brave' && b.key === 'chrome');
    if (aMatch && !bMatch) return -1;
    if (!aMatch && bMatch) return 1;
    return 0;
  });

  const appHref = typeof window !== 'undefined' ? window.location.href : '/';

  const macAppDownloadHref = appUrl
    ? `/api/download/mac-app?v=3&origin=${encodeURIComponent(appUrl)}`
    : '/api/download/mac-app?v=3';

  const handleAddToDockClick = () => {
    if (!isInstalled && isInstallable && !browserInfo.inIframe && browserInfo.os !== 'mac') {
      void install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <div
        dir="ltr"
        className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-zinc-900/80 p-0.5 shadow-sm"
      >
        {/* Left button: Add to Dock (always sits on the left side of Open in app) */}
        <button
          type="button"
          onClick={handleAddToDockClick}
          title={
            isAr
              ? 'تثبيت My Shift at Arbish Bites في التطبيقات وشريط Dock'
              : 'Install My Shift at Arbish Bites to Applications & Dock'
          }
          className={`inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 font-semibold text-sky-100 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'px-2 py-0.5 text-[10px] sm:text-[11px]' : 'px-2.5 py-1 text-[11px] sm:text-xs'
          }`}
        >
          <Download className={compact ? 'h-3 w-3 text-sky-300 shrink-0' : 'h-3.5 w-3.5 text-sky-300 shrink-0'} />
          <span>{isAr ? 'إضافة إلى Dock' : 'Add to Dock'}</span>
        </button>

        {/* Right button: Open in app */}
        {browserInfo.inIframe ? (
          <a
            href={appHref}
            target="_blank"
            rel="noopener noreferrer"
            title={
              isAr
                ? 'فتح اللعبة في نافذة مستقلة لإضافتها للـ Dock'
                : 'Open game in standalone browser tab / app'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-400/55 bg-emerald-700/85 font-semibold text-white hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0 ${
              compact ? 'px-2.5 py-0.5 text-[10px] sm:text-[11px]' : 'px-3 py-1 text-[11px] sm:text-xs'
            }`}
          >
            <AppWindow className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
            <span>{isAr ? 'فتح في التطبيق' : 'Open in app'}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!isInstalled && isInstallable) {
                void install();
              } else {
                setShowGuide(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-400/55 bg-emerald-700/85 font-semibold text-white hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0 ${
              compact ? 'px-2.5 py-0.5 text-[10px] sm:text-[11px]' : 'px-3 py-1 text-[11px] sm:text-xs'
            }`}
          >
            <AppWindow className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
            <span>
              {isInstalled
                ? isAr
                  ? 'مفتوح في التطبيق'
                  : 'In App'
                : isAr
                  ? 'فتح في التطبيق'
                  : 'Open in app'}
            </span>
          </button>
        )}
      </div>

      {showGuide && (
        <div
          data-gamepad-scope="pwa-install-guide"
          dir={isAr ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-3 sm:p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 p-5 shadow-2xl space-y-4">
            {/* Header with exact app icon and exact app name */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src="/mac-dock-512x512.png?v=3.2"
                  alt="My Shift at Arbish Bites"
                  className="h-14 w-14 object-contain shrink-0 drop-shadow-lg"
                />
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-white">
                    My Shift at Arbish Bites <span className="text-xs font-semibold text-emerald-400">v3.2</span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {isAr
                      ? `تثبيت أو تحديث التطبيق في مجلد التطبيقات وشريط Mac Dock · المتصفح: ${browserInfo.label}`
                      : `Install or update in Applications & your Mac Dock · Detected: ${browserInfo.label}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Featured Mac App Bundle Download -> Drag to Applications -> Drag to Left Mac Dock */}
            <div className="rounded-2xl border border-red-500/45 bg-gradient-to-br from-red-950/40 via-zinc-900/95 to-zinc-950 p-4 space-y-3 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/mac-dock-512x512.png?v=3.2"
                    alt="My Shift at Arbish Bites App Icon"
                    className="h-12 w-12 object-contain shrink-0 drop-shadow"
                  />
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white">
                      {isAr
                        ? 'تنزيل تطبيق Mac المحدّث v3.2 (My Shift at Arbish Bites.app)'
                        : 'Download Updated Mac App v3.2 (Applications & Dock)'}
                    </div>
                    <div className="text-[11px] text-zinc-300">
                      {isAr
                        ? 'يحتوي على الشعار الجديد بصيغة Mac Dock — اسحبه إلى Applications واختر استبدال لتحديث النسخة'
                        : 'Includes the new cursive Arbish Bites Dock icon — drag to Applications (choose Replace to update)'}
                    </div>
                  </div>
                </div>

                <a
                  href={macAppDownloadHref}
                  download="My Shift at Arbish Bites.app.zip"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors shadow-md whitespace-nowrap"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {isAr ? 'تنزيل Mac App v3.2' : 'Download Mac App v3.2'}
                  </span>
                </a>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-zinc-200">
                <li className="rounded-lg border border-white/10 bg-zinc-950/75 px-3 py-2">
                  <span className="font-bold text-red-400">1. </span>
                  {isAr
                    ? 'افتح ملف My Shift at Arbish Bites.app.zip لفك الضغط.'
                    : 'Double-click the downloaded .zip to extract "My Shift at Arbish Bites.app".'}
                </li>
                <li className="rounded-lg border border-white/10 bg-zinc-950/75 px-3 py-2">
                  <span className="font-bold text-red-400">2. </span>
                  {isAr
                    ? 'اسحب التطبيق إلى Applications (واختر استبدال إذا كانت لديك نسخة قديمة).'
                    : 'Drag it into Applications (click Replace if updating an older version).'}
                </li>
                <li className="rounded-lg border border-white/10 bg-zinc-950/75 px-3 py-2">
                  <span className="font-bold text-red-400">3. </span>
                  {isAr
                    ? 'اسحبه من Applications إلى يسار شريط Dock (أول تشغيل: كليك يمين ← Open).'
                    : 'Drag it from Applications onto the left side of your Dock (first launch: Right-click → Open).'}
                </li>
              </ol>
            </div>

            {isInstallable && !isInstalled && !browserInfo.inIframe && (
              <button
                type="button"
                onClick={() => {
                  void install();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-500 transition-colors shadow-lg"
              >
                <AppWindow className="h-4 w-4" />
                <span>
                  {isAr
                    ? 'تثبيت مباشر عبر المتصفح (Applications + Dock تلقائياً)'
                    : 'Direct Browser Install (Adds to Applications & Dock Automatically)'}
                </span>
              </button>
            )}

            {browserInfo.inIframe && appUrl && (
              <div className="rounded-xl border border-amber-400/45 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="space-y-0.5 text-amber-100">
                  <div className="font-bold flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>
                      {isAr
                        ? 'أو افتح اللعبة في تبويب مستقل للتثبيت المباشر من المتصفح (Safari / Chrome)'
                        : 'Or open a standalone tab for native Chrome / Safari "Add to Dock"'}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/80">
                    {isAr
                      ? 'في Chrome أو Safari المستقل يتم تثبيت التطبيق في Applications وشريط Dock بدون أي تحذير.'
                      : 'Opening the standalone tab lets Safari (File → Add to Dock…) or Chrome install directly into Applications without Gatekeeper prompts.'}
                  </p>
                </div>
                <a
                  href={appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{isAr ? 'فتح في تبويب مستقل' : 'Open Direct Game Tab'}</span>
                </a>
              </div>
            )}

            {/* Step-by-Step Instructions for Every Browser */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {sortedGuides.map((guide, index) => {
                const isDetected = index === 0 && (
                  guide.key === browserInfo.key ||
                  (browserInfo.key === 'opera-brave' && guide.key === 'chrome')
                );
                return (
                  <div
                    key={guide.key}
                    className={`rounded-xl border p-3 space-y-1 ${
                      isDetected
                        ? 'border-emerald-400/55 bg-emerald-950/25'
                        : 'border-white/10 bg-zinc-900/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className={`flex items-center gap-1.5 font-bold ${guide.accent}`}>
                        {guide.key === 'safari-ios' || guide.key === 'android' ? (
                          <Smartphone className="h-3.5 w-3.5 shrink-0" />
                        ) : guide.key === 'safari-mac' ? (
                          <Globe className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>{guide.title}</span>
                      </div>
                      <span className="font-mono-tabular text-[10px] text-zinc-400">
                        {isDetected ? (isAr ? 'متصفحك الحالي' : 'Your Browser') : guide.badge}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-300">
                      {isAr ? guide.stepsAr : guide.stepsEn}
                    </p>
                  </div>
                );
              })}

              <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-indigo-300">
                  <Tv className="h-3.5 w-3.5 shrink-0" />
                  <span>{isAr ? 'Xbox / PS5' : 'Xbox & PlayStation 5'}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-zinc-300">
                  {isAr
                    ? 'افتح الرابط في Microsoft Edge على Xbox أو شاشة PS5 والعب مجاناً بيد التحكم فوراً.'
                    : 'Open the live URL in Xbox Edge or PS5 + TV and pin it to your console quick pins.'}
                </p>
              </div>
            </div>

            {/* Universal OS Shortcuts (.webloc / .url / .desktop) & Direct URL */}
            {appUrl && (
              <div className="rounded-xl border border-sky-400/30 bg-sky-950/20 p-3.5 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sky-200">
                    <Laptop className="h-4 w-4 text-sky-400 shrink-0" />
                    <span>
                      {isAr ? 'اختصارات سريعة ورابط اللعبة المباشر' : 'Quick OS Shortcuts & Direct Game URL'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    {(['mac', 'windows', 'linux'] as const).map((osKey) => (
                      <button
                        key={osKey}
                        type="button"
                        onClick={() => handleDownloadShortcut(osKey)}
                        className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-900 px-2 py-1 font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-white"
                      >
                        {downloadedShortcut === osKey ? (
                          <Check className="h-3 w-3 text-emerald-300" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        <span>
                          {osKey === 'mac'
                            ? 'Mac (.webloc)'
                            : osKey === 'windows'
                              ? 'Windows (.url)'
                              : 'Linux (.desktop)'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={appUrl}
                    aria-label="Live Game URL"
                    className="flex-1 rounded-lg border border-white/12 bg-zinc-950 px-2.5 py-1.5 font-mono-tabular text-[11px] text-zinc-200"
                  />
                  <button
                    type="button"
                    onClick={() => void copyAppUrl()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/20 px-3 py-1.5 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/30 transition-colors whitespace-nowrap"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isAr ? 'نسخ الرابط' : 'Copy URL'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-lg bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-500 transition-colors"
            >
              {isAr ? 'إغلاق' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed top-3 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg">
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
      <span>{lang === 'ar' ? 'وضع عدم الاتصال — استخدام الملفات المحفوظة' : 'Offline Mode — Using Cached Assets'}</span>
    </div>
  );
};

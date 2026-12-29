import React, { useState } from 'react';
import {
  Cast,
  Check,
  Copy,
  Gamepad2,
  Globe,
  Monitor,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import { ConsoleDisplayMode, ConsolePlatformInfo } from '../game/console';
import { Language, UI_TEXT } from '../game/i18n';
import {
  buildShareGameUrl,
  fetchLiveBuildId,
  GameLinkBioCheck,
  getGameQrSerial,
  getInitialBuildId,
  resolvePlayableBaseUrl,
  verifyGameLinkBio,
} from '../game/shareUrl';

interface ConsolePlayModalProps {
  open: boolean;
  lang: Language;
  platformInfo: ConsolePlatformInfo;
  consoleDisplayMode: ConsoleDisplayMode;
  controllerConnected: boolean;
  controllerName: string | null;
  promptStyle: 'ps5' | 'xbox' | 'generic';
  onChangeDisplayMode: (mode: ConsoleDisplayMode) => void;
  onOpenController: () => void;
  onOpenCast: () => void;
  onOpenQr: () => void;
  onTestRumble: () => void;
  onClose: () => void;
}

export const ConsolePlayModal: React.FC<ConsolePlayModalProps> = ({
  open,
  lang,
  platformInfo,
  consoleDisplayMode,
  controllerConnected,
  controllerName,
  promptStyle,
  onChangeDisplayMode,
  onOpenController,
  onOpenCast,
  onOpenQr,
  onTestRumble,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [liveBuildId, setLiveBuildId] = useState<string>(() => getInitialBuildId());
  const [bioCheck, setBioCheck] = useState<GameLinkBioCheck | null>(null);

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    void fetchLiveBuildId().then((id) => {
      if (active && id) setLiveBuildId(id);
    });
    return () => {
      active = false;
    };
  }, [open]);

  const currentUrl = buildShareGameUrl({
    baseUrl: resolvePlayableBaseUrl(),
    buildId: liveBuildId,
    qrSerial: getGameQrSerial(),
  });

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    setBioCheck(null);
    void verifyGameLinkBio(currentUrl).then((res) => {
      if (active) setBioCheck(res);
    });
    return () => {
      active = false;
    };
  }, [open, currentUrl]);

  if (!open) return null;

  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];
  const isBioVerified = Boolean(bioCheck?.verified);

  const copyConsoleUrl = async () => {
    if (!isBioVerified) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      data-gamepad-scope="console-play-hub"
      className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/80 p-3 sm:p-4"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.88)] space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png"
              alt="My Shift at Arbish Bites"
              className="h-11 w-auto shrink-0 rounded-xl border border-white/15 object-contain shadow-md"
            />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {isAr
                  ? 'My Shift at Arbish Bites — العب مجاناً على PS5 و Xbox'
                  : 'My Shift at Arbish Bites — PS5, Xbox & TV Free Play'}
              </h2>
              <p className="text-xs text-zinc-400">
                {isAr
                  ? 'لعب مجاني ١٠٠٪ عبر المتصفح مع دعم كامل ليد التحكم والقوائم والتلفاز بدون اشتراك'
                  : '100% free console browser play with full DualSense & Xbox controller UI navigation'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg border border-white/10 bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Detection + TV Safe-Zone / Display Mode */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              {isAr ? 'حالة الكونسول واليد' : 'Detected Setup'}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">{isAr ? 'الجهاز:' : 'Platform:'}</span>
                <span className="font-semibold text-white">
                  {isAr ? platformInfo.labelAr : platformInfo.labelEn}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">{isAr ? 'يد التحكم:' : 'Controller:'}</span>
                <span
                  className={`font-semibold ${
                    controllerConnected ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                >
                  {controllerConnected
                    ? controllerName || 'Connected'
                    : isAr
                      ? 'اضغط أي زر على اليد للتفعيل'
                      : 'Press any controller button'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">{isAr ? 'أزرار الشاشة:' : 'Button Prompts:'}</span>
                <span className="font-mono-tabular font-bold text-sky-300 uppercase">
                  {promptStyle}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">{isAr ? 'السعر:' : 'Access:'}</span>
                <span className="font-bold text-emerald-400">
                  {isAr ? 'مجاني بالكامل (بدون متجر)' : '100% Free · No Subscription'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Monitor className="h-3.5 w-3.5 text-sky-400" />
              <span>{isAr ? 'وضع شاشة الكونسول والتلفاز' : 'Console & TV HUD Mode'}</span>
            </div>
            <p className="text-[11px] leading-snug text-zinc-400">
              {isAr
                ? 'يضيف هوامش أمان للتلفاز ويخفي أزرار اللمس ويعرض شريط أزرار PS5 / Xbox بالأسفل.'
                : 'Enables TV overscan safe-zone margins, hides touch sticks, and pins a PS5/Xbox prompt bar.'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'auto', label: isAr ? 'تلقائي' : 'Auto' },
                  { id: 'on', label: isAr ? 'تشغيل دائم' : 'TV On' },
                  { id: 'off', label: isAr ? 'إيقاف' : 'Off' },
                ] as Array<{ id: ConsoleDisplayMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDisplayMode(opt.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    consoleDisplayMode === opt.id
                      ? 'border-sky-400 bg-sky-500 text-zinc-950'
                      : 'border-white/10 bg-zinc-950 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Platform Setup Cards: Xbox vs PlayStation 5 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Xbox Card */}
          <div className="rounded-xl border border-emerald-500/35 bg-zinc-900/85 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                <h3 className="font-display text-sm font-bold text-white">
                  {isAr ? 'Xbox Series X|S و Xbox One' : 'Xbox Series X|S & Xbox One'}
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-400">
                {isAr ? 'مجاني' : 'FREE'}
              </span>
            </div>
            <ol className="space-y-1.5 text-xs text-zinc-300 list-decimal list-inside">
              <li>
                {isAr
                  ? 'افتح تطبيق Microsoft Edge المدمج في جهاز Xbox مجاناً.'
                  : 'Open the built-in Microsoft Edge app on your Xbox (free, pre-installed).'}
              </li>
              <li>
                {isAr
                  ? 'أدخل رابط اللعبة بالأسفل للدخول مباشرة على التلفاز.'
                  : 'Open this game URL directly on your TV browser.'}
              </li>
              <li>
                {isAr
                  ? 'العب مباشرة بيد Xbox (A / B / X / Y + الأسهم للقوائم + Menu للقائمة السريعة).'
                  : 'Play natively with your Xbox controller — D-Pad navigates menus, A selects, Menu pauses!'}
              </li>
            </ol>
          </div>

          {/* PS5 Card */}
          <div className="rounded-xl border border-blue-500/35 bg-zinc-900/85 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                <h3 className="font-display text-sm font-bold text-white">
                  {isAr ? 'PlayStation 5 (PS5)' : 'PlayStation 5 (PS5)'}
                </h3>
              </div>
              <span className="text-[11px] font-bold text-blue-300">
                {isAr ? 'مجاني' : 'FREE'}
              </span>
            </div>
            <ol className="space-y-1.5 text-xs text-zinc-300 list-decimal list-inside">
              <li>
                {isAr
                  ? 'افتح رابط اللعبة على PS5 (عبر رسالة صديق / المتصفح وتثبيته) للعب مجاناً.'
                  : 'Open the game URL on PS5 via friend message/browser card, or hook your DualSense to TV/PC.'}
              </li>
              <li>
                {isAr
                  ? 'أو وصّل يد PS5 DualSense بـ USB-C أو بلوتوث مع البث للتلفاز TV Cast مجاناً.'
                  : 'Pair PS5 DualSense via USB-C or Bluetooth and use free Wireless TV Cast for any big-screen TV.'}
              </li>
              <li>
                {isAr
                  ? 'يدعم اهتزاز DualSense وأزرار ✕ ○ □ △ وزر Options للقائمة السريعة.'
                  : 'Full ✕ ○ □ △ prompts, DualSense haptics, Options pause menu, & cross-play with friends!'}
              </li>
            </ol>
          </div>
        </div>

        {/* Shareable Console Browser URL + Quick Actions */}
        <div className="rounded-xl border border-white/10 bg-zinc-900/85 p-3.5 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
            <Globe className="h-3.5 w-3.5 text-sky-400" />
            <span>{isAr ? 'رابط اللعب المباشر للكونسول والتلفاز:' : 'Free Console Browser URL:'}</span>
          </div>
          <div className="flex items-center gap-2" dir="ltr">
            <input
              readOnly
              value={currentUrl}
              className="flex-1 rounded-lg border border-white/12 bg-zinc-950 px-3 py-2 font-mono-tabular text-xs text-zinc-200"
            />
            <button
              type="button"
              onClick={() => void copyConsoleUrl()}
              disabled={!isBioVerified}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-800 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{isAr ? 'نسخ الرابط' : 'Copy Link'}</span>
                </>
              )}
            </button>
          </div>
          {bioCheck && (
            <div
              className={`flex items-center gap-1.5 text-[10px] font-semibold ${
                isBioVerified ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {isBioVerified ? (
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">
                {isBioVerified
                  ? isAr
                    ? 'تم التحقق من وصف الرابط: اللعبة الحقيقية'
                    : 'Verified real game bio'
                  : bioCheck.reason}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQr();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-red-400/40 bg-red-600/20 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/35"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>{isAr ? 'رمز QR' : 'Scan QR'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenController();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-400/40 bg-blue-600/20 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/35"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{isAr ? 'تخصيص اليد' : 'Button Map'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCast();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-600/20 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/35"
            >
              <Cast className="h-3.5 w-3.5" />
              <span>{t.castBtn}</span>
            </button>
            <button
              type="button"
              onClick={onTestRumble}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{t.controllerTestRumble}</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-sky-600 px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-sky-500 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

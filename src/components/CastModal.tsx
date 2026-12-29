import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bluetooth,
  Cast,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Monitor,
  QrCode,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tv,
  X,
} from 'lucide-react';
import {
  CastSessionInfo,
  createCastSession,
  releaseDisplayWakeLock,
  requestDisplayWakeLock,
  scanBluetoothAccessory,
  startWirelessPresentation,
  supportsPresentationCast,
} from '../game/cast';
import { Language, UI_TEXT } from '../game/i18n';
import {
  buildShareGameUrl,
  fetchLiveBuildId,
  GameLinkBioCheck,
  getInitialBuildId,
  resolvePlayableBaseUrl,
  verifyGameLinkBio,
} from '../game/shareUrl';
import { SharedGameStatePayload } from '../game/types';

interface CastModalProps {
  open: boolean;
  lang: Language;
  hostName: string;
  partyRoomCode: string | null;
  castSession: CastSessionInfo | null;
  autoPilotOnDisconnect: boolean;
  isTvReceiverMode: boolean;
  getSharedState: () => SharedGameStatePayload | null;
  onSessionStarted: (session: CastSessionInfo) => void;
  onStopCast: () => void;
  onToggleAutoPilot: (next: boolean) => void;
  onEnterTvReceiverMode: (code: string) => void;
  onClose: () => void;
}

export const CastModal: React.FC<CastModalProps> = ({
  open,
  lang,
  hostName,
  partyRoomCode,
  castSession,
  autoPilotOnDisconnect,
  isTvReceiverMode,
  getSharedState,
  onSessionStarted,
  onStopCast,
  onToggleAutoPilot,
  onEnterTvReceiverMode,
  onClose,
}) => {
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [btDeviceName, setBtDeviceName] = useState<string | null>(null);
  const [btBusy, setBtBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'tv' | 'remote' | null>(null);
  const [liveBuildId, setLiveBuildId] = useState<string>(() => getInitialBuildId());
  const [qrTab, setQrTab] = useState<'tv' | 'remote'>('tv');
  const [tvQrUrl, setTvQrUrl] = useState<string>('');
  const [remoteQrUrl, setRemoteQrUrl] = useState<string>('');
  const [bioCheck, setBioCheck] = useState<GameLinkBioCheck | null>(null);

  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];
  const origin = resolvePlayableBaseUrl();
  const tvCastUrl = castSession
    ? buildShareGameUrl({ baseUrl: origin, castCode: castSession.code, buildId: liveBuildId })
    : '';
  const remoteUrl = castSession
    ? buildShareGameUrl({ baseUrl: origin, remoteCode: castSession.code, buildId: liveBuildId })
    : '';

  useEffect(() => {
    if (!open) return;
    let active = true;
    void fetchLiveBuildId().then((id) => {
      if (active && id) setLiveBuildId(id);
    });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !tvCastUrl || !remoteUrl) {
      setTvQrUrl('');
      setRemoteQrUrl('');
      setBioCheck(null);
      return;
    }
    let active = true;
    setTvQrUrl('');
    setRemoteQrUrl('');
    void verifyGameLinkBio(tvCastUrl).then((result) => {
      if (!active) return;
      setBioCheck(result);
      if (!result.verified) return;
      void Promise.all([
        QRCode.toDataURL(tvCastUrl, { width: 220, margin: 1, errorCorrectionLevel: 'M' }),
        QRCode.toDataURL(remoteUrl, { width: 220, margin: 1, errorCorrectionLevel: 'M' }),
      ])
        .then(([tvPng, remPng]) => {
          if (active) {
            setTvQrUrl(tvPng);
            setRemoteQrUrl(remPng);
          }
        })
        .catch(() => {});
    });
    return () => {
      active = false;
    };
  }, [open, tvCastUrl, remoteUrl]);

  if (!open) return null;

  const handleStartCast = async () => {
    setCreating(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const session = await createCastSession({
        hostName: hostName.trim() || 'Arbish Chef',
        partyRoomCode,
        autoPilotOnDisconnect,
        sharedState: getSharedState(),
      });
      onSessionStarted(session);
      setStatusMsg(
        isAr
          ? `تم إنشاء جلسة البث ${session.code}. افتح رابط التلفاز على الشاشة الكبيرة!`
          : `Cast room ${session.code} is live! Open the TV Display link on your TV or second screen.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start cast session.');
    } finally {
      setCreating(false);
    }
  };

  const handleBrowserCast = async () => {
    let session = castSession;
    if (!session) {
      setCreating(true);
      try {
        session = await createCastSession({
          hostName: hostName.trim() || 'Arbish Chef',
          partyRoomCode,
          autoPilotOnDisconnect,
          sharedState: getSharedState(),
        });
        onSessionStarted(session);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to start cast session.');
        setCreating(false);
        return;
      } finally {
        setCreating(false);
      }
    }
    const url = buildShareGameUrl({
      baseUrl: origin,
      castCode: session.code,
      buildId: liveBuildId,
    });
    const outcome = await startWirelessPresentation(url);
    if (outcome === 'launched') {
      setStatusMsg(
        isAr
          ? 'تم إرسال العرض للشاشة اللاسلكية بنجاح!'
          : 'Launched wirelessly to external display! Keep playing even if you close this device.'
      );
    } else if (outcome === 'unsupported') {
      setStatusMsg(
        isAr
          ? 'افتح رابط التلفاز في متصفح التلفاز مباشرة.'
          : 'This browser does not expose Chrome Cast API directly — copy and open the TV Display URL below on your TV/second screen.'
      );
    }
  };

  const handleToggleWakeLock = async () => {
    if (wakeLockActive) {
      await releaseDisplayWakeLock();
      setWakeLockActive(false);
    } else {
      const ok = await requestDisplayWakeLock();
      setWakeLockActive(ok);
      if (!ok) {
        setStatusMsg(
          isAr
            ? 'قفل إبقاء الشاشة مفتوحة غير مدعوم في هذا المتصفح.'
            : 'Screen Wake Lock is not supported in this browser tab.'
        );
      }
    }
  };

  const handleBluetoothScan = async () => {
    setBtBusy(true);
    setErrorMsg(null);
    const res = await scanBluetoothAccessory();
    setBtBusy(false);
    if (res.ok) {
      setBtDeviceName(res.deviceName || 'Bluetooth Accessory');
      setStatusMsg(
        isAr
          ? `تم ربط جهاز البلوتوث: ${res.deviceName}`
          : `Bluetooth paired: ${res.deviceName}`
      );
    } else if (res.reason === 'bluetooth-api-unavailable') {
      setStatusMsg(
        isAr
          ? 'استخدم إعدادات البلوتوث في جهازك (iPhone/Mac/TV) لتوصيل السماعة أو يد التحكم أو الشاشة، ثم استخدم وضع البث بالأسفل.'
          : 'Pair your Bluetooth TV, speaker, or controller in your OS Bluetooth settings, then cast via the TV Display link below.'
      );
    }
  };

  const handleCopy = async (text: string, which: 'tv' | 'remote') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard ignored
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/78 backdrop-blur-sm p-3 sm:p-4">
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <Cast className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">{t.castTitle}</h2>
              <p className="text-xs text-zinc-400">{t.castSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Auto-pilot Keep Playing Toggle */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
          <div className="min-w-0">
            <div className="text-xs font-bold text-white">
              {isAr
                ? 'استمرار اللعب على التلفاز حتى لو أغلقت هاتفك أو اللابتوب'
                : 'Keep Playing on TV After Device Closes'}
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-300">
              {isAr
                ? 'تحمل شاشة التلفاز الجلسة مستقلة وتفعّل المساعد التلقائي إذا انقطع اتصال جوالك أو الماك.'
                : 'TV screen hosts the live 3D kitchen independently and activates autopilot seamlessly if your phone or Mac closes.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoPilotOnDisconnect}
            onClick={() => onToggleAutoPilot(!autoPilotOnDisconnect)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              autoPilotOnDisconnect
                ? 'border-emerald-400 bg-emerald-500'
                : 'border-white/15 bg-zinc-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                autoPilotOnDisconnect
                  ? isAr
                    ? '-translate-x-5'
                    : 'translate-x-5'
                  : isAr
                    ? '-translate-x-1'
                    : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Action Row: Create / Wireless Cast / Bluetooth / WakeLock */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {!castSession ? (
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleStartCast()}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tv className="h-4 w-4" />}
              <span>
                {isAr ? 'بدء جلسة بث TV جديدة' : 'Start TV Cast Session'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopCast}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-900/45 transition-colors"
            >
              <X className="h-4 w-4" />
              <span>{isAr ? 'إيقاف جلسة البث' : 'End Cast Session'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleBrowserCast()}
            className="flex items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-600/20 px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-600/30 transition-colors"
          >
            <Cast className="h-4 w-4 text-sky-400" />
            <span>
              {supportsPresentationCast()
                ? isAr
                  ? 'إرسال للشاشة اللاسلكية'
                  : 'Cast to Nearby Screen'
                : isAr
                  ? 'تحضير رابط التلفاز'
                  : 'Prepare TV Cast Link'}
            </span>
          </button>

          <button
            type="button"
            disabled={btBusy}
            onClick={() => void handleBluetoothScan()}
            className="flex items-center justify-center gap-2 rounded-xl border border-indigo-400/35 bg-indigo-950/35 px-4 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-900/45 transition-colors"
          >
            <Bluetooth className="h-4 w-4 text-indigo-400" />
            <span>
              {btDeviceName
                ? `${btDeviceName}`
                : isAr
                  ? 'ربط جهاز بلوتوث'
                  : 'Connect Bluetooth Device'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleWakeLock()}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              wakeLockActive
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            <Monitor className="h-4 w-4 text-amber-400" />
            <span>
              {wakeLockActive
                ? isAr
                  ? 'الشاشة مقفلة على التشغيل'
                  : 'Keep-Awake Active'
                : isAr
                  ? 'منع إطفاء الشاشة'
                  : 'Keep Display Awake'}
            </span>
          </button>
        </div>

        {/* Active Session Card */}
        {castSession && (
          <div className="mt-4 rounded-xl border border-white/12 bg-zinc-900/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-emerald-400 animate-pulse" />
                <span className="font-mono-tabular text-sm font-bold text-white">
                  {castSession.code}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span
                  className={`rounded px-2 py-0.5 font-semibold ${
                    castSession.receiverConnected
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {castSession.receiverConnected
                    ? isAr
                      ? 'التلفاز متصل'
                      : 'TV Connected'
                    : isAr
                      ? 'بانتظار التلفاز'
                      : 'Waiting for TV'}
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-semibold ${
                    castSession.remoteConnected
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {castSession.remoteConnected
                    ? isAr
                      ? 'الريموت متصل'
                      : 'Remote Live'
                    : isAr
                      ? 'الريموت غير متصل'
                      : 'Remote Idle'}
                </span>
              </div>
            </div>

            {/* TV Display URL */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Tv className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    {isAr
                      ? '١. افتح هذا الرابط على التلفاز / Apple TV / Mac / المتصفح:'
                      : '1. Open on your TV / Smart Display (stays live independently):'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-1.5" dir="ltr">
                <input
                  readOnly
                  value={tvCastUrl}
                  className="flex-1 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 font-mono-tabular text-[11px] text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => void handleCopy(tvCastUrl, 'tv')}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-zinc-700"
                >
                  {copiedKey === 'tv' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <a
                  href={tvCastUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{isAr ? 'فتح' : 'Open'}</span>
                </a>
              </div>
            </div>

            {/* Wireless Remote URL */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-sky-400" />
                  <span>
                    {isAr
                      ? '٢. العب لاسلكياً من جوالك أو اللابتوب بهذا الرابط:'
                      : '2. Control wirelessly from Phone / Mac / Laptop:'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-1.5" dir="ltr">
                <input
                  readOnly
                  value={remoteUrl}
                  className="flex-1 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 font-mono-tabular text-[11px] text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => void handleCopy(remoteUrl, 'remote')}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-zinc-700"
                >
                  {copiedKey === 'remote' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <a
                  href={remoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{isAr ? 'ريموت' : 'Remote'}</span>
                </a>
              </div>
            </div>

            {/* Quick Scan QR Switcher for TV vs Remote (gated on real game bio check) */}
            {bioCheck && !bioCheck.verified && (
              <div className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-3 py-2 text-xs text-rose-100 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                <span>
                  {isAr
                    ? `تم إيقاف رمز QR لأن وصف الرابط لم يطابق اللعبة الحقيقية: ${bioCheck.reason}`
                    : `QR blocked — link bio check failed: ${bioCheck.reason}`}
                </span>
              </div>
            )}
            {bioCheck?.verified && (tvQrUrl || remoteQrUrl) && (
              <div className="rounded-xl border border-white/10 bg-zinc-950/75 p-3 flex flex-col sm:flex-row items-center gap-3">
                <div className="rounded-xl bg-white p-2 shrink-0 shadow">
                  <img
                    src={qrTab === 'tv' ? tvQrUrl : remoteQrUrl}
                    alt={qrTab === 'tv' ? 'TV Cast QR Code' : 'Wireless Remote QR Code'}
                    className="h-28 w-28 object-contain"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-start">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <QrCode className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {isAr ? 'امسح رمز QR لفتح البث أو الريموت' : 'Scan QR to launch TV or Remote'}
                    </span>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-1 text-[10px] font-semibold text-emerald-300">
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    <span>{isAr ? 'تم التحقق من وصف اللعبة الحقيقية' : 'Verified real game bio'}</span>
                  </div>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQrTab('tv')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        qrTab === 'tv'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {isAr ? 'QR التلفاز' : 'TV QR'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrTab('remote')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        qrTab === 'remote'
                          ? 'bg-sky-600 text-white'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {isAr ? 'QR الريموت' : 'Remote QR'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Switch current screen into TV mode */}
            {!isTvReceiverMode && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterTvReceiverMode(castSession.code)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors"
                >
                  <Tv className="h-3.5 w-3.5" />
                  <span>
                    {isAr
                      ? 'اجعل هذه الشاشة عرض التلفاز (TV Mode)'
                      : 'Switch This Screen to TV Receiver Mode'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {statusMsg && (
          <div className="mt-3 rounded-lg border border-sky-400/35 bg-sky-950/35 px-3 py-2 text-xs text-sky-200">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-3 rounded-lg border border-red-500/45 bg-red-950/35 px-3 py-2 text-xs text-red-200">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
};

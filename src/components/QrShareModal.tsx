import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Globe,
  Loader2,
  QrCode,
  RefreshCw,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import {
  buildShareGameUrl,
  fetchLiveBuildId,
  formatVersionStamp,
  GameLinkBioCheck,
  getInitialBuildId,
  isLocalOrDevOrigin,
  resetGameQrSerial,
  resolveLiveGameBaseUrl,
  resolvePlayableBaseUrl,
  verifyGameLinkBio,
} from '../game/shareUrl';

interface QrShareModalProps {
  open: boolean;
  lang: Language;
  partyRoomCode: string | null;
  onClose: () => void;
}

export const QrShareModal: React.FC<QrShareModalProps> = ({
  open,
  lang,
  partyRoomCode,
  onClose,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrMode, setQrMode] = useState<'game' | 'party'>('game');
  // Default to the PUBLIC shared app URL (ais-pre-*) so other phones and friends can open it without owner login.
  const [linkTarget, setLinkTarget] = useState<'live' | 'shared'>('shared');
  const [qrSerial, setQrSerial] = useState<string>(() => resetGameQrSerial());
  const [liveBuildId, setLiveBuildId] = useState<string>(() => getInitialBuildId());
  const [copied, setCopied] = useState(false);
  const [resetFlash, setResetFlash] = useState(false);
  const [bioCheck, setBioCheck] = useState<GameLinkBioCheck | null>(null);
  const [bioChecking, setBioChecking] = useState(false);
  const [bioRecheckTick, setBioRecheckTick] = useState(0);

  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];
  const hasParty = Boolean(partyRoomCode && partyRoomCode !== 'PUBLIC');

  // Every time the user presses "Game QR" to open this modal, delete the previous QR and mint a fresh G3 QR code!
  useEffect(() => {
    if (!open) return;
    let active = true;
    const freshSerial = resetGameQrSerial();
    setQrSerial(freshSerial);
    setQrDataUrl('');
    void fetchLiveBuildId().then((id) => {
      if (active && id) setLiveBuildId(id);
    });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!hasParty && qrMode === 'party') {
      setQrMode('game');
    }
  }, [hasParty, qrMode]);

  const baseUrl =
    linkTarget === 'live' ? resolveLiveGameBaseUrl() : resolvePlayableBaseUrl();
  const shareUrl = buildShareGameUrl({
    baseUrl,
    partyRoomCode: qrMode === 'party' && hasParty ? partyRoomCode : null,
    buildId: liveBuildId,
    qrSerial,
  });
  const versionStamp = formatVersionStamp(liveBuildId);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setBioChecking(true);
    setBioCheck(null);
    setQrDataUrl('');
    void verifyGameLinkBio(shareUrl).then((result) => {
      if (!active) return;
      setBioCheck(result);
      setBioChecking(false);
      if (!result.verified) {
        setQrDataUrl('');
        return;
      }
      void QRCode.toDataURL(shareUrl, {
        width: 560,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#09090B',
          light: '#FFFFFF',
        },
      })
        .then((dataUrl) => {
          if (active) setQrDataUrl(dataUrl);
        })
        .catch(() => {
          if (active) setQrDataUrl('');
        });
    });
    return () => {
      active = false;
    };
  }, [open, shareUrl, bioRecheckTick]);

  if (!open) return null;

  const isBioVerified = Boolean(bioCheck?.verified);

  const handleCopyUrl = async () => {
    if (!isBioVerified) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // Ignore clipboard failures
      }
    }
  };

  const handleResetQr = () => {
    const fresh = resetGameQrSerial();
    setQrSerial(fresh);
    setResetFlash(true);
    window.setTimeout(() => setResetFlash(false), 1800);
  };

  const handleDownloadCard = () => {
    if (!qrDataUrl || !isBioVerified) return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, 960);
    bgGrad.addColorStop(0, '#09090B');
    bgGrad.addColorStop(0.5, '#180B10');
    bgGrad.addColorStop(1, '#09090B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 760, 960);

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(24, 24, 712, 912, 32);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 42px "Outfit", sans-serif';
    ctx.fillText('MY SHIFT AT ARBISH BITES', 380, 108);

    ctx.fillStyle = '#F87171';
    ctx.font = '700 20px "Outfit", sans-serif';
    ctx.fillText(
      qrMode === 'party' && partyRoomCode
        ? `PARTY INVITE · ROOM ${partyRoomCode}`
        : 'SCAN TO PLAY LATEST LIVE BUILD',
      380,
      148
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(130, 190, 500, 500, 28);
    ctx.fill();

    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 160, 220, 440, 440);

      // Center Arbish badge
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.roundRect(334, 414, 92, 52, 12);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px "Outfit", sans-serif';
      ctx.fillText('ARB', 380, 448);

      ctx.fillStyle = '#E4E4E7';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText(`v${versionStamp} · ${qrSerial}`, 380, 760);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 18px "Outfit", sans-serif';
      ctx.fillText('Makkah Al-Mukarramah · Burger Simulator', 380, 815);

      const link = document.createElement('a');
      link.download = `arbish-bites-game-qr-${qrSerial.toLowerCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div
      data-gamepad-scope="qr-share-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/82 backdrop-blur-sm p-3 sm:p-4"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-5 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/45 bg-red-500/15 text-red-400">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <span>{isAr ? 'رمز QR الجديد للعبة' : 'New Game QR Code'}</span>
                <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-emerald-300">
                  {qrSerial}
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                {isAr
                  ? 'رمز جديد ومحدّث يفتح أحدث نسخة مباشرة بدون الرمز القديم'
                  : 'Brand-new QR code generated fresh every open — opens the latest build'}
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

        {/* Mode Tabs (Game QR vs Party Room QR) */}
        {hasParty && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-zinc-900/90 p-1">
            <button
              type="button"
              onClick={() => setQrMode('game')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                qrMode === 'game'
                  ? 'bg-red-600 text-white shadow'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>{isAr ? 'رابط اللعبة' : 'Game QR'}</span>
            </button>
            <button
              type="button"
              onClick={() => setQrMode('party')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                qrMode === 'party'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>
                {isAr ? `غرفة ${partyRoomCode}` : `Party (${partyRoomCode})`}
              </span>
            </button>
          </div>
        )}

        {/* Target Server Switcher: Live Latest App vs Shared App */}
        {isLocalOrDevOrigin() && (
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-zinc-900/90 p-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setLinkTarget('live')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                  linkTarget === 'live'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-zinc-950/80 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>{isAr ? 'النسخة الحية الجديدة' : 'Live Latest (Dev)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLinkTarget('shared')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                  linkTarget === 'shared'
                    ? 'bg-sky-600 text-white shadow'
                    : 'bg-zinc-950/80 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{isAr ? 'رابط المشاركة العام' : 'Public Share Link'}</span>
              </button>
            </div>
            <p className="px-1 text-[10px] leading-snug text-zinc-400">
              {linkTarget === 'live'
                ? isAr
                  ? 'يفتح نسختك الحية المحدثة فوراً (سجّل دخولك بنفس حساب Google على الجوال).'
                  : 'Opens your live updated build right now (sign in with your Google account on phone).'
                : isAr
                  ? 'يفتح الرابط العام للأصدقاء (يتحدث فقط بعد الضغط على Share/Publish في AI Studio).'
                  : 'Public link for friends (updates only after clicking Share / Publish in AI Studio).'}
            </p>
          </div>
        )}

        {/* Fresh QR Card Display */}
        <div className="relative overflow-hidden rounded-2xl border border-red-500/35 bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-900 p-5 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/10 px-3 py-1 text-[11px] font-bold text-red-200">
            <Sparkles className="h-3 w-3 text-red-400" />
            <span>
              {qrMode === 'party' && partyRoomCode
                ? isAr
                  ? `دعوة بارتي مباشر · ${partyRoomCode}`
                  : `Live Party Invite · ${partyRoomCode}`
                : isAr
                  ? `الإصدار المحدّث v${versionStamp}`
                  : `Fresh Game QR · v${versionStamp}`}
            </span>
          </div>

          {/* Mandatory Bio Verification Check */}
          <div
            className={`rounded-xl border px-3 py-2 text-start text-[11px] leading-snug ${
              bioChecking
                ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
                : isBioVerified
                  ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                  : 'border-rose-400/45 bg-rose-500/15 text-rose-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold">
                {bioChecking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300 shrink-0" />
                ) : isBioVerified ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                )}
                <span>
                  {bioChecking
                    ? isAr
                      ? 'جاري فحص وصف الرابط للتأكد أنه اللعبة الحقيقية...'
                      : 'Checking link bio for real game...'
                    : isBioVerified
                      ? isAr
                        ? 'تم التحقق: الوصف يؤكد أنها اللعبة الحقيقية'
                        : 'Verified Real Game Bio'
                      : isAr
                        ? 'تم الإيقاف: وصف الرابط لا يثبت أنها اللعبة الحقيقية'
                        : 'QR Blocked — Bio Check Failed'}
                </span>
              </div>
              {!bioChecking && (
                <button
                  type="button"
                  onClick={() => setBioRecheckTick((n) => n + 1)}
                  className="text-[10px] font-semibold underline opacity-85 hover:opacity-100 shrink-0"
                >
                  {isAr ? 'إعادة الفحص' : 'Recheck'}
                </button>
              )}
            </div>
            {bioCheck && (
              <div className="mt-1 space-y-0.5 text-[10px] opacity-90">
                {bioCheck.title && (
                  <div className="font-semibold text-white/95 truncate">{bioCheck.title}</div>
                )}
                {bioCheck.bio ? (
                  <div className="line-clamp-2 text-zinc-200/90">{bioCheck.bio}</div>
                ) : (
                  <div className="text-zinc-300">{bioCheck.reason}</div>
                )}
              </div>
            )}
          </div>

          <div className="relative mx-auto w-fit rounded-2xl bg-white p-3.5 shadow-[0_12px_40px_rgba(239,68,68,0.22)]">
            {isBioVerified && qrDataUrl ? (
              <div className="relative">
                <img
                  key={qrSerial}
                  src={qrDataUrl}
                  alt={`New Arbish Bites Game QR Code ${qrSerial}`}
                  className="h-52 w-52 sm:h-56 sm:w-56 rounded-lg object-contain"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="rounded-lg border-2 border-white bg-red-600 px-2 py-0.5 font-display text-[11px] font-black tracking-wider text-white shadow-md">
                    ARBISH
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-52 w-52 flex-col items-center justify-center gap-2 px-3 text-center text-xs text-zinc-600">
                {bioChecking ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
                    <span>{isAr ? 'جاري فحص وصف اللعبة...' : 'Verifying game bio...'}</span>
                  </>
                ) : !isBioVerified ? (
                  <>
                    <ShieldAlert className="h-6 w-6 text-rose-600" />
                    <span className="font-semibold text-rose-700">
                      {isAr
                        ? 'تم منع إنشاء الرمز حتى يتم التحقق من وصف اللعبة'
                        : 'QR creation paused until link bio confirms the real game'}
                    </span>
                  </>
                ) : (
                  <span>{isAr ? 'جاري توليد الرمز...' : 'Generating QR...'}</span>
                )}
              </div>
            )}
          </div>

          {resetFlash && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-200">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {isAr
                  ? `تم إعادة تعيين وتوليد رمز جديد (${qrSerial})`
                  : `Reset complete — new QR ${qrSerial} generated!`}
              </span>
            </div>
          )}
        </div>

        {/* URL Readout + Copy */}
        <div className="flex items-center gap-1.5" dir="ltr">
          <input
            readOnly
            value={shareUrl}
            className="flex-1 rounded-lg border border-white/12 bg-zinc-950 px-2.5 py-2 font-mono-tabular text-[11px] text-zinc-300"
          />
          <button
            type="button"
            onClick={() => void handleCopyUrl()}
            disabled={!isBioVerified}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-800 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{isAr ? 'نسخ' : 'Copy'}</span>
              </>
            )}
          </button>
        </div>

        {/* Action Buttons: Generate New QR / Download PNG Card */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleResetQr}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{isAr ? 'توليد QR جديد' : 'Reset & New QR'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={!qrDataUrl || !isBioVerified}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-red-500 transition-colors disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isAr ? 'حفظ بطاقة QR' : 'Save QR Card'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

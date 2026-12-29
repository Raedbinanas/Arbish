import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brush,
  Camera,
  Check,
  Crown,
  Eraser,
  KeyRound,
  LogIn,
  LogOut,
  RotateCcw,
  Shirt,
  Trash2,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { Language } from '../game/i18n';
import { isRtlLanguage } from '../game/languages';
import {
  PlayerAccountInfo,
  renderWardrobePortraitDataUrl,
} from '../game/profilePortrait';
import {
  ApronStyleId,
  CapStyleId,
  PlayerRoleId,
  colorNumberToHex,
  isOwnerUsername,
} from '../game/types';

type StudioTab = 'account' | 'picture';
type AuthMode = 'login' | 'register';
type PictureSourceMode = 'wardrobe' | 'upload' | 'draw';

interface AccountProfileModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  accountToken: string | null;
  activeAccount: PlayerAccountInfo | null;
  profilePicUrl: string | null;
  uniformColor: number;
  pantsColor: number;
  playerRole: PlayerRoleId;
  apronStyle: ApronStyleId;
  capStyle: CapStyleId;
  customClothesId: string | null;
  customClothesDataUrl: string | null;
  drawnAvatarFace: string | null;
  drawnAvatarBody: string | null;
  onRegisterAccount: (opts: {
    username: string;
    password: string;
    profilePicUrl: string | null;
  }) => Promise<{ ok: boolean; error?: string }>;
  onLoginAccount: (opts: {
    username: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onLogoutAccount: () => Promise<void>;
  onSaveProfilePic: (dataUrl: string | null) => Promise<{ ok: boolean; error?: string }>;
  onOpenUniform: () => void;
  onClose: () => void;
  initialTab?: StudioTab;
}

const PORTRAIT_SIZE = 192;
const BG_SWATCHES = ['#18181b', '#1e1b4b', '#7f1d1d', '#064e3b', '#0f172a', '#451a03'];
const BRUSH_COLORS = [
  '#ffffff',
  '#111827',
  '#ef4444',
  '#f59e0b',
  '#10b981',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#e0ac88',
  '#78350f',
];

export const AccountProfileModal: React.FC<AccountProfileModalProps> = ({
  open,
  lang,
  playerName,
  accountToken,
  activeAccount,
  profilePicUrl,
  uniformColor,
  pantsColor,
  playerRole,
  apronStyle,
  capStyle,
  customClothesDataUrl,
  drawnAvatarFace,
  drawnAvatarBody,
  onRegisterAccount,
  onLoginAccount,
  onLogoutAccount,
  onSaveProfilePic,
  onOpenUniform,
  onClose,
  initialTab = 'account',
}) => {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [authMode, setAuthMode] = useState<AuthMode>(
    accountToken || isOwnerUsername(playerName) ? 'login' : 'register'
  );
  const [picMode, setPicMode] = useState<PictureSourceMode>('wardrobe');

  const [usernameInput, setUsernameInput] = useState(
    activeAccount?.username || (playerName.trim().length >= 2 ? playerName.trim() : '')
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  const [wardrobePreviewUrl, setWardrobePreviewUrl] = useState<string | null>(null);
  const [wardrobeBgHex, setWardrobeBgHex] = useState<string>('#18181b');
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [picSaving, setPicSaving] = useState(false);
  const [picFeedback, setPicFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Canvas draw studio state
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [drawColor, setDrawColor] = useState('#facc15');
  const [drawBgHex, setDrawBgHex] = useState('#18181b');
  const [brushSize, setBrushSize] = useState(8);
  const [eraserOn, setEraserOn] = useState(false);

  const isRtl = isRtlLanguage(lang);
  const isSignedIn = Boolean(accountToken && activeAccount);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setAuthError(null);
    setAuthSuccess(null);
    setPicFeedback(null);
    if (!accountToken && isOwnerUsername(playerName)) {
      setAuthMode('login');
    }
    if (activeAccount?.username) {
      setUsernameInput(activeAccount.username);
    } else if (!usernameInput && playerName.trim().length >= 2) {
      setUsernameInput(playerName.trim());
    }
  }, [open, initialTab, activeAccount?.username, playerName, accountToken]);

  const regenerateWardrobePreview = useCallback(async () => {
    const url = await renderWardrobePortraitDataUrl({
      playerName: activeAccount?.username || playerName || 'Chef',
      uniformColor,
      pantsColor,
      role: playerRole,
      apronStyle,
      capStyle,
      customClothesDataUrl,
      drawnAvatarFace,
      drawnAvatarBody,
      bgHex: wardrobeBgHex,
    });
    setWardrobePreviewUrl(url || null);
  }, [
    activeAccount?.username,
    playerName,
    uniformColor,
    pantsColor,
    playerRole,
    apronStyle,
    capStyle,
    customClothesDataUrl,
    drawnAvatarFace,
    drawnAvatarBody,
    wardrobeBgHex,
  ]);

  useEffect(() => {
    if (!open) return;
    void regenerateWardrobePreview();
  }, [open, regenerateWardrobePreview]);

  const initDrawCanvas = useCallback((bgHex: string, existingImg?: string | null) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

    if (existingImg) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
      };
      img.src = existingImg;
    } else {
      // Friendly silhouette guide in center
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.arc(PORTRAIT_SIZE / 2, 74, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(48, 122, 96, 70, [36, 36, 0, 0]);
      ctx.fill();
    }
  }, []);

  useEffect(() => {
    if (open && tab === 'picture' && picMode === 'draw') {
      initDrawCanvas(drawBgHex, profilePicUrl);
    }
  }, [open, tab, picMode, drawBgHex, initDrawCanvas, profilePicUrl]);

  if (!open) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PORTRAIT_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * PORTRAIT_SIZE,
    };
  };

  const handleDrawPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = eraserOn ? drawBgHex : drawColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handleDrawPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);
    const prev = lastPtRef.current ?? pt;
    ctx.strokeStyle = eraserOn ? drawBgHex : drawColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handleDrawPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawCanvasRef.current?.hasPointerCapture(e.pointerId)) {
      drawCanvasRef.current.releasePointerCapture(e.pointerId);
    }
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPicFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      setPicFeedback({ ok: false, text: 'Please pick a PNG, JPEG, or WebP image.' });
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = PORTRAIT_SIZE;
        canvas.height = PORTRAIT_SIZE;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
          // Center square crop
          const scale = Math.max(PORTRAIT_SIZE / img.width, PORTRAIT_SIZE / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (PORTRAIT_SIZE - dw) * 0.5, (PORTRAIT_SIZE - dh) * 0.5, dw, dh);
          let encoded = canvas.toDataURL('image/png');
          if (encoded.length > 230_000) {
            encoded = canvas.toDataURL('image/webp', 0.88);
          }
          if (encoded.length > 270_000) {
            encoded = canvas.toDataURL('image/jpeg', 0.82);
          }
          setUploadPreviewUrl(encoded);
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setPicFeedback({ ok: false, text: 'Could not read that image file.' });
    };
    img.src = objectUrl;
  };

  const handleSubmitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const cleanName = usernameInput.trim();
    if (cleanName.length < 2 || cleanName.length > 18) {
      setAuthError('Username must be between 2 and 18 characters.');
      return;
    }
    if (passwordInput.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }
    if (authMode === 'register' && passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const defaultPic = profilePicUrl || wardrobePreviewUrl || null;
        const result = await onRegisterAccount({
          username: cleanName,
          password: passwordInput,
          profilePicUrl: defaultPic,
        });
        if (!result.ok) {
          setAuthError(result.error || 'Could not create account.');
        } else {
          setAuthSuccess(`Account "${cleanName}" created! You can now sign in with it on any device.`);
          setPasswordInput('');
          setConfirmPasswordInput('');
        }
      } else {
        const result = await onLoginAccount({
          username: cleanName,
          password: passwordInput,
        });
        if (!result.ok) {
          setAuthError(result.error || 'Incorrect username or password.');
        } else {
          setAuthSuccess(`Signed in as "${cleanName}"! Your username & profile are ready.`);
          setPasswordInput('');
          setConfirmPasswordInput('');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveSelectedPicture = async () => {
    setPicFeedback(null);
    let dataUrl: string | null = null;
    if (picMode === 'wardrobe') {
      dataUrl = wardrobePreviewUrl || (await renderWardrobePortraitDataUrl({
        playerName: activeAccount?.username || playerName || 'Chef',
        uniformColor,
        pantsColor,
        role: playerRole,
        apronStyle,
        capStyle,
        customClothesDataUrl,
        drawnAvatarFace,
        drawnAvatarBody,
        bgHex: wardrobeBgHex,
      }));
    } else if (picMode === 'upload') {
      if (!uploadPreviewUrl) {
        setPicFeedback({ ok: false, text: 'Choose an image file first.' });
        return;
      }
      dataUrl = uploadPreviewUrl;
    } else if (picMode === 'draw') {
      const canvas = drawCanvasRef.current;
      if (!canvas) return;
      dataUrl = canvas.toDataURL('image/png');
      if (dataUrl.length > 235_000) {
        dataUrl = canvas.toDataURL('image/webp', 0.9);
      }
    }

    setPicSaving(true);
    try {
      const res = await onSaveProfilePic(dataUrl);
      if (!res.ok) {
        setPicFeedback({ ok: false, text: res.error || 'Could not save profile picture.' });
      } else {
        setPicFeedback({
          ok: true,
          text: isSignedIn
            ? 'Profile picture saved to your account!'
            : 'Profile picture updated on this device! Sign in or create an account to sync across devices.',
        });
      }
    } finally {
      setPicSaving(false);
    }
  };

  const handleClearPicture = async () => {
    setPicSaving(true);
    setPicFeedback(null);
    try {
      const res = await onSaveProfilePic(null);
      if (res.ok) {
        setUploadPreviewUrl(null);
        setPicFeedback({ ok: true, text: 'Profile picture removed.' });
      } else {
        setPicFeedback({ ok: false, text: res.error || 'Could not clear profile picture.' });
      }
    } finally {
      setPicSaving(false);
    }
  };

  const displayName = activeAccount?.username || playerName.trim() || 'Chef';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/82 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 p-4 sm:p-6 shadow-2xl space-y-4"
      >
        {/* Header with Current Profile Avatar */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-amber-400/60 bg-zinc-900 shrink-0 flex items-center justify-center">
              {profilePicUrl ? (
                <img
                  src={profilePicUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-6 w-6 text-amber-300" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="font-display text-lg font-bold text-white truncate">
                  {isSignedIn ? displayName : 'Player Account & Profile Picture'}
                </h2>
                {isOwnerUsername(displayName) && (
                  <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                    <Crown className="h-3 w-3" />
                    <span>OWNER</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400">
                {isSignedIn
                  ? 'Signed in — play with this username and profile picture from any account or device.'
                  : 'Create a username & password account or sign in to play with your username anywhere.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Studio Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              tab === 'account'
                ? 'bg-amber-500 text-zinc-950 shadow'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
            <span>Account & Switch User</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('picture')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              tab === 'picture'
                ? 'bg-sky-500 text-zinc-950 shadow'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Camera className="h-3.5 w-3.5 shrink-0" />
            <span>Profile Picture Studio</span>
          </button>
        </div>

        {tab === 'account' ? (
          <div className="space-y-4">
            {isSignedIn && activeAccount && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 overflow-hidden rounded-full border border-emerald-400/50 bg-zinc-900 shrink-0 flex items-center justify-center">
                    {profilePicUrl ? (
                      <img
                        src={profilePicUrl}
                        alt={activeAccount.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5 text-emerald-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-emerald-200 truncate">
                      Signed in as {activeAccount.username}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      Password verified · Wardrobe & profile picture synced
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void onLogoutAccount()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/55 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            {/* Mode Switch: Create Account vs Sign In */}
            <div className="rounded-xl border border-white/10 bg-zinc-900/90 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-white">
                  {authMode === 'register'
                    ? 'Create a New In-Game Account'
                    : 'Sign In With Username & Password'}
                </div>
                <div className="inline-flex rounded-lg border border-white/10 bg-zinc-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError(null);
                      setAuthSuccess(null);
                    }}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      authMode === 'register'
                        ? 'bg-amber-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    <UserPlus className="h-3 w-3" />
                    <span>Create Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                      setAuthSuccess(null);
                    }}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      authMode === 'login'
                        ? 'bg-sky-500 text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    <LogIn className="h-3 w-3" />
                    <span>Sign In</span>
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-zinc-400">
                {authMode === 'register'
                  ? 'Protect your username with a password so you can log in from another browser or account and keep playing with your username, profile picture, and uniform.'
                  : 'Enter the username and password of an existing account to switch to it on this device and play with that username.'}
              </p>

              <form onSubmit={handleSubmitAuth} className="space-y-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Username (2–18 characters)
                  </label>
                  <input
                    type="text"
                    minLength={2}
                    maxLength={18}
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Enter username..."
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div className={authMode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : ''}>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                      Password
                    </label>
                    <input
                      type="password"
                      minLength={4}
                      maxLength={128}
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password (min 4 chars)"
                      className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  {authMode === 'register' && (
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        minLength={4}
                        maxLength={128}
                        required
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {authError && (
                  <div className="rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-xs font-medium text-red-200">
                    {authError}
                  </div>
                )}
                {authSuccess && (
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3 py-2 text-xs font-medium text-emerald-200">
                    {authSuccess}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setTab('picture')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Set Profile Picture</span>
                  </button>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {authMode === 'register' ? (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>{authBusy ? 'Creating...' : 'Create Account & Play'}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="h-3.5 w-3.5" />
                        <span>{authBusy ? 'Signing In...' : 'Sign In & Play'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 3 Profile Picture Creation Options */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setPicMode('wardrobe')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                  picMode === 'wardrobe'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">From Wardrobe</span>
              </button>
              <button
                type="button"
                onClick={() => setPicMode('upload')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                  picMode === 'upload'
                    ? 'bg-sky-500 text-zinc-950'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Upload Image</span>
              </button>
              <button
                type="button"
                onClick={() => setPicMode('draw')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                  picMode === 'draw'
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Brush className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Make / Draw</span>
              </button>
            </div>

            {picMode === 'wardrobe' && (
              <div className="rounded-xl border border-amber-400/30 bg-zinc-900/90 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="h-32 w-32 overflow-hidden rounded-full border-2 border-amber-400/60 bg-zinc-950 shrink-0 shadow-lg flex items-center justify-center">
                    {wardrobePreviewUrl ? (
                      <img
                        src={wardrobePreviewUrl}
                        alt="Wardrobe Portrait Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-10 w-10 text-zinc-500" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2.5 text-center sm:text-start">
                    <div className="text-sm font-bold text-white">
                      Custom Portrait From Your Wardrobe
                    </div>
                    <p className="text-xs text-zinc-400">
                      Automatically renders your current shirt ({colorNumberToHex(uniformColor)}), role cap/crown, custom uploaded clothes, and drawn avatar face into a crisp portrait.
                    </p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                      <span className="text-[11px] font-semibold text-zinc-300 mr-1">
                        Backdrop:
                      </span>
                      {BG_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setWardrobeBgHex(hex)}
                          aria-label={`Backdrop ${hex}`}
                          className={`h-5 w-5 rounded-full border-2 transition-transform ${
                            wardrobeBgHex === hex
                              ? 'border-amber-300 scale-110'
                              : 'border-white/25'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenUniform();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
                      >
                        <Shirt className="h-3.5 w-3.5 text-amber-300" />
                        <span>Customize in Wardrobe</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void regenerateWardrobePreview()}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {picMode === 'upload' && (
              <div className="rounded-xl border border-sky-400/30 bg-zinc-900/90 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <label className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-sky-400/50 bg-zinc-950 hover:border-sky-300 shrink-0 transition-colors">
                    {uploadPreviewUrl || profilePicUrl ? (
                      <img
                        src={uploadPreviewUrl || profilePicUrl || ''}
                        alt="Uploaded profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-zinc-400">
                        <Upload className="h-6 w-6 text-sky-400" />
                        <span className="text-[11px] font-semibold">Pick Photo</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <div className="flex-1 space-y-2 text-center sm:text-start">
                    <div className="text-sm font-bold text-white">Upload Custom Profile Picture</div>
                    <p className="text-xs text-zinc-400">
                      Choose any PNG, JPG, or WebP image from your device. It will be cropped neatly into a 192×192 square portrait.
                    </p>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30 transition-colors">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Choose Image File</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {picMode === 'draw' && (
              <div className="rounded-xl border border-emerald-400/30 bg-zinc-900/90 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <canvas
                    ref={drawCanvasRef}
                    width={PORTRAIT_SIZE}
                    height={PORTRAIT_SIZE}
                    onPointerDown={handleDrawPointerDown}
                    onPointerMove={handleDrawPointerMove}
                    onPointerUp={handleDrawPointerUp}
                    onPointerCancel={handleDrawPointerUp}
                    className="h-44 w-44 touch-none rounded-2xl border-2 border-emerald-400/50 bg-zinc-950 cursor-crosshair shrink-0 shadow-lg"
                  />
                  <div className="flex-1 space-y-3 w-full">
                    <div>
                      <div className="mb-1 text-[11px] font-semibold text-zinc-300">Brush Color</div>
                      <div className="flex flex-wrap gap-1.5">
                        {BRUSH_COLORS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => {
                              setEraserOn(false);
                              setDrawColor(hex);
                            }}
                            className={`h-6 w-6 rounded-full border-2 ${
                              !eraserOn && drawColor === hex
                                ? 'border-white scale-110'
                                : 'border-white/25'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-zinc-300">Size:</span>
                      {[4, 8, 14, 22].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setBrushSize(sz)}
                          className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                            brushSize === sz
                              ? 'bg-emerald-500 text-zinc-950'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          {sz}px
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setEraserOn((prev) => !prev)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          eraserOn
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        <Eraser className="h-3 w-3" />
                        <span>Eraser</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => initDrawCanvas(drawBgHex, null)}
                        className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2.5 py-1 text-[11px] font-bold text-red-300 hover:bg-zinc-700"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-zinc-300 mr-1">
                        Background:
                      </span>
                      {BG_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            setDrawBgHex(hex);
                            initDrawCanvas(hex, null);
                          }}
                          className={`h-5 w-5 rounded border-2 ${
                            drawBgHex === hex ? 'border-emerald-300 scale-110' : 'border-white/25'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {picFeedback && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  picFeedback.ok
                    ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                    : 'border-red-500/40 bg-red-950/35 text-red-200'
                }`}
              >
                {picFeedback.text}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {profilePicUrl ? (
                <button
                  type="button"
                  disabled={picSaving}
                  onClick={() => void handleClearPicture()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/30 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/45 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Picture</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                disabled={picSaving}
                onClick={() => void handleSaveSelectedPicture()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-sky-400 disabled:opacity-60 transition-colors"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{picSaving ? 'Saving...' : 'Save Profile Picture'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

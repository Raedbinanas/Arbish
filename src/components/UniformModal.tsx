import React, { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  Brush,
  Briefcase,
  Camera,
  Check,
  ChefHat,
  Clock,
  Coffee,
  Crown,
  Flame,
  Palette,
  RefreshCw,
  RotateCcw,
  Shirt,
  Sparkles,
  Trash2,
  Truck,
  Upload,
  UserCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  APRON_STYLE_LABELS,
  CAP_STYLE_LABELS,
  Language,
  PANTS_COLOR_LABELS,
  PLAYER_ROLE_LABELS,
  UI_TEXT,
  UNIFORM_COLOR_LABELS,
} from '../game/i18n';
import { isRtlLanguage } from '../game/languages';
import { renderWardrobePortraitDataUrl } from '../game/profilePortrait';
import { getClientId } from '../game/OnlineClient';
import {
  APRON_STYLE_LIST,
  ApronStyleId,
  CAP_STYLE_LIST,
  CapStyleId,
  CustomClothesItem,
  DEFAULT_PANTS_COLOR,
  DEFAULT_PLAYER_ROLE,
  DEFAULT_UNIFORM_COLOR,
  PANTS_COLOR_PRESETS,
  PLAYER_ROLE_LIST,
  PartyRoomSnapshot,
  PlayerRoleId,
  STAFF_CAP_ASSET_URL,
  STAFF_SHIRT_ASSET_URL,
  UNIFORM_COLOR_PRESETS,
  colorNumberToHex,
  hexToColorNumber,
  isOwnerUsername,
  isValidPlayerRole,
} from '../game/types';
import { AvatarDrawStudio } from './AvatarDrawStudio';

interface UniformModalProps {
  open: boolean;
  lang: Language;
  playerName: string;
  uniformColor: number;
  pantsColor: number;
  role: PlayerRoleId;
  apronStyle: ApronStyleId;
  capStyle: CapStyleId;
  customClothesId: string | null;
  customClothesDataUrl: string | null;
  drawnAvatarFace: string | null;
  drawnAvatarBody: string | null;
  party: PartyRoomSnapshot;
  onSelectColor: (color: number) => void;
  onSelectPantsColor: (color: number) => void;
  onSelectRole: (role: PlayerRoleId) => void;
  onSelectApronStyle: (style: ApronStyleId) => void;
  onSelectCapStyle: (style: CapStyleId) => void;
  onSelectCustomClothes: (id: string | null, imageDataUrl: string | null) => void;
  onApplyDrawnAvatar: (faceUrl: string | null, bodyUrl: string | null) => void;
  onEquipStaffUniformSet?: () => void;
  onEquipOwnerRoyalSet?: () => void;
  onEquipSheruCrewSet?: () => void;
  onSaveWardrobeProfilePic?: (dataUrl: string) => Promise<{ ok: boolean; error?: string } | void> | void;
  onClose: () => void;
}

function darkenHex(hex: string, factor = 0.72): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const ROLE_CAP_HEX: Partial<Record<PlayerRoleId, string>> = {
  cashier: '#ef4444',
  barista: '#2563eb',
  'fry-cook': '#f97316',
};

function renderRoleIcon(role: PlayerRoleId) {
  switch (role) {
    case 'chef':
      return <ChefHat className="h-4 w-4 text-slate-100 shrink-0" />;
    case 'waiter':
      return <Utensils className="h-4 w-4 text-rose-300 shrink-0" />;
    case 'cashier':
      return <UserCheck className="h-4 w-4 text-red-300 shrink-0" />;
    case 'barista':
      return <Coffee className="h-4 w-4 text-blue-300 shrink-0" />;
    case 'fry-cook':
      return <Flame className="h-4 w-4 text-orange-300 shrink-0" />;
    case 'delivery':
      return <Truck className="h-4 w-4 text-emerald-300 shrink-0" />;
    case 'manager':
      return <Briefcase className="h-4 w-4 text-amber-300 shrink-0" />;
    default:
      return <Shirt className="h-4 w-4 text-zinc-300 shrink-0" />;
  }
}

export const UniformModal: React.FC<UniformModalProps> = ({
  open,
  lang,
  playerName,
  uniformColor,
  pantsColor,
  role,
  apronStyle,
  capStyle,
  customClothesId,
  customClothesDataUrl,
  drawnAvatarFace,
  drawnAvatarBody,
  party,
  onSelectColor,
  onSelectPantsColor,
  onSelectRole,
  onSelectApronStyle,
  onSelectCapStyle,
  onSelectCustomClothes,
  onApplyDrawnAvatar,
  onEquipStaffUniformSet,
  onEquipOwnerRoyalSet,
  onEquipSheruCrewSet,
  onSaveWardrobeProfilePic,
  onClose,
}) => {
  const [wardrobeTab, setWardrobeTab] = useState<'uniforms' | 'custom-clothes' | 'draw-avatar'>(
    'uniforms'
  );
  const [previewSide, setPreviewSide] = useState<'front' | 'back'>('front');
  const [approvedClothes, setApprovedClothes] = useState<CustomClothesItem[]>([]);
  const [myClothes, setMyClothes] = useState<CustomClothesItem[]>([]);
  const [clothesLoading, setClothesLoading] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [uploadSubmitting, setUploadSubmitting] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [profilePicSaving, setProfilePicSaving] = useState(false);
  const [profilePicSavedMsg, setProfilePicSavedMsg] = useState<string | null>(null);

  const clientId = React.useMemo(() => getClientId(), []);

  const fetchWardrobeClothes = useCallback(async () => {
    setClothesLoading(true);
    try {
      const res = await fetch(`/api/custom-clothes?clientId=${encodeURIComponent(clientId)}`);
      if (res.ok) {
        const data = (await res.json()) as {
          approved?: CustomClothesItem[];
          mine?: CustomClothesItem[];
        };
        setApprovedClothes(Array.isArray(data.approved) ? data.approved : []);
        setMyClothes(Array.isArray(data.mine) ? data.mine : []);
      }
    } catch {
      // Ignore transient network error
    } finally {
      setClothesLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (open) {
      void fetchWardrobeClothes();
    }
  }, [open, fetchWardrobeClothes]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const colorLabels = UNIFORM_COLOR_LABELS[lang];
  const pantsLabels = PANTS_COLOR_LABELS[lang];
  const roleLabels = PLAYER_ROLE_LABELS[lang];
  const apronLabels = APRON_STYLE_LABELS[lang];
  const capLabels = CAP_STYLE_LABELS[lang];
  const isRtl = isRtlLanguage(lang);
  const currentHex = colorNumberToHex(uniformColor);
  const currentPantsHex = colorNumberToHex(pantsColor);
  const collarHex = darkenHex(currentHex, 0.78);
  const sleeveShadeHex = darkenHex(currentHex, 0.88);
  const displayName = playerName.trim() || 'Chef';
  const isOwner = isOwnerUsername(displayName);
  const isStaffUniformEquipped =
    role === 'staff' &&
    uniformColor === 0x09090b &&
    pantsColor === 0x09090b &&
    apronStyle === 'role-default' &&
    (capStyle === 'arbish-staff-cap' || capStyle === 'role-default') &&
    !customClothesId &&
    !customClothesDataUrl &&
    !drawnAvatarBody;
  const isRoyalSuitEquipped =
    isOwner &&
    !isStaffUniformEquipped &&
    uniformColor === 0x111827 &&
    pantsColor === 0x09090b &&
    apronStyle === 'role-default' &&
    capStyle === 'role-default' &&
    !customClothesId &&
    !customClothesDataUrl &&
    !drawnAvatarBody;
  const showOwnerRegalia = isOwner && !isStaffUniformEquipped;
  const activeRoleMeta =
    PLAYER_ROLE_LIST.find((r) => r.id === role) ?? PLAYER_ROLE_LIST[PLAYER_ROLE_LIST.length - 1];
  const activeApronPreset =
    APRON_STYLE_LIST.find((a) => a.id === apronStyle) ?? APRON_STYLE_LIST[0];
  const activeCapPreset = CAP_STYLE_LIST.find((c) => c.id === capStyle) ?? CAP_STYLE_LIST[0];
  const hasCustomSheruApron = activeApronPreset.isSheru;
  const hasCustomSheruCap = activeCapPreset.isSheru;
  const hasArbishStaffCap =
    capStyle === 'arbish-staff-cap' ||
    (role === 'staff' && capStyle === 'role-default' && !showOwnerRegalia);
  const hasAnyCustomCap = hasCustomSheruCap || hasArbishStaffCap;
  const isSheruCrewSetEquipped =
    apronStyle === 'sheru-onyx' &&
    capStyle === 'sheru-crown-cap' &&
    uniformColor === 0xf8fafc &&
    pantsColor === 0x09090b;
  const roleCapHex = ROLE_CAP_HEX[role];
  const isLongSleeveRole =
    showOwnerRegalia ||
    role === 'chef' ||
    role === 'delivery' ||
    role === 'waiter' ||
    role === 'manager';
  const showApron =
    hasCustomSheruApron ||
    (!showOwnerRegalia && role !== 'delivery' && role !== 'manager' && role !== 'staff');
  const apronFill = hasCustomSheruApron
    ? activeApronPreset.primaryHex
    : role === 'chef'
      ? '#f1f5f9'
      : role === 'barista'
        ? '#292524'
        : '#0f172a';
  const activeCustomOutfitUrl = customClothesDataUrl || drawnAvatarBody || null;

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      setUploadFeedback({ ok: false, text: 'Please select a PNG, JPG, or WebP image.' });
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 256, 256);
          const scale = Math.min(256 / img.width, 256 / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (256 - dw) * 0.5, (256 - dh) * 0.5, dw, dh);
          let encoded = canvas.toDataURL('image/png');
          if (encoded.length > 240_000) {
            encoded = canvas.toDataURL('image/webp', 0.88);
          }
          if (encoded.length > 270_000) {
            encoded = canvas.toDataURL('image/jpeg', 0.82);
          }
          setUploadPreviewUrl(encoded);
          if (!uploadName.trim()) {
            const cleanedTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
            if (cleanedTitle) setUploadName(cleanedTitle.slice(0, 40));
          }
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setUploadFeedback({ ok: false, text: 'Could not read image file.' });
    };
    img.src = objectUrl;
  };

  const handleSubmitCustomClothes = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadFeedback(null);
    const cleanName = uploadName.trim();
    if (cleanName.length < 2) {
      setUploadFeedback({ ok: false, text: 'Enter an outfit name (at least 2 characters).' });
      return;
    }
    if (!uploadPreviewUrl) {
      setUploadFeedback({ ok: false, text: 'Choose a clothes image first.' });
      return;
    }
    setUploadSubmitting(true);
    try {
      const res = await fetch('/api/custom-clothes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          creatorName: displayName,
          name: cleanName,
          imageDataUrl: uploadPreviewUrl,
          baseColor: uniformColor,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: CustomClothesItem;
        aiReviewed?: boolean;
        aiError?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setUploadFeedback({ ok: false, text: data.error || 'Upload failed.' });
        return;
      }
      setUploadName('');
      setUploadPreviewUrl(null);
      if (data.item?.status === 'approved') {
        setUploadFeedback({
          ok: true,
          text: `AI Inspector approved "${data.item.name}"! Equip it below to wear right away.`,
        });
      } else if (data.item?.status === 'rejected') {
        setUploadFeedback({
          ok: false,
          text: `AI Inspector flagged "${data.item.name}": ${data.item.reviewNote?.replace(/^AI Inspector:\s*/i, '') || 'Did not pass safety review.'}`,
        });
      } else {
        setUploadFeedback({
          ok: true,
          text: data.aiError
            ? `Saved as pending for Owner review (${data.aiError}).`
            : 'Submitted! Waiting for review before it can be worn.',
        });
      }
      await fetchWardrobeClothes();
    } catch {
      setUploadFeedback({ ok: false, text: 'Network error while uploading clothes.' });
    } finally {
      setUploadSubmitting(false);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/custom-clothes/${encodeURIComponent(id)}?clientId=${encodeURIComponent(clientId)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        if (customClothesId === id) {
          onSelectCustomClothes(null, null);
        }
        await fetchWardrobeClothes();
      }
    } catch {
      // Ignore transient delete error
    }
  };

  const equipOwnerRoyalSuit = () => {
    if (onEquipOwnerRoyalSet) {
      onEquipOwnerRoyalSet();
      return;
    }
    onSelectRole('manager');
    onSelectColor(0x111827);
    onSelectPantsColor(0x09090b);
    onSelectApronStyle('role-default');
    onSelectCapStyle('role-default');
    onSelectCustomClothes(null, null);
  };

  const handleEquipStaffUniformSet = () => {
    if (onEquipStaffUniformSet) {
      onEquipStaffUniformSet();
      return;
    }
    onSelectRole('staff');
    onSelectColor(0x09090b);
    onSelectPantsColor(0x09090b);
    onSelectApronStyle('role-default');
    onSelectCapStyle('arbish-staff-cap');
    onSelectCustomClothes(null, null);
  };

  const handleEquipSheruCrewSet = () => {
    if (onEquipSheruCrewSet) {
      onEquipSheruCrewSet();
      return;
    }
    onSelectColor(0xf8fafc);
    onSelectPantsColor(0x09090b);
    onSelectApronStyle('sheru-onyx');
    onSelectCapStyle('sheru-crown-cap');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border fest-modal-surface p-4 sm:p-6 shadow-2xl space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
              {isOwner ? <Crown className="h-5 w-5" /> : <Shirt className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {t.uniformModalTitle}
              </h2>
              <p className="text-xs text-zinc-400">{t.uniformModalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Wardrobe Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-zinc-950/80 p-1">
          <button
            type="button"
            onClick={() => setWardrobeTab('uniforms')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition-colors ${
              wardrobeTab === 'uniforms'
                ? 'bg-amber-500 text-zinc-950 shadow'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Shirt className="h-3.5 w-3.5 shrink-0" />
            <span>Uniforms & Gear</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setWardrobeTab('custom-clothes');
              void fetchWardrobeClothes();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition-colors ${
              wardrobeTab === 'custom-clothes'
                ? 'bg-sky-500 text-zinc-950 shadow'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>Custom Clothes</span>
          </button>
          <button
            type="button"
            onClick={() => setWardrobeTab('draw-avatar')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition-colors ${
              wardrobeTab === 'draw-avatar'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-zinc-950 shadow'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Brush className="h-3.5 w-3.5 shrink-0" />
            <span>Draw Avatar</span>
          </button>
        </div>

        {wardrobeTab === 'draw-avatar' ? (
          <AvatarDrawStudio
            initialFaceUrl={drawnAvatarFace}
            initialOutfitUrl={drawnAvatarBody}
            creatorName={displayName}
            defaultShirtHex={currentHex}
            onApplyDrawnAvatar={onApplyDrawnAvatar}
          />
        ) : wardrobeTab === 'custom-clothes' ? (
          <div className="space-y-4">
            {/* Upload & Submit Form */}
            <form
              onSubmit={handleSubmitCustomClothes}
              className="rounded-xl border border-sky-500/30 bg-zinc-900/90 p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-bold text-white">Upload Custom Clothes</h3>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Bot className="h-3 w-3" />
                      <span>AI Auto-Inspector</span>
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    Upload a PNG, JPG, or WebP outfit graphic. Our AI Inspector automatically checks and approves safe designs instantly.
                  </p>
                </div>
                {customClothesId && (
                  <button
                    type="button"
                    onClick={() => onSelectCustomClothes(null, null)}
                    className="rounded-lg border border-red-500/40 bg-red-950/40 px-2.5 py-1 text-[11px] font-bold text-red-200 hover:bg-red-900/60"
                  >
                    Unequip Custom Clothes
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[96px_1fr] gap-3 items-center">
                <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-400/40 bg-zinc-950 hover:border-sky-400 overflow-hidden shrink-0">
                  {uploadPreviewUrl ? (
                    <img
                      src={uploadPreviewUrl}
                      alt="Uploaded outfit preview"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-zinc-400">
                      <Upload className="h-5 w-5 text-sky-400" />
                      <span className="text-[10px] font-semibold">Pick Image</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFilePick}
                    className="sr-only"
                  />
                </label>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="Outfit name (e.g. Makkah Street Jacket)..."
                    maxLength={40}
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={uploadSubmitting}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
                    >
                      {uploadSubmitting ? (
                        <Bot className="h-3.5 w-3.5 animate-pulse" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{uploadSubmitting ? 'AI Inspecting...' : 'Upload & AI Approve'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void fetchWardrobeClothes()}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Refresh Status</span>
                    </button>
                  </div>
                </div>
              </div>

              {uploadFeedback && (
                <div
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                    uploadFeedback.ok
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                      : 'border-red-500/40 bg-red-950/35 text-red-200'
                  }`}
                >
                  {uploadFeedback.text}
                </div>
              )}
            </form>

            {/* My Submissions Status */}
            {myClothes.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  My Submissions ({myClothes.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {myClothes.map((item) => {
                    const isEquipped = customClothesId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-zinc-900/80 p-2"
                      >
                        <img
                          src={item.imageDataUrl}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg border border-white/10 bg-zinc-950 object-contain shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold text-white">{item.name}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1">
                            <span
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                item.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : item.status === 'rejected'
                                    ? 'bg-red-500/20 text-red-300'
                                    : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {item.status === 'pending' && <Clock className="h-2.5 w-2.5" />}
                              {item.status}
                            </span>
                            {item.reviewNote && (
                              <span className="truncate text-[10px] text-zinc-400">
                                — {item.reviewNote}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.status === 'approved' && (
                            <button
                              type="button"
                              onClick={() =>
                                onSelectCustomClothes(
                                  isEquipped ? null : item.id,
                                  isEquipped ? null : item.imageDataUrl
                                )
                              }
                              className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                isEquipped
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
                              }`}
                            >
                              {isEquipped ? 'Wearing' : 'Wear'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDeleteSubmission(item.id)}
                            aria-label="Delete submission"
                            className="rounded-lg bg-zinc-800 p-1 text-zinc-400 hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Approved Clothes Wardrobe */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Approved Custom Wardrobe ({approvedClothes.length})
              </div>
              {clothesLoading ? (
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-4 text-center text-xs text-zinc-400">
                  Loading approved clothes...
                </div>
              ) : approvedClothes.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4 text-center text-xs text-zinc-400">
                  No approved custom clothes yet. Upload a design above and have the Owner approve it!
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {approvedClothes.map((item) => {
                    const equipped = customClothesId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onSelectCustomClothes(
                            equipped ? null : item.id,
                            equipped ? null : item.imageDataUrl
                          )
                        }
                        className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-all ${
                          equipped
                            ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_16px_rgba(251,191,36,0.22)]'
                            : 'border-white/10 bg-zinc-900/80 hover:border-white/30'
                        }`}
                      >
                        <img
                          src={item.imageDataUrl}
                          alt={item.name}
                          className="h-20 w-20 rounded-lg border border-white/10 bg-zinc-950 object-contain"
                        />
                        <span className="mt-1.5 w-full truncate text-xs font-bold text-white">
                          {item.name}
                        </span>
                        <span className="text-[10px] text-zinc-400 truncate w-full">
                          by {item.creatorName}
                        </span>
                        <span
                          className={`mt-1.5 rounded px-2 py-0.5 text-[10px] font-bold ${
                            equipped
                              ? 'bg-amber-500 text-zinc-950'
                              : 'bg-zinc-800 text-zinc-200'
                          }`}
                        >
                          {equipped ? 'Equipped' : 'Equip'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>

        {/* Official New Arbish Staff Uniform Set Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-gradient-to-r from-zinc-950 via-red-950/25 to-zinc-900 p-3 shadow-[0_0_20px_rgba(239,68,68,0.12)]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={STAFF_SHIRT_ASSET_URL}
              alt={t.staffUniformSetTitle}
              className="h-14 w-12 rounded-lg border border-white/15 bg-white object-contain p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-white">{t.staffUniformSetTitle}</span>
                <span className="rounded border border-red-400/40 bg-red-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-200">
                  NEW
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-300">{t.staffUniformSetSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleEquipStaffUniformSet}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
              isStaffUniformEquipped
                ? 'border border-emerald-400/60 bg-emerald-500 text-zinc-950'
                : 'border border-red-400/50 bg-red-600 text-white hover:bg-red-500'
            }`}
          >
            {isStaffUniformEquipped ? <Check className="h-3.5 w-3.5" /> : <Shirt className="h-3.5 w-3.5" />}
            <span>{isStaffUniformEquipped ? t.staffUniformEquippedBtn : t.staffUniformSetBtn}</span>
          </button>
        </div>

        {/* Exclusive Owner Royal Uniform Banner (raed020160) */}
        {isOwner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/55 bg-gradient-to-r from-amber-500/20 via-red-950/35 to-amber-500/15 p-3.5 shadow-[0_0_28px_rgba(251,191,36,0.18)]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/50 bg-gradient-to-br from-red-950 via-zinc-950 to-amber-950 shadow-inner shrink-0">
                <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
                  <circle cx="20" cy="20" r="18" fill="#090d16" stroke="#fbbf24" strokeWidth="2.2" />
                  <circle cx="20" cy="20" r="14.5" fill="#7f1d1d" stroke="#fde68a" strokeWidth="0.9" />
                  <path d="M11 17 L10 10 L15 14 L20 7 L25 14 L30 10 L29 17 Z" fill="#fde047" />
                  <text
                    x="20"
                    y="29"
                    textAnchor="middle"
                    fill="#fef08a"
                    fontSize="11"
                    fontWeight="bold"
                    fontStyle="italic"
                    fontFamily="Georgia, serif"
                  >
                    R
                  </text>
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-amber-200">{t.ownerOutfitTitle}</span>
                  <span className="inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>{t.ownerOutfitActiveBadge}</span>
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-200">{t.ownerOutfitSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={equipOwnerRoyalSuit}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
                isRoyalSuitEquipped
                  ? 'border border-amber-300/70 bg-amber-400 text-zinc-950 shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                  : 'border border-amber-400/55 bg-amber-500/25 text-amber-100 hover:bg-amber-500/40'
              }`}
            >
              {isRoyalSuitEquipped ? <Check className="h-3.5 w-3.5" /> : <Crown className="h-3.5 w-3.5" />}
              <span>{isRoyalSuitEquipped ? t.ownerOutfitEquippedBtn : t.ownerOutfitEquipBtn}</span>
            </button>
          </div>
        )}

        {/* Main Content: Live Worker Preview + Color Presets */}
        <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] gap-4 items-start">
          {/* Live Role Uniform Preview Card */}
          <div className="rounded-xl border border-white/12 bg-zinc-900/90 p-3.5 flex flex-col items-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {t.uniformPreviewLabel}
            </span>

            <div className="mt-2 inline-flex rounded-lg border border-white/10 bg-zinc-950 p-0.5">
              <button
                type="button"
                onClick={() => setPreviewSide('front')}
                className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition-colors ${
                  previewSide === 'front'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.uniformViewFront}
              </button>
              <button
                type="button"
                onClick={() => setPreviewSide('back')}
                className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition-colors ${
                  previewSide === 'back'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.uniformViewBack}
              </button>
            </div>

            <div className="mt-2.5 flex items-center justify-center w-full rounded-xl border border-white/8 bg-gradient-to-b from-zinc-950 via-zinc-900/80 to-zinc-950 py-4">
              <svg
                viewBox="0 0 180 212"
                className="h-44 w-36 drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="uniform-face-clip">
                    <circle cx="90" cy="44" r="21" />
                  </clipPath>
                  <clipPath id="uniform-torso-clip">
                    <path d="M52 80 Q90 70 128 80 L122 150 L58 150 Z" />
                  </clipPath>
                </defs>

                {/* Delivery Rider Insulated Thermal Backpack behind shoulders */}
                {!showOwnerRegalia && role === 'delivery' && (
                  <g>
                    <rect
                      x="38"
                      y="64"
                      width="104"
                      height="82"
                      rx="10"
                      fill={darkenHex(currentHex, 0.85)}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    <rect x="42" y="64" width="96" height="10" rx="4" fill="#0f172a" />
                    <rect x="38" y="102" width="104" height="6" fill="#facc15" opacity="0.92" />
                  </g>
                )}

                {/* Owner Royal Flowing Crimson & Obsidian Tapestry Mantle Cape behind torso */}
                {showOwnerRegalia && (
                  <g>
                    <path
                      d="M42 74 Q90 68 138 74 L156 192 Q90 198 24 192 Z"
                      fill="#090d16"
                      stroke="#fbbf24"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M47 77 Q90 72 133 77 L149 187 Q90 192 31 187 Z"
                      fill="#7f1d1d"
                      stroke="#fde68a"
                      strokeWidth="1"
                    />
                    <path
                      d="M31 185 Q90 190 149 185"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="3.2"
                    />
                  </g>
                )}

                {/* Head & Neck */}
                <circle cx="90" cy="44" r="21" fill="#e0ac88" />
                {previewSide === 'front' && drawnAvatarFace && (
                  <image
                    href={drawnAvatarFace}
                    x="69"
                    y="23"
                    width="42"
                    height="42"
                    clipPath="url(#uniform-face-clip)"
                    preserveAspectRatio="xMidYMid slice"
                  />
                )}
                {previewSide === 'back' ? (
                  <circle cx="90" cy="42" r="21" fill="#18181b" />
                ) : (
                  <path d="M70 40 C72 22, 108 22, 110 40 C104 32, 76 32, 70 40 Z" fill="#18181b" />
                )}
                <rect x="81" y="61" width="18" height="14" rx="4" fill="#d39b74" />

                {/* Owner Sovereign Arched Imperial Crown & Halo */}
                {showOwnerRegalia && !hasAnyCustomCap && (
                  <g>
                    <ellipse
                      cx="90"
                      cy="2.5"
                      rx="23"
                      ry="2.6"
                      fill="none"
                      stroke="#fde047"
                      strokeWidth="1.5"
                      opacity="0.92"
                    />
                    {/* Crimson Velvet Cushion */}
                    <path d="M71 25 Q90 9 109 25 Z" fill="#7f1d1d" />
                    {/* Sweeping Gold Arches */}
                    <path
                      d="M71 24 Q74 8 90 8 Q106 8 109 24"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2.1"
                    />
                    <path d="M90 24 L90 8" fill="none" stroke="#f59e0b" strokeWidth="1.6" />
                    {/* Fleur-de-Lis Rim Points */}
                    <path
                      d="M68 27 L71 12 L78 20 L84 11 L90 14 L96 11 L102 20 L109 12 L112 27 Z"
                      fill="#fbbf24"
                      stroke="#92400e"
                      strokeWidth="1"
                    />
                    {/* Monde Orb + Ruby Finial */}
                    <circle cx="90" cy="8.5" r="3" fill="#fbbf24" stroke="#92400e" strokeWidth="0.6" />
                    <polygon points="90,3 92.6,6 90,8.5 87.4,6" fill="#ef4444" />
                    <circle cx="71" cy="11.5" r="1.6" fill="#fef3c7" />
                    <circle cx="109" cy="11.5" r="1.6" fill="#fef3c7" />
                    {/* Circlet Band + Faceted Jewels */}
                    <rect x="68" y="23.5" width="44" height="5.5" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="0.7" />
                    <circle cx="78" cy="26.3" r="1.8" fill="#10b981" />
                    <circle cx="90" cy="26.3" r="2.6" fill="#ef4444" />
                    <circle cx="102" cy="26.3" r="1.8" fill="#10b981" />
                  </g>
                )}

                {/* Chef Tall Pleated Toque Hat */}
                {!showOwnerRegalia && !hasAnyCustomCap && role === 'chef' && (
                  <g>
                    <path
                      d="M66 25 C58 10, 72 2, 90 3 C108 2, 122 10, 114 25 Z"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="1.2"
                    />
                    <line x1="78" y1="6" x2="77" y2="22" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1="90" y1="4" x2="90" y2="22" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1="102" y1="6" x2="103" y2="22" stroke="#cbd5e1" strokeWidth="1" />
                    <rect
                      x="69"
                      y="22"
                      width="42"
                      height="9"
                      rx="2"
                      fill="#f1f5f9"
                      stroke="#cbd5e1"
                      strokeWidth="1"
                    />
                  </g>
                )}

                {/* Delivery Rider Aerodynamic Helmet + Visor Shield + High-Vis Stripe */}
                {!showOwnerRegalia && !hasAnyCustomCap && role === 'delivery' && (
                  <g>
                    <path
                      d="M66 42 C66 17, 114 17, 114 42 L111 47 L69 47 Z"
                      fill={currentHex}
                      stroke="#0f172a"
                      strokeWidth="1.4"
                    />
                    <rect x="87" y="19" width="6" height="20" rx="2" fill="#facc15" />
                    {previewSide === 'front' && (
                      <>
                        <path d="M67 34 L117 36 L114 40 L67 38 Z" fill="#0f172a" />
                        <path
                          d="M70 36 L110 36 L108 46 Q90 49 72 46 Z"
                          fill="#090d16"
                          stroke="#38bdf8"
                          strokeWidth="0.9"
                          opacity="0.92"
                        />
                      </>
                    )}
                  </g>
                )}

                {/* Station Cap (Cashier / Barista / Fry Cook) */}
                {!showOwnerRegalia && !hasAnyCustomCap && roleCapHex && (
                  <g>
                    <path
                      d="M69 32 C70 16, 110 16, 111 32 Z"
                      fill={roleCapHex}
                      stroke="rgba(255,255,255,0.25)"
                      strokeWidth="1"
                    />
                    {previewSide === 'front' && (
                      <path d="M69 31 L119 33 L114 37 L69 34 Z" fill={darkenHex(roleCapHex, 0.8)} />
                    )}
                  </g>
                )}

                {/* Charcoal Arbish Bites Staff Baseball Cap */}
                {hasArbishStaffCap && (
                  <g>
                    <ellipse cx="90" cy="14.5" rx="3.4" ry="2" fill="#0d0e11" />
                    <path
                      d="M68 33 C69 14, 111 14, 112 33 Z"
                      fill="#23252a"
                      stroke="#111215"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M78 19 Q83 25 83 32 M90 16 L90 32 M102 19 Q97 25 97 32"
                      fill="none"
                      stroke="#141518"
                      strokeWidth="0.9"
                      opacity="0.7"
                    />
                    {previewSide === 'front' ? (
                      <>
                        <circle cx="84.5" cy="20.5" r="1.2" fill="#111215" />
                        <circle cx="95.5" cy="20.5" r="1.2" fill="#111215" />
                        <text
                          x="87"
                          y="28.5"
                          textAnchor="middle"
                          fill="#ef4444"
                          fontSize="7.4"
                          fontWeight="bold"
                          fontStyle="italic"
                          fontFamily="cursive, serif"
                        >
                          Arbish
                        </text>
                        <text
                          x="102"
                          y="25"
                          textAnchor="middle"
                          fill="#a1a1aa"
                          fontSize="4.2"
                          fontStyle="italic"
                          fontFamily="cursive, sans-serif"
                        >
                          bites
                        </text>
                        <path
                          d="M67 32 Q90 29 113 32 L120 35.5 Q90 39 67 35 Z"
                          fill="#18191d"
                          stroke="#09090b"
                          strokeWidth="0.9"
                        />
                        <path
                          d="M69 31.8 Q90 29.5 112 32"
                          fill="none"
                          stroke="#09090b"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        <path
                          d="M80 33 A10 8 0 0 1 100 33 Z"
                          fill="#09090b"
                        />
                        <rect x="81" y="29.5" width="18" height="3.2" rx="1.5" fill="#18191b" stroke="#09090b" strokeWidth="0.7" />
                      </>
                    )}
                  </g>
                )}

                {/* Custom Branded Sheru Bhai Cap */}
                {hasCustomSheruCap && (
                  <g>
                    <path
                      d="M68 33 C69 14, 111 14, 112 33 Z"
                      fill={activeCapPreset.crownHex}
                      stroke="#facc15"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M84 18 L86 13 L90 16 L94 13 L96 18 Z"
                      fill="#facc15"
                      stroke="#b45309"
                      strokeWidth="0.6"
                    />
                    {previewSide === 'front' && (
                      <>
                        <rect
                          x="78"
                          y="20"
                          width="24"
                          height="9"
                          rx="2"
                          fill="#09090b"
                          stroke="#facc15"
                          strokeWidth="0.9"
                        />
                        <text
                          x="90"
                          y="26.5"
                          textAnchor="middle"
                          fill="#facc15"
                          fontSize="5.2"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          SHERU
                        </text>
                        <path
                          d="M68 32 L120 34 L115 38 L68 35 Z"
                          fill={activeCapPreset.visorHex}
                          stroke="#92400e"
                          strokeWidth="0.7"
                        />
                      </>
                    )}
                  </g>
                )}

                {/* Sleeves & Arms (Long sleeves for Chef, Rider, Waiter, Manager; Short sleeves for others) */}
                <path
                  d="M52 80 L24 106 L40 120 L60 100 Z"
                  fill={role === 'waiter' ? '#f8fafc' : sleeveShadeHex}
                />
                <path
                  d="M128 80 L156 106 L140 120 L120 100 Z"
                  fill={role === 'waiter' ? '#f8fafc' : sleeveShadeHex}
                />
                {isLongSleeveRole ? (
                  <g>
                    <rect
                      x="27"
                      y="110"
                      width="13"
                      height="30"
                      rx="5"
                      transform="rotate(24 33 125)"
                      fill={role === 'waiter' ? '#f8fafc' : sleeveShadeHex}
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="140"
                      y="110"
                      width="13"
                      height="30"
                      rx="5"
                      transform="rotate(-24 147 125)"
                      fill={role === 'waiter' ? '#f8fafc' : sleeveShadeHex}
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="0.8"
                    />
                    {role === 'delivery' && (
                      <g>
                        <rect
                          x="24"
                          y="124"
                          width="14"
                          height="5"
                          rx="1.5"
                          transform="rotate(24 31 126.5)"
                          fill="#facc15"
                        />
                        <rect
                          x="142"
                          y="124"
                          width="14"
                          height="5"
                          rx="1.5"
                          transform="rotate(-24 149 126.5)"
                          fill="#facc15"
                        />
                      </g>
                    )}
                    <circle cx="24" cy="142" r="5" fill="#e0ac88" />
                    <circle cx="156" cy="142" r="5" fill="#e0ac88" />
                  </g>
                ) : (
                  <g>
                    <rect
                      x="27"
                      y="110"
                      width="12"
                      height="30"
                      rx="6"
                      transform="rotate(24 33 125)"
                      fill="#e0ac88"
                    />
                    <rect
                      x="141"
                      y="110"
                      width="12"
                      height="30"
                      rx="6"
                      transform="rotate(-24 147 125)"
                      fill="#e0ac88"
                    />
                  </g>
                )}

                {/* Torso Base Garment */}
                <path
                  d="M52 80 Q90 70 128 80 L122 150 L58 150 Z"
                  fill={role === 'waiter' ? '#f8fafc' : currentHex}
                  stroke={showOwnerRegalia ? '#fbbf24' : 'rgba(255,255,255,0.18)'}
                  strokeWidth={showOwnerRegalia ? '1.8' : '1.5'}
                />
                {activeCustomOutfitUrl && (
                  <image
                    href={activeCustomOutfitUrl}
                    x="52"
                    y="72"
                    width="76"
                    height="78"
                    clipPath="url(#uniform-torso-clip)"
                    preserveAspectRatio="xMidYMid slice"
                  />
                )}

                {/* Role-Specific Torso Details */}
                {previewSide === 'front' && role === 'chef' && (
                  <g>
                    {/* Double-breasted Chef Coat Lapels, Red Neckerchief, 8 Buttons & Thermometer Pocket */}
                    <path d="M59 80 L94 84 L94 148 L58 148 Z" fill={currentHex} />
                    <line x1="94" y1="84" x2="94" y2="148" stroke="#94a3b8" strokeWidth="1.4" />
                    <path d="M74 74 L90 92 L106 74 Z" fill="#dc2626" />
                    <polygon points="86,86 94,86 92,102 88,102" fill="#dc2626" />
                    {[94, 106, 118, 130].map((by) => (
                      <g key={by}>
                        <circle cx="84" cy={by} r="2.1" fill="#1e293b" />
                        <circle cx="101" cy={by} r="2.1" fill="#1e293b" />
                      </g>
                    ))}
                    <rect x="103" y="96" width="14" height="12" rx="1.5" fill="none" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="108" y1="90" x2="108" y2="97" stroke="#ef4444" strokeWidth="2" />
                  </g>
                )}

                {previewSide === 'front' && role === 'delivery' && (
                  <g>
                    {/* Rider Courier Zip Jacket + Dark Collar/Yoke + Reflective Safety Stripes + Backpack Straps */}
                    <path d="M52 80 Q90 71 128 80 L126 95 L54 95 Z" fill="#0f172a" />
                    <rect x="88" y="76" width="4" height="72" fill="#0f172a" />
                    <rect x="56" y="109" width="68" height="6" fill="#facc15" />
                    <rect x="57" y="116" width="66" height="2.5" fill="#f8fafc" opacity="0.9" />
                    <rect x="64" y="76" width="8" height="70" rx="2" fill="#090d16" opacity="0.88" />
                    <rect x="108" y="76" width="8" height="70" rx="2" fill="#090d16" opacity="0.88" />
                    <rect x="65" y="96" width="6" height="14" rx="1" fill="#facc15" />
                    <rect x="109" y="96" width="6" height="14" rx="1" fill="#facc15" />
                  </g>
                )}

                {previewSide === 'front' && role === 'waiter' && (
                  <g>
                    {/* Waiter Tailored Waistcoat Vest + Shirt V + Crimson Bowtie + Pocket Square + Towel */}
                    <path
                      d="M54 80 L76 76 L90 105 L104 76 L126 80 L122 148 L58 148 Z"
                      fill="#18181b"
                    />
                    <polygon points="81,73 90,78 81,83" fill="#e11d48" />
                    <polygon points="99,73 90,78 99,83" fill="#e11d48" />
                    <circle cx="90" cy="78" r="2.4" fill="#be123c" />
                    {[111, 121, 131].map((by) => (
                      <circle key={by} cx="90" cy={by} r="1.8" fill="#cbd5e1" />
                    ))}
                    <polygon points="103,103 115,103 113,98 105,99" fill="#e11d48" />
                    <rect
                      x="24"
                      y="115"
                      width="13"
                      height="21"
                      rx="3"
                      transform="rotate(24 30 125)"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="0.9"
                    />
                  </g>
                )}

                {previewSide === 'front' && !showOwnerRegalia && role === 'manager' && (
                  <g>
                    {/* Tailored Blazer Suit Lapels + White Shirt V + Executive Gold Tie + Pocket Square */}
                    <polygon points="75,75 105,75 90,114" fill="#f8fafc" />
                    <polygon points="75,75 84,114 68,104" fill={darkenHex(currentHex, 0.72)} />
                    <polygon points="105,75 96,114 112,104" fill={darkenHex(currentHex, 0.72)} />
                    <polygon
                      points="87,77 93,77 94,118 90,124 86,118"
                      fill="#fbbf24"
                      stroke="#92400e"
                      strokeWidth="0.8"
                    />
                    <polygon points="104,102 117,102 115,96 106,97" fill="#fbbf24" />
                  </g>
                )}

                {previewSide === 'front' && role === 'barista' && (
                  <g>
                    {/* Collared Shirt + Full Espresso Bib Apron & Brown Leather Straps */}
                    <path d="M74 74 L90 90 L106 74 Q90 69 74 74 Z" fill={collarHex} />
                    <rect x="65" y="76" width="6" height="24" fill="#92400e" />
                    <rect x="109" y="76" width="6" height="24" fill="#92400e" />
                    <path
                      d="M64 96 L116 96 L122 146 L58 146 Z"
                      fill="#292524"
                      stroke="#57534e"
                      strokeWidth="1"
                    />
                    <circle cx="68" cy="99" r="2" fill="#fbbf24" />
                    <circle cx="112" cy="99" r="2" fill="#fbbf24" />
                  </g>
                )}

                {previewSide === 'front' && role === 'fry-cook' && (
                  <g>
                    {/* Raglan Work Yoke Shirt + Collar */}
                    <path d="M52 80 Q90 71 128 80 L125 94 L55 94 Z" fill="#18181b" />
                    <path d="M74 74 L90 90 L106 74 Q90 69 74 74 Z" fill={collarHex} />
                    <rect x="87" y="87" width="6" height="20" rx="2" fill={collarHex} />
                  </g>
                )}

                {previewSide === 'front' && role === 'cashier' && (
                  <g>
                    {/* Tailored Polo Collar & Placket */}
                    <path d="M74 74 L90 90 L106 74 Q90 69 74 74 Z" fill={collarHex} />
                    <rect x="87" y="87" width="6" height="22" rx="2" fill={collarHex} />
                    <circle cx="90" cy="94" r="1.4" fill="#f8fafc" />
                    <circle cx="90" cy="102" r="1.4" fill="#f8fafc" />
                  </g>
                )}

                {role === 'staff' && !activeCustomOutfitUrl && previewSide === 'front' && (
                  <g>
                    {/* Black Crewneck Arbish Bites T-Shirt (Front) */}
                    <path d="M77 75 Q90 83 103 75 Q90 79 77 75 Z" fill="#f8fafc" />
                    <text
                      x="69"
                      y="94"
                      fill="#ef4444"
                      fontSize="6.5"
                      fontWeight="bold"
                      fontStyle="italic"
                      fontFamily="cursive, serif"
                    >
                      Arbish
                    </text>
                    <text
                      x="83"
                      y="90"
                      fill="#a1a1aa"
                      fontSize="3.8"
                      fontStyle="italic"
                      fontFamily="cursive, sans-serif"
                    >
                      bites
                    </text>
                    <text
                      x="90"
                      y="116"
                      textAnchor="middle"
                      fill="#ef4444"
                      fontSize="14.5"
                      fontWeight="900"
                      fontStyle="italic"
                      letterSpacing="0.8"
                      fontFamily="Impact, sans-serif"
                    >
                      ARBISH
                    </text>
                    <text
                      x="59"
                      y="141"
                      fill="#ef4444"
                      fontSize="3.4"
                      fontWeight="900"
                      fontStyle="italic"
                      fontFamily="sans-serif"
                    >
                      BURGER&apos;S STUDIO
                    </text>
                  </g>
                )}

                {role === 'staff' && !activeCustomOutfitUrl && previewSide === 'back' && (
                  <g>
                    {/* New Arbish Bites Staff T-Shirt (Back): SMASH TO PERFECTION / RAED'S STUDIO / Arbish bites */}
                    <text
                      x="90"
                      y="96"
                      textAnchor="middle"
                      fill="#ef4444"
                      fontSize="4.6"
                      fontWeight="900"
                      fontStyle="italic"
                      fontFamily="sans-serif"
                    >
                      SMASH TO PERFECTION
                    </text>
                    <text
                      x="90"
                      y="114"
                      textAnchor="middle"
                      fill="#ef4444"
                      fontSize="5.8"
                      fontWeight="900"
                      fontStyle="italic"
                      fontFamily="sans-serif"
                    >
                      BURGER&apos;S STUDIO
                    </text>
                    <text
                      x="83"
                      y="134"
                      textAnchor="middle"
                      fill="#ef4444"
                      fontSize="11.5"
                      fontWeight="bold"
                      fontStyle="italic"
                      fontFamily="cursive, serif"
                    >
                      Arbish
                    </text>
                    <text
                      x="105"
                      y="129"
                      textAnchor="middle"
                      fill="#a1a1aa"
                      fontSize="6.2"
                      fontStyle="italic"
                      fontFamily="cursive, sans-serif"
                    >
                      bites
                    </text>
                  </g>
                )}

                {/* Bespoke Owner Royal Sovereign Uniform Front + Back Tapestry */}
                {showOwnerRegalia && (
                  <g>
                    {/* Curved Shoulder Pauldrons & Gold Bullion Fringe */}
                    <path d="M41 79 Q53 69 65 78 L63 83 L42 83 Z" fill="#0b0f1c" stroke="#fbbf24" strokeWidth="1.2" />
                    <circle cx="52" cy="77" r="2.2" fill="#ef4444" />
                    <line x1="44" y1="83" x2="44" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="48" y1="83" x2="48" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="52" y1="83" x2="52" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="56" y1="83" x2="56" y2="88" stroke="#fbbf24" strokeWidth="1.4" />

                    <path d="M115 78 Q127 69 139 79 L138 83 L117 83 Z" fill="#0b0f1c" stroke="#fbbf24" strokeWidth="1.2" />
                    <circle cx="128" cy="77" r="2.2" fill="#ef4444" />
                    <line x1="124" y1="83" x2="124" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="128" y1="83" x2="128" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="132" y1="83" x2="132" y2="88" stroke="#fbbf24" strokeWidth="1.4" />
                    <line x1="136" y1="83" x2="136" y2="88" stroke="#fbbf24" strokeWidth="1.4" />

                    {/* Sculpted Crimson & Gold Gauntlet Bracers on Forearms */}
                    <g transform="rotate(24 30 132)">
                      <rect x="25" y="126" width="11" height="10" rx="2" fill="#fbbf24" stroke="#92400e" strokeWidth="0.7" />
                      <rect x="25" y="129" width="11" height="4" fill="#7f1d1d" />
                      <circle cx="30.5" cy="131" r="1.4" fill="#ef4444" />
                    </g>
                    <g transform="rotate(-24 150 132)">
                      <rect x="144" y="126" width="11" height="10" rx="2" fill="#fbbf24" stroke="#92400e" strokeWidth="0.7" />
                      <rect x="144" y="129" width="11" height="4" fill="#7f1d1d" />
                      <circle cx="149.5" cy="131" r="1.4" fill="#ef4444" />
                    </g>

                    {previewSide === 'front' ? (
                      <g>
                        {/* High Crimson Stand Collar + Draped Gold Cloak Chain */}
                        <path d="M74 74 Q90 67 106 74 L103 80 Q90 74 77 80 Z" fill="#7f1d1d" stroke="#fbbf24" strokeWidth="1" />
                        <path d="M63 82 Q90 92 117 82" fill="none" stroke="#fde047" strokeWidth="1.6" />
                        <circle cx="63" cy="82" r="2.6" fill="#fbbf24" />
                        <circle cx="117" cy="82" r="2.6" fill="#fbbf24" />

                        {/* Pleated Ivory Shirt + Crimson Cravat + Ruby Pin */}
                        <polygon points="77,76 103,76 90,113" fill="#fffbeb" />
                        <polygon points="86,77 94,77 93,106 90,111 87,106" fill="#991b1b" stroke="#fbbf24" strokeWidth="0.7" />
                        <circle cx="90" cy="89" r="1.8" fill="#ef4444" />

                        {/* Zari Gold Lapel Borders + Coat Trim + Coat Hem */}
                        <path d="M75 76 L67 98 L90 118 L90 144" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
                        <path d="M105 76 L113 98 L90 118" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
                        <rect x="59" y="140" width="62" height="4" fill="#7f1d1d" />
                        <line x1="59" y1="140" x2="121" y2="140" stroke="#fbbf24" strokeWidth="1.4" />

                        {/* Diagonal Crimson & Gold Sovereign Sash */}
                        <path d="M61 81 L120 134 L113 141 L54 88 Z" fill="#fbbf24" />
                        <path d="M61 83 L118 135 L114 139 L57 87 Z" fill="#7f1d1d" />

                        {/* Circular Royal Crest Medallion (Chest Left) + RAED Monogram (Right) */}
                        <circle cx="76" cy="99" r="5.5" fill="#090d16" stroke="#fbbf24" strokeWidth="1.3" />
                        <circle cx="76" cy="99" r="3.6" fill="#7f1d1d" />
                        <text x="76" y="101" textAnchor="middle" fill="#fef08a" fontSize="5" fontWeight="bold" fontFamily="Georgia, serif">
                          R
                        </text>
                        <text x="106" y="99" textAnchor="middle" fill="#fde68a" fontSize="4.6" fontWeight="bold" fontStyle="italic" fontFamily="Georgia, serif">
                          RAED
                        </text>
                        <text x="90" y="138" textAnchor="middle" fill="#fde047" fontSize="3.4" fontWeight="bold" fontFamily="sans-serif">
                          ★ ARBISH ROYALE ★
                        </text>

                        {/* Jeweled Octagonal Sovereign Belt */}
                        <rect x="57" y="142" width="66" height="6" rx="1.8" fill="#fbbf24" stroke="#92400e" strokeWidth="0.7" />
                        <polygon points="85,141 95,141 97,145 95,149 85,149 83,145" fill="#f59e0b" stroke="#78350f" strokeWidth="0.7" />
                        <circle cx="90" cy="145" r="2.2" fill="#10b981" />
                      </g>
                    ) : (
                      <g>
                        {/* Back Royal Mantle Tapestry Artwork matching 3D Cape */}
                        <text x="90" y="96" textAnchor="middle" fill="#fbbf24" fontSize="5.5" fontWeight="900" fontFamily="sans-serif">
                          BURGER&apos;S STUDIO
                        </text>
                        <circle cx="90" cy="128" r="22" fill="#090d16" stroke="#fbbf24" strokeWidth="1.8" />
                        <circle cx="90" cy="128" r="19" fill="none" stroke="#fde68a" strokeWidth="0.8" strokeDasharray="2 1.8" />
                        <path d="M81 120 L79 112 L86 116 L90 109 L94 116 L101 112 L99 120 Z" fill="#fde047" />
                        <text x="90" y="137" textAnchor="middle" fill="#fef08a" fontSize="18" fontWeight="bold" fontStyle="italic" fontFamily="Georgia, serif">
                          R
                        </text>
                        <text x="90" y="164" textAnchor="middle" fill="#fde68a" fontSize="5.4" fontWeight="800" fontFamily="sans-serif">
                          SUPREME OWNER
                        </text>
                        <text x="90" y="175" textAnchor="middle" fill="#fca5a5" fontSize="6" fontStyle="italic" fontWeight="bold" fontFamily="Georgia, serif">
                          Arbish Royale
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* Gold Arbish Bites Staff Name Tag */}
                {previewSide === 'front' && role !== 'chef' && role !== 'staff' && (
                  <rect
                    x="99"
                    y="96"
                    width="18"
                    height="7"
                    rx="2"
                    fill="#fbbf24"
                    stroke="#92400e"
                    strokeWidth="0.8"
                  />
                )}

                {/* Role-Appropriate Waist Apron & Belt (or Branded Sheru Bhai Chest + Waist Apron) */}
                {previewSide === 'front' && hasCustomSheruApron && (
                  <g>
                    {/* Sheru Branded Neck & Shoulder Bib Straps */}
                    <rect x="65" y="76" width="6" height="24" fill={activeApronPreset.trimHex} />
                    <rect x="109" y="76" width="6" height="24" fill={activeApronPreset.trimHex} />
                    <path
                      d="M64 95 L116 95 L122 142 L58 142 Z"
                      fill={activeApronPreset.primaryHex}
                      stroke={activeApronPreset.trimHex}
                      strokeWidth="1.4"
                    />
                    <text
                      x="90"
                      y="112"
                      textAnchor="middle"
                      fill={activeApronPreset.trimHex}
                      fontSize="8.5"
                      fontWeight="900"
                      fontFamily="sans-serif"
                    >
                      SHERU
                    </text>
                    <text
                      x="90"
                      y="122"
                      textAnchor="middle"
                      fill={activeApronPreset.id === 'sheru-royal-ivory' ? '#0b0b0f' : '#f8fafc'}
                      fontSize="6.5"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      BITES
                    </text>
                  </g>
                )}
                {showApron && previewSide === 'front' ? (
                  <g>
                    <rect
                      x="57"
                      y="130"
                      width="66"
                      height="8"
                      rx="2"
                      fill={hasCustomSheruApron ? activeApronPreset.trimHex : '#09090b'}
                    />
                    {hasCustomSheruApron && (
                      <rect
                        x="82"
                        y="129"
                        width="16"
                        height="10"
                        rx="2"
                        fill="#f59e0b"
                        stroke="#78350f"
                        strokeWidth="0.9"
                      />
                    )}
                    <path
                      d="M58 136 L122 136 L126 182 L54 182 Z"
                      fill={apronFill}
                      stroke={hasCustomSheruApron ? activeApronPreset.trimHex : 'rgba(255,255,255,0.14)'}
                      strokeWidth={hasCustomSheruApron ? '1.3' : '1'}
                    />
                    {hasCustomSheruApron && (
                      <g>
                        <rect
                          x="68"
                          y="147"
                          width="44"
                          height="16"
                          rx="3"
                          fill="none"
                          stroke={activeApronPreset.trimHex}
                          strokeWidth="1.1"
                        />
                        <text
                          x="90"
                          y="158"
                          textAnchor="middle"
                          fill={activeApronPreset.trimHex}
                          fontSize="6"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          SHERU CREW
                        </text>
                      </g>
                    )}
                  </g>
                ) : !showOwnerRegalia || previewSide === 'front' ? (
                  <g>
                    {!showOwnerRegalia && (
                      <>
                        <rect x="57" y="143" width="66" height="7" rx="2" fill="#4a2c18" />
                        <rect x="65" y="142.5" width="3" height="8" rx="0.8" fill="#2b180c" />
                        <rect x="112" y="142.5" width="3" height="8" rx="0.8" fill="#2b180c" />
                        {previewSide === 'front' && (
                          <g>
                            <rect x="85.5" y="142" width="9" height="9" rx="1.2" fill="#d4d4d8" />
                            <rect x="87.5" y="144" width="5" height="5" rx="0.6" fill="#27272a" />
                          </g>
                        )}
                      </>
                    )}
                    <path
                      d="M58 150 L122 150 L120 182 L60 182 Z"
                      fill={currentPantsHex}
                    />
                  </g>
                ) : null}

                {/* Live Customizable Trousers / Royal Gold-Striped Slacks */}
                <rect
                  x="63"
                  y="182"
                  width="22"
                  height="22"
                  rx="4"
                  fill={currentPantsHex}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="0.8"
                />
                <rect
                  x="95"
                  y="182"
                  width="22"
                  height="22"
                  rx="4"
                  fill={currentPantsHex}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="0.8"
                />
                {showOwnerRegalia && (
                  <g>
                    <rect x="63" y="182" width="2.8" height="22" rx="1" fill="#fbbf24" />
                    <rect x="114.2" y="182" width="2.8" height="22" rx="1" fill="#fbbf24" />
                  </g>
                )}
                {!showOwnerRegalia && role === 'delivery' && (
                  <g>
                    <rect x="64" y="191" width="20" height="3.5" fill="#facc15" opacity="0.9" />
                    <rect x="96" y="191" width="20" height="3.5" fill="#facc15" opacity="0.9" />
                  </g>
                )}
              </svg>
            </div>

            <div className="mt-2.5 flex flex-col items-center gap-1">
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <span
                  className="h-3 w-3 rounded-full border border-white/30 shrink-0"
                  style={{ backgroundColor: currentHex }}
                />
                <span
                  className="h-3 w-3 rounded-sm border border-white/30 shrink-0"
                  style={{ backgroundColor: currentPantsHex }}
                />
                <span className="truncate max-w-[140px]">{displayName}</span>
                {isOwner && <Crown className="h-3.5 w-3.5 text-amber-300 shrink-0" />}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-300">
                <span>{roleLabels[role].title}</span>
                {isOwner && (
                  <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-bold text-amber-300">
                    {t.ownerBadge}
                  </span>
                )}
              </span>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 font-mono-tabular text-[10px] uppercase text-zinc-300">
                  {currentHex}
                </span>
                <span className="rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 font-mono-tabular text-[10px] uppercase text-zinc-300">
                  {currentPantsHex}
                </span>
              </div>
            </div>
          </div>

          {/* Role Selector + Preset Swatches & Custom Picker (Shirt + Pants) */}
          <div className="space-y-4">
            {/* Kitchen Role / Position Picker */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  {t.uniformRoleSelectLabel}
                </span>
                <span
                  className="rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold border border-white/15 bg-zinc-900"
                  style={{ color: activeRoleMeta.accentHex }}
                >
                  {activeRoleMeta.badge}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLAYER_ROLE_LIST.map((r) => {
                  const selected = role === r.id;
                  const rLabel = roleLabels[r.id];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectRole(r.id)}
                      className={`flex items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                        selected
                          ? 'border-amber-400 bg-amber-500/15 text-white shadow-[0_0_14px_rgba(251,191,36,0.22)]'
                          : 'border-white/10 bg-zinc-900/80 text-zinc-300 hover:border-white/25 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {r.id === 'staff' ? (
                          <img
                            src={STAFF_SHIRT_ASSET_URL}
                            alt={rLabel.title}
                            className="h-6 w-6 rounded-md bg-white/95 object-contain p-0.5 border border-white/15"
                          />
                        ) : (
                          renderRoleIcon(r.id)
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-bold truncate">{rLabel.title}</span>
                        <span className="block text-[9px] text-zinc-400 truncate">
                          {rLabel.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shirt Color Section */}
            <div className="border-t border-white/10 pt-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                {t.uniformPresetsLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {UNIFORM_COLOR_PRESETS.map((preset) => {
                  const selected = uniformColor === preset.color;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectColor(preset.color)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                        selected
                          ? 'border-amber-400 bg-amber-500/15 text-white shadow-[0_0_16px_rgba(251,191,36,0.22)]'
                          : 'border-white/10 bg-zinc-900/80 text-zinc-300 hover:border-white/25 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/25 shrink-0 shadow-inner"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {selected && (
                          <Check
                            className={`h-3.5 w-3.5 ${
                              preset.id === 'chef-white' || preset.id === 'saffron-gold'
                                ? 'text-zinc-950'
                                : 'text-white'
                            }`}
                          />
                        )}
                      </span>
                      <span className="text-xs font-semibold truncate">{colorLabels[preset.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Shirt Color Input + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/75 px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <Palette className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white">{t.uniformCustomLabel}</div>
                  <div className="font-mono-tabular text-[11px] uppercase text-zinc-400">
                    {currentHex}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-sky-400/50 transition-colors">
                  <span
                    className="h-4 w-4 rounded border border-white/25"
                    style={{ backgroundColor: currentHex }}
                  />
                  <span>{currentHex.toUpperCase()}</span>
                  <input
                    type="color"
                    aria-label={t.uniformCustomLabel}
                    value={currentHex}
                    onChange={(e) => {
                      const next = hexToColorNumber(e.target.value);
                      if (next !== null) onSelectColor(next);
                    }}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => onSelectColor(DEFAULT_UNIFORM_COLOR)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.uniformResetBtn}</span>
                </button>
              </div>
            </div>

            {/* Pants / Trousers Color Section */}
            <div className="border-t border-white/10 pt-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                {t.uniformPantsPresetsLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PANTS_COLOR_PRESETS.map((preset) => {
                  const selected = pantsColor === preset.color;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPantsColor(preset.color)}
                      className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition-all ${
                        selected
                          ? 'border-sky-400 bg-sky-500/15 text-white shadow-[0_0_14px_rgba(56,189,248,0.22)]'
                          : 'border-white/10 bg-zinc-900/80 text-zinc-300 hover:border-white/25 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded border border-white/25 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {selected && (
                          <Check
                            className={`h-3 w-3 ${
                              preset.id === 'crisp-white' ? 'text-zinc-950' : 'text-white'
                            }`}
                          />
                        )}
                      </span>
                      <span className="text-[11px] font-semibold truncate">
                        {pantsLabels[preset.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/75 px-3 py-2">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-white">{t.uniformPantsCustomLabel}</div>
                    <div className="font-mono-tabular text-[11px] uppercase text-zinc-400">
                      {currentPantsHex}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-emerald-400/50 transition-colors">
                    <span
                      className="h-4 w-4 rounded border border-white/25"
                      style={{ backgroundColor: currentPantsHex }}
                    />
                    <span>{currentPantsHex.toUpperCase()}</span>
                    <input
                      type="color"
                      aria-label={t.uniformPantsCustomLabel}
                      value={currentPantsHex}
                      onChange={(e) => {
                        const next = hexToColorNumber(e.target.value);
                        if (next !== null) onSelectPantsColor(next);
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onSelectPantsColor(DEFAULT_PANTS_COLOR)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.uniformResetPantsBtn}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sheru Bhai Branded Aprons & Caps Wardrobe */}
            <div className="border-t border-amber-400/25 pt-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-yellow-400/35 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-zinc-900/95 px-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Crown className="h-4 w-4 text-yellow-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-yellow-200">{t.sheruGearSectionTag}</span>
                    </div>
                    <p className="text-[10px] text-zinc-300 truncate">{t.sheruFullSetSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleEquipSheruCrewSet}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isSheruCrewSetEquipped
                      ? 'border border-yellow-300 bg-yellow-400 text-zinc-950'
                      : 'border border-yellow-400/50 bg-yellow-500/20 text-yellow-200 hover:bg-yellow-500/35'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.sheruFullSetBtn}</span>
                </button>
              </div>

              {/* Branded Aprons */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-2">
                  {t.apronStyleSectionLabel}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {APRON_STYLE_LIST.map((preset) => {
                    const selected = apronStyle === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectApronStyle(preset.id)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-all ${
                          selected
                            ? 'border-yellow-400 bg-yellow-500/15 text-white shadow-[0_0_14px_rgba(250,204,21,0.22)]'
                            : 'border-white/10 bg-zinc-900/80 text-zinc-300 hover:border-white/25 hover:bg-zinc-900 hover:text-white'
                        }`}
                      >
                        <span
                          className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border"
                          style={{
                            backgroundColor: preset.primaryHex,
                            borderColor: preset.trimHex,
                          }}
                        >
                          {selected && (
                            <Check
                              className={`h-3.5 w-3.5 ${
                                preset.id === 'sheru-royal-ivory' ? 'text-zinc-950' : 'text-yellow-300'
                              }`}
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-semibold">
                            {apronLabels[preset.id]}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Branded Caps */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-2">
                  {t.capStyleSectionLabel}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CAP_STYLE_LIST.map((preset) => {
                    const selected = capStyle === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectCapStyle(preset.id)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-all ${
                          selected
                            ? 'border-yellow-400 bg-yellow-500/15 text-white shadow-[0_0_14px_rgba(250,204,21,0.22)]'
                            : 'border-white/10 bg-zinc-900/80 text-zinc-300 hover:border-white/25 hover:bg-zinc-900 hover:text-white'
                        }`}
                      >
                        {preset.id === 'arbish-staff-cap' ? (
                          <span
                            className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-white/95 overflow-hidden"
                            style={{ borderColor: preset.visorHex }}
                          >
                            <img
                              src={STAFF_CAP_ASSET_URL}
                              alt={capLabels[preset.id]}
                              className="h-full w-full object-contain p-0.5"
                            />
                            {selected && (
                              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-yellow-400 text-zinc-950">
                                <Check className="h-2 w-2" />
                              </span>
                            )}
                          </span>
                        ) : (
                          <span
                            className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2"
                            style={{
                              backgroundColor: preset.crownHex,
                              borderColor: preset.visorHex,
                            }}
                          >
                            {selected && (
                              <Check
                                className={`h-3.5 w-3.5 ${
                                  preset.id === 'sheru-ivory-cap' ? 'text-zinc-950' : 'text-yellow-300'
                                }`}
                              />
                            )}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-semibold">
                            {capLabels[preset.id]}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Party Room Sync Status & Member Uniforms */}
        <div
          className={`rounded-xl border p-3.5 space-y-2.5 ${
            party.connected
              ? 'border-emerald-500/35 bg-emerald-950/20'
              : 'border-white/10 bg-zinc-900/70'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span
                className={`h-2 w-2 rounded-full ${
                  party.connected ? 'bg-emerald-400' : 'bg-zinc-500'
                }`}
              />
              <span className={party.connected ? 'text-emerald-200' : 'text-zinc-300'}>
                {party.connected && party.roomCode
                  ? t.uniformSyncLive(party.roomCode)
                  : t.uniformSyncOffline}
              </span>
            </div>
          </div>

          {party.connected && party.players.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                <Users className="h-3 w-3 text-emerald-400" />
                <span>
                  {t.uniformPartyRosterTitle} ({party.players.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {party.players.map((p) => {
                  const isSelf = p.id === party.localPlayerId;
                  const shirtHex = colorNumberToHex(isSelf ? uniformColor : p.shirtColor);
                  const memberPantsHex = colorNumberToHex(
                    isSelf
                      ? pantsColor
                      : typeof p.pantsColor === 'number'
                        ? p.pantsColor
                        : DEFAULT_PANTS_COLOR
                  );
                  const memberRole = isSelf
                    ? role
                    : isValidPlayerRole(p.role)
                      ? p.role
                      : DEFAULT_PLAYER_ROLE;
                  const memberRoleMeta = PLAYER_ROLE_LIST.find((r) => r.id === memberRole);
                  const memberIsOwner = Boolean(p.isOwner || isOwnerUsername(p.name));
                  return (
                    <span
                      key={p.id}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${
                        isSelf
                          ? 'border-amber-400/50 bg-amber-500/15 text-white'
                          : 'border-white/10 bg-zinc-950 text-zinc-200'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: shirtHex }}
                      />
                      <span
                        className="h-3 w-3 rounded-sm border border-white/25 shrink-0"
                        style={{ backgroundColor: memberPantsHex }}
                      />
                      <span>{p.name}</span>
                      {memberRole !== 'staff' && memberRoleMeta && (
                        <span
                          className="rounded border border-white/15 bg-zinc-900 px-1 py-0 text-[9px] font-bold"
                          style={{ color: memberRoleMeta.accentHex }}
                        >
                          {memberRoleMeta.badge}
                        </span>
                      )}
                      {memberIsOwner && (
                        <Crown className="h-3 w-3 text-amber-300 shrink-0" />
                      )}
                      {isSelf && (
                        <span className="text-[10px] font-bold text-amber-300">
                          ({t.uniformYouTag})
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
          </>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {onSaveWardrobeProfilePic ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={profilePicSaving}
                onClick={() => {
                  void (async () => {
                    setProfilePicSaving(true);
                    setProfilePicSavedMsg(null);
                    try {
                      const portrait = await renderWardrobePortraitDataUrl({
                        playerName: displayName,
                        uniformColor,
                        pantsColor,
                        role,
                        apronStyle,
                        capStyle,
                        customClothesDataUrl,
                        drawnAvatarFace,
                        drawnAvatarBody,
                      });
                      if (portrait) {
                        await onSaveWardrobeProfilePic(portrait);
                        setProfilePicSavedMsg(
                          isRtl ? 'تم حفظ صورة الملف الشخصي!' : 'Saved as Profile Picture!'
                        );
                        window.setTimeout(() => setProfilePicSavedMsg(null), 2600);
                      }
                    } finally {
                      setProfilePicSaving(false);
                    }
                  })();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/45 bg-sky-500/20 px-3.5 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-60 transition-colors"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>
                  {profilePicSaving
                    ? isRtl
                      ? 'جارٍ الحفظ...'
                      : 'Capturing...'
                    : isRtl
                      ? 'استخدام كصورة الملف الشخصي'
                      : 'Use Look as Profile Picture'}
                </span>
              </button>
              {profilePicSavedMsg && (
                <span className="text-xs font-semibold text-emerald-300">
                  {profilePicSavedMsg}
                </span>
              )}
            </div>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

import {
  APRON_STYLE_LIST,
  ApronStyleId,
  CAP_STYLE_LIST,
  CapStyleId,
  PlayerRoleId,
  colorNumberToHex,
  isOwnerUsername,
} from './types';

export interface AccountAppearanceData {
  uniformColor: number;
  pantsColor: number;
  playerRole: PlayerRoleId;
  apronStyle: ApronStyleId;
  capStyle: CapStyleId;
  customClothesId: string | null;
  drawnAvatarFace: string | null;
  drawnAvatarBody: string | null;
}

export interface PlayerAccountInfo {
  username: string;
  profilePicUrl: string | null;
  appearance: AccountAppearanceData | null;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export interface WardrobePortraitOptions {
  playerName: string;
  uniformColor: number;
  pantsColor: number;
  role: PlayerRoleId;
  apronStyle: ApronStyleId;
  capStyle: CapStyleId;
  customClothesDataUrl: string | null;
  drawnAvatarFace: string | null;
  drawnAvatarBody: string | null;
  bgHex?: string;
}

export const PROFILE_PIC_STORAGE_KEY = 'arbish-profile-pic-v1';

export function isSafeImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/')) return true;
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
}

export function loadSavedProfilePic(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(PROFILE_PIC_STORAGE_KEY);
    return isSafeImageUrl(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveProfilePic(url: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (!url || !isSafeImageUrl(url)) {
      window.localStorage.removeItem(PROFILE_PIC_STORAGE_KEY);
    } else {
      window.localStorage.setItem(PROFILE_PIC_STORAGE_KEY, url);
    }
  } catch {
    // Ignore storage issues
  }
}

function loadImageSafe(src: string | null): Promise<HTMLImageElement | null> {
  if (!src || !isSafeImageUrl(src)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function darkenHexColor(hex: string, factor = 0.76): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(cleaned.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export async function renderWardrobePortraitDataUrl(
  opts: WardrobePortraitOptions
): Promise<string> {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const isOwner = isOwnerUsername(opts.playerName);
  const shirtHex = colorNumberToHex(opts.uniformColor);
  const collarHex = darkenHexColor(shirtHex, 0.76);
  const apronMeta =
    APRON_STYLE_LIST.find((a) => a.id === opts.apronStyle) ?? APRON_STYLE_LIST[0];
  const capMeta = CAP_STYLE_LIST.find((c) => c.id === opts.capStyle) ?? CAP_STYLE_LIST[0];

  const isStaffSet =
    opts.role === 'staff' &&
    opts.uniformColor === 0x09090b &&
    opts.pantsColor === 0x09090b &&
    opts.apronStyle === 'role-default' &&
    (opts.capStyle === 'arbish-staff-cap' || opts.capStyle === 'role-default') &&
    !opts.customClothesDataUrl &&
    !opts.drawnAvatarBody;
  const showOwnerRegalia = isOwner && !isStaffSet;

  // Backdrop gradient
  const bgTop = opts.bgHex ?? (showOwnerRegalia ? '#1e1b4b' : '#18181b');
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.35, 16, size * 0.5, size * 0.5, size * 0.85);
  grad.addColorStop(0, showOwnerRegalia ? '#4338ca' : '#27272a');
  grad.addColorStop(1, bgTop);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative glow ring
  ctx.strokeStyle = showOwnerRegalia ? 'rgba(250, 204, 21, 0.45)' : 'rgba(245, 158, 11, 0.32)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
  ctx.stroke();

  const [bodyImg, faceImg] = await Promise.all([
    loadImageSafe(opts.customClothesDataUrl || opts.drawnAvatarBody),
    loadImageSafe(opts.drawnAvatarFace),
  ]);

  // Shoulders / Torso
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(38, 116, 116, 84, [38, 38, 0, 0]);
  ctx.clip();

  ctx.fillStyle = shirtHex;
  ctx.fillRect(38, 116, 116, 84);

  if (bodyImg) {
    ctx.drawImage(bodyImg, 42, 116, 108, 84);
  } else {
    // Collar & details
    ctx.fillStyle = collarHex;
    ctx.beginPath();
    ctx.ellipse(96, 120, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (showOwnerRegalia) {
      // Gold lapels & necktie
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(38, 116, 116, 84);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(76, 118);
      ctx.lineTo(116, 118);
      ctx.lineTo(96, 166);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(91, 124);
      ctx.lineTo(101, 124);
      ctx.lineTo(104, 170);
      ctx.lineTo(96, 180);
      ctx.lineTo(88, 170);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 120);
      ctx.lineTo(96, 172);
      ctx.lineTo(128, 120);
      ctx.stroke();
    } else if (isStaffSet) {
      ctx.fillStyle = '#dc2626';
      ctx.font = '800 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARBISH', 96, 162);
      ctx.font = '700 7.5px sans-serif';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText("BURGER'S STUDIO", 96, 176);
    } else if (apronMeta.isSheru || (opts.role !== 'delivery' && opts.role !== 'manager' && opts.role !== 'staff')) {
      const apronColor = apronMeta.isSheru
        ? apronMeta.primaryHex
        : opts.role === 'chef'
          ? '#f1f5f9'
          : opts.role === 'barista'
            ? '#292524'
            : '#0f172a';
      ctx.fillStyle = apronColor;
      ctx.fillRect(62, 134, 68, 66);
      if (apronMeta.isSheru) {
        ctx.strokeStyle = apronMeta.trimHex;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(64, 136, 64, 62);
      }
    }
  }
  ctx.restore();

  // Neck
  ctx.fillStyle = '#d49b76';
  ctx.fillRect(84, 102, 24, 22);

  // Head
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(62, 42, 68, 68, 22);
  ctx.fillStyle = '#e0ac88';
  ctx.fill();
  ctx.clip();

  if (faceImg) {
    ctx.drawImage(faceImg, 62, 42, 68, 68);
  } else {
    // Hair
    ctx.fillStyle = showOwnerRegalia ? '#111827' : '#1f2937';
    ctx.fillRect(60, 40, 72, 18);
    // Eyes
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(82, 74, 3.8, 0, Math.PI * 2);
    ctx.arc(110, 74, 3.8, 0, Math.PI * 2);
    ctx.fill();
    // Confident smile
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(96, 86, 10, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();

  // Headgear (Crown / Sheru Cap / Staff Cap / Role Hat)
  if (showOwnerRegalia) {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 46);
    ctx.lineTo(70, 22);
    ctx.lineTo(84, 34);
    ctx.lineTo(96, 16);
    ctx.lineTo(108, 34);
    ctx.lineTo(122, 22);
    ctx.lineTo(128, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Royal gem
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(96, 35, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.role === 'chef' && !capMeta.isSheru && opts.capStyle === 'role-default') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(64, 18, 64, 28, 12);
    ctx.fill();
    ctx.stroke();
  } else if (capMeta.isSheru || opts.capStyle === 'arbish-staff-cap' || opts.role === 'staff' || opts.role === 'cashier' || opts.role === 'barista' || opts.role === 'fry-cook') {
    const capColor = capMeta.isSheru
      ? capMeta.crownHex
      : opts.capStyle === 'arbish-staff-cap' || opts.role === 'staff'
        ? '#18181b'
        : opts.role === 'cashier'
          ? '#ef4444'
          : opts.role === 'barista'
            ? '#2563eb'
            : '#f97316';
    const visorColor = capMeta.isSheru ? capMeta.visorHex : '#111827';
    ctx.fillStyle = capColor;
    ctx.beginPath();
    ctx.roundRect(60, 28, 72, 22, [14, 14, 4, 4]);
    ctx.fill();
    ctx.fillStyle = visorColor;
    ctx.beginPath();
    ctx.roundRect(56, 44, 80, 8, 4);
    ctx.fill();
    if (capMeta.isSheru) {
      ctx.fillStyle = '#facc15';
      ctx.font = '800 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('S', 96, 41);
    } else if (opts.capStyle === 'arbish-staff-cap' || opts.role === 'staff') {
      ctx.fillStyle = '#ef4444';
      ctx.font = '800 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARBISH', 96, 41);
    }
  }

  let encoded = canvas.toDataURL('image/png');
  if (encoded.length > 240_000) {
    encoded = canvas.toDataURL('image/webp', 0.9);
  }
  return encoded;
}

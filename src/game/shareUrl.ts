export const WEB_APP_VERSION = '3.8';

export const LIVE_DEV_GAME_URL =
  'https://ais-dev-cetpyeg3baq2upv3brndxo-567935614621.europe-west2.run.app';

export const SHARED_GAME_URL =
  'https://ais-pre-cetpyeg3baq2upv3brndxo-567935614621.europe-west2.run.app';

export const DISCORD_SERVER_URL = 'https://discord.gg/c85AWMs7P';

/**
 * Resolves the shareable public app base URL (`ais-pre-*` when running locally/dev).
 */
export function resolvePlayableBaseUrl(): string {
  if (typeof window === 'undefined') return SHARED_GAME_URL;
  const { origin, hostname } = window.location;
  if (
    !origin ||
    origin === 'null' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.includes('ais-dev-')
  ) {
    return SHARED_GAME_URL;
  }
  return origin.replace(/\/+$/, '');
}

/**
 * Resolves the LIVE latest game base URL (`ais-dev-*` when on dev/localhost, or current origin in prod).
 * Scanning this URL opens the live updated build directly without hitting an older published snapshot.
 */
export function resolveLiveGameBaseUrl(): string {
  if (typeof window === 'undefined') return LIVE_DEV_GAME_URL;
  const { origin, hostname } = window.location;
  if (!origin || origin === 'null' || hostname === 'localhost' || hostname === '127.0.0.1') {
    return LIVE_DEV_GAME_URL;
  }
  return origin.replace(/\/+$/, '');
}

export function resolveCurrentOriginUrl(): string {
  if (typeof window === 'undefined') return LIVE_DEV_GAME_URL;
  const { origin } = window.location;
  if (!origin || origin === 'null') return LIVE_DEV_GAME_URL;
  return origin.replace(/\/+$/, '');
}

export function isLocalOrDevOrigin(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname } = window.location;
  return (
    hostname.includes('ais-dev-') ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1'
  );
}

export function getInitialBuildId(): string {
  return typeof __APP_BUILD_ID__ !== 'undefined' && __APP_BUILD_ID__
    ? __APP_BUILD_ID__
    : 'dev';
}

export function formatVersionStamp(liveBuildId?: string | null): string {
  const raw = (liveBuildId || getInitialBuildId()).trim();
  if (!raw || raw === 'dev') return WEB_APP_VERSION;
  const compact = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 10);
  return compact ? `${WEB_APP_VERSION}-${compact}` : WEB_APP_VERSION;
}

export const GAME_QR_SERIAL_KEY = 'arbish_game_qr_serial_v5';

export function createFreshQrSerial(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const tick = Date.now().toString(36).slice(-3).toUpperCase();
  return `G5-${suffix}${tick}`;
}

export function getGameQrSerial(): string {
  if (typeof window === 'undefined') return 'G5-FINAL1';
  try {
    // Delete any old v1/v2/v3/v4 QR keys so outdated QRs never come back
    for (const oldKey of [
      'arbish_game_qr_serial_v1',
      'arbish_game_qr_serial_v2',
      'arbish_game_qr_serial_v3',
      'arbish_game_qr_serial_v4',
    ]) {
      window.localStorage.removeItem(oldKey);
    }
    const existing = window.localStorage.getItem(GAME_QR_SERIAL_KEY)?.trim();
    if (existing && existing.startsWith('G5-')) return existing;
    const fresh = createFreshQrSerial();
    window.localStorage.setItem(GAME_QR_SERIAL_KEY, fresh);
    return fresh;
  } catch {
    return createFreshQrSerial();
  }
}

export function resetGameQrSerial(): string {
  const fresh = createFreshQrSerial();
  if (typeof window !== 'undefined') {
    try {
      for (const oldKey of [
        'arbish_game_qr_serial_v1',
        'arbish_game_qr_serial_v2',
        'arbish_game_qr_serial_v3',
        'arbish_game_qr_serial_v4',
      ]) {
        window.localStorage.removeItem(oldKey);
      }
      window.localStorage.setItem(GAME_QR_SERIAL_KEY, fresh);
    } catch {
      // Ignore storage errors
    }
  }
  return fresh;
}

export interface BuildShareUrlOptions {
  baseUrl?: string;
  partyRoomCode?: string | null;
  castCode?: string | null;
  remoteCode?: string | null;
  buildId?: string | null;
  includeVersion?: boolean;
  qrSerial?: string | null;
}

export function buildShareGameUrl(options: BuildShareUrlOptions = {}): string {
  const base = (options.baseUrl || resolvePlayableBaseUrl()).replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (options.partyRoomCode) {
    params.set('party', options.partyRoomCode);
  }
  if (options.castCode) {
    params.set('cast', options.castCode);
  }
  if (options.remoteCode) {
    params.set('remote', options.remoteCode);
  }
  if (options.includeVersion !== false) {
    const targetingSharedFromDev =
      isLocalOrDevOrigin() && base.toLowerCase() === SHARED_GAME_URL.toLowerCase();
    params.set('v', targetingSharedFromDev ? WEB_APP_VERSION : formatVersionStamp(options.buildId));
  }
  if (options.qrSerial) {
    params.set('qr', options.qrSerial);
  }
  const qs = params.toString();
  return qs ? `${base}/?${qs}` : `${base}/`;
}

export async function fetchLiveBuildId(): Promise<string> {
  const fallback = getInitialBuildId();
  if (typeof window === 'undefined') return fallback;
  try {
    const res = await fetch(`/api/version?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { buildId?: unknown };
    if (typeof data.buildId === 'string' && data.buildId.trim()) {
      return data.buildId.trim();
    }
  } catch {
    // Ignore transient network errors and return local build id
  }
  return fallback;
}

export interface GameLinkBioCheck {
  verified: boolean;
  title: string;
  bio: string;
  reason: string;
  source: string;
  checkedAt: number;
}

export function isRealGameBio(title: string, bio: string): boolean {
  const combined = `${title} ${bio}`.toLowerCase();
  const hasGameName =
    combined.includes('my shift at arbish bites') || combined.includes('arbish bites');
  const hasGameplayBio =
    combined.includes('burger') ||
    combined.includes('makkah') ||
    combined.includes('restaurant') ||
    combined.includes('shift') ||
    combined.includes('grill');
  return hasGameName && hasGameplayBio;
}

export function getCurrentDocumentGameBio(): { title: string; bio: string; verified: boolean } {
  if (typeof document === 'undefined') {
    return { title: '', bio: '', verified: false };
  }
  const ogTitle =
    document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() || '';
  const docTitle = document.title?.trim() || '';
  const ogDesc =
    document.querySelector('meta[property="og:description"]')?.getAttribute('content')?.trim() || '';
  const metaDesc =
    document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
  const title = ogTitle || docTitle;
  const bio = ogDesc || metaDesc;
  return {
    title,
    bio,
    verified: isRealGameBio(title, bio),
  };
}

export async function verifyGameLinkBio(targetUrl: string): Promise<GameLinkBioCheck> {
  const checkedAt = Date.now();
  let parsed: URL;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return {
      verified: false,
      title: '',
      bio: '',
      reason: 'Invalid link format.',
      source: 'invalid',
      checkedAt,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      verified: false,
      title: '',
      bio: '',
      reason: 'Only http/https game links can be verified.',
      source: 'invalid',
      checkedAt,
    };
  }

  const sameOrigin =
    typeof window !== 'undefined' && parsed.origin.toLowerCase() === window.location.origin.toLowerCase();

  try {
    const res = await fetch(
      `/api/verify-game-link?url=${encodeURIComponent(parsed.toString())}&t=${checkedAt}`,
      {
        method: 'GET',
        cache: 'no-store',
      }
    );
    if (res.ok) {
      const data = (await res.json()) as Partial<GameLinkBioCheck>;
      if (typeof data.verified === 'boolean') {
        return {
          verified: data.verified,
          title: typeof data.title === 'string' ? data.title : '',
          bio: typeof data.bio === 'string' ? data.bio : '',
          reason: typeof data.reason === 'string' ? data.reason : '',
          source: typeof data.source === 'string' ? data.source : 'api',
          checkedAt: typeof data.checkedAt === 'number' ? data.checkedAt : checkedAt,
        };
      }
    }
  } catch {
    // Fall back to direct document bio check ONLY for the current same-origin game
  }

  if (sameOrigin) {
    const docBio = getCurrentDocumentGameBio();
    return {
      verified: docBio.verified,
      title: docBio.title,
      bio: docBio.bio,
      reason: docBio.verified
        ? 'Verified live page bio matches My Shift at Arbish Bites.'
        : 'Current page bio does not confirm the real game.',
      source: 'document',
      checkedAt,
    };
  }

  return {
    verified: false,
    title: '',
    bio: '',
    reason: 'Could not verify whether this external link points to the real game.',
    source: 'unverified',
    checkedAt,
  };
}

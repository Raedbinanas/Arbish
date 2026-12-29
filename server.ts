import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import {
  ROBLOX_CLIENT_SCRIPT_LUA,
  ROBLOX_MENU_MODULE_LUA,
  ROBLOX_SERVER_SCRIPT_LUA,
  ROBLOX_STUDIO_README_TXT,
  buildRobloxPlaceRbxlx,
} from './src/game/robloxExport.ts';

type AdminMode = 'env-locked' | 'claimed' | 'unclaimed';
type ReportCategory = 'bug' | 'lag' | 'map' | 'orders' | 'other';
type ReportStatus = 'open' | 'fixed';

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

export interface StoredReport {
  id: string;
  category: ReportCategory;
  message: string;
  context: {
    shiftNumber: number;
    station: string;
    device: string;
    lang: string;
  };
  status: ReportStatus;
  createdAt: string;
  fixedAt: string | null;
}

function resolveServerPort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' || arg === '-p') {
      const next = Number(args[i + 1]);
      if (Number.isInteger(next) && next > 0 && next < 65536) return next;
    } else if (arg.startsWith('--port=')) {
      const next = Number(arg.slice('--port='.length));
      if (Number.isInteger(next) && next > 0 && next < 65536) return next;
    }
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (
    Number.isInteger(envPort) &&
    envPort > 0 &&
    envPort < 65536 &&
    !(process.env.NODE_ENV !== 'production' && Number.isInteger(nginxPort) && envPort === nginxPort)
  ) {
    return envPort;
  }
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  if (Number.isInteger(defaultAppPort) && defaultAppPort > 0 && defaultAppPort < 65536) {
    return defaultAppPort;
  }
  return 3000;
}

function resolveServerHost(): string {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--host' && args[i + 1] && !args[i + 1].startsWith('-')) {
      return args[i + 1];
    } else if (arg.startsWith('--host=')) {
      const val = arg.slice('--host='.length).trim();
      if (val) return val;
    }
  }
  return '0.0.0.0';
}

const PORT = resolveServerPort();
const HOST = resolveServerHost();
const ADMIN_CRED_PATH = path.resolve(process.cwd(), '.arbish-admin.json');
const REPORTS_PATH = path.resolve(process.cwd(), '.arbish-reports.json');
const USERNAMES_PATH = path.resolve(process.cwd(), '.arbish-usernames.json');
const LEADERBOARD_PATH = path.resolve(process.cwd(), '.arbish-leaderboard.json');
const ANNOUNCEMENTS_PATH = path.resolve(process.cwd(), '.arbish-announcements.json');
const PARTIES_PATH = path.resolve(process.cwd(), '.arbish-parties.json');
const STAFF_ADMINS_PATH = path.resolve(process.cwd(), '.arbish-staff-admins.json');
const CUSTOM_CLOTHES_PATH = path.resolve(process.cwd(), '.arbish-custom-clothes.json');
const BIKE_PLATES_PATH = path.resolve(process.cwd(), '.arbish-bike-plates.json');
const FRIENDS_PATH = path.resolve(process.cwd(), '.arbish-friends.json');
const ACCOUNTS_PATH = path.resolve(process.cwd(), '.arbish-accounts.json');
const UPDATE_STATE_PATH = path.resolve(process.cwd(), '.arbish-update-state.json');
const OWNER_USERNAME = 'raed020160';
const CURRENT_APP_WEB_VERSION = '3.8';

const SERVER_BOOT_ID =
  process.env.ARBISH_SERVER_BOOT_ID && process.env.ARBISH_SERVER_BOOT_ID.trim().length > 0
    ? process.env.ARBISH_SERVER_BOOT_ID.trim()
    : `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
process.env.ARBISH_SERVER_BOOT_ID = SERVER_BOOT_ID;

let cachedProdBuild: { mtimeMs: number; buildId: string } | null = null;

function getActiveAppBuildId(): string {
  if (process.env.NODE_ENV !== 'production') {
    return SERVER_BOOT_ID;
  }
  const distDir = path.resolve(process.cwd(), 'dist');
  const versionPath = path.join(distDir, 'version.json');
  try {
    const stat = fs.statSync(versionPath);
    if (cachedProdBuild && cachedProdBuild.mtimeMs === stat.mtimeMs) {
      return cachedProdBuild.buildId;
    }
    const raw = JSON.parse(fs.readFileSync(versionPath, 'utf8')) as { buildId?: unknown };
    if (typeof raw.buildId === 'string' && raw.buildId.trim().length > 0) {
      cachedProdBuild = { mtimeMs: stat.mtimeMs, buildId: raw.buildId.trim() };
      return cachedProdBuild.buildId;
    }
  } catch {
    // Fallback to index.html hash or boot id
  }
  const indexPath = path.join(distDir, 'index.html');
  try {
    const stat = fs.statSync(indexPath);
    if (cachedProdBuild && cachedProdBuild.mtimeMs === stat.mtimeMs) {
      return cachedProdBuild.buildId;
    }
    const htmlHash = crypto
      .createHash('sha1')
      .update(fs.readFileSync(indexPath))
      .digest('hex')
      .slice(0, 12);
    cachedProdBuild = { mtimeMs: stat.mtimeMs, buildId: htmlHash };
    return htmlHash;
  } catch {
    return SERVER_BOOT_ID;
  }
}

interface UpdateHistoryRecord {
  buildId: string;
  webVersion: string;
  title: string;
  notes: string;
  publishedAt: string;
  publishedBy: string;
  scope: 'all' | 'preview';
}

interface ServerUpdateState {
  publishedBuildId: string;
  publishedWebVersion: string;
  publishedAt: string | null;
  publishedBy: string | null;
  pendingBuildId: string | null;
  pendingWebVersion: string | null;
  pendingTitle: string | null;
  pendingNotes: string | null;
  detectedAt: string | null;
  previewRooms: string[];
  history: UpdateHistoryRecord[];
}

function defaultPendingNotes(): string {
  return 'New 100 Solo Burgers Achievement + foldable 15% OFF coupon card, plus owner-gated Pending Update controls (preview on your server only or publish to all servers).';
}

function loadServerUpdateState(): ServerUpdateState {
  const activeBuildId = getActiveAppBuildId();
  const initial: ServerUpdateState = {
    publishedBuildId: 'v3.7-published',
    publishedWebVersion: '3.7',
    publishedAt: new Date().toISOString(),
    publishedBy: OWNER_USERNAME,
    pendingBuildId: activeBuildId,
    pendingWebVersion: CURRENT_APP_WEB_VERSION,
    pendingTitle: 'v3.8 · 100 Solo Burgers Coupon & Owner Update Gate',
    pendingNotes: defaultPendingNotes(),
    detectedAt: new Date().toISOString(),
    previewRooms: [],
    history: [
      {
        buildId: 'v3.7-published',
        webVersion: '3.7',
        title: 'Final Release · Delivery Rider, Makkah City, Friends & Discord',
        notes: 'Delivery Rider mode, expanded Makkah city, Friends system, verified links, and Discord link.',
        publishedAt: new Date().toISOString(),
        publishedBy: OWNER_USERNAME,
        scope: 'all',
      },
    ],
  };

  try {
    if (fs.existsSync(UPDATE_STATE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(UPDATE_STATE_PATH, 'utf8')) as Partial<ServerUpdateState>;
      const loaded: ServerUpdateState = {
        publishedBuildId:
          typeof parsed.publishedBuildId === 'string' && parsed.publishedBuildId.trim()
            ? parsed.publishedBuildId.trim()
            : initial.publishedBuildId,
        publishedWebVersion:
          typeof parsed.publishedWebVersion === 'string' && parsed.publishedWebVersion.trim()
            ? parsed.publishedWebVersion.trim()
            : initial.publishedWebVersion,
        publishedAt: typeof parsed.publishedAt === 'string' ? parsed.publishedAt : null,
        publishedBy: typeof parsed.publishedBy === 'string' ? parsed.publishedBy : null,
        pendingBuildId:
          typeof parsed.pendingBuildId === 'string' && parsed.pendingBuildId.trim()
            ? parsed.pendingBuildId.trim()
            : null,
        pendingWebVersion:
          typeof parsed.pendingWebVersion === 'string' && parsed.pendingWebVersion.trim()
            ? parsed.pendingWebVersion.trim()
            : null,
        pendingTitle:
          typeof parsed.pendingTitle === 'string' && parsed.pendingTitle.trim()
            ? parsed.pendingTitle.trim()
            : null,
        pendingNotes:
          typeof parsed.pendingNotes === 'string' && parsed.pendingNotes.trim()
            ? parsed.pendingNotes.trim()
            : null,
        detectedAt: typeof parsed.detectedAt === 'string' ? parsed.detectedAt : null,
        previewRooms: Array.isArray(parsed.previewRooms)
          ? Array.from(
              new Set(
                parsed.previewRooms
                  .filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
                  .map((r) => r.trim().toUpperCase())
              )
            )
          : [],
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 30) : initial.history,
      };
      return loaded;
    }
  } catch {
    // Fall back to fresh initial pending update state
  }
  return initial;
}

let serverUpdateState: ServerUpdateState = loadServerUpdateState();

function saveServerUpdateState(): void {
  try {
    fs.writeFileSync(UPDATE_STATE_PATH, JSON.stringify(serverUpdateState, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist update state file:', err);
  }
}

function syncPendingUpdateWithActiveBuild(): void {
  const activeBuildId = getActiveAppBuildId();
  if (
    activeBuildId !== serverUpdateState.publishedBuildId &&
    serverUpdateState.pendingBuildId !== activeBuildId &&
    serverUpdateState.publishedWebVersion !== CURRENT_APP_WEB_VERSION
  ) {
    serverUpdateState.pendingBuildId = activeBuildId;
    serverUpdateState.pendingWebVersion = CURRENT_APP_WEB_VERSION;
    serverUpdateState.pendingTitle =
      serverUpdateState.pendingTitle || `v${CURRENT_APP_WEB_VERSION} · New Game Update Ready`;
    serverUpdateState.pendingNotes = serverUpdateState.pendingNotes || defaultPendingNotes();
    serverUpdateState.detectedAt = new Date().toISOString();
    saveServerUpdateState();
  }
}

// Persist initial pending update state if missing so owner sees it right away in Admin Panel
syncPendingUpdateWithActiveBuild();
if (!fs.existsSync(UPDATE_STATE_PATH)) {
  saveServerUpdateState();
}

function serializeUpdateState() {
  return {
    activeBuildId: getActiveAppBuildId(),
    publishedBuildId: serverUpdateState.publishedBuildId,
    publishedWebVersion: serverUpdateState.publishedWebVersion,
    publishedAt: serverUpdateState.publishedAt,
    publishedBy: serverUpdateState.publishedBy,
    pendingBuildId: serverUpdateState.pendingBuildId,
    pendingWebVersion: serverUpdateState.pendingWebVersion,
    pendingTitle: serverUpdateState.pendingTitle,
    pendingNotes: serverUpdateState.pendingNotes,
    detectedAt: serverUpdateState.detectedAt,
    previewRooms: serverUpdateState.previewRooms,
    history: serverUpdateState.history.slice(0, 20),
  };
}

function isOwnerUsername(name: string | null | undefined): boolean {
  return (name ?? '').trim().toLowerCase() === OWNER_USERNAME;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_REPORTS_PER_WINDOW = 12;
const REPORT_WINDOW_MS = 15 * 60 * 1000;
const MAX_USERNAME_CLAIMS_PER_WINDOW = 20;
const USERNAME_WINDOW_MS = 10 * 60 * 1000;
const MAX_CLOTHES_SUBMISSIONS_PER_WINDOW = 10;
const CLOTHES_WINDOW_MS = 10 * 60 * 1000;
const MAX_ACCOUNT_ATTEMPTS_PER_WINDOW = 16;
const ACCOUNT_WINDOW_MS = 10 * 60 * 1000;

const ALLOWED_ACTIONS = new Set([
  'add-100',
  'add-1000',
  'add-10000',
  'add-50000',
  'add-100000',
  'add-tips-500',
  'max-tips',
  'double-money',
  'custom-cash',
  'add-credits',
  'reset-money',
  'mega-jackpot',
  'max-stock',
  'infinite-stock',
  'restock-item',
  'jump-shift',
  'skip-time',
  'extend-shift',
  'finish-shift-goal',
  'set-noon',
  'set-sunset',
  'set-rush',
  'set-night',
  'set-weather-sunny',
  'set-weather-cloudy',
  'set-weather-rainy',
  'cycle-weather',
  'complete-shift',
  'spawn-customer',
  'spawn-online',
  'party-rush',
  'mega-rush',
  'serve-all',
  'serve-ticket',
  'accept-ticket',
  'cancel-ticket',
  'clear-orders',
  'clean-burnt',
  'instant-cook',
  'auto-clean-kitchen',
  'max-rating',
  'add-streak-25',
  'complete-challenge',
  'roll-challenge',
  'toggle-online-pause',
  'hire-all-workers',
  'fire-all-workers',
  'hire-worker',
  'fire-worker',
  'toggle-godmode',
  'toggle-auto-serve',
  'toggle-freeze-clock',
  'toggle-speed',
  'toggle-super-speed',
  'toggle-super-jump',
  'toggle-bright-lights',
  'toggle-neon-overdrive',
  'toggle-wide-fov',
  'toggle-fly',
  'toggle-noclip',
  'toggle-afk',
  'toggle-freecam',
  'toggle-infinite-supplies',
  'toggle-double-payout',
  'toggle-turbo-kitchen',
  'toggle-unlimited-shift',
  'spawn-vip-guest',
  'spawn-sheru-bhai',
  'refill-patience',
  'clear-missed',
  'set-latenight',
  'spawn-car',
  'clear-hands',
  'give-self-item',
  'serve-walkins',
  'dispatch-online',
  'freeze-all-players',
  'unfreeze-all-players',
  'fly-all-players',
  'bring-all-players',
  'send-all-plaza',
  'unmute-all-players',
  'kick-all-players',
  'clear-chat',
  'broadcast',
  'clear-broadcast',
  'start-event',
  'kick-player',
  'ban-player',
  'unban-player',
  'player-fly',
  'player-speed',
  'player-noclip',
  'player-freeze',
  'player-mute',
  'tp-to-player',
  'bring-player',
  'give-player-tray',
  'give-player-item',
  'give-player-cash',
  'give-player-credits',
  'give-all-credits',
  'tp-counter',
  'tp-grill',
  'tp-fryer',
  'tp-prep',
  'tp-drinks',
  'tp-storage',
  'tp-loft',
  'tp-bathroom',
  'tp-plaza',
  'tp-street',
  'tp-roof',
  'grant-staff-admin',
  'revoke-staff-admin',
  'omni-toggle',
  'toggle-freeze-customers',
  'toggle-infinite-patience',
  'toggle-weather-lock',
  'toggle-party-lights',
  'toggle-low-gravity',
  'set-speed-mult',
  'set-clock-hour',
  'seat-all-guests',
  'clear-guests',
  'reset-equipment',
  'spawn-car-convoy',
  'unlock-all-badges',
  'boost-career-stats',
  'boost-daily-streak',
  'skip-tutorial',
  'max-everything',
  'reset-career',
  'global-abuse',
]);

const STAFF_ADMIN_ALLOWED_ACTIONS = new Set([
  'add-100',
  'max-stock',
  'instant-cook',
  'clean-burnt',
  'spawn-customer',
  'cycle-weather',
  'toggle-fly',
  'toggle-speed',
  'toggle-bright-lights',
  'tp-counter',
  'tp-grill',
  'tp-plaza',
]);

const ALLOWED_CATEGORIES = new Set<ReportCategory>([
  'bug',
  'lag',
  'map',
  'orders',
  'other',
]);

const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const reportAttempts = new Map<string, { count: number; resetAt: number }>();
const usernameAttempts = new Map<string, { count: number; resetAt: number }>();
const leaderboardAttempts = new Map<string, { count: number; resetAt: number }>();
const customClothesAttempts = new Map<string, { count: number; resetAt: number }>();
const accountAttempts = new Map<string, { count: number; resetAt: number }>();
let claimInProgress = false;

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

const DEFAULT_OWNER_CREDENTIAL: StoredAdminCredential = {
  salt: '87b97d3519250b92f9bba19188f1b0d7',
  hash: '2709c78b56b8a86cd85b5661961856d864d1482575598e82199cb23e0a40396f17d3d76701d4ccbd13669fd17ca8aea6e9ab9137b839263adeec59418fe0989a',
  createdAt: '2026-11-24T12:29:27.857Z',
};

function loadClaimedCredential(): StoredAdminCredential {
  try {
    if (fs.existsSync(ADMIN_CRED_PATH)) {
      const raw = fs.readFileSync(ADMIN_CRED_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
      if (
        typeof parsed.salt === 'string' &&
        typeof parsed.hash === 'string' &&
        parsed.salt.length >= 16 &&
        parsed.hash.length >= 64
      ) {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt:
            typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall back to pre-configured salted scrypt owner hash
  }
  return DEFAULT_OWNER_CREDENTIAL;
}

let cachedClaim: StoredAdminCredential | null = loadClaimedCredential();

function getAdminMode(): AdminMode {
  if (cachedClaim) return 'claimed';
  if (getEnvPasscode().length > 0) return 'env-locked';
  return 'unclaimed';
}

function hashPasscode(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
}

function safeEqualHexOrUtf8(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyOwnerPassword(candidate: string): boolean {
  if (cachedClaim) {
    const candidateHash = hashPasscode(candidate, cachedClaim.salt);
    const storedHash = Buffer.from(cachedClaim.hash, 'hex');
    return safeEqualHexOrUtf8(candidateHash, storedHash);
  }
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return safeEqualHexOrUtf8(a, b);
  }
  return false;
}

function signBearerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner-admin',
      jti: crypto.randomBytes(12).toString('hex'),
      exp: expiresAt,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyBearerToken(token: string | undefined): { valid: boolean; jti?: string } {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (!safeEqualHexOrUtf8(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      exp?: number;
    };
    if (decoded.role !== 'owner-admin' || typeof decoded.exp !== 'number') {
      return { valid: false };
    }
    if (Date.now() > decoded.exp) {
      return { valid: false };
    }
    if (decoded.jti && revokedTokens.has(decoded.jti)) {
      return { valid: false };
    }
    return { valid: true, jti: decoded.jti };
  } catch {
    return { valid: false };
  }
}

function signStaffAdminToken(key: string, clientId: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'staff-admin',
      key,
      cid: clientId,
      jti: crypto.randomBytes(12).toString('hex'),
      exp: expiresAt,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyStaffAdminToken(token: string | undefined): {
  valid: boolean;
  key?: string;
  clientId?: string;
} {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (!safeEqualHexOrUtf8(Buffer.from(sig), Buffer.from(expectedSig))) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      key?: string;
      cid?: string;
      jti?: string;
      exp?: number;
    };
    if (
      decoded.role !== 'staff-admin' ||
      typeof decoded.key !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return { valid: false };
    }
    if (Date.now() > decoded.exp) return { valid: false };
    if (decoded.jti && revokedTokens.has(decoded.jti)) return { valid: false };
    if (!staffAdminsByKey.has(decoded.key)) return { valid: false };
    return { valid: true, key: decoded.key, clientId: decoded.cid };
  } catch {
    return { valid: false };
  }
}

function signPlayerAccountToken(
  key: string,
  username: string
): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'player-account',
      key,
      username,
      jti: crypto.randomBytes(12).toString('hex'),
      exp: expiresAt,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyPlayerAccountToken(token: string | undefined): {
  valid: boolean;
  key?: string;
  username?: string;
  jti?: string;
} {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (!safeEqualHexOrUtf8(Buffer.from(sig), Buffer.from(expectedSig))) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      key?: string;
      username?: string;
      jti?: string;
      exp?: number;
    };
    if (
      decoded.role !== 'player-account' ||
      typeof decoded.key !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return { valid: false };
    }
    if (Date.now() > decoded.exp) return { valid: false };
    if (decoded.jti && revokedTokens.has(decoded.jti)) return { valid: false };
    return {
      valid: true,
      key: decoded.key,
      username: typeof decoded.username === 'string' ? decoded.username : undefined,
      jti: decoded.jti,
    };
  } catch {
    return { valid: false };
  }
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(
  bucket: Map<string, { count: number; resetAt: number }>,
  key: string,
  max: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const entry = bucket.get(key);
  if (!entry || now > entry.resetAt) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  const verified = verifyBearerToken(token);
  if (!verified.valid) {
    res.status(401).json({ error: 'Unauthorized: Valid owner admin token required.' });
    return;
  }
  next();
}

function loadReports(): StoredReport[] {
  try {
    if (!fs.existsSync(REPORTS_PATH)) return [];
    const raw = fs.readFileSync(REPORTS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredReport =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.message === 'string' &&
        (item.status === 'open' || item.status === 'fixed')
    );
  } catch {
    return [];
  }
}

function saveReports(reports: StoredReport[]): void {
  try {
    const trimmed = reports.slice(0, 250);
    fs.writeFileSync(REPORTS_PATH, JSON.stringify(trimmed, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist reports file:', err);
  }
}

let cachedReports: StoredReport[] = loadReports();

type CustomClothesStatus = 'pending' | 'approved' | 'rejected';

interface CustomClothesRecord {
  id: string;
  name: string;
  creatorName: string;
  creatorClientId: string;
  imageDataUrl: string;
  baseColor: number;
  status: CustomClothesStatus;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

function sanitizeCustomImageDataUrl(raw: unknown, maxLen = 280_000): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length < 40 || trimmed.length > maxLen) return null;
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeClothesName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

function loadCustomClothes(): CustomClothesRecord[] {
  try {
    if (!fs.existsSync(CUSTOM_CLOTHES_PATH)) return [];
    const raw = fs.readFileSync(CUSTOM_CLOTHES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: CustomClothesRecord[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const id = typeof rec.id === 'string' ? rec.id.trim().slice(0, 48) : '';
      const name = sanitizeClothesName(rec.name);
      const imageDataUrl = sanitizeCustomImageDataUrl(rec.imageDataUrl, 280_000);
      if (!id || name.length < 2 || !imageDataUrl) continue;
      const status: CustomClothesStatus =
        rec.status === 'approved' || rec.status === 'rejected' ? rec.status : 'pending';
      const baseColorNum = Number(rec.baseColor);
      out.push({
        id,
        name,
        creatorName:
          typeof rec.creatorName === 'string' && rec.creatorName.trim()
            ? rec.creatorName.trim().slice(0, 24)
            : 'Chef',
        creatorClientId: normalizeClientId(rec.creatorClientId) ?? 'legacy',
        imageDataUrl,
        baseColor: Number.isFinite(baseColorNum)
          ? Math.max(0, Math.min(0xffffff, Math.round(baseColorNum)))
          : 0x1e293b,
        status,
        reviewNote:
          typeof rec.reviewNote === 'string' && rec.reviewNote.trim()
            ? rec.reviewNote.trim().slice(0, 140)
            : null,
        createdAt:
          typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
        reviewedAt: typeof rec.reviewedAt === 'string' ? rec.reviewedAt : null,
      });
    }
    return out.slice(0, 250);
  } catch {
    return [];
  }
}

function saveCustomClothes(items: CustomClothesRecord[]): void {
  try {
    const trimmed = items.slice(0, 250);
    fs.writeFileSync(CUSTOM_CLOTHES_PATH, JSON.stringify(trimmed, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist custom clothes file:', err);
  }
}

let cachedCustomClothes: CustomClothesRecord[] = loadCustomClothes();

function resolveApprovedCustomClothes(id: unknown): { id: string; imageDataUrl: string } | null {
  if (typeof id !== 'string') return null;
  const cleanId = id.trim();
  if (!cleanId) return null;
  const match = cachedCustomClothes.find((c) => c.id === cleanId && c.status === 'approved');
  if (!match) return null;
  return { id: match.id, imageDataUrl: match.imageDataUrl };
}

type AnnouncementTag = 'plan' | 'event' | 'update' | 'notice';
const ALLOWED_ANNOUNCEMENT_TAGS = new Set<AnnouncementTag>(['plan', 'event', 'update', 'notice']);

interface StoredAnnouncement {
  id: string;
  title: string;
  message: string;
  tag: AnnouncementTag;
  pinned: boolean;
  author: string;
  createdAt: string;
}

function loadAnnouncements(): StoredAnnouncement[] {
  try {
    if (!fs.existsSync(ANNOUNCEMENTS_PATH)) return [];
    const raw = fs.readFileSync(ANNOUNCEMENTS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StoredAnnouncement =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.message === 'string' &&
          item.message.trim().length > 0
      )
      .map((item) => ({
        id: item.id,
        title: typeof item.title === 'string' ? item.title.slice(0, 80) : '',
        message: item.message.slice(0, 600),
        tag: ALLOWED_ANNOUNCEMENT_TAGS.has(item.tag) ? item.tag : 'plan',
        pinned: Boolean(item.pinned),
        author: OWNER_USERNAME,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

function saveAnnouncements(items: StoredAnnouncement[]): void {
  try {
    const trimmed = items.slice(0, 100);
    fs.writeFileSync(ANNOUNCEMENTS_PATH, JSON.stringify(trimmed, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist announcements file:', err);
  }
}

function sortAnnouncements(items: StoredAnnouncement[]): StoredAnnouncement[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

let cachedAnnouncements: StoredAnnouncement[] = loadAnnouncements();

interface StoredUsernameRecord {
  name: string;
  key: string;
  clientId: string;
  lockedAt: string;
}

const usernameByKey = new Map<string, StoredUsernameRecord>();
const usernameByClientId = new Map<string, StoredUsernameRecord>();

function loadClaimedUsernames(): void {
  try {
    if (!fs.existsSync(USERNAMES_PATH)) return;
    const raw = fs.readFileSync(USERNAMES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const item of parsed) {
      if (
        item &&
        typeof item.name === 'string' &&
        typeof item.key === 'string' &&
        typeof item.clientId === 'string' &&
        item.name.trim().length >= 2 &&
        item.clientId.length >= 8
      ) {
        const rec: StoredUsernameRecord = {
          name: item.name.trim().slice(0, 18),
          key: item.name.trim().slice(0, 18).toLowerCase(),
          clientId: item.clientId,
          lockedAt: typeof item.lockedAt === 'string' ? item.lockedAt : new Date().toISOString(),
        };
        if (!usernameByKey.has(rec.key) && !usernameByClientId.has(rec.clientId)) {
          usernameByKey.set(rec.key, rec);
          usernameByClientId.set(rec.clientId, rec);
        }
      }
    }
  } catch {
    // Ignore malformed username cache
  }
}

function saveClaimedUsernames(): void {
  try {
    const records = Array.from(usernameByKey.values());
    fs.writeFileSync(USERNAMES_PATH, JSON.stringify(records, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist usernames file:', err);
  }
}

loadClaimedUsernames();

interface StoredAccountAppearance {
  uniformColor: number;
  pantsColor: number;
  playerRole: string;
  apronStyle: string;
  capStyle: string;
  customClothesId: string | null;
  drawnAvatarFace: string | null;
  drawnAvatarBody: string | null;
}

interface StoredAccountRecord {
  key: string;
  username: string;
  salt: string;
  passwordHash: string;
  profilePicUrl: string | null;
  appearance: StoredAccountAppearance | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
}

const VALID_ACCOUNT_ROLES = new Set([
  'staff',
  'chef',
  'waiter',
  'cashier',
  'barista',
  'fry-cook',
  'delivery',
  'manager',
]);
const VALID_ACCOUNT_APRONS = new Set([
  'role-default',
  'sheru-onyx',
  'sheru-royal-ivory',
  'sheru-crimson-boss',
]);
const VALID_ACCOUNT_CAPS = new Set([
  'role-default',
  'arbish-staff-cap',
  'sheru-crown-cap',
  'sheru-ivory-cap',
  'sheru-gold-visor',
]);

function sanitizeAccountAppearance(raw: unknown): StoredAccountAppearance | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const uColor = Number(obj.uniformColor);
  const pColor = Number(obj.pantsColor);
  const roleStr = typeof obj.playerRole === 'string' ? obj.playerRole.trim() : 'staff';
  const apronStr = typeof obj.apronStyle === 'string' ? obj.apronStyle.trim() : 'role-default';
  const capStr = typeof obj.capStyle === 'string' ? obj.capStyle.trim() : 'role-default';
  const customId =
    typeof obj.customClothesId === 'string' && /^[a-zA-Z0-9_-]{2,48}$/.test(obj.customClothesId.trim())
      ? obj.customClothesId.trim()
      : null;
  const faceUrl = sanitizeCustomImageDataUrl(obj.drawnAvatarFace, 280_000);
  const bodyUrl = sanitizeCustomImageDataUrl(obj.drawnAvatarBody, 280_000);
  return {
    uniformColor:
      Number.isInteger(uColor) && uColor >= 0 && uColor <= 0xffffff ? uColor : 0x09090b,
    pantsColor:
      Number.isInteger(pColor) && pColor >= 0 && pColor <= 0xffffff ? pColor : 0x09090b,
    playerRole: VALID_ACCOUNT_ROLES.has(roleStr) ? roleStr : 'staff',
    apronStyle: VALID_ACCOUNT_APRONS.has(apronStr) ? apronStr : 'role-default',
    capStyle: VALID_ACCOUNT_CAPS.has(capStr) ? capStr : 'role-default',
    customClothesId: customId,
    drawnAvatarFace: faceUrl,
    drawnAvatarBody: bodyUrl,
  };
}

const DEFAULT_OWNER_ACCOUNT: StoredAccountRecord = {
  key: OWNER_USERNAME,
  username: 'Raed020160',
  salt: 'b6e03ab29c5d1671a8fe836a3c08839b',
  passwordHash:
    '4097dc628118e45dcdc572f6f2a8b738d1be2471dc2bb488434bc38cff60cfd5c83b113be7246cf3ff78d4381be57f9aa38d94b1f35d9a16f3671c0e564edc2f',
  profilePicUrl: null,
  appearance: null,
  createdAt: '2026-12-18T10:00:00.000Z',
  updatedAt: '2026-12-18T10:00:00.000Z',
  lastLoginAt: '2026-12-18T10:00:00.000Z',
};

const accountsByKey = new Map<string, StoredAccountRecord>();

function loadAccounts(): void {
  let loadedFromDisk = false;
  try {
    if (fs.existsSync(ACCOUNTS_PATH)) {
      const raw = fs.readFileSync(ACCOUNTS_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (!item || typeof item !== 'object') continue;
          const rec = item as Record<string, unknown>;
          const cleaned = cleanUsernameInput(rec.username);
          if (!cleaned) continue;
          const key = cleaned.toLowerCase();
          if (
            typeof rec.salt !== 'string' ||
            typeof rec.passwordHash !== 'string' ||
            rec.salt.length < 16 ||
            rec.passwordHash.length < 64
          ) {
            continue;
          }
          accountsByKey.set(key, {
            key,
            username: cleaned,
            salt: rec.salt,
            passwordHash: rec.passwordHash,
            profilePicUrl: sanitizeCustomImageDataUrl(rec.profilePicUrl, 280_000),
            appearance: sanitizeAccountAppearance(rec.appearance),
            createdAt:
              typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
            updatedAt:
              typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
            lastLoginAt:
              typeof rec.lastLoginAt === 'string' ? rec.lastLoginAt : new Date().toISOString(),
          });
        }
        loadedFromDisk = true;
      }
    }
  } catch {
    // Ignore malformed accounts store
  }

  if (!accountsByKey.has(OWNER_USERNAME)) {
    accountsByKey.set(OWNER_USERNAME, { ...DEFAULT_OWNER_ACCOUNT });
    if (loadedFromDisk || !fs.existsSync(ACCOUNTS_PATH)) {
      saveAccounts();
    }
  }
}

function saveAccounts(): void {
  try {
    const records = Array.from(accountsByKey.values());
    fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(records, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist accounts file:', err);
  }
}

loadAccounts();

function sanitizePublicAccount(acc: StoredAccountRecord) {
  return {
    username: acc.username,
    profilePicUrl: acc.profilePicUrl,
    appearance: acc.appearance,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
    lastLoginAt: acc.lastLoginAt,
  };
}

function bindAccountUsernameToClient(clientId: string, username: string): StoredUsernameRecord {
  const cleaned = username.trim().slice(0, 18);
  const key = cleaned.toLowerCase();

  const prevForClient = usernameByClientId.get(clientId);
  if (prevForClient && prevForClient.key !== key) {
    usernameByClientId.delete(clientId);
    if (!accountsByKey.has(prevForClient.key) && !isOwnerUsername(prevForClient.key)) {
      usernameByKey.delete(prevForClient.key);
    }
  }

  const prevForKey = usernameByKey.get(key);
  if (prevForKey && prevForKey.clientId !== clientId) {
    usernameByClientId.delete(prevForKey.clientId);
  }

  const rec: StoredUsernameRecord = {
    name: cleaned,
    key,
    clientId,
    lockedAt: new Date().toISOString(),
  };
  usernameByKey.set(key, rec);
  usernameByClientId.set(clientId, rec);
  saveClaimedUsernames();
  return rec;
}

interface StoredStaffAdminRecord {
  key: string;
  displayName: string;
  clientId: string | null;
  grantedBy: string;
  grantedAt: string;
}

const staffAdminsByKey = new Map<string, StoredStaffAdminRecord>();
const staffAdminsByClientId = new Map<string, StoredStaffAdminRecord>();

function loadStaffAdmins(): void {
  try {
    if (!fs.existsSync(STAFF_ADMINS_PATH)) return;
    const raw = fs.readFileSync(STAFF_ADMINS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const cleaned = cleanUsernameInput((item as { displayName?: unknown; key?: unknown }).displayName ?? (item as { key?: unknown }).key);
      if (!cleaned || isOwnerUsername(cleaned)) continue;
      const key = cleaned.toLowerCase();
      const cid = normalizeClientId((item as { clientId?: unknown }).clientId);
      const rec: StoredStaffAdminRecord = {
        key,
        displayName: cleaned,
        clientId: cid,
        grantedBy: OWNER_USERNAME,
        grantedAt:
          typeof (item as { grantedAt?: unknown }).grantedAt === 'string'
            ? (item as { grantedAt: string }).grantedAt
            : new Date().toISOString(),
      };
      staffAdminsByKey.set(key, rec);
      if (cid) staffAdminsByClientId.set(cid, rec);
    }
  } catch {
    // Ignore malformed staff admin list
  }
}

function saveStaffAdmins(): void {
  try {
    const records = Array.from(staffAdminsByKey.values());
    fs.writeFileSync(STAFF_ADMINS_PATH, JSON.stringify(records, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist staff admins file:', err);
  }
}

function resolveStaffAdminForClient(clientId: string | null): StoredStaffAdminRecord | null {
  if (!clientId) return null;
  const locked = usernameByClientId.get(clientId);
  if (locked && isOwnerUsername(locked.name)) return null;

  const byCid = staffAdminsByClientId.get(clientId);
  if (byCid && !isOwnerUsername(byCid.key)) return byCid;

  if (locked) {
    const byKey = staffAdminsByKey.get(locked.key);
    if (byKey) {
      if (!byKey.clientId) {
        byKey.clientId = clientId;
        staffAdminsByClientId.set(clientId, byKey);
        saveStaffAdmins();
      }
      return byKey;
    }
  }
  return null;
}

loadStaffAdmins();

function grantStaffAdminRecord(opts: {
  displayName: string;
  clientId: string | null;
}): StoredStaffAdminRecord {
  const key = opts.displayName.trim().toLowerCase();
  const existing = staffAdminsByKey.get(key);
  const resolvedCid =
    opts.clientId ?? existing?.clientId ?? usernameByKey.get(key)?.clientId ?? null;
  const rec: StoredStaffAdminRecord = {
    key,
    displayName: opts.displayName.trim().slice(0, 18),
    clientId: resolvedCid,
    grantedBy: OWNER_USERNAME,
    grantedAt: existing?.grantedAt ?? new Date().toISOString(),
  };
  staffAdminsByKey.set(key, rec);
  if (resolvedCid) staffAdminsByClientId.set(resolvedCid, rec);
  saveStaffAdmins();

  for (const room of partyRooms.values()) {
    let updated = false;
    for (const peer of room.peers.values()) {
      const peerKey = peer.name.trim().toLowerCase();
      if (
        !peer.isOwner &&
        !isOwnerUsername(peer.name) &&
        ((resolvedCid && peer.clientId === resolvedCid) || peerKey === key)
      ) {
        if (!rec.clientId && peer.clientId) {
          rec.clientId = peer.clientId;
          staffAdminsByClientId.set(peer.clientId, rec);
          saveStaffAdmins();
        }
        peer.isStaffAdmin = true;
        updated = true;
        const signed = signStaffAdminToken(rec.key, peer.clientId);
        deliverToPeer(peer, {
          type: 'staff-admin:status',
          granted: true,
          token: signed.token,
          toast: `${OWNER_USERNAME} granted you the Staff Admin Panel!`,
        });
      }
    }
    if (updated) broadcastRoster(room);
  }
  return rec;
}

function revokeStaffAdminRecord(rawKey: string, clientId: string | null): boolean {
  const key = rawKey.trim().toLowerCase();
  const recByKey = key ? staffAdminsByKey.get(key) : undefined;
  const recByCid = clientId ? staffAdminsByClientId.get(clientId) : undefined;
  const rec = recByKey ?? recByCid;
  if (!rec && !key && !clientId) return false;

  const targetKey = rec?.key ?? key;
  const targetCid = rec?.clientId ?? clientId;
  let removed = false;
  if (targetKey && staffAdminsByKey.delete(targetKey)) removed = true;
  if (targetCid && staffAdminsByClientId.delete(targetCid)) removed = true;
  if (removed) saveStaffAdmins();

  for (const room of partyRooms.values()) {
    let updated = false;
    for (const peer of room.peers.values()) {
      const peerKey = peer.name.trim().toLowerCase();
      if (
        (targetCid && peer.clientId === targetCid) ||
        (targetKey && peerKey === targetKey)
      ) {
        if (peer.isStaffAdmin) {
          peer.isStaffAdmin = false;
          updated = true;
        }
        deliverToPeer(peer, {
          type: 'staff-admin:status',
          granted: false,
          token: null,
          toast: `Your Staff Admin access was revoked by ${OWNER_USERNAME}.`,
        });
      }
    }
    if (updated) broadcastRoster(room);
  }
  return removed;
}

function normalizeClientId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(trimmed)) return null;
  return trimmed;
}

function cleanUsernameInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\r\n\t<>"'`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  if (cleaned.length < 2) return null;
  return cleaned;
}

function checkUsernameAvailability(
  rawName: unknown,
  clientId: string | null,
  isVerifiedOwner = false
): {
  available: boolean;
  cleaned: string | null;
  isOwnerReserved?: boolean;
  isOwner?: boolean;
  taken?: boolean;
  invalid?: boolean;
  reason?: string;
} {
  const cleaned = cleanUsernameInput(rawName);
  if (!cleaned) {
    return {
      available: false,
      cleaned: null,
      invalid: true,
      reason: 'Username must be at least 2 characters.',
    };
  }
  const key = cleaned.toLowerCase();

  if (isOwnerUsername(key)) {
    const existingOwnerRec = usernameByKey.get(OWNER_USERNAME);
    const ownsThisRecord = Boolean(clientId && existingOwnerRec?.clientId === clientId);
    if (!isVerifiedOwner && !ownsThisRecord) {
      return {
        available: false,
        cleaned,
        isOwnerReserved: true,
        reason: 'This username is reserved exclusively for the owner (raed020160).',
      };
    }
    return { available: true, cleaned: OWNER_USERNAME, isOwner: true };
  }

  const existingByName = usernameByKey.get(key);
  if (existingByName && existingByName.clientId !== clientId) {
    return {
      available: false,
      cleaned,
      taken: true,
      reason: 'That username is already taken by another player.',
    };
  }

  if (accountsByKey.has(key) && (!existingByName || existingByName.clientId !== clientId)) {
    return {
      available: false,
      cleaned,
      taken: true,
      reason: 'That username belongs to a registered account. Sign in with its password to play with it.',
    };
  }

  for (const room of partyRooms.values()) {
    for (const peer of room.peers.values()) {
      if (peer.clientId !== clientId && peer.name.trim().toLowerCase() === key) {
        return {
          available: false,
          cleaned,
          taken: true,
          reason: 'That username is currently in use by an active player.',
        };
      }
    }
  }

  return { available: true, cleaned };
}

function claimOwnerUsernameForClient(clientId: string): StoredUsernameRecord {
  const prevForClient = usernameByClientId.get(clientId);
  if (prevForClient && prevForClient.key !== OWNER_USERNAME) {
    usernameByKey.delete(prevForClient.key);
    usernameByClientId.delete(clientId);
  }
  const prevOwner = usernameByKey.get(OWNER_USERNAME);
  if (prevOwner && prevOwner.clientId !== clientId) {
    usernameByClientId.delete(prevOwner.clientId);
  }
  const record: StoredUsernameRecord = {
    name: OWNER_USERNAME,
    key: OWNER_USERNAME,
    clientId,
    lockedAt: new Date().toISOString(),
  };
  usernameByKey.set(OWNER_USERNAME, record);
  usernameByClientId.set(clientId, record);
  saveClaimedUsernames();
  return record;
}

function claimUsernameForClient(
  clientId: string,
  rawName: unknown,
  isVerifiedOwner = false
):
  | { ok: true; record: StoredUsernameRecord }
  | { ok: false; status: number; error: string; lockedUsername?: string } {
  const existingForClient = usernameByClientId.get(clientId);
  const cleaned = cleanUsernameInput(rawName);
  if (!cleaned) {
    if (existingForClient) {
      return { ok: true, record: existingForClient };
    }
    return { ok: false, status: 400, error: 'Username must be at least 2 characters.' };
  }

  const key = cleaned.toLowerCase();

  if (isOwnerUsername(key)) {
    const existingOwnerRec = usernameByKey.get(OWNER_USERNAME);
    const alreadyOwnedByClient = existingOwnerRec?.clientId === clientId;
    if (!isVerifiedOwner && !alreadyOwnedByClient) {
      return {
        ok: false,
        status: 403,
        error: 'The username "raed020160" belongs exclusively to the game owner.',
      };
    }
    return { ok: true, record: claimOwnerUsernameForClient(clientId) };
  }

  if (existingForClient) {
    if (existingForClient.key === key) {
      return { ok: true, record: existingForClient };
    }
    return {
      ok: false,
      status: 409,
      error: `Username is locked as "${existingForClient.name}" and cannot be changed.`,
      lockedUsername: existingForClient.name,
    };
  }

  const ownerOfName = usernameByKey.get(key);
  if (ownerOfName && ownerOfName.clientId !== clientId) {
    return {
      ok: false,
      status: 409,
      error: 'That username is already taken by another player.',
    };
  }

  if (accountsByKey.has(key) && (!ownerOfName || ownerOfName.clientId !== clientId)) {
    return {
      ok: false,
      status: 409,
      error: 'That username belongs to a registered account. Sign in with its password to play with it.',
    };
  }

  for (const room of partyRooms.values()) {
    for (const peer of room.peers.values()) {
      if (peer.clientId !== clientId && peer.name.trim().toLowerCase() === key) {
        return {
          ok: false,
          status: 409,
          error: 'That username is already in use by an active player.',
        };
      }
    }
  }

  const record: StoredUsernameRecord = {
    name: cleaned,
    key,
    clientId,
    lockedAt: new Date().toISOString(),
  };
  usernameByKey.set(key, record);
  usernameByClientId.set(clientId, record);
  saveClaimedUsernames();
  return { ok: true, record };
}

type LeaderboardSortKey = 'shift' | 'burgers' | 'money';
type CareerBadgeId =
  | 'first-ticket'
  | 'counter-rookie'
  | 'fryer-apprentice'
  | 'rush-regular'
  | 'sauce-alchemist'
  | 'grill-master'
  | 'app-courier-ace'
  | 'naseem-favorite'
  | 'twin-station-pro'
  | 'late-night-legend'
  | 'velvet-lounge-captain'
  | 'arbish-grandmaster'
  | 'makkah-plaza-icon'
  | 'boulevard-tycoon'
  | 'midnight-sovereign'
  | 'royal-chef-supreme'
  | 'immortal-flame'
  | 'eternal-arbish-mythic'
  | 'burger-specialist'
  | 'patty-architect'
  | 'streak-spark'
  | 'streak-inferno'
  | 'riyal-rainmaker'
  | 'naseem-mogul'
  | 'golden-register'
  | 'dedicated-crew'
  | 'shift-veteran'
  | 'quarter-century-shift'
  | 'challenge-crusher'
  | 'seven-day-regular'
  | 'spotless-sweep'
  | 'footprint-tracker'
  | 'dining-room-keeper'
  | 'hygiene-grandmaster';

interface StoredLeaderboardRecord {
  clientId: string;
  playerName: string;
  highestShiftReached: number;
  totalBurgersServed: number;
  totalBurgersGrilled: number;
  totalMoneyEarned: number;
  totalOrdersServed: number;
  highestShiftScore: number;
  highestStreak: number;
  shiftsCompleted: number;
  challengesCompleted: number;
  dailyMissionsCompleted: number;
  unlockedBadgesCount: number;
  credits: number;
  dailyStreak: number;
  bestDailyStreak: number;
  totalCleanups: number;
  updatedAt: string;
}

const BADGE_ORDER_THRESHOLDS: Array<{ id: CareerBadgeId; orders: number }> = [
  { id: 'eternal-arbish-mythic', orders: 6000 },
  { id: 'immortal-flame', orders: 4000 },
  { id: 'royal-chef-supreme', orders: 2500 },
  { id: 'midnight-sovereign', orders: 1750 },
  { id: 'boulevard-tycoon', orders: 1200 },
  { id: 'makkah-plaza-icon', orders: 850 },
  { id: 'arbish-grandmaster', orders: 600 },
  { id: 'velvet-lounge-captain', orders: 450 },
  { id: 'late-night-legend', orders: 300 },
  { id: 'twin-station-pro', orders: 220 },
  { id: 'naseem-favorite', orders: 150 },
  { id: 'app-courier-ace', orders: 110 },
  { id: 'grill-master', orders: 75 },
  { id: 'sauce-alchemist', orders: 45 },
  { id: 'rush-regular', orders: 25 },
  { id: 'fryer-apprentice', orders: 12 },
  { id: 'counter-rookie', orders: 5 },
  { id: 'first-ticket', orders: 1 },
];

function deriveHighestBadgeId(totalOrdersServed: number): CareerBadgeId | null {
  for (const tier of BADGE_ORDER_THRESHOLDS) {
    if (totalOrdersServed >= tier.orders) return tier.id;
  }
  return null;
}

const leaderboardByClientId = new Map<string, StoredLeaderboardRecord>();

function clampInt(raw: unknown, min: number, max: number, fallback = min): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampMoney(raw: unknown, max = 100_000_000): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(max, Number(n.toFixed(2))));
}

function loadLeaderboard(): void {
  try {
    if (!fs.existsSync(LEADERBOARD_PATH)) return;
    const raw = fs.readFileSync(LEADERBOARD_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    let purgedOwner = false;
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const clientId = normalizeClientId((item as { clientId?: unknown }).clientId);
      const cleanedName = cleanUsernameInput((item as { playerName?: unknown }).playerName);
      if (!clientId || !cleanedName) continue;
      const lockedName = usernameByClientId.get(clientId)?.name;
      if (isOwnerUsername(cleanedName) || isOwnerUsername(lockedName)) {
        purgedOwner = true;
        continue;
      }
      const rec: StoredLeaderboardRecord = {
        clientId,
        playerName: cleanedName,
        highestShiftReached: clampInt((item as { highestShiftReached?: unknown }).highestShiftReached, 1, 1_000_000, 1),
        totalBurgersServed: clampInt((item as { totalBurgersServed?: unknown }).totalBurgersServed, 0, 1_000_000, 0),
        totalBurgersGrilled: clampInt((item as { totalBurgersGrilled?: unknown }).totalBurgersGrilled, 0, 1_000_000, 0),
        totalMoneyEarned: clampMoney((item as { totalMoneyEarned?: unknown }).totalMoneyEarned),
        totalOrdersServed: clampInt((item as { totalOrdersServed?: unknown }).totalOrdersServed, 0, 1_000_000, 0),
        highestShiftScore: clampMoney((item as { highestShiftScore?: unknown }).highestShiftScore, 10_000_000),
        highestStreak: clampInt((item as { highestStreak?: unknown }).highestStreak, 0, 10_000, 0),
        shiftsCompleted: clampInt((item as { shiftsCompleted?: unknown }).shiftsCompleted, 0, 100_000, 0),
        challengesCompleted: clampInt((item as { challengesCompleted?: unknown }).challengesCompleted, 0, 100_000, 0),
        dailyMissionsCompleted: clampInt((item as { dailyMissionsCompleted?: unknown }).dailyMissionsCompleted, 0, 100_000, 0),
        unlockedBadgesCount: clampInt((item as { unlockedBadgesCount?: unknown }).unlockedBadgesCount, 0, 100, 0),
        credits: clampInt((item as { credits?: unknown }).credits, 0, 10_000_000, 0),
        dailyStreak: clampInt((item as { dailyStreak?: unknown }).dailyStreak, 0, 10_000, 0),
        bestDailyStreak: clampInt((item as { bestDailyStreak?: unknown }).bestDailyStreak, 0, 10_000, 0),
        totalCleanups: clampInt((item as { totalCleanups?: unknown }).totalCleanups, 0, 1_000_000, 0),
        updatedAt:
          typeof (item as { updatedAt?: unknown }).updatedAt === 'string'
            ? (item as { updatedAt: string }).updatedAt
            : new Date().toISOString(),
      };
      leaderboardByClientId.set(clientId, rec);
    }
    if (purgedOwner) {
      saveLeaderboard();
    }
  } catch {
    // Ignore malformed leaderboard cache
  }
}

function saveLeaderboard(): void {
  try {
    const records = Array.from(leaderboardByClientId.values()).slice(0, 500);
    fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(records, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn('Could not persist leaderboard file:', err);
  }
}

function sortLeaderboardRecords(records: StoredLeaderboardRecord[], sort: LeaderboardSortKey): StoredLeaderboardRecord[] {
  const copy = [...records];
  copy.sort((a, b) => {
    if (sort === 'shift') {
      if (b.highestShiftReached !== a.highestShiftReached) {
        return b.highestShiftReached - a.highestShiftReached;
      }
      if (b.shiftsCompleted !== a.shiftsCompleted) {
        return b.shiftsCompleted - a.shiftsCompleted;
      }
      return b.totalMoneyEarned - a.totalMoneyEarned;
    }
    if (sort === 'burgers') {
      if (b.totalBurgersServed !== a.totalBurgersServed) {
        return b.totalBurgersServed - a.totalBurgersServed;
      }
      if (b.totalOrdersServed !== a.totalOrdersServed) {
        return b.totalOrdersServed - a.totalOrdersServed;
      }
      return b.totalMoneyEarned - a.totalMoneyEarned;
    }
    if (b.totalMoneyEarned !== a.totalMoneyEarned) {
      return b.totalMoneyEarned - a.totalMoneyEarned;
    }
    if (b.highestShiftScore !== a.highestShiftScore) {
      return b.highestShiftScore - a.highestShiftScore;
    }
    return b.totalBurgersServed - a.totalBurgersServed;
  });
  return copy;
}

function serializeLeaderboardEntry(
  rec: StoredLeaderboardRecord,
  rank: number,
  requesterClientId: string | null
) {
  return {
    rank,
    playerName: rec.playerName,
    isOwner: isOwnerUsername(rec.playerName),
    isSelf: Boolean(requesterClientId && rec.clientId === requesterClientId),
    highestShiftReached: rec.highestShiftReached,
    totalBurgersServed: rec.totalBurgersServed,
    totalBurgersGrilled: rec.totalBurgersGrilled ?? 0,
    totalMoneyEarned: rec.totalMoneyEarned,
    totalOrdersServed: rec.totalOrdersServed,
    highestShiftScore: rec.highestShiftScore,
    highestStreak: rec.highestStreak,
    shiftsCompleted: rec.shiftsCompleted,
    challengesCompleted: rec.challengesCompleted ?? 0,
    dailyMissionsCompleted: rec.dailyMissionsCompleted ?? 0,
    unlockedBadgesCount: rec.unlockedBadgesCount ?? 0,
    credits: rec.credits ?? 0,
    dailyStreak: rec.dailyStreak ?? 0,
    bestDailyStreak: rec.bestDailyStreak ?? 0,
    totalCleanups: rec.totalCleanups ?? 0,
    highestBadgeId: deriveHighestBadgeId(rec.totalOrdersServed),
    updatedAt: rec.updatedAt,
  };
}

loadLeaderboard();

const aiCoachAttempts = new Map<string, { count: number; resetAt: number }>();
const aiAvatarReviewAttempts = new Map<string, { count: number; resetAt: number }>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrlBase64(dataUrl: string): {
  mime_type: 'image/png' | 'image/jpeg' | 'image/webp';
  data: string;
} | null {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  const mime = match[1] as 'image/png' | 'image/jpeg' | 'image/webp';
  return { mime_type: mime, data: match[2] };
}

async function inspectAvatarWithGeminiAi(opts: {
  kind: 'custom-clothes' | 'drawn-avatar';
  name?: string;
  creatorName?: string;
  images: Array<{ label: string; dataUrl: string }>;
}): Promise<{ approved: boolean; reason: string }> {
  const ai = getGeminiClient();

  const inputBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  for (const img of opts.images) {
    const parsed = parseDataUrlBase64(img.dataUrl);
    if (!parsed) {
      throw new Error(`Invalid image encoding for ${img.label}.`);
    }
    inputBlocks.push({
      type: 'image',
      mime_type: parsed.mime_type,
      data: parsed.data,
    });
  }

  const contextLines = [
    `Submission type: ${opts.kind === 'custom-clothes' ? 'Custom 3D Character Outfit / Shirt' : 'Player-Drawn 3D Avatar (Face & Outfit)'}`,
    opts.name ? `Submitted outfit name: "${opts.name}"` : '',
    opts.creatorName ? `Creator nickname: "${opts.creatorName}"` : '',
    `Image labels in order: ${opts.images.map((i) => i.label).join(', ')}`,
    'Decide whether to approve this design for all players in the family-friendly 3D restaurant game.',
  ]
    .filter(Boolean)
    .join('\n');

  inputBlocks.push({ type: 'text', text: contextLines });

  const systemInstruction = [
    'You are the automated AI Avatar & Outfit Inspector for "My Shift at Arbish Bites", a family-friendly 3D smash-burger restaurant game.',
    'Review the submitted image(s) and optional title carefully.',
    'REJECT (approved: false) ONLY if any image or title contains:',
    '- Nudity, sexually explicit content, or suggestive body imagery',
    '- Hate symbols, extremist emblems, slurs, profanity, or harassment',
    '- Graphic violence, blood, or gore',
    '- Real-world personal contact info/doxxing or spam QR scams',
    '- Completely corrupted/unreadable artifacts that are not usable',
    'APPROVE (approved: true) creative, fun, cartoon, drawn, or photo-based outfits, shirts, hoodies, uniforms, cute faces, sunglasses, doodles, memes that are family-friendly, and solid/minimal designs.',
    'Keep "reason" concise and helpful (4 to 14 words, plain text, no markdown).',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: inputBlocks,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          approved: {
            type: 'boolean',
            description: 'True if appropriate and approved for players to wear; false if unsafe or invalid.',
          },
          reason: {
            type: 'string',
            description: 'Short 4-14 word plain-language explanation of the approval decision.',
          },
        },
        required: ['approved', 'reason'],
      },
    },
    store: false,
  });

  const rawText = (interaction.output_text ?? '').trim();
  if (!rawText) {
    throw new Error('AI Avatar Inspector returned an empty response.');
  }

  let parsedJson: { approved?: unknown; reason?: unknown } | null = null;
  try {
    parsedJson = JSON.parse(rawText) as { approved?: unknown; reason?: unknown };
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      parsedJson = JSON.parse(match[0]) as { approved?: unknown; reason?: unknown };
    }
  }

  if (!parsedJson || typeof parsedJson.approved !== 'boolean') {
    throw new Error('AI Avatar Inspector returned an unexpected response format.');
  }

  const rawReason =
    typeof parsedJson.reason === 'string' && parsedJson.reason.trim()
      ? parsedJson.reason.replace(/[\u0000-\u001F\u007F]/g, '').trim()
      : parsedJson.approved
        ? 'Safe, family-friendly avatar design approved'
        : 'Flagged for violating community safety rules';

  return {
    approved: parsedJson.approved,
    reason: rawReason.slice(0, 120),
  };
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32Buffer(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildMacIcnsFromPng512(png512: Buffer | null): Buffer {
  const isPng =
    png512 !== null &&
    png512.length > 24 &&
    png512[0] === 0x89 &&
    png512[1] === 0x50 &&
    png512[2] === 0x4e &&
    png512[3] === 0x47;

  if (!isPng || !png512) {
    const emptyHeader = Buffer.alloc(8);
    emptyHeader.write('icns', 0, 'ascii');
    emptyHeader.writeUInt32BE(8, 4);
    return emptyHeader;
  }

  // Wrap 512x512 PNG payload inside Apple 'ic09' chunk (native PNG-in-ICNS since macOS 10.5)
  const chunkLen = 8 + png512.length;
  const totalLen = 8 + chunkLen;
  const out = Buffer.allocUnsafe(totalLen);
  out.write('icns', 0, 'ascii');
  out.writeUInt32BE(totalLen, 4);
  out.write('ic09', 8, 'ascii');
  out.writeUInt32BE(chunkLen, 12);
  png512.copy(out, 16);
  return out;
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);
  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return { dosTime, dosDate };
}

function buildStoreZipArchive(entries: Array<{ name: string; data: Buffer; mode: number }>): Buffer {
  const { dosTime, dosDate } = getDosDateTime(new Date());
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const data = entry.data;
    const size = data.length;
    const crc = size > 0 ? crc32Buffer(data) : 0;

    const localHeader = Buffer.allocUnsafe(30 + nameBuf.length);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(size, 18);
    localHeader.writeUInt32LE(size, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);
    nameBuf.copy(localHeader, 30);

    localParts.push(localHeader);
    if (size > 0) {
      localParts.push(data);
    }

    const centralHeader = Buffer.allocUnsafe(46 + nameBuf.length);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(0x0314, 4); // UNIX + v2.0
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(size, 20);
    centralHeader.writeUInt32LE(size, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE((entry.mode << 16) >>> 0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    nameBuf.copy(centralHeader, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.allocUnsafe(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api/custom-clothes', express.json({ limit: '512kb' }));
  app.use('/api/ai/review-avatar', express.json({ limit: '512kb' }));
  app.use('/api/party/join', express.json({ limit: '768kb' }));
  app.use('/api/party/sync', express.json({ limit: '768kb' }));
  app.use(express.json({ limit: '128kb' }));
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      const e = err as { type?: string; status?: number } | null;
      if (e && (e.type === 'entity.too.large' || e.status === 413)) {
        if (req.path.startsWith('/api/')) {
          res.status(413).json({
            ok: false,
            error: 'Uploaded image or request payload is too large. Please use a smaller image.',
          });
          return;
        }
      }
      next(err);
    }
  );

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/coach', async (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const bucket = aiCoachAttempts.get(ip);
    if (!bucket || now > bucket.resetAt) {
      aiCoachAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    } else if (bucket.count >= 25) {
      res.status(429).json({
        error: 'Too many AI Coach requests right now. Please wait a few seconds and try again.',
      });
      return;
    } else {
      bucket.count += 1;
    }

    const lang = req.body?.lang === 'ar' ? 'ar' : 'en';
    const rawQuestion =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 400) : '';
    const snapshot =
      req.body?.snapshot && typeof req.body.snapshot === 'object'
        ? (req.body.snapshot as Record<string, unknown>)
        : null;
    const rawHistory: unknown[] = Array.isArray(req.body?.history)
      ? (req.body.history as unknown[]).slice(-6)
      : [];

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch {
      res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets yet.',
      });
      return;
    }

    const languageRule =
      lang === 'ar'
        ? 'Respond strictly in natural, clear Arabic (steps and headline in Arabic).'
        : 'Respond strictly in clear, concise English.';

    const systemInstruction = [
      'You are the live Shift AI Coach inside the 3D restaurant game "My Shift at Arbish Bites" (a smash burger, crispy chicken, fries, and drinks kitchen in Makkah).',
      languageRule,
      'Your job is to look at the player’s live kitchen snapshot and/or question and tell them EXACTLY what to do next in plain, actionable steps.',
      'Game Stations & Keys: 1=Counter/Register (accept walk-in orders & serve/dispatch), 2=Grill (cook beef patties until READY and toast buns; trash burnt items), 3=Fryer (drop & collect Fries, Chicken Strips, or Sides baskets before burning), 4=Prep Board (stack burger/loaded-fries/sides/sauce/kids meal ingredients and Plate Order), 5=Drinks Fridge (grab Pepsi, Diet Pepsi, Water, Sun Top), 6=Storefront/Parking Exit, 7=Upstairs Loft Dining, 8=Storage/Supplies (B key opens Supply Market). Controls: E=Interact/Pick Up/Serve, Q=Discard/Trash, F=Accept next order, R=Serve/Dispatch, G=Smart Jump, Shift=Sprint.',
      'Recipes: Arbish Classic (Toasted Bun + Seared Patty + Cheese + Lettuce + Top Bun), Double Smash (Toasted Bun + 2x Patty + Cheese + Tomato + Top Bun), Supreme Smash (Toasted Bun + Patty + Cheese + Signature Sauce + Top Bun), Nashville Strips (Chicken Strips + Spicy/Classic Sauce), Chicken Strips (Fry Chicken Basket), Fries (Fry Potato Basket), Brisket Fries (Fries + Patty + Cheese + Maple/Pomegranate Sauce), Nashville Fries (Fries + Chicken Strips + Spicy/Classic Sauce), Arbish Fries (Fries + Chicken Strips + Cheese + Jalapeño), Side Bites (Fry Sides Basket + Jalapeño/Cheese/Mozzarella or Onion Rings), Kids Meals & Combos (follow ticket steps on Prep Board), Drinks (Pepsi/Diet Pepsi/Water/Sun Top at Fridge #5).',
      'Online Delivery Orders: Couriers from HungerStation, Jahez, Keeta, Careem, or Mrsool wait at Counter; Accept ticket, hold matching tray/drink, and Dispatch at Counter.',
      'End of Shift Departure: Whenever shiftDepartureReady is true (quota met or closing time), the player MUST exit out the restaurant front door to the Blue SUV in Parking Bay 2 and press E to board and finish the shift!',
      'Prioritization rules: (1) If shiftDepartureReady is true, tell them to walk out the exit to the Blue SUV and press E. (2) If anything on Grill/Fryer is READY or nearly ready/burning, pick it up immediately so it does not burn! (3) If holding a burnt item, discard with Q. (4) If holding a finished tray/drink matching a taken ticket, serve the guest (Counter or Upstairs Loft) or Dispatch to the online courier. (5) If pending unaccepted tickets exist, accept them (F or Counter). (6) If needed supplies are 0 or <= 2, remind them to press B for Supply Market. (7) Otherwise tell them the exact station and ingredients needed for the lowest-patience active ticket.',
      'Keep headline under 8 words. Provide 1 to 3 short, direct steps. Set recommendedStation to the single best station id from [counter, grill, fryer, prep, drinks, storefront, loft, storage, none].',
    ].join('\n');

    const safeHistory = rawHistory
      .filter(
        (m: unknown): m is { role: string; text: string } =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as { role?: unknown }).role === 'string' &&
          typeof (m as { text?: unknown }).text === 'string'
      )
      .map(
        (m: { role: string; text: string }) =>
          `${m.role === 'user' ? 'Player' : 'Coach'}: ${m.text.slice(0, 240)}`
      )
      .join('\n');

    const promptParts = [
      snapshot ? `LIVE_KITCHEN_STATE:\n${JSON.stringify(snapshot).slice(0, 5500)}` : 'LIVE_KITCHEN_STATE: Unavailable',
      safeHistory ? `RECENT_CHAT:\n${safeHistory}` : '',
      rawQuestion
        ? `PLAYER_QUESTION: ${rawQuestion}`
        : 'PLAYER_QUESTION: What should I do right now based on my live kitchen state?',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptParts,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'Short imperative 3-8 word next step headline.',
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 to 3 clear, specific step-by-step instructions.',
              },
              recommendedStation: {
                type: Type.STRING,
                description:
                  'One of: counter, grill, fryer, prep, drinks, storefront, loft, storage, none',
              },
              urgency: {
                type: Type.STRING,
                description: 'One of: urgent, tip, normal',
              },
            },
            required: ['headline', 'steps', 'recommendedStation', 'urgency'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI Coach.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        headline?: unknown;
        steps?: unknown;
        recommendedStation?: unknown;
        urgency?: unknown;
      };

      const validStations = new Set([
        'counter',
        'grill',
        'fryer',
        'prep',
        'drinks',
        'storefront',
        'loft',
        'storage',
        'none',
      ]);
      const rawStation =
        typeof parsed.recommendedStation === 'string'
          ? parsed.recommendedStation.trim().toLowerCase()
          : 'none';
      const recommendedStation = validStations.has(rawStation) ? rawStation : 'none';
      const rawUrgency =
        typeof parsed.urgency === 'string' ? parsed.urgency.trim().toLowerCase() : 'normal';
      const urgency =
        rawUrgency === 'urgent' || rawUrgency === 'tip' ? rawUrgency : 'normal';
      const headline =
        typeof parsed.headline === 'string' && parsed.headline.trim()
          ? parsed.headline.trim()
          : lang === 'ar'
            ? 'الخطوة التالية'
            : 'Next Shift Action';
      const steps = Array.isArray(parsed.steps)
        ? parsed.steps
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(0, 4)
        : [];

      res.json({
        ok: true,
        advice: {
          headline,
          steps,
          recommendedStation,
          urgency,
          ts: Date.now(),
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const lower = msg.toLowerCase();
      if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
        res.status(403).json({
          error: 'Gemini API key error. Please check your key in Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error: 'AI Coach rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: `AI Coach error: ${msg.slice(0, 180)}`,
      });
    }
  });

  app.get('/api/username/status', (req, res) => {
    const clientId = normalizeClientId(req.query.clientId);
    const tokenValid = verifyBearerToken(extractBearer(req)).valid;
    if (tokenValid && clientId) {
      const ownerRecord = claimOwnerUsernameForClient(clientId);
      res.json({
        locked: true,
        username: ownerRecord.name,
        isOwner: true,
      });
      return;
    }
    if (!clientId) {
      res.json({ locked: false, username: null, isOwner: false });
      return;
    }
    const existing = usernameByClientId.get(clientId);
    if (!existing) {
      res.json({ locked: false, username: null, isOwner: false });
      return;
    }
    res.json({
      locked: true,
      username: existing.name,
      isOwner: isOwnerUsername(existing.name),
    });
  });

  app.get('/api/username/check', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(usernameAttempts, `chk:${ip}`, 90, USERNAME_WINDOW_MS)) {
      res.status(429).json({ available: false, reason: 'Too many checks. Please wait a moment.' });
      return;
    }
    const clientId = normalizeClientId(req.query.clientId);
    const tokenValid = verifyBearerToken(extractBearer(req)).valid;
    const status = checkUsernameAvailability(req.query.username, clientId, tokenValid);
    res.json({
      available: status.available,
      isOwnerReserved: Boolean(status.isOwnerReserved),
      isOwner: Boolean(status.isOwner),
      taken: Boolean(status.taken),
      invalid: Boolean(status.invalid),
      reason: status.reason ?? null,
    });
  });

  app.post('/api/username/claim-owner', requireAdminAuth, (req, res) => {
    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client session ID.' });
      return;
    }
    const record = claimOwnerUsernameForClient(clientId);
    res.json({
      ok: true,
      locked: true,
      username: record.name,
      isOwner: true,
    });
  });

  app.post('/api/username/claim', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(usernameAttempts, ip, MAX_USERNAME_CLAIMS_PER_WINDOW, USERNAME_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many username attempts. Please wait a moment.' });
      return;
    }

    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client session ID.' });
      return;
    }

    const tokenValid = verifyBearerToken(extractBearer(req)).valid;
    const result = claimUsernameForClient(clientId, req.body?.username, tokenValid);
    if (!result.ok) {
      res.status(result.status).json({
        error: result.error,
        lockedUsername: result.lockedUsername,
      });
      return;
    }

    res.json({
      ok: true,
      locked: true,
      username: result.record.name,
      isOwner: isOwnerUsername(result.record.name),
    });
  });

  // =========================================================================
  // UNIQUE 1-PER-PLAYER CUSTOM BIKE PLATE REGISTRY
  // =========================================================================
  interface StoredBikePlateRecord {
    plate: string;
    key: string;
    clientId: string;
    claimedAt: string;
  }
  const bikePlateByKey = new Map<string, StoredBikePlateRecord>();
  const bikePlateByClientId = new Map<string, StoredBikePlateRecord>();

  const normalizeBikePlate = (raw: unknown): { display: string; key: string } | null => {
    if (typeof raw !== 'string') return null;
    const display = raw
      .toUpperCase()
      .replace(/[^A-Z0-9 -]/g, '')
      .trim()
      .slice(0, 8);
    const key = display.replace(/[^A-Z0-9]/g, '');
    if (key.length < 2 || key.length > 8) return null;
    return { display, key };
  };

  try {
    if (fs.existsSync(BIKE_PLATES_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(BIKE_PLATES_PATH, 'utf8'));
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          const rec = item as Partial<StoredBikePlateRecord>;
          const cid = normalizeClientId(rec.clientId);
          const norm = normalizeBikePlate(rec.plate);
          if (!cid || !norm) continue;
          if (!bikePlateByKey.has(norm.key) && !bikePlateByClientId.has(cid)) {
            const cleanRec: StoredBikePlateRecord = {
              plate: norm.display,
              key: norm.key,
              clientId: cid,
              claimedAt: typeof rec.claimedAt === 'string' ? rec.claimedAt : new Date().toISOString(),
            };
            bikePlateByKey.set(norm.key, cleanRec);
            bikePlateByClientId.set(cid, cleanRec);
          }
        }
      }
    }
  } catch {
    // Ignore malformed file on boot
  }

  const persistBikePlates = () => {
    try {
      const list = Array.from(bikePlateByClientId.values());
      fs.writeFileSync(BIKE_PLATES_PATH, JSON.stringify(list, null, 2), { encoding: 'utf8', mode: 0o600 });
    } catch {
      // Ignore write failures
    }
  };

  app.get('/api/bike-plate/status', (req, res) => {
    const clientId = normalizeClientId(req.query.clientId);
    if (!clientId) {
      res.json({ claimed: false, plate: null });
      return;
    }
    const existing = bikePlateByClientId.get(clientId);
    if (!existing) {
      res.json({ claimed: false, plate: null });
      return;
    }
    res.json({ claimed: true, plate: existing.plate, claimedAt: existing.claimedAt });
  });

  app.get('/api/bike-plate/check', (req, res) => {
    const clientId = normalizeClientId(req.query.clientId);
    const norm = normalizeBikePlate(req.query.plate);
    if (!norm) {
      res.json({
        available: false,
        invalid: true,
        reason: 'Use 2-8 letters or numbers.',
      });
      return;
    }
    if (clientId) {
      const own = bikePlateByClientId.get(clientId);
      if (own) {
        if (own.key === norm.key) {
          res.json({ available: true, alreadyYours: true, lockedPlate: own.plate });
          return;
        }
        res.json({
          available: false,
          alreadyClaimed: true,
          lockedPlate: own.plate,
          reason: `You already own unique plate ${own.plate}. One plate per player.`,
        });
        return;
      }
    }
    const taken = bikePlateByKey.get(norm.key);
    if (taken) {
      res.json({
        available: false,
        taken: true,
        reason: 'That bike plate is already taken by another player.',
      });
      return;
    }
    res.json({ available: true, normalized: norm.display });
  });

  app.post('/api/bike-plate/claim', (req, res) => {
    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid player session ID.' });
      return;
    }
    const norm = normalizeBikePlate(req.body?.plate);
    if (!norm) {
      res.status(400).json({ error: 'Bike plate must be 2-8 letters or numbers.' });
      return;
    }
    const own = bikePlateByClientId.get(clientId);
    if (own) {
      if (own.key === norm.key) {
        res.json({ ok: true, claimed: true, plate: own.plate, claimedAt: own.claimedAt });
        return;
      }
      res.status(409).json({
        error: `You already claimed your unique bike plate (${own.plate}). Each player can only own one.`,
        lockedPlate: own.plate,
      });
      return;
    }
    const taken = bikePlateByKey.get(norm.key);
    if (taken && taken.clientId !== clientId) {
      res.status(409).json({
        error: `Plate "${norm.display}" is already taken by another player. Choose a different one.`,
      });
      return;
    }
    const record: StoredBikePlateRecord = {
      plate: norm.display,
      key: norm.key,
      clientId,
      claimedAt: new Date().toISOString(),
    };
    bikePlateByKey.set(norm.key, record);
    bikePlateByClientId.set(clientId, record);
    persistBikePlates();
    res.json({ ok: true, claimed: true, plate: record.plate, claimedAt: record.claimedAt });
  });

  // ---------------------------------------------------------------------------
  // Friends, Player Search, Cross-Mode Presence (Solo/Party/Public) & Invites
  // ---------------------------------------------------------------------------
  interface StoredFriendRequest {
    id: string;
    fromClientId: string;
    fromName: string;
    toClientId: string;
    toName: string;
    createdAt: number;
  }
  interface StoredFriendStore {
    friendships: Record<string, string[]>;
    requests: StoredFriendRequest[];
    allowInvitesByClient: Record<string, boolean>;
    knownNames: Record<string, string>;
  }
  interface PlayerPresenceRecord {
    clientId: string;
    name: string;
    mode: 'solo' | 'party' | 'public';
    roomCode: string | null;
    allowInvites: boolean;
    lastSeen: number;
  }
  interface LiveGameInvite {
    id: string;
    fromClientId: string;
    fromName: string;
    toClientId: string;
    roomCode: string;
    isPrivateParty: boolean;
    createdAt: number;
    expiresAt: number;
  }

  const friendsByClientId = new Map<string, Set<string>>();
  const friendRequests: StoredFriendRequest[] = [];
  const allowInvitesByClient = new Map<string, boolean>();
  const knownFriendNames = new Map<string, string>();
  const presenceByClientId = new Map<string, PlayerPresenceRecord>();
  const pendingInvitesByTarget = new Map<string, LiveGameInvite[]>();
  const ONLINE_TTL_MS = 25_000;
  const INVITE_TTL_MS = 120_000;

  try {
    if (fs.existsSync(FRIENDS_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(FRIENDS_PATH, 'utf8')) as Partial<StoredFriendStore>;
      if (parsed.friendships && typeof parsed.friendships === 'object') {
        for (const [cid, list] of Object.entries(parsed.friendships)) {
          const cleanCid = normalizeClientId(cid);
          if (!cleanCid || !Array.isArray(list)) continue;
          const set = new Set<string>();
          for (const entry of list) {
            const fid = normalizeClientId(entry);
            if (fid && fid !== cleanCid) set.add(fid);
          }
          friendsByClientId.set(cleanCid, set);
        }
      }
      if (Array.isArray(parsed.requests)) {
        for (const r of parsed.requests) {
          const fromCid = normalizeClientId(r.fromClientId);
          const toCid = normalizeClientId(r.toClientId);
          if (!fromCid || !toCid || fromCid === toCid || !r.id) continue;
          friendRequests.push({
            id: String(r.id).slice(0, 48),
            fromClientId: fromCid,
            fromName: String(r.fromName || 'Player').slice(0, 20),
            toClientId: toCid,
            toName: String(r.toName || 'Player').slice(0, 20),
            createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
          });
        }
      }
      if (parsed.allowInvitesByClient && typeof parsed.allowInvitesByClient === 'object') {
        for (const [cid, val] of Object.entries(parsed.allowInvitesByClient)) {
          const cleanCid = normalizeClientId(cid);
          if (cleanCid && typeof val === 'boolean') allowInvitesByClient.set(cleanCid, val);
        }
      }
      if (parsed.knownNames && typeof parsed.knownNames === 'object') {
        for (const [cid, nm] of Object.entries(parsed.knownNames)) {
          const cleanCid = normalizeClientId(cid);
          if (cleanCid && typeof nm === 'string' && nm.trim()) {
            knownFriendNames.set(cleanCid, nm.trim().slice(0, 20));
          }
        }
      }
    }
  } catch {
    // Ignore malformed friends file on boot
  }

  const persistFriends = () => {
    try {
      const friendships: Record<string, string[]> = {};
      for (const [cid, set] of friendsByClientId.entries()) {
        if (set.size > 0) friendships[cid] = Array.from(set);
      }
      const allowMap: Record<string, boolean> = {};
      for (const [cid, v] of allowInvitesByClient.entries()) allowMap[cid] = v;
      const namesMap: Record<string, string> = {};
      for (const [cid, nm] of knownFriendNames.entries()) namesMap[cid] = nm;
      const payload: StoredFriendStore = {
        friendships,
        requests: friendRequests.slice(-500),
        allowInvitesByClient: allowMap,
        knownNames: namesMap,
      };
      fs.writeFileSync(FRIENDS_PATH, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
    } catch {
      // Ignore write failures
    }
  };

  const addMutualFriendship = (a: string, b: string) => {
    if (!a || !b || a === b) return;
    if (!friendsByClientId.has(a)) friendsByClientId.set(a, new Set());
    if (!friendsByClientId.has(b)) friendsByClientId.set(b, new Set());
    friendsByClientId.get(a)!.add(b);
    friendsByClientId.get(b)!.add(a);
  };

  const resolveDisplayName = (cid: string): string => {
    const p = presenceByClientId.get(cid);
    if (p?.name) return p.name;
    const locked = usernameByClientId.get(cid);
    if (locked?.name) return locked.name;
    const known = knownFriendNames.get(cid);
    if (known) return known;
    return 'Player';
  };

  const resolveLivePresence = (cid: string) => {
    const now = Date.now();
    // Check live party rooms first for instant accuracy
    for (const room of partyRooms.values()) {
      for (const peer of room.peers.values()) {
        if (peer.clientId === cid) {
          const allowInvites = allowInvitesByClient.has(cid)
            ? allowInvitesByClient.get(cid)!
            : (presenceByClientId.get(cid)?.allowInvites ?? true);
          return {
            name: peer.name || resolveDisplayName(cid),
            online: true,
            mode: room.isPrivateParty ? ('party' as const) : ('public' as const),
            roomCode: room.code,
            allowInvites,
            lastSeen: now,
          };
        }
      }
    }
    const rec = presenceByClientId.get(cid);
    const allowInvites = allowInvitesByClient.has(cid)
      ? allowInvitesByClient.get(cid)!
      : (rec?.allowInvites ?? true);
    if (rec && now - rec.lastSeen <= ONLINE_TTL_MS) {
      return {
        name: rec.name || resolveDisplayName(cid),
        online: true,
        mode: rec.mode,
        roomCode: rec.roomCode,
        allowInvites,
        lastSeen: rec.lastSeen,
      };
    }
    return {
      name: resolveDisplayName(cid),
      online: false,
      mode: 'offline' as const,
      roomCode: null,
      allowInvites,
      lastSeen: rec?.lastSeen ?? 0,
    };
  };

  const relationshipBetween = (me: string, other: string): 'none' | 'friend' | 'incoming' | 'outgoing' => {
    if (friendsByClientId.get(me)?.has(other)) return 'friend';
    if (friendRequests.some((r) => r.fromClientId === other && r.toClientId === me)) return 'incoming';
    if (friendRequests.some((r) => r.fromClientId === me && r.toClientId === other)) return 'outgoing';
    return 'none';
  };

  const buildFriendsSnapshotForClient = (clientId: string) => {
    const now = Date.now();
    const myFriends = Array.from(friendsByClientId.get(clientId) ?? []);
    const friends = myFriends
      .map((fid) => {
        const live = resolveLivePresence(fid);
        return {
          clientId: fid,
          name: live.name,
          online: live.online,
          mode: live.mode,
          roomCode: live.roomCode,
          allowInvites: live.allowInvites,
          lastSeen: live.lastSeen,
          relationship: 'friend' as const,
        };
      })
      .sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));

    const incomingRequests = friendRequests
      .filter((r) => r.toClientId === clientId)
      .map((r) => ({ ...r, fromName: resolveDisplayName(r.fromClientId) || r.fromName }));
    const outgoingRequests = friendRequests
      .filter((r) => r.fromClientId === clientId)
      .map((r) => ({ ...r, toName: resolveDisplayName(r.toClientId) || r.toName }));

    const allowMine = allowInvitesByClient.has(clientId) ? allowInvitesByClient.get(clientId)! : true;
    const rawInvites = pendingInvitesByTarget.get(clientId) ?? [];
    const activeInvites = rawInvites.filter((inv) => inv.expiresAt > now);
    pendingInvitesByTarget.set(clientId, activeInvites);

    return {
      friends,
      incomingRequests,
      outgoingRequests,
      pendingInvites: allowMine ? activeInvites : [],
    };
  };

  const cleanFriendName = (raw: unknown): string => {
    if (typeof raw !== 'string') return '';
    return raw.replace(/\s+/g, ' ').trim().slice(0, 20);
  };

  app.post('/api/friends/presence', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      playerName?: unknown;
      mode?: unknown;
      roomCode?: unknown;
      allowInvites?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client id' });
      return;
    }
    const cleanName = cleanFriendName(body?.playerName) || resolveDisplayName(clientId);
    const prevAllow = allowInvitesByClient.get(clientId);
    const allowInvites =
      typeof body?.allowInvites === 'boolean' ? body.allowInvites : (prevAllow ?? true);
    const mode: 'solo' | 'party' | 'public' =
      body?.mode === 'party' ? 'party' : body?.mode === 'public' ? 'public' : 'solo';
    const roomCode =
      typeof body?.roomCode === 'string' && body.roomCode.trim()
        ? body.roomCode.trim().toUpperCase().slice(0, 16)
        : null;

    presenceByClientId.set(clientId, {
      clientId,
      name: cleanName,
      mode,
      roomCode,
      allowInvites,
      lastSeen: Date.now(),
    });
    let shouldPersist = false;
    if (knownFriendNames.get(clientId) !== cleanName && cleanName && cleanName !== 'Player') {
      knownFriendNames.set(clientId, cleanName);
      shouldPersist = true;
    }
    if (prevAllow !== allowInvites) {
      allowInvitesByClient.set(clientId, allowInvites);
      shouldPersist = true;
      if (!allowInvites) {
        pendingInvitesByTarget.delete(clientId);
      }
    }
    if (shouldPersist) persistFriends();

    res.json(buildFriendsSnapshotForClient(clientId));
  });

  app.get('/api/friends/search', (req, res) => {
    const clientId = normalizeClientId(req.query.clientId);
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client id', results: [] });
      return;
    }
    const candidateIds = new Set<string>();
    for (const cid of presenceByClientId.keys()) candidateIds.add(cid);
    for (const cid of usernameByClientId.keys()) candidateIds.add(cid);
    for (const cid of knownFriendNames.keys()) candidateIds.add(cid);
    for (const room of partyRooms.values()) {
      for (const peer of room.peers.values()) {
        if (peer.clientId) candidateIds.add(peer.clientId);
      }
    }
    candidateIds.delete(clientId);

    const results: Array<{
      clientId: string;
      name: string;
      online: boolean;
      mode: 'solo' | 'party' | 'public' | 'offline';
      roomCode: string | null;
      allowInvites: boolean;
      lastSeen: number;
      relationship: 'none' | 'friend' | 'incoming' | 'outgoing';
    }> = [];

    for (const cid of candidateIds) {
      const live = resolveLivePresence(cid);
      if (!live.name) continue;
      if (rawQ && !live.name.toLowerCase().includes(rawQ)) continue;
      // Show online players first when query is empty; always match query across all known players
      if (!rawQ && !live.online) continue;
      results.push({
        clientId: cid,
        name: live.name,
        online: live.online,
        mode: live.mode,
        roomCode: live.roomCode,
        allowInvites: live.allowInvites,
        lastSeen: live.lastSeen,
        relationship: relationshipBetween(clientId, cid),
      });
    }

    results.sort((a, b) => {
      if (a.online !== b.online) return a.online ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    res.json({ results: results.slice(0, 25) });
  });

  app.post('/api/friends/request', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      fromName?: unknown;
      targetClientId?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    const targetClientId = normalizeClientId(body?.targetClientId);
    if (!clientId || !targetClientId || clientId === targetClientId) {
      res.status(400).json({ error: 'Invalid player selection.' });
      return;
    }
    const fromName = cleanFriendName(body?.fromName) || resolveDisplayName(clientId);
    const toName = resolveDisplayName(targetClientId);
    if (fromName && fromName !== 'Player') knownFriendNames.set(clientId, fromName);

    if (friendsByClientId.get(clientId)?.has(targetClientId)) {
      res.json({ ok: true, status: 'already-friends', ...buildFriendsSnapshotForClient(clientId) });
      return;
    }

    // If the target already sent us a request, accept it mutually right away!
    const reverseIdx = friendRequests.findIndex(
      (r) => r.fromClientId === targetClientId && r.toClientId === clientId
    );
    if (reverseIdx >= 0) {
      friendRequests.splice(reverseIdx, 1);
      addMutualFriendship(clientId, targetClientId);
      persistFriends();
      res.json({ ok: true, status: 'accepted', ...buildFriendsSnapshotForClient(clientId) });
      return;
    }

    const exists = friendRequests.some(
      (r) => r.fromClientId === clientId && r.toClientId === targetClientId
    );
    if (!exists) {
      friendRequests.push({
        id: `fr-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
        fromClientId: clientId,
        fromName,
        toClientId: targetClientId,
        toName,
        createdAt: Date.now(),
      });
      persistFriends();
    }
    res.json({ ok: true, status: 'sent', ...buildFriendsSnapshotForClient(clientId) });
  });

  app.post('/api/friends/respond', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      requestId?: unknown;
      action?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    const requestId = typeof body?.requestId === 'string' ? body.requestId.trim() : '';
    const action = body?.action === 'accept' ? 'accept' : 'decline';
    if (!clientId || !requestId) {
      res.status(400).json({ error: 'Invalid request.' });
      return;
    }
    const idx = friendRequests.findIndex((r) => r.id === requestId && r.toClientId === clientId);
    if (idx < 0) {
      res.status(404).json({ error: 'Friend request not found.' });
      return;
    }
    const [removed] = friendRequests.splice(idx, 1);
    if (action === 'accept') {
      addMutualFriendship(removed.fromClientId, removed.toClientId);
    }
    persistFriends();
    res.json({ ok: true, action, ...buildFriendsSnapshotForClient(clientId) });
  });

  app.post('/api/friends/remove', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      friendClientId?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    const friendClientId = normalizeClientId(body?.friendClientId);
    if (!clientId || !friendClientId) {
      res.status(400).json({ error: 'Invalid player.' });
      return;
    }
    friendsByClientId.get(clientId)?.delete(friendClientId);
    friendsByClientId.get(friendClientId)?.delete(clientId);
    persistFriends();
    res.json({ ok: true, ...buildFriendsSnapshotForClient(clientId) });
  });

  app.post('/api/friends/invite', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      fromName?: unknown;
      targetClientId?: unknown;
      roomCode?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    const targetClientId = normalizeClientId(body?.targetClientId);
    const roomCode =
      typeof body?.roomCode === 'string'
        ? body.roomCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16)
        : '';
    if (!clientId || !targetClientId || clientId === targetClientId || !roomCode) {
      res.status(400).json({ error: 'Invalid invite details.' });
      return;
    }
    if (!friendsByClientId.get(clientId)?.has(targetClientId)) {
      res.status(403).json({ error: 'Add this player as a friend first before inviting.' });
      return;
    }
    const targetLive = resolveLivePresence(targetClientId);
    if (!targetLive.allowInvites) {
      res.status(403).json({ error: `${targetLive.name} has turned off friend invites in Settings.` });
      return;
    }

    const now = Date.now();
    const fromName = cleanFriendName(body?.fromName) || resolveDisplayName(clientId);
    const list = (pendingInvitesByTarget.get(targetClientId) ?? []).filter(
      (inv) => inv.expiresAt > now && !(inv.fromClientId === clientId && inv.roomCode === roomCode)
    );
    const invite: LiveGameInvite = {
      id: `inv-${now.toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
      fromClientId: clientId,
      fromName,
      toClientId: targetClientId,
      roomCode,
      isPrivateParty: roomCode !== 'PUBLIC',
      createdAt: now,
      expiresAt: now + INVITE_TTL_MS,
    };
    list.push(invite);
    pendingInvitesByTarget.set(targetClientId, list.slice(-10));
    res.json({
      ok: true,
      invite,
      targetMode: targetLive.mode,
      targetOnline: targetLive.online,
    });
  });

  app.post('/api/friends/invite/respond', (req, res) => {
    const body = req.body as {
      clientId?: unknown;
      inviteId?: unknown;
      action?: unknown;
    };
    const clientId = normalizeClientId(body?.clientId);
    const inviteId = typeof body?.inviteId === 'string' ? body.inviteId.trim() : '';
    const action = body?.action === 'accept' ? 'accept' : 'decline';
    if (!clientId || !inviteId) {
      res.status(400).json({ error: 'Invalid invite response.' });
      return;
    }
    const list = pendingInvitesByTarget.get(clientId) ?? [];
    const idx = list.findIndex((inv) => inv.id === inviteId);
    if (idx < 0) {
      res.status(404).json({ error: 'Invite expired or already handled.' });
      return;
    }
    const [invite] = list.splice(idx, 1);
    pendingInvitesByTarget.set(clientId, list);
    res.json({
      ok: true,
      action,
      roomCode: action === 'accept' ? invite.roomCode : null,
      ...buildFriendsSnapshotForClient(clientId),
    });
  });

  app.get('/api/account/session', (req, res) => {
    const verified = verifyPlayerAccountToken(extractBearer(req));
    if (!verified.valid || !verified.key) {
      res.status(401).json({ authenticated: false, account: null });
      return;
    }
    const account = accountsByKey.get(verified.key);
    if (!account) {
      res.status(404).json({ authenticated: false, account: null });
      return;
    }
    res.json({
      authenticated: true,
      account: sanitizePublicAccount(account),
    });
  });

  app.post('/api/account/register', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(accountAttempts, `reg:${ip}`, MAX_ACCOUNT_ATTEMPTS_PER_WINDOW, ACCOUNT_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many account attempts. Please wait a few minutes.' });
      return;
    }

    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client session ID.' });
      return;
    }

    const cleaned = cleanUsernameInput(req.body?.username);
    if (!cleaned) {
      res.status(400).json({ error: 'Username must be between 2 and 18 characters.' });
      return;
    }
    const key = cleaned.toLowerCase();

    const ownerTokenValid = verifyBearerToken(extractBearer(req)).valid;
    if (isOwnerUsername(key) && !ownerTokenValid) {
      res.status(403).json({
        error: 'The username "raed020160" is reserved exclusively for the game owner.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }

    if (accountsByKey.has(key)) {
      res.status(409).json({
        error: 'An account with this username already exists. Sign in with your password instead.',
      });
      return;
    }

    const existingOwnerRec = usernameByKey.get(key);
    if (existingOwnerRec && existingOwnerRec.clientId !== clientId) {
      res.status(409).json({ error: 'That username is already taken by another player.' });
      return;
    }

    let profilePicUrl: string | null = null;
    if (req.body?.profilePicUrl !== undefined && req.body?.profilePicUrl !== null && req.body?.profilePicUrl !== '') {
      const sanitizedPic = sanitizeCustomImageDataUrl(req.body.profilePicUrl, 280_000);
      if (!sanitizedPic) {
        res.status(400).json({ error: 'Profile picture must be a PNG, JPEG, or WebP image under 280KB.' });
        return;
      }
      profilePicUrl = sanitizedPic;
    }

    const appearance = sanitizeAccountAppearance(req.body?.appearance);
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPasscode(password, salt).toString('hex');
    const nowIso = new Date().toISOString();

    const record: StoredAccountRecord = {
      key,
      username: cleaned,
      salt,
      passwordHash,
      profilePicUrl,
      appearance,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastLoginAt: nowIso,
    };

    accountsByKey.set(key, record);
    saveAccounts();
    bindAccountUsernameToClient(clientId, record.username);

    const { token, expiresAt } = signPlayerAccountToken(record.key, record.username);
    res.json({
      ok: true,
      token,
      expiresAt,
      account: sanitizePublicAccount(record),
    });
  });

  app.post('/api/account/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(accountAttempts, `login:${ip}`, MAX_ACCOUNT_ATTEMPTS_PER_WINDOW, ACCOUNT_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client session ID.' });
      return;
    }

    const cleaned = cleanUsernameInput(req.body?.username);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!cleaned || password.length < 1 || password.length > 128) {
      res.status(400).json({ error: 'Enter your account username and password.' });
      return;
    }

    const key = cleaned.toLowerCase();
    const account = accountsByKey.get(key);
    if (!account) {
      res.status(401).json({ error: 'Incorrect username or password.' });
      return;
    }

    const envOwnerOverride =
      key === OWNER_USERNAME ? (process.env.OWNER_ACCOUNT_PASSWORD ?? '').trim() : '';
    let passwordMatches = false;
    if (envOwnerOverride.length >= 4) {
      const a = crypto.createHash('sha256').update(password).digest();
      const b = crypto.createHash('sha256').update(envOwnerOverride).digest();
      passwordMatches = safeEqualHexOrUtf8(a, b);
    } else {
      const candidateHash = hashPasscode(password, account.salt);
      const storedHash = Buffer.from(account.passwordHash, 'hex');
      passwordMatches = safeEqualHexOrUtf8(candidateHash, storedHash);
    }
    if (!passwordMatches) {
      res.status(401).json({ error: 'Incorrect username or password.' });
      return;
    }

    account.lastLoginAt = new Date().toISOString();
    saveAccounts();
    bindAccountUsernameToClient(clientId, account.username);

    const { token, expiresAt } = signPlayerAccountToken(account.key, account.username);
    res.json({
      ok: true,
      token,
      expiresAt,
      account: sanitizePublicAccount(account),
    });
  });

  app.post('/api/account/logout', (req, res) => {
    const verified = verifyPlayerAccountToken(extractBearer(req));
    if (verified.valid && verified.jti) {
      revokedTokens.add(verified.jti);
    }
    res.json({ ok: true });
  });

  app.post('/api/account/profile', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(accountAttempts, `prof:${ip}`, 40, ACCOUNT_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many profile updates. Please wait a moment.' });
      return;
    }

    const verified = verifyPlayerAccountToken(extractBearer(req));
    if (!verified.valid || !verified.key) {
      res.status(401).json({ error: 'Please sign into your account first to update your saved profile.' });
      return;
    }

    const account = accountsByKey.get(verified.key);
    if (!account) {
      res.status(404).json({ error: 'Account record not found.' });
      return;
    }

    if (req.body?.profilePicUrl !== undefined) {
      if (req.body.profilePicUrl === null || req.body.profilePicUrl === '') {
        account.profilePicUrl = null;
      } else {
        const sanitizedPic = sanitizeCustomImageDataUrl(req.body.profilePicUrl, 280_000);
        if (!sanitizedPic) {
          res.status(400).json({ error: 'Profile picture must be a valid PNG, JPEG, or WebP image under 280KB.' });
          return;
        }
        account.profilePicUrl = sanitizedPic;
      }
    }

    if (req.body?.appearance !== undefined) {
      account.appearance = sanitizeAccountAppearance(req.body.appearance);
    }

    account.updatedAt = new Date().toISOString();
    saveAccounts();

    res.json({
      ok: true,
      account: sanitizePublicAccount(account),
    });
  });

  app.get('/api/party/info/:code', (req, res) => {
    const resolved = resolvePartyRoomCode(req.params.code);
    const code = resolved || normalizeRoomCode(req.params.code);
    if (!code) {
      res.status(400).json({ error: 'Invalid room code.' });
      return;
    }
    const room = partyRooms.get(code);
    if (!room) {
      res.json({ exists: code === 'PUBLIC', code, playerCount: 0, phase: 'title' });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      playerCount: room.peers.size,
      phase: room.sharedState?.phase ?? 'title',
    });
  });

  app.post('/api/party/join', (req, res) => {
    const ip = getClientIp(req);
    const resJoin = joinPartyRoom({
      roomCode: req.body?.roomCode,
      create: req.body?.create === true,
      recreateIfMissing: req.body?.recreateIfMissing === true,
      playerName: req.body?.playerName,
      clientId: req.body?.clientId,
      shirtColor: req.body?.shirtColor,
      pantsColor: req.body?.pantsColor,
      role: req.body?.role,
      apronStyle: req.body?.apronStyle,
      capStyle: req.body?.capStyle,
      customClothesId: req.body?.customClothesId,
      customAvatarFace: req.body?.customAvatarFace,
      customAvatarBody: req.body?.customAvatarBody,
      adminToken: typeof req.body?.adminToken === 'string' ? req.body.adminToken : undefined,
      ip,
      ws: null,
    });
    if (!resJoin.ok) {
      res.status(resJoin.status).json({
        ok: false,
        banned: Boolean(resJoin.banned),
        error: resJoin.error,
      });
      return;
    }
    const { room, peer } = resJoin;
    res.json({
      ok: true,
      roomCode: room.code,
      isPrivateParty: room.isPrivateParty,
      localPlayerId: peer.id,
      peerToken: peer.httpToken,
      hostPlayerId: room.hostPlayerId,
      allFrozen: room.allFrozen,
      players: Array.from(room.peers.values()).map((p) => serializePeer(p, room.hostPlayerId)),
      banned: peer.isAdmin
        ? Array.from(room.bannedByClientId.values()).map((b) => ({
            clientId: b.clientId,
            name: b.name,
            reason: b.reason,
            bannedAt: b.bannedAt,
          }))
        : [],
      chat: room.chat,
      sharedState: room.sharedState,
      activeAnnouncement: getActiveRoomAnnouncement(room),
      buildId: getActiveAppBuildId(),
    });
  });

  app.post('/api/party/sync', (req, res) => {
    const roomCode = resolvePartyRoomCode(req.body?.roomCode) || normalizeRoomCode(req.body?.roomCode) || 'PUBLIC';
    const playerId = typeof req.body?.playerId === 'string' ? req.body.playerId : '';
    const peerToken = typeof req.body?.peerToken === 'string' ? req.body.peerToken : '';
    const room = partyRooms.get(roomCode);
    const peer = room?.peers.get(playerId);

    if (!room || !peer || peer.transport !== 'http' || peer.httpToken !== peerToken) {
      res.status(404).json({ ok: false, error: 'Party session expired or disconnected.' });
      return;
    }

    room.lastActivityAt = Date.now();
    peer.lastHttpSeenAt = Date.now();

    const move = req.body?.move as Record<string, unknown> | undefined;
    if (move && typeof move === 'object') {
      handlePeerMove(room, peer, move);
    }

    const incomingState = req.body?.state as Partial<SharedKitchenState> | undefined;
    if (incomingState && typeof incomingState === 'object') {
      handlePeerStateSync(room, peer, incomingState, Boolean(req.body?.forceShiftStart));
    }

    if (
      req.body?.shirtColor !== undefined ||
      req.body?.pantsColor !== undefined ||
      req.body?.role !== undefined ||
      req.body?.apronStyle !== undefined ||
      req.body?.capStyle !== undefined ||
      req.body?.customClothesId !== undefined ||
      req.body?.customAvatarFace !== undefined ||
      req.body?.customAvatarBody !== undefined
    ) {
      handlePeerUniform(
        room,
        peer,
        req.body?.shirtColor,
        req.body?.pantsColor,
        req.body?.role,
        req.body?.apronStyle,
        req.body?.capStyle,
        req.body?.customClothesId,
        req.body?.customAvatarFace,
        req.body?.customAvatarBody
      );
    }

    if (req.body?.voiceState && typeof req.body.voiceState === 'object') {
      const vs = req.body.voiceState as Record<string, unknown>;
      handlePeerVoiceState(room, peer, vs.joined, vs.muted);
    }

    if (Array.isArray(req.body?.voiceSignals)) {
      for (const sig of req.body.voiceSignals.slice(0, 16)) {
        if (sig && typeof sig === 'object') {
          relayVoiceSignal(room, peer, sig as Record<string, unknown>);
        }
      }
    }

    if (typeof req.body?.adminToken === 'string') {
      if (verifyBearerToken(req.body.adminToken).valid) {
        let changed = !peer.isAdmin;
        peer.isAdmin = true;
        if (typeof req.body.flying === 'boolean' && peer.flying !== req.body.flying) {
          peer.flying = req.body.flying;
          changed = true;
        }
        if (typeof req.body.noclip === 'boolean' && peer.noclip !== req.body.noclip) {
          peer.noclip = req.body.noclip;
          changed = true;
        }
        if (changed) broadcastRoster(room);
      }
    }

    const effects = peer.pendingEffects.splice(0, peer.pendingEffects.length);
    res.json({
      ok: true,
      hostPlayerId: room.hostPlayerId,
      allFrozen: room.allFrozen,
      players: Array.from(room.peers.values()).map((p) => serializePeer(p, room.hostPlayerId)),
      banned: peer.isAdmin
        ? Array.from(room.bannedByClientId.values()).map((b) => ({
            clientId: b.clientId,
            name: b.name,
            reason: b.reason,
            bannedAt: b.bannedAt,
          }))
        : [],
      chat: room.chat,
      sharedState: room.sharedState,
      activeAnnouncement: getActiveRoomAnnouncement(room),
      effects,
      buildId: getActiveAppBuildId(),
    });
  });

  app.post('/api/party/chat', (req, res) => {
    const roomCode = resolvePartyRoomCode(req.body?.roomCode) || normalizeRoomCode(req.body?.roomCode) || 'PUBLIC';
    const playerId = typeof req.body?.playerId === 'string' ? req.body.playerId : '';
    const peerToken = typeof req.body?.peerToken === 'string' ? req.body.peerToken : '';
    const room = partyRooms.get(roomCode);
    const peer = room?.peers.get(playerId);

    if (!room || !peer || peer.transport !== 'http' || peer.httpToken !== peerToken) {
      res.status(404).json({ ok: false, error: 'Party session not found.' });
      return;
    }

    peer.lastHttpSeenAt = Date.now();
    const chatRes = handlePeerChat(room, peer, req.body?.text);
    if (!chatRes.ok) {
      res.status(403).json({ ok: false, error: chatRes.error });
      return;
    }
    res.json({ ok: true, chat: room.chat });
  });

  app.post('/api/party/moderate', (req, res) => {
    const roomCode = resolvePartyRoomCode(req.body?.roomCode) || normalizeRoomCode(req.body?.roomCode) || 'PUBLIC';
    const playerId = typeof req.body?.playerId === 'string' ? req.body.playerId : '';
    const peerToken = typeof req.body?.peerToken === 'string' ? req.body.peerToken : '';
    const room = partyRooms.get(roomCode);
    const peer = room?.peers.get(playerId);

    if (!room || !peer || peer.transport !== 'http' || peer.httpToken !== peerToken) {
      res.status(404).json({ ok: false, error: 'Party session not found.' });
      return;
    }

    const adminToken = typeof req.body?.adminToken === 'string' ? req.body.adminToken : undefined;
    if (!verifyBearerToken(adminToken).valid) {
      res.status(401).json({
        ok: false,
        error: 'Owner Admin authentication required for moderation commands.',
      });
      return;
    }

    peer.lastHttpSeenAt = Date.now();
    peer.isAdmin = true;
    handleAdminModeration(room, peer, {
      action: req.body?.action,
      targetPlayerId: req.body?.targetPlayerId,
      clientId: req.body?.clientId,
      message: req.body?.message,
      reason: req.body?.reason,
      liveTyping: Boolean(req.body?.liveTyping),
      allServers: Boolean(req.body?.allServers),
    });
    res.json({ ok: true });
  });

  app.post('/api/party/leave', (req, res) => {
    const roomCode = resolvePartyRoomCode(req.body?.roomCode) || normalizeRoomCode(req.body?.roomCode) || 'PUBLIC';
    const playerId = typeof req.body?.playerId === 'string' ? req.body.playerId : '';
    const peerToken = typeof req.body?.peerToken === 'string' ? req.body.peerToken : '';
    const room = partyRooms.get(roomCode);
    const peer = room?.peers.get(playerId);
    if (room && peer && peer.transport === 'http' && peer.httpToken === peerToken) {
      removePeerFromRoom(room, peer);
    }
    res.json({ ok: true });
  });

  // =========================================================================
  // SCREEN CAST & CONTINUOUS TV RECEIVER API
  // =========================================================================
  app.post('/api/cast/create', (req, res) => {
    const session = createOrUpdateCastSession({
      code: typeof req.body?.code === 'string' ? req.body.code : undefined,
      hostName: typeof req.body?.hostName === 'string' ? req.body.hostName : 'Host',
      partyRoomCode: typeof req.body?.partyRoomCode === 'string' ? req.body.partyRoomCode : null,
      autoPilotOnDisconnect: req.body?.autoPilotOnDisconnect !== false,
      sharedState:
        req.body?.sharedState && typeof req.body.sharedState === 'object'
          ? (req.body.sharedState as Partial<SharedKitchenState>)
          : undefined,
    });
    res.json({
      ok: true,
      session: serializeCastSession(session),
    });
  });

  app.get('/api/cast/session/:code', (req, res) => {
    const code = normalizeCastCode(req.params.code);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Invalid cast code.' });
      return;
    }
    let session = castSessions.get(code);
    if (!session) {
      // Allow direct receiver URLs to auto-initialize a playable TV session smoothly
      session = createOrUpdateCastSession({ code, autoPilotOnDisconnect: true });
    }
    session.lastActivityAt = Date.now();
    res.json({ ok: true, session: serializeCastSession(session) });
  });

  app.post('/api/cast/state', (req, res) => {
    const code = normalizeCastCode(req.body?.code);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Invalid cast code.' });
      return;
    }
    const session = createOrUpdateCastSession({
      code,
      partyRoomCode:
        typeof req.body?.partyRoomCode === 'string' || req.body?.partyRoomCode === null
          ? (req.body.partyRoomCode as string | null)
          : undefined,
      autoPilotOnDisconnect:
        typeof req.body?.autoPilotOnDisconnect === 'boolean'
          ? req.body.autoPilotOnDisconnect
          : undefined,
      receiverConnected:
        typeof req.body?.receiverConnected === 'boolean' ? req.body.receiverConnected : undefined,
      remoteConnected:
        typeof req.body?.remoteConnected === 'boolean' ? req.body.remoteConnected : undefined,
      sharedState:
        req.body?.sharedState && typeof req.body.sharedState === 'object'
          ? (req.body.sharedState as Partial<SharedKitchenState>)
          : undefined,
    });
    broadcastCast(session, { type: 'cast:state', session: serializeCastSession(session) });
    res.json({ ok: true, session: serializeCastSession(session) });
  });

  app.post('/api/cast/input', (req, res) => {
    const code = normalizeCastCode(req.body?.code);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Invalid cast code.' });
      return;
    }
    const session = castSessions.get(code) ?? createOrUpdateCastSession({ code });
    session.lastActivityAt = Date.now();
    session.remoteConnected = true;
    session.lastRemoteSeenAt = Date.now();

    const inputPayload =
      req.body?.input && typeof req.body.input === 'object'
        ? (req.body.input as Record<string, unknown>)
        : {};
    queueCastInput(session, inputPayload);
    res.json({ ok: true, session: serializeCastSession(session) });
  });

  app.get('/api/cast/poll/:code', (req, res) => {
    const code = normalizeCastCode(req.params.code);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Invalid cast code.' });
      return;
    }
    const session = castSessions.get(code) ?? createOrUpdateCastSession({ code });
    session.lastActivityAt = Date.now();
    if (req.query.role === 'receiver') {
      session.receiverConnected = true;
      session.lastReceiverSeenAt = Date.now();
    } else if (req.query.role === 'remote') {
      session.remoteConnected = true;
      session.lastRemoteSeenAt = Date.now();
    }
    const inputs =
      req.query.role === 'receiver'
        ? session.pendingInputs.splice(0, session.pendingInputs.length)
        : [];
    res.json({
      ok: true,
      session: serializeCastSession(session),
      inputs,
    });
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      (process.env.APP_URL || '').trim().replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const lastmod = new Date().toISOString().split('T')[0];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url>\n` +
        `    <loc>${baseUrl}/</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>1.0</priority>\n` +
        `  </url>\n` +
        `</urlset>\n`
    );
  });

  app.get('/api/admin/status', (req, res) => {
    const mode = getAdminMode();
    const token = extractBearer(req);
    const verified = verifyBearerToken(token);
    res.json({
      mode,
      authenticated: verified.valid,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (getAdminMode() !== 'unclaimed' || claimInProgress) {
      res.status(409).json({
        error: 'Owner admin access has already been claimed or locked by environment config.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }

    claimInProgress = true;
    try {
      if (getAdminMode() !== 'unclaimed') {
        res.status(409).json({ error: 'Owner admin access has already been claimed.' });
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPasscode(passcode, salt).toString('hex');
      const record: StoredAdminCredential = {
        salt,
        hash,
        createdAt: new Date().toISOString(),
      };
      fs.writeFileSync(ADMIN_CRED_PATH, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      cachedClaim = record;

      const { token, expiresAt } = signBearerToken();
      res.status(201).json({
        ok: true,
        mode: 'claimed',
        token,
        expiresAt,
      });
    } finally {
      claimInProgress = false;
    }
  });

  app.post('/api/admin/login', (req, res) => {
    const mode = getAdminMode();
    if (mode === 'unclaimed') {
      res.status(409).json({ error: 'Admin has not been claimed yet.' });
      return;
    }

    const ip = getClientIp(req);
    if (!checkRateLimit(loginAttempts, ip, MAX_LOGIN_ATTEMPTS, LOGIN_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 10 minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyOwnerPassword(passcode)) {
      res.status(401).json({ error: 'Invalid owner passcode.' });
      return;
    }

    loginAttempts.delete(ip);
    const { token, expiresAt } = signBearerToken();
    res.json({
      ok: true,
      mode,
      token,
      expiresAt,
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearer(req);
    const verified = verifyBearerToken(token);
    if (verified.valid && verified.jti) {
      revokedTokens.add(verified.jti);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
    if (getAdminMode() === 'env-locked') {
      res.status(409).json({
        error: 'Password is locked via ADMIN_PASSCODE environment secret.',
      });
      return;
    }

    const currentPasscode =
      typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode.trim() : '';
    const newPasscode =
      typeof req.body?.newPasscode === 'string' ? req.body.newPasscode.trim() : '';

    if (!currentPasscode || !verifyOwnerPassword(currentPasscode)) {
      res.status(401).json({ error: 'Current owner passcode is incorrect.' });
      return;
    }
    if (newPasscode.length < 6 || newPasscode.length > 128) {
      res.status(400).json({ error: 'New passcode must be between 6 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(newPasscode, salt).toString('hex');
    const record: StoredAdminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    cachedClaim = record;
    try {
      fs.writeFileSync(ADMIN_CRED_PATH, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch (err) {
      console.warn('Could not persist updated admin credential file:', err);
    }

    const oldToken = extractBearer(req);
    const oldVerified = verifyBearerToken(oldToken);
    if (oldVerified.valid && oldVerified.jti) {
      revokedTokens.add(oldVerified.jti);
    }
    const { token, expiresAt } = signBearerToken();
    res.json({ ok: true, token, expiresAt });
  });

  app.post('/api/admin/authorize-action', requireAdminAuth, (req, res) => {
    const action = typeof req.body?.action === 'string' ? req.body.action : '';
    if (!ALLOWED_ACTIONS.has(action)) {
      res.status(400).json({ error: 'Unknown or disallowed admin action.' });
      return;
    }
    res.json({ authorized: true, action });
  });

  // Public player bug/feedback report submission
  app.post('/api/reports', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(reportAttempts, ip, MAX_REPORTS_PER_WINDOW, REPORT_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many reports sent recently. Please try again later.' });
      return;
    }

    const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'bug';
    const category: ReportCategory = ALLOWED_CATEGORIES.has(rawCategory as ReportCategory)
      ? (rawCategory as ReportCategory)
      : 'other';

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (rawMessage.length < 5 || rawMessage.length > 600) {
      res.status(400).json({ error: 'Report details must be between 5 and 600 characters.' });
      return;
    }

    const rawShift = Number(req.body?.context?.shiftNumber);
    const shiftNumber =
      Number.isFinite(rawShift) && rawShift >= 1 && rawShift <= 1_000_000 ? Math.round(rawShift) : 1;
    const rawStation =
      typeof req.body?.context?.station === 'string'
        ? req.body.context.station.slice(0, 32)
        : 'none';
    const rawDevice =
      typeof req.body?.context?.device === 'string'
        ? req.body.context.device.slice(0, 24)
        : 'web';
    const rawLang = req.body?.context?.lang === 'ar' ? 'ar' : 'en';

    const id = `RPT-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const entry: StoredReport = {
      id,
      category,
      message: rawMessage,
      context: {
        shiftNumber,
        station: rawStation,
        device: rawDevice,
        lang: rawLang,
      },
      status: 'open',
      createdAt: new Date().toISOString(),
      fixedAt: null,
    };

    cachedReports = [entry, ...cachedReports].slice(0, 250);
    saveReports(cachedReports);

    res.status(201).json({ ok: true, id, report: entry });
  });

  // Owner-only report management
  app.get('/api/admin/reports', requireAdminAuth, (_req, res) => {
    res.json({ reports: cachedReports });
  });

  app.patch('/api/admin/reports/:id', requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const nextStatus = req.body?.status === 'fixed' ? 'fixed' : req.body?.status === 'open' ? 'open' : null;
    if (!nextStatus) {
      res.status(400).json({ error: 'Invalid status. Expected "open" or "fixed".' });
      return;
    }

    const idx = cachedReports.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    const updated: StoredReport = {
      ...cachedReports[idx],
      status: nextStatus,
      fixedAt: nextStatus === 'fixed' ? new Date().toISOString() : null,
    };
    cachedReports = [
      ...cachedReports.slice(0, idx),
      updated,
      ...cachedReports.slice(idx + 1),
    ];
    saveReports(cachedReports);
    res.json({ ok: true, report: updated });
  });

  app.delete('/api/admin/reports/:id', requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const prevLen = cachedReports.length;
    cachedReports = cachedReports.filter((r) => r.id !== id);
    if (cachedReports.length === prevLen) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    saveReports(cachedReports);
    res.json({ ok: true });
  });

  app.post('/api/admin/reports/mark-all-fixed', requireAdminAuth, (_req, res) => {
    const now = new Date().toISOString();
    cachedReports = cachedReports.map((r) =>
      r.status === 'fixed' ? r : { ...r, status: 'fixed', fixedAt: now }
    );
    saveReports(cachedReports);
    res.json({ ok: true, reports: cachedReports });
  });

  app.post('/api/admin/reports/clear-fixed', requireAdminAuth, (_req, res) => {
    cachedReports = cachedReports.filter((r) => r.status !== 'fixed');
    saveReports(cachedReports);
    res.json({ ok: true, reports: cachedReports });
  });

  // Custom Clothes Upload & Owner Approval Routes
  app.get('/api/custom-clothes', (req, res) => {
    const clientId = normalizeClientId(req.query.clientId);
    const approved = cachedCustomClothes.filter((c) => c.status === 'approved');
    const mine = clientId
      ? cachedCustomClothes.filter((c) => c.creatorClientId === clientId)
      : [];
    res.json({ ok: true, approved, mine });
  });

  app.post('/api/ai/review-avatar', async (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const bucket = aiAvatarReviewAttempts.get(ip);
    if (!bucket || now > bucket.resetAt) {
      aiAvatarReviewAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    } else if (bucket.count >= 20) {
      res.status(429).json({
        ok: false,
        error: 'Too many AI avatar checks right now. Please wait a few seconds and try again.',
      });
      return;
    } else {
      bucket.count += 1;
    }

    const faceDataUrl = sanitizeCustomImageDataUrl(req.body?.faceDataUrl, 180_000);
    const outfitDataUrl = sanitizeCustomImageDataUrl(req.body?.outfitDataUrl, 180_000);
    const images: Array<{ label: string; dataUrl: string }> = [];
    if (faceDataUrl) images.push({ label: 'Drawn Avatar Face', dataUrl: faceDataUrl });
    if (outfitDataUrl) images.push({ label: 'Drawn Avatar Outfit', dataUrl: outfitDataUrl });

    if (images.length === 0) {
      res.status(400).json({
        ok: false,
        error: 'Provide at least one valid drawn face or outfit image to inspect.',
      });
      return;
    }

    const creatorName =
      typeof req.body?.creatorName === 'string'
        ? req.body.creatorName.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 24)
        : undefined;

    try {
      const verdict = await inspectAvatarWithGeminiAi({
        kind: 'drawn-avatar',
        creatorName: creatorName || 'Chef',
        images,
      });
      res.json({
        ok: true,
        approved: verdict.approved,
        reason: verdict.reason,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI Avatar Inspector request failed.';
      const status = /GEMINI_API_KEY/i.test(msg) ? 503 : 502;
      res.status(status).json({
        ok: false,
        error:
          status === 503
            ? 'Gemini API key is not configured in Settings > Secrets yet.'
            : msg,
      });
    }
  });

  app.post('/api/custom-clothes', async (req, res) => {
    const ip = getClientIp(req);
    if (
      !checkRateLimit(
        customClothesAttempts,
        ip,
        MAX_CLOTHES_SUBMISSIONS_PER_WINDOW,
        CLOTHES_WINDOW_MS
      )
    ) {
      res.status(429).json({ error: 'Too many outfit uploads recently. Please wait a few minutes.' });
      return;
    }

    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Valid player clientId is required.' });
      return;
    }
    const name = sanitizeClothesName(req.body?.name);
    if (name.length < 2) {
      res.status(400).json({ error: 'Outfit name must be at least 2 characters.' });
      return;
    }
    const imageDataUrl = sanitizeCustomImageDataUrl(req.body?.imageDataUrl, 280_000);
    if (!imageDataUrl) {
      res.status(400).json({
        error: 'Please upload a valid PNG, JPEG, or WebP outfit image (max ~200 KB).',
      });
      return;
    }
    const rawCreator =
      typeof req.body?.creatorName === 'string'
        ? req.body.creatorName.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 24)
        : '';
    const creatorName = rawCreator || 'Chef';
    const rawColor = sanitizeShirtColor(req.body?.baseColor);
    const baseColor = rawColor ?? 0x1e293b;

    let status: CustomClothesStatus = 'pending';
    let reviewNote: string | null = null;
    let reviewedAt: string | null = null;
    let aiReviewed = false;
    let aiError: string | undefined;

    try {
      const verdict = await inspectAvatarWithGeminiAi({
        kind: 'custom-clothes',
        name,
        creatorName,
        images: [{ label: 'Custom Outfit Graphic', dataUrl: imageDataUrl }],
      });
      aiReviewed = true;
      status = verdict.approved ? 'approved' : 'rejected';
      reviewNote = `AI Inspector: ${verdict.reason}`.slice(0, 140);
      reviewedAt = new Date().toISOString();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI Avatar Inspector unavailable.';
      console.warn('AI custom-clothes auto-review fell back to pending queue:', msg);
      aiError = /GEMINI_API_KEY/i.test(msg)
        ? 'Gemini API key is not configured in Settings > Secrets yet.'
        : msg;
    }

    const entry: CustomClothesRecord = {
      id: `CLO-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      creatorName,
      creatorClientId: clientId,
      imageDataUrl,
      baseColor,
      status,
      reviewNote,
      createdAt: new Date().toISOString(),
      reviewedAt,
    };

    cachedCustomClothes = [entry, ...cachedCustomClothes].slice(0, 250);
    saveCustomClothes(cachedCustomClothes);
    res.status(201).json({ ok: true, item: entry, aiReviewed, ...(aiError ? { aiError } : {}) });
  });

  app.get('/api/admin/custom-clothes', requireAdminAuth, (_req, res) => {
    res.json({ ok: true, items: cachedCustomClothes });
  });

  app.post('/api/admin/custom-clothes/ai-review-pending', requireAdminAuth, async (_req, res) => {
    const pendingItems = cachedCustomClothes.filter((c) => c.status === 'pending').slice(0, 10);
    if (pendingItems.length === 0) {
      res.json({
        ok: true,
        reviewedCount: 0,
        approvedCount: 0,
        rejectedCount: 0,
        items: cachedCustomClothes,
      });
      return;
    }

    let approvedCount = 0;
    let rejectedCount = 0;
    let reviewedCount = 0;

    for (const pending of pendingItems) {
      try {
        const verdict = await inspectAvatarWithGeminiAi({
          kind: 'custom-clothes',
          name: pending.name,
          creatorName: pending.creatorName,
          images: [{ label: 'Custom Outfit Graphic', dataUrl: pending.imageDataUrl }],
        });
        const idx = cachedCustomClothes.findIndex((c) => c.id === pending.id);
        if (idx !== -1) {
          const nextStatus: CustomClothesStatus = verdict.approved ? 'approved' : 'rejected';
          cachedCustomClothes[idx] = {
            ...cachedCustomClothes[idx],
            status: nextStatus,
            reviewNote: `AI Inspector: ${verdict.reason}`.slice(0, 140),
            reviewedAt: new Date().toISOString(),
          };
          reviewedCount += 1;
          if (verdict.approved) approvedCount += 1;
          else rejectedCount += 1;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'AI Avatar Inspector failed.';
        const status = /GEMINI_API_KEY/i.test(msg) ? 503 : 502;
        if (reviewedCount > 0) {
          saveCustomClothes(cachedCustomClothes);
        }
        res.status(status).json({
          ok: false,
          error:
            status === 503
              ? 'Gemini API key is not configured in Settings > Secrets yet.'
              : msg,
          items: cachedCustomClothes,
        });
        return;
      }
    }

    saveCustomClothes(cachedCustomClothes);
    res.json({
      ok: true,
      reviewedCount,
      approvedCount,
      rejectedCount,
      items: cachedCustomClothes,
    });
  });

  app.patch('/api/admin/custom-clothes/:id', requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const nextStatus: CustomClothesStatus | null =
      req.body?.status === 'approved'
        ? 'approved'
        : req.body?.status === 'rejected'
          ? 'rejected'
          : req.body?.status === 'pending'
            ? 'pending'
            : null;
    if (!nextStatus) {
      res.status(400).json({ error: 'Invalid status. Expected "approved" or "rejected".' });
      return;
    }
    const idx = cachedCustomClothes.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Custom clothes submission not found.' });
      return;
    }
    const rawNote =
      typeof req.body?.reviewNote === 'string'
        ? req.body.reviewNote.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 140)
        : '';
    const updated: CustomClothesRecord = {
      ...cachedCustomClothes[idx],
      status: nextStatus,
      reviewNote: rawNote || null,
      reviewedAt: nextStatus === 'pending' ? null : new Date().toISOString(),
    };
    cachedCustomClothes = [
      ...cachedCustomClothes.slice(0, idx),
      updated,
      ...cachedCustomClothes.slice(idx + 1),
    ];
    saveCustomClothes(cachedCustomClothes);

    if (nextStatus !== 'approved') {
      for (const room of partyRooms.values()) {
        let changed = false;
        for (const peer of room.peers.values()) {
          if (peer.customClothesId === id) {
            peer.customClothesId = null;
            changed = true;
          }
        }
        if (changed) broadcastRoster(room);
      }
    }

    res.json({ ok: true, item: updated });
  });

  app.delete('/api/admin/custom-clothes/:id', (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const existing = cachedCustomClothes.find((c) => c.id === id);
    if (!existing) {
      res.status(404).json({ error: 'Custom clothes item not found.' });
      return;
    }
    const isAdminCaller = verifyBearerToken(extractBearer(req)).valid;
    const callerClientId =
      normalizeClientId(req.query.clientId) ?? normalizeClientId(req.body?.clientId);
    if (!isAdminCaller && (!callerClientId || callerClientId !== existing.creatorClientId)) {
      res.status(401).json({ error: 'Unauthorized to delete this custom clothes item.' });
      return;
    }

    cachedCustomClothes = cachedCustomClothes.filter((c) => c.id !== id);
    saveCustomClothes(cachedCustomClothes);

    for (const room of partyRooms.values()) {
      let changed = false;
      for (const peer of room.peers.values()) {
        if (peer.customClothesId === id) {
          peer.customClothesId = null;
          changed = true;
        }
      }
      if (changed) broadcastRoster(room);
    }

    res.json({ ok: true });
  });

  // Owner server telemetry, leaderboard moderation & claimed usernames management
  app.get('/api/admin/server-overview', requireAdminAuth, (_req, res) => {
    let totalPeers = 0;
    const rooms: Array<{ code: string; isPrivate: boolean; players: number; shift: number }> = [];
    for (const room of partyRooms.values()) {
      totalPeers += room.peers.size;
      if (room.peers.size > 0 || room.code === 'PUBLIC') {
        rooms.push({
          code: room.code,
          isPrivate: room.isPrivateParty,
          players: room.peers.size,
          shift: room.sharedState?.shiftNumber ?? 1,
        });
      }
    }
    const openReports = cachedReports.filter((r) => r.status === 'open').length;
    res.json({
      activeRooms: rooms.length,
      rooms,
      totalConnectedPeers: totalPeers,
      leaderboardCount: leaderboardByClientId.size,
      claimedUsernamesCount: usernameByKey.size,
      openReports,
      totalReports: cachedReports.length,
      announcementsCount: cachedAnnouncements.length,
      pendingUpdate: serverUpdateState.pendingBuildId
        ? {
            webVersion: serverUpdateState.pendingWebVersion,
            title: serverUpdateState.pendingTitle,
            previewRooms: serverUpdateState.previewRooms,
          }
        : null,
    });
  });

  // Owner-gated game updates: stage, test/preview on owner's server only, or publish to all servers
  app.get('/api/admin/updates', requireAdminAuth, (_req, res) => {
    syncPendingUpdateWithActiveBuild();
    res.json({
      ok: true,
      state: serializeUpdateState(),
      rooms: Array.from(partyRooms.values())
        .filter((r) => r.peers.size > 0 || r.code === 'PUBLIC')
        .map((r) => ({
          code: r.code,
          isPrivate: r.isPrivateParty,
          players: r.peers.size,
          shift: r.sharedState?.shiftNumber ?? 1,
          previewActive: serverUpdateState.previewRooms.includes(r.code),
        })),
    });
  });

  app.post('/api/admin/updates/stage', requireAdminAuth, (req, res) => {
    const rawVersion =
      typeof req.body?.webVersion === 'string' ? req.body.webVersion.trim().slice(0, 24) : '';
    const rawTitle =
      typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : '';
    const rawNotes =
      typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 600) : '';
    const stagedId = `upd-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    serverUpdateState.pendingBuildId = stagedId;
    serverUpdateState.pendingWebVersion = rawVersion || CURRENT_APP_WEB_VERSION;
    serverUpdateState.pendingTitle =
      rawTitle || `v${serverUpdateState.pendingWebVersion} · Pending Update`;
    serverUpdateState.pendingNotes = rawNotes || defaultPendingNotes();
    serverUpdateState.detectedAt = new Date().toISOString();
    saveServerUpdateState();
    res.json({ ok: true, state: serializeUpdateState() });
  });

  app.post('/api/admin/updates/preview', requireAdminAuth, (req, res) => {
    const rawRoomCode = typeof req.body?.roomCode === 'string' ? req.body.roomCode : '';
    const roomCode = (
      resolvePartyRoomCode(rawRoomCode) ||
      normalizeRoomCode(rawRoomCode) ||
      'PUBLIC'
    ).toUpperCase();
    const enabled = req.body?.enabled !== false;

    if (enabled && !serverUpdateState.pendingBuildId) {
      res.status(400).json({ ok: false, error: 'No pending update available to preview.' });
      return;
    }

    const nextPreview = new Set(serverUpdateState.previewRooms);
    if (enabled) {
      nextPreview.add(roomCode);
    } else {
      nextPreview.delete(roomCode);
    }
    serverUpdateState.previewRooms = Array.from(nextPreview);
    saveServerUpdateState();

    const targetRoom = partyRooms.get(roomCode);
    if (targetRoom) {
      broadcastRoom(targetRoom, {
        type: 'server:update-preview',
        id: crypto.randomUUID(),
        enabled,
        roomCode,
        buildId: serverUpdateState.pendingBuildId || getActiveAppBuildId(),
        webVersion: serverUpdateState.pendingWebVersion || CURRENT_APP_WEB_VERSION,
        title: serverUpdateState.pendingTitle || 'Pending Update Preview',
        notes: serverUpdateState.pendingNotes || '',
        startedBy: OWNER_USERNAME,
        scope: 'my',
        ts: Date.now(),
      });
      pushSystemChat(
        targetRoom,
        enabled
          ? `[OWNER PREVIEW] ${OWNER_USERNAME} enabled update preview v${serverUpdateState.pendingWebVersion || CURRENT_APP_WEB_VERSION} on this server (${roomCode}) ONLY.`
          : `[OWNER PREVIEW] ${OWNER_USERNAME} ended the update preview on this server (${roomCode}).`
      );
    }

    res.json({
      ok: true,
      enabled,
      roomCode,
      state: serializeUpdateState(),
    });
  });

  app.post('/api/admin/updates/publish', requireAdminAuth, (_req, res) => {
    if (!serverUpdateState.pendingBuildId) {
      res.status(400).json({ ok: false, error: 'No pending update is currently waiting to publish.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const publishedBuildId = serverUpdateState.pendingBuildId;
    const publishedWebVersion = serverUpdateState.pendingWebVersion || CURRENT_APP_WEB_VERSION;
    const publishedTitle = serverUpdateState.pendingTitle || `Update v${publishedWebVersion}`;
    const publishedNotes = serverUpdateState.pendingNotes || defaultPendingNotes();

    serverUpdateState.publishedBuildId = publishedBuildId;
    serverUpdateState.publishedWebVersion = publishedWebVersion;
    serverUpdateState.publishedAt = nowIso;
    serverUpdateState.publishedBy = OWNER_USERNAME;
    serverUpdateState.pendingBuildId = null;
    serverUpdateState.pendingWebVersion = null;
    serverUpdateState.pendingTitle = null;
    serverUpdateState.pendingNotes = null;
    serverUpdateState.detectedAt = null;
    serverUpdateState.previewRooms = [];
    serverUpdateState.history = [
      {
        buildId: publishedBuildId,
        webVersion: publishedWebVersion,
        title: publishedTitle,
        notes: publishedNotes,
        publishedAt: nowIso,
        publishedBy: OWNER_USERNAME,
        scope: 'all' as const,
      },
      ...serverUpdateState.history,
    ].slice(0, 30);
    saveServerUpdateState();

    const allRooms = Array.from(partyRooms.values());
    let peersAffected = 0;
    const payload = {
      type: 'server:update-published',
      id: crypto.randomUUID(),
      buildId: publishedBuildId,
      webVersion: publishedWebVersion,
      title: publishedTitle,
      notes: publishedNotes,
      publishedAt: nowIso,
      publishedBy: OWNER_USERNAME,
      scope: 'all',
      ts: Date.now(),
    };
    for (const room of allRooms) {
      peersAffected += room.peers.size;
      broadcastRoom(room, payload);
      pushSystemChat(
        room,
        `[UPDATE] ${OWNER_USERNAME} published ${publishedTitle} (v${publishedWebVersion}) to ALL servers!`
      );
    }

    res.json({
      ok: true,
      roomsAffected: allRooms.length,
      peersAffected,
      state: serializeUpdateState(),
    });
  });

  app.get('/api/admin/leaderboard', requireAdminAuth, (_req, res) => {
    const entries = sortLeaderboardRecords(
      Array.from(leaderboardByClientId.values()).map((rec) => {
        const locked = usernameByClientId.get(rec.clientId);
        return locked ? { ...rec, playerName: locked.name } : rec;
      }),
      'shift'
    );
    res.json({ entries });
  });

  app.delete('/api/admin/leaderboard/:clientId', requireAdminAuth, (req, res) => {
    const clientId = normalizeClientId(req.params.clientId);
    if (!clientId || !leaderboardByClientId.delete(clientId)) {
      res.status(404).json({ error: 'Leaderboard entry not found.' });
      return;
    }
    saveLeaderboard();
    res.json({ ok: true });
  });

  app.post('/api/admin/leaderboard/reset', requireAdminAuth, (_req, res) => {
    leaderboardByClientId.clear();
    saveLeaderboard();
    res.json({ ok: true });
  });

  app.get('/api/admin/usernames', requireAdminAuth, (_req, res) => {
    const usernames = Array.from(usernameByKey.values()).sort((a, b) =>
      b.lockedAt.localeCompare(a.lockedAt)
    );
    res.json({ usernames });
  });

  app.delete('/api/admin/usernames/:key', requireAdminAuth, (req, res) => {
    const key = typeof req.params.key === 'string' ? req.params.key.trim().toLowerCase() : '';
    if (!key) {
      res.status(400).json({ error: 'Invalid username key.' });
      return;
    }
    if (isOwnerUsername(key)) {
      res.status(403).json({ error: 'Owner username cannot be released.' });
      return;
    }
    const rec = usernameByKey.get(key);
    if (!rec) {
      res.status(404).json({ error: 'Username record not found.' });
      return;
    }
    usernameByKey.delete(key);
    if (usernameByClientId.get(rec.clientId)?.key === key) {
      usernameByClientId.delete(rec.clientId);
    }
    saveClaimedUsernames();
    res.json({ ok: true });
  });

  // Owner-only (raed020160) Staff Admin grant & revoke management
  app.get('/api/admin/staff-admins', requireAdminAuth, (_req, res) => {
    const staffAdmins = Array.from(staffAdminsByKey.values()).sort((a, b) =>
      b.grantedAt.localeCompare(a.grantedAt)
    );
    res.json({ staffAdmins });
  });

  app.post('/api/admin/staff-admins/grant', requireAdminAuth, (_req, res) => {
    res.status(403).json({
      error: 'All admin & game tool access is restricted exclusively to raed020160.',
    });
  });

  app.post('/api/admin/staff-admins/revoke', requireAdminAuth, (req, res) => {
    const rawKey =
      typeof req.body?.key === 'string'
        ? req.body.key
        : typeof req.body?.username === 'string'
          ? req.body.username
          : '';
    const clientId = normalizeClientId(req.body?.clientId);
    const removed = revokeStaffAdminRecord(rawKey, clientId);
    if (!removed) {
      res.status(404).json({ error: 'Staff Admin grant not found.' });
      return;
    }
    const staffAdmins = Array.from(staffAdminsByKey.values()).sort((a, b) =>
      b.grantedAt.localeCompare(a.grantedAt)
    );
    res.json({ ok: true, staffAdmins });
  });

  app.delete('/api/admin/staff-admins/:key', requireAdminAuth, (req, res) => {
    const rawKey = typeof req.params.key === 'string' ? req.params.key : '';
    const removed = revokeStaffAdminRecord(rawKey, null);
    if (!removed) {
      res.status(404).json({ error: 'Staff Admin grant not found.' });
      return;
    }
    const staffAdmins = Array.from(staffAdminsByKey.values()).sort((a, b) =>
      b.grantedAt.localeCompare(a.grantedAt)
    );
    res.json({ ok: true, staffAdmins });
  });

  // Staff Admin delegation disabled — all access belongs strictly to raed020160
  app.get('/api/staff-admin/status', (_req, res) => {
    res.json({ granted: false, token: null });
  });

  app.post('/api/staff-admin/authorize-action', (_req, res) => {
    res.status(403).json({
      error: 'All admin & game tool access is restricted exclusively to raed020160.',
    });
  });

  // Public owner announcements (for all players to check what raed020160 plans to do)
  app.get('/api/announcements', (_req, res) => {
    res.json({
      announcements: sortAnnouncements(cachedAnnouncements).slice(0, 50),
    });
  });

  // Owner-only announcement management (raed020160)
  app.post('/api/admin/announcements', requireAdminAuth, (req, res) => {
    const rawTitle =
      typeof req.body?.title === 'string'
        ? req.body.title.replace(/[\r\n\t]/g, ' ').trim().slice(0, 80)
        : '';
    const rawMessage =
      typeof req.body?.message === 'string'
        ? req.body.message.trim().slice(0, 600)
        : '';
    if (rawMessage.length < 3) {
      res.status(400).json({ error: 'Announcement message must be at least 3 characters.' });
      return;
    }

    const rawTag = typeof req.body?.tag === 'string' ? req.body.tag.trim() : 'plan';
    const tag: AnnouncementTag = ALLOWED_ANNOUNCEMENT_TAGS.has(rawTag as AnnouncementTag)
      ? (rawTag as AnnouncementTag)
      : 'plan';
    const pinned = Boolean(req.body?.pinned);
    const broadcastLive = req.body?.broadcastLive !== false;

    const entry: StoredAnnouncement = {
      id: `ANN-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      title: rawTitle,
      message: rawMessage,
      tag,
      pinned,
      author: OWNER_USERNAME,
      createdAt: new Date().toISOString(),
    };

    cachedAnnouncements = sortAnnouncements([entry, ...cachedAnnouncements]).slice(0, 100);
    saveAnnouncements(cachedAnnouncements);

    if (broadcastLive) {
      const liveText = rawTitle ? `${rawTitle} — ${rawMessage}` : rawMessage;
      for (const room of partyRooms.values()) {
        broadcastRoom(room, {
          type: 'server:announcement',
          text: liveText.slice(0, 160),
          sender: OWNER_USERNAME,
          ts: Date.now(),
        });
        pushSystemChat(room, `[${OWNER_USERNAME}] ${liveText.slice(0, 160)}`);
      }
    }

    res.status(201).json({
      ok: true,
      announcement: entry,
      announcements: sortAnnouncements(cachedAnnouncements).slice(0, 50),
    });
  });

  app.post('/api/admin/event', requireAdminAuth, (req, res) => {
    const rawEventId = typeof req.body?.eventId === 'string' ? req.body.eventId.trim().toLowerCase() : '';
    const scope: 'my' | 'all' = req.body?.scope === 'all' ? 'all' : 'my';
    const rawRoomCode = typeof req.body?.roomCode === 'string' ? req.body.roomCode : '';
    const resolvedCode = resolvePartyRoomCode(rawRoomCode) || normalizeRoomCode(rawRoomCode) || 'PUBLIC';

    let targetRooms: ServerPartyRoom[] = [];
    if (scope === 'all') {
      targetRooms = Array.from(partyRooms.values());
    } else {
      const target = partyRooms.get(resolvedCode);
      if (target) targetRooms = [target];
    }

    const result = dispatchServerEventToRooms(targetRooms, rawEventId, scope);
    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.error });
      return;
    }

    res.json({
      ok: true,
      eventId: result.eventId,
      label: result.label,
      scope,
      roomsAffected: targetRooms.length,
    });
  });

  app.post('/api/admin/abuse', requireAdminAuth, (req, res) => {
    const rawAbuseAction =
      typeof req.body?.abuseAction === 'string'
        ? req.body.abuseAction.trim().toLowerCase()
        : '';
    const scope: 'my' | 'all' = req.body?.scope === 'my' ? 'my' : 'all';
    const targetScope: 'others' | 'all' = req.body?.targetScope === 'others' ? 'others' : 'all';
    const rawRoomCode = typeof req.body?.roomCode === 'string' ? req.body.roomCode : '';
    const resolvedCode =
      resolvePartyRoomCode(rawRoomCode) || normalizeRoomCode(rawRoomCode) || 'PUBLIC';
    const senderClientId = normalizeClientId(req.body?.clientId);

    let targetRooms: ServerPartyRoom[] = [];
    if (scope === 'all') {
      targetRooms = Array.from(partyRooms.values());
    } else {
      const target = partyRooms.get(resolvedCode);
      if (target) targetRooms = [target];
    }

    const result = dispatchGlobalAdminAbuse({
      targetRooms,
      abuseAction: rawAbuseAction,
      scope,
      targetScope,
      senderClientId,
      message: req.body?.message,
      liveTyping: Boolean(req.body?.liveTyping),
      amount: req.body?.amount,
      count: req.body?.count,
      item: req.body?.item,
    });

    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.error });
      return;
    }

    res.json({
      ok: true,
      abuseAction: result.abuseAction,
      label: result.label,
      scope,
      targetScope,
      roomsAffected: targetRooms.length,
      peersAffected: result.peersAffected,
    });
  });

  app.patch('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const idx = cachedAnnouncements.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }

    const current = cachedAnnouncements[idx];
    const nextPinned =
      typeof req.body?.pinned === 'boolean' ? req.body.pinned : current.pinned;
    const nextTitle =
      typeof req.body?.title === 'string'
        ? req.body.title.replace(/[\r\n\t]/g, ' ').trim().slice(0, 80)
        : current.title;
    const nextMessage =
      typeof req.body?.message === 'string' && req.body.message.trim().length >= 3
        ? req.body.message.trim().slice(0, 600)
        : current.message;
    const rawTag = typeof req.body?.tag === 'string' ? req.body.tag.trim() : current.tag;
    const nextTag: AnnouncementTag = ALLOWED_ANNOUNCEMENT_TAGS.has(rawTag as AnnouncementTag)
      ? (rawTag as AnnouncementTag)
      : current.tag;

    const updated: StoredAnnouncement = {
      ...current,
      title: nextTitle,
      message: nextMessage,
      tag: nextTag,
      pinned: nextPinned,
    };

    cachedAnnouncements = sortAnnouncements([
      ...cachedAnnouncements.slice(0, idx),
      updated,
      ...cachedAnnouncements.slice(idx + 1),
    ]);
    saveAnnouncements(cachedAnnouncements);

    res.json({
      ok: true,
      announcement: updated,
      announcements: sortAnnouncements(cachedAnnouncements).slice(0, 50),
    });
  });

  app.delete('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const prevLen = cachedAnnouncements.length;
    cachedAnnouncements = cachedAnnouncements.filter((a) => a.id !== id);
    if (cachedAnnouncements.length === prevLen) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    saveAnnouncements(cachedAnnouncements);
    res.json({
      ok: true,
      announcements: sortAnnouncements(cachedAnnouncements).slice(0, 50),
    });
  });

  app.get('/api/leaderboard', (req, res) => {
    const rawSort = typeof req.query.sort === 'string' ? req.query.sort : 'shift';
    const sort: LeaderboardSortKey =
      rawSort === 'burgers' || rawSort === 'money' ? rawSort : 'shift';
    const requesterClientId = normalizeClientId(req.query.clientId);

    const all = Array.from(leaderboardByClientId.values())
      .map((rec) => {
        const locked = usernameByClientId.get(rec.clientId);
        return locked ? { ...rec, playerName: locked.name } : rec;
      })
      .filter((rec) => !isOwnerUsername(rec.playerName));

    const sortedShift = sortLeaderboardRecords(all, 'shift');
    const sortedBurgers = sortLeaderboardRecords(all, 'burgers');
    const sortedMoney = sortLeaderboardRecords(all, 'money');

    const activeSorted =
      sort === 'burgers' ? sortedBurgers : sort === 'money' ? sortedMoney : sortedShift;

    const entries = activeSorted
      .slice(0, 50)
      .map((rec, idx) => serializeLeaderboardEntry(rec, idx + 1, requesterClientId));

    const findRank = (list: StoredLeaderboardRecord[]) => {
      if (!requesterClientId) return null;
      const idx = list.findIndex((r) => r.clientId === requesterClientId);
      return idx >= 0 ? idx + 1 : null;
    };

    const myRecord = requesterClientId
      ? all.find((r) => r.clientId === requesterClientId) ?? null
      : null;
    const activeRank = findRank(activeSorted);

    res.json({
      sort,
      entries,
      totalPlayers: all.length,
      myEntry:
        myRecord && activeRank
          ? serializeLeaderboardEntry(myRecord, activeRank, requesterClientId)
          : null,
      myRanks: {
        shift: findRank(sortedShift),
        burgers: findRank(sortedBurgers),
        money: findRank(sortedMoney),
      },
    });
  });

  app.post('/api/leaderboard/submit', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(leaderboardAttempts, ip, 60, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many leaderboard updates. Please wait a moment.' });
      return;
    }

    const clientId = normalizeClientId(req.body?.clientId);
    if (!clientId) {
      res.status(400).json({ error: 'Invalid client session ID.' });
      return;
    }

    const tokenValid = verifyBearerToken(extractBearer(req)).valid;
    const lockedUser = usernameByClientId.get(clientId);
    let resolvedName = lockedUser?.name ?? cleanUsernameInput(req.body?.playerName);
    if (!resolvedName) {
      res.status(400).json({ error: 'Valid player name is required.' });
      return;
    }
    if (isOwnerUsername(resolvedName)) {
      if (leaderboardByClientId.delete(clientId)) {
        saveLeaderboard();
      }
      if (!tokenValid && lockedUser?.clientId !== clientId) {
        res.status(403).json({ error: 'Reserved owner username cannot be claimed without verification.' });
        return;
      }
      res.json({ ok: true, skipped: true });
      return;
    }

    const stats = req.body?.stats as Record<string, unknown> | undefined;
    if (!stats || typeof stats !== 'object') {
      res.status(400).json({ error: 'Invalid career stats payload.' });
      return;
    }

    const incomingShift = clampInt(stats.highestShiftReached, 1, 1_000_000, 1);
    const incomingBurgers = clampInt(stats.totalBurgersServed, 0, 1_000_000, 0);
    const incomingGrilled = clampInt(stats.totalBurgersGrilled, 0, 1_000_000, 0);
    const incomingMoney = clampMoney(stats.totalMoneyEarned);
    const incomingOrders = clampInt(stats.totalOrdersServed, 0, 1_000_000, 0);
    const incomingBestShift = clampMoney(stats.highestShiftScore, 10_000_000);
    const incomingStreak = clampInt(stats.highestStreak, 0, 10_000, 0);
    const incomingShiftsDone = clampInt(stats.shiftsCompleted, 0, 100_000, 0);
    const incomingChallenges = clampInt(stats.challengesCompleted, 0, 100_000, 0);
    const incomingDailyMissions = clampInt(stats.dailyMissionsCompleted, 0, 100_000, 0);
    const incomingBadgesCount = clampInt(
      Array.isArray(stats.unlockedBadges) ? stats.unlockedBadges.length : stats.unlockedBadgesCount,
      0,
      100,
      0
    );
    const incomingCredits = clampInt(stats.credits, 0, 10_000_000, 0);
    const incomingDailyStreak = clampInt(stats.dailyStreak, 0, 10_000, 0);
    const incomingBestDailyStreak = clampInt(
      stats.bestDailyStreak,
      incomingDailyStreak,
      10_000,
      incomingDailyStreak
    );
    const incomingCleanups = clampInt(stats.totalCleanups, 0, 1_000_000, 0);

    // Do not clutter leaderboard with untouched zero-progress profiles
    if (
      incomingOrders <= 0 &&
      incomingBurgers <= 0 &&
      incomingGrilled <= 0 &&
      incomingCleanups <= 0 &&
      incomingMoney <= 0 &&
      incomingShift <= 1 &&
      !leaderboardByClientId.has(clientId)
    ) {
      res.json({ ok: true, skipped: true });
      return;
    }

    const prev = leaderboardByClientId.get(clientId);
    const next: StoredLeaderboardRecord = {
      clientId,
      playerName: resolvedName,
      highestShiftReached: Math.max(prev?.highestShiftReached ?? 1, incomingShift),
      totalBurgersServed: Math.max(prev?.totalBurgersServed ?? 0, incomingBurgers),
      totalBurgersGrilled: Math.max(prev?.totalBurgersGrilled ?? 0, incomingGrilled),
      totalMoneyEarned: Math.max(prev?.totalMoneyEarned ?? 0, incomingMoney),
      totalOrdersServed: Math.max(prev?.totalOrdersServed ?? 0, incomingOrders),
      highestShiftScore: Math.max(prev?.highestShiftScore ?? 0, incomingBestShift),
      highestStreak: Math.max(prev?.highestStreak ?? 0, incomingStreak),
      shiftsCompleted: Math.max(prev?.shiftsCompleted ?? 0, incomingShiftsDone),
      challengesCompleted: Math.max(prev?.challengesCompleted ?? 0, incomingChallenges),
      dailyMissionsCompleted: Math.max(prev?.dailyMissionsCompleted ?? 0, incomingDailyMissions),
      unlockedBadgesCount: Math.max(prev?.unlockedBadgesCount ?? 0, incomingBadgesCount),
      credits: Math.max(prev?.credits ?? 0, incomingCredits),
      dailyStreak: incomingDailyStreak,
      bestDailyStreak: Math.max(
        prev?.bestDailyStreak ?? 0,
        incomingBestDailyStreak,
        incomingDailyStreak
      ),
      totalCleanups: Math.max(prev?.totalCleanups ?? 0, incomingCleanups),
      updatedAt: new Date().toISOString(),
    };

    leaderboardByClientId.set(clientId, next);
    saveLeaderboard();
    res.json({ ok: true });
  });

  app.get('/api/version', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    syncPendingUpdateWithActiveBuild();
    const rawRoom = typeof req.query.roomCode === 'string' ? req.query.roomCode.trim() : '';
    const roomCode = (resolvePartyRoomCode(rawRoom) || normalizeRoomCode(rawRoom) || 'PUBLIC').toUpperCase();
    const previewActiveForRoom =
      Boolean(serverUpdateState.pendingBuildId) &&
      serverUpdateState.previewRooms.includes(roomCode);
    res.json({
      buildId: getActiveAppBuildId(),
      webVersion: CURRENT_APP_WEB_VERSION,
      publishedBuildId: serverUpdateState.publishedBuildId,
      publishedWebVersion: serverUpdateState.publishedWebVersion,
      publishedAt: serverUpdateState.publishedAt,
      hasPendingUpdate: Boolean(serverUpdateState.pendingBuildId),
      pendingBuildId: serverUpdateState.pendingBuildId,
      pendingWebVersion: serverUpdateState.pendingWebVersion,
      pendingTitle: serverUpdateState.pendingTitle,
      previewActiveForRoom,
      serverTime: Date.now(),
    });
  });

  app.get('/api/verify-game-link', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const checkedAt = Date.now();
    if (!rawUrl || rawUrl.length > 1024) {
      res.status(400).json({
        verified: false,
        title: '',
        bio: '',
        reason: 'Invalid or missing URL.',
        source: 'invalid',
        checkedAt,
      });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({
        verified: false,
        title: '',
        bio: '',
        reason: 'URL could not be parsed.',
        source: 'invalid',
        checkedAt,
      });
      return;
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      res.status(400).json({
        verified: false,
        title: '',
        bio: '',
        reason: 'Only http/https links are allowed.',
        source: 'invalid',
        checkedAt,
      });
      return;
    }

    const extractHtmlBio = (html: string) => {
      const decodeHtml = (s: string) =>
        s
          .replace(/&amp;/gi, '&')
          .replace(/&quot;/gi, '"')
          .replace(/&#39;|&apos;/gi, "'")
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .replace(/\s+/g, ' ')
          .trim();

      const getMeta = (attr: 'name' | 'property', key: string) => {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const reA = new RegExp(
          `<meta[^>]+${attr}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
          'i'
        );
        const reB = new RegExp(
          `<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${escaped}["']`,
          'i'
        );
        const match = html.match(reA) || html.match(reB);
        return match ? decodeHtml(match[1]) : '';
      };

      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const htmlTitle = titleMatch ? decodeHtml(titleMatch[1]) : '';
      const ogTitle = getMeta('property', 'og:title');
      const metaDesc = getMeta('name', 'description');
      const ogDesc = getMeta('property', 'og:description');
      const twDesc = getMeta('name', 'twitter:description');
      const title = ogTitle || htmlTitle;
      const bio = ogDesc || metaDesc || twDesc;

      let ldGameName = '';
      let ldGameDesc = '';
      const ldMatches = html.matchAll(
        /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      );
      for (const m of ldMatches) {
        try {
          const obj = JSON.parse(m[1]) as {
            '@type'?: unknown;
            name?: unknown;
            description?: unknown;
          };
          if (String(obj['@type'] || '').toLowerCase().includes('game')) {
            if (typeof obj.name === 'string') ldGameName = decodeHtml(obj.name);
            if (typeof obj.description === 'string') ldGameDesc = decodeHtml(obj.description);
            break;
          }
        } catch {
          // Ignore malformed ld+json blocks
        }
      }

      const finalTitle = title || ldGameName;
      const finalBio = bio || ldGameDesc;
      const combined = `${finalTitle} ${finalBio} ${ldGameName} ${ldGameDesc}`.toLowerCase();
      const hasGameName =
        combined.includes('my shift at arbish bites') || combined.includes('arbish bites');
      const hasGameplayBio =
        combined.includes('burger') ||
        combined.includes('makkah') ||
        combined.includes('restaurant') ||
        combined.includes('shift') ||
        combined.includes('grill');

      const verified = hasGameName && hasGameplayBio;
      let reason = 'Verified real game bio matches My Shift at Arbish Bites.';
      if (!finalTitle && !finalBio) {
        reason = 'Page did not expose a game title or bio (may be blocked or offline).';
      } else if (!hasGameName) {
        reason = 'Page title/bio does not mention My Shift at Arbish Bites.';
      } else if (!hasGameplayBio) {
        reason = 'Page bio does not describe the real burger restaurant shift game.';
      }
      return {
        verified,
        title: finalTitle.slice(0, 140),
        bio: finalBio.slice(0, 260),
        reason,
      };
    };

    const forwardedProto =
      (typeof req.headers['x-forwarded-proto'] === 'string'
        ? req.headers['x-forwarded-proto'].split(',')[0].trim()
        : '') || (req.secure ? 'https' : 'http');
    const hostHeader =
      (typeof req.headers['x-forwarded-host'] === 'string'
        ? req.headers['x-forwarded-host'].split(',')[0].trim()
        : '') ||
      req.get('host') ||
      `localhost:${PORT}`;
    const serverOrigin = `${forwardedProto}://${hostHeader}`.toLowerCase();
    const reqOrigin = parsed.origin.toLowerCase();
    const ownDeploymentHosts = new Set([
      'ais-dev-cetpyeg3baq2upv3brndxo-567935614621.europe-west2.run.app',
      'ais-pre-cetpyeg3baq2upv3brndxo-567935614621.europe-west2.run.app',
    ]);
    const hostnameLower = parsed.hostname.toLowerCase();
    const isLocalHost =
      hostnameLower === 'localhost' ||
      hostnameLower === '127.0.0.1' ||
      reqOrigin === serverOrigin;
    const isOwnDeployment = ownDeploymentHosts.has(hostnameLower);

    const verifyFromLocalHtml = (source: string): boolean => {
      const htmlCandidates = [
        path.resolve(process.cwd(), 'dist', 'index.html'),
        path.resolve(process.cwd(), 'index.html'),
      ];
      for (const filePath of htmlCandidates) {
        if (fs.existsSync(filePath)) {
          try {
            const html = fs.readFileSync(filePath, 'utf8').slice(0, 65536);
            const result = extractHtmlBio(html);
            res.json({ ...result, source, checkedAt });
            return true;
          } catch {
            // Try next candidate
          }
        }
      }
      return false;
    };

    if (isLocalHost) {
      if (verifyFromLocalHtml('local-html')) return;
      res.json({
        verified: false,
        title: '',
        bio: '',
        reason: 'Could not read local index.html to verify the game bio.',
        source: 'local-missing',
        checkedAt,
      });
      return;
    }

    // Strict SSRF allowlist: only check HTTPS *.run.app game deployments remotely
    if (parsed.protocol !== 'https:' || !hostnameLower.endsWith('.run.app')) {
      res.json({
        verified: false,
        title: '',
        bio: '',
        reason: `Blocked unverified host "${parsed.hostname}" — only official game URLs are allowed.`,
        source: 'blocked-host',
        checkedAt,
      });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      const fetchRes = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'User-Agent': 'ArbishBitesLinkVerifier/1.0',
        },
      });
      clearTimeout(timeout);
      const finalUrl = new URL(fetchRes.url || parsed.toString());
      if (!finalUrl.hostname.toLowerCase().endsWith('.run.app')) {
        res.json({
          verified: false,
          title: '',
          bio: '',
          reason: `Link redirected to "${finalUrl.hostname}" instead of the real game.`,
          source: 'redirect-mismatch',
          checkedAt,
        });
        return;
      }
      const reader = fetchRes.body?.getReader();
      let html = '';
      if (reader) {
        const decoder = new TextDecoder();
        let bytes = 0;
        while (bytes < 98304) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          html += decoder.decode(value, { stream: true });
          if (html.toLowerCase().includes('</head>')) break;
        }
        reader.cancel().catch(() => {});
      } else {
        html = (await fetchRes.text()).slice(0, 98304);
      }
      const result = extractHtmlBio(html);
      // AI Studio's preview/shared links return a "Cookie check" auth interstitial to cookie-less server fetches.
      // For this app's own verified dev/shared host pair only, check this build's real local index.html bio.
      if (
        !result.verified &&
        isOwnDeployment &&
        result.title.trim().toLowerCase() === 'cookie check' &&
        verifyFromLocalHtml('own-app-bio')
      ) {
        return;
      }
      res.json({ ...result, source: 'remote-html', checkedAt });
    } catch {
      clearTimeout(timeout);
      if (isOwnDeployment && verifyFromLocalHtml('own-app-bio')) {
        return;
      }
      res.json({
        verified: false,
        title: '',
        bio: '',
        reason: 'Could not reach this link to verify its game bio right now.',
        source: 'fetch-error',
        checkedAt,
      });
    }
  });

  app.get('/api/download/mac-app', (req, res) => {
    const rawOrigin = typeof req.query.origin === 'string' ? req.query.origin.trim() : '';
    const forwardedProto =
      (typeof req.headers['x-forwarded-proto'] === 'string'
        ? req.headers['x-forwarded-proto'].split(',')[0].trim()
        : '') || (req.secure ? 'https' : 'http');
    const hostHeader =
      (typeof req.headers['x-forwarded-host'] === 'string'
        ? req.headers['x-forwarded-host'].split(',')[0].trim()
        : '') ||
      req.get('host') ||
      `localhost:${PORT}`;
    const fallbackOrigin = `${forwardedProto}://${hostHeader}`;

    let targetUrl = fallbackOrigin;
    if (rawOrigin) {
      try {
        const parsed = new URL(rawOrigin);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          targetUrl = parsed.origin;
        }
      } catch {
        // Keep server-derived fallbackOrigin
      }
    }

    const iconCandidates = [
      path.resolve(process.cwd(), 'public', 'mac-dock-512x512.png'),
      path.resolve(process.cwd(), 'dist', 'mac-dock-512x512.png'),
      path.resolve(process.cwd(), 'public', 'pwa-512x512.png'),
      path.resolve(process.cwd(), 'dist', 'pwa-512x512.png'),
    ];
    let png512: Buffer | null = null;
    for (const candidate of iconCandidates) {
      try {
        if (fs.existsSync(candidate)) {
          png512 = fs.readFileSync(candidate);
          break;
        }
      } catch {
        // Try next icon path
      }
    }

    const icnsBuf = buildMacIcnsFromPng512(png512);
    const safeShellUrl = targetUrl.replace(/'/g, `'\\''`);
    const appBase = 'My Shift at Arbish Bites.app';

    const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>My Shift at Arbish Bites</string>
  <key>CFBundleDisplayName</key>
  <string>My Shift at Arbish Bites</string>
  <key>CFBundleIdentifier</key>
  <string>com.arbishbites.myshift</string>
  <key>CFBundleVersion</key>
  <string>3.2.0</string>
  <key>CFBundleShortVersionString</key>
  <string>3.2.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>LSApplicationCategoryType</key>
  <string>public.app-category.games</string>
  <key>CFBundleExecutable</key>
  <string>MyShiftAtArbishBites</string>
  <key>CFBundleIconFile</key>
  <string>AppIconV2</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
`;

    const launcherScript = `#!/bin/bash
GAME_URL='${safeShellUrl}'
LAUNCH_URL="$GAME_URL/?_launch=$(date +%s)"
if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  nohup "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --app="$LAUNCH_URL" >/dev/null 2>&1 &
elif [ -x "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" ]; then
  nohup "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --app="$LAUNCH_URL" >/dev/null 2>&1 &
elif [ -x "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" ]; then
  nohup "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" --app="$LAUNCH_URL" >/dev/null 2>&1 &
elif [ -d "/Applications/Arc.app" ]; then
  open -a "Arc" "$LAUNCH_URL"
elif [ -d "/Applications/Safari.app" ]; then
  open -a "Safari" "$LAUNCH_URL"
else
  open "$LAUNCH_URL"
fi
`;

    const readmeTxt = `My Shift at Arbish Bites (v3.2) — Mac Installation
=================================================

1. Drag "My Shift at Arbish Bites.app" into your Applications folder (choose Replace if updating an older copy).
2. Drag it from Applications onto the left side of your Mac Dock.
3. Double-click to play! (If macOS asks for permission on first launch, Right-click the app -> Open -> Open.)
`;

    const entries: Array<{ name: string; data: Buffer; mode: number }> = [
      { name: `${appBase}/`, data: Buffer.alloc(0), mode: 0o040755 },
      { name: `${appBase}/Contents/`, data: Buffer.alloc(0), mode: 0o040755 },
      { name: `${appBase}/Contents/MacOS/`, data: Buffer.alloc(0), mode: 0o040755 },
      { name: `${appBase}/Contents/Resources/`, data: Buffer.alloc(0), mode: 0o040755 },
      { name: `${appBase}/Contents/Info.plist`, data: Buffer.from(infoPlist, 'utf8'), mode: 0o100644 },
      {
        name: `${appBase}/Contents/MacOS/MyShiftAtArbishBites`,
        data: Buffer.from(launcherScript, 'utf8'),
        mode: 0o100755,
      },
      { name: `${appBase}/Contents/Resources/AppIconV2.icns`, data: icnsBuf, mode: 0o100644 },
      { name: 'README - How to Install.txt', data: Buffer.from(readmeTxt, 'utf8'), mode: 0o100644 },
    ];

    const zipBuffer = buildStoreZipArchive(entries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="My Shift at Arbish Bites.app.zip"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(zipBuffer);
  });

  app.get('/roblox', (req, res) => {
    const rawName = typeof req.query.restaurantName === 'string' ? req.query.restaurantName.trim() : '';
    const restaurantName = rawName.slice(0, 32) || 'ARBISH BITES';
    const encodedBrand = encodeURIComponent(restaurantName);
    const scriptsPayload = JSON.stringify({
      menu: ROBLOX_MENU_MODULE_LUA,
      server: ROBLOX_SERVER_SCRIPT_LUA,
      client: ROBLOX_CLIENT_SCRIPT_LUA,
      readme: ROBLOX_STUDIO_README_TXT,
    }).replace(/</g, '\\u003c');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>My Shift at Arbish Bites — Roblox Version</title>
  <meta name="description" content="Download and publish the Roblox Studio version of My Shift at Arbish Bites with the Makkah restaurant map, Drive-Thru, Mosque neighborhood, Future Lighting, and Luau scripts." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #09090b;
      --surface: #121216;
      --surface-alt: #18181f;
      --border: rgba(255, 255, 255, 0.1);
      --text: #f4f4f5;
      --muted: #a1a1aa;
      --accent: #38bdf8;
      --accent-ink: #082f49;
      --brand: #ef4444;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    a { color: inherit; text-decoration: none; }
    button { font-family: inherit; cursor: pointer; }
    .container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(9, 9, 11, 0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 32px;
      min-height: 64px;
    }
    .wordmark {
      font-family: 'Outfit', sans-serif;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.02em;
      white-space: nowrap;
      flex-shrink: 0;
    }
    nav {
      display: flex;
      align-items: center;
      gap: 24px;
      font-size: 14px;
      font-weight: 500;
      color: var(--muted);
    }
    nav a { white-space: nowrap; flex-shrink: 0; transition: color 150ms ease; }
    nav a:hover { color: var(--text); }
    .header-actions { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      border: 1px solid transparent;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 150ms ease, border-color 150ms ease, transform 150ms ease;
    }
    .btn:active { transform: translateY(1px); }
    .btn-primary { background: var(--accent); color: #09090b; }
    .btn-primary:hover { background: #7dd3fc; }
    .btn-secondary { background: var(--surface-alt); color: var(--text); border-color: var(--border); }
    .btn-secondary:hover { background: #22222c; border-color: rgba(255,255,255,0.2); }
    .btn-ghost { background: transparent; color: var(--muted); border-color: var(--border); padding: 8px 14px; }
    .btn-ghost:hover { color: var(--text); border-color: rgba(255,255,255,0.25); }
    main { padding: 56px 0 72px; }
    .hero {
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 32px;
      align-items: stretch;
      padding-bottom: 48px;
      border-bottom: 1px solid var(--border);
    }
    .meta-line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--muted);
      margin-bottom: 14px;
    }
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: clamp(2.1rem, 4vw, 3.35rem);
      font-weight: 800;
      line-height: 1.08;
      letter-spacing: -0.025em;
      margin: 0 0 16px;
      text-wrap: balance;
    }
    .lead {
      font-size: 16px;
      color: #d4d4d8;
      max-width: 60ch;
      margin: 0 0 24px;
    }
    .cta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
    .share-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 10px 8px 14px;
    }
    .share-url {
      flex: 1;
      min-width: 0;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #bae6fd;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .spec-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }
    .spec-panel h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 6px;
    }
    .spec-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .spec-item {
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .spec-val {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--text);
    }
    .spec-lbl { font-size: 12px; color: var(--muted); }
    section { padding: 48px 0; border-bottom: 1px solid var(--border); }
    section:last-of-type { border-bottom: none; }
    .section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
    }
    .section-head h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 24px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.015em;
    }
    .section-sub { font-size: 14px; color: var(--muted); margin: 0; }
    .bento {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
    }
    .card-span-2 { grid-column: span 2; }
    .card h3 {
      font-family: 'Outfit', sans-serif;
      font-size: 16px;
      font-weight: 700;
      margin: 0 0 8px;
    }
    .card p { font-size: 14px; color: var(--muted); margin: 0; }
    .tabs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }
    .tab-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 4px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
    }
    .tab-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 7px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .tab-btn.active { background: var(--accent); color: #09090b; }
    pre {
      margin: 0;
      padding: 18px;
      background: #0c0c10;
      border: 1px solid var(--border);
      border-radius: 12px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.55;
      color: #e4e4e7;
      overflow: auto;
      max-height: 400px;
      white-space: pre;
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .step-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--accent);
      margin-bottom: 6px;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 28px 0 40px;
      font-size: 13px;
      color: var(--muted);
    }
    .footer-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    @media (max-width: 900px) {
      .hero { grid-template-columns: 1fr; }
      .bento, .steps { grid-template-columns: 1fr; }
      .card-span-2 { grid-column: span 1; }
      nav { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container topbar">
      <a href="/" class="wordmark">Arbish Bites</a>
      <nav>
        <a href="#overview" data-i18n="navOverview">Overview</a>
        <a href="#features" data-i18n="navFeatures">World Map</a>
        <a href="#scripts" data-i18n="navScripts">Luau Scripts</a>
        <a href="#guide" data-i18n="navGuide">Studio Guide</a>
      </nav>
      <div class="header-actions">
        <button type="button" id="langBtn" class="btn btn-ghost">العربية</button>
        <a href="/" class="btn btn-secondary" data-i18n="backGame">Play Web Game</a>
      </div>
    </div>
  </header>

  <main class="container">
    <section id="overview" class="hero">
      <div>
        <div class="meta-line">
          <span data-i18n="metaEdition">Roblox Studio Version</span>
          <span aria-hidden="true">·</span>
          <span data-i18n="metaMap">Makkah Map</span>
          <span aria-hidden="true">·</span>
          <span data-i18n="metaLighting">Future Lighting</span>
        </div>
        <h1 data-i18n="heroTitle">My Shift at Arbish Bites for Roblox Studio</h1>
        <p class="lead" data-i18n="heroDesc">
          Download the standalone Roblox Studio world file and Luau server/client scripts matching the Makkah restaurant layout, Drive-Thru lane, Mosque neighborhood, AI Crew, and 12-item kitchen.
        </p>
        <div class="cta-row">
          <a href="/api/download/roblox-place?restaurantName=${encodedBrand}" download="My Shift at Arbish Bites.rbxlx" class="btn btn-primary" data-i18n="downloadPlace">Download Studio World (.rbxlx)</a>
          <a href="/api/download/roblox-pack?restaurantName=${encodedBrand}" download="My Shift at Arbish Bites - Roblox Studio Pack.zip" class="btn btn-secondary" data-i18n="downloadPack">Download Full Studio Pack (.zip)</a>
        </div>
        <div class="share-bar">
          <span id="shareUrlText" class="share-url">/roblox</span>
          <button type="button" id="copyLinkBtn" class="btn btn-ghost" data-i18n="copyLink">Copy Link</button>
        </div>
      </div>

      <aside class="spec-panel">
        <div>
          <h2 data-i18n="specTitle">Included World Architecture</h2>
          <p class="section-sub" data-i18n="specSub">Ready to open directly in Roblox Studio and publish to multiplayer servers.</p>
        </div>
        <div class="spec-grid">
          <div class="spec-item">
            <div class="spec-val">1,800 x 1,800</div>
            <div class="spec-lbl" data-i18n="specMap">Makkah City Studs Footprint</div>
          </div>
          <div class="spec-item">
            <div class="spec-val">12</div>
            <div class="spec-lbl" data-i18n="specMenu">Cookable Menu Items</div>
          </div>
          <div class="spec-item">
            <div class="spec-val">8</div>
            <div class="spec-lbl" data-i18n="specStations">Kitchen & City Stations</div>
          </div>
          <div class="spec-item">
            <div class="spec-val">Future</div>
            <div class="spec-lbl" data-i18n="specLight">Roblox Studio Lighting Engine</div>
          </div>
        </div>
      </aside>
    </section>

    <section id="features">
      <div class="section-head">
        <h2 data-i18n="featuresTitle">What Is Built Into the .rbxlx World</h2>
        <p class="section-sub" data-i18n="featuresSub">Structured to match the main Arbish Bites restaurant and street block.</p>
      </div>
      <div class="bento">
        <div class="card card-span-2">
          <h3 data-i18n="f1Title">01. Complete Restaurant, Drive-Thru & Upstairs Loft</h3>
          <p data-i18n="f1Desc">Includes the glass storefront, double-sided glowing Arbish Bites marquee, front register counter, grill & dual fryer stations, prep counter, drinks cooler, upstairs VIP seating loft, and working Drive-Thru pickup window.</p>
        </div>
        <div class="card">
          <h3 data-i18n="f2Title">02. Makkah City Neighborhood</h3>
          <p data-i18n="f2Desc">Surrounded by the Makkah Mosque with illuminated minaret, neighboring storefronts, palm-lined boulevard, rear parking bay, and your drivable Blue Sedan.</p>
        </div>
        <div class="card">
          <h3 data-i18n="f3Title">03. Leaderstats & Co-op Crew</h3>
          <p data-i18n="f3Desc">Tracks Riyal Cash, Orders Served, and Shift Streak in Roblox Leaderstats, with hireable AI crew stations and full multiplayer ProximityPrompt interactions.</p>
        </div>
        <div class="card card-span-2">
          <h3 data-i18n="f4Title">04. Full Luau Source Included</h3>
          <p data-i18n="f4Desc">Both the .rbxlx file and .zip bundle contain the modular ArbishMenu ModuleScript, ArbishGameServer script, and ArbishClientHud LocalScript so you can customize recipes, payouts, or map parts anytime.</p>
        </div>
      </div>
    </section>

    <section id="scripts">
      <div class="section-head">
        <h2 data-i18n="scriptsTitle">Inspect & Copy Luau Scripts</h2>
        <p class="section-sub" data-i18n="scriptsSub">Already embedded inside the .rbxlx file—inspect or copy individual modules below.</p>
      </div>
      <div class="tabs">
        <div class="tab-group" role="tablist">
          <button type="button" class="tab-btn active" data-script="menu">ArbishMenu.lua</button>
          <button type="button" class="tab-btn" data-script="server">ArbishGameServer.lua</button>
          <button type="button" class="tab-btn" data-script="client">ArbishClientHud.lua</button>
          <button type="button" class="tab-btn" data-script="readme">Studio README</button>
        </div>
        <button type="button" id="copyScriptBtn" class="btn btn-secondary" data-i18n="copyScript">Copy Script</button>
      </div>
      <pre id="scriptCode"></pre>
    </section>

    <section id="guide">
      <div class="section-head">
        <h2 data-i18n="guideTitle">Open & Publish in Roblox Studio</h2>
      </div>
      <div class="steps">
        <div class="card">
          <div class="step-num">01</div>
          <h3 data-i18n="g1Title">Download the .rbxlx World</h3>
          <p data-i18n="g1Desc">Click Download Studio World (.rbxlx) above to save the complete Makkah map and embedded Luau scripts to your computer.</p>
        </div>
        <div class="card">
          <div class="step-num">02</div>
          <h3 data-i18n="g2Title">Open in Roblox Studio</h3>
          <p data-i18n="g2Desc">Double-click the downloaded .rbxlx file or open it from File -> Open from File inside Roblox Studio, then press Play to test.</p>
        </div>
        <div class="card">
          <div class="step-num">03</div>
          <h3 data-i18n="g3Title">Publish for Multiplayer</h3>
          <p data-i18n="g3Desc">Choose File -> Publish to Roblox As... to host your own Arbish Bites shift server and invite friends on PC, console, or mobile.</p>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-row">
      <span>My Shift at Arbish Bites · Roblox Studio Edition</span>
      <a href="/" data-i18n="backMain">Return to Main 3D Web Game</a>
    </div>
  </footer>

  <script>
    const SCRIPTS = ${scriptsPayload};
    const COPY = {
      en: {
        navOverview: 'Overview',
        navFeatures: 'World Map',
        navScripts: 'Luau Scripts',
        navGuide: 'Studio Guide',
        backGame: 'Play Web Game',
        metaEdition: 'Roblox Studio Version',
        metaMap: 'Makkah Map',
        metaLighting: 'Future Lighting',
        heroTitle: 'My Shift at Arbish Bites for Roblox Studio',
        heroDesc: 'Download the standalone Roblox Studio world file and Luau server/client scripts matching the Makkah restaurant layout, Drive-Thru lane, Mosque neighborhood, AI Crew, and 12-item kitchen.',
        downloadPlace: 'Download Studio World (.rbxlx)',
        downloadPack: 'Download Full Studio Pack (.zip)',
        copyLink: 'Copy Link',
        copied: 'Copied',
        specTitle: 'Included World Architecture',
        specSub: 'Ready to open directly in Roblox Studio and publish to multiplayer servers.',
        specMap: 'Makkah City Studs Footprint',
        specMenu: 'Cookable Menu Items',
        specStations: 'Kitchen & City Stations',
        specLight: 'Roblox Studio Lighting Engine',
        featuresTitle: 'What Is Built Into the .rbxlx World',
        featuresSub: 'Structured to match the main Arbish Bites restaurant and street block.',
        f1Title: '01. Complete Restaurant, Drive-Thru & Upstairs Loft',
        f1Desc: 'Includes the glass storefront, double-sided glowing Arbish Bites marquee, front register counter, grill & dual fryer stations, prep counter, drinks cooler, upstairs VIP seating loft, and working Drive-Thru pickup window.',
        f2Title: '02. Makkah City Neighborhood',
        f2Desc: 'Surrounded by the Makkah Mosque with illuminated minaret, neighboring storefronts, palm-lined boulevard, rear parking bay, and your drivable Blue Sedan.',
        f3Title: '03. Leaderstats & Co-op Crew',
        f3Desc: 'Tracks Riyal Cash, Orders Served, and Shift Streak in Roblox Leaderstats, with hireable AI crew stations and full multiplayer ProximityPrompt interactions.',
        f4Title: '04. Full Luau Source Included',
        f4Desc: 'Both the .rbxlx file and .zip bundle contain the modular ArbishMenu ModuleScript, ArbishGameServer script, and ArbishClientHud LocalScript so you can customize recipes, payouts, or map parts anytime.',
        scriptsTitle: 'Inspect & Copy Luau Scripts',
        scriptsSub: 'Already embedded inside the .rbxlx file—inspect or copy individual modules below.',
        copyScript: 'Copy Script',
        guideTitle: 'Open & Publish in Roblox Studio',
        g1Title: 'Download the .rbxlx World',
        g1Desc: 'Click Download Studio World (.rbxlx) above to save the complete Makkah map and embedded Luau scripts to your computer.',
        g2Title: 'Open in Roblox Studio',
        g2Desc: 'Double-click the downloaded .rbxlx file or open it from File -> Open from File inside Roblox Studio, then press Play to test.',
        g3Title: 'Publish for Multiplayer',
        g3Desc: 'Choose File -> Publish to Roblox As... to host your own Arbish Bites shift server and invite friends on PC, console, or mobile.',
        backMain: 'Return to Main 3D Web Game',
      },
      ar: {
        navOverview: 'نظرة عامة',
        navFeatures: 'خريطة العالم',
        navScripts: 'سكربتات Luau',
        navGuide: 'دليل Studio',
        backGame: 'العودة للعبة الويب',
        metaEdition: 'نسخة Roblox Studio',
        metaMap: 'خريطة مكة',
        metaLighting: 'إضاءة Future',
        heroTitle: 'ورديتي في أربش بايتس — نسخة روبلوكس',
        heroDesc: 'حمّل ملف عالم Roblox Studio المستقل وسكربتات Luau المطابقة لمطعم مكة، نافذة Drive-Thru، حي المسجد، طاقم الذكاء الاصطناعي، وقائمة الـ ١٢ صنفاً.',
        downloadPlace: 'تحميل عالم Studio (.rbxlx)',
        downloadPack: 'تحميل الحزمة الكاملة (.zip)',
        copyLink: 'نسخ الرابط',
        copied: 'تم النسخ',
        specTitle: 'مكونات العالم المضمنة',
        specSub: 'جاهز للفتح مباشرة في Roblox Studio والنشر للسيرفرات الجماعية.',
        specMap: 'مساحة مدينة مكة',
        specMenu: 'أصناف المنيو القابلة للتحضير',
        specStations: 'محطات المطبخ والمدينة',
        specLight: 'محرك إضاءة Roblox Studio',
        featuresTitle: 'ماذا يتضمن ملف .rbxlx؟',
        featuresSub: 'مصمم ليطابق مطعم أربش بايتس والشارع المحيط به.',
        f1Title: '01. المطعم الكامل وDrive-Thru والدور العلوي',
        f1Desc: 'يشمل الواجهة الزجاجية، لوحة Arbish Bites المضيئة من الجهتين، كاونتر الكاشير، الشواية والقلاية المزدوجة، طاولة التحضير، ثلاجة المشروبات، جلسات VIP العلوية، ونافذة Drive-Thru.',
        f2Title: '02. حي مدينة مكة',
        f2Desc: 'محاط بمسجد مكة مع المئذنة المضيئة، المتاجر المجاورة، الشارع المشجر بالنخيل، المواقف الخلفية، والسيارة الزرقاء.',
        f3Title: '03. لوحة Leaderstats واللعب الجماعي',
        f3Desc: 'يسجل الرصيد بالريال والطلبات المقدمة وسلسلة الإنجاز في Leaderstats مع محطات توظيف الطاقم وتفاعلات ProximityPrompt.',
        f4Title: '04. أكواد Luau كاملة ومفتوحة',
        f4Desc: 'ملف .rbxlx وحزمة .zip يحتويان على ArbishMenu وArbishGameServer وArbishClientHud لتعديل الوصفات أو الخريطة بحرية.',
        scriptsTitle: 'عرض ونسخ سكربتات Luau',
        scriptsSub: 'السكربتات مدمجة بالفعل داخل ملف .rbxlx ويمكنك نسخ أي ملف أدناه.',
        copyScript: 'نسخ الكود',
        guideTitle: 'الفتح والنشر في Roblox Studio',
        g1Title: 'حمّل ملف .rbxlx',
        g1Desc: 'اضغط على تحميل عالم Studio (.rbxlx) لحفظ الخريطة الكاملة مع السكربتات على جهازك.',
        g2Title: 'افتحه في Roblox Studio',
        g2Desc: 'افتح الملف مباشرة أو عبر File -> Open from File داخل Roblox Studio ثم اضغط Play للتجربة.',
        g3Title: 'انشره للعب مع الأصدقاء',
        g3Desc: 'اختر File -> Publish to Roblox As... لاستضافة سيرفرك الخاص ودعوة الأصدقاء على الكمبيوتر والجوال والكونسول.',
        backMain: 'العودة إلى اللعبة الرئيسية',
      },
    };

    let currentLang = 'en';
    let currentScriptKey = 'menu';

    const shareUrl = window.location.origin + '/roblox';
    document.getElementById('shareUrlText').textContent = shareUrl;

    function renderScript() {
      document.getElementById('scriptCode').textContent = SCRIPTS[currentScriptKey] || '';
    }

    function applyLang(lang) {
      currentLang = lang;
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.getElementById('langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
      const dict = COPY[lang];
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key && dict[key]) el.textContent = dict[key];
      });
    }

    document.getElementById('langBtn').addEventListener('click', () => {
      applyLang(currentLang === 'en' ? 'ar' : 'en');
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentScriptKey = btn.getAttribute('data-script') || 'menu';
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderScript();
      });
    });

    document.getElementById('copyLinkBtn').addEventListener('click', async () => {
      const btn = document.getElementById('copyLinkBtn');
      try {
        await navigator.clipboard.writeText(shareUrl);
        btn.textContent = COPY[currentLang].copied;
        setTimeout(() => { btn.textContent = COPY[currentLang].copyLink; }, 1600);
      } catch {}
    });

    document.getElementById('copyScriptBtn').addEventListener('click', async () => {
      const btn = document.getElementById('copyScriptBtn');
      try {
        await navigator.clipboard.writeText(SCRIPTS[currentScriptKey] || '');
        btn.textContent = COPY[currentLang].copied;
        setTimeout(() => { btn.textContent = COPY[currentLang].copyScript; }, 1600);
      } catch {}
    });

    renderScript();
  </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  });

  app.get('/api/download/roblox-place', (req, res) => {
    const rawName = typeof req.query.restaurantName === 'string' ? req.query.restaurantName.trim() : '';
    const restaurantName = rawName.slice(0, 32) || 'ARBISH BITES';
    const rbxlx = buildRobloxPlaceRbxlx({ restaurantName });
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="My Shift at Arbish Bites.rbxlx"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(rbxlx);
  });

  app.get('/api/download/roblox-pack', (req, res) => {
    const rawName = typeof req.query.restaurantName === 'string' ? req.query.restaurantName.trim() : '';
    const restaurantName = rawName.slice(0, 32) || 'ARBISH BITES';
    const rbxlx = buildRobloxPlaceRbxlx({ restaurantName });
    const entries: Array<{ name: string; data: Buffer; mode: number }> = [
      {
        name: 'My Shift at Arbish Bites.rbxlx',
        data: Buffer.from(rbxlx, 'utf8'),
        mode: 0o100644,
      },
      {
        name: 'Scripts/ArbishMenu.lua',
        data: Buffer.from(ROBLOX_MENU_MODULE_LUA, 'utf8'),
        mode: 0o100644,
      },
      {
        name: 'Scripts/ArbishGameServer.lua',
        data: Buffer.from(ROBLOX_SERVER_SCRIPT_LUA, 'utf8'),
        mode: 0o100644,
      },
      {
        name: 'Scripts/ArbishClientHud.lua',
        data: Buffer.from(ROBLOX_CLIENT_SCRIPT_LUA, 'utf8'),
        mode: 0o100644,
      },
      {
        name: 'README - Roblox Studio Setup.txt',
        data: Buffer.from(ROBLOX_STUDIO_README_TXT, 'utf8'),
        mode: 0o100644,
      },
    ];
    const zipBuffer = buildStoreZipArchive(entries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="My Shift at Arbish Bites - Roblox Studio Pack.zip"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(zipBuffer);
  });

  let viteInstance: { close: () => Promise<void> } | null = null;
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    viteInstance = vite;
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          const norm = filePath.replace(/\\/g, '/');
          if (
            base === 'index.html' ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'manifest.webmanifest' ||
            base === 'version.json' ||
            /^workbox-.*\.js$/i.test(base)
          ) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          } else if (/\/assets\/[^/]+-[a-zA-Z0-9_-]{6,}\.(js|css)$/i.test(norm)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  attachPartyWebSocketServer(server);

  server.on('error', (err) => {
    console.error(`HTTP server failed to bind ${HOST}:${PORT}:`, err);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down server cleanly...`);
    const forceTimer = setTimeout(() => process.exit(0), 3000);
    forceTimer.unref();
    server.close(() => {
      if (viteInstance) {
        void viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  server.listen(PORT, HOST, () => {
    console.log(`Arbish Bites server + WebSocket listening on http://${HOST}:${PORT}`);
  });
}

// =========================================================================
// REAL-TIME ONLINE MULTIPLAYER PARTY ROOMS & SERVER-ENFORCED MODERATION
// =========================================================================

const SHIRT_PALETTE = [
  0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x14b8a6, 0xf97316,
];

function sanitizeShirtColor(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 0xffffff) {
    return raw;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return parseInt(cleaned, 16);
    }
  }
  return null;
}

interface PeerState {
  id: string;
  clientId: string;
  ip: string;
  name: string;
  shirtColor: number;
  pantsColor: number;
  role: string;
  apronStyle: string;
  capStyle: string;
  customClothesId: string | null;
  customAvatarFace: string | null;
  customAvatarBody: string | null;
  x: number;
  y: number;
  z: number;
  yaw: number;
  heldItem: string | null;
  sprinting: boolean;
  flying: boolean;
  frozen: boolean;
  muted: boolean;
  noclip: boolean;
  speedBoost: boolean;
  isAdmin: boolean;
  isStaffAdmin: boolean;
  isOwner: boolean;
  voiceJoined: boolean;
  voiceMuted: boolean;
  joinedAt: string;
  ws: WebSocket | null;
  transport: 'ws' | 'http';
  httpToken: string | null;
  lastHttpSeenAt: number;
  pendingEffects: Array<Record<string, unknown>>;
  lastChatAt: number;
}

interface BannedRecord {
  clientId: string;
  ip: string;
  name: string;
  reason: string;
  bannedAt: string;
}

interface ChatRecord {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  system?: boolean;
}

interface SharedKitchenState {
  phase: 'title' | 'playing' | 'shift-end' | 'game-complete';
  shiftNumber: number;
  shiftTimeLeft: number;
  weather: 'sunny' | 'cloudy' | 'rainy';
  money: number;
  tips: number;
  ordersServed: number;
  shiftOrdersServed: number;
  shiftOrderTarget: number;
  ordersMissed: number;
  streak: number;
  bestStreak: number;
  rating: number;
  stock: Record<string, number>;
  workers: string[];
  onlineOrdersEnabled: boolean;
  onlineDispatched: number;
  freezeClock: boolean;
  unlimitedShiftMode?: boolean;
  version: number;
}

interface RoomActiveAnnouncement {
  id: string;
  text: string;
  sender: string;
  ts: number;
  expiresAt: number;
  liveTyping?: boolean;
}

interface ServerPartyRoom {
  code: string;
  isPrivateParty: boolean;
  hostPlayerId: string | null;
  peers: Map<string, PeerState>;
  bannedByClientId: Map<string, BannedRecord>;
  bannedIps: Set<string>;
  chat: ChatRecord[];
  allFrozen: boolean;
  sharedState: SharedKitchenState | null;
  activeAnnouncement: RoomActiveAnnouncement | null;
  lastActivityAt: number;
}

const partyRooms = new Map<string, ServerPartyRoom>();
let persistPartiesTimer: ReturnType<typeof setTimeout> | null = null;

function savePartyRoomsSoon(): void {
  if (persistPartiesTimer) return;
  persistPartiesTimer = setTimeout(() => {
    persistPartiesTimer = null;
    try {
      const serializable = Array.from(partyRooms.values())
        .filter((room) => room.isPrivateParty || room.code !== 'PUBLIC')
        .map((room) => ({
          code: room.code,
          isPrivateParty: room.isPrivateParty,
          bannedByClientId: Array.from(room.bannedByClientId.values()),
          bannedIps: Array.from(room.bannedIps),
          chat: room.chat.slice(-40),
          allFrozen: room.allFrozen,
          sharedState: room.sharedState,
          lastActivityAt: room.lastActivityAt,
        }));
      fs.writeFileSync(PARTIES_PATH, JSON.stringify(serializable, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch (err) {
      console.warn('Could not persist party rooms file:', err);
    }
  }, 350);
}

function loadPersistedPartyRooms(): void {
  try {
    if (!fs.existsSync(PARTIES_PATH)) return;
    const raw = fs.readFileSync(PARTIES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    const now = Date.now();
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const code = normalizeRoomCode((item as { code?: unknown }).code);
      if (!code || code === 'PUBLIC') continue;
      const lastActivityAt =
        typeof (item as { lastActivityAt?: unknown }).lastActivityAt === 'number'
          ? (item as { lastActivityAt: number }).lastActivityAt
          : now;
      if (now - lastActivityAt > 24 * 60 * 60 * 1000) continue;

      const bannedMap = new Map<string, BannedRecord>();
      const rawBanned = (item as { bannedByClientId?: unknown }).bannedByClientId;
      if (Array.isArray(rawBanned)) {
        for (const b of rawBanned) {
          if (b && typeof b === 'object' && typeof (b as BannedRecord).clientId === 'string') {
            bannedMap.set((b as BannedRecord).clientId, b as BannedRecord);
          }
        }
      }
      const rawIps = (item as { bannedIps?: unknown }).bannedIps;
      const bannedIps = new Set<string>(
        Array.isArray(rawIps) ? rawIps.filter((v): v is string => typeof v === 'string') : []
      );
      const rawChat = (item as { chat?: unknown }).chat;
      const chat: ChatRecord[] = Array.isArray(rawChat) ? (rawChat as ChatRecord[]).slice(-40) : [];
      const sharedState = (item as { sharedState?: SharedKitchenState | null }).sharedState ?? null;

      partyRooms.set(code, {
        code,
        isPrivateParty: true,
        hostPlayerId: null,
        peers: new Map(),
        bannedByClientId: bannedMap,
        bannedIps,
        chat,
        allFrozen: Boolean((item as { allFrozen?: unknown }).allFrozen),
        sharedState,
        activeAnnouncement: null,
        lastActivityAt,
      });
    }
  } catch {
    // Ignore malformed party cache
  }
}

function extractPartyCodeInput(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let text = raw.trim();
  if (!text) return '';
  const match = text.match(/[?&]party=([^&#]+)/i);
  if (match && match[1]) {
    try {
      text = decodeURIComponent(match[1]);
    } catch {
      text = match[1];
    }
  }
  return text.trim().toUpperCase().replace(/^#/, '');
}

function normalizeRoomCode(raw: unknown): string | null {
  const extracted = extractPartyCodeInput(raw);
  if (!extracted) return null;
  let cleaned = extracted.replace(/[^A-Z0-9-]/g, '').slice(0, 16);
  if (/^ARB[A-Z0-9]{4}$/.test(cleaned)) {
    cleaned = `ARB-${cleaned.slice(3)}`;
  }
  cleaned = cleaned.slice(0, 12);
  if (cleaned.length < 3) return null;
  return cleaned;
}

function resolvePartyRoomCode(raw: unknown): string | null {
  const cleaned = normalizeRoomCode(raw);
  if (!cleaned) return null;
  if (partyRooms.has(cleaned)) return cleaned;
  if (!cleaned.includes('-') && cleaned.length === 4) {
    const withPrefix = `ARB-${cleaned}`;
    if (partyRooms.has(withPrefix)) return withPrefix;
  }
  if (cleaned.startsWith('ARB') && !cleaned.startsWith('ARB-') && cleaned.length === 7) {
    const withHyphen = `ARB-${cleaned.slice(3)}`;
    if (partyRooms.has(withHyphen)) return withHyphen;
  }
  return null;
}

function generatePartyCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[crypto.randomInt(0, chars.length)];
  }
  const code = `ARB-${suffix}`;
  return partyRooms.has(code) ? generatePartyCode() : code;
}

function getOrCreateRoom(code: string, isPrivateParty: boolean): ServerPartyRoom {
  let room = partyRooms.get(code);
  if (!room) {
    room = {
      code,
      isPrivateParty,
      hostPlayerId: null,
      peers: new Map(),
      bannedByClientId: new Map(),
      bannedIps: new Set(),
      chat: [],
      allFrozen: false,
      sharedState: null,
      activeAnnouncement: null,
      lastActivityAt: Date.now(),
    };
    partyRooms.set(code, room);
    if (isPrivateParty || code !== 'PUBLIC') savePartyRoomsSoon();
  }
  return room;
}

loadPersistedPartyRooms();

// =========================================================================
// SCREEN CAST & CONTINUOUS TV RECEIVER STATE
// =========================================================================

interface ServerCastSession {
  code: string;
  hostName: string;
  partyRoomCode: string | null;
  autoPilotOnDisconnect: boolean;
  receiverConnected: boolean;
  remoteConnected: boolean;
  sharedState: SharedKitchenState | null;
  pendingInputs: Array<Record<string, unknown>>;
  receiverSockets: Set<WebSocket>;
  remoteSockets: Set<WebSocket>;
  lastReceiverSeenAt: number;
  lastRemoteSeenAt: number;
  createdAt: number;
  lastActivityAt: number;
}

const castSessions = new Map<string, ServerCastSession>();

function normalizeCastCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (/^CAST[A-Z0-9]{4}$/.test(cleaned)) {
    cleaned = `CAST-${cleaned.slice(4)}`;
  } else if (/^[A-Z0-9]{4}$/.test(cleaned)) {
    cleaned = `CAST-${cleaned}`;
  }
  cleaned = cleaned.slice(0, 14);
  if (cleaned.length < 4) return null;
  return cleaned;
}

function generateCastCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[crypto.randomInt(0, chars.length)];
  }
  const code = `CAST-${suffix}`;
  return castSessions.has(code) ? generateCastCode() : code;
}

function sanitizeCastSharedState(
  incoming: Partial<SharedKitchenState> | undefined,
  fallback: SharedKitchenState | null
): SharedKitchenState | null {
  if (!incoming) return fallback;
  const prevVersion = fallback?.version ?? 0;
  return {
    phase:
      incoming.phase === 'playing' ||
      incoming.phase === 'shift-end' ||
      incoming.phase === 'game-complete' ||
      incoming.phase === 'title'
        ? incoming.phase
        : fallback?.phase ?? 'title',
    shiftNumber: Math.max(1, Math.min(1_000_000, Math.round(Number(incoming.shiftNumber) || 1))),
    shiftTimeLeft: clampFinite(incoming.shiftTimeLeft, 0, 600, 180),
    weather:
      incoming.weather === 'cloudy' || incoming.weather === 'rainy' ? incoming.weather : 'sunny',
    money: clampFinite(incoming.money, 0, 10_000_000, 0),
    tips: clampFinite(incoming.tips, 0, 10_000_000, 0),
    ordersServed: Math.max(0, Math.round(Number(incoming.ordersServed) || 0)),
    shiftOrdersServed: Math.max(0, Math.round(Number(incoming.shiftOrdersServed) || 0)),
    shiftOrderTarget: Math.max(1, Math.round(Number(incoming.shiftOrderTarget) || 4)),
    ordersMissed: Math.max(0, Math.round(Number(incoming.ordersMissed) || 0)),
    streak: Math.max(0, Math.round(Number(incoming.streak) || 0)),
    bestStreak: Math.max(0, Math.round(Number(incoming.bestStreak) || 0)),
    rating: clampFinite(incoming.rating, 1, 5, 5),
    stock:
      incoming.stock && typeof incoming.stock === 'object'
        ? (incoming.stock as Record<string, number>)
        : fallback?.stock ?? {},
    workers: Array.isArray(incoming.workers)
      ? incoming.workers.filter((w): w is string => typeof w === 'string').slice(0, 12)
      : fallback?.workers ?? [],
    onlineOrdersEnabled: Boolean(incoming.onlineOrdersEnabled ?? true),
    onlineDispatched: Math.max(0, Math.round(Number(incoming.onlineDispatched) || 0)),
    freezeClock: Boolean(incoming.freezeClock),
    unlimitedShiftMode: Boolean(incoming.unlimitedShiftMode),
    version: prevVersion + 1,
  };
}

function createOrUpdateCastSession(opts: {
  code?: string;
  hostName?: string;
  partyRoomCode?: string | null;
  autoPilotOnDisconnect?: boolean;
  receiverConnected?: boolean;
  remoteConnected?: boolean;
  sharedState?: Partial<SharedKitchenState>;
}): ServerCastSession {
  const normalized = opts.code ? normalizeCastCode(opts.code) : null;
  const code = normalized || generateCastCode();
  const now = Date.now();
  let session = castSessions.get(code);
  if (!session) {
    session = {
      code,
      hostName: (opts.hostName || 'Host').slice(0, 24),
      partyRoomCode: opts.partyRoomCode ? normalizeRoomCode(opts.partyRoomCode) : null,
      autoPilotOnDisconnect: opts.autoPilotOnDisconnect ?? true,
      receiverConnected: Boolean(opts.receiverConnected),
      remoteConnected: Boolean(opts.remoteConnected),
      sharedState: sanitizeCastSharedState(opts.sharedState, null),
      pendingInputs: [],
      receiverSockets: new Set(),
      remoteSockets: new Set(),
      lastReceiverSeenAt: now,
      lastRemoteSeenAt: now,
      createdAt: now,
      lastActivityAt: now,
    };
    castSessions.set(code, session);
  } else {
    session.lastActivityAt = now;
    if (opts.hostName) session.hostName = opts.hostName.slice(0, 24);
    if (opts.partyRoomCode !== undefined) {
      session.partyRoomCode = opts.partyRoomCode ? normalizeRoomCode(opts.partyRoomCode) : null;
    }
    if (typeof opts.autoPilotOnDisconnect === 'boolean') {
      session.autoPilotOnDisconnect = opts.autoPilotOnDisconnect;
    }
    if (typeof opts.receiverConnected === 'boolean') {
      session.receiverConnected = opts.receiverConnected;
      if (opts.receiverConnected) session.lastReceiverSeenAt = now;
    }
    if (typeof opts.remoteConnected === 'boolean') {
      session.remoteConnected = opts.remoteConnected;
      if (opts.remoteConnected) session.lastRemoteSeenAt = now;
    }
    if (opts.sharedState) {
      session.sharedState = sanitizeCastSharedState(opts.sharedState, session.sharedState);
    }
  }
  return session;
}

function serializeCastSession(session: ServerCastSession) {
  return {
    code: session.code,
    hostName: session.hostName,
    partyRoomCode: session.partyRoomCode,
    autoPilotOnDisconnect: session.autoPilotOnDisconnect,
    receiverConnected: session.receiverConnected || session.receiverSockets.size > 0,
    remoteConnected: session.remoteConnected || session.remoteSockets.size > 0,
    sharedState: session.sharedState,
    createdAt: session.createdAt,
    lastActivityAt: session.lastActivityAt,
  };
}

function broadcastCast(session: ServerCastSession, payload: Record<string, unknown>) {
  const raw = JSON.stringify(payload);
  for (const sock of session.receiverSockets) {
    if (sock.readyState === WebSocket.OPEN) sock.send(raw);
  }
  for (const sock of session.remoteSockets) {
    if (sock.readyState === WebSocket.OPEN) sock.send(raw);
  }
}

function queueCastInput(session: ServerCastSession, input: Record<string, unknown>) {
  if (session.receiverSockets.size > 0) {
    const raw = JSON.stringify({ type: 'cast:input', input });
    for (const sock of session.receiverSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.send(raw);
    }
  } else {
    session.pendingInputs.push(input);
    if (session.pendingInputs.length > 50) session.pendingInputs.shift();
  }
}

function serializePeer(p: PeerState, hostPlayerId: string | null) {
  const approvedClothes = resolveApprovedCustomClothes(p.customClothesId);
  return {
    id: p.id,
    name: p.name,
    shirtColor: p.shirtColor,
    pantsColor: p.pantsColor,
    role: p.role,
    apronStyle: p.apronStyle,
    capStyle: p.capStyle,
    customClothesId: approvedClothes?.id ?? null,
    customClothesDataUrl: approvedClothes?.imageDataUrl ?? null,
    customAvatarFace: p.customAvatarFace,
    customAvatarBody: p.customAvatarBody,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    heldItem: p.heldItem,
    sprinting: p.sprinting,
    flying: p.flying,
    frozen: p.frozen,
    muted: p.muted,
    noclip: p.noclip,
    speedBoost: p.speedBoost,
    isHost: p.id === hostPlayerId,
    isAdmin: p.isAdmin,
    isStaffAdmin: p.isStaffAdmin,
    isOwner: p.isOwner,
    voiceJoined: p.voiceJoined,
    voiceMuted: p.voiceMuted,
    joinedAt: p.joinedAt,
  };
}

function handlePeerVoiceState(
  room: ServerPartyRoom,
  peer: PeerState,
  rawJoined: unknown,
  rawMuted: unknown
): void {
  const nextJoined = typeof rawJoined === 'boolean' ? rawJoined : peer.voiceJoined;
  const nextMuted = typeof rawMuted === 'boolean' ? rawMuted : peer.voiceMuted;
  if (peer.voiceJoined === nextJoined && peer.voiceMuted === nextMuted) return;
  peer.voiceJoined = nextJoined;
  peer.voiceMuted = nextMuted;
  broadcastRoster(room);
}

function relayVoiceSignal(
  room: ServerPartyRoom,
  fromPeer: PeerState,
  msg: Record<string, unknown>
): void {
  if (!fromPeer.voiceJoined) return;
  const targetId = typeof msg.targetPlayerId === 'string' ? msg.targetPlayerId : '';
  const signalType = typeof msg.signalType === 'string' ? msg.signalType : '';
  if (!targetId || targetId === fromPeer.id) return;
  if (signalType !== 'offer' && signalType !== 'answer' && signalType !== 'ice-candidate') return;
  const targetPeer = room.peers.get(targetId);
  if (!targetPeer) return;
  deliverToPeer(targetPeer, {
    type: 'voice:signal',
    fromPlayerId: fromPeer.id,
    signalType,
    payload: msg.payload ?? null,
  });
}

function sendWsJson(ws: WebSocket | null, payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function deliverToPeer(peer: PeerState, payload: Record<string, unknown>): void {
  if (peer.ws && peer.ws.readyState === WebSocket.OPEN) {
    peer.ws.send(JSON.stringify(payload));
    return;
  }
  if (peer.transport === 'http') {
    peer.pendingEffects.push(payload);
    if (peer.pendingEffects.length > 80) {
      peer.pendingEffects.shift();
    }
  }
}

function broadcastRoom(
  room: ServerPartyRoom,
  payload: Record<string, unknown>,
  exceptId?: string
): void {
  const raw = JSON.stringify(payload);
  const type = typeof payload.type === 'string' ? payload.type : '';
  const shouldQueueForHttp =
    type === 'server:announcement' ||
    type === 'server:announcement:clear' ||
    type === 'server:event' ||
    type === 'server:abuse' ||
    type === 'moderation:credits' ||
    type === 'moderation:coupon25' ||
    type === 'moderation:grant' ||
    type === 'moderation:effect' ||
    type === 'player:teleport' ||
    (type === 'state:update' && Boolean(payload.forceShiftStart));

  for (const peer of room.peers.values()) {
    if (exceptId && peer.id === exceptId) continue;
    if (peer.ws && peer.ws.readyState === WebSocket.OPEN) {
      peer.ws.send(raw);
    } else if (peer.transport === 'http' && shouldQueueForHttp) {
      peer.pendingEffects.push(payload);
      if (peer.pendingEffects.length > 40) {
        peer.pendingEffects.shift();
      }
    }
  }
}

function getActiveRoomAnnouncement(room: ServerPartyRoom): RoomActiveAnnouncement | null {
  if (!room.activeAnnouncement) return null;
  if (Date.now() > room.activeAnnouncement.expiresAt) {
    room.activeAnnouncement = null;
    return null;
  }
  return room.activeAnnouncement;
}

const SERVER_LIVE_EVENT_POOL = [
  'vip-convoy',
  'hungerstation-surge',
  'double-tips',
  'turbo-kitchen',
  'patience-boost',
  'mystery-critic',
  'credit-rain',
] as const;

const SERVER_EVENT_LABELS: Record<string, string> = {
  'vip-convoy': 'VIP Rolls-Royce Convoy',
  'hungerstation-surge': 'HungerStation Surge',
  'double-tips': 'Golden Tipping Hour (2x Tips)',
  'turbo-kitchen': 'Turbo Kitchen Overdrive',
  'patience-boost': 'Calm Lobby Lounge',
  'mystery-critic': 'Makkah Food Critic',
  'credit-rain': 'Admin Abuse: Credit Rain (+250 Credits)',
  'rush-shift': 'Rush Shift Surge',
  stop: 'Stop Active Event',
};

function dispatchServerEventToRooms(
  targetRooms: ServerPartyRoom[],
  rawEventId: string,
  scope: 'my' | 'all'
): { ok: true; eventId: string; label: string } | { ok: false; error: string } {
  const cleaned = rawEventId.trim().toLowerCase();
  const resolved =
    cleaned === 'random'
      ? SERVER_LIVE_EVENT_POOL[crypto.randomInt(0, SERVER_LIVE_EVENT_POOL.length)]
      : cleaned;

  if (!SERVER_EVENT_LABELS[resolved]) {
    return {
      ok: false,
      error: `Unknown event "${rawEventId}". Try: credit-rain, vip-convoy, hungerstation-surge, double-tips, turbo-kitchen, patience-boost, mystery-critic, rush-shift, random, or stop.`,
    };
  }

  const label = SERVER_EVENT_LABELS[resolved];
  const now = Date.now();
  const eventPayload = {
    type: 'server:event',
    id: crypto.randomUUID(),
    eventId: resolved,
    startedBy: OWNER_USERNAME,
    scope,
    ts: now,
  };

  const scopeLabel = scope === 'all' ? 'All Servers' : 'This Server';
  for (const targetRoom of targetRooms) {
    broadcastRoom(targetRoom, eventPayload);
    if (resolved === 'stop') {
      pushSystemChat(targetRoom, `[EVENT] ${OWNER_USERNAME} stopped the live event (${scopeLabel}).`);
    } else {
      pushSystemChat(targetRoom, `[EVENT] ${OWNER_USERNAME} started ${label} (${scopeLabel})!`);
    }
  }

  return { ok: true, eventId: resolved, label };
}

const GLOBAL_ABUSE_LABELS: Record<string, string> = {
  'announce-live': 'Live Global Announcement',
  'clear-announce': 'Clear Live Announcement',
  'spawn-customer': 'Spawn Walk-In Customers',
  'spawn-vip': 'Spawn VIP Guests',
  'spawn-vip-convoy': 'VIP Rolls-Royce Convoy',
  'spawn-online': 'Spawn Delivery Couriers',
  'mega-rush': 'Mega Rush Wave',
  'give-credits': 'Credits Rain Drop',
  'give-coupon-25': '15% Off Coupon Drop',
  'give-cash': 'SAR Cash Treasury Drop',
  'give-item': 'Gift Plated Tray',
  'instant-cook': 'Instant Cook All',
  'serve-all': 'Serve All Active Orders',
  'refill-patience': 'Refill 100% Patience',
  'max-stock': '99x Full Pantry Restock',
  'clean-kitchen': 'Spotless Kitchen & 5★',
  'weather-sunny': 'Sunny Makkah Weather',
  'weather-cloudy': 'Cloudy Makkah Weather',
  'weather-rainy': 'Rainstorm Over Makkah',
  'set-noon': 'Noon Opening Sky',
  'set-sunset': 'Sunset Evening Sky',
  'set-night': 'Late Night Sky',
  'party-lights': 'Party Disco Lights',
  'low-gravity': 'Low Gravity Moon Jump',
  'turbo-kitchen': '3x Turbo Kitchen',
  'double-payout': '2x Order Payouts',
  'fly-all': 'Fly Mode For Players',
  'speed-all': '2x Speed For Players',
  'send-all-plaza': 'Teleport All to Naseem Square',
  'clear-chat': 'Clear Server Chat',
};

function dispatchGlobalAdminAbuse(opts: {
  targetRooms: ServerPartyRoom[];
  abuseAction: string;
  scope: 'my' | 'all';
  targetScope: 'others' | 'all';
  senderClientId: string | null;
  message?: unknown;
  liveTyping?: boolean;
  amount?: unknown;
  count?: unknown;
  item?: unknown;
}):
  | { ok: true; abuseAction: string; label: string; peersAffected: number }
  | { ok: false; error: string } {
  const action = opts.abuseAction.trim().toLowerCase();
  const label = GLOBAL_ABUSE_LABELS[action];
  if (!label) {
    return { ok: false, error: `Unknown Admin Abuse action "${opts.abuseAction}".` };
  }

  const scopeLabel = opts.scope === 'all' ? 'Every Server' : 'This Server';
  const now = Date.now();
  let peersAffected = 0;

  if (action === 'announce-live') {
    const text =
      typeof opts.message === 'string'
        ? opts.message.replace(/[\r\n\t]/g, ' ').trim().slice(0, 180)
        : '';
    if (!text) {
      return { ok: false, error: 'Enter an announcement message first.' };
    }
    const liveTyping = Boolean(opts.liveTyping);
    const announcement: RoomActiveAnnouncement = {
      id: crypto.randomUUID(),
      text,
      sender: OWNER_USERNAME,
      ts: now,
      expiresAt: now + (liveTyping ? 60_000 : 35_000),
      liveTyping,
    };
    for (const room of opts.targetRooms) {
      room.activeAnnouncement = announcement;
      peersAffected += room.peers.size;
      broadcastRoom(room, {
        type: 'server:announcement',
        ...announcement,
      });
      if (!liveTyping) {
        pushSystemChat(room, `[LIVE ABUSE] ${text}`);
      }
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  if (action === 'clear-announce') {
    for (const room of opts.targetRooms) {
      room.activeAnnouncement = null;
      peersAffected += room.peers.size;
      broadcastRoom(room, { type: 'server:announcement:clear', ts: now });
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  const shouldIncludePeer = (p: PeerState): boolean => {
    if (opts.targetScope === 'others' && opts.senderClientId) {
      return p.clientId !== opts.senderClientId;
    }
    return true;
  };

  if (action === 'give-credits') {
    const creditAmt = clampInt(opts.amount, 1, 100_000, 500);
    const whoText = opts.targetScope === 'others' ? 'other players' : 'everyone';
    for (const room of opts.targetRooms) {
      let roomMatched = 0;
      for (const p of room.peers.values()) {
        if (!shouldIncludePeer(p)) continue;
        roomMatched += 1;
        peersAffected += 1;
        deliverToPeer(p, {
          type: 'moderation:credits',
          amount: creditAmt,
          toast: `ADMIN ABUSE (${scopeLabel}): +${creditAmt.toLocaleString()} Credits dropped!`,
        });
      }
      if (roomMatched > 0 || opts.targetRooms.length > 0) {
        pushSystemChat(
          room,
          `[ADMIN ABUSE] ${OWNER_USERNAME} dropped +${creditAmt.toLocaleString()} Credits to ${whoText} (${scopeLabel})!`
        );
      }
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  if (action === 'give-coupon-25') {
    const couponCount = clampInt(opts.amount, 1, 5, 1);
    const whoText = opts.targetScope === 'others' ? 'other players' : 'everyone';
    for (const room of opts.targetRooms) {
      for (const p of room.peers.values()) {
        if (!shouldIncludePeer(p)) continue;
        peersAffected += 1;
        deliverToPeer(p, {
          type: 'moderation:coupon25',
          count: couponCount,
          toast: `ADMIN ABUSE (${scopeLabel}): Gifted ${couponCount}× 15% Off Supply Coupon!`,
        });
      }
      pushSystemChat(
        room,
        `[ADMIN ABUSE] ${OWNER_USERNAME} gifted ${couponCount}× 15% Off Coupon to ${whoText} (${scopeLabel})!`
      );
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  if (action === 'give-item') {
    const rawItem = typeof opts.item === 'string' ? opts.item.trim().slice(0, 48) : '';
    const safeItem = /^[a-z0-9-]{3,40}$/.test(rawItem) ? rawItem : 'tray-truffle-smash';
    for (const room of opts.targetRooms) {
      for (const p of room.peers.values()) {
        if (!shouldIncludePeer(p)) continue;
        peersAffected += 1;
        deliverToPeer(p, {
          type: 'moderation:grant',
          item: safeItem,
          toast: `ADMIN ABUSE (${scopeLabel}): ${OWNER_USERNAME} gifted ${safeItem.replace('tray-', '').replace(/-/g, ' ')}!`,
        });
      }
      pushSystemChat(
        room,
        `[ADMIN ABUSE] ${OWNER_USERNAME} gifted ${safeItem.replace('tray-', '').replace(/-/g, ' ')} across ${scopeLabel}!`
      );
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  if (action === 'fly-all' || action === 'speed-all' || action === 'send-all-plaza') {
    for (const room of opts.targetRooms) {
      const targetPeers = Array.from(room.peers.values()).filter(shouldIncludePeer);
      if (action === 'fly-all') {
        const enable = targetPeers.some((p) => !p.flying);
        for (const p of targetPeers) {
          p.flying = enable;
          peersAffected += 1;
          deliverToPeer(p, {
            type: 'moderation:effect',
            flying: p.flying,
            frozen: p.frozen,
            muted: p.muted,
            noclip: p.noclip,
            speedBoost: p.speedBoost,
            toast: enable
              ? `ADMIN ABUSE (${scopeLabel}): Fly Mode ON!`
              : `ADMIN ABUSE (${scopeLabel}): Fly Mode OFF`,
          });
        }
        pushSystemChat(room, `[ADMIN ABUSE] ${OWNER_USERNAME} toggled Fly Mode (${scopeLabel})!`);
      } else if (action === 'speed-all') {
        const enable = targetPeers.some((p) => !p.speedBoost);
        for (const p of targetPeers) {
          p.speedBoost = enable;
          peersAffected += 1;
          deliverToPeer(p, {
            type: 'moderation:effect',
            flying: p.flying,
            frozen: p.frozen,
            muted: p.muted,
            noclip: p.noclip,
            speedBoost: p.speedBoost,
            toast: enable
              ? `ADMIN ABUSE (${scopeLabel}): 2x Super Speed ON!`
              : `ADMIN ABUSE (${scopeLabel}): Standard Speed`,
          });
        }
        pushSystemChat(room, `[ADMIN ABUSE] ${OWNER_USERNAME} toggled Speed Boost (${scopeLabel})!`);
      } else {
        let offset = 0;
        for (const p of targetPeers) {
          offset += 1.0;
          p.x = Math.cos(offset) * 2.2;
          p.y = 1.66;
          p.z = 13.5 + Math.sin(offset) * 1.4;
          peersAffected += 1;
          deliverToPeer(p, {
            type: 'player:teleport',
            x: p.x,
            y: p.y,
            z: p.z,
            yaw: Math.PI,
            toast: `ADMIN ABUSE (${scopeLabel}): Summoned everyone to Naseem Square Plaza!`,
          });
        }
        pushSystemChat(
          room,
          `[ADMIN ABUSE] ${OWNER_USERNAME} summoned everyone to Naseem Square Plaza (${scopeLabel})!`
        );
      }
      broadcastRoster(room);
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  if (action === 'clear-chat') {
    for (const room of opts.targetRooms) {
      peersAffected += room.peers.size;
      const clearedMsg: ChatRecord = {
        id: crypto.randomUUID(),
        senderId: 'system',
        senderName: 'Server',
        text: `${OWNER_USERNAME} cleared chat (${scopeLabel}).`,
        timestamp: new Date().toISOString(),
        system: true,
      };
      room.chat = [clearedMsg];
      broadcastRoom(room, { type: 'chat:cleared', chat: room.chat });
    }
    return { ok: true, abuseAction: action, label, peersAffected };
  }

  const count = clampInt(opts.count, 1, 15, 1);
  const amount = clampInt(opts.amount, 1, 1_000_000, 1000);
  const abusePayload = {
    type: 'server:abuse',
    id: crypto.randomUUID(),
    abuseAction: action,
    count,
    amount,
    startedBy: OWNER_USERNAME,
    scope: opts.scope,
    ts: now,
  };

  for (const room of opts.targetRooms) {
    peersAffected += room.peers.size;
    if (action === 'give-cash' && room.sharedState) {
      room.sharedState.money = Number((room.sharedState.money + amount).toFixed(2));
      room.sharedState.version += 1;
      broadcastRoom(room, {
        type: 'state:update',
        state: room.sharedState,
        sourcePlayerId: 'owner-abuse',
      });
    }
    broadcastRoom(room, abusePayload);
    const detail =
      action === 'give-cash'
        ? `+${amount.toLocaleString()} SAR Cash Drop`
        : action === 'spawn-customer' || action === 'spawn-vip' || action === 'spawn-online'
          ? `${count}× ${label}`
          : label;
    pushSystemChat(room, `[ADMIN ABUSE] ${OWNER_USERNAME} triggered ${detail} (${scopeLabel})!`);
  }

  return { ok: true, abuseAction: action, label, peersAffected };
}

function pushSystemChat(room: ServerPartyRoom, text: string): void {
  const msg: ChatRecord = {
    id: crypto.randomUUID(),
    senderId: 'system',
    senderName: 'Server',
    text,
    timestamp: new Date().toISOString(),
    system: true,
  };
  room.chat = [...room.chat.slice(-39), msg];
  broadcastRoom(room, { type: 'chat:message', message: msg });
}

function broadcastRoster(room: ServerPartyRoom): void {
  const players = Array.from(room.peers.values()).map((p) =>
    serializePeer(p, room.hostPlayerId)
  );
  const banned = Array.from(room.bannedByClientId.values()).map((b) => ({
    clientId: b.clientId,
    name: b.name,
    reason: b.reason,
    bannedAt: b.bannedAt,
  }));
  for (const peer of room.peers.values()) {
    if (peer.ws && peer.ws.readyState === WebSocket.OPEN) {
      sendWsJson(peer.ws, {
        type: 'room:roster',
        hostPlayerId: room.hostPlayerId,
        allFrozen: room.allFrozen,
        players,
        banned: peer.isAdmin ? banned : [],
      });
    }
  }
}

function removePeerFromRoom(room: ServerPartyRoom, peer: PeerState): void {
  if (!room.peers.has(peer.id)) return;
  room.peers.delete(peer.id);
  room.lastActivityAt = Date.now();

  if (room.hostPlayerId === peer.id) {
    const nextHost = room.peers.values().next().value as PeerState | undefined;
    room.hostPlayerId = nextHost ? nextHost.id : null;
  }

  pushSystemChat(room, `${peer.name} left the kitchen.`);
  broadcastRoster(room);
}

function joinPartyRoom(opts: {
  roomCode: unknown;
  create: boolean;
  recreateIfMissing?: boolean;
  playerName: unknown;
  clientId: unknown;
  shirtColor?: unknown;
  pantsColor?: unknown;
  role?: unknown;
  apronStyle?: unknown;
  capStyle?: unknown;
  customClothesId?: unknown;
  customAvatarFace?: unknown;
  customAvatarBody?: unknown;
  adminToken?: string;
  ip: string;
  ws: WebSocket | null;
}):
  | { ok: true; room: ServerPartyRoom; peer: PeerState }
  | { ok: false; status: number; error: string; banned?: boolean } {
  const wantsCreate = opts.create;
  let requestedCode: string;

  if (wantsCreate) {
    const rawCustom = extractPartyCodeInput(opts.roomCode);
    if (rawCustom.length > 0 && rawCustom !== 'PUBLIC') {
      const customCode = normalizeRoomCode(rawCustom);
      if (!customCode || customCode === 'PUBLIC') {
        return {
          ok: false,
          status: 400,
          error: 'Custom party code must be 3–12 letters or numbers (and cannot be PUBLIC).',
        };
      }
      if (partyRooms.has(customCode)) {
        return {
          ok: false,
          status: 409,
          error: `Party code "${customCode}" is already in use. Choose another or click Join Code.`,
        };
      }
      requestedCode = customCode;
    } else {
      requestedCode = generatePartyCode();
    }
  } else {
    const resolvedExisting = resolvePartyRoomCode(opts.roomCode);
    const normalized = normalizeRoomCode(opts.roomCode);
    requestedCode = resolvedExisting || normalized || 'PUBLIC';
  }

  const isPrivate = wantsCreate || requestedCode !== 'PUBLIC';

  if (!wantsCreate && isPrivate && !partyRooms.has(requestedCode)) {
    if (!opts.recreateIfMissing) {
      return {
        ok: false,
        status: 404,
        error: `Party "${requestedCode}" was not found or has closed.`,
      };
    }
  }

  const room = getOrCreateRoom(requestedCode, isPrivate);
  room.lastActivityAt = Date.now();

  const clientId = normalizeClientId(opts.clientId) ?? crypto.randomUUID();
  const isAdmin = verifyBearerToken(opts.adminToken).valid;

  if (!isAdmin && (room.bannedByClientId.has(clientId) || room.bannedIps.has(opts.ip))) {
    return {
      ok: false,
      status: 403,
      banned: true,
      error: 'You are banned from this Arbish Bites room.',
    };
  }

  const claimRes = claimUsernameForClient(clientId, opts.playerName, isAdmin);
  if (!claimRes.ok) {
    return {
      ok: false,
      status: claimRes.status,
      error: claimRes.error,
    };
  }

  // Deduplicate any stale socket/HTTP peer with the same clientId in this room
  for (const existingPeer of Array.from(room.peers.values())) {
    if (existingPeer.clientId === clientId) {
      room.peers.delete(existingPeer.id);
      if (room.hostPlayerId === existingPeer.id) {
        room.hostPlayerId = null;
      }
      if (existingPeer.ws && existingPeer.ws !== opts.ws && existingPeer.ws.readyState === WebSocket.OPEN) {
        try {
          existingPeer.ws.close(1000, 'Reconnected');
        } catch {
          // Ignore close error
        }
      }
    }
  }

  const peerId = `p_${crypto.randomBytes(4).toString('hex')}`;
  const name = claimRes.record.name;
  const isOwner = isOwnerUsername(name);
  const shirtColor =
    sanitizeShirtColor(opts.shirtColor) ??
    (isOwner ? 0x111827 : SHIRT_PALETTE[room.peers.size % SHIRT_PALETTE.length]);
  const pantsColor = sanitizeShirtColor(opts.pantsColor) ?? (isOwner ? 0x09090b : 0x1e293b);
  const validRoleSet = new Set([
    'staff',
    'chef',
    'waiter',
    'cashier',
    'barista',
    'fry-cook',
    'delivery',
    'manager',
  ]);
  const rawRole = typeof opts.role === 'string' ? opts.role.trim().toLowerCase() : '';
  const role = validRoleSet.has(rawRole) ? rawRole : 'staff';

  const validApronSet = new Set([
    'role-default',
    'sheru-onyx',
    'sheru-royal-ivory',
    'sheru-crimson-boss',
  ]);
  const rawApron = typeof opts.apronStyle === 'string' ? opts.apronStyle.trim().toLowerCase() : '';
  const apronStyle = validApronSet.has(rawApron) ? rawApron : 'role-default';
  const validCapSet = new Set([
    'role-default',
    'arbish-staff-cap',
    'sheru-crown-cap',
    'sheru-ivory-cap',
    'sheru-gold-visor',
  ]);
  const rawCap = typeof opts.capStyle === 'string' ? opts.capStyle.trim().toLowerCase() : '';
  const capStyle = validCapSet.has(rawCap) ? rawCap : 'role-default';

  const isStaffAdmin = !isOwner && !isAdmin && Boolean(resolveStaffAdminForClient(clientId));
  const resolvedJoinClothes = resolveApprovedCustomClothes(opts.customClothesId);
  const customAvatarFace = sanitizeCustomImageDataUrl(opts.customAvatarFace, 180_000);
  const customAvatarBody = sanitizeCustomImageDataUrl(opts.customAvatarBody, 180_000);

  const peer: PeerState = {
    id: peerId,
    clientId,
    ip: opts.ip,
    name,
    shirtColor,
    pantsColor,
    role,
    apronStyle,
    capStyle,
    customClothesId: resolvedJoinClothes?.id ?? null,
    customAvatarFace,
    customAvatarBody,
    x: 0.4 + (room.peers.size % 3) * 0.6,
    y: 1.66,
    z: -1.65,
    yaw: 0,
    heldItem: null,
    sprinting: false,
    flying: false,
    frozen: room.allFrozen && !isAdmin && !isOwner,
    muted: false,
    noclip: false,
    speedBoost: false,
    isAdmin,
    isStaffAdmin,
    isOwner,
    voiceJoined: false,
    voiceMuted: false,
    joinedAt: new Date().toISOString(),
    ws: opts.ws,
    transport: opts.ws ? 'ws' : 'http',
    httpToken: opts.ws ? null : crypto.randomBytes(16).toString('hex'),
    lastHttpSeenAt: Date.now(),
    pendingEffects: [],
    lastChatAt: 0,
  };

  room.peers.set(peerId, peer);
  if (!room.hostPlayerId) {
    room.hostPlayerId = peerId;
  }

  pushSystemChat(room, `${peer.name} joined the kitchen.`);
  broadcastRoster(room);
  if (room.isPrivateParty) savePartyRoomsSoon();

  return { ok: true, room, peer };
}

function clampFinite(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function handlePeerMove(room: ServerPartyRoom, peer: PeerState, msg: Record<string, unknown>): void {
  if (peer.frozen) {
    deliverToPeer(peer, {
      type: 'player:teleport',
      x: peer.x,
      y: peer.y,
      z: peer.z,
      yaw: peer.yaw,
    });
    return;
  }
  peer.x = clampFinite(msg.x, -280, 390, peer.x);
  peer.y = clampFinite(msg.y, 0.4, 62, peer.y);
  peer.z = clampFinite(msg.z, -38, 145, peer.z);
  peer.yaw = clampFinite(msg.yaw, -100, 100, peer.yaw);
  peer.sprinting = Boolean(msg.sprinting);
  peer.heldItem =
    typeof msg.heldItem === 'string' && msg.heldItem.length <= 48 ? msg.heldItem : null;

  broadcastRoom(
    room,
    {
      type: 'player:moved',
      player: serializePeer(peer, room.hostPlayerId),
    },
    peer.id
  );
}

function handlePeerUniform(
  room: ServerPartyRoom,
  peer: PeerState,
  rawColor: unknown,
  rawPantsColor?: unknown,
  rawRole?: unknown,
  rawApronStyle?: unknown,
  rawCapStyle?: unknown,
  rawCustomClothesId?: unknown,
  rawCustomAvatarFace?: unknown,
  rawCustomAvatarBody?: unknown
): boolean {
  let changed = false;
  const validColor = sanitizeShirtColor(rawColor);
  if (validColor !== null && peer.shirtColor !== validColor) {
    peer.shirtColor = validColor;
    changed = true;
  }
  const validPants = sanitizeShirtColor(rawPantsColor);
  if (validPants !== null && peer.pantsColor !== validPants) {
    peer.pantsColor = validPants;
    changed = true;
  }
  const validRoleSet = new Set([
    'staff',
    'chef',
    'waiter',
    'cashier',
    'barista',
    'fry-cook',
    'delivery',
    'manager',
  ]);
  if (typeof rawRole === 'string') {
    const cleanRole = rawRole.trim().toLowerCase();
    if (validRoleSet.has(cleanRole) && peer.role !== cleanRole) {
      peer.role = cleanRole;
      changed = true;
    }
  }
  const validApronSet = new Set([
    'role-default',
    'sheru-onyx',
    'sheru-royal-ivory',
    'sheru-crimson-boss',
  ]);
  if (typeof rawApronStyle === 'string') {
    const cleanApron = rawApronStyle.trim().toLowerCase();
    if (validApronSet.has(cleanApron) && peer.apronStyle !== cleanApron) {
      peer.apronStyle = cleanApron;
      changed = true;
    }
  }
  const validCapSet = new Set([
    'role-default',
    'arbish-staff-cap',
    'sheru-crown-cap',
    'sheru-ivory-cap',
    'sheru-gold-visor',
  ]);
  if (typeof rawCapStyle === 'string') {
    const cleanCap = rawCapStyle.trim().toLowerCase();
    if (validCapSet.has(cleanCap) && peer.capStyle !== cleanCap) {
      peer.capStyle = cleanCap;
      changed = true;
    }
  }
  if (rawCustomClothesId !== undefined) {
    const resolved =
      rawCustomClothesId === null || rawCustomClothesId === ''
        ? null
        : resolveApprovedCustomClothes(rawCustomClothesId);
    const nextClothesId = resolved?.id ?? null;
    if (peer.customClothesId !== nextClothesId) {
      peer.customClothesId = nextClothesId;
      changed = true;
    }
  }
  if (rawCustomAvatarFace !== undefined) {
    const nextFace =
      rawCustomAvatarFace === null || rawCustomAvatarFace === ''
        ? null
        : sanitizeCustomImageDataUrl(rawCustomAvatarFace, 180_000);
    if (
      (rawCustomAvatarFace === null || rawCustomAvatarFace === '' || nextFace !== null) &&
      peer.customAvatarFace !== nextFace
    ) {
      peer.customAvatarFace = nextFace;
      changed = true;
    }
  }
  if (rawCustomAvatarBody !== undefined) {
    const nextBody =
      rawCustomAvatarBody === null || rawCustomAvatarBody === ''
        ? null
        : sanitizeCustomImageDataUrl(rawCustomAvatarBody, 180_000);
    if (
      (rawCustomAvatarBody === null || rawCustomAvatarBody === '' || nextBody !== null) &&
      peer.customAvatarBody !== nextBody
    ) {
      peer.customAvatarBody = nextBody;
      changed = true;
    }
  }
  if (!changed) return false;
  broadcastRoster(room);
  return true;
}

function handlePeerStateSync(
  room: ServerPartyRoom,
  peer: PeerState,
  incoming: Partial<SharedKitchenState>,
  forceShiftStart: boolean
): void {
  const prevVersion = room.sharedState?.version ?? 0;
  const nextState: SharedKitchenState = {
    phase:
      incoming.phase === 'playing' ||
      incoming.phase === 'shift-end' ||
      incoming.phase === 'game-complete' ||
      incoming.phase === 'title'
        ? incoming.phase
        : room.sharedState?.phase ?? 'title',
    shiftNumber: Math.max(1, Math.min(1_000_000, Math.round(Number(incoming.shiftNumber) || 1))),
    shiftTimeLeft: clampFinite(incoming.shiftTimeLeft, 0, 600, 180),
    weather:
      incoming.weather === 'cloudy' || incoming.weather === 'rainy'
        ? incoming.weather
        : 'sunny',
    money: clampFinite(incoming.money, 0, 10_000_000, 0),
    tips: clampFinite(incoming.tips, 0, 10_000_000, 0),
    ordersServed: Math.max(0, Math.round(Number(incoming.ordersServed) || 0)),
    shiftOrdersServed: Math.max(0, Math.round(Number(incoming.shiftOrdersServed) || 0)),
    shiftOrderTarget: Math.max(1, Math.round(Number(incoming.shiftOrderTarget) || 4)),
    ordersMissed: Math.max(0, Math.round(Number(incoming.ordersMissed) || 0)),
    streak: Math.max(0, Math.round(Number(incoming.streak) || 0)),
    bestStreak: Math.max(0, Math.round(Number(incoming.bestStreak) || 0)),
    rating: clampFinite(incoming.rating, 1, 5, 5),
    stock:
      incoming.stock && typeof incoming.stock === 'object'
        ? (incoming.stock as Record<string, number>)
        : room.sharedState?.stock ?? {},
    workers: Array.isArray(incoming.workers)
      ? incoming.workers.filter((w): w is string => typeof w === 'string').slice(0, 12)
      : [],
    onlineOrdersEnabled: Boolean(incoming.onlineOrdersEnabled ?? true),
    onlineDispatched: Math.max(0, Math.round(Number(incoming.onlineDispatched) || 0)),
    freezeClock: Boolean(incoming.freezeClock),
    unlimitedShiftMode: Boolean(incoming.unlimitedShiftMode),
    version: prevVersion + 1,
  };
  room.sharedState = nextState;
  if (room.isPrivateParty) savePartyRoomsSoon();

  broadcastRoom(
    room,
    {
      type: 'state:update',
      state: nextState,
      sourcePlayerId: peer.id,
      forceShiftStart,
    },
    peer.id
  );
}

function handlePeerChat(
  room: ServerPartyRoom,
  peer: PeerState,
  rawText: unknown
): { ok: true } | { ok: false; error: string } {
  if (peer.muted) {
    return { ok: false, error: 'You are muted by the Owner Admin.' };
  }
  const now = Date.now();
  if (now - peer.lastChatAt < 450) return { ok: true };
  peer.lastChatAt = now;

  const text =
    typeof rawText === 'string'
      ? rawText.replace(/[\r\n\t]/g, ' ').trim().slice(0, 180)
      : '';
  if (!text) return { ok: true };

  const entry: ChatRecord = {
    id: crypto.randomUUID(),
    senderId: peer.id,
    senderName: peer.name,
    text,
    timestamp: new Date().toISOString(),
  };
  room.chat = [...room.chat.slice(-39), entry];
  broadcastRoom(room, { type: 'chat:message', message: entry });
  return { ok: true };
}

function handleAdminModeration(
  room: ServerPartyRoom,
  peer: PeerState,
  msg: Record<string, unknown>
): void {
  const action = typeof msg.action === 'string' ? msg.action : '';
  const targetId = typeof msg.targetPlayerId === 'string' ? msg.targetPlayerId : '';
  const target = targetId ? room.peers.get(targetId) : undefined;

  switch (action) {
    case 'kick-player': {
      if (!target || target.id === peer.id || target.isOwner) break;
      const reason = 'Kicked by Owner Admin';
      deliverToPeer(target, { type: 'moderation:kicked', reason });
      if (target.ws) {
        room.peers.delete(target.id);
        target.ws.close(4001, reason);
      } else {
        target.lastHttpSeenAt = Date.now() - 12_000;
      }
      pushSystemChat(room, `${target.name} was kicked by Owner Admin.`);
      broadcastRoster(room);
      break;
    }
    case 'ban-player': {
      if (!target || target.id === peer.id || target.isOwner) break;
      const reason =
        typeof msg.reason === 'string' && msg.reason.trim()
          ? msg.reason.trim().slice(0, 100)
          : 'Banned by Owner Admin';
      room.bannedByClientId.set(target.clientId, {
        clientId: target.clientId,
        ip: target.ip,
        name: target.name,
        reason,
        bannedAt: new Date().toISOString(),
      });
      if (target.ip !== 'unknown') room.bannedIps.add(target.ip);
      deliverToPeer(target, { type: 'moderation:banned', reason });
      if (target.ws) {
        room.peers.delete(target.id);
        target.ws.close(4003, reason);
      } else {
        target.lastHttpSeenAt = Date.now() - 12_000;
      }
      pushSystemChat(room, `${target.name} was banned by Owner Admin.`);
      broadcastRoster(room);
      break;
    }
    case 'unban-player': {
      const cid = typeof msg.clientId === 'string' ? msg.clientId : '';
      const rec = room.bannedByClientId.get(cid);
      if (rec) {
        room.bannedByClientId.delete(cid);
        room.bannedIps.delete(rec.ip);
        pushSystemChat(room, `${rec.name} was unbanned by Owner Admin.`);
        broadcastRoster(room);
      }
      break;
    }
    case 'player-fly': {
      if (!target) break;
      target.flying = !target.flying;
      deliverToPeer(target, {
        type: 'moderation:effect',
        flying: target.flying,
        frozen: target.frozen,
        muted: target.muted,
        noclip: target.noclip,
        speedBoost: target.speedBoost,
        toast: target.flying
          ? 'Admin granted you Fly Mode (Space up / Shift down)!'
          : 'Admin disabled your Fly Mode.',
      });
      broadcastRoster(room);
      break;
    }
    case 'player-speed': {
      if (!target) break;
      target.speedBoost = !target.speedBoost;
      deliverToPeer(target, {
        type: 'moderation:effect',
        flying: target.flying,
        frozen: target.frozen,
        muted: target.muted,
        noclip: target.noclip,
        speedBoost: target.speedBoost,
        toast: target.speedBoost
          ? 'Owner Admin granted you 2x Speed Boost!'
          : 'Owner Admin restored standard walk speed.',
      });
      broadcastRoster(room);
      break;
    }
    case 'player-noclip': {
      if (!target) break;
      target.noclip = !target.noclip;
      deliverToPeer(target, {
        type: 'moderation:effect',
        flying: target.flying,
        frozen: target.frozen,
        muted: target.muted,
        noclip: target.noclip,
        speedBoost: target.speedBoost,
        toast: target.noclip
          ? 'Owner Admin granted you Noclip!'
          : 'Owner Admin disabled your Noclip.',
      });
      broadcastRoster(room);
      break;
    }
    case 'player-freeze': {
      if (!target || target.id === peer.id || target.isOwner) break;
      target.frozen = !target.frozen;
      deliverToPeer(target, {
        type: 'moderation:effect',
        flying: target.flying,
        frozen: target.frozen,
        muted: target.muted,
        noclip: target.noclip,
        speedBoost: target.speedBoost,
        toast: target.frozen
          ? 'You have been FROZEN by Owner Admin!'
          : 'You have been UNFROZEN by Owner Admin.',
      });
      pushSystemChat(
        room,
        `${target.name} was ${target.frozen ? 'frozen' : 'unfrozen'} by Owner Admin.`
      );
      broadcastRoster(room);
      break;
    }
    case 'player-mute': {
      if (!target || target.id === peer.id || target.isOwner) break;
      target.muted = !target.muted;
      deliverToPeer(target, {
        type: 'moderation:effect',
        flying: target.flying,
        frozen: target.frozen,
        muted: target.muted,
        noclip: target.noclip,
        speedBoost: target.speedBoost,
        toast: target.muted
          ? 'You have been muted in party chat.'
          : 'You have been unmuted by Owner Admin.',
      });
      broadcastRoster(room);
      break;
    }
    case 'tp-to-player': {
      if (!target) break;
      deliverToPeer(peer, {
        type: 'player:teleport',
        x: target.x,
        y: target.y,
        z: target.z,
        yaw: target.yaw,
        toast: `Admin: Teleported to ${target.name}`,
      });
      break;
    }
    case 'grant-staff-admin': {
      if (!target || target.isOwner || isOwnerUsername(target.name)) break;
      grantStaffAdminRecord({ displayName: target.name, clientId: target.clientId });
      pushSystemChat(room, `${OWNER_USERNAME} granted Staff Admin Panel to ${target.name}.`);
      break;
    }
    case 'revoke-staff-admin': {
      if (!target) break;
      revokeStaffAdminRecord(target.name, target.clientId);
      pushSystemChat(room, `${OWNER_USERNAME} revoked Staff Admin Panel from ${target.name}.`);
      break;
    }
    case 'bring-player': {
      if (!target || target.id === peer.id) break;
      target.x = peer.x + 0.85;
      target.y = peer.y;
      target.z = peer.z;
      deliverToPeer(target, {
        type: 'player:teleport',
        x: target.x,
        y: target.y,
        z: target.z,
        yaw: peer.yaw,
        toast: 'You were summoned by Owner Admin!',
      });
      broadcastRoster(room);
      break;
    }
    case 'give-player-tray': {
      if (!target) break;
      deliverToPeer(target, {
        type: 'moderation:grant',
        item: 'tray-classic-burger',
        toast: 'Owner Admin gifted you a plated Arbish Classic tray!',
      });
      break;
    }
    case 'give-player-item': {
      if (!target) break;
      const rawItem = typeof msg.reason === 'string' ? msg.reason.trim().slice(0, 48) : '';
      const safeItem = /^[a-z0-9-]{3,40}$/.test(rawItem) ? rawItem : 'tray-truffle-smash';
      deliverToPeer(target, {
        type: 'moderation:grant',
        item: safeItem,
        toast: `Owner Admin gifted you ${safeItem.replace('tray-', '').replace(/-/g, ' ')}!`,
      });
      break;
    }
    case 'give-player-cash': {
      const parsedCash = clampInt(msg.reason ?? msg.message, 1, 1_000_000, 500);
      if (room.sharedState) {
        room.sharedState.money += parsedCash;
        room.sharedState.version += 1;
        broadcastRoom(room, {
          type: 'state:update',
          state: room.sharedState,
          sourcePlayerId: peer.id,
        });
      }
      pushSystemChat(
        room,
        `Owner Admin dropped +${parsedCash.toLocaleString()} SAR bonus for the party!`
      );
      break;
    }
    case 'give-player-credits': {
      if (!target) break;
      const creditAmt = clampInt(msg.reason ?? msg.message, 1, 100_000, 250);
      deliverToPeer(target, {
        type: 'moderation:credits',
        amount: creditAmt,
        toast: `Owner Admin Abuse: +${creditAmt.toLocaleString()} Credits gifted to you!`,
      });
      pushSystemChat(
        room,
        `Owner Admin gifted +${creditAmt.toLocaleString()} Credits to ${target.name}!`
      );
      break;
    }
    case 'give-all-credits': {
      const creditAmt = clampInt(msg.reason ?? msg.message, 1, 100_000, 250);
      for (const p of room.peers.values()) {
        deliverToPeer(p, {
          type: 'moderation:credits',
          amount: creditAmt,
          toast: `ADMIN ABUSE CREDIT DROP: +${creditAmt.toLocaleString()} Credits for everyone!`,
        });
      }
      pushSystemChat(
        room,
        `ADMIN ABUSE: Owner dropped +${creditAmt.toLocaleString()} Credits for all players!`
      );
      break;
    }
    case 'freeze-all-players':
    case 'unfreeze-all-players': {
      const nextFrozen = action === 'freeze-all-players';
      room.allFrozen = nextFrozen;
      for (const p of room.peers.values()) {
        if (p.id === peer.id || p.isAdmin || p.isOwner) continue;
        p.frozen = nextFrozen;
        deliverToPeer(p, {
          type: 'moderation:effect',
          flying: p.flying,
          frozen: p.frozen,
          muted: p.muted,
          noclip: p.noclip,
          toast: nextFrozen
            ? 'All players FROZEN by Owner Admin!'
            : 'All players UNFROZEN by Owner Admin.',
        });
      }
      pushSystemChat(
        room,
        nextFrozen
          ? 'Owner Admin froze all players.'
          : 'Owner Admin unfroze all players.'
      );
      broadcastRoster(room);
      break;
    }
    case 'fly-all-players': {
      const anyNotFlying = Array.from(room.peers.values()).some((p) => !p.flying);
      for (const p of room.peers.values()) {
        p.flying = anyNotFlying;
        deliverToPeer(p, {
          type: 'moderation:effect',
          flying: p.flying,
          frozen: p.frozen,
          muted: p.muted,
          noclip: p.noclip,
          toast: anyNotFlying
            ? 'Owner Admin enabled Fly Mode for EVERYONE!'
            : 'Owner Admin disabled global Fly Mode.',
        });
      }
      pushSystemChat(
        room,
        anyNotFlying
          ? 'Owner Admin granted Fly Mode to all players!'
          : 'Owner Admin disabled Fly Mode for all players.'
      );
      broadcastRoster(room);
      break;
    }
    case 'bring-all-players': {
      let offset = 0;
      for (const p of room.peers.values()) {
        if (p.id === peer.id) continue;
        offset += 0.9;
        p.x = peer.x + Math.cos(offset) * 1.2;
        p.y = peer.y;
        p.z = peer.z + Math.sin(offset) * 1.2;
        deliverToPeer(p, {
          type: 'player:teleport',
          x: p.x,
          y: p.y,
          z: p.z,
          yaw: peer.yaw,
          toast: 'Owner Admin teleported everyone here!',
        });
      }
      broadcastRoster(room);
      break;
    }
    case 'send-all-plaza': {
      let offset = 0;
      for (const p of room.peers.values()) {
        offset += 1.0;
        p.x = Math.cos(offset) * 2.2;
        p.y = 1.66;
        p.z = 13.5 + Math.sin(offset) * 1.4;
        deliverToPeer(p, {
          type: 'player:teleport',
          x: p.x,
          y: p.y,
          z: p.z,
          yaw: Math.PI,
          toast: 'Owner Admin gathered everyone at Naseem Square Plaza!',
        });
      }
      pushSystemChat(room, 'Owner Admin teleported everyone to Naseem Square Plaza!');
      broadcastRoster(room);
      break;
    }
    case 'unmute-all-players': {
      for (const p of room.peers.values()) {
        p.muted = false;
        deliverToPeer(p, {
          type: 'moderation:effect',
          flying: p.flying,
          frozen: p.frozen,
          muted: false,
          noclip: p.noclip,
        });
      }
      pushSystemChat(room, 'Owner Admin unmuted all players.');
      broadcastRoster(room);
      break;
    }
    case 'kick-all-players': {
      const reason = 'Room cleared by Owner Admin';
      let kickedCount = 0;
      for (const p of Array.from(room.peers.values())) {
        if (p.id === peer.id || p.isAdmin || p.isOwner) continue;
        kickedCount += 1;
        deliverToPeer(p, { type: 'moderation:kicked', reason });
        if (p.ws) {
          room.peers.delete(p.id);
          p.ws.close(4001, reason);
        } else {
          p.lastHttpSeenAt = Date.now() - 12_000;
        }
      }
      pushSystemChat(room, `Owner Admin kicked ${kickedCount} non-admin player(s).`);
      broadcastRoster(room);
      break;
    }
    case 'clear-chat': {
      const clearedMsg: ChatRecord = {
        id: crypto.randomUUID(),
        senderId: 'system',
        senderName: 'Server',
        text: 'Owner Admin cleared party chat.',
        timestamp: new Date().toISOString(),
        system: true,
      };
      room.chat = [clearedMsg];
      broadcastRoom(room, { type: 'chat:cleared', chat: room.chat });
      break;
    }
    case 'broadcast': {
      const text =
        typeof msg.message === 'string'
          ? msg.message.replace(/[\r\n\t]/g, ' ').trim().slice(0, 180)
          : '';
      if (!text) break;
      const liveTyping = Boolean(msg.liveTyping);
      const allServers = Boolean(msg.allServers);
      const now = Date.now();
      const announcement: RoomActiveAnnouncement = {
        id: crypto.randomUUID(),
        text,
        sender: OWNER_USERNAME,
        ts: now,
        expiresAt: now + (liveTyping ? 60_000 : 30_000),
        liveTyping,
      };
      const targetRooms = allServers ? Array.from(partyRooms.values()) : [room];
      for (const targetRoom of targetRooms) {
        targetRoom.activeAnnouncement = announcement;
        broadcastRoom(targetRoom, {
          type: 'server:announcement',
          ...announcement,
        });
        if (!liveTyping) {
          pushSystemChat(targetRoom, `[ANNOUNCEMENT] ${text}`);
        }
      }
      break;
    }
    case 'clear-broadcast': {
      const allServers = Boolean(msg.allServers);
      const targetRooms = allServers ? Array.from(partyRooms.values()) : [room];
      const now = Date.now();
      for (const targetRoom of targetRooms) {
        targetRoom.activeAnnouncement = null;
        broadcastRoom(targetRoom, {
          type: 'server:announcement:clear',
          ts: now,
        });
      }
      break;
    }
    case 'start-event': {
      const rawEventId = typeof msg.message === 'string' ? msg.message : '';
      const scope: 'my' | 'all' = msg.allServers || msg.reason === 'all' ? 'all' : 'my';
      const targetRooms = scope === 'all' ? Array.from(partyRooms.values()) : [room];
      const resEvent = dispatchServerEventToRooms(targetRooms, rawEventId, scope);
      if (!resEvent.ok) {
        deliverToPeer(peer, { type: 'admin:error', error: resEvent.error });
      }
      break;
    }
    default:
      break;
  }
}

function attachPartyWebSocketServer(server: http.Server): void {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 768 * 1024 });
  wss.on('error', (err) => {
    console.warn('WebSocket server error:', err);
  });

  let lastBroadcastBuildId = getActiveAppBuildId();

  const cleanupTimer = setInterval(() => {
    const currentBuildId = getActiveAppBuildId();
    if (currentBuildId !== lastBroadcastBuildId) {
      lastBroadcastBuildId = currentBuildId;
      for (const client of wss.clients) {
        if (client.readyState === WebSocket.OPEN) {
          sendWsJson(client, {
            type: 'server:version',
            buildId: currentBuildId,
          });
        }
      }
    }

    const now = Date.now();
    let deletedAnyRoom = false;
    for (const [code, room] of partyRooms.entries()) {
      for (const peer of Array.from(room.peers.values())) {
        // Keep HTTP peers alive for 90s so mobile users switching apps to copy-paste ARB-XXXX aren't dropped
        if (peer.transport === 'http' && now - peer.lastHttpSeenAt > 90_000) {
          removePeerFromRoom(room, peer);
        }
      }
      if (code !== 'PUBLIC' && room.peers.size === 0 && now - room.lastActivityAt > 2 * 60 * 60 * 1000) {
        partyRooms.delete(code);
        deletedAnyRoom = true;
      }
    }
    if (deletedAnyRoom) savePartyRoomsSoon();

    for (const [castCode, session] of castSessions.entries()) {
      if (session.receiverSockets.size === 0 && now - session.lastReceiverSeenAt > 45_000) {
        session.receiverConnected = false;
      }
      if (session.remoteSockets.size === 0 && now - session.lastRemoteSeenAt > 45_000) {
        session.remoteConnected = false;
      }
      if (
        session.receiverSockets.size === 0 &&
        session.remoteSockets.size === 0 &&
        now - session.lastActivityAt > 6 * 60 * 60 * 1000
      ) {
        castSessions.delete(castCode);
      }
    }
  }, 5_000);
  cleanupTimer.unref();

  wss.on('connection', (ws, req) => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : undefined) ||
      req.socket.remoteAddress ||
      'unknown';

    let currentRoom: ServerPartyRoom | null = null;
    let currentPeer: PeerState | null = null;
    let currentCastSession: ServerCastSession | null = null;
    let currentCastRole: 'receiver' | 'remote' | null = null;

    sendWsJson(ws, {
      type: 'server:version',
      buildId: getActiveAppBuildId(),
    });

    const detachPeer = () => {
      if (currentCastSession && currentCastRole) {
        if (currentCastRole === 'receiver') {
          currentCastSession.receiverSockets.delete(ws);
          currentCastSession.receiverConnected = currentCastSession.receiverSockets.size > 0;
        } else {
          currentCastSession.remoteSockets.delete(ws);
          currentCastSession.remoteConnected = currentCastSession.remoteSockets.size > 0;
          broadcastCast(currentCastSession, {
            type: 'cast:remote-status',
            remoteConnected: currentCastSession.remoteConnected,
            autoPilotOnDisconnect: currentCastSession.autoPilotOnDisconnect,
          });
        }
        currentCastSession = null;
        currentCastRole = null;
      }
      if (!currentRoom || !currentPeer) return;
      const room = currentRoom;
      const peer = currentPeer;
      currentRoom = null;
      currentPeer = null;
      removePeerFromRoom(room, peer);
    };

    ws.on('message', (rawBuf) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawBuf.toString('utf8')) as Record<string, unknown>;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'cast:join') {
        const role = msg.role === 'receiver' ? 'receiver' : 'remote';
        const session = createOrUpdateCastSession({
          code: typeof msg.code === 'string' ? msg.code : undefined,
          hostName: typeof msg.hostName === 'string' ? msg.hostName : undefined,
          partyRoomCode: typeof msg.partyRoomCode === 'string' ? msg.partyRoomCode : undefined,
          autoPilotOnDisconnect:
            typeof msg.autoPilotOnDisconnect === 'boolean' ? msg.autoPilotOnDisconnect : undefined,
          receiverConnected: role === 'receiver' ? true : undefined,
          remoteConnected: role === 'remote' ? true : undefined,
        });
        currentCastSession = session;
        currentCastRole = role;
        if (role === 'receiver') {
          session.receiverSockets.add(ws);
          session.receiverConnected = true;
          session.lastReceiverSeenAt = Date.now();
        } else {
          session.remoteSockets.add(ws);
          session.remoteConnected = true;
          session.lastRemoteSeenAt = Date.now();
        }
        sendWsJson(ws, {
          type: 'cast:joined',
          session: serializeCastSession(session),
        });
        broadcastCast(session, {
          type: 'cast:state',
          session: serializeCastSession(session),
        });
        return;
      }

      if (msg.type === 'cast:state' && currentCastSession) {
        currentCastSession.lastActivityAt = Date.now();
        if (msg.sharedState && typeof msg.sharedState === 'object') {
          currentCastSession.sharedState = sanitizeCastSharedState(
            msg.sharedState as Partial<SharedKitchenState>,
            currentCastSession.sharedState
          );
        }
        broadcastCast(currentCastSession, {
          type: 'cast:state',
          session: serializeCastSession(currentCastSession),
        });
        return;
      }

      if (msg.type === 'cast:input' && currentCastSession) {
        currentCastSession.lastActivityAt = Date.now();
        currentCastSession.lastRemoteSeenAt = Date.now();
        if (msg.input && typeof msg.input === 'object') {
          queueCastInput(currentCastSession, msg.input as Record<string, unknown>);
        }
        return;
      }

      if (msg.type === 'room:join') {
        detachPeer();

        const resJoin = joinPartyRoom({
          roomCode: msg.roomCode,
          create: msg.create === true,
          recreateIfMissing: msg.recreateIfMissing === true,
          playerName: msg.playerName,
          clientId: msg.clientId,
          shirtColor: msg.shirtColor,
          pantsColor: msg.pantsColor,
          role: msg.role,
          apronStyle: msg.apronStyle,
          capStyle: msg.capStyle,
          customClothesId: msg.customClothesId,
          customAvatarFace: msg.customAvatarFace,
          customAvatarBody: msg.customAvatarBody,
          adminToken: typeof msg.adminToken === 'string' ? msg.adminToken : undefined,
          ip,
          ws,
        });

        if (!resJoin.ok) {
          if (resJoin.banned) {
            sendWsJson(ws, { type: 'moderation:banned', reason: resJoin.error });
            ws.close(4003, 'Banned');
          } else {
            sendWsJson(ws, { type: 'room:rejected', reason: resJoin.error });
          }
          return;
        }

        const { room, peer } = resJoin;
        currentRoom = room;
        currentPeer = peer;

        sendWsJson(ws, {
          type: 'room:joined',
          roomCode: room.code,
          isPrivateParty: room.isPrivateParty,
          localPlayerId: peer.id,
          hostPlayerId: room.hostPlayerId,
          allFrozen: room.allFrozen,
          players: Array.from(room.peers.values()).map((p) =>
            serializePeer(p, room.hostPlayerId)
          ),
          banned: peer.isAdmin
            ? Array.from(room.bannedByClientId.values()).map((b) => ({
                clientId: b.clientId,
                name: b.name,
                reason: b.reason,
                bannedAt: b.bannedAt,
              }))
            : [],
          chat: room.chat,
          sharedState: room.sharedState,
          activeAnnouncement: getActiveRoomAnnouncement(room),
        });
        return;
      }

      if (!currentRoom || !currentPeer) return;
      const room = currentRoom;
      const peer = currentPeer;
      room.lastActivityAt = Date.now();

      if (msg.type === 'player:move') {
        handlePeerMove(room, peer, msg);
        return;
      }

      if (msg.type === 'player:uniform') {
        handlePeerUniform(
          room,
          peer,
          msg.shirtColor,
          msg.pantsColor,
          msg.role,
          msg.apronStyle,
          msg.capStyle,
          msg.customClothesId,
          msg.customAvatarFace,
          msg.customAvatarBody
        );
        return;
      }

      if (msg.type === 'state:sync') {
        const incoming = msg.state as Partial<SharedKitchenState> | undefined;
        if (!incoming || typeof incoming !== 'object') return;
        handlePeerStateSync(room, peer, incoming, Boolean(msg.forceShiftStart));
        return;
      }

      if (msg.type === 'chat:send') {
        const chatRes = handlePeerChat(room, peer, msg.text);
        if (!chatRes.ok) {
          sendWsJson(ws, { type: 'chat:error', error: chatRes.error });
        }
        return;
      }

      if (msg.type === 'voice:state') {
        handlePeerVoiceState(room, peer, msg.joined, msg.muted);
        return;
      }

      if (msg.type === 'voice:signal') {
        relayVoiceSignal(room, peer, msg);
        return;
      }

      if (msg.type === 'admin:sync-self') {
        const token = typeof msg.adminToken === 'string' ? msg.adminToken : undefined;
        if (!verifyBearerToken(token).valid) return;
        peer.isAdmin = true;
        if (typeof msg.flying === 'boolean') peer.flying = msg.flying;
        if (typeof msg.noclip === 'boolean') peer.noclip = msg.noclip;
        broadcastRoster(room);
        return;
      }

      if (msg.type === 'admin:moderate') {
        const token = typeof msg.adminToken === 'string' ? msg.adminToken : undefined;
        if (!verifyBearerToken(token).valid) {
          sendWsJson(ws, {
            type: 'admin:error',
            error: 'Owner Admin authentication required for moderation commands.',
          });
          return;
        }
        peer.isAdmin = true;
        handleAdminModeration(room, peer, msg);
      }
    });

    ws.on('close', detachPeer);
    ws.on('error', detachPeer);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

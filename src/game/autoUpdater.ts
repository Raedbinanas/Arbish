import { registerSW } from 'virtual:pwa-register';
import { WEB_APP_VERSION } from './shareUrl';

export const APP_BUILD_ID: string =
  typeof __APP_BUILD_ID__ !== 'undefined' && __APP_BUILD_ID__ ? __APP_BUILD_ID__ : 'dev';

export interface AutoUpdateState {
  updateAvailable: boolean;
  applying: boolean;
  targetBuildId: string | null;
  targetWebVersion: string | null;
  detectedAt: number | null;
}

interface RemoteVersionPayload {
  buildId: string | null;
  webVersion: string | null;
}

type Listener = (state: AutoUpdateState) => void;

const LOOP_GUARD_KEY = 'arbish-auto-update-guard-v1';
const JUST_UPDATED_KEY = 'arbish-just-updated-v1';
const LAST_SEEN_BUILD_KEY = 'arbish-last-seen-build-v1';
const CHECK_INTERVAL_MS = 5_000;
const MIN_CHECK_GAP_MS = 1_500;
const LOOP_COOLDOWN_MS = 20_000;

let state: AutoUpdateState = {
  updateAvailable: false,
  applying: false,
  targetBuildId: null,
  targetWebVersion: null,
  detectedAt: null,
};

const listeners = new Set<Listener>();
let initialized = false;
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let lastCheckAt = 0;
let checkInFlight: Promise<boolean> | null = null;
let autoReloadedThisLoad = false;
const attemptedReloadIds = new Set<string>();

function emit(): void {
  const snapshot: AutoUpdateState = { ...state };
  listeners.forEach((fn) => fn(snapshot));
}

function isSwPlaceholderId(id: string | null): boolean {
  return Boolean(id && id.startsWith('sw-'));
}

function readLoopGuard(): { buildId: string; at: number } | null {
  try {
    const raw = window.sessionStorage.getItem(LOOP_GUARD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { buildId?: unknown; at?: unknown };
    if (typeof parsed.buildId === 'string' && typeof parsed.at === 'number') {
      return { buildId: parsed.buildId, at: parsed.at };
    }
  } catch {
    // Ignore storage issues
  }
  return null;
}

function writeLoopGuard(buildId: string): void {
  try {
    window.sessionStorage.setItem(
      LOOP_GUARD_KEY,
      JSON.stringify({ buildId, at: Date.now() })
    );
  } catch {
    // Ignore storage issues
  }
}

function writeJustUpdatedNotice(versionLabel: string): void {
  try {
    window.sessionStorage.setItem(
      JUST_UPDATED_KEY,
      JSON.stringify({ version: versionLabel, at: Date.now() })
    );
  } catch {
    // Ignore storage issues
  }
}

export function consumeJustUpdatedNotice(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(JUST_UPDATED_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(JUST_UPDATED_KEY);
    const parsed = JSON.parse(raw) as { version?: unknown; at?: unknown };
    if (
      typeof parsed.version === 'string' &&
      typeof parsed.at === 'number' &&
      Date.now() - parsed.at < 60_000
    ) {
      return parsed.version;
    }
  } catch {
    // Ignore storage issues
  }
  return null;
}

function isBlockedByLoopGuard(targetId: string): boolean {
  if (autoReloadedThisLoad || attemptedReloadIds.has(targetId)) return true;
  const guard = readLoopGuard();
  if (!guard) return false;
  return guard.buildId === targetId && Date.now() - guard.at < LOOP_COOLDOWN_MS;
}

function markUpdateAvailable(targetBuildId: string, targetWebVersion?: string | null): void {
  const clean = targetBuildId.trim();
  if (!clean || isBlockedByLoopGuard(clean)) return;

  // Prefer keeping or upgrading to a real server buildId rather than overwriting it with a generic sw-* tag
  if (
    state.updateAvailable &&
    state.targetBuildId &&
    !isSwPlaceholderId(state.targetBuildId) &&
    isSwPlaceholderId(clean)
  ) {
    return;
  }

  if (state.updateAvailable && state.targetBuildId === clean) {
    return;
  }

  state = {
    ...state,
    updateAvailable: true,
    targetBuildId: clean,
    targetWebVersion: targetWebVersion?.trim() || state.targetWebVersion,
    detectedAt: state.detectedAt ?? Date.now(),
  };
  emit();
}

export function getAutoUpdateState(): AutoUpdateState {
  return { ...state };
}

export function subscribeAutoUpdate(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...state });
  return () => {
    listeners.delete(listener);
  };
}

export function notifyServerBuildId(serverBuildId: unknown): void {
  if (typeof serverBuildId !== 'string') return;
  const clean = serverBuildId.trim();
  if (!clean || clean === APP_BUILD_ID) return;
  markUpdateAvailable(clean);
}

async function fetchRemoteVersion(url: string): Promise<RemoteVersionPayload | null> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as { buildId?: unknown; webVersion?: unknown };
    const buildId =
      typeof data.buildId === 'string' && data.buildId.trim() ? data.buildId.trim() : null;
    const webVersion =
      typeof data.webVersion === 'string' && data.webVersion.trim()
        ? data.webVersion.trim()
        : null;
    if (!buildId && !webVersion) return null;
    return { buildId, webVersion };
  } catch {
    // Ignore transient network errors
  }
  return null;
}

export async function checkForGameUpdate(force = false): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!navigator.onLine) return false;

  const now = Date.now();
  if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) {
    return state.updateAvailable;
  }
  if (checkInFlight) return checkInFlight;

  lastCheckAt = now;
  checkInFlight = (async () => {
    try {
      if (swRegistration) {
        swRegistration.update().catch(() => {});
      }

      const apiInfo = await fetchRemoteVersion(`/api/version?t=${Date.now()}`);
      if (apiInfo) {
        const buildMismatch = Boolean(apiInfo.buildId && apiInfo.buildId !== APP_BUILD_ID);
        const versionMismatch = Boolean(
          apiInfo.webVersion && apiInfo.webVersion !== WEB_APP_VERSION
        );
        if (buildMismatch || versionMismatch) {
          markUpdateAvailable(
            apiInfo.buildId || `web-${apiInfo.webVersion}`,
            apiInfo.webVersion
          );
          return true;
        }
        return state.updateAvailable;
      }

      // Fallback for static CDN / offline-shell deployments
      const staticInfo = await fetchRemoteVersion(`/version.json?t=${Date.now()}`);
      if (staticInfo) {
        const buildMismatch = Boolean(staticInfo.buildId && staticInfo.buildId !== APP_BUILD_ID);
        const versionMismatch = Boolean(
          staticInfo.webVersion && staticInfo.webVersion !== WEB_APP_VERSION
        );
        if (buildMismatch || versionMismatch) {
          markUpdateAvailable(
            staticInfo.buildId || `web-${staticInfo.webVersion}`,
            staticInfo.webVersion
          );
          return true;
        }
      }
    } finally {
      checkInFlight = null;
    }
    return state.updateAvailable;
  })();

  return checkInFlight;
}

async function waitForServiceWorkerActivation(
  reg: ServiceWorkerRegistration,
  timeoutMs: number
): Promise<boolean> {
  let activatedHere = false;

  if (reg.waiting) {
    try {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      // Ignore
    }
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (activated: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      navigator.serviceWorker?.removeEventListener('controllerchange', onController);
      resolve(activated);
    };

    const onController = () => {
      activatedHere = true;
      finish(true);
    };

    navigator.serviceWorker?.addEventListener('controllerchange', onController);

    const candidate = reg.waiting ?? reg.installing;
    if (candidate) {
      candidate.addEventListener('statechange', () => {
        if (candidate.state === 'installed' && reg.waiting) {
          try {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          } catch {
            // Ignore
          }
        } else if (candidate.state === 'activated') {
          activatedHere = true;
          finish(true);
        } else if (candidate.state === 'redundant') {
          finish(activatedHere);
        }
      });
    }

    const timer = window.setTimeout(() => finish(activatedHere), timeoutMs);
  });
}

async function clearStaleCachesAndUnregisterSw(unregisterSw: boolean): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(
        keys
          .filter((key) => !key.includes('fonts'))
          .map((key) => window.caches.delete(key))
      );
    }
  } catch {
    // Ignore cache clear failures
  }

  if (unregisterSw) {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
      }
    } catch {
      // Ignore SW unregister errors
    }
  }
}

function navigateCacheBustedReload(): void {
  try {
    const url = new URL(window.location.href);
    // Drop one-shot QR/version params before reloading so they can never trigger a reload loop
    url.searchParams.delete('qr');
    url.searchParams.delete('v');
    url.searchParams.set('_upd', Date.now().toString(36));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

export async function applyGameUpdateNow(): Promise<void> {
  if (typeof window === 'undefined' || state.applying) return;
  const targetId = state.targetBuildId || 'sw-refresh';
  if (isBlockedByLoopGuard(targetId)) {
    state = { ...state, updateAvailable: false };
    emit();
    return;
  }

  attemptedReloadIds.add(targetId);
  writeLoopGuard(targetId);
  writeJustUpdatedNotice(state.targetWebVersion || WEB_APP_VERSION);
  state = { ...state, applying: true };
  emit();

  try {
    if (swRegistration) {
      await swRegistration.update().catch(() => {});
      if (swRegistration.installing || swRegistration.waiting) {
        await waitForServiceWorkerActivation(swRegistration, 2_200);
      }
    }

    if (updateSWFn && swRegistration?.waiting) {
      const fallbackReload = window.setTimeout(() => {
        navigateCacheBustedReload();
      }, 1_600);
      await updateSWFn(false).catch(() => {});
      window.clearTimeout(fallbackReload);
    }

    // Always purge stale non-font caches (and unregister older SWs on server build mismatch)
    // so installed PWAs, iOS Home Screen apps, and Mac Dock apps never boot stale HTML/JS after reload.
    await clearStaleCachesAndUnregisterSw(!isSwPlaceholderId(targetId));
  } catch {
    // Proceed straight to cache-busted reload
  }

  navigateCacheBustedReload();
}

function stripTemporaryReloadParams(): void {
  try {
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of ['_upd', '_launch', 'qr', 'v']) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, '', cleanUrl || '/');
    }
  } catch {
    // Ignore history issues
  }
}

function recordCurrentInstalledVersion(): void {
  try {
    const prev = window.localStorage.getItem(LAST_SEEN_BUILD_KEY);
    const currentStamp = `${WEB_APP_VERSION}:${APP_BUILD_ID}`;
    if (prev && prev !== currentStamp && !window.sessionStorage.getItem(JUST_UPDATED_KEY)) {
      writeJustUpdatedNotice(WEB_APP_VERSION);
    }
    window.localStorage.setItem(LAST_SEEN_BUILD_KEY, currentStamp);
  } catch {
    // Ignore storage issues
  }
}

export function initAutoUpdater(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  // Retire all legacy v1-v4 QR keys while preserving only the new G5 game QR serial
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const key = window.localStorage.key(i);
      if (key && key !== 'arbish_game_qr_serial_v5' && key.toLowerCase().includes('qr')) {
        window.localStorage.removeItem(key);
      }
    }
    for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
      const key = window.sessionStorage.key(i);
      if (key && key.toLowerCase().includes('qr')) {
        window.sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage issues
  }

  // Always purge legacy cached HTML navigation buckets so phones never boot an old cached index.html
  if ('caches' in window) {
    void window.caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('arbish-html-nav-'))
            .map((k) => window.caches.delete(k))
        )
      )
      .catch(() => {});
  }

  // Capture _upd BEFORE stripping temporary params so Private Browsing / blocked sessionStorage can never loop
  let scannedQrParam: string | null = null;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has('_upd')) {
      autoReloadedThisLoad = true;
    }
    scannedQrParam = searchParams.get('qr')?.trim() || null;

    // Only do a single background cache purge for fresh G5 QR scans if we didn't just auto-reload.
    // Never trigger a forced reload purely from a mismatched ?v= or legacy ?qr= URL parameter,
    // because shared links opened on another phone must always boot smoothly without looping.
    if (
      !autoReloadedThisLoad &&
      scannedQrParam &&
      scannedQrParam.startsWith('G5-') &&
      'caches' in window
    ) {
      void window.caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => !k.includes('fonts'))
              .map((k) => window.caches.delete(k))
          )
        )
        .catch(() => {});
    }
  } catch {
    // Ignore URL parsing issues
  }

  stripTemporaryReloadParams();
  recordCurrentInstalledVersion();

  // In dev mode, clean up stale production sw.js workers while preserving Vite dev-sw.js for PWA Dock installability
  if (import.meta.env.DEV) {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) =>
          Promise.all(
            regs
              .filter((r) => !(r.active?.scriptURL || r.installing?.scriptURL || '').includes('dev-sw'))
              .map((r) => r.unregister().catch(() => false))
          )
        )
        .catch(() => {});
    }
    updateSWFn = registerSW({ immediate: false });
  } else {
    updateSWFn = registerSW({
      immediate: false,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        swRegistration = registration;

        if (registration.waiting) {
          markUpdateAvailable('sw-waiting');
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              markUpdateAvailable('sw-updatefound');
            }
          });
        });

        registration.update().catch(() => {});
      },
      onNeedRefresh() {
        markUpdateAvailable('sw-refresh');
      },
    });
  }

  // Only on reload / initial page boot (and never twice on the same load): if a waiting service worker
  // or genuinely newer server build is detected, clear stale caches and reload once into the latest build.
  if (!autoReloadedThisLoad) {
    void (async () => {
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration().catch(() => undefined);
          if (reg) {
            swRegistration = reg;
            if (reg.waiting) {
              markUpdateAvailable('sw-waiting');
              await applyGameUpdateNow();
              return;
            }
          }
        }

        const hasServerUpdate = await checkForGameUpdate(true);
        if (hasServerUpdate) {
          await applyGameUpdateNow();
        }
      } catch {
        // Non-fatal; if check fails, continue booting normally
      }
    })();
  }

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      void checkForGameUpdate(false);
    }
  }, CHECK_INTERVAL_MS);

  window.addEventListener('focus', () => {
    void checkForGameUpdate(true);
  });

  window.addEventListener('pageshow', (event) => {
    // Re-check when mobile/Mac PWA wakes from bfcache or app switcher
    if (event.persisted) {
      void checkForGameUpdate(true);
    }
  });

  window.addEventListener('online', () => {
    void checkForGameUpdate(true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void checkForGameUpdate(true);
    }
  });
}

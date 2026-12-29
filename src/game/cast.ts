import { SharedGameStatePayload, StationId } from './types';

export interface CastSessionInfo {
  code: string;
  hostName: string;
  partyRoomCode: string | null;
  autoPilotOnDisconnect: boolean;
  receiverConnected: boolean;
  remoteConnected: boolean;
  sharedState: SharedGameStatePayload | null;
  updatedAt: string;
}

export interface CastRemoteInput {
  moveX?: number;
  moveZ?: number;
  lookDeltaX?: number;
  lookDeltaY?: number;
  interact?: boolean;
  jump?: boolean;
  crouch?: boolean;
  sprint?: boolean;
  turn180?: boolean;
  station?: StationId;
  acceptNext?: boolean;
  dispatchOrder?: boolean;
  startShift?: boolean;
  toggleAfk?: boolean;
}

export interface CastClientCallbacks {
  onSessionUpdate: (session: CastSessionInfo) => void;
  onRemoteInput?: (input: CastRemoteInput) => void;
  onRemoteDisconnectedNotice?: () => void;
}

export function normalizeCastCodeInput(raw?: string): string {
  if (!raw) return '';
  let val = raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (/^CAST[A-Z0-9]{4,8}$/.test(val)) {
    val = `CAST-${val.slice(4)}`;
  }
  return val.slice(0, 14);
}

export async function createCastSession(opts: {
  code?: string;
  hostName: string;
  partyRoomCode?: string | null;
  autoPilotOnDisconnect?: boolean;
  sharedState?: SharedGameStatePayload | null;
}): Promise<CastSessionInfo> {
  const res = await fetch('/api/cast/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(opts),
  });
  const data = (await res.json()) as { ok?: boolean; session?: CastSessionInfo; error?: string };
  if (!res.ok || !data.ok || !data.session) {
    throw new Error(data.error || 'Could not start cast session.');
  }
  return data.session;
}

export class CastClient {
  private role: 'receiver' | 'remote';
  private code: string;
  private callbacks: CastClientCallbacks;
  private ws: WebSocket | null = null;
  private pollTimer: number | null = null;
  private stopped = false;
  private wsConnected = false;

  constructor(code: string, role: 'receiver' | 'remote', callbacks: CastClientCallbacks) {
    this.code = normalizeCastCodeInput(code);
    this.role = role;
    this.callbacks = callbacks;
  }

  public start() {
    this.stopped = false;
    this.openSocket();
    if (this.pollTimer !== null) window.clearInterval(this.pollTimer);
    this.pollTimer = window.setInterval(() => {
      void this.pollHttp();
    }, 350);
    void this.pollHttp();
  }

  public stop() {
    this.stopped = true;
    if (this.pollTimer !== null) {
      window.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        this.ws.close();
      } catch {
        // Ignore cleanup errors
      }
      this.ws = null;
    }
    this.wsConnected = false;
  }

  public sendRemoteInput(input: CastRemoteInput) {
    if (this.stopped) return;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'cast:input',
          code: this.code,
          input,
        })
      );
      return;
    }
    fetch('/api/cast/input', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: this.code, input }),
    }).catch(() => {});
  }

  public pushState(opts: {
    sharedState?: SharedGameStatePayload | null;
    autoPilotOnDisconnect?: boolean;
    partyRoomCode?: string | null;
  }) {
    if (this.stopped) return;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'cast:state',
          code: this.code,
          ...opts,
        })
      );
      return;
    }
    fetch('/api/cast/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: this.code,
        receiverConnected: this.role === 'receiver' ? true : undefined,
        remoteConnected: this.role === 'remote' ? true : undefined,
        ...opts,
      }),
    }).catch(() => {});
  }

  private openSocket() {
    if (this.stopped) return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    try {
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      this.ws = ws;
      ws.onopen = () => {
        if (this.stopped || this.ws !== ws) return;
        this.wsConnected = true;
        ws.send(
          JSON.stringify({
            type: 'cast:join',
            code: this.code,
            role: this.role,
          })
        );
      };
      ws.onmessage = (ev) => {
        if (this.stopped) return;
        try {
          const msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
          if ((msg.type === 'cast:joined' || msg.type === 'cast:state') && msg.session) {
            this.callbacks.onSessionUpdate(msg.session as CastSessionInfo);
          } else if (msg.type === 'cast:input' && msg.input && this.callbacks.onRemoteInput) {
            this.callbacks.onRemoteInput(msg.input as CastRemoteInput);
          } else if (msg.type === 'cast:remote-status' && msg.remoteConnected === false) {
            this.callbacks.onRemoteDisconnectedNotice?.();
          }
        } catch {
          // Ignore malformed cast frame
        }
      };
      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        this.wsConnected = false;
        if (!this.stopped) {
          window.setTimeout(() => {
            if (!this.stopped) this.openSocket();
          }, 2500);
        }
      };
      ws.onerror = () => {
        // HTTP polling continues automatically
      };
    } catch {
      // Fall back silently to HTTP polling
    }
  }

  private async pollHttp() {
    if (this.stopped || this.wsConnected) return;
    try {
      const res = await fetch(
        `/api/cast/poll/${encodeURIComponent(this.code)}?role=${encodeURIComponent(this.role)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        session?: CastSessionInfo;
        inputs?: CastRemoteInput[];
      };
      if (!data.ok || !data.session) return;
      this.callbacks.onSessionUpdate(data.session);
      if (this.role === 'receiver' && Array.isArray(data.inputs) && this.callbacks.onRemoteInput) {
        for (const inp of data.inputs) {
          this.callbacks.onRemoteInput(inp);
        }
      }
    } catch {
      // Transient error ignored
    }
  }
}

export function supportsPresentationCast(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { PresentationRequest?: unknown }).PresentationRequest === 'function'
  );
}

export async function startWirelessPresentation(castUrl: string): Promise<'launched' | 'unsupported' | 'cancelled'> {
  const Ctor = (
    window as unknown as {
      PresentationRequest?: new (urls: string[]) => { start: () => Promise<unknown> };
    }
  ).PresentationRequest;
  if (!Ctor) return 'unsupported';
  try {
    const req = new Ctor([castUrl]);
    await req.start();
    return 'launched';
  } catch {
    return 'cancelled';
  }
}

let activeWakeLock: { release: () => Promise<void> } | null = null;

export async function requestDisplayWakeLock(): Promise<boolean> {
  try {
    const nav = navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (!nav.wakeLock) return false;
    activeWakeLock = await nav.wakeLock.request('screen');
    return true;
  } catch {
    return false;
  }
}

export async function releaseDisplayWakeLock(): Promise<void> {
  if (!activeWakeLock) return;
  try {
    await activeWakeLock.release();
  } catch {
    // Ignore
  }
  activeWakeLock = null;
}

export async function scanBluetoothAccessory(): Promise<{
  ok: boolean;
  deviceName?: string;
  reason?: string;
}> {
  const bt = (
    navigator as unknown as {
      bluetooth?: {
        requestDevice: (opts: { acceptAllDevices: boolean }) => Promise<{ name?: string; id?: string }>;
      };
    }
  ).bluetooth;
  if (!bt) {
    return {
      ok: false,
      reason: 'bluetooth-api-unavailable',
    };
  }
  try {
    const device = await bt.requestDevice({ acceptAllDevices: true });
    return { ok: true, deviceName: device?.name || 'Bluetooth Device' };
  } catch {
    return { ok: false, reason: 'cancelled' };
  }
}

import {
  ApronStyleId,
  BannedPlayerEntry,
  CapStyleId,
  HandItemType,
  OnlinePlayerSnapshot,
  PartyChatMessage,
  PartyRoomSnapshot,
  PlayerRoleId,
  ServerAnnouncementBanner,
  SharedGameStatePayload,
  VoiceSignalMessage,
  VoiceSignalType,
} from './types';
import { notifyServerBuildId } from './autoUpdater';

export function getClientId(): string {
  try {
    const key = 'arbish-client-id-v1';
    const existing = window.localStorage.getItem(key);
    if (existing && existing.length >= 8) return existing;
    const next =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `cli-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    window.localStorage.setItem(key, next);
    return next;
  } catch {
    return `cli-${Math.random().toString(36).slice(2)}`;
  }
}

export function extractPartyCodeInput(raw?: string): string {
  if (!raw) return '';
  let value = raw.trim();
  if (!value) return '';

  const queryMatch = value.match(/[?&#](?:party|code)=([^&#\s]+)/i);
  if (queryMatch?.[1]) {
    try {
      value = decodeURIComponent(queryMatch[1]);
    } catch {
      value = queryMatch[1];
    }
  } else if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      const param = parsed.searchParams.get('party') || parsed.searchParams.get('code');
      if (param) value = param;
    } catch {
      // Fall back to direct string parsing
    }
  }

  let normalized = value
    .replace(/^#/, '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9-]/g, '');

  if (/^ARB[A-Z0-9]{4,8}$/.test(normalized)) {
    normalized = `ARB-${normalized.slice(3)}`;
  }
  return normalized.slice(0, 16);
}

export interface OnlineClientCallbacks {
  onRoomChange: (snapshot: PartyRoomSnapshot) => void;
  onRemotePlayerMoved: (player: OnlinePlayerSnapshot) => void;
  onSharedStateUpdate: (state: SharedGameStatePayload, forceShiftStart: boolean) => void;
  onTeleport: (x: number, y: number, z: number, yaw: number, toast?: string) => void;
  onModerationEffect: (effect: {
    flying: boolean;
    frozen: boolean;
    muted: boolean;
    noclip: boolean;
    speedBoost?: boolean;
    toast?: string;
  }) => void;
  onGrantItem: (item: HandItemType, toast?: string) => void;
  onGrantCredits?: (amount: number, toast?: string) => void;
  onGrantCoupon25?: (count: number, toast?: string) => void;
  onStaffAdminUpdate?: (granted: boolean, token: string | null, toast?: string) => void;
  onServerEvent?: (event: {
    eventId: string;
    startedBy: string;
    scope: 'my' | 'all';
    ts: number;
  }) => void;
  onServerAbuse?: (abuse: {
    action: string;
    startedBy: string;
    scope: 'my' | 'all';
    amount?: number;
    count?: number;
    item?: string;
    toast?: string;
    ts: number;
  }) => void;
  onVoiceSignal?: (signal: VoiceSignalMessage) => void;
  onUpdatePublished?: (payload: {
    buildId: string;
    webVersion: string;
    title: string;
    notes: string;
    publishedBy: string;
  }) => void;
  onUpdatePreview?: (payload: {
    enabled: boolean;
    roomCode: string;
    buildId: string;
    webVersion: string;
    title: string;
    notes: string;
    startedBy: string;
  }) => void;
  onToast: (message: string) => void;
}

export class OnlineClient {
  private ws: WebSocket | null = null;
  private transport: 'ws' | 'http' = 'ws';
  private httpToken: string | null = null;
  private httpPollTimer: number | null = null;
  private httpSyncInFlight = false;
  private pendingMove: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    heldItem: HandItemType | null;
    sprinting: boolean;
    flying: boolean;
  } | null = null;
  private pendingState: { state: SharedGameStatePayload; forceShiftStart: boolean } | null = null;
  private pendingAdminSync: { adminToken: string; flying: boolean; noclip: boolean } | null = null;
  private pendingShirtColor: number | null = null;
  private pendingPantsColor: number | null = null;
  private pendingRole: PlayerRoleId | null = null;
  private pendingApronStyle: ApronStyleId | null = null;
  private pendingCapStyle: CapStyleId | null = null;
  private pendingCustomClothesId: string | null | undefined = undefined;
  private pendingCustomAvatarFace: string | null | undefined = undefined;
  private pendingCustomAvatarBody: string | null | undefined = undefined;
  private pendingVoiceState: { joined: boolean; muted: boolean } | null = null;
  private pendingVoiceSignals: Array<{
    targetPlayerId: string;
    signalType: VoiceSignalType;
    payload: unknown;
  }> = [];
  private lastHttpSharedVersion = -1;

  private clientId: string;
  private callbacks: OnlineClientCallbacks;
  private reconnectTimer: number | null = null;
  private wsFallbackTimer: number | null = null;
  private connectAttemptId = 0;

  private lastJoinArgs: {
    roomCode: string;
    playerName: string;
    create: boolean;
    recreateIfMissing: boolean;
    adminToken: string | null;
    shirtColor?: number;
    pantsColor?: number;
    role?: PlayerRoleId;
    apronStyle?: ApronStyleId;
    capStyle?: CapStyleId;
    customClothesId?: string | null;
    customClothesDataUrl?: string | null;
    customAvatarFace?: string | null;
    customAvatarBody?: string | null;
  } | null = null;
  private wasHostCreated = false;
  private manualDisconnect = false;
  private lastMoveSentAt = 0;

  private snapshot: PartyRoomSnapshot = {
    connected: false,
    connecting: false,
    connectionError: null,
    roomCode: null,
    isPrivateParty: false,
    localPlayerId: null,
    hostPlayerId: null,
    players: [],
    banned: [],
    chat: [],
    allFrozen: false,
    announcement: null,
    kickedOrBannedReason: null,
  };

  constructor(callbacks: OnlineClientCallbacks) {
    this.callbacks = callbacks;
    this.clientId = getClientId();
  }

  public getSnapshot(): PartyRoomSnapshot {
    return this.snapshot;
  }

  public isConnected(): boolean {
    if (!this.snapshot.connected) return false;
    if (this.transport === 'http') return Boolean(this.httpToken);
    return this.ws?.readyState === WebSocket.OPEN;
  }

  public isHost(): boolean {
    return (
      Boolean(this.snapshot.localPlayerId) &&
      this.snapshot.localPlayerId === this.snapshot.hostPlayerId
    );
  }

  public connectToRoom(opts: {
    roomCode?: string;
    playerName: string;
    create?: boolean;
    adminToken?: string | null;
    shirtColor?: number;
    pantsColor?: number;
    role?: PlayerRoleId;
    apronStyle?: ApronStyleId;
    capStyle?: CapStyleId;
    customClothesId?: string | null;
    customClothesDataUrl?: string | null;
    customAvatarFace?: string | null;
    customAvatarBody?: string | null;
  }) {
    this.teardownTransports();
    this.manualDisconnect = false;
    this.connectAttemptId += 1;
    const attemptId = this.connectAttemptId;

    const cleanedCode = extractPartyCodeInput(opts.roomCode);
    this.wasHostCreated = Boolean(opts.create);
    this.lastJoinArgs = {
      roomCode: opts.create ? cleanedCode : cleanedCode || 'PUBLIC',
      playerName: opts.playerName,
      create: Boolean(opts.create),
      recreateIfMissing: Boolean(opts.create),
      adminToken: opts.adminToken ?? null,
      shirtColor: opts.shirtColor,
      pantsColor: opts.pantsColor,
      role: opts.role,
      apronStyle: opts.apronStyle,
      capStyle: opts.capStyle,
      customClothesId: opts.customClothesId ?? null,
      customClothesDataUrl: opts.customClothesDataUrl ?? null,
      customAvatarFace: opts.customAvatarFace ?? null,
      customAvatarBody: opts.customAvatarBody ?? null,
    };

    this.snapshot = {
      ...this.snapshot,
      connected: false,
      connecting: true,
      connectionError: null,
      kickedOrBannedReason: null,
    };
    this.emitSnapshot();

    this.openSocket(attemptId);
  }

  public updateUniformColor(shirtColor: number, pantsColor?: number) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.shirtColor = shirtColor;
      if (typeof pantsColor === 'number') {
        this.lastJoinArgs.pantsColor = pantsColor;
      }
    }
    if (this.snapshot.localPlayerId) {
      let updated = false;
      const nextPlayers = this.snapshot.players.map((p) => {
        if (
          p.id === this.snapshot.localPlayerId &&
          (p.shirtColor !== shirtColor ||
            (typeof pantsColor === 'number' && p.pantsColor !== pantsColor))
        ) {
          updated = true;
          return {
            ...p,
            shirtColor,
            ...(typeof pantsColor === 'number' ? { pantsColor } : {}),
          };
        }
        return p;
      });
      if (updated) {
        this.snapshot = { ...this.snapshot, players: nextPlayers };
        this.emitSnapshot();
      }
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingShirtColor = shirtColor;
      if (typeof pantsColor === 'number') this.pendingPantsColor = pantsColor;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          shirtColor,
          ...(typeof pantsColor === 'number' ? { pantsColor } : {}),
        })
      );
    }
  }

  public updatePantsColor(pantsColor: number) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.pantsColor = pantsColor;
    }
    if (this.snapshot.localPlayerId) {
      let updated = false;
      const nextPlayers = this.snapshot.players.map((p) => {
        if (p.id === this.snapshot.localPlayerId && p.pantsColor !== pantsColor) {
          updated = true;
          return { ...p, pantsColor };
        }
        return p;
      });
      if (updated) {
        this.snapshot = { ...this.snapshot, players: nextPlayers };
        this.emitSnapshot();
      }
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingPantsColor = pantsColor;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          pantsColor,
        })
      );
    }
  }

  public updatePlayerRole(role: PlayerRoleId) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.role = role;
    }
    if (this.snapshot.localPlayerId) {
      let updated = false;
      const nextPlayers = this.snapshot.players.map((p) => {
        if (p.id === this.snapshot.localPlayerId && p.role !== role) {
          updated = true;
          return { ...p, role };
        }
        return p;
      });
      if (updated) {
        this.snapshot = { ...this.snapshot, players: nextPlayers };
        this.emitSnapshot();
      }
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingRole = role;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          role,
        })
      );
    }
  }

  public updateApronStyle(apronStyle: ApronStyleId) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.apronStyle = apronStyle;
    }
    if (this.snapshot.localPlayerId) {
      let updated = false;
      const nextPlayers = this.snapshot.players.map((p) => {
        if (p.id === this.snapshot.localPlayerId && p.apronStyle !== apronStyle) {
          updated = true;
          return { ...p, apronStyle };
        }
        return p;
      });
      if (updated) {
        this.snapshot = { ...this.snapshot, players: nextPlayers };
        this.emitSnapshot();
      }
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingApronStyle = apronStyle;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          apronStyle,
        })
      );
    }
  }

  public updateCapStyle(capStyle: CapStyleId) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.capStyle = capStyle;
    }
    if (this.snapshot.localPlayerId) {
      let updated = false;
      const nextPlayers = this.snapshot.players.map((p) => {
        if (p.id === this.snapshot.localPlayerId && p.capStyle !== capStyle) {
          updated = true;
          return { ...p, capStyle };
        }
        return p;
      });
      if (updated) {
        this.snapshot = { ...this.snapshot, players: nextPlayers };
        this.emitSnapshot();
      }
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingCapStyle = capStyle;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          capStyle,
        })
      );
    }
  }

  public updateCustomAppearance(opts: {
    customClothesId?: string | null;
    customClothesDataUrl?: string | null;
    customAvatarFace?: string | null;
    customAvatarBody?: string | null;
  }) {
    if (this.lastJoinArgs) {
      if (opts.customClothesId !== undefined) {
        this.lastJoinArgs.customClothesId = opts.customClothesId;
        this.lastJoinArgs.customClothesDataUrl = opts.customClothesDataUrl ?? null;
      }
      if (opts.customAvatarFace !== undefined) {
        this.lastJoinArgs.customAvatarFace = opts.customAvatarFace;
      }
      if (opts.customAvatarBody !== undefined) {
        this.lastJoinArgs.customAvatarBody = opts.customAvatarBody;
      }
    }
    if (this.snapshot.localPlayerId) {
      const nextPlayers = this.snapshot.players.map((p) => {
        if (p.id !== this.snapshot.localPlayerId) return p;
        return {
          ...p,
          ...(opts.customClothesId !== undefined
            ? {
                customClothesId: opts.customClothesId,
                customClothesDataUrl: opts.customClothesDataUrl ?? null,
              }
            : {}),
          ...(opts.customAvatarFace !== undefined
            ? { customAvatarFace: opts.customAvatarFace }
            : {}),
          ...(opts.customAvatarBody !== undefined
            ? { customAvatarBody: opts.customAvatarBody }
            : {}),
        };
      });
      this.snapshot = { ...this.snapshot, players: nextPlayers };
      this.emitSnapshot();
    }
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      if (opts.customClothesId !== undefined) this.pendingCustomClothesId = opts.customClothesId;
      if (opts.customAvatarFace !== undefined) this.pendingCustomAvatarFace = opts.customAvatarFace;
      if (opts.customAvatarBody !== undefined) this.pendingCustomAvatarBody = opts.customAvatarBody;
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:uniform',
          ...(opts.customClothesId !== undefined ? { customClothesId: opts.customClothesId } : {}),
          ...(opts.customAvatarFace !== undefined
            ? { customAvatarFace: opts.customAvatarFace }
            : {}),
          ...(opts.customAvatarBody !== undefined
            ? { customAvatarBody: opts.customAvatarBody }
            : {}),
        })
      );
    }
  }

  public updateAdminToken(adminToken: string | null, flying: boolean, noclip: boolean) {
    if (this.lastJoinArgs) {
      this.lastJoinArgs.adminToken = adminToken;
    }
    if (!adminToken) return;
    if (this.transport === 'http') {
      this.pendingAdminSync = { adminToken, flying, noclip };
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'admin:sync-self',
          adminToken,
          flying,
          noclip,
        })
      );
    }
  }

  public sendVoiceState(joined: boolean, muted: boolean) {
    if (!this.snapshot.connected) return;
    if (this.snapshot.localPlayerId) {
      const nextPlayers = this.snapshot.players.map((p) =>
        p.id === this.snapshot.localPlayerId ? { ...p, voiceJoined: joined, voiceMuted: muted } : p
      );
      this.snapshot = { ...this.snapshot, players: nextPlayers };
      this.emitSnapshot();
    }
    if (this.transport === 'http') {
      this.pendingVoiceState = { joined, muted };
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'voice:state',
          joined,
          muted,
        })
      );
    }
  }

  public sendVoiceSignal(targetPlayerId: string, signalType: VoiceSignalType, payload: unknown) {
    if (!this.snapshot.connected) return;
    if (this.transport === 'http') {
      this.pendingVoiceSignals.push({ targetPlayerId, signalType, payload });
      if (this.pendingVoiceSignals.length > 24) {
        this.pendingVoiceSignals.shift();
      }
      void this.flushHttpSync();
      return;
    }
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'voice:signal',
          targetPlayerId,
          signalType,
          payload,
        })
      );
    }
  }

  public disconnect() {
    this.manualDisconnect = true;
    this.connectAttemptId += 1;

    if (this.transport === 'http' && this.httpToken && this.snapshot.roomCode && this.snapshot.localPlayerId) {
      const leaveBody = JSON.stringify({
        roomCode: this.snapshot.roomCode,
        playerId: this.snapshot.localPlayerId,
        peerToken: this.httpToken,
      });
      fetch('/api/party/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: leaveBody,
        keepalive: true,
      }).catch(() => {});
    }

    this.lastJoinArgs = null;
    this.teardownTransports();

    this.snapshot = {
      connected: false,
      connecting: false,
      connectionError: null,
      roomCode: null,
      isPrivateParty: false,
      localPlayerId: null,
      hostPlayerId: null,
      players: [],
      banned: [],
      chat: [],
      allFrozen: false,
      announcement: null,
      kickedOrBannedReason: null,
    };
    this.emitSnapshot();
  }

  public clearKickedReason() {
    this.snapshot = {
      ...this.snapshot,
      connectionError: null,
      kickedOrBannedReason: null,
    };
    this.emitSnapshot();
  }

  public sendMove(payload: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    heldItem: HandItemType | null;
    sprinting: boolean;
    flying: boolean;
  }) {
    if (!this.snapshot.connected) return;
    const now = performance.now();
    if (now - this.lastMoveSentAt < 55) return;
    this.lastMoveSentAt = now;

    if (this.transport === 'http') {
      this.pendingMove = payload;
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player:move',
          ...payload,
        })
      );
    }
  }

  public sendSharedState(state: SharedGameStatePayload, forceShiftStart = false) {
    if (!this.snapshot.connected) return;

    if (this.transport === 'http') {
      this.pendingState = {
        state,
        forceShiftStart: Boolean(this.pendingState?.forceShiftStart || forceShiftStart),
      };
      void this.flushHttpSync();
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'state:sync',
          state,
          forceShiftStart,
        })
      );
    }
  }

  public sendChat(text: string) {
    if (!this.snapshot.connected) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    if (this.transport === 'http') {
      if (!this.httpToken || !this.snapshot.roomCode || !this.snapshot.localPlayerId) return;
      fetch('/api/party/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.snapshot.roomCode,
          playerId: this.snapshot.localPlayerId,
          peerToken: this.httpToken,
          text: trimmed,
        }),
      })
        .then(async (res) => {
          const data = (await res.json()) as {
            ok?: boolean;
            chat?: PartyChatMessage[];
            error?: string;
          };
          if (!res.ok) {
            if (data.error) this.callbacks.onToast(data.error);
            return;
          }
          if (Array.isArray(data.chat)) {
            this.snapshot = { ...this.snapshot, chat: data.chat };
            this.emitSnapshot();
          }
        })
        .catch(() => {});
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'chat:send',
          text: trimmed,
        })
      );
    }
  }

  public sendModerate(
    adminToken: string | null,
    action: string,
    opts?: {
      targetPlayerId?: string;
      clientId?: string;
      message?: string;
      reason?: string;
      liveTyping?: boolean;
      allServers?: boolean;
    }
  ) {
    if (!this.snapshot.connected) {
      this.callbacks.onToast('Connect to Online / Party mode first to run server player commands.');
      return;
    }
    if (!adminToken) {
      this.callbacks.onToast('Sign in to Owner Admin first.');
      return;
    }

    if (this.transport === 'http') {
      fetch('/api/party/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.snapshot.roomCode,
          playerId: this.snapshot.localPlayerId,
          peerToken: this.httpToken,
          adminToken,
          action,
          targetPlayerId: opts?.targetPlayerId,
          clientId: opts?.clientId,
          message: opts?.message,
          reason: opts?.reason,
          liveTyping: opts?.liveTyping,
          allServers: opts?.allServers,
        }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const data = (await res.json().catch(() => null)) as { error?: string } | null;
            if (data?.error) this.callbacks.onToast(data.error);
          } else {
            void this.flushHttpSync();
          }
        })
        .catch(() => {});
      return;
    }

    if (this.ws?.readyState !== WebSocket.OPEN) {
      this.callbacks.onToast('Connect to Online / Party mode first to run server player commands.');
      return;
    }
    this.ws.send(
      JSON.stringify({
        type: 'admin:moderate',
        adminToken,
        action,
        targetPlayerId: opts?.targetPlayerId,
        clientId: opts?.clientId,
        message: opts?.message,
        reason: opts?.reason,
        liveTyping: opts?.liveTyping,
        allServers: opts?.allServers,
      })
    );
  }

  private teardownTransports() {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.wsFallbackTimer !== null) {
      window.clearTimeout(this.wsFallbackTimer);
      this.wsFallbackTimer = null;
    }
    if (this.httpPollTimer !== null) {
      window.clearInterval(this.httpPollTimer);
      this.httpPollTimer = null;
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
    this.httpToken = null;
    this.pendingMove = null;
    this.pendingState = null;
    this.pendingAdminSync = null;
    const _resetShirt = (this.pendingShirtColor = null);
    this.pendingPantsColor = null;
    this.pendingRole = null;
    this.pendingApronStyle = null;
    this.pendingCapStyle = null;
    this.pendingCustomClothesId = undefined;
    this.pendingCustomAvatarFace = undefined;
    this.pendingCustomAvatarBody = undefined;
    this.pendingVoiceState = null;
    this.pendingVoiceSignals = [];
    void _resetShirt;
    this.httpSyncInFlight = false;
  }

  private openSocket(attemptId: number) {
    if (!this.lastJoinArgs) return;
    this.transport = 'ws';

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let ws: WebSocket;
    try {
      ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    } catch {
      void this.connectViaHttp(attemptId);
      return;
    }
    this.ws = ws;
    let settled = false;

    const triggerHttpFallback = () => {
      if (settled || this.manualDisconnect || attemptId !== this.connectAttemptId) return;
      settled = true;
      if (this.wsFallbackTimer !== null) {
        window.clearTimeout(this.wsFallbackTimer);
        this.wsFallbackTimer = null;
      }
      if (this.ws === ws) {
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        } catch {
          // Ignore
        }
        this.ws = null;
      }
      void this.connectViaHttp(attemptId);
    };

    // If WebSocket handshake/join is blocked by a reverse proxy, fall back automatically to HTTP sync
    this.wsFallbackTimer = window.setTimeout(triggerHttpFallback, 2400);

    ws.onopen = () => {
      if (!this.lastJoinArgs || this.ws !== ws) return;
      ws.send(
        JSON.stringify({
          type: 'room:join',
          roomCode: this.lastJoinArgs.roomCode,
          playerName: this.lastJoinArgs.playerName,
          create: this.lastJoinArgs.create,
          recreateIfMissing: this.wasHostCreated || this.lastJoinArgs.recreateIfMissing,
          clientId: this.clientId,
          adminToken: this.lastJoinArgs.adminToken,
          shirtColor: this.lastJoinArgs.shirtColor,
          pantsColor: this.lastJoinArgs.pantsColor,
          role: this.lastJoinArgs.role,
          apronStyle: this.lastJoinArgs.apronStyle,
          capStyle: this.lastJoinArgs.capStyle,
          customClothesId: this.lastJoinArgs.customClothesId ?? null,
          customAvatarFace: this.lastJoinArgs.customAvatarFace ?? null,
          customAvatarBody: this.lastJoinArgs.customAvatarBody ?? null,
        })
      );
    };

    ws.onerror = () => {
      if (!settled) triggerHttpFallback();
    };

    ws.onmessage = (ev) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'room:joined' || msg.type === 'room:rejected' || msg.type === 'moderation:banned') {
        settled = true;
        if (this.wsFallbackTimer !== null) {
          window.clearTimeout(this.wsFallbackTimer);
          this.wsFallbackTimer = null;
        }
      }

      this.handleServerEvent(msg);
    };

    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      this.ws = null;

      if (!settled && !this.manualDisconnect && attemptId === this.connectAttemptId) {
        triggerHttpFallback();
        return;
      }

      this.snapshot = { ...this.snapshot, connected: false, connecting: false };
      this.emitSnapshot();

      if (!this.manualDisconnect && this.lastJoinArgs && ev.code !== 4001 && ev.code !== 4003) {
        this.reconnectTimer = window.setTimeout(() => {
          this.openSocket(this.connectAttemptId);
        }, 1800);
      }
    };
  }

  private async connectViaHttp(attemptId: number) {
    if (this.manualDisconnect || attemptId !== this.connectAttemptId || !this.lastJoinArgs) return;
    this.transport = 'http';

    try {
      const res = await fetch('/api/party/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.lastJoinArgs.roomCode,
          create: this.lastJoinArgs.create,
          recreateIfMissing: this.lastJoinArgs.recreateIfMissing,
          playerName: this.lastJoinArgs.playerName,
          clientId: this.clientId,
          adminToken: this.lastJoinArgs.adminToken,
          shirtColor: this.lastJoinArgs.shirtColor,
          pantsColor: this.lastJoinArgs.pantsColor,
          role: this.lastJoinArgs.role,
          apronStyle: this.lastJoinArgs.apronStyle,
          capStyle: this.lastJoinArgs.capStyle,
          customClothesId: this.lastJoinArgs.customClothesId ?? null,
          customAvatarFace: this.lastJoinArgs.customAvatarFace ?? null,
          customAvatarBody: this.lastJoinArgs.customAvatarBody ?? null,
        }),
      });

      if (this.manualDisconnect || attemptId !== this.connectAttemptId) return;

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        banned?: boolean;
        error?: string;
        roomCode?: string;
        isPrivateParty?: boolean;
        localPlayerId?: string;
        peerToken?: string;
        hostPlayerId?: string | null;
        allFrozen?: boolean;
        players?: OnlinePlayerSnapshot[];
        bannedList?: BannedPlayerEntry[];
        chat?: PartyChatMessage[];
        sharedState?: SharedGameStatePayload | null;
        activeAnnouncement?: ServerAnnouncementBanner | null;
        buildId?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.peerToken) {
        const reason = data?.error || 'Could not connect to Arbish Bites Online room.';
        this.manualDisconnect = true;
        this.snapshot = {
          ...this.snapshot,
          connected: false,
          connecting: false,
          connectionError: data?.banned ? null : reason,
          kickedOrBannedReason: data?.banned ? reason : null,
        };
        this.emitSnapshot();
        this.callbacks.onToast(reason);
        return;
      }

      if (data.buildId) {
        notifyServerBuildId(data.buildId);
      }

      this.httpToken = data.peerToken;
      this.lastHttpSharedVersion = data.sharedState?.version ?? -1;
      const roomCode = data.roomCode || 'PUBLIC';
      if (this.lastJoinArgs) {
        this.lastJoinArgs.roomCode = roomCode;
        this.lastJoinArgs.create = false;
        this.lastJoinArgs.recreateIfMissing = this.wasHostCreated;
      }

      this.snapshot = {
        ...this.snapshot,
        connected: true,
        connecting: false,
        connectionError: null,
        roomCode,
        isPrivateParty: Boolean(data.isPrivateParty),
        localPlayerId: data.localPlayerId ?? null,
        hostPlayerId: data.hostPlayerId ?? null,
        allFrozen: Boolean(data.allFrozen),
        players: Array.isArray(data.players) ? data.players : [],
        banned: Array.isArray((data as Record<string, unknown>).banned)
          ? ((data as Record<string, unknown>).banned as BannedPlayerEntry[])
          : [],
        chat: Array.isArray(data.chat) ? data.chat : [],
        announcement: data.activeAnnouncement ?? null,
        kickedOrBannedReason: null,
      };
      this.emitSnapshot();

      if (data.sharedState) {
        this.callbacks.onSharedStateUpdate(data.sharedState, false);
      }

      if (this.httpPollTimer !== null) window.clearInterval(this.httpPollTimer);
      this.httpPollTimer = window.setInterval(() => {
        void this.flushHttpSync();
      }, 250);
    } catch {
      if (this.manualDisconnect || attemptId !== this.connectAttemptId) return;
      const reason = 'Could not reach Arbish Bites party server. Check your connection.';
      this.snapshot = {
        ...this.snapshot,
        connected: false,
        connecting: false,
        connectionError: reason,
      };
      this.emitSnapshot();
      this.callbacks.onToast(reason);
    }
  }

  private async flushHttpSync() {
    if (
      this.transport !== 'http' ||
      !this.snapshot.connected ||
      !this.httpToken ||
      !this.snapshot.roomCode ||
      !this.snapshot.localPlayerId ||
      this.httpSyncInFlight
    ) {
      return;
    }

    this.httpSyncInFlight = true;
    const move = this.pendingMove;
    this.pendingMove = null;
    const stateWrap = this.pendingState;
    this.pendingState = null;
    const adminSync = this.pendingAdminSync;
    this.pendingAdminSync = null;
    const shirtColor = this.pendingShirtColor;
    this.pendingShirtColor = null;
    const pantsColor = this.pendingPantsColor;
    this.pendingPantsColor = null;
    const role = this.pendingRole;
    this.pendingRole = null;
    const apronStyle = this.pendingApronStyle;
    this.pendingApronStyle = null;
    const capStyle = this.pendingCapStyle;
    this.pendingCapStyle = null;
    const customClothesId = this.pendingCustomClothesId;
    this.pendingCustomClothesId = undefined;
    const customAvatarFace = this.pendingCustomAvatarFace;
    this.pendingCustomAvatarFace = undefined;
    const customAvatarBody = this.pendingCustomAvatarBody;
    this.pendingCustomAvatarBody = undefined;
    const voiceState = this.pendingVoiceState;
    this.pendingVoiceState = null;
    const voiceSignals =
      this.pendingVoiceSignals.length > 0 ? this.pendingVoiceSignals.splice(0, 16) : null;

    try {
      const res = await fetch('/api/party/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.snapshot.roomCode,
          playerId: this.snapshot.localPlayerId,
          peerToken: this.httpToken,
          move,
          state: stateWrap?.state,
          forceShiftStart: stateWrap?.forceShiftStart,
          adminToken: adminSync?.adminToken,
          flying: adminSync?.flying,
          noclip: adminSync?.noclip,
          ...(shirtColor !== null ? { shirtColor } : {}),
          ...(pantsColor !== null ? { pantsColor } : {}),
          ...(role !== null ? { role } : {}),
          ...(apronStyle !== null ? { apronStyle } : {}),
          ...(capStyle !== null ? { capStyle } : {}),
          ...(customClothesId !== undefined ? { customClothesId } : {}),
          ...(customAvatarFace !== undefined ? { customAvatarFace } : {}),
          ...(customAvatarBody !== undefined ? { customAvatarBody } : {}),
          ...(voiceState ? { voiceState } : {}),
          ...(voiceSignals ? { voiceSignals } : {}),
        }),
      });

      if (!res.ok) {
        if (res.status === 404 && !this.manualDisconnect && this.lastJoinArgs) {
          // Server session dropped/restarted; seamlessly re-join via HTTP
          this.httpToken = null;
          if (this.httpPollTimer !== null) {
            window.clearInterval(this.httpPollTimer);
            this.httpPollTimer = null;
          }
          void this.connectViaHttp(this.connectAttemptId);
        }
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        hostPlayerId?: string | null;
        allFrozen?: boolean;
        players?: OnlinePlayerSnapshot[];
        banned?: BannedPlayerEntry[];
        chat?: PartyChatMessage[];
        sharedState?: SharedGameStatePayload | null;
        activeAnnouncement?: ServerAnnouncementBanner | null;
        effects?: Array<Record<string, unknown>>;
        buildId?: string;
      };
      if (!data?.ok) return;

      if (data.buildId) {
        notifyServerBuildId(data.buildId);
      }

      const prevIds = new Set(this.snapshot.players.map((p) => p.id));
      const nextPlayers = Array.isArray(data.players) ? data.players : [];
      const hasAnnouncementEffect =
        Array.isArray(data.effects) &&
        data.effects.some(
          (eff) => eff.type === 'server:announcement' || eff.type === 'server:announcement:clear'
        );

      this.snapshot = {
        ...this.snapshot,
        hostPlayerId:
          typeof data.hostPlayerId === 'string' ? data.hostPlayerId : this.snapshot.hostPlayerId,
        allFrozen: Boolean(data.allFrozen),
        players: nextPlayers,
        banned: Array.isArray(data.banned) ? data.banned : [],
        chat: Array.isArray(data.chat) ? data.chat : this.snapshot.chat,
        ...(!hasAnnouncementEffect && data.activeAnnouncement !== undefined
          ? { announcement: data.activeAnnouncement ?? null }
          : {}),
      };
      this.emitSnapshot();

      for (const p of nextPlayers) {
        if (p.id !== this.snapshot.localPlayerId && prevIds.has(p.id)) {
          this.callbacks.onRemotePlayerMoved(p);
        }
      }

      let handledForceShiftEffect = false;
      if (Array.isArray(data.effects)) {
        for (const eff of data.effects) {
          if (eff.type === 'state:update' && eff.forceShiftStart) {
            handledForceShiftEffect = true;
          }
          this.handleServerEvent(eff);
        }
      }

      if (
        !handledForceShiftEffect &&
        data.sharedState &&
        typeof data.sharedState.version === 'number' &&
        data.sharedState.version !== this.lastHttpSharedVersion
      ) {
        this.lastHttpSharedVersion = data.sharedState.version;
        if (!stateWrap) {
          this.callbacks.onSharedStateUpdate(data.sharedState, false);
        }
      }
    } catch {
      // Transient poll failure; next 250ms tick will recover
    } finally {
      this.httpSyncInFlight = false;
    }
  }

  private handleServerEvent(msg: Record<string, unknown>) {
    switch (msg.type) {
      case 'server:version': {
        notifyServerBuildId(msg.buildId);
        break;
      }
      case 'room:joined': {
        const players = Array.isArray(msg.players)
          ? (msg.players as OnlinePlayerSnapshot[])
          : [];
        const banned = Array.isArray(msg.banned) ? (msg.banned as BannedPlayerEntry[]) : [];
        const chat = Array.isArray(msg.chat) ? (msg.chat as PartyChatMessage[]) : [];
        const activeAnnouncement =
          msg.activeAnnouncement && typeof msg.activeAnnouncement === 'object'
            ? (msg.activeAnnouncement as ServerAnnouncementBanner)
            : null;
        const roomCode = typeof msg.roomCode === 'string' ? msg.roomCode : 'PUBLIC';
        if (this.lastJoinArgs) {
          this.lastJoinArgs.roomCode = roomCode;
          this.lastJoinArgs.create = false;
        }
        this.snapshot = {
          ...this.snapshot,
          connected: true,
          connecting: false,
          connectionError: null,
          roomCode,
          isPrivateParty: Boolean(msg.isPrivateParty),
          localPlayerId: typeof msg.localPlayerId === 'string' ? msg.localPlayerId : null,
          hostPlayerId: typeof msg.hostPlayerId === 'string' ? msg.hostPlayerId : null,
          allFrozen: Boolean(msg.allFrozen),
          players,
          banned,
          chat,
          announcement: activeAnnouncement,
          kickedOrBannedReason: null,
        };
        this.emitSnapshot();
        if (msg.sharedState) {
          this.callbacks.onSharedStateUpdate(msg.sharedState as SharedGameStatePayload, false);
        }
        break;
      }
      case 'room:roster': {
        const players = Array.isArray(msg.players)
          ? (msg.players as OnlinePlayerSnapshot[])
          : [];
        const banned = Array.isArray(msg.banned) ? (msg.banned as BannedPlayerEntry[]) : [];
        this.snapshot = {
          ...this.snapshot,
          hostPlayerId:
            typeof msg.hostPlayerId === 'string' ? msg.hostPlayerId : this.snapshot.hostPlayerId,
          allFrozen: Boolean(msg.allFrozen),
          players,
          banned,
        };
        this.emitSnapshot();
        break;
      }
      case 'player:moved': {
        const p = msg.player as OnlinePlayerSnapshot | undefined;
        if (!p) break;
        const idx = this.snapshot.players.findIndex((item) => item.id === p.id);
        if (idx >= 0) {
          const next = [...this.snapshot.players];
          next[idx] = p;
          this.snapshot = { ...this.snapshot, players: next };
        }
        this.callbacks.onRemotePlayerMoved(p);
        break;
      }
      case 'state:update': {
        if (msg.state) {
          const st = msg.state as SharedGameStatePayload;
          if (typeof st.version === 'number') {
            this.lastHttpSharedVersion = st.version;
          }
          this.callbacks.onSharedStateUpdate(st, Boolean(msg.forceShiftStart));
        }
        break;
      }
      case 'chat:message': {
        const chatMsg = msg.message as PartyChatMessage | undefined;
        if (!chatMsg) break;
        this.snapshot = {
          ...this.snapshot,
          chat: [...this.snapshot.chat.slice(-39), chatMsg],
        };
        this.emitSnapshot();
        break;
      }
      case 'chat:cleared': {
        const chat = Array.isArray(msg.chat) ? (msg.chat as PartyChatMessage[]) : [];
        this.snapshot = {
          ...this.snapshot,
          chat,
        };
        this.emitSnapshot();
        break;
      }
      case 'chat:error':
      case 'admin:error': {
        if (typeof msg.error === 'string') {
          this.callbacks.onToast(msg.error);
        }
        break;
      }
      case 'server:announcement': {
        const text = typeof msg.text === 'string' ? msg.text : '';
        const sender = typeof msg.sender === 'string' ? msg.sender : 'raed020160';
        if (!text) break;
        const ts = Number(msg.ts) || Date.now();
        const expiresAt = Number(msg.expiresAt) || ts + 30_000;
        const liveTyping = Boolean(msg.liveTyping);
        this.snapshot = {
          ...this.snapshot,
          announcement: {
            id: typeof msg.id === 'string' ? msg.id : undefined,
            text,
            sender,
            ts,
            expiresAt,
            liveTyping,
          },
        };
        this.emitSnapshot();
        break;
      }
      case 'server:announcement:clear': {
        this.snapshot = {
          ...this.snapshot,
          announcement: null,
        };
        this.emitSnapshot();
        break;
      }
      case 'server:event': {
        const eventId = typeof msg.eventId === 'string' ? msg.eventId : '';
        if (!eventId) break;
        this.callbacks.onServerEvent?.({
          eventId,
          startedBy: typeof msg.startedBy === 'string' ? msg.startedBy : 'raed020160',
          scope: msg.scope === 'all' ? 'all' : 'my',
          ts: Number(msg.ts) || Date.now(),
        });
        break;
      }
      case 'voice:signal': {
        const fromPlayerId = typeof msg.fromPlayerId === 'string' ? msg.fromPlayerId : '';
        const signalType = msg.signalType;
        if (
          !fromPlayerId ||
          (signalType !== 'offer' && signalType !== 'answer' && signalType !== 'ice-candidate')
        ) {
          break;
        }
        this.callbacks.onVoiceSignal?.({
          fromPlayerId,
          signalType,
          payload: msg.payload ?? null,
        });
        break;
      }
      case 'player:teleport': {
        this.callbacks.onTeleport(
          Number(msg.x) || 0,
          Number(msg.y) || 1.66,
          Number(msg.z) || 0,
          Number(msg.yaw) || 0,
          typeof msg.toast === 'string' ? msg.toast : undefined
        );
        break;
      }
      case 'moderation:effect': {
        this.callbacks.onModerationEffect({
          flying: Boolean(msg.flying),
          frozen: Boolean(msg.frozen),
          muted: Boolean(msg.muted),
          noclip: Boolean(msg.noclip),
          speedBoost: typeof msg.speedBoost === 'boolean' ? msg.speedBoost : undefined,
          toast: typeof msg.toast === 'string' ? msg.toast : undefined,
        });
        break;
      }
      case 'moderation:grant': {
        if (typeof msg.item === 'string') {
          this.callbacks.onGrantItem(
            msg.item as HandItemType,
            typeof msg.toast === 'string' ? msg.toast : undefined
          );
        }
        break;
      }
      case 'moderation:credits': {
        const amt = Number(msg.amount) || 0;
        if (amt > 0) {
          this.callbacks.onGrantCredits?.(
            amt,
            typeof msg.toast === 'string' ? msg.toast : undefined
          );
        }
        break;
      }
      case 'moderation:coupon25': {
        const count = Number(msg.count) || 1;
        if (count > 0) {
          this.callbacks.onGrantCoupon25?.(
            count,
            typeof msg.toast === 'string' ? msg.toast : undefined
          );
        }
        break;
      }
      case 'server:abuse': {
        const action = typeof msg.abuseAction === 'string' ? msg.abuseAction : '';
        if (!action) break;
        this.callbacks.onServerAbuse?.({
          action,
          startedBy: typeof msg.startedBy === 'string' ? msg.startedBy : 'raed020160',
          scope: msg.scope === 'my' ? 'my' : 'all',
          amount: typeof msg.amount === 'number' ? msg.amount : undefined,
          count: typeof msg.count === 'number' ? msg.count : undefined,
          item: typeof msg.item === 'string' ? msg.item : undefined,
          toast: typeof msg.toast === 'string' ? msg.toast : undefined,
          ts: Number(msg.ts) || Date.now(),
        });
        break;
      }
      case 'server:update-published': {
        this.callbacks.onUpdatePublished?.({
          buildId: typeof msg.buildId === 'string' ? msg.buildId : '',
          webVersion: typeof msg.webVersion === 'string' ? msg.webVersion : '',
          title: typeof msg.title === 'string' ? msg.title : 'Game Update Published',
          notes: typeof msg.notes === 'string' ? msg.notes : '',
          publishedBy: typeof msg.publishedBy === 'string' ? msg.publishedBy : 'raed020160',
        });
        break;
      }
      case 'server:update-preview': {
        this.callbacks.onUpdatePreview?.({
          enabled: msg.enabled !== false,
          roomCode: typeof msg.roomCode === 'string' ? msg.roomCode : 'PUBLIC',
          buildId: typeof msg.buildId === 'string' ? msg.buildId : '',
          webVersion: typeof msg.webVersion === 'string' ? msg.webVersion : '',
          title: typeof msg.title === 'string' ? msg.title : 'Pending Update Preview',
          notes: typeof msg.notes === 'string' ? msg.notes : '',
          startedBy: typeof msg.startedBy === 'string' ? msg.startedBy : 'raed020160',
        });
        break;
      }
      case 'staff-admin:status': {
        const granted = Boolean(msg.granted);
        const token = granted && typeof msg.token === 'string' ? msg.token : null;
        const toast = typeof msg.toast === 'string' ? msg.toast : undefined;
        this.callbacks.onStaffAdminUpdate?.(granted, token, toast);
        break;
      }
      case 'room:rejected': {
        const reason =
          typeof msg.reason === 'string' ? msg.reason : 'Could not join party room.';
        this.manualDisconnect = true;
        this.callbacks.onToast(reason);
        this.snapshot = {
          ...this.snapshot,
          connected: false,
          connecting: false,
          connectionError: reason,
          roomCode: null,
        };
        this.emitSnapshot();
        break;
      }
      case 'moderation:kicked':
      case 'moderation:banned': {
        const reason =
          typeof msg.reason === 'string'
            ? msg.reason
            : msg.type === 'moderation:banned'
              ? 'Banned by Owner Admin'
              : 'Kicked by Owner Admin';
        this.manualDisconnect = true;
        this.lastJoinArgs = null;
        this.teardownTransports();
        this.snapshot = {
          connected: false,
          connecting: false,
          connectionError: null,
          roomCode: null,
          isPrivateParty: false,
          localPlayerId: null,
          hostPlayerId: null,
          players: [],
          banned: [],
          chat: [],
          allFrozen: false,
          announcement: null,
          kickedOrBannedReason: reason,
        };
        this.emitSnapshot();
        break;
      }
      default:
        break;
    }
  }

  private emitSnapshot() {
    this.callbacks.onRoomChange({ ...this.snapshot });
  }
}

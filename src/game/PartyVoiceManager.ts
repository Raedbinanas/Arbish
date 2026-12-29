import {
  OnlinePlayerSnapshot,
  PartyRoomSnapshot,
  VoiceChatSnapshot,
  VoiceInputDevice,
  VoicePeerState,
  VoiceSignalMessage,
  VoiceSignalType,
} from './types';

interface PeerLink {
  playerId: string;
  playerName: string;
  pc: RTCPeerConnection;
  remoteStream: MediaStream | null;
  audioEl: HTMLAudioElement | null;
  pendingIce: RTCIceCandidateInit[];
  remoteDescSet: boolean;
  mutedByRemote: boolean;
  mutedLocally: boolean;
  volume: number;
  connectionState: string;
  speaking: boolean;
  analyser: AnalyserNode | null;
  analyserSource: MediaStreamAudioSourceNode | null;
  analyserBuf: Uint8Array<ArrayBuffer> | null;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export class PartyVoiceManager {
  private onChange: (snapshot: VoiceChatSnapshot) => void;
  private sendVoiceState: (joined: boolean, muted: boolean) => void;
  private sendVoiceSignal: (
    targetPlayerId: string,
    signalType: VoiceSignalType,
    payload: unknown
  ) => void;

  private supported =
    typeof window !== 'undefined' &&
    typeof RTCPeerConnection !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia);

  private localStream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private localAnalyser: AnalyserNode | null = null;
  private localSource: MediaStreamAudioSourceNode | null = null;
  private localBuf: Uint8Array<ArrayBuffer> | null = null;
  private meterTimer: number | null = null;

  private joined = false;
  private connecting = false;
  private muted = false;
  private deafened = false;
  private pushToTalk = false;
  private pttActive = false;
  private localSpeaking = false;
  private localLevel = 0;
  private selectedDeviceId = '';
  private devices: VoiceInputDevice[] = [];
  private error: string | null = null;

  private localPlayerId: string | null = null;
  private lastRoster: OnlinePlayerSnapshot[] = [];
  private peerLinks = new Map<string, PeerLink>();

  constructor(opts: {
    onChange: (snapshot: VoiceChatSnapshot) => void;
    sendVoiceState: (joined: boolean, muted: boolean) => void;
    sendVoiceSignal: (
      targetPlayerId: string,
      signalType: VoiceSignalType,
      payload: unknown
    ) => void;
  }) {
    this.onChange = opts.onChange;
    this.sendVoiceState = opts.sendVoiceState;
    this.sendVoiceSignal = opts.sendVoiceSignal;
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', this.handleDeviceChange);
    }
  }

  public destroy() {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.removeEventListener) {
      navigator.mediaDevices.removeEventListener('devicechange', this.handleDeviceChange);
    }
    this.leaveVoice();
  }

  private handleDeviceChange = () => {
    void this.refreshDevices();
  };

  public getSnapshot(): VoiceChatSnapshot {
    const peers: VoicePeerState[] = Array.from(this.peerLinks.values()).map((link) => ({
      playerId: link.playerId,
      playerName: link.playerName,
      connectionState: link.connectionState,
      speaking: link.speaking,
      mutedByRemote: link.mutedByRemote,
      mutedLocally: link.mutedLocally,
      volume: link.volume,
    }));
    return {
      supported: this.supported,
      joined: this.joined,
      connecting: this.connecting,
      muted: this.muted,
      deafened: this.deafened,
      pushToTalk: this.pushToTalk,
      pttActive: this.pttActive,
      localSpeaking: this.localSpeaking,
      localLevel: this.localLevel,
      selectedDeviceId: this.selectedDeviceId,
      devices: this.devices,
      peers,
      error: this.error,
    };
  }

  private emit() {
    this.onChange(this.getSnapshot());
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public async refreshDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const inputs = list
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }));
      this.devices = inputs;
      if (
        this.selectedDeviceId &&
        !inputs.some((d) => d.deviceId === this.selectedDeviceId)
      ) {
        this.selectedDeviceId = inputs[0]?.deviceId ?? '';
      } else if (!this.selectedDeviceId && inputs[0]?.deviceId) {
        this.selectedDeviceId = inputs[0].deviceId;
      }
      this.emit();
    } catch {
      // Ignore enumerate failure
    }
  }

  private effectiveTrackEnabled(): boolean {
    if (!this.joined) return false;
    if (this.muted || this.deafened) return false;
    if (this.pushToTalk && !this.pttActive) return false;
    return true;
  }

  private applyLocalTrackState() {
    const enabled = this.effectiveTrackEnabled();
    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        track.enabled = enabled;
      }
    }
    if (this.joined) {
      this.sendVoiceState(true, !enabled);
    }
  }

  public async joinVoice(deviceId?: string): Promise<boolean> {
    if (!this.supported) {
      this.error = 'Voice chat requires a modern browser with microphone & WebRTC support.';
      this.emit();
      return false;
    }
    if (this.connecting || this.joined) return true;

    this.connecting = true;
    this.error = null;
    if (deviceId) this.selectedDeviceId = deviceId;
    this.emit();

    try {
      this.ensureAudioContext();
      const audioConstraints: MediaTrackConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        ...(this.selectedDeviceId ? { deviceId: { ideal: this.selectedDeviceId } } : {}),
      };
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: false,
      });

      this.localStream = stream;
      const trackSettings = stream.getAudioTracks()[0]?.getSettings?.();
      if (trackSettings?.deviceId) {
        this.selectedDeviceId = trackSettings.deviceId;
      }

      this.setupLocalAnalyser(stream);
      this.joined = true;
      this.connecting = false;
      this.applyLocalTrackState();
      this.startMeterLoop();
      void this.refreshDevices();
      this.reconcilePeers();
      this.emit();
      return true;
    } catch (err: unknown) {
      this.connecting = false;
      this.joined = false;
      this.error = this.formatMicError(err);
      this.emit();
      return false;
    }
  }

  public leaveVoice() {
    const wasJoined = this.joined;
    this.joined = false;
    this.connecting = false;
    this.localSpeaking = false;
    this.localLevel = 0;

    if (this.meterTimer !== null) {
      window.clearInterval(this.meterTimer);
      this.meterTimer = null;
    }

    for (const peerId of Array.from(this.peerLinks.keys())) {
      this.closePeerLink(peerId);
    }

    if (this.localSource) {
      try {
        this.localSource.disconnect();
      } catch {
        // Ignore
      }
      this.localSource = null;
    }
    this.localAnalyser = null;
    this.localBuf = null;

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      }
      this.localStream = null;
    }

    if (wasJoined) {
      this.sendVoiceState(false, true);
    }
    this.emit();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.applyLocalTrackState();
    this.emit();
  }

  public toggleMute() {
    this.setMuted(!this.muted);
  }

  public setDeafened(deafened: boolean) {
    this.deafened = deafened;
    for (const link of this.peerLinks.values()) {
      this.applyPeerAudioElementState(link);
    }
    this.applyLocalTrackState();
    this.emit();
  }

  public toggleDeafen() {
    this.setDeafened(!this.deafened);
  }

  public setPushToTalk(enabled: boolean) {
    this.pushToTalk = enabled;
    if (!enabled) this.pttActive = false;
    this.applyLocalTrackState();
    this.emit();
  }

  public setPttActive(active: boolean) {
    if (this.pttActive === active) return;
    this.pttActive = active;
    if (this.pushToTalk && this.joined) {
      this.applyLocalTrackState();
      this.emit();
    }
  }

  public async selectMicDevice(deviceId: string) {
    this.selectedDeviceId = deviceId;
    if (!this.joined) {
      this.emit();
      return;
    }
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          deviceId: { exact: deviceId },
        },
        video: false,
      });
      const newTrack = nextStream.getAudioTracks()[0];
      if (!newTrack) return;
      newTrack.enabled = this.effectiveTrackEnabled();

      for (const link of this.peerLinks.values()) {
        const sender = link.pc.getSenders().find((s) => s.track?.kind === 'audio');
        if (sender) {
          await sender.replaceTrack(newTrack).catch(() => {});
        }
      }

      if (this.localStream) {
        for (const old of this.localStream.getTracks()) old.stop();
      }
      this.localStream = nextStream;
      this.setupLocalAnalyser(nextStream);
      this.error = null;
      this.emit();
    } catch (err: unknown) {
      this.error = this.formatMicError(err);
      this.emit();
    }
  }

  public togglePeerLocalMute(playerId: string) {
    const link = this.peerLinks.get(playerId);
    if (!link) return;
    link.mutedLocally = !link.mutedLocally;
    this.applyPeerAudioElementState(link);
    this.emit();
  }

  public setPeerVolume(playerId: string, volume: number) {
    const link = this.peerLinks.get(playerId);
    if (!link) return;
    link.volume = Math.max(0, Math.min(1, volume));
    this.applyPeerAudioElementState(link);
    this.emit();
  }

  public syncPartySnapshot(party: PartyRoomSnapshot) {
    if (!party.connected) {
      this.localPlayerId = null;
      this.lastRoster = [];
      if (this.joined || this.connecting) {
        this.leaveVoice();
      }
      return;
    }
    this.localPlayerId = party.localPlayerId;
    this.lastRoster = party.players;
    if (this.joined) {
      this.reconcilePeers();
    }
  }

  public async handleVoiceSignal(signal: VoiceSignalMessage) {
    if (!this.joined || !this.localPlayerId) return;
    const fromId = signal.fromPlayerId;
    if (!fromId || fromId === this.localPlayerId) return;

    const rosterEntry = this.lastRoster.find((p) => p.id === fromId);
    let link = this.peerLinks.get(fromId);
    if (!link) {
      link = this.createPeerLink(
        fromId,
        rosterEntry?.name ?? 'Partner',
        Boolean(rosterEntry?.voiceMuted)
      );
    }

    try {
      if (signal.signalType === 'offer' && signal.payload) {
        const desc = signal.payload as RTCSessionDescriptionInit;
        const polite = this.localPlayerId > fromId;
        if (link.pc.signalingState !== 'stable') {
          if (!polite) return;
          await Promise.all([
            link.pc.setLocalDescription({ type: 'rollback' }),
            link.pc.setRemoteDescription(desc),
          ]);
        } else {
          await link.pc.setRemoteDescription(desc);
        }
        link.remoteDescSet = true;
        await this.flushPendingIce(link);
        const answer = await link.pc.createAnswer();
        await link.pc.setLocalDescription(answer);
        this.sendVoiceSignal(fromId, 'answer', link.pc.localDescription);
      } else if (signal.signalType === 'answer' && signal.payload) {
        const desc = signal.payload as RTCSessionDescriptionInit;
        if (link.pc.signalingState === 'have-local-offer') {
          await link.pc.setRemoteDescription(desc);
          link.remoteDescSet = true;
          await this.flushPendingIce(link);
        }
      } else if (signal.signalType === 'ice-candidate' && signal.payload) {
        const candidate = signal.payload as RTCIceCandidateInit;
        if (link.remoteDescSet) {
          await link.pc.addIceCandidate(candidate).catch(() => {});
        } else {
          link.pendingIce.push(candidate);
        }
      }
    } catch {
      // Ignore transient signaling race; ICE restart or roster sync recovers cleanly
    }
  }

  private async flushPendingIce(link: PeerLink) {
    const queue = link.pendingIce.splice(0, link.pendingIce.length);
    for (const ice of queue) {
      await link.pc.addIceCandidate(ice).catch(() => {});
    }
  }

  private reconcilePeers() {
    if (!this.joined || !this.localPlayerId) return;
    const activeVoiceIds = new Set<string>();

    for (const p of this.lastRoster) {
      if (p.id === this.localPlayerId) continue;
      if (!p.voiceJoined) continue;
      activeVoiceIds.add(p.id);

      let link = this.peerLinks.get(p.id);
      if (!link) {
        link = this.createPeerLink(p.id, p.name, Boolean(p.voiceMuted));
        // Deterministic initiator avoids glare between phone & Mac peers
        if (this.localPlayerId < p.id) {
          void this.initiateOffer(link);
        }
      } else {
        link.playerName = p.name;
        link.mutedByRemote = Boolean(p.voiceMuted);
      }
    }

    for (const existingId of Array.from(this.peerLinks.keys())) {
      if (!activeVoiceIds.has(existingId)) {
        this.closePeerLink(existingId);
      }
    }
    this.emit();
  }

  private createPeerLink(playerId: string, playerName: string, mutedByRemote: boolean): PeerLink {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    const link: PeerLink = {
      playerId,
      playerName,
      pc,
      remoteStream: null,
      audioEl: null,
      pendingIce: [],
      remoteDescSet: false,
      mutedByRemote,
      mutedLocally: false,
      volume: 1,
      connectionState: 'connecting',
      speaking: false,
      analyser: null,
      analyserSource: null,
      analyserBuf: null,
    };
    this.peerLinks.set(playerId, link);

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        this.sendVoiceSignal(playerId, 'ice-candidate', ev.candidate.toJSON());
      }
    };

    pc.onconnectionstatechange = () => {
      link.connectionState = pc.connectionState;
      this.emit();
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams[0] || new MediaStream([ev.track]);
      link.remoteStream = stream;
      this.attachRemoteAudio(link, stream);
    };

    return link;
  }

  private async initiateOffer(link: PeerLink) {
    try {
      const offer = await link.pc.createOffer({ offerToReceiveAudio: true });
      await link.pc.setLocalDescription(offer);
      this.sendVoiceSignal(link.playerId, 'offer', link.pc.localDescription);
    } catch {
      // Ignore if peer closed mid-negotiation
    }
  }

  private attachRemoteAudio(link: PeerLink, stream: MediaStream) {
    if (typeof document === 'undefined') return;
    if (!link.audioEl) {
      const audio = document.createElement('audio');
      audio.autoplay = true;
      (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.style.display = 'none';
      document.body.appendChild(audio);
      link.audioEl = audio;
    }
    link.audioEl.srcObject = stream;
    this.applyPeerAudioElementState(link);
    void link.audioEl.play().catch(() => {});

    const ctx = this.ensureAudioContext();
    if (ctx) {
      try {
        if (link.analyserSource) link.analyserSource.disconnect();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        link.analyserSource = source;
        link.analyser = analyser;
        link.analyserBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      } catch {
        // Fallback if browser blocks MediaStreamSource on remote track
      }
    }
  }

  private applyPeerAudioElementState(link: PeerLink) {
    if (!link.audioEl) return;
    const muteOutput = this.deafened || link.mutedLocally;
    link.audioEl.muted = muteOutput;
    link.audioEl.volume = muteOutput ? 0 : link.volume;
  }

  private closePeerLink(playerId: string) {
    const link = this.peerLinks.get(playerId);
    if (!link) return;
    this.peerLinks.delete(playerId);
    if (link.analyserSource) {
      try {
        link.analyserSource.disconnect();
      } catch {
        // Ignore
      }
    }
    if (link.audioEl) {
      try {
        link.audioEl.pause();
        link.audioEl.srcObject = null;
        link.audioEl.remove();
      } catch {
        // Ignore
      }
    }
    try {
      link.pc.close();
    } catch {
      // Ignore
    }
  }

  private setupLocalAnalyser(stream: MediaStream) {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      if (this.localSource) this.localSource.disconnect();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      this.localSource = source;
      this.localAnalyser = analyser;
      this.localBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    } catch {
      // Ignore if AudioContext unavailable
    }
  }

  private startMeterLoop() {
    if (this.meterTimer !== null) {
      window.clearInterval(this.meterTimer);
    }
    this.meterTimer = window.setInterval(() => {
      let dirty = false;

      if (this.localAnalyser && this.localBuf && this.effectiveTrackEnabled()) {
        this.localAnalyser.getByteTimeDomainData(this.localBuf);
        const lvl = this.computeRms(this.localBuf);
        const speaking = lvl > 0.03;
        if (speaking !== this.localSpeaking || Math.abs(lvl - this.localLevel) > 0.04) {
          this.localSpeaking = speaking;
          this.localLevel = lvl;
          dirty = true;
        }
      } else if (this.localSpeaking || this.localLevel > 0) {
        this.localSpeaking = false;
        this.localLevel = 0;
        dirty = true;
      }

      for (const link of this.peerLinks.values()) {
        if (link.analyser && link.analyserBuf && !link.mutedByRemote && !link.mutedLocally && !this.deafened) {
          link.analyser.getByteTimeDomainData(link.analyserBuf);
          const lvl = this.computeRms(link.analyserBuf);
          const speaking = lvl > 0.025;
          if (speaking !== link.speaking) {
            link.speaking = speaking;
            dirty = true;
          }
        } else if (link.speaking) {
          link.speaking = false;
          dirty = true;
        }
      }

      if (dirty) this.emit();
    }, 120);
  }

  private computeRms(buf: Uint8Array): number {
    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sumSq += v * v;
    }
    return Math.min(1, Math.sqrt(sumSq / buf.length) * 3.2);
  }

  private formatMicError(err: unknown): string {
    const name = err instanceof Error ? err.name : '';
    const msg = err instanceof Error ? err.message : String(err);
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'Microphone permission denied. Allow mic access in your browser/Phone/Mac settings.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'No microphone detected on this device.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Microphone is currently in use by another app or tab.';
    }
    return `Could not start microphone: ${msg || 'Unknown error'}`;
  }
}

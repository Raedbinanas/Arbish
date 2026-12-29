// Procedural Web Audio API 3D spatial sound & music engine — zero external files

const MASTER_VOLUME_KEY = 'arbish-master-volume-v1';
const KITCHEN_AMBIENCE_KEY = 'arbish-kitchen-ambience-v1';

export interface SpatialAudioPos {
  x: number;
  y: number;
  z: number;
}

const DEFAULT_GRILL_POS: SpatialAudioPos = { x: -2.51, y: 1.05, z: -4.62 };
const DEFAULT_FRYER_POS: SpatialAudioPos = { x: -0.65, y: 1.02, z: -4.62 };

function loadInitialMasterVolume(): number {
  try {
    const raw = window.localStorage.getItem(MASTER_VOLUME_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // Ignore storage issues
  }
  return 0.92;
}

function loadInitialKitchenAmbience(): boolean {
  try {
    const raw = window.localStorage.getItem(KITCHEN_AMBIENCE_KEY);
    if (raw === '0') return false;
  } catch {
    // Ignore storage issues
  }
  return true;
}

function applyPannerCoords(panner: PannerNode, pos: SpatialAudioPos, time?: number) {
  const anyPanner = panner as unknown as {
    positionX?: AudioParam;
    positionY?: AudioParam;
    positionZ?: AudioParam;
    setPosition?: (x: number, y: number, z: number) => void;
  };
  if (anyPanner.positionX && anyPanner.positionY && anyPanner.positionZ) {
    if (typeof time === 'number') {
      anyPanner.positionX.setValueAtTime(pos.x, time);
      anyPanner.positionY.setValueAtTime(pos.y, time);
      anyPanner.positionZ.setValueAtTime(pos.z, time);
    } else {
      anyPanner.positionX.value = pos.x;
      anyPanner.positionY.value = pos.y;
      anyPanner.positionZ.value = pos.z;
    }
  } else if (typeof anyPanner.setPosition === 'function') {
    anyPanner.setPosition(pos.x, pos.y, pos.z);
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private kitchenAmbienceGain: GainNode | null = null;

  // Spatial continuous kitchen emitters
  private grillAmbientGain: GainNode | null = null;
  private grillAmbientFilter: BiquadFilterNode | null = null;
  private grillAmbientPanner: PannerNode | null = null;
  private grillAmbientSource: AudioBufferSourceNode | null = null;

  private fryerAmbientGain: GainNode | null = null;
  private fryerAmbientFilter: BiquadFilterNode | null = null;
  private fryerAmbientPanner: PannerNode | null = null;
  private fryerAmbientSource: AudioBufferSourceNode | null = null;

  private chatterGain: GainNode | null = null;
  private chatterPanner: PannerNode | null = null;
  private chatterSource: AudioBufferSourceNode | null = null;

  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;

  private grillCrackleAccum = 0;
  private fryerBubbleAccum = 0;
  private activeNodeCleanupCount = 0;

  private muted = false;
  private masterVolume = loadInitialMasterVolume();
  private musicEnabled = true;
  private sfxEnabled = true;
  private sfxVolume = 1.0;
  private sizzlePitch = 1.0;
  private chimePitch = 1.0;
  private kitchenAmbienceEnabled = loadInitialKitchenAmbience();
  private musicPlaying = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private unlockListenersBound = false;

  constructor() {
    this.bindGestureUnlock();
  }

  private bindGestureUnlock() {
    if (this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = true;

    const handleUnlock = () => {
      this.unlock();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', handleUnlock);
        window.removeEventListener('keydown', handleUnlock);
        window.removeEventListener('touchstart', handleUnlock);
      }
    };

    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true });
  }

  private createPannerNode(
    ctx: AudioContext,
    pos: SpatialAudioPos,
    opts?: {
      refDistance?: number;
      maxDistance?: number;
      rolloffFactor?: number;
      panningModel?: PanningModelType;
    }
  ): PannerNode | null {
    if (typeof ctx.createPanner !== 'function') return null;
    try {
      const panner = ctx.createPanner();
      try {
        panner.panningModel = opts?.panningModel ?? 'HRTF';
      } catch {
        panner.panningModel = 'equalpower';
      }
      panner.distanceModel = 'inverse';
      panner.refDistance = opts?.refDistance ?? 2.2;
      panner.maxDistance = opts?.maxDistance ?? 22;
      panner.rolloffFactor = opts?.rolloffFactor ?? 1.3;
      panner.coneInnerAngle = 360;
      panner.coneOuterAngle = 360;
      panner.coneOuterGain = 1;
      applyPannerCoords(panner, pos);
      return panner;
    } catch {
      return null;
    }
  }

  private ensureContext(allowWhenMuted = false): AudioContext | null {
    if (this.muted && !allowWhenMuted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicEnabled ? 0.22 : 0;
        this.musicGain.connect(this.masterGain);

        this.kitchenAmbienceGain = this.ctx.createGain();
        this.kitchenAmbienceGain.gain.value = this.kitchenAmbienceEnabled ? 1 : 0;
        this.kitchenAmbienceGain.connect(this.masterGain);

        // 1. Spatial Grill Sizzle Emitter (anchored on the flat-top grill)
        this.grillAmbientGain = this.ctx.createGain();
        this.grillAmbientGain.gain.value = 0;
        this.grillAmbientPanner = this.createPannerNode(this.ctx, DEFAULT_GRILL_POS, {
          refDistance: 1.9,
          maxDistance: 18,
          rolloffFactor: 1.4,
        });
        if (this.grillAmbientPanner) {
          this.grillAmbientGain.connect(this.grillAmbientPanner);
          this.grillAmbientPanner.connect(this.kitchenAmbienceGain);
        } else {
          this.grillAmbientGain.connect(this.kitchenAmbienceGain);
        }

        // 2. Spatial Deep Fryer Oil Emitter (anchored on the deep fryers)
        this.fryerAmbientGain = this.ctx.createGain();
        this.fryerAmbientGain.gain.value = 0;
        this.fryerAmbientPanner = this.createPannerNode(this.ctx, DEFAULT_FRYER_POS, {
          refDistance: 1.9,
          maxDistance: 18,
          rolloffFactor: 1.4,
        });
        if (this.fryerAmbientPanner) {
          this.fryerAmbientGain.connect(this.fryerAmbientPanner);
          this.fryerAmbientPanner.connect(this.kitchenAmbienceGain);
        } else {
          this.fryerAmbientGain.connect(this.kitchenAmbienceGain);
        }

        // 3. Spatial Dining Room Chatter Emitter (upper dining area / seating zone)
        this.chatterGain = this.ctx.createGain();
        this.chatterGain.gain.value = 0;
        this.chatterPanner = this.createPannerNode(
          this.ctx,
          { x: 0.0, y: 3.1, z: 2.2 },
          { refDistance: 4.5, maxDistance: 28, rolloffFactor: 0.85 }
        );
        if (this.chatterPanner) {
          this.chatterGain.connect(this.chatterPanner);
          this.chatterPanner.connect(this.kitchenAmbienceGain);
        } else {
          this.chatterGain.connect(this.kitchenAmbienceGain);
        }

        this.rainGain = this.ctx.createGain();
        this.rainGain.gain.value = 0;
        this.rainGain.connect(this.masterGain);

        this.initGrillAmbientBed();
        this.initFryerAmbientBed();
        this.initChatterBed();
        this.initRainBed();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.muted && !allowWhenMuted ? null : this.ctx;
  }

  private initGrillAmbientBed() {
    if (!this.ctx || !this.grillAmbientGain || this.grillAmbientSource) return;
    const duration = 2.4;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Rich flat-top burger sear: warm fat hiss + fine grease crackle micro-impulses
    let lp = 0;
    let mod = 0.7;
    for (let i = 0; i < length; i++) {
      if (i % 96 === 0) {
        mod = Math.max(0.45, Math.min(1.0, mod + (Math.random() - 0.5) * 0.22));
      }
      const white = Math.random() * 2 - 1;
      lp = (lp + 0.055 * white) / 1.055;
      const crackle = Math.random() < 0.018 ? (Math.random() * 2 - 1) * 0.62 : 0;
      const sear = white * 0.26 * mod;
      data[i] = (lp * 1.25 + sear + crackle) * 0.85;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2850 * this.sizzlePitch;
    filter.Q.value = 0.75;
    this.grillAmbientFilter = filter;

    src.connect(filter);
    filter.connect(this.grillAmbientGain);
    src.start();
    this.grillAmbientSource = src;
  }

  private initFryerAmbientBed() {
    if (!this.ctx || !this.fryerAmbientGain || this.fryerAmbientSource) return;
    const duration = 2.8;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Deep fryer oil churn: dense low-mid turbulence + frothy micro-bubbles
    let brown0 = 0;
    let brown1 = 0;
    let froth = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      brown0 = brown0 * 0.94 + w * 0.06;
      brown1 = brown1 * 0.8 + (Math.random() * 2 - 1) * 0.2;
      froth = froth * 0.45 + w * 0.55;
      const pulse =
        0.72 +
        0.28 *
          Math.sin((i / this.ctx.sampleRate) * Math.PI * 7.5 +
            Math.sin((i / this.ctx.sampleRate) * Math.PI * 2.1));
      const bubbleTick = Math.random() < 0.008 ? (Math.random() * 2 - 1) * 0.35 : 0;
      data[i] = (brown0 * 2.3 + brown1 * 0.9 + froth * 0.18 + bubbleTick) * pulse;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 460 * (0.85 + 0.15 * this.sizzlePitch);
    filter.Q.value = 0.95;
    this.fryerAmbientFilter = filter;

    src.connect(filter);
    filter.connect(this.fryerAmbientGain);
    src.start();
    this.fryerAmbientSource = src;
  }

  private initChatterBed() {
    if (!this.ctx || !this.chatterGain || this.chatterSource) return;
    const duration = 4.0;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Procedural dining room customer murmur: overlapping speech-band syllable envelopes
    let lp0 = 0;
    let lp1 = 0;
    let modA = 0.5;
    let modB = 0.5;
    for (let i = 0; i < length; i++) {
      if (i % 64 === 0) {
        modA += (Math.random() - 0.5) * 0.25;
        modA = Math.max(0.15, Math.min(1.0, modA));
        modB += (Math.random() - 0.5) * 0.2;
        modB = Math.max(0.2, Math.min(1.0, modB));
      }
      const white = Math.random() * 2 - 1;
      lp0 = lp0 * 0.86 + white * 0.14;
      lp1 = lp1 * 0.72 + (Math.random() * 2 - 1) * 0.28;
      const syll =
        Math.sin((i / this.ctx.sampleRate) * Math.PI * 5.2) * 0.35 +
        Math.sin((i / this.ctx.sampleRate) * Math.PI * 3.1 + 1.4) * 0.35 +
        0.5;
      data[i] = (lp0 * modA + lp1 * 0.55 * modB) * syll * 0.75;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const formantLow = this.ctx.createBiquadFilter();
    formantLow.type = 'bandpass';
    formantLow.frequency.value = 620;
    formantLow.Q.value = 1.1;

    const formantHigh = this.ctx.createBiquadFilter();
    formantHigh.type = 'lowpass';
    formantHigh.frequency.value = 1550;

    src.connect(formantLow);
    formantLow.connect(formantHigh);
    formantHigh.connect(this.chatterGain);
    src.start();
    this.chatterSource = src;
  }

  private initRainBed() {
    if (!this.ctx || !this.rainGain || this.rainSource) return;
    const duration = 2.5;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let pink0 = 0;
    let pink1 = 0;
    let pink2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      pink0 = 0.997 * pink0 + white * 0.029;
      pink1 = 0.985 * pink1 + white * 0.032;
      pink2 = 0.950 * pink2 + white * 0.048;
      const drop = Math.random() < 0.004 ? (Math.random() * 2 - 1) * 0.22 : 0;
      data[i] = (pink0 + pink1 + pink2 + white * 0.06) * 0.9 + drop;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1450;

    src.connect(filter);
    filter.connect(this.rainGain);
    src.start();
    this.rainSource = src;
  }

  public unlock() {
    const ctx = this.ensureContext(true);
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public updateListener(
    pos: SpatialAudioPos,
    forward: SpatialAudioPos,
    up: SpatialAudioPos = { x: 0, y: 1, z: 0 }
  ) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const listener = this.ctx.listener as unknown as {
      positionX?: AudioParam;
      positionY?: AudioParam;
      positionZ?: AudioParam;
      forwardX?: AudioParam;
      forwardY?: AudioParam;
      forwardZ?: AudioParam;
      upX?: AudioParam;
      upY?: AudioParam;
      upZ?: AudioParam;
      setPosition?: (x: number, y: number, z: number) => void;
      setOrientation?: (
        fx: number,
        fy: number,
        fz: number,
        ux: number,
        uy: number,
        uz: number
      ) => void;
    };
    if (!listener) return;
    const now = this.ctx.currentTime;
    if (listener.positionX && listener.forwardX && listener.upX) {
      listener.positionX.setTargetAtTime(pos.x, now, 0.015);
      listener.positionY?.setTargetAtTime(pos.y, now, 0.015);
      listener.positionZ?.setTargetAtTime(pos.z, now, 0.015);
      listener.forwardX.setTargetAtTime(forward.x, now, 0.015);
      listener.forwardY?.setTargetAtTime(forward.y, now, 0.015);
      listener.forwardZ?.setTargetAtTime(forward.z, now, 0.015);
      listener.upX.setTargetAtTime(up.x, now, 0.015);
      listener.upY?.setTargetAtTime(up.y, now, 0.015);
      listener.upZ?.setTargetAtTime(up.z, now, 0.015);
    } else {
      listener.setPosition?.(pos.x, pos.y, pos.z);
      listener.setOrientation?.(forward.x, forward.y, forward.z, up.x, up.y, up.z);
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, now, 0.04);
    }
    if (!muted) {
      this.unlock();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMasterVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.92));
    this.masterVolume = clamped;
    try {
      window.localStorage.setItem(MASTER_VOLUME_KEY, clamped.toFixed(2));
    } catch {
      // Ignore storage issues
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : clamped, now, 0.04);
    }
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setKitchenAmbienceEnabled(enabled: boolean) {
    this.kitchenAmbienceEnabled = enabled;
    try {
      window.localStorage.setItem(KITCHEN_AMBIENCE_KEY, enabled ? '1' : '0');
    } catch {
      // Ignore storage issues
    }
    if (this.ctx && this.kitchenAmbienceGain) {
      const now = this.ctx.currentTime;
      this.kitchenAmbienceGain.gain.cancelScheduledValues(now);
      this.kitchenAmbienceGain.gain.setTargetAtTime(enabled ? 1 : 0, now, 0.08);
    }
  }

  public isKitchenAmbienceEnabled(): boolean {
    return this.kitchenAmbienceEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(enabled ? 0.22 : 0, now, 0.08);
    }
    if (enabled && !this.musicPlaying) {
      this.startMusic();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(enabled ? this.sfxVolume : 0, now, 0.04);
    }
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setSfxVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 1.0));
    this.sfxVolume = clamped;
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? clamped : 0, now, 0.04);
    }
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSizzlePitch(pitch: number) {
    const clamped = Math.max(0.6, Math.min(1.5, Number.isFinite(pitch) ? pitch : 1.0));
    this.sizzlePitch = clamped;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.grillAmbientFilter) {
        this.grillAmbientFilter.frequency.cancelScheduledValues(now);
        this.grillAmbientFilter.frequency.setTargetAtTime(2850 * clamped, now, 0.06);
      }
      if (this.fryerAmbientFilter) {
        this.fryerAmbientFilter.frequency.cancelScheduledValues(now);
        this.fryerAmbientFilter.frequency.setTargetAtTime(
          460 * (0.85 + 0.15 * clamped),
          now,
          0.06
        );
      }
    }
  }

  public getSizzlePitch(): number {
    return this.sizzlePitch;
  }

  public setChimePitch(pitch: number) {
    const clamped = Math.max(0.6, Math.min(1.5, Number.isFinite(pitch) ? pitch : 1.0));
    this.chimePitch = clamped;
  }

  public getChimePitch(): number {
    return this.chimePitch;
  }

  public startMusic() {
    if (this.musicPlaying || typeof window === 'undefined') return;
    this.musicPlaying = true;
    this.musicStep = 0;

    // Warm Makkah late-night cafe progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    const chords: number[][] = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ];
    const bassNotes = [87.31, 82.41, 73.42, 65.41];
    const melodyPattern = [523.25, 0, 659.25, 587.33, 440.0, 0, 523.25, 392.0];

    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicEnabled || !this.ctx || !this.musicGain) return;
      if (this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;
      const barStep = this.musicStep % 8;
      const chordIdx = Math.floor(this.musicStep / 8) % chords.length;
      const chord = chords[chordIdx];

      // Chord pad on downbeat & beat 4
      if (barStep === 0 || barStep === 4) {
        const gainVal = barStep === 0 ? 0.095 : 0.055;
        chord.forEach((freq) => {
          if (!this.ctx || !this.musicGain) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(950, now);

          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(gainVal, now + 0.06);
          g.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);

          osc.connect(filter);
          filter.connect(g);
          g.connect(this.musicGain);
          osc.start(now);
          osc.stop(now + 1.3);
        });
      }

      // Warm sub-bass on beats 0, 3, 5
      if (barStep === 0 || barStep === 3 || barStep === 5) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(bassNotes[chordIdx], now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.5);
      }

      // Gentle bell/Rhodes melody plucks
      const melFreq = melodyPattern[barStep];
      if (melFreq > 0 && (chordIdx % 2 === 0 || barStep !== 6)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(melFreq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.05, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.42);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.45);
      }

      // Soft brushed hi-hat on odd eighth steps
      if (barStep % 2 === 1) {
        const len = Math.floor(this.ctx.sampleRate * 0.04);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6200;
        const g = this.ctx.createGain();
        g.gain.value = 0.035;
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain);
        src.start(now);
      }

      this.musicStep += 1;
    }, 340);
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private getSfxTarget(ctx: AudioContext): AudioNode {
    return this.sfxGain ?? ctx.destination;
  }

  private getSpatialTarget(
    ctx: AudioContext,
    pos?: SpatialAudioPos,
    opts?: {
      refDistance?: number;
      maxDistance?: number;
      rolloffFactor?: number;
      baseTarget?: AudioNode;
    }
  ): AudioNode {
    const base = opts?.baseTarget ?? this.getSfxTarget(ctx);
    if (!pos) return base;
    const panner = this.createPannerNode(ctx, pos, {
      refDistance: opts?.refDistance ?? 2.2,
      maxDistance: opts?.maxDistance ?? 22,
      rolloffFactor: opts?.rolloffFactor ?? 1.3,
    });
    if (!panner) return base;
    panner.connect(base);
    return panner;
  }

  private spawnGrillCrackle(pos: SpatialAudioPos, extraCrisp: boolean, volumeScale: number) {
    if (!this.ctx || !this.kitchenAmbienceGain || this.ctx.state !== 'running') return;
    if (this.activeNodeCleanupCount > 18) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 1.7,
      maxDistance: 14,
      rolloffFactor: 1.5,
      baseTarget: this.kitchenAmbienceGain,
    });

    const dur = 0.025 + Math.random() * 0.04;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp((-i / len) * 5.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value =
      (extraCrisp ? 5200 : 3800 + Math.random() * 2900) * this.sizzlePitch;
    filter.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.value = (0.045 + Math.random() * 0.045) * volumeScale;

    src.connect(filter);
    filter.connect(g);
    g.connect(target);

    this.activeNodeCleanupCount += 1;
    src.onended = () => {
      this.activeNodeCleanupCount = Math.max(0, this.activeNodeCleanupCount - 1);
      try {
        src.disconnect();
        filter.disconnect();
        g.disconnect();
        if (target !== this.kitchenAmbienceGain) target.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
    src.start(now);
  }

  private spawnOilBubble(pos: SpatialAudioPos, intense: boolean, volumeScale: number) {
    if (!this.ctx || !this.kitchenAmbienceGain || this.ctx.state !== 'running') return;
    if (this.activeNodeCleanupCount > 18) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 1.7,
      maxDistance: 14,
      rolloffFactor: 1.5,
      baseTarget: this.kitchenAmbienceGain,
    });

    const dur = 0.035 + Math.random() * 0.045;
    const startFreq = (intense ? 340 : 250) + Math.random() * 240;
    const endFreq = startFreq * (1.85 + Math.random() * 0.6);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq * (0.85 + 0.15 * this.sizzlePitch), now);
    osc.frequency.exponentialRampToValueAtTime(
      endFreq * (0.85 + 0.15 * this.sizzlePitch),
      now + dur
    );

    const g = ctx.createGain();
    const peak = (0.042 + Math.random() * 0.04) * volumeScale;
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    osc.connect(g);
    g.connect(target);

    this.activeNodeCleanupCount += 1;
    osc.onended = () => {
      this.activeNodeCleanupCount = Math.max(0, this.activeNodeCleanupCount - 1);
      try {
        osc.disconnect();
        g.disconnect();
        if (target !== this.kitchenAmbienceGain) target.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  public updateAmbience(
    activeGrills: number,
    activeFryers: number,
    grillProximity = 1,
    fryerProximity = 1,
    customerCount = 0,
    grillSlots: SpatialAudioPos[] = [],
    fryerSlots: SpatialAudioPos[] = [],
    dt = 0.016,
    burnWarnGrills = 0,
    burnWarnFryers = 0
  ) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gp = Math.max(0.04, Math.min(1, grillProximity));
    const fp = Math.max(0.04, Math.min(1, fryerProximity));

    // Smooth continuous spatial grill hiss
    if (this.grillAmbientGain) {
      const grillActivity = Math.min(1, activeGrills * 0.3);
      const grillTarget =
        this.muted || !this.kitchenAmbienceEnabled ? 0 : grillActivity * 0.14 * (0.35 + 0.65 * gp);
      this.grillAmbientGain.gain.setTargetAtTime(grillTarget, now, 0.12);
    }

    // Smooth continuous spatial deep fryer oil churn
    if (this.fryerAmbientGain) {
      const fryerActivity = Math.min(1, activeFryers * 0.34);
      const fryerTarget =
        this.muted || !this.kitchenAmbienceEnabled ? 0 : fryerActivity * 0.15 * (0.35 + 0.65 * fp);
      this.fryerAmbientGain.gain.setTargetAtTime(fryerTarget, now, 0.12);
    }

    // Spatial dining room chatter
    if (this.chatterGain) {
      const chatterActivity = Math.min(1, Math.max(0, customerCount) * 0.24);
      const chatterTarget =
        this.muted || !this.kitchenAmbienceEnabled ? 0 : chatterActivity * 0.095;
      this.chatterGain.gain.setTargetAtTime(chatterTarget, now, 0.22);
    }

    // Stochastic 3D spatial crackles (grill) & rising oil bubble pops (fryer)
    if (!this.muted && this.kitchenAmbienceEnabled && dt > 0) {
      const safeDt = Math.min(0.1, dt);
      if (activeGrills > 0 && gp > 0.08) {
        const crackleRate = 2.6 + activeGrills * 1.45 + burnWarnGrills * 1.8;
        this.grillCrackleAccum += safeDt * crackleRate;
        if (this.grillCrackleAccum >= 1) {
          this.grillCrackleAccum = Math.random() * 0.35;
          const pos =
            grillSlots.length > 0
              ? grillSlots[Math.floor(Math.random() * grillSlots.length)]
              : DEFAULT_GRILL_POS;
          this.spawnGrillCrackle(pos, burnWarnGrills > 0, gp);
        }
      } else {
        this.grillCrackleAccum = 0;
      }

      if (activeFryers > 0 && fp > 0.08) {
        const bubbleRate = 3.2 + activeFryers * 2.1 + burnWarnFryers * 2.0;
        this.fryerBubbleAccum += safeDt * bubbleRate;
        if (this.fryerBubbleAccum >= 1) {
          this.fryerBubbleAccum = Math.random() * 0.3;
          const pos =
            fryerSlots.length > 0
              ? fryerSlots[Math.floor(Math.random() * fryerSlots.length)]
              : DEFAULT_FRYER_POS;
          this.spawnOilBubble(pos, burnWarnFryers > 0, fp);
        }
      } else {
        this.fryerBubbleAccum = 0;
      }
    }
  }

  public updateWeatherAudio(rainIntensity: number, indoors: boolean) {
    if (!this.ctx || !this.rainGain || this.ctx.state !== 'running') return;
    const clamped = Math.max(0, Math.min(1, rainIntensity));
    const target = this.muted || clamped < 0.02 ? 0 : clamped * (indoors ? 0.045 : 0.13);
    this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public playDoorChime(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.4,
      maxDistance: 24,
      rolloffFactor: 1.0,
    });
    const now = ctx.currentTime;
    const freqs = [987.77, 783.99];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, now + idx * 0.13);
      gain.gain.setValueAtTime(0.001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.13, now + idx * 0.13 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.13 + 0.48);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.5);
    });
  }

  public playSheruEntrance() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Deep regal brass-style bass swell + golden triad fanfare
    const fanfare = [
      { freq: 110.0, delay: 0.0, dur: 1.15, type: 'sawtooth' as OscillatorType, gain: 0.085 },
      { freq: 164.81, delay: 0.06, dur: 1.05, type: 'triangle' as OscillatorType, gain: 0.09 },
      { freq: 220.0, delay: 0.18, dur: 0.85, type: 'sawtooth' as OscillatorType, gain: 0.075 },
      { freq: 277.18, delay: 0.34, dur: 0.8, type: 'triangle' as OscillatorType, gain: 0.085 },
      { freq: 329.63, delay: 0.5, dur: 0.95, type: 'triangle' as OscillatorType, gain: 0.095 },
      { freq: 440.0, delay: 0.68, dur: 1.1, type: 'sine' as OscillatorType, gain: 0.11 },
    ];
    fanfare.forEach((n) => {
      if (!this.sfxGain) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now + n.delay);
      g.gain.setValueAtTime(0.0005, now + n.delay);
      g.gain.linearRampToValueAtTime(n.gain, now + n.delay + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, now + n.delay + n.dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.04);
    });
  }

  public playSizzle(volume = 1, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 2.0,
      maxDistance: 18,
      rolloffFactor: 1.35,
    });
    const scale = Math.max(0.05, Math.min(1, volume));
    const now = ctx.currentTime;

    // 1. Juicy meat-on-hot-steel contact thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(165, now);
    thud.frequency.exponentialRampToValueAtTime(64, now + 0.08);
    thudGain.gain.setValueAtTime(0.13 * scale, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    thud.connect(thudGain);
    thudGain.connect(target);
    thud.start(now);
    thud.stop(now + 0.1);

    // 2. Crisp layered grease sear burst
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (bufferSize * 0.48));
      const spark = Math.random() < 0.025 ? 1.55 : 0.9;
      data[i] = (Math.random() * 2 - 1) * env * spark;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = this.sizzlePitch;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200 * this.sizzlePitch, now);
    filter.frequency.exponentialRampToValueAtTime(2600 * this.sizzlePitch, now + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.value = 0.24 * scale;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    source.start(now);
  }

  public playFryDrop(volume = 1, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 2.0,
      maxDistance: 18,
      rolloffFactor: 1.35,
    });
    const scale = Math.max(0.05, Math.min(1, volume));
    const now = ctx.currentTime;

    // 1. Hot oil immersion frothy surge
    const duration = 0.62;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.min(1, t * 8) * Math.exp(-t * 1.9);
      const pop = Math.random() < 0.03 ? 1.35 : 0.85;
      data[i] = (Math.random() * 2 - 1) * env * pop;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = this.sizzlePitch;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 * this.sizzlePitch, now);
    filter.frequency.linearRampToValueAtTime(2350 * this.sizzlePitch, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(1450 * this.sizzlePitch, now + duration);
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.value = 0.2 * scale;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    source.start(now);

    // 2. Cascade of rapid rising oil bubbles
    for (let i = 0; i < 6; i++) {
      const delay = 0.04 + i * 0.075 + Math.random() * 0.03;
      const bubbleDur = 0.045;
      const startF = 240 + Math.random() * 260;
      const osc = ctx.createOscillator();
      const bg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startF, now + delay);
      osc.frequency.exponentialRampToValueAtTime(startF * 2.1, now + delay + bubbleDur);
      bg.gain.setValueAtTime(0.0008, now + delay);
      bg.gain.linearRampToValueAtTime(0.07 * scale, now + delay + 0.01);
      bg.gain.exponentialRampToValueAtTime(0.0005, now + delay + bubbleDur);
      osc.connect(bg);
      bg.connect(target);
      osc.start(now + delay);
      osc.stop(now + delay + bubbleDur + 0.01);
    }
  }

  public playPlop(pitchBoost = 0, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const base = 260 + Math.min(180, pitchBoost * 28);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.75, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPour(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.65;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.linearRampToValueAtTime(3100, now + duration);
    filter.Q.value = 2.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    source.start();

    // Subtle ice clink at end of pour
    const clink = ctx.createOscillator();
    const clinkGain = ctx.createGain();
    clink.type = 'sine';
    clink.frequency.setValueAtTime(2400, now + 0.34);
    clinkGain.gain.setValueAtTime(0.05, now + 0.34);
    clinkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    clink.connect(clinkGain);
    clinkGain.connect(target);
    clink.start(now + 0.34);
    clink.stop(now + 0.45);
  }

  public playToastPop(volume = 1, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const scale = Math.max(0.02, Math.min(1, volume));
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
    gain.gain.setValueAtTime(0.14 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playReadyDing(volume = 1, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const scale = Math.max(0.02, Math.min(1, volume));
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1318.5 * this.chimePitch, now); // E6 scaled
    gain.gain.setValueAtTime(0.13 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playCustomerSatisfaction(
    stars: number,
    pos?: SpatialAudioPos,
    opts?: { isVip?: boolean; isFamily?: boolean }
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.2,
      maxDistance: 26,
      rolloffFactor: 0.95,
    });
    const now = ctx.currentTime;

    // Select voicing based on review rating & guest type
    let notes: number[];
    let peakGain = 0.125;
    let stepMs = 0.068;

    if (stars >= 4.5) {
      // Sparkling major-9th delighted chime
      notes = opts?.isVip || opts?.isFamily
        ? [1046.5, 1318.51, 1567.98, 2093.0, 2349.32]
        : [1046.5, 1318.51, 1567.98, 2093.0];
      peakGain = 0.135;
      stepMs = 0.06;
    } else if (stars >= 3.5) {
      // Warm cheerful triad
      notes = [783.99, 987.77, 1174.66];
      peakGain = 0.115;
    } else if (stars >= 2.2) {
      // Polite two-note chime
      notes = [659.25, 783.99];
      peakGain = 0.095;
    } else {
      // Subdued late-service tone
      notes = [587.33, 523.25];
      peakGain = 0.085;
    }

    notes.forEach((freq, idx) => {
      const t = now + idx * stepMs;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, t);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2 * this.chimePitch, t);

      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0002, t + 0.48);

      overGain.gain.setValueAtTime(0.0004, t);
      overGain.gain.linearRampToValueAtTime(peakGain * 0.22, t + 0.012);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      osc.connect(gain);
      overtone.connect(overGain);
      gain.connect(target);
      overGain.connect(target);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.5);
      overtone.stop(t + 0.26);
    });
  }

  public playTableHappyChime(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.0,
      maxDistance: 20,
      rolloffFactor: 1.15,
    });
    const now = ctx.currentTime;
    const notes = [880, 1318.51];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, t);
      gain.gain.setValueAtTime(0.0006, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(target);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playCustomerUnhappy(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.2,
      maxDistance: 24,
      rolloffFactor: 1.0,
    });
    const now = ctx.currentTime;
    const notes = [349.23, 277.18];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, t + 0.2);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);
      osc.connect(gain);
      gain.connect(target);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playOnlineRing(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.2,
      maxDistance: 24,
      rolloffFactor: 1.05,
    });
    const now = ctx.currentTime;
    const notes = [880, 1174.66, 1396.91];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.3);
    });
  }

  public playOrderAccept(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * this.chimePitch, now + idx * 0.055);
      gain.gain.setValueAtTime(0.11, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.055 + 0.2);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.22);
    });
  }

  public playBurnWarn(volume = 1, pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const scale = Math.max(0.02, Math.min(1, volume));
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now + offset);
      gain.gain.setValueAtTime(0.06 * scale, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.09);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });
  }

  public playErrorBuzz() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.14);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playCashRegister(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos, {
      refDistance: 3.0,
      maxDistance: 24,
      rolloffFactor: 1.0,
    });
    const now = ctx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.048);
      gain.gain.setValueAtTime(0.13, now + i * 0.048);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.048 + 0.38);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + i * 0.048);
      osc.stop(now + i * 0.048 + 0.4);
    });
  }

  public playTrash(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.15);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playStep(sprinting = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = sprinting ? 130 + Math.random() * 22 : 105 + Math.random() * 16;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);
    gain.gain.setValueAtTime(sprinting ? 0.07 : 0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playJumpWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.11);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playUiClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playShiftStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.11, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.075 + 0.35);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.38);
    });
  }

  public playChallengeWin() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.12, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.42);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.45);
    });
  }

  public playWaterSplash(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const duration = 0.65;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.7;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    source.start(now);
  }

  public playAirDryer(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.min(1, t * 5) * (1 - t * 0.65);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(1180, now + 0.3);
    filter.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    source.start(now);
  }

  public playCarStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    // 1. Solid car door thud
    const doorOsc = ctx.createOscillator();
    const doorGain = ctx.createGain();
    doorOsc.type = 'sine';
    doorOsc.frequency.setValueAtTime(118, now);
    doorOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    doorGain.gain.setValueAtTime(0.28, now);
    doorGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    doorOsc.connect(doorGain);
    doorGain.connect(target);
    doorOsc.start(now);
    doorOsc.stop(now + 0.17);

    // 2. Ignition starter crank & warm engine purr
    const engOsc = ctx.createOscillator();
    const engFilter = ctx.createBiquadFilter();
    const engGain = ctx.createGain();
    engOsc.type = 'sawtooth';
    engOsc.frequency.setValueAtTime(58, now + 0.18);
    engOsc.frequency.linearRampToValueAtTime(125, now + 0.48);
    engOsc.frequency.exponentialRampToValueAtTime(76, now + 1.05);

    engFilter.type = 'lowpass';
    engFilter.frequency.setValueAtTime(340, now + 0.18);
    engFilter.frequency.linearRampToValueAtTime(620, now + 0.5);
    engFilter.frequency.linearRampToValueAtTime(280, now + 1.15);

    engGain.gain.setValueAtTime(0.001, now + 0.18);
    engGain.gain.linearRampToValueAtTime(0.16, now + 0.35);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    engOsc.connect(engFilter);
    engFilter.connect(engGain);
    engGain.connect(target);
    engOsc.start(now + 0.18);
    engOsc.stop(now + 1.24);
  }

  public playCarHorn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    [415, 523].forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
      gain.gain.setValueAtTime(0.11, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(target);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playBikeHorn(
    sound:
      | 'scooter-beep'
      | 'dual-horn'
      | 'air-horn'
      | 'bike-bell'
      | 'double-ding'
      | 'vintage-bulb'
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const tone = (
      type: OscillatorType,
      freqStart: number,
      freqEnd: number | null,
      startOffset: number,
      dur: number,
      peak: number,
      lpFreq?: number
    ) => {
      const t0 = now + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
      }
      gain.gain.setValueAtTime(0.0008, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.02, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      if (lpFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(lpFreq, t0);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(target);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    };

    switch (sound) {
      case 'scooter-beep':
        // Crisp quick double moped beep
        tone('square', 680, null, 0, 0.11, 0.075, 1900);
        tone('square', 680, null, 0.15, 0.14, 0.08, 1900);
        break;
      case 'dual-horn':
        // Full two-tone street horn
        tone('sawtooth', 440, null, 0, 0.28, 0.1, 1600);
        tone('sawtooth', 554, null, 0, 0.28, 0.09, 1600);
        break;
      case 'air-horn':
        // Punchy bold delivery air horn blast
        tone('sawtooth', 349, 344, 0, 0.42, 0.12, 2200);
        tone('sawtooth', 440, 434, 0, 0.42, 0.11, 2200);
        tone('triangle', 698, 690, 0, 0.36, 0.06);
        break;
      case 'bike-bell':
        // Authentic brass bicycle bell "ring-ring!" harmonics
        [0, 0.17].forEach((offset) => {
          tone('sine', 2100, null, offset, 0.36, 0.11);
          tone('sine', 4180, null, offset, 0.22, 0.045);
          tone('triangle', 3150, null, offset, 0.14, 0.03);
        });
        break;
      case 'double-ding':
        // Bright playful high double ding bell
        tone('sine', 2480, null, 0, 0.26, 0.1);
        tone('sine', 4960, null, 0, 0.14, 0.035);
        tone('sine', 2960, null, 0.14, 0.34, 0.11);
        tone('sine', 5920, null, 0.14, 0.18, 0.035);
        break;
      case 'vintage-bulb':
        // Classic squeeze bulb "honk-honk!" pitch bend
        [0, 0.24].forEach((offset) => {
          tone('sawtooth', 390, 295, offset, 0.17, 0.11, 1300);
          tone('triangle', 780, 590, offset, 0.15, 0.05);
        });
        break;
    }
  }

  public playSleepChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t0 = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.12, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.72);
      osc.connect(gain);
      gain.connect(target);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    });
  }

  public playFloorScrubWash(pos?: SpatialAudioPos, clusterCount = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;
    const strokes = Math.min(3, Math.max(2, clusterCount + 1));

    // 1. Rhythmic back-and-forth wet mop / brush scrubbing strokes + water slosh body
    for (let s = 0; s < strokes; s++) {
      const startOffset = s * 0.145;
      const strokeDur = 0.16;
      const len = Math.floor(ctx.sampleRate * strokeDur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.sin(t * Math.PI);
        const w = Math.random() * 2 - 1;
        brown = brown * 0.86 + w * 0.14;
        // Blend low watery slosh with crisp scrubbing bristles
        data[i] = (brown * 1.45 + w * 0.55) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Bristle scrub sweep bandpass
      const scrubFilter = ctx.createBiquadFilter();
      scrubFilter.type = 'bandpass';
      const fStart = s % 2 === 0 ? 1150 : 1850;
      const fEnd = s % 2 === 0 ? 3100 : 1250;
      scrubFilter.frequency.setValueAtTime(fStart, now + startOffset);
      scrubFilter.frequency.exponentialRampToValueAtTime(fEnd, now + startOffset + strokeDur);
      scrubFilter.Q.value = 1.15;

      const scrubGain = ctx.createGain();
      scrubGain.gain.setValueAtTime(0.17, now + startOffset);
      scrubGain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + strokeDur);

      // Wet water slosh resonator bandpass
      const sloshFilter = ctx.createBiquadFilter();
      sloshFilter.type = 'bandpass';
      sloshFilter.frequency.setValueAtTime(340 + s * 90, now + startOffset);
      sloshFilter.frequency.exponentialRampToValueAtTime(860, now + startOffset + strokeDur * 0.55);
      sloshFilter.frequency.exponentialRampToValueAtTime(380, now + startOffset + strokeDur);
      sloshFilter.Q.value = 2.6;

      const sloshGain = ctx.createGain();
      sloshGain.gain.setValueAtTime(0.22, now + startOffset);
      sloshGain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + strokeDur);

      src.connect(scrubFilter);
      scrubFilter.connect(scrubGain);
      scrubGain.connect(target);

      src.connect(sloshFilter);
      sloshFilter.connect(sloshGain);
      sloshGain.connect(target);

      src.start(now + startOffset);
    }

    // 2. Low warm mop-bucket water slosh swell
    const swellOsc = ctx.createOscillator();
    const swellGain = ctx.createGain();
    swellOsc.type = 'sine';
    swellOsc.frequency.setValueAtTime(105, now);
    swellOsc.frequency.linearRampToValueAtTime(175, now + 0.14);
    swellOsc.frequency.exponentialRampToValueAtTime(88, now + 0.34);
    swellGain.gain.setValueAtTime(0.001, now);
    swellGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    swellGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    swellOsc.connect(swellGain);
    swellGain.connect(target);
    swellOsc.start(now);
    swellOsc.stop(now + 0.38);

    // 3. Water splash droplets & wet tile bubbles
    const dropletCount = 4 + Math.min(3, clusterCount);
    for (let d = 0; d < dropletCount; d++) {
      const delay = 0.03 + d * 0.055 + Math.random() * 0.02;
      const dDur = 0.055;
      const startF = 290 + Math.random() * 340;
      const osc = ctx.createOscillator();
      const dg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startF, now + delay);
      osc.frequency.exponentialRampToValueAtTime(startF * (1.85 + Math.random() * 0.5), now + delay + dDur);
      dg.gain.setValueAtTime(0.0008, now + delay);
      dg.gain.linearRampToValueAtTime(0.075, now + delay + 0.012);
      dg.gain.exponentialRampToValueAtTime(0.0005, now + delay + dDur);
      osc.connect(dg);
      dg.connect(target);
      osc.start(now + delay);
      osc.stop(now + delay + dDur + 0.01);
    }

    // 4. Squeaky-clean tile finish chime
    const chimeStart = now + Math.min(0.28, (strokes - 1) * 0.145 + 0.09);
    [880, 1318.51].forEach((freq, idx) => {
      const t0 = chimeStart + idx * 0.055;
      const osc = ctx.createOscillator();
      const cg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, t0);
      cg.gain.setValueAtTime(0.001, t0);
      cg.gain.linearRampToValueAtTime(0.095, t0 + 0.015);
      cg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.28);
      osc.connect(cg);
      cg.connect(target);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playTrayClearClean(pos?: SpatialAudioPos) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = this.getSpatialTarget(ctx, pos);
    const now = ctx.currentTime;

    // 1. Plastic tray lift clack & wrapper rustle
    const liftOsc = ctx.createOscillator();
    const liftGain = ctx.createGain();
    liftOsc.type = 'triangle';
    liftOsc.frequency.setValueAtTime(290, now);
    liftOsc.frequency.exponentialRampToValueAtTime(115, now + 0.075);
    liftGain.gain.setValueAtTime(0.15, now);
    liftGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    liftOsc.connect(liftGain);
    liftGain.connect(target);
    liftOsc.start(now);
    liftOsc.stop(now + 0.095);

    const rustleDur = 0.095;
    const rustleLen = Math.floor(ctx.sampleRate * rustleDur);
    const rustleBuf = ctx.createBuffer(1, rustleLen, ctx.sampleRate);
    const rustleData = rustleBuf.getChannelData(0);
    for (let i = 0; i < rustleLen; i++) {
      const env = Math.exp((-i / rustleLen) * 3.4);
      rustleData[i] = (Math.random() * 2 - 1) * env;
    }
    const rustleSrc = ctx.createBufferSource();
    rustleSrc.buffer = rustleBuf;
    const rustleBp = ctx.createBiquadFilter();
    rustleBp.type = 'bandpass';
    rustleBp.frequency.setValueAtTime(2600, now);
    rustleBp.Q.value = 1.3;
    const rustleGain = ctx.createGain();
    rustleGain.gain.setValueAtTime(0.11, now);
    rustleGain.gain.exponentialRampToValueAtTime(0.001, now + rustleDur);
    rustleSrc.connect(rustleBp);
    rustleBp.connect(rustleGain);
    rustleGain.connect(target);
    rustleSrc.start(now);

    // 2. Damp sanitizer cloth sweep & light water slosh across the tabletop
    const wipeDelay = 0.075;
    const wipeDur = 0.25;
    const wipeLen = Math.floor(ctx.sampleRate * wipeDur);
    const wipeBuf = ctx.createBuffer(1, wipeLen, ctx.sampleRate);
    const wipeData = wipeBuf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < wipeLen; i++) {
      const t = i / wipeLen;
      const env = Math.sin(t * Math.PI);
      const w = Math.random() * 2 - 1;
      lp = lp * 0.8 + w * 0.2;
      wipeData[i] = (lp * 1.15 + w * 0.6) * env;
    }
    const wipeSrc = ctx.createBufferSource();
    wipeSrc.buffer = wipeBuf;

    const wipeFilter = ctx.createBiquadFilter();
    wipeFilter.type = 'bandpass';
    wipeFilter.frequency.setValueAtTime(1050, now + wipeDelay);
    wipeFilter.frequency.exponentialRampToValueAtTime(2950, now + wipeDelay + wipeDur);
    wipeFilter.Q.value = 1.25;

    const wipeGain = ctx.createGain();
    wipeGain.gain.setValueAtTime(0.16, now + wipeDelay);
    wipeGain.gain.exponentialRampToValueAtTime(0.001, now + wipeDelay + wipeDur);

    const sloshFilter = ctx.createBiquadFilter();
    sloshFilter.type = 'bandpass';
    sloshFilter.frequency.setValueAtTime(480, now + wipeDelay);
    sloshFilter.frequency.linearRampToValueAtTime(1120, now + wipeDelay + wipeDur * 0.5);
    sloshFilter.frequency.exponentialRampToValueAtTime(520, now + wipeDelay + wipeDur);
    sloshFilter.Q.value = 2.4;

    const sloshGain = ctx.createGain();
    sloshGain.gain.setValueAtTime(0.17, now + wipeDelay);
    sloshGain.gain.exponentialRampToValueAtTime(0.001, now + wipeDelay + wipeDur);

    wipeSrc.connect(wipeFilter);
    wipeFilter.connect(wipeGain);
    wipeGain.connect(target);

    wipeSrc.connect(sloshFilter);
    sloshFilter.connect(sloshGain);
    sloshGain.connect(target);

    wipeSrc.start(now + wipeDelay);

    // 3. Fresh wipe water droplets + sanitized sparkle chime
    [0.11, 0.165, 0.22].forEach((offset, idx) => {
      const startF = 440 + idx * 140 + Math.random() * 90;
      const osc = ctx.createOscillator();
      const dg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startF, now + offset);
      osc.frequency.exponentialRampToValueAtTime(startF * 1.9, now + offset + 0.048);
      dg.gain.setValueAtTime(0.0008, now + offset);
      dg.gain.linearRampToValueAtTime(0.06, now + offset + 0.01);
      dg.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.05);
      osc.connect(dg);
      dg.connect(target);
      osc.start(now + offset);
      osc.stop(now + offset + 0.06);
    });

    [987.77, 1479.98].forEach((freq, idx) => {
      const t0 = now + 0.16 + idx * 0.06;
      const osc = ctx.createOscillator();
      const cg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * this.chimePitch, t0);
      cg.gain.setValueAtTime(0.001, t0);
      cg.gain.linearRampToValueAtTime(0.095, t0 + 0.015);
      cg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.28);
      osc.connect(cg);
      cg.connect(target);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playSweepClean(pos?: SpatialAudioPos) {
    this.playFloorScrubWash(pos, 1);
  }
}

export const soundEngine = new SoundEngine();

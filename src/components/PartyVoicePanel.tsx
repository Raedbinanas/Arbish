import React from 'react';
import {
  Headphones,
  HeadphoneOff,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, UI_TEXT } from '../game/i18n';
import { PartyRoomSnapshot, VoiceChatSnapshot } from '../game/types';

interface PartyVoicePanelProps {
  party: PartyRoomSnapshot;
  voice: VoiceChatSnapshot;
  lang: Language;
  onJoinVoice: () => void;
  onLeaveVoice: () => void;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onSetPushToTalk: (enabled: boolean) => void;
  onSetPttActive: (active: boolean) => void;
  onSelectDevice: (deviceId: string) => void;
  onTogglePeerMute: (playerId: string) => void;
  onSetPeerVolume: (playerId: string, volume: number) => void;
  onClose: () => void;
}

export const PartyVoicePanel: React.FC<PartyVoicePanelProps> = ({
  party,
  voice,
  lang,
  onJoinVoice,
  onLeaveVoice,
  onToggleMute,
  onToggleDeafen,
  onSetPushToTalk,
  onSetPttActive,
  onSelectDevice,
  onTogglePeerMute,
  onSetPeerVolume,
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const remoteVoicePeers = party.players.filter(
    (p) => p.id !== party.localPlayerId && p.voiceJoined
  );
  const linkById = new Map(voice.peers.map((p) => [p.playerId, p]));

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="pointer-events-auto w-[min(92vw,20rem)] rounded-xl border border-emerald-400/45 bg-zinc-950/96 p-3 shadow-[0_16px_42px_rgba(0,0,0,0.72)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg border shrink-0 ${
              voice.joined
                ? voice.localSpeaking
                  ? 'border-emerald-300 bg-emerald-500/25 text-emerald-300'
                  : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                : 'border-white/15 bg-zinc-900 text-zinc-300'
            }`}
          >
            <Mic className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs font-bold text-white truncate">
              {t.voicePanelTitle}
            </div>
            <div className="text-[10px] text-emerald-300/85 truncate">
              {party.isPrivateParty ? `${t.partyTag} ${party.roomCode}` : t.modePublic}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {!voice.supported && (
        <div className="mt-2 rounded-lg border border-amber-400/40 bg-amber-950/40 p-2 text-[11px] text-amber-200">
          {t.voiceUnsupported}
        </div>
      )}

      {voice.error && (
        <div className="mt-2 rounded-lg border border-rose-500/45 bg-rose-950/45 p-2 text-[11px] leading-snug text-rose-200">
          {voice.error}
        </div>
      )}

      {voice.supported && !voice.joined && (
        <div className="mt-2.5">
          <button
            type="button"
            disabled={voice.connecting}
            onClick={onJoinVoice}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400 disabled:opacity-55 transition-colors shadow"
          >
            <Mic className="h-4 w-4" />
            <span>{voice.connecting ? t.voiceJoiningBtn : t.voiceJoinBtn}</span>
          </button>
        </div>
      )}

      {voice.joined && (
        <div className="mt-2.5 space-y-2.5">
          {/* Local mic meter + mute/deafen/leave buttons */}
          <div className="rounded-lg border border-white/10 bg-zinc-900/90 p-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-white">
                {t.voiceYouLabel}
                {voice.muted || voice.deafened ? (
                  <span className="ml-1.5 rounded bg-rose-500/20 px-1 py-0.5 text-[9px] font-bold text-rose-300">
                    {t.voiceMutedTag}
                  </span>
                ) : voice.localSpeaking ? (
                  <span className="ml-1.5 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                    {t.voiceSpeaking}
                  </span>
                ) : null}
              </span>
              <button
                type="button"
                onClick={onLeaveVoice}
                className="inline-flex items-center gap-1 rounded bg-rose-600/25 border border-rose-500/45 px-2 py-0.5 text-[10px] font-bold text-rose-200 hover:bg-rose-600/40"
              >
                <PhoneOff className="h-3 w-3" />
                <span>{t.voiceLeaveBtn}</span>
              </button>
            </div>

            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all duration-100 ${
                  voice.localSpeaking ? 'bg-emerald-400' : 'bg-emerald-600/70'
                }`}
                style={{
                  width: `${Math.min(100, Math.round(voice.localLevel * 100))}%`,
                }}
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[10px] font-bold transition-colors ${
                  voice.muted
                    ? 'border-rose-500/55 bg-rose-600/25 text-rose-200'
                    : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                }`}
              >
                {voice.muted ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                <span>{voice.muted ? t.voiceUnmuteBtn : t.voiceMuteBtn}</span>
              </button>
              <button
                type="button"
                onClick={onToggleDeafen}
                className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[10px] font-bold transition-colors ${
                  voice.deafened
                    ? 'border-rose-500/55 bg-rose-600/25 text-rose-200'
                    : 'border-white/15 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                {voice.deafened ? (
                  <HeadphoneOff className="h-3 w-3" />
                ) : (
                  <Headphones className="h-3 w-3" />
                )}
                <span>{voice.deafened ? t.voiceUndeafenBtn : t.voiceDeafenBtn}</span>
              </button>
            </div>

            {/* Open Mic vs Push-to-Talk */}
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSetPushToTalk(!voice.pushToTalk)}
                className={`flex-1 inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold ${
                  voice.pushToTalk
                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <Radio className="h-3 w-3" />
                <span>{voice.pushToTalk ? t.voiceModePtt : t.voiceModeOpen}</span>
              </button>
              {voice.pushToTalk && (
                <button
                  type="button"
                  onPointerDown={() => onSetPttActive(true)}
                  onPointerUp={() => onSetPttActive(false)}
                  onPointerLeave={() => onSetPttActive(false)}
                  onPointerCancel={() => onSetPttActive(false)}
                  className={`rounded-md px-2.5 py-1 text-[10px] font-bold touch-none select-none ${
                    voice.pttActive
                      ? 'bg-emerald-400 text-zinc-950'
                      : 'bg-zinc-800 text-emerald-300 border border-emerald-400/40'
                  }`}
                >
                  {t.voiceHoldToTalk}
                </button>
              )}
            </div>
          </div>

          {/* Microphone Device Picker (Phone, Mac, AirPods, USB Mic) */}
          {voice.devices.length > 0 && (
            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                {t.voiceMicDeviceLabel}
              </label>
              <select
                value={voice.selectedDeviceId}
                onChange={(e) => onSelectDevice(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-zinc-900 px-2 py-1 text-[11px] text-white focus:border-emerald-400 focus:outline-none"
              >
                {voice.devices.map((dev) => (
                  <option key={dev.deviceId} value={dev.deviceId}>
                    {dev.label || t.voiceDefaultMic}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Remote Party Members in Voice */}
      <div className="mt-2.5 border-t border-white/10 pt-2">
        {remoteVoicePeers.length === 0 ? (
          <div className="text-[10px] text-zinc-400 text-center py-1">{t.voiceNoPeers}</div>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
            {remoteVoicePeers.map((p) => {
              const link = linkById.get(p.id);
              const speaking = Boolean(link?.speaking);
              const mutedLocally = Boolean(link?.mutedLocally);
              const mutedRemote = Boolean(p.voiceMuted || link?.mutedByRemote);
              const conn = link?.connectionState ?? 'connecting';
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 ${
                    speaking
                      ? 'border-emerald-400/70 bg-emerald-950/35'
                      : 'border-white/10 bg-zinc-900/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white truncate">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          speaking
                            ? 'bg-emerald-400 animate-pulse'
                            : conn === 'connected'
                              ? 'bg-emerald-500/60'
                              : 'bg-amber-400'
                        }`}
                      />
                      <span className="truncate">{p.name}</span>
                      {mutedRemote && <MicOff className="h-3 w-3 text-rose-400 shrink-0" />}
                    </div>
                    <div className="text-[9px] text-zinc-400">
                      {speaking
                        ? t.voiceSpeaking
                        : conn === 'connected'
                          ? t.voiceConnected
                          : t.voiceConnectingPeer}
                    </div>
                  </div>
                  {link && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={mutedLocally ? 0 : link.volume}
                        onChange={(e) => onSetPeerVolume(p.id, Number(e.target.value))}
                        className="w-12 accent-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={() => onTogglePeerMute(p.id)}
                        className={`rounded p-1 ${
                          mutedLocally
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {mutedLocally ? (
                          <VolumeX className="h-3 w-3" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

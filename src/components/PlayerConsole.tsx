import {Cast, Square, Volume2, VolumeX, WifiOff} from 'lucide-react';
import React from 'react';
import type {PlayerStatus} from '../hooks/useRadioPlayer';
import type {TrackMetadata} from '../hooks/useTrackMetadata';
import {EqualizerBars} from './EqualizerBars';
import {PlayButton} from './PlayButton';

export interface PlayerConsoleProps {
  effectiveStatus: PlayerStatus;
  statusText: string;
  isPlaying: boolean;
  isConnecting: boolean;
  isError: boolean;
  metadata: TrackMetadata;
  trackArtError: boolean;
  onTrackArtError: () => void;
  effectiveVolume: number;
  effectiveIsMuted: boolean;
  onVolumeChange: (nextVolume: number) => void;
  onToggleMute: () => void;
  isCastSessionActive: boolean;
  effectiveIsCasting: boolean;
  onPlayToggle: () => void;
  onCastAction: () => void;
  isOnline: boolean;
  compact?: boolean;
}

export const PlayerConsole: React.FC<PlayerConsoleProps> = ({
  effectiveStatus,
  statusText,
  isPlaying,
  isConnecting,
  isError,
  metadata,
  trackArtError,
  onTrackArtError,
  effectiveVolume,
  effectiveIsMuted,
  onVolumeChange,
  onToggleMute,
  isCastSessionActive,
  effectiveIsCasting,
  onPlayToggle,
  onCastAction,
  isOnline,
  compact = false,
}) => {
  const showTrackArt = !metadata.isLiveFallback && Boolean(metadata.artwork) && !trackArtError;

  return (
    <div
      className={`flex w-full flex-col items-center text-center ${
        compact ? 'gap-3 sm:gap-5' : 'gap-4 sm:gap-5'
      }`}
    >
      {/* Centerpiece Circular Play/Pause Button */}
      <PlayButton status={effectiveStatus} onToggle={onPlayToggle} />

      {/* Studio Status & Equalizer Readout */}
      <div className="flex flex-col items-center gap-2">
        <EqualizerBars active={isPlaying} />

        <div className="flex min-h-[20px] items-center justify-center gap-2 text-xs sm:text-sm font-medium">
          {isPlaying ? (
            <span className="inline-flex items-center gap-1.5 font-display tracking-widest uppercase text-[#ef4444]">
              <span className="h-2 w-2 rounded-full bg-[#ef4444]" aria-hidden="true" />
              {statusText}
            </span>
          ) : isError ? (
            <span className="text-[#f87171]">{statusText}</span>
          ) : isConnecting ? (
            <span className="text-[#38bdf8]">{statusText}</span>
          ) : (
            <span className="text-slate-300">{statusText}</span>
          )}
        </div>
      </div>

      {/* Live Track Metadata Readout (Album art + Song Title + Artist with Live Broadcast fallback) */}
      <div className="w-full max-w-sm border-t border-white/[0.08] px-2 pt-3.5">
        <div className="flex items-center justify-center gap-3.5">
          {showTrackArt && (
            <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#131724] shadow-lg">
              <img
                src={metadata.artwork}
                alt={`${metadata.title} album cover`}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={onTrackArtError}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className={`min-w-0 ${showTrackArt ? 'text-left' : 'text-center'}`}>
            <p className="text-[11px] font-medium tracking-wide text-slate-400">
              {metadata.isLiveFallback ? 'Station Feed' : 'Now Playing'}
            </p>
            <h2
              className="mt-0.5 truncate text-xl sm:text-2xl font-semibold text-white"
              title={metadata.title}
            >
              {metadata.title}
            </h2>
            <p
              className={`mt-0.5 truncate text-sm sm:text-base font-medium ${
                metadata.isLiveFallback ? 'text-slate-300' : 'text-[#d4a96a]'
              }`}
              title={metadata.artist}
            >
              {metadata.artist}
            </p>
          </div>
        </div>
      </div>

      {/* Wide Volume Bar + Cast / Stop Casting Toggle */}
      <div className="flex w-full max-w-xs sm:max-w-sm flex-col items-center gap-3.5 pt-1">
        <div className="flex w-full items-center gap-3 px-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={effectiveIsMuted || effectiveVolume === 0 ? 'Unmute audio' : 'Mute audio'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
          >
            {effectiveIsMuted || effectiveVolume === 0 ? (
              <VolumeX className="h-4 w-4 text-slate-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#d4a96a]" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={effectiveIsMuted ? 0 : effectiveVolume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="Volume"
            className="h-2 w-full flex-1 cursor-pointer rounded-lg bg-white/15 accent-[#ff8c42]"
          />
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onCastAction}
            aria-label={
              isCastSessionActive
                ? 'Stop casting to speaker'
                : effectiveIsCasting
                  ? 'Change or stop speaker output'
                  : 'Cast to nearby speaker or device'
            }
            aria-pressed={effectiveIsCasting}
            title={
              isCastSessionActive
                ? 'Stop casting to speaker'
                : 'Play on nearby speaker or device'
            }
            className={`flex min-h-[44px] max-w-[260px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8] ${
              effectiveIsCasting
                ? 'border-[#38bdf8]/45 bg-[#38bdf8]/15 text-[#38bdf8] hover:bg-[#38bdf8]/25'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
            }`}
          >
            {isCastSessionActive ? (
              <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : (
              <Cast className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate text-xs font-medium">
              {isCastSessionActive
                ? 'Stop Casting'
                : effectiveIsCasting
                  ? 'Change Speaker'
                  : 'Cast to Speaker'}
            </span>
          </button>

          {!isOnline && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
              <WifiOff className="h-3.5 w-3.5" />
              <span>Offline</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

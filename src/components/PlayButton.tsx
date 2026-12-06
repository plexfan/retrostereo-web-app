import {Loader2, Pause, Play, RotateCcw} from 'lucide-react';
import React from 'react';
import type {PlayerStatus} from '../hooks/useRadioPlayer';

interface PlayButtonProps {
  status: PlayerStatus;
  onToggle: () => void;
}

export const PlayButton: React.FC<PlayButtonProps> = ({status, onToggle}) => {
  const isPlaying = status === 'playing';
  const isConnecting = status === 'connecting';
  const isError = status === 'error';

  const ariaLabel = isPlaying
    ? 'Pause RetroStereo live stream'
    : isConnecting
      ? 'Connecting to RetroStereo live stream, tap to cancel'
      : isError
        ? 'Stream connection error, tap to retry'
        : 'Play RetroStereo live stream';

  return (
    <div className="relative flex items-center justify-center">
      {/* Ambient Brand Halo — active glow in warm orange & electric cyan when streaming */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-5 rounded-full blur-2xl transition-opacity duration-300 ${
          isPlaying
            ? 'opacity-75 bg-gradient-to-tr from-[#ff7a2f]/45 via-[#d4a96a]/20 to-[#38bdf8]/45 animate-studio-pulse'
            : isConnecting
              ? 'opacity-45 bg-gradient-to-tr from-[#ff7a2f]/25 to-[#38bdf8]/25'
              : isError
                ? 'opacity-35 bg-[#ef4444]/30'
                : 'opacity-20 bg-gradient-to-tr from-[#ff7a2f]/20 to-[#38bdf8]/20'
        }`}
      />

      {/* Outer Brushed Gold & Neon Bezel Ring */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-2 rounded-full transition-all duration-300 ${
          isPlaying
            ? 'bg-gradient-to-tr from-[#ff7a2f] via-[#d4a96a] to-[#38bdf8] opacity-90 shadow-[0_0_32px_rgba(255,122,47,0.3),0_0_32px_rgba(56,189,248,0.25)]'
            : isConnecting
              ? 'bg-gradient-to-tr from-[#ff7a2f]/70 via-[#d4a96a]/40 to-[#38bdf8]/70 opacity-80'
              : isError
                ? 'bg-[#ef4444]/75 opacity-85'
                : 'bg-gradient-to-b from-[#d4a96a]/45 to-[#262c3f]/80 opacity-75'
        }`}
      />

      {/* Main Tactile Circular Control */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={ariaLabel}
        aria-pressed={isPlaying}
        className={`group relative flex h-36 w-36 sm:h-44 sm:w-44 items-center justify-center rounded-full bg-[#111420] text-white shadow-2xl transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38bdf8] cursor-pointer ${
          isPlaying ? 'ring-1 ring-white/15' : 'ring-1 ring-white/10 hover:ring-white/25'
        }`}
      >
        {/* Subtle Vinyl Record Grooves Texture */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-2.5 rounded-full border border-white/[0.06] ${
            isPlaying ? 'animate-vinyl-spin' : ''
          }`}
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at center, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 5px)',
          }}
        />

        {/* Inner Core Disc */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-6 rounded-full border transition-colors duration-200 ${
            isPlaying
              ? 'bg-gradient-to-br from-[#1b1f32] to-[#0d1019] border-[#d4a96a]/40'
              : isError
                ? 'bg-[#1a1216] border-[#ef4444]/35'
                : 'bg-gradient-to-br from-[#171b2b] to-[#0d1019] border-white/10 group-hover:border-[#d4a96a]/35'
          }`}
        />

        {/* Crisp State Icon */}
        <span className="relative z-10 flex items-center justify-center">
          {isConnecting ? (
            <Loader2 className="h-12 w-12 sm:h-14 sm:w-14 text-[#38bdf8] animate-spin" strokeWidth={2} />
          ) : isPlaying ? (
            <Pause
              className="h-12 w-12 sm:h-14 sm:w-14 text-white fill-white transition-transform duration-150 group-hover:scale-105"
              strokeWidth={1.75}
            />
          ) : isError ? (
            <RotateCcw
              className="h-11 w-11 sm:h-12 sm:w-12 text-[#f87171] transition-transform duration-150 group-hover:-rotate-45"
              strokeWidth={2}
            />
          ) : (
            <Play
              className="ml-1.5 h-13 w-13 sm:h-15 sm:w-15 text-[#ff8c42] fill-[#ff8c42] transition-transform duration-150 group-hover:scale-105"
              strokeWidth={1.5}
            />
          )}
        </span>
      </button>
    </div>
  );
};

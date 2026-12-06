import {Download, Share2, X} from 'lucide-react';
import React from 'react';
import {STATION_CONFIG} from '../config/stationConfig';
import type {PlatformKind} from '../hooks/usePWAInstall';
import {PlayerConsole, type PlayerConsoleProps} from './PlayerConsole';

interface MobilePlayerViewProps {
  playerProps: PlayerConsoleProps;
  logoError: boolean;
  bannerError: boolean;
  onLogoError: () => void;
  onBannerError: () => void;
  onShare: () => void;
  showInstallHelper: boolean;
  canPromptNative: boolean;
  platform: PlatformKind;
  onInstallAction: () => void;
  onDismissBanner: () => void;
  onOpenAbout: () => void;
  onSwitchToLanding?: () => void;
}

export const MobilePlayerView: React.FC<MobilePlayerViewProps> = ({
  playerProps,
  logoError,
  bannerError,
  onLogoError,
  onBannerError,
  onShare,
  showInstallHelper,
  canPromptNative,
  platform,
  onInstallAction,
  onDismissBanner,
  onOpenAbout,
  onSwitchToLanding,
}) => {
  return (
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0b0d14] text-slate-100">
      {/* Subtle Mixing Console Atmospheric Backdrop (anchored to official studio banner) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!bannerError && (
          <img
            src={STATION_CONFIG.BANNER_ARTWORK_URL}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            onError={onBannerError}
            className="h-full w-full scale-105 object-cover object-center opacity-20 blur-[2px]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d14]/90 via-[#0b0d14]/78 to-[#0b0d14]" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, rgba(255, 122, 47, 0.14), transparent 48%), radial-gradient(circle at 75% 30%, rgba(56, 189, 248, 0.14), transparent 48%)',
          }}
        />
      </div>

      {/* 1. Compact Top Header */}
      <header className="relative z-20 shrink-0 border-b border-white/[0.08] bg-[#0b0d14]/75 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={onOpenAbout}
            aria-label="About RetroStereo"
            title="About RetroStereo"
            className="flex min-h-[44px] min-w-0 cursor-pointer items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#131724] ring-1 ring-[#d4a96a]/60">
              {!logoError ? (
                <img
                  src={STATION_CONFIG.LOGO_ARTWORK_URL}
                  alt={`${STATION_CONFIG.STATION_NAME} official logo`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={onLogoError}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#d4a96a]">
                  RS
                </div>
              )}
            </div>

            <span className="font-display shrink-0 whitespace-nowrap text-xl sm:text-2xl font-bold uppercase leading-none tracking-wider">
              <span className="text-[#ff8c42]">RETRO</span>
              <span className="text-[#38bdf8]">STEREO</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onShare}
            aria-label="Share RetroStereo station link"
            className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-100 transition-all hover:bg-white/[0.1] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
          >
            <Share2 className="h-4 w-4 text-[#38bdf8]" />
            <span>Share</span>
          </button>
        </div>
      </header>

      {/* 2. Centerpiece Responsive Stage (Locks cleanly inside remaining 100dvh) */}
      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-4 py-2 sm:px-6">
        <div className="w-full max-w-6xl lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
          <section className="hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-center lg:gap-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121624]/80 shadow-2xl">
              {!bannerError ? (
                <img
                  src={STATION_CONFIG.BANNER_ARTWORK_URL}
                  alt="RetroStereo On Air Studio Console — 60s 70s 80s 90s 2000s"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={onBannerError}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[#1b1f30] to-[#0d1019]">
                  <span className="font-display text-4xl font-bold tracking-widest">
                    <span className="text-[#ff8c42]">RETRO</span>
                    <span className="text-[#38bdf8]">STEREO</span>
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl xl:text-4xl font-bold uppercase tracking-wide text-white [text-wrap:balance]">
                No Commercials. Pure Classics.
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-slate-300">
                {STATION_CONFIG.DESCRIPTION}
              </p>
              <div className="flex items-center gap-2.5 pt-1 text-xs font-medium text-slate-400">
                <span className="text-[#ff8c42]">60s · 70s · 80s</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#38bdf8]">90s · 2000s</span>
                <span aria-hidden="true">/</span>
                <span>24/7 Live Stream</span>
              </div>
            </div>
          </section>

          <section
            aria-label="Live Radio Player"
            className="flex flex-col items-center justify-center gap-3 sm:gap-5 text-center lg:col-span-6"
          >
            <div className="flex flex-col items-center gap-1 lg:hidden">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#d4a96a]">
                {STATION_CONFIG.TAGLINE}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400">{STATION_CONFIG.ERAS}</p>
            </div>

            <PlayerConsole {...playerProps} compact />
          </section>
        </div>
      </main>

      {/* 3. Subtle Dismissible "Add to Home Screen" Bottom Helper (Strict <= 15% height cap) */}
      <footer className="relative z-20 shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
        {showInstallHelper ? (
          <div className="mx-auto flex max-w-xl items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#131724]/90 py-1.5 pl-3.5 pr-1.5 shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={onInstallAction}
              className="group flex min-h-[44px] flex-1 cursor-pointer items-center gap-2.5 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-[#38bdf8]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-[#ff7a2f]/20 to-[#38bdf8]/20 text-[#38bdf8]">
                <Download className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs sm:text-sm font-semibold text-white transition-colors group-hover:text-[#38bdf8]">
                  {canPromptNative ? 'Install RetroStereo App' : 'Add to Home Screen'}
                </span>
                <span className="block truncate text-[11px] text-slate-400">
                  {platform === 'ios'
                    ? 'iPhone Safari · One-tap radio access'
                    : platform === 'android'
                      ? 'Android Chrome · Listen like an app'
                      : 'Quick access from your home screen'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss Add to Home Screen helper"
              className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 py-1 text-[11px] text-slate-500">
            <button
              type="button"
              onClick={onOpenAbout}
              className="cursor-pointer text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              About
            </button>
            <span aria-hidden="true">·</span>
            <span>{STATION_CONFIG.ERAS}</span>
            {onSwitchToLanding && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onSwitchToLanding}
                  className="cursor-pointer text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  Full Site
                </button>
              </>
            )}
          </div>
        )}
      </footer>
    </div>
  );
};

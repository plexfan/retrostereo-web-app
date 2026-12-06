import {
  ArrowUpRight,
  Car,
  Cast,
  Copy,
  Download,
  Radio,
  Share2,
  Smartphone,
  Speaker,
} from 'lucide-react';
import React from 'react';
import {STATION_CONFIG} from '../config/stationConfig';
import type {PlatformKind} from '../hooks/usePWAInstall';
import {PlayerConsole, type PlayerConsoleProps} from './PlayerConsole';

interface LandingPageProps {
  playerProps: PlayerConsoleProps;
  logoError: boolean;
  bannerError: boolean;
  onLogoError: () => void;
  onBannerError: () => void;
  onShare: () => void;
  onCopyUrl: () => void;
  onInstallAction: () => void;
  onOpenCastGuide: () => void;
  onOpenCompactMode: () => void;
  onOpenAbout: () => void;
  canPromptNative: boolean;
  isInstalled: boolean;
  platform: PlatformKind;
}

const DECADE_ITEMS = ['60s', '70s', '80s', '90s', '2000s'] as const;
const GENRE_ITEMS = [
  'Classic Rock',
  'R&B',
  'Disco',
  'Latin Pop',
  'Latin Oldies',
  'Rock en Español',
  'Salsa',
  'Merengue',
  'Cumbia',
] as const;

export const LandingPage: React.FC<LandingPageProps> = ({
  playerProps,
  logoError,
  bannerError,
  onLogoError,
  onBannerError,
  onShare,
  onCopyUrl,
  onInstallAction,
  onOpenCastGuide,
  onOpenCompactMode,
  onOpenAbout,
  canPromptNative,
  isInstalled,
  platform,
}) => {
  const {metadata, trackArtError, onTrackArtError, isCastSessionActive} = playerProps;
  const showTrackArt = !metadata.isLiveFallback && Boolean(metadata.artwork) && !trackArtError;

  return (
    <div id="top" className="min-h-screen bg-[#0b0d14] text-slate-100">
      {/* 3-Zone Top Bar Contract: [Brand Wordmark] — [4 single-line nav links] — [1 primary action] */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0b0d14]/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark only */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38bdf8]"
          >
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#131724] ring-1 ring-[#d4a96a]/60">
              {!logoError ? (
                <img
                  src={STATION_CONFIG.LOGO_ARTWORK_URL}
                  alt={`${STATION_CONFIG.STATION_NAME} official emblem`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={onLogoError}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#d4a96a]">
                  RS
                </span>
              )}
            </span>
            <span className="font-display whitespace-nowrap text-xl font-bold uppercase leading-none tracking-wider">
              <span className="text-[#ff8c42]">RETRO</span>
              <span className="text-[#38bdf8]">STEREO</span>
            </span>
          </a>

          {/* Zone 2: Single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#player"
              className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Listen Live
            </a>
            <a
              href="#about"
              className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              About
            </a>
            <a
              href="#devices"
              className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Devices
            </a>
            <a
              href="#connect"
              className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Connect
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onShare}
              aria-label="Share RetroStereo station link"
              className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
            >
              <Share2 className="h-4 w-4 text-[#38bdf8]" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Hero + Live Broadcast Console */}
        <section
          id="player"
          className="relative overflow-hidden border-b border-white/[0.08] py-8 sm:py-12 lg:py-14"
        >
          {/* Subtle atmospheric console backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {!bannerError && (
              <img
                src={STATION_CONFIG.BANNER_ARTWORK_URL}
                alt=""
                decoding="async"
                referrerPolicy="no-referrer"
                onError={onBannerError}
                className="h-full w-full scale-105 object-cover object-center opacity-15 blur-[3px]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d14]/92 via-[#0b0d14]/82 to-[#0b0d14]" />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 18% 22%, rgba(255, 122, 47, 0.14), transparent 48%), radial-gradient(circle at 82% 28%, rgba(56, 189, 248, 0.13), transparent 48%)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Left Column: Proposition & Official Studio Artwork */}
            <div className="order-2 flex flex-col justify-between gap-6 lg:order-1 lg:col-span-7">
              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-medium tracking-wide text-[#d4a96a]">
                  24/7 Live Radio · No Commercials · English &amp; Spanish
                </p>

                <h1
                  className="font-display font-bold leading-[1.06] tracking-tight text-white [text-wrap:balance]"
                  style={{fontSize: 'clamp(2.25rem, 4vw, 3.6rem)'}}
                >
                  Non-Stop Hits from the 60s to the 2000s.
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-300">
                  Hand-picked songs from the 1960s through the 2000s in crisp, high-quality stereo
                  sound—Classic Rock, R&amp;B, and Disco alongside Latin Pop, Latin Oldies, Rock en
                  Español, Salsa, Merengue, and Cumbia at{' '}
                  <span className="font-medium text-white">retrostereo.vip</span>.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={onInstallAction}
                      className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#ff7a2f] px-5 py-2.5 text-sm font-semibold text-[#0b0d14] transition-colors hover:bg-[#ff8c42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c42]"
                    >
                      <Download className="h-4 w-4" />
                      <span>{canPromptNative ? 'Install App' : 'Add to Home Screen'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onCopyUrl}
                    className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
                  >
                    <Copy className="h-4 w-4 text-[#38bdf8]" />
                    <span>Copy retrostereo.vip</span>
                  </button>
                </div>
              </div>

              {/* Official 16:9 Studio Banner */}
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111522] shadow-2xl">
                {!bannerError ? (
                  <img
                    src={STATION_CONFIG.BANNER_ARTWORK_URL}
                    alt="RetroStereo Studio Console — No Commercials, 60s 70s 80s 90s 2000s, Non-Stop English and Spanish Hits"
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
            </div>

            {/* Right Column: Live Interactive Radio Console (Same Engine as Mobile App) */}
            <div className="order-1 flex lg:order-2 lg:col-span-5">
              <div className="flex w-full flex-col items-center justify-between rounded-2xl border border-white/10 bg-[#111522]/90 p-6 sm:p-7 shadow-2xl backdrop-blur-md">
                <div className="mb-4 flex w-full items-center justify-between border-b border-white/[0.08] pb-3 text-xs font-medium text-slate-400">
                  <span>Live Studio Stream</span>
                  <span className="font-mono tabular-nums text-slate-300">retrostereo.vip</span>
                </div>

                <PlayerConsole {...playerProps} />

                <div className="mt-5 w-full border-t border-white/[0.08] pt-3.5 text-center text-xs text-slate-400">
                  {STATION_CONFIG.ERAS} · Zero Commercials
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. About RetroStereo & Clean Genre Strip (Asymmetric Bento Grid) */}
        <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl space-y-2.5">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#d4a96a]">
                About RetroStereo
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white [text-wrap:balance]">
                Hand-Picked Classics in Crisp Stereo Sound
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                {STATION_CONFIG.DESCRIPTION}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAbout}
              className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center self-start whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.09] hover:text-white sm:self-end"
            >
              Station Details
            </button>
          </div>

          {/* Clean Genre & Decade Tag Strip */}
          <div
            aria-label="Decades and genres"
            className="mt-6 rounded-xl border border-white/10 bg-[#111522] px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-slate-200"
          >
            <span className="font-mono font-semibold text-[#ff8c42]">
              {DECADE_ITEMS.join(' • ')}
            </span>
            <span className="mx-2.5 text-slate-500" aria-hidden="true">
              |
            </span>
            <span className="text-slate-200">{GENRE_ITEMS.join(' • ')}</span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-12">
            <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111522] p-6 md:col-span-7">
              <div className="space-y-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#ff8c42]">
                  01.
                </span>
                <h3 className="text-xl font-semibold text-white">
                  Zero Commercial Breaks, 24/7
                </h3>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate-300">
                  Every song is curated one track at a time from the 1960s through the 2000s in
                  crisp stereo sound—no ad blocks or interruptions at retrostereo.vip.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.08] pt-4 font-mono text-xs tabular-nums text-slate-300">
                <span>1960s</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>1970s</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>1980s</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>1990s</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>2000s</span>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111522] p-6 md:col-span-5">
              <div className="space-y-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#38bdf8]">
                  02.
                </span>
                <h3 className="text-xl font-semibold text-white">
                  Bilingual English &amp; Spanish Mix
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                  Classic Rock, R&amp;B, and Disco alongside Latin Pop, Latin Oldies, Rock en
                  Español, Salsa, Merengue, and Cumbia in one continuous broadcast.
                </p>
              </div>

              <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs font-medium text-slate-400">
                Hand-picked one track at a time
              </p>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111522] p-6 md:col-span-5">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#131724] ring-1 ring-[#d4a96a]/60">
                  {!logoError ? (
                    <img
                      src={STATION_CONFIG.LOGO_ARTWORK_URL}
                      alt="RetroStereo Circular Emblem"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={onLogoError}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-[#d4a96a]">
                      RS
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#d4a96a]">
                    03.
                  </span>
                  <h3 className="text-xl font-semibold text-white">
                    Instant Access, Zero Accounts
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    Share one link and anyone can listen immediately in their browser or install the
                    app directly from retrostereo.vip.
                  </p>
                </div>
              </div>

              <p className="mt-6 border-t border-white/[0.08] pt-4 font-mono text-xs text-slate-400">
                https://retrostereo.vip
              </p>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111522] p-6 md:col-span-7">
              <div className="space-y-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#ff8c42]">
                  04.
                </span>
                <h3 className="text-xl font-semibold text-white">
                  Live Song Titles, Artists &amp; Album Artwork
                </h3>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate-300">
                  Every track updates live in real time with the song name, artist, and album cover
                  on the player screen, phone lock screen, car display, and Nest Hub.
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-white/[0.08] pt-4">
                {showTrackArt && (
                  <img
                    src={metadata.artwork}
                    alt={`${metadata.title} cover`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={onTrackArtError}
                    className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                )}
                <div className="min-w-0 text-xs">
                  <p className="text-slate-400">
                    {metadata.isLiveFallback ? 'Station Feed' : 'Currently Playing'}
                  </p>
                  <p className="truncate font-medium text-white">
                    {metadata.title} — <span className="text-[#d4a96a]">{metadata.artist}</span>
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* 3. Listen Everywhere (Alternating Editorial List Rhythm) */}
        <section
          id="devices"
          className="border-t border-white/[0.08] bg-[#0e111b] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#38bdf8]">
                Connected Listening
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white [text-wrap:balance]">
                One Station Link Across Every Device
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                The same live stream and controls from the mobile app adapt cleanly to phones,
                vehicles, and home speakers.
              </p>
            </div>

            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#ff8c42]" />
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      iPhone &amp; Android Home Screen App
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                      Install retrostereo.vip directly from Safari or Chrome for one-tap mobile app
                      playback, background audio, and lock-screen media controls.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onInstallAction}
                  className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 self-start whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/[0.09] sm:self-center"
                >
                  <Download className="h-4 w-4 text-[#ff8c42]" />
                  <span>{platform === 'ios' ? 'iPhone Guide' : 'Install App'}</span>
                </button>
              </div>

              <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <Car className="mt-0.5 h-5 w-5 shrink-0 text-[#d4a96a]" />
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      Car Displays (Android Auto &amp; Apple CarPlay)
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                      Broadcasts song title, artist name, station identity, and album cover art to
                      compatible vehicle screens and steering-wheel controls.
                    </p>
                  </div>
                </div>

                <span className="shrink-0 whitespace-nowrap text-xs font-medium text-slate-400">
                  Play / Pause · Live Metadata
                </span>
              </div>

              <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <Speaker className="mt-0.5 h-5 w-5 shrink-0 text-[#38bdf8]" />
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      Google Home, Nest Hub &amp; AirPlay Speakers
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                      Send audio straight from this page to your home speakers and smart displays
                      with live artwork updates and a one-tap Stop Casting toggle.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={playerProps.onCastAction}
                    className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#38bdf8]/40 bg-[#38bdf8]/12 px-4 py-2 text-xs sm:text-sm font-medium text-[#38bdf8] transition-colors hover:bg-[#38bdf8]/22"
                  >
                    <Cast className="h-4 w-4" />
                    <span>{isCastSessionActive ? 'Stop Casting' : 'Cast to Speaker'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCastGuide}
                    className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    Speaker Help
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Connect Using retrostereo.vip */}
        <section id="connect" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-white/10 bg-[#111522] p-6 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#d4a96a]">
                <Radio className="h-4 w-4 text-[#ff8c42]" />
                <span>Direct Station Address</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white [text-wrap:balance]">
                Connect Anytime at retrostereo.vip
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Bookmark <span className="font-medium text-white">https://retrostereo.vip</span>,
                share it with friends and family, or switch into the focused compact mobile player
                without stopping the music.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
              <a
                href={STATION_CONFIG.CANONICAL_URL}
                className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#ff7a2f] px-5 py-2.5 text-sm font-semibold text-[#0b0d14] transition-colors hover:bg-[#ff8c42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c42]"
              >
                <span>Open retrostereo.vip</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onShare}
                className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1]"
              >
                <Share2 className="h-4 w-4 text-[#38bdf8]" />
                <span>Share Link</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompactMode}
                className="flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/12 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Smartphone className="h-4 w-4 text-[#d4a96a]" />
                <span>Compact App Mode</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
          <div className="space-y-1">
            <p className="font-display text-base font-bold uppercase tracking-wider text-white">
              <span className="text-[#ff8c42]">RETRO</span>
              <span className="text-[#38bdf8]">STEREO</span>
            </p>
            <p>{STATION_CONFIG.TAGLINE} · {STATION_CONFIG.ERAS}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#player" className="whitespace-nowrap hover:text-white">
              Listen Live
            </a>
            <a href="#about" className="whitespace-nowrap hover:text-white">
              About
            </a>
            <button
              type="button"
              onClick={onOpenAbout}
              className="cursor-pointer whitespace-nowrap hover:text-white"
            >
              Station Info
            </button>
            <a href="#devices" className="whitespace-nowrap hover:text-white">
              Devices
            </a>
            <a href={STATION_CONFIG.CANONICAL_URL} className="whitespace-nowrap text-[#38bdf8] hover:underline">
              retrostereo.vip
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

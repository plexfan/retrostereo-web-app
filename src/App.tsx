import {Cast, Download, Share2, Square, Volume2, VolumeX, WifiOff, X} from 'lucide-react';
import React, {useCallback, useEffect, useState} from 'react';
import {CastSheet} from './components/CastSheet';
import {EqualizerBars} from './components/EqualizerBars';
import {InstallSheet} from './components/InstallSheet';
import {PlayButton} from './components/PlayButton';
import {ShareToast} from './components/ShareToast';
import {STATION_CONFIG} from './config/stationConfig';
import {useGoogleCast} from './hooks/useGoogleCast';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {useRadioPlayer} from './hooks/useRadioPlayer';
import {useTrackMetadata} from './hooks/useTrackMetadata';

const BANNER_DISMISSED_KEY = 'retrostereo_install_banner_dismissed';

export default function App() {
  const isOnline = useOnlineStatus();
  const {metadata, refreshMetadata} = useTrackMetadata(isOnline);
  const {
    audioRef,
    status,
    errorMessage,
    volume,
    isMuted,
    isCasting,
    stop,
    togglePlay,
    changeVolume,
    toggleMute,
    triggerCast,
  } = useRadioPlayer(metadata);

  const {
    isCastSdkReady,
    isCastSessionActive,
    isCastPlaying,
    isCastBuffering,
    castDeviceName,
    castVolume,
    isCastMuted,
    requestCastSession,
    stopCastSession,
    toggleCastPlayPause,
    changeCastVolume,
    toggleCastMute,
  } = useGoogleCast(metadata, stop);

  const {
    canPromptNative,
    isInstalled,
    platform,
    isInAppBrowser,
    promptNativeInstall,
  } = usePWAInstall();

  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);
  const [isCastSheetOpen, setIsCastSheetOpen] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(BANNER_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [trackArtError, setTrackArtError] = useState(false);

  useEffect(() => {
    setTrackArtError(false);
  }, [metadata.artwork]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const copyUrlFallback = useCallback(async (urlToCopy: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(urlToCopy);
        setToastMessage('Link Copied!');
        return;
      }
    } catch {
      // Fall back to execCommand below for restrictive in-app WebViews
    }

    const textarea = document.createElement('textarea');
    textarea.value = urlToCopy;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      setToastMessage('Link Copied!');
    } catch {
      setToastMessage('Share link ready');
    } finally {
      document.body.removeChild(textarea);
    }
  }, []);

  const handleShare = useCallback(async () => {
    const shareUrl = STATION_CONFIG.SHARE_URL || window.location.href;
    const shareText = `Tune in to ${STATION_CONFIG.STATION_NAME} — ${STATION_CONFIG.TAGLINE}!`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: STATION_CONFIG.STATION_NAME,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // If native share fails in an in-app browser, fall back to clipboard copy
      }
    }

    await copyUrlFallback(shareUrl);
  }, [copyUrlFallback]);

  const handleDismissBanner = useCallback(() => {
    setIsBannerDismissed(true);
    try {
      window.sessionStorage.setItem(BANNER_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleInstallAction = useCallback(async () => {
    if (canPromptNative) {
      const accepted = await promptNativeInstall();
      if (!accepted) {
        setIsInstallSheetOpen(true);
      }
      return;
    }
    setIsInstallSheetOpen(true);
  }, [canPromptNative, promptNativeInstall]);

  const handleCastAction = useCallback(async () => {
    if (isCastSessionActive) {
      stopCastSession();
      return;
    }

    if (isCastSdkReady) {
      const castResult = await requestCastSession();
      if (castResult === 'prompted') {
        return;
      }
    }

    const result = await triggerCast();
    if (result === 'fallback') {
      setIsCastSheetOpen(true);
    }
  }, [isCastSdkReady, isCastSessionActive, requestCastSession, stopCastSession, triggerCast]);

  const showInstallHelper = !isInstalled && !isBannerDismissed;
  const effectiveStatus = isCastSessionActive
    ? isCastBuffering
      ? 'connecting'
      : isCastPlaying
        ? 'playing'
        : 'idle'
    : status;
  const effectiveIsCasting = isCastSessionActive || isCasting;
  const effectiveVolume = isCastSessionActive ? castVolume : volume;
  const effectiveIsMuted = isCastSessionActive ? isCastMuted : isMuted;

  const isPlaying = effectiveStatus === 'playing';
  const isConnecting = effectiveStatus === 'connecting';
  const isError = effectiveStatus === 'error';

  const statusText = isPlaying
    ? isCastSessionActive && castDeviceName
      ? `ON AIR · ${castDeviceName}`
      : 'ON AIR'
    : isConnecting
      ? 'Connecting to stream...'
      : isError
        ? errorMessage || 'Stream unavailable · Tap to retry'
        : isCastSessionActive && castDeviceName
          ? `Connected to ${castDeviceName}`
          : 'Ready · Tap to listen live';

  return (
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0b0d14] text-slate-100">
      {/* Hidden HTML5 Audio Stream Engine */}
      <audio ref={audioRef} preload="none" playsInline x-webkit-airplay="allow" />

      {/* Subtle Mixing Console Atmospheric Backdrop (anchored to official studio banner) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!bannerError && (
          <img
            src={STATION_CONFIG.BANNER_ARTWORK_URL}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="h-full w-full object-cover object-center opacity-20 scale-105 blur-[2px]"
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

      {/* Share Clipboard Toast */}
      <ShareToast visible={!!toastMessage} message={toastMessage || ''} />

      {/* 1. Compact Top Header */}
      <header className="relative z-20 shrink-0 border-b border-white/[0.08] bg-[#0b0d14]/75 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Station Logo + Dual-Tone Brand Name */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-[#d4a96a]/60 bg-[#131724]">
              {!logoError ? (
                <img
                  src={STATION_CONFIG.LOGO_ARTWORK_URL}
                  alt={`${STATION_CONFIG.STATION_NAME} official logo`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#d4a96a]">
                  RS
                </div>
              )}
            </div>

            <span className="font-display text-xl sm:text-2xl font-bold tracking-wider uppercase whitespace-nowrap shrink-0 leading-none">
              <span className="text-[#ff8c42]">RETRO</span>
              <span className="text-[#38bdf8]">STEREO</span>
            </span>
          </div>

          {/* Right Action: Frictionless Share */}
          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share RetroStereo station link"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-100 hover:bg-white/[0.1] active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
          >
            <Share2 className="h-4 w-4 text-[#38bdf8]" />
            <span>Share</span>
          </button>
        </div>
      </header>

      {/* 2. Centerpiece Responsive Stage (Locks cleanly inside remaining 100dvh) */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-4 sm:px-6 py-2">
        <div className="w-full max-w-6xl lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Desktop Studio Showcase Column (Hidden on compact mobile phones to preserve 100dvh focus) */}
          <section className="hidden lg:flex lg:col-span-6 flex-col justify-center gap-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121624]/80 shadow-2xl">
              {!bannerError ? (
                <img
                  src={STATION_CONFIG.BANNER_ARTWORK_URL}
                  alt="RetroStereo On Air Studio Console — 60s 70s 80s 90s 2000s"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#1b1f30] to-[#0d1019] flex items-center justify-center">
                  <span className="font-display text-4xl font-bold tracking-widest">
                    <span className="text-[#ff8c42]">RETRO</span>
                    <span className="text-[#38bdf8]">STEREO</span>
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl xl:text-4xl font-bold tracking-wide uppercase text-white [text-wrap:balance]">
                No Commercials. Pure Classics.
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-lg">
                Non-stop English &amp; Spanish hits spanning the 60s, 70s, 80s, 90s, and 2000s.
                Built for instant listening from any link.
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

          {/* Primary Interactive Player Console (Full focus on mobile, Right column on desktop) */}
          <section
            aria-label="Live Radio Player"
            className="lg:col-span-6 flex flex-col items-center justify-center gap-3 sm:gap-5 text-center"
          >
            {/* Mobile Compact Brand Banner / Tagline Line */}
            <div className="flex flex-col items-center gap-1 lg:hidden">
              <p className="text-xs sm:text-sm font-medium text-[#d4a96a] tracking-wide">
                {STATION_CONFIG.TAGLINE}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400">{STATION_CONFIG.ERAS}</p>
            </div>

            {/* Centerpiece Circular Play/Pause Button */}
            <PlayButton
              status={effectiveStatus}
              onToggle={() => {
                if (effectiveStatus === 'idle' || effectiveStatus === 'error') {
                  void refreshMetadata();
                }
                if (isCastSessionActive) {
                  toggleCastPlayPause();
                } else {
                  togglePlay();
                }
              }}
            />

            {/* Studio Status & Equalizer Readout */}
            <div className="flex flex-col items-center gap-2">
              <EqualizerBars active={isPlaying} />

              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium min-h-[20px]">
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
            <div className="w-full max-w-sm sm:max-w-md border-t border-white/[0.08] pt-3.5 px-2">
              <div className="flex items-center justify-center gap-3.5">
                {!metadata.isLiveFallback && metadata.artwork && !trackArtError && (
                  <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#131724] shadow-lg">
                    <img
                      src={metadata.artwork}
                      alt={`${metadata.title} album cover`}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setTrackArtError(true)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className={`min-w-0 ${!metadata.isLiveFallback && metadata.artwork && !trackArtError ? 'text-left' : 'text-center'}`}>
                  <p className="text-[11px] font-medium text-slate-400 tracking-wide">
                    {metadata.isLiveFallback ? 'Station Feed' : 'Now Playing'}
                  </p>
                  <h2
                    className="mt-0.5 text-xl sm:text-2xl font-semibold text-white truncate"
                    title={metadata.title}
                  >
                    {metadata.title}
                  </h2>
                  <p
                    className={`mt-0.5 text-sm sm:text-base font-medium truncate ${
                      metadata.isLiveFallback ? 'text-slate-300' : 'text-[#d4a96a]'
                    }`}
                    title={metadata.artist}
                  >
                    {metadata.artist}
                  </p>
                </div>
              </div>
            </div>

            {/* Wide Volume Bar + Separated Speaker Cast Row */}
            <div className="flex w-full max-w-xs sm:max-w-sm flex-col items-center gap-3.5 pt-1">
              <div className="flex w-full items-center gap-3 px-2">
                <button
                  type="button"
                  onClick={isCastSessionActive ? toggleCastMute : toggleMute}
                  aria-label={effectiveIsMuted || effectiveVolume === 0 ? 'Unmute audio' : 'Mute audio'}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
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
                  onChange={(e) => {
                    const nextVal = parseFloat(e.target.value);
                    if (isCastSessionActive) {
                      changeCastVolume(nextVal);
                    } else {
                      changeVolume(nextVal);
                    }
                  }}
                  aria-label="Volume"
                  className="h-2 w-full flex-1 cursor-pointer accent-[#ff8c42] bg-white/15 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => void handleCastAction()}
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
                  className={`flex min-h-[44px] max-w-[260px] items-center justify-center gap-2 rounded-xl border px-4 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8] ${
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
                  <span className="text-xs font-medium truncate">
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
          </section>
        </div>
      </main>

      {/* 3. Subtle Dismissible "Add to Home Screen" Bottom Helper (Strict <= 15% height cap) */}
      <footer className="relative z-20 shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
        {showInstallHelper ? (
          <div className="mx-auto flex max-w-xl items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#131724]/90 backdrop-blur-md pl-3.5 pr-1.5 py-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => void handleInstallAction()}
              className="flex flex-1 min-h-[44px] items-center gap-2.5 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#38bdf8] rounded-xl"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#ff7a2f]/20 to-[#38bdf8]/20 border border-white/10 text-[#38bdf8]">
                <Download className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs sm:text-sm font-semibold text-white truncate group-hover:text-[#38bdf8] transition-colors">
                  {canPromptNative ? 'Install RetroStereo App' : 'Add to Home Screen'}
                </span>
                <span className="block text-[11px] text-slate-400 truncate">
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
              onClick={handleDismissBanner}
              aria-label="Dismiss Add to Home Screen helper"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-6xl items-center justify-center py-1 text-[11px] text-slate-500">
            <span>{STATION_CONFIG.STATION_NAME}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{STATION_CONFIG.ERAS}</span>
          </div>
        )}
      </footer>

      {/* Guided iPhone / Android Install Instructions Sheet */}
      <InstallSheet
        isOpen={isInstallSheetOpen}
        onClose={() => setIsInstallSheetOpen(false)}
        platform={platform}
        isInAppBrowser={isInAppBrowser}
        canPromptNative={canPromptNative}
        onNativeInstall={promptNativeInstall}
      />

      {/* Smart Speaker / Cast Fallback Guide Sheet */}
      <CastSheet
        isOpen={isCastSheetOpen}
        onClose={() => setIsCastSheetOpen(false)}
        platform={platform}
        isInAppBrowser={isInAppBrowser}
      />
    </div>
  );
}

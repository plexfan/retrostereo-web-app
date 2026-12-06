import React, {useCallback, useEffect, useState} from 'react';
import {AboutSheet} from './components/AboutSheet';
import {CastSheet} from './components/CastSheet';
import {InstallSheet} from './components/InstallSheet';
import {LandingPage} from './components/LandingPage';
import {MobilePlayerView} from './components/MobilePlayerView';
import type {PlayerConsoleProps} from './components/PlayerConsole';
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

  const [preferCompactView, setPreferCompactView] = useState<boolean | null>(null);
  const [isAboutSheetOpen, setIsAboutSheetOpen] = useState(false);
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
    const shareUrl = STATION_CONFIG.SHARE_URL || STATION_CONFIG.CANONICAL_URL;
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

  const handleCopyCanonicalUrl = useCallback(() => {
    void copyUrlFallback(STATION_CONFIG.CANONICAL_URL);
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

  const handlePlayToggle = useCallback(() => {
    if (effectiveStatus === 'idle' || effectiveStatus === 'error') {
      void refreshMetadata();
    }
    if (isCastSessionActive) {
      toggleCastPlayPause();
    } else {
      togglePlay();
    }
  }, [effectiveStatus, isCastSessionActive, refreshMetadata, toggleCastPlayPause, togglePlay]);

  const handleVolumeChange = useCallback(
    (nextVal: number) => {
      if (isCastSessionActive) {
        changeCastVolume(nextVal);
      } else {
        changeVolume(nextVal);
      }
    },
    [changeCastVolume, changeVolume, isCastSessionActive],
  );

  const playerProps: PlayerConsoleProps = {
    effectiveStatus,
    statusText,
    isPlaying,
    isConnecting,
    isError,
    metadata,
    trackArtError,
    onTrackArtError: () => setTrackArtError(true),
    effectiveVolume,
    effectiveIsMuted,
    onVolumeChange: handleVolumeChange,
    onToggleMute: isCastSessionActive ? toggleCastMute : toggleMute,
    isCastSessionActive,
    effectiveIsCasting,
    onPlayToggle: handlePlayToggle,
    onCastAction: () => void handleCastAction(),
    isOnline,
  };

  const showMobileApp = preferCompactView ?? isInstalled;
  const showInstallHelper = !isInstalled && !isBannerDismissed;

  return (
    <>
      {/* Persistent HTML5 Audio Stream Engine (stays mounted across Landing & Compact App views) */}
      <audio ref={audioRef} preload="none" playsInline x-webkit-airplay="allow" />

      {/* Share / Copy Clipboard Toast */}
      <ShareToast visible={!!toastMessage} message={toastMessage || ''} />

      {showMobileApp ? (
        <MobilePlayerView
          playerProps={playerProps}
          logoError={logoError}
          bannerError={bannerError}
          onLogoError={() => setLogoError(true)}
          onBannerError={() => setBannerError(true)}
          onShare={() => void handleShare()}
          showInstallHelper={showInstallHelper}
          canPromptNative={canPromptNative}
          platform={platform}
          onInstallAction={() => void handleInstallAction()}
          onDismissBanner={handleDismissBanner}
          onOpenAbout={() => setIsAboutSheetOpen(true)}
          onSwitchToLanding={() => {
            setPreferCompactView(false);
            window.scrollTo({top: 0});
          }}
        />
      ) : (
        <LandingPage
          playerProps={playerProps}
          logoError={logoError}
          bannerError={bannerError}
          onLogoError={() => setLogoError(true)}
          onBannerError={() => setBannerError(true)}
          onShare={() => void handleShare()}
          onCopyUrl={handleCopyCanonicalUrl}
          onInstallAction={() => void handleInstallAction()}
          onOpenCastGuide={() => setIsCastSheetOpen(true)}
          onOpenAbout={() => setIsAboutSheetOpen(true)}
          onOpenCompactMode={() => {
            setPreferCompactView(true);
            window.scrollTo({top: 0});
          }}
          canPromptNative={canPromptNative}
          isInstalled={isInstalled}
          platform={platform}
        />
      )}

      {/* About RetroStereo Modal */}
      <AboutSheet
        isOpen={isAboutSheetOpen}
        onClose={() => setIsAboutSheetOpen(false)}
        logoError={logoError}
        onLogoError={() => setLogoError(true)}
      />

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
    </>
  );
}

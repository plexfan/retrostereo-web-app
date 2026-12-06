import {useCallback, useEffect, useRef, useState} from 'react';
import {STATION_CONFIG} from '../config/stationConfig';
import type {TrackMetadata} from './useTrackMetadata';

export type PlayerStatus = 'idle' | 'connecting' | 'playing' | 'error';

interface CastableAudioElement extends HTMLAudioElement {
  webkitShowPlaybackTargetPicker?: () => void;
  webkitCurrentPlaybackTargetIsWireless?: boolean;
}

const CONNECT_TIMEOUT_MS = 15_000;

function buildLiveStreamUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return '';
  const separator = trimmed.includes('?') ? '&' : '?';
  return `${trimmed}${separator}_t=${Date.now()}`;
}

export function useRadioPlayer(metadata: TrackMetadata) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const statusRef = useRef<PlayerStatus>('idle');

  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isCasting, setIsCasting] = useState<boolean>(false);

  const updateStatus = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const clearConnectTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearConnectTimeout();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setErrorMessage(null);
    updateStatus('idle');
  }, [clearConnectTimeout, updateStatus]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    const liveUrl = buildLiveStreamUrl(STATION_CONFIG.STREAM_URL);

    if (!audio || !liveUrl) {
      setErrorMessage('Stream URL is not configured.');
      updateStatus('error');
      return;
    }

    clearConnectTimeout();
    setErrorMessage(null);
    updateStatus('connecting');

    timeoutRef.current = window.setTimeout(() => {
      if (statusRef.current === 'connecting') {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        setErrorMessage('Connection timed out. Tap to retry.');
        updateStatus('error');
      }
    }, CONNECT_TIMEOUT_MS);

    try {
      audio.src = liveUrl;
      audio.load();
      await audio.play();
    } catch (err) {
      clearConnectTimeout();
      // Ignore abort errors triggered by a rapid user stop/pause
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorMessage('Unable to connect to stream. Tap to retry.');
      updateStatus('error');
    }
  }, [clearConnectTimeout, updateStatus]);

  const togglePlay = useCallback(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'connecting') {
      stop();
    } else {
      void play();
    }
  }, [play, stop]);

  const changeVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      audioRef.current.muted = clamped === 0;
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  /**
   * Prompts native AirPlay (Safari/iOS) or Remote Playback / Cast (Chrome/Android)
   * to broadcast audio to a nearby smart speaker or device.
   * Returns 'fallback' when the current browser/WebView does not expose native casting.
   */
  const triggerCast = useCallback(async (): Promise<'prompted' | 'fallback'> => {
    const audio = audioRef.current as CastableAudioElement | null;
    if (!audio) return 'fallback';

    // Ensure a live stream URL is attached so remote devices receive the stream
    if (!audio.getAttribute('src')) {
      void play();
    }

    // 1. Apple AirPlay picker (iOS Safari & macOS Safari)
    if (typeof audio.webkitShowPlaybackTargetPicker === 'function') {
      try {
        audio.webkitShowPlaybackTargetPicker();
        return 'prompted';
      } catch {
        return 'fallback';
      }
    }

    // 2. W3C Remote Playback API (Chrome / Android / Edge Chromecast & smart speakers)
    if (audio.remote && typeof audio.remote.prompt === 'function') {
      try {
        await audio.remote.prompt();
        return 'prompted';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // User closed the native cast picker manually
          return 'prompted';
        }
        return 'fallback';
      }
    }

    return 'fallback';
  }, [play]);

  // Wire <audio> lifecycle events
  useEffect(() => {
    const audio = audioRef.current as CastableAudioElement | null;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = isMuted;

    const handlePlaying = () => {
      clearConnectTimeout();
      setErrorMessage(null);
      updateStatus('playing');
    };

    const handleWaiting = () => {
      if (statusRef.current === 'playing') {
        updateStatus('connecting');
      }
    };

    const handlePause = () => {
      clearConnectTimeout();
      if (statusRef.current !== 'error') {
        updateStatus('idle');
      }
    };

    const handleError = () => {
      clearConnectTimeout();
      // Only raise error if we actually had a stream source attached
      if (audio.getAttribute('src')) {
        setErrorMessage('Stream interrupted. Tap to retry.');
        updateStatus('error');
      }
    };

    const handleWirelessTargetChange = () => {
      setIsCasting(Boolean(audio.webkitCurrentPlaybackTargetIsWireless));
    };

    const handleRemoteConnect = () => setIsCasting(true);
    const handleRemoteDisconnect = () => setIsCasting(false);

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('stalled', handleWaiting);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);
    audio.addEventListener(
      'webkitcurrentplaybacktargetiswirelesschanged',
      handleWirelessTargetChange,
    );

    const remote = audio.remote;
    if (remote) {
      if (remote.state === 'connected') {
        setIsCasting(true);
      }
      remote.addEventListener('connect', handleRemoteConnect);
      remote.addEventListener('disconnect', handleRemoteDisconnect);
    }

    return () => {
      clearConnectTimeout();
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('stalled', handleWaiting);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener(
        'webkitcurrentplaybacktargetiswirelesschanged',
        handleWirelessTargetChange,
      );
      if (remote) {
        remote.removeEventListener('connect', handleRemoteConnect);
        remote.removeEventListener('disconnect', handleRemoteDisconnect);
      }
    };
  }, [clearConnectTimeout, isMuted, updateStatus, volume]);

  // Lock Screen Controls (MediaSession API)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const artworkList: MediaImage[] = [];

    if (metadata.artwork) {
      artworkList.push(
        {
          src: metadata.artwork,
          sizes: '600x600',
          type: 'image/jpeg',
        },
        {
          src: metadata.artwork,
          sizes: '512x512',
          type: 'image/jpeg',
        },
      );
    }

    artworkList.push(
      {
        src: `${origin}/pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: `${origin}/pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: `${origin}${STATION_CONFIG.LOGO_ARTWORK_URL}`,
        sizes: '512x512',
        type: 'image/jpeg',
      },
    );

    navigator.mediaSession.metadata = new MediaMetadata({
      title: metadata.title,
      artist: metadata.artist,
      album: STATION_CONFIG.STATION_NAME,
      artwork: artworkList,
    });
  }, [metadata]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    navigator.mediaSession.playbackState =
      status === 'playing' || status === 'connecting' ? 'playing' : 'paused';
  }, [status]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    const session = navigator.mediaSession;
    try {
      session.setActionHandler('play', () => {
        void play();
      });
      session.setActionHandler('pause', () => {
        stop();
      });
      session.setActionHandler('stop', () => {
        stop();
      });
    } catch {
      // Some older browsers partially implement MediaSession action handlers
    }

    return () => {
      try {
        session.setActionHandler('play', null);
        session.setActionHandler('pause', null);
        session.setActionHandler('stop', null);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [play, stop]);

  return {
    audioRef,
    status,
    errorMessage,
    volume,
    isMuted,
    isCasting,
    play,
    stop,
    togglePlay,
    changeVolume,
    toggleMute,
    triggerCast,
  };
}

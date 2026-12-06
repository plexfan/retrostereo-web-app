import {useCallback, useEffect, useRef, useState} from 'react';
import {STATION_CONFIG} from '../config/stationConfig';
import type {TrackMetadata} from './useTrackMetadata';

interface CastImage {
  url: string;
}

interface MusicTrackMediaMetadata {
  title: string;
  artist: string;
  albumName: string;
  images: CastImage[];
}

interface CastMediaInfo {
  streamType: string;
  metadata: MusicTrackMediaMetadata;
}

interface CastLoadRequest {
  autoplay: boolean;
}

interface CastMediaSession {
  playerState?: string;
}

interface CastSessionLike {
  getCastDevice: () => {friendlyName?: string} | null;
  getMediaSession: () => CastMediaSession | null;
  loadMedia: (request: CastLoadRequest) => Promise<void>;
  sendMessage: (namespace: string, message: unknown) => Promise<void>;
  endSession: (stopCasting: boolean) => void;
}

interface CastSessionStateEvent {
  sessionState: string;
  session?: CastSessionLike;
}

interface CastContextLike {
  setOptions: (options: {receiverApplicationId: string; autoJoinPolicy: string}) => void;
  addEventListener: (
    type: string,
    listener: (event: CastSessionStateEvent) => void,
  ) => void;
  removeEventListener: (
    type: string,
    listener: (event: CastSessionStateEvent) => void,
  ) => void;
  getCurrentSession: () => CastSessionLike | null;
  requestSession: () => Promise<void>;
  endCurrentSession?: (stopCasting: boolean) => void;
}

interface RemotePlayerLike {
  isConnected: boolean;
  isPaused: boolean;
  isMediaLoaded: boolean;
  isMuted: boolean;
  volumeLevel: number;
  playerState: string;
}

interface RemotePlayerControllerLike {
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
  playOrPause: () => void;
  muteOrUnmute: () => void;
  setVolumeLevel: () => void;
  stop: () => void;
}

interface CastFrameworkNamespace {
  CastContext: {getInstance: () => CastContextLike};
  CastContextEventType: {SESSION_STATE_CHANGED: string};
  SessionState: {
    SESSION_STARTED: string;
    SESSION_RESUMED: string;
    SESSION_ENDED: string;
  };
  RemotePlayer: new () => RemotePlayerLike;
  RemotePlayerController: new (player: RemotePlayerLike) => RemotePlayerControllerLike;
  RemotePlayerEventType: {
    IS_CONNECTED_CHANGED: string;
    IS_PAUSED_CHANGED: string;
    PLAYER_STATE_CHANGED: string;
    VOLUME_LEVEL_CHANGED: string;
    IS_MUTED_CHANGED: string;
  };
}

interface ChromeCastNamespace {
  AutoJoinPolicy: {ORIGIN_SCOPED: string};
  Image: new (url: string) => CastImage;
  media: {
    DEFAULT_MEDIA_RECEIVER_APP_ID: string;
    StreamType: {LIVE: string};
    MediaInfo: new (contentId: string, contentType: string) => CastMediaInfo;
    MusicTrackMediaMetadata: new () => MusicTrackMediaMetadata;
    LoadRequest: new (mediaInfo: CastMediaInfo) => CastLoadRequest;
  };
}

declare global {
  interface Window {
    __gcastAvailable?: boolean;
    cast?: {framework?: CastFrameworkNamespace};
    chrome?: {cast?: ChromeCastNamespace};
  }
}

const CUSTOM_METADATA_NAMESPACE = 'urn:x-cast:com.retrostereo.metadata';

export function useGoogleCast(metadata: TrackMetadata, onSessionStarted?: () => void) {
  const [isCastSdkReady, setIsCastSdkReady] = useState(false);
  const [isCastSessionActive, setIsCastSessionActive] = useState(false);
  const [isCastPlaying, setIsCastPlaying] = useState(false);
  const [isCastBuffering, setIsCastBuffering] = useState(false);
  const [castDeviceName, setCastDeviceName] = useState<string | null>(null);
  const [castVolume, setCastVolume] = useState<number>(1);
  const [isCastMuted, setIsCastMuted] = useState<boolean>(false);

  const metadataRef = useRef(metadata);
  metadataRef.current = metadata;

  const onSessionStartedRef = useRef(onSessionStarted);
  onSessionStartedRef.current = onSessionStarted;

  const remotePlayerRef = useRef<RemotePlayerLike | null>(null);
  const remoteControllerRef = useRef<RemotePlayerControllerLike | null>(null);
  const initializedRef = useRef(false);

  const buildAbsoluteArtworkUrls = useCallback((trackArtwork?: string): string[] => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const urls: string[] = [];
    if (trackArtwork) {
      urls.push(trackArtwork);
    }
    urls.push(`${origin}/pwa-512x512.png`);
    if (STATION_CONFIG.LOGO_ARTWORK_URL) {
      urls.push(`${origin}${STATION_CONFIG.LOGO_ARTWORK_URL}`);
    }
    return urls;
  }, []);

  const loadStreamIntoSession = useCallback(
    async (session: CastSessionLike) => {
      const chromeCast = window.chrome?.cast;
      if (!chromeCast?.media) return;

      const streamUrl = STATION_CONFIG.STREAM_URL.trim();
      if (!streamUrl) return;

      const currentMeta = metadataRef.current;
      const mediaInfo = new chromeCast.media.MediaInfo(streamUrl, 'audio/mpeg');
      mediaInfo.streamType = chromeCast.media.StreamType.LIVE;

      const trackMeta = new chromeCast.media.MusicTrackMediaMetadata();
      trackMeta.title = currentMeta.title || STATION_CONFIG.STATION_NAME;
      trackMeta.artist = currentMeta.artist || STATION_CONFIG.TAGLINE;
      trackMeta.albumName = STATION_CONFIG.STATION_NAME;
      trackMeta.images = buildAbsoluteArtworkUrls(currentMeta.artwork).map(
        (imgUrl) => new chromeCast.Image(imgUrl),
      );

      mediaInfo.metadata = trackMeta;

      const request = new chromeCast.media.LoadRequest(mediaInfo);
      request.autoplay = true;

      try {
        setIsCastBuffering(true);
        await session.loadMedia(request);
        setIsCastPlaying(true);
      } catch {
        setIsCastPlaying(false);
      } finally {
        setIsCastBuffering(false);
      }
    },
    [buildAbsoluteArtworkUrls],
  );

  useEffect(() => {
    let cleanupListeners: (() => void) | undefined;

    const initializeCast = () => {
      if (initializedRef.current) return;
      const framework = window.cast?.framework;
      const chromeCast = window.chrome?.cast;
      if (!framework || !chromeCast?.media) return;

      initializedRef.current = true;
      const castContext = framework.CastContext.getInstance();
      const receiverId =
        STATION_CONFIG.CAST_RECEIVER_APP_ID.trim() ||
        chromeCast.media.DEFAULT_MEDIA_RECEIVER_APP_ID;

      castContext.setOptions({
        receiverApplicationId: receiverId,
        autoJoinPolicy: chromeCast.AutoJoinPolicy.ORIGIN_SCOPED,
      });

      const player = new framework.RemotePlayer();
      const controller = new framework.RemotePlayerController(player);
      remotePlayerRef.current = player;
      remoteControllerRef.current = controller;

      const syncPlayerState = () => {
        setIsCastPlaying(
          player.isConnected && player.isMediaLoaded && !player.isPaused,
        );
        setIsCastBuffering(
          player.isConnected && player.playerState === 'BUFFERING',
        );
        setCastVolume(typeof player.volumeLevel === 'number' ? player.volumeLevel : 1);
        setIsCastMuted(Boolean(player.isMuted));
      };

      const handleSessionState = (event: CastSessionStateEvent) => {
        const {SessionState} = framework;
        if (
          event.sessionState === SessionState.SESSION_STARTED ||
          event.sessionState === SessionState.SESSION_RESUMED
        ) {
          const activeSession = event.session || castContext.getCurrentSession();
          setIsCastSessionActive(true);
          setCastDeviceName(activeSession?.getCastDevice()?.friendlyName || null);

          if (event.sessionState === SessionState.SESSION_STARTED && activeSession) {
            onSessionStartedRef.current?.();
            void loadStreamIntoSession(activeSession);
          } else if (activeSession && !activeSession.getMediaSession()) {
            void loadStreamIntoSession(activeSession);
          }
          syncPlayerState();
        } else if (event.sessionState === SessionState.SESSION_ENDED) {
          setIsCastSessionActive(false);
          setIsCastPlaying(false);
          setIsCastBuffering(false);
          setCastDeviceName(null);
        }
      };

      castContext.addEventListener(
        framework.CastContextEventType.SESSION_STATE_CHANGED,
        handleSessionState,
      );

      controller.addEventListener(
        framework.RemotePlayerEventType.IS_CONNECTED_CHANGED,
        syncPlayerState,
      );
      controller.addEventListener(
        framework.RemotePlayerEventType.IS_PAUSED_CHANGED,
        syncPlayerState,
      );
      controller.addEventListener(
        framework.RemotePlayerEventType.PLAYER_STATE_CHANGED,
        syncPlayerState,
      );
      controller.addEventListener(
        framework.RemotePlayerEventType.VOLUME_LEVEL_CHANGED,
        syncPlayerState,
      );
      controller.addEventListener(
        framework.RemotePlayerEventType.IS_MUTED_CHANGED,
        syncPlayerState,
      );

      // Re-attach if a Cast session is already active (e.g. reload)
      const existing = castContext.getCurrentSession();
      if (existing) {
        setIsCastSessionActive(true);
        setCastDeviceName(existing.getCastDevice()?.friendlyName || null);
        syncPlayerState();
      }

      setIsCastSdkReady(true);

      cleanupListeners = () => {
        castContext.removeEventListener(
          framework.CastContextEventType.SESSION_STATE_CHANGED,
          handleSessionState,
        );
        controller.removeEventListener(
          framework.RemotePlayerEventType.IS_CONNECTED_CHANGED,
          syncPlayerState,
        );
        controller.removeEventListener(
          framework.RemotePlayerEventType.IS_PAUSED_CHANGED,
          syncPlayerState,
        );
        controller.removeEventListener(
          framework.RemotePlayerEventType.PLAYER_STATE_CHANGED,
          syncPlayerState,
        );
        controller.removeEventListener(
          framework.RemotePlayerEventType.VOLUME_LEVEL_CHANGED,
          syncPlayerState,
        );
        controller.removeEventListener(
          framework.RemotePlayerEventType.IS_MUTED_CHANGED,
          syncPlayerState,
        );
      };
    };

    if (window.__gcastAvailable) {
      initializeCast();
    }

    const handleAvailable = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (customEvent.detail) {
        initializeCast();
      }
    };

    window.addEventListener('gcast-api-available', handleAvailable);
    return () => {
      window.removeEventListener('gcast-api-available', handleAvailable);
      cleanupListeners?.();
    };
  }, [loadStreamIntoSession]);

  // If a Custom Cast Receiver App ID is configured, push live track updates over custom namespace
  useEffect(() => {
    if (!isCastSessionActive || !STATION_CONFIG.CAST_RECEIVER_APP_ID.trim()) {
      return;
    }

    const framework = window.cast?.framework;
    const session = framework?.CastContext.getInstance().getCurrentSession();
    if (!session) return;

    void session
      .sendMessage(CUSTOM_METADATA_NAMESPACE, {
        title: metadata.title,
        artist: metadata.artist,
        albumName: STATION_CONFIG.STATION_NAME,
        artwork: buildAbsoluteArtworkUrls(metadata.artwork)[0],
      })
      .catch(() => {
        // Ignore transient message errors when receiver isn't listening on custom namespace
      });
  }, [buildAbsoluteArtworkUrls, isCastSessionActive, metadata]);

  const requestCastSession = useCallback(async (): Promise<'prompted' | 'unavailable'> => {
    const framework = window.cast?.framework;
    if (!isCastSdkReady || !framework) {
      return 'unavailable';
    }

    try {
      const castContext = framework.CastContext.getInstance();
      await castContext.requestSession();
      return 'prompted';
    } catch (err) {
      if (err === 'cancel' || (err instanceof Error && err.message === 'cancel')) {
        return 'prompted';
      }
      return 'unavailable';
    }
  }, [isCastSdkReady]);

  const toggleCastPlayPause = useCallback(() => {
    const controller = remoteControllerRef.current;
    const player = remotePlayerRef.current;
    const framework = window.cast?.framework;

    if (player && controller && player.isMediaLoaded) {
      controller.playOrPause();
      return;
    }

    const session = framework?.CastContext.getInstance().getCurrentSession();
    if (session) {
      void loadStreamIntoSession(session);
    }
  }, [loadStreamIntoSession]);

  const changeCastVolume = useCallback((nextVolume: number) => {
    const player = remotePlayerRef.current;
    const controller = remoteControllerRef.current;
    if (!player || !controller) return;
    const clamped = Math.max(0, Math.min(1, nextVolume));
    player.volumeLevel = clamped;
    controller.setVolumeLevel();
    setCastVolume(clamped);
  }, []);

  const toggleCastMute = useCallback(() => {
    const controller = remoteControllerRef.current;
    if (!controller) return;
    controller.muteOrUnmute();
  }, []);

  const stopCastSession = useCallback(() => {
    const framework = window.cast?.framework;
    const castContext = framework?.CastContext.getInstance();
    const session = castContext?.getCurrentSession();

    try {
      if (session) {
        session.endSession(true);
      } else if (castContext?.endCurrentSession) {
        castContext.endCurrentSession(true);
      }
    } catch {
      // Ignore Cast SDK teardown errors
    }

    setIsCastSessionActive(false);
    setIsCastPlaying(false);
    setIsCastBuffering(false);
    setCastDeviceName(null);
  }, []);

  return {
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
  };
}

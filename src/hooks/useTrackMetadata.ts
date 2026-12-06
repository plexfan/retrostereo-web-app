import {useCallback, useEffect, useState} from 'react';
import {STATION_CONFIG} from '../config/stationConfig';

export interface TrackMetadata {
  title: string;
  artist: string;
  artwork?: string;
  isLiveFallback: boolean;
}

const FALLBACK_METADATA: TrackMetadata = {
  title: 'Live Broadcast',
  artist: STATION_CONFIG.TAGLINE,
  isLiveFallback: true,
};

function splitCombinedTitle(raw: string): {title: string; artist: string} {
  const cleaned = raw.trim();
  if (!cleaned) {
    return {title: FALLBACK_METADATA.title, artist: FALLBACK_METADATA.artist};
  }

  // Standard Icecast / SHOUTcast format: "Artist - Song Title"
  const separatorIndex = cleaned.indexOf(' - ');
  if (separatorIndex > 0) {
    const artist = cleaned.slice(0, separatorIndex).trim();
    const title = cleaned.slice(separatorIndex + 3).trim();
    if (title && artist) {
      return {title, artist};
    }
  }

  return {title: cleaned, artist: STATION_CONFIG.STATION_NAME};
}

function parseMetadataPayload(data: unknown): TrackMetadata | null {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const record = data as Record<string, unknown>;

  // 1. AzuraCast (/api/nowplaying/<station>)
  const nowPlaying = record.now_playing as Record<string, unknown> | undefined;
  if (nowPlaying && typeof nowPlaying.song === 'object' && nowPlaying.song !== null) {
    const song = nowPlaying.song as Record<string, unknown>;
    const title = typeof song.title === 'string' ? song.title.trim() : '';
    const artist = typeof song.artist === 'string' ? song.artist.trim() : '';
    const artwork = typeof song.art === 'string' && song.art.trim() ? song.art.trim() : undefined;
    if (title) {
      return {
        title,
        artist: artist || STATION_CONFIG.STATION_NAME,
        artwork,
        isLiveFallback: false,
      };
    }
  }

  // 2. Icecast v2 (/status-json.xsl)
  const icestats = record.icestats as Record<string, unknown> | undefined;
  if (icestats && icestats.source) {
    const source = Array.isArray(icestats.source) ? icestats.source[0] : icestats.source;
    if (source && typeof source === 'object') {
      const srcObj = source as Record<string, unknown>;
      const rawTitle =
        (typeof srcObj.title === 'string' && srcObj.title) ||
        (typeof srcObj.yp_currently_playing === 'string' && srcObj.yp_currently_playing) ||
        '';
      const trimmedTitle = rawTitle.trim();
      if (trimmedTitle && !['updinfo', 'unknown', 'none', 'null'].includes(trimmedTitle.toLowerCase())) {
        const parsed = splitCombinedTitle(trimmedTitle);
        return {...parsed, isLiveFallback: false};
      }
    }
  }

  // 3. SHOUTcast v2 (/stats?json=1)
  if (typeof record.songtitle === 'string' && record.songtitle.trim()) {
    const parsed = splitCombinedTitle(record.songtitle);
    return {...parsed, isLiveFallback: false};
  }

  // 4. Generic JSON ({ title, artist } or { song, artist } or { track })
  const directTitle =
    (typeof record.title === 'string' && record.title.trim()) ||
    (typeof record.song === 'string' && record.song.trim()) ||
    (typeof record.track === 'string' && record.track.trim()) ||
    '';

  if (directTitle) {
    const directArtist = typeof record.artist === 'string' ? record.artist.trim() : '';
    if (directArtist) {
      return {
        title: directTitle,
        artist: directArtist,
        isLiveFallback: false,
      };
    }
    const parsed = splitCombinedTitle(directTitle);
    return {...parsed, isLiveFallback: false};
  }

  return null;
}

const artworkCache = new Map<string, string | undefined>();

async function lookupAlbumArtwork(artist: string, title: string): Promise<string | undefined> {
  const cleanTitle = title.trim();
  const cleanArtist = artist.trim();
  if (!cleanTitle || cleanTitle === 'Live Broadcast') {
    return undefined;
  }

  const query =
    cleanArtist && cleanArtist !== STATION_CONFIG.STATION_NAME
      ? `${cleanArtist} ${cleanTitle}`
      : cleanTitle;
  const cacheKey = query.toLowerCase();

  if (artworkCache.has(cacheKey)) {
    return artworkCache.get(cacheKey);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2500);

  try {
    const searchUrl = new URL('https://itunes.apple.com/search');
    searchUrl.searchParams.set('term', query);
    searchUrl.searchParams.set('media', 'music');
    searchUrl.searchParams.set('entity', 'song');
    searchUrl.searchParams.set('limit', '1');

    const response = await fetch(searchUrl.toString(), {
      method: 'GET',
      mode: 'cors',
      signal: controller.signal,
    });

    if (!response.ok) {
      artworkCache.set(cacheKey, undefined);
      return undefined;
    }

    const data = (await response.json()) as {
      results?: Array<{artworkUrl100?: string}>;
    };
    const rawArt = data.results?.[0]?.artworkUrl100;
    const highResArt = rawArt
      ? rawArt.replace('100x100bb', '600x600bb')
      : undefined;

    artworkCache.set(cacheKey, highResArt);
    return highResArt;
  } catch {
    return undefined;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function useTrackMetadata(isOnline: boolean) {
  const [metadata, setMetadata] = useState<TrackMetadata>(FALLBACK_METADATA);

  const fetchMetadata = useCallback(async () => {
    const endpoint = STATION_CONFIG.METADATA_URL.trim();
    if (!endpoint || !isOnline) {
      setMetadata(FALLBACK_METADATA);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2500);

    try {
      const url = new URL(endpoint, window.location.origin);
      url.searchParams.set('_ts', String(Date.now()));

      const response = await fetch(url.toString(), {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (!response.ok) {
        setMetadata(FALLBACK_METADATA);
        return;
      }

      const json: unknown = await response.json();
      const parsed = parseMetadataPayload(json);
      if (!parsed) {
        setMetadata(FALLBACK_METADATA);
        return;
      }

      if (!parsed.artwork && !parsed.isLiveFallback) {
        const fetchedArt = await lookupAlbumArtwork(parsed.artist, parsed.title);
        setMetadata({...parsed, artwork: fetchedArt});
      } else {
        setMetadata(parsed);
      }
    } catch {
      // Gracefully fall back to "Live Broadcast" if endpoint is unreachable or blocked by CORS
      setMetadata(FALLBACK_METADATA);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, [isOnline]);

  useEffect(() => {
    void fetchMetadata();

    const intervalId = window.setInterval(() => {
      void fetchMetadata();
    }, STATION_CONFIG.METADATA_POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchMetadata();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchMetadata]);

  return {metadata, refreshMetadata: fetchMetadata};
}

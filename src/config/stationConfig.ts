/**
 * ============================================================================
 * RETROSTEREO — STATION CONFIGURATION BLOCK
 * ============================================================================
 * Edit these constants to connect your live Icecast / SHOUTcast / AzuraCast
 * audio stream, now-playing metadata endpoint, and public share link.
 * You can also override STREAM_URL, METADATA_URL, or SHARE_URL via Vite
 * environment variables (VITE_STREAM_URL, VITE_METADATA_URL, VITE_SHARE_URL).
 * ============================================================================
 */
export const STATION_CONFIG = {
  /** Direct HTTPS mount URL to your Icecast / SHOUTcast / AAC / MP3 stream */
  STREAM_URL:
    import.meta.env.VITE_STREAM_URL ||
    'https://stream.retrostereo.vip/stream',

  /**
   * Optional JSON metadata endpoint for Now Playing song & artist polling.
   * Supports Icecast (/status-json.xsl), SHOUTcast (/stats?json=1),
   * AzuraCast (/api/nowplaying/<station>), or { "title": "...", "artist": "..." }.
   * Automatically falls back to "Live Broadcast" if unavailable or CORS-blocked.
   */
  METADATA_URL:
    import.meta.env.VITE_METADATA_URL ||
    'https://stream.retrostereo.vip/status-json.xsl',

  /** Canonical public domain for RetroStereo */
  CANONICAL_URL: 'https://retrostereo.vip',

  /** Canonical station URL shared via native Share Sheet or copied to clipboard */
  SHARE_URL: import.meta.env.VITE_SHARE_URL || 'https://retrostereo.vip',

  /** Station display name shown in header, lock screen, and share messages */
  STATION_NAME: 'RetroStereo',

  /** Station tagline shown in the player and share invite message */
  TAGLINE: 'No Commercials · Non-Stop English & Spanish Hits',

  /** Full editorial station description for About section, About modal, and metadata */
  DESCRIPTION:
    'RetroStereo is a 24/7 commercial-free online radio station featuring hand-picked songs from the 1960s, 1970s, 1980s, 1990s, and 2000s in crisp, high-quality stereo sound. Streaming a bilingual blend of Latin Pop, Latin Oldies, Rock en Español, Salsa, Merengue, and Cumbia alongside Classic Rock, R&B, and Disco—curated one track at a time with zero commercials.',

  /** Era subtitle displayed beneath the brand identity */
  ERAS: '60s · 70s · 80s · 90s · 2000s',

  /** Clean genre & decade tag strip displayed in About section and About modal */
  GENRE_STRIP:
    '60s • 70s • 80s • 90s • 2000s | Classic Rock • R&B • Disco • Latin Pop • Latin Oldies • Rock en Español • Salsa • Merengue • Cumbia',

  /** How often (in milliseconds) to poll METADATA_URL (10 seconds) */
  METADATA_POLL_INTERVAL_MS: 10_000,

  /** Artwork paths used in the UI and Lock Screen MediaSession controls */
  LOGO_ARTWORK_URL: '/assets/aistudio/Circular_Logo_Retrostereo_6295ea8a.jpeg',
  BANNER_ARTWORK_URL: '/assets/aistudio/Retrosterwo_Official_Banner_414a4721.jpeg',

  /**
   * Google Cast Custom Receiver App ID (from Google Cast Developer Console).
   * Override with VITE_CAST_RECEIVER_APP_ID if needed.
   */
  CAST_RECEIVER_APP_ID: import.meta.env.VITE_CAST_RECEIVER_APP_ID || 'C035FC4B',
} as const;

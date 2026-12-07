package vip.retrostereo.car

import android.app.PendingIntent
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaLibraryService
import androidx.media3.session.MediaSession
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.TimeUnit

@OptIn(UnstableApi::class)
class RetroStereoCarService : MediaLibraryService() {

    companion object {
        private const val STREAM_URL = "https://stream.retrostereo.vip/stream"
        private const val METADATA_URL = "https://stream.retrostereo.vip/status-json.xsl"
        private const val STATION_NAME = "RetroStereo"
        private const val TAGLINE = "No Commercials · Non-Stop English & Spanish Hits"
        private const val ROOT_ID = "retrostereo_root"
        private const val MEDIA_ID_LIVE = "retrostereo_live_stream"
        private const val POLL_INTERVAL_SEC = 10L
    }

    private lateinit var exoPlayer: ExoPlayer
    private lateinit var wrappedPlayer: Player
    private var mediaLibrarySession: MediaLibrarySession? = null
    private lateinit var poller: ScheduledExecutorService
    private val mainHandler = Handler(Looper.getMainLooper())

    private val artworkBytesCache = ConcurrentHashMap<String, ByteArray>()
    private var fallbackLogoBytes: ByteArray? = null
    private var lastMetadataKey: String = ""

    @Volatile
    private var currentTrackMetadata: MediaMetadata = buildMetadata(
        title = "Live Broadcast",
        artist = TAGLINE,
        artworkBytes = null,
        artworkUri = null
    )

    override fun onCreate() {
        super.onCreate()
        fallbackLogoBytes = loadFallbackLogoBytes()
        currentTrackMetadata = buildMetadata(
            title = "Live Broadcast",
            artist = TAGLINE,
            artworkBytes = fallbackLogoBytes,
            artworkUri = null
        )

        val audioAttributes = AudioAttributes.Builder()
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .setUsage(C.USAGE_MEDIA)
            .build()

        exoPlayer = ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .build()

        // ForwardingPlayer keeps our rich metadata (including 600x600 artwork bytes) intact
        // even when raw Icecast ICY packets arrive without artwork.
        wrappedPlayer = object : ForwardingPlayer(exoPlayer) {
            override fun getMediaMetadata(): MediaMetadata = currentTrackMetadata
        }

        val sessionActivityPendingIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        mediaLibrarySession = MediaLibrarySession.Builder(
            this,
            wrappedPlayer,
            CarLibraryCallback()
        )
            .setSessionActivity(sessionActivityPendingIntent)
            .build()

        exoPlayer.addListener(object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) {
                if (isPlaying) {
                    pollNowOnce()
                }
            }
        })

        // Preload live stream item ready for instant playback
        exoPlayer.setMediaItem(buildPlayableItem(currentTrackMetadata))
        exoPlayer.prepare()

        poller = Executors.newSingleThreadScheduledExecutor()
        poller.scheduleWithFixedDelay(
            { pollIcecastAndArtwork() },
            0L,
            POLL_INTERVAL_SEC,
            TimeUnit.SECONDS
        )
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaLibrarySession? {
        return mediaLibrarySession
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        val player = mediaLibrarySession?.player
        if (player == null || !player.playWhenReady || player.mediaItemCount == 0) {
            stopSelf()
        }
    }

    override fun onDestroy() {
        if (::poller.isInitialized) {
            poller.shutdownNow()
        }
        mediaLibrarySession?.run {
            player.release()
            release()
            mediaLibrarySession = null
        }
        super.onDestroy()
    }

    private fun pollNowOnce() {
        if (::poller.isInitialized && !poller.isShutdown) {
            poller.execute { pollIcecastAndArtwork() }
        }
    }

    private fun pollIcecastAndArtwork() {
        try {
            val rawJson = httpGetText("$METADATA_URL?_ts=${System.currentTimeMillis()}", 3000)
                ?: return
            val root = JSONObject(rawJson)
            val icestats = root.optJSONObject("icestats") ?: return
            val source = icestats.optJSONObject("source")
                ?: icestats.optJSONArray("source")?.optJSONObject(0)
                ?: return

            val rawTitle = source.optString("title").ifBlank {
                source.optString("yp_currently_playing")
            }.trim()

            if (rawTitle.isBlank() ||
                rawTitle.lowercase() in setOf("updinfo", "unknown", "none", "null")
            ) {
                applyResolvedTrack("Live Broadcast", TAGLINE, null, null)
                return
            }

            val sepIndex = rawTitle.indexOf(" - ")
            val artist: String
            val title: String
            if (sepIndex > 0) {
                artist = rawTitle.substring(0, sepIndex).trim()
                title = rawTitle.substring(sepIndex + 3).trim()
            } else {
                artist = STATION_NAME
                title = rawTitle
            }

            val trackKey = "$artist||$title"
            val cachedBytes = artworkBytesCache[trackKey]
            if (cachedBytes != null) {
                applyResolvedTrack(title, artist, cachedBytes, null)
                return
            }

            val artUrl = lookupItunesArtworkUrl(artist, title)
            val artBytes = if (artUrl != null) downloadBytes(artUrl, 3500) else null
            if (artBytes != null) {
                artworkBytesCache[trackKey] = artBytes
            }

            applyResolvedTrack(
                title = title,
                artist = artist,
                artworkBytes = artBytes ?: fallbackLogoBytes,
                artworkUri = artUrl
            )
        } catch (_: Exception) {
            // Keep existing metadata if a poll transiently fails
        }
    }

    private fun applyResolvedTrack(
        title: String,
        artist: String,
        artworkBytes: ByteArray?,
        artworkUri: String?
    ) {
        val nextKey = "$title||$artist||${artworkUri ?: "logo"}||${artworkBytes?.size ?: 0}"
        if (nextKey == lastMetadataKey) return
        lastMetadataKey = nextKey

        val updatedMeta = buildMetadata(
            title = title,
            artist = artist,
            artworkBytes = artworkBytes ?: fallbackLogoBytes,
            artworkUri = artworkUri
        )

        mainHandler.post {
            currentTrackMetadata = updatedMeta
            val updatedItem = buildPlayableItem(updatedMeta)
            if (exoPlayer.mediaItemCount == 0) {
                exoPlayer.setMediaItem(updatedItem)
            } else {
                // Same URI keeps audio playing seamlessly while updating Android Auto car screen
                exoPlayer.replaceMediaItem(0, updatedItem)
            }
            mediaLibrarySession?.notifyChildrenChanged(ROOT_ID, 1, null)
        }
    }

    private fun buildMetadata(
        title: String,
        artist: String,
        artworkBytes: ByteArray?,
        artworkUri: String?
    ): MediaMetadata {
        val builder = MediaMetadata.Builder()
            .setTitle(title)
            .setArtist(artist)
            .setAlbumTitle(STATION_NAME)
            .setDisplayTitle(title)
            .setSubtitle(artist)
            .setIsBrowsable(false)
            .setIsPlayable(true)
            .setMediaType(MediaMetadata.MEDIA_TYPE_RADIO_STATION)

        if (artworkBytes != null && artworkBytes.isNotEmpty()) {
            builder.setArtworkData(artworkBytes, MediaMetadata.PICTURE_TYPE_FRONT_COVER)
        }
        if (!artworkUri.isNullOrBlank()) {
            builder.setArtworkUri(Uri.parse(artworkUri))
        }
        return builder.build()
    }

    private fun buildPlayableItem(metadata: MediaMetadata): MediaItem {
        return MediaItem.Builder()
            .setMediaId(MEDIA_ID_LIVE)
            .setUri(STREAM_URL)
            .setMimeType("audio/mpeg")
            .setMediaMetadata(metadata)
            .build()
    }

    private fun buildRootItem(): MediaItem {
        val rootMeta = MediaMetadata.Builder()
            .setTitle(STATION_NAME)
            .setIsBrowsable(true)
            .setIsPlayable(false)
            .setMediaType(MediaMetadata.MEDIA_TYPE_FOLDER_MIXED)
            .build()
        return MediaItem.Builder()
            .setMediaId(ROOT_ID)
            .setMediaMetadata(rootMeta)
            .build()
    }

    private fun lookupItunesArtworkUrl(artist: String, title: String): String? {
        if (title.isBlank() || title == "Live Broadcast") return null
        val query = if (artist.isNotBlank() && artist != STATION_NAME) "$artist $title" else title
        val encoded = URLEncoder.encode(query, "UTF-8")
        val url = "https://itunes.apple.com/search?term=$encoded&media=music&entity=song&limit=1"
        val body = httpGetText(url, 3000) ?: return null
        val results = JSONObject(body).optJSONArray("results") ?: return null
        if (results.length() == 0) return null
        val rawArt = results.getJSONObject(0).optString("artworkUrl100")
        return if (rawArt.isNotBlank()) rawArt.replace("100x100bb", "600x600bb") else null
    }

    private fun httpGetText(urlStr: String, timeoutMs: Int): String? {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = timeoutMs
            readTimeout = timeoutMs
            setRequestProperty("Accept", "application/json")
        }
        return try {
            if (conn.responseCode in 200..299) {
                conn.inputStream.bufferedReader().use { it.readText() }
            } else {
                null
            }
        } finally {
            conn.disconnect()
        }
    }

    private fun downloadBytes(urlStr: String, timeoutMs: Int): ByteArray? {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = timeoutMs
            readTimeout = timeoutMs
        }
        return try {
            if (conn.responseCode in 200..299) {
                conn.inputStream.use { it.readBytes() }
            } else {
                null
            }
        } finally {
            conn.disconnect()
        }
    }

    private fun loadFallbackLogoBytes(): ByteArray? {
        return try {
            val bitmap = BitmapFactory.decodeResource(resources, R.drawable.retrostereo_logo)
                ?: return null
            val out = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.JPEG, 90, out)
            out.toByteArray()
        } catch (_: Exception) {
            null
        }
    }

    private inner class CarLibraryCallback : MediaLibrarySession.Callback {
        override fun onGetLibraryRoot(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            params: LibraryParams?
        ): ListenableFuture<LibraryResult<MediaItem>> {
            return Futures.immediateFuture(LibraryResult.ofItem(buildRootItem(), params))
        }

        override fun onGetChildren(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            parentId: String,
            page: Int,
            pageSize: Int,
            params: LibraryParams?
        ): ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> {
            val items = if (parentId == ROOT_ID) {
                ImmutableList.of(buildPlayableItem(currentTrackMetadata))
            } else {
                ImmutableList.of()
            }
            return Futures.immediateFuture(LibraryResult.ofItemList(items, params))
        }

        override fun onGetItem(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            mediaId: String
        ): ListenableFuture<LibraryResult<MediaItem>> {
            return if (mediaId == MEDIA_ID_LIVE) {
                Futures.immediateFuture(
                    LibraryResult.ofItem(buildPlayableItem(currentTrackMetadata), null)
                )
            } else {
                Futures.immediateFuture(
                    LibraryResult.ofError(LibraryResult.RESULT_ERROR_BAD_VALUE)
                )
            }
        }

        override fun onAddMediaItems(
            mediaSession: MediaSession,
            controller: MediaSession.ControllerInfo,
            mediaItems: MutableList<MediaItem>
        ): ListenableFuture<MutableList<MediaItem>> {
            val resolved = mediaItems.map { buildPlayableItem(currentTrackMetadata) }.toMutableList()
            return Futures.immediateFuture(resolved)
        }

        override fun onPlaybackResumption(
            mediaSession: MediaSession,
            controller: MediaSession.ControllerInfo
        ): ListenableFuture<MediaSession.MediaItemsWithStartPosition> {
            return Futures.immediateFuture(
                MediaSession.MediaItemsWithStartPosition(
                    listOf(buildPlayableItem(currentTrackMetadata)),
                    0,
                    C.TIME_UNSET
                )
            )
        }
    }
}

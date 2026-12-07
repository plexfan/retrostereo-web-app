package vip.retrostereo.car

import android.Manifest
import android.content.ComponentName
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.MoreExecutors

class MainActivity : AppCompatActivity() {

    private lateinit var artView: ImageView
    private lateinit var statusText: TextView
    private lateinit var titleText: TextView
    private lateinit var artistText: TextView
    private lateinit var playButton: Button

    private var controllerFuture: ListenableFuture<MediaController>? = null
    private var controller: MediaController? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
            != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                100
            )
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#0B0D14"))
            setPadding(64, 96, 64, 96)
        }

        val header = TextView(this).apply {
            text = "RETROSTEREO"
            textSize = 26f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.parseColor("#FF8C42"))
            gravity = Gravity.CENTER
        }

        val subHeader = TextView(this).apply {
            text = "Private Android Auto Companion"
            textSize = 13f
            setTextColor(Color.parseColor("#38BDF8"))
            gravity = Gravity.CENTER
            setPadding(0, 8, 0, 48)
        }

        artView = ImageView(this).apply {
            setImageResource(R.drawable.retrostereo_logo)
            scaleType = ImageView.ScaleType.CENTER_CROP
            layoutParams = LinearLayout.LayoutParams(520, 520).apply {
                bottomMargin = 40
            }
        }

        statusText = TextView(this).apply {
            text = "READY"
            textSize = 12f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.parseColor("#D4A96A"))
            gravity = Gravity.CENTER
        }

        titleText = TextView(this).apply {
            text = "Live Broadcast"
            textSize = 22f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, 12, 0, 6)
        }

        artistText = TextView(this).apply {
            text = "No Commercials · 60s–2000s"
            textSize = 15f
            setTextColor(Color.parseColor("#CBD5E1"))
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 48)
        }

        playButton = Button(this).apply {
            text = "Play Live"
            textSize = 16f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.parseColor("#0B0D14"))
            setBackgroundColor(Color.parseColor("#FF7A2F"))
            setPadding(72, 32, 72, 32)
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = 48
            }
            setOnClickListener {
                val active = controller ?: return@setOnClickListener
                if (active.isPlaying) {
                    active.pause()
                } else {
                    active.prepare()
                    active.play()
                }
            }
        }

        val carNote = TextView(this).apply {
            text = "For full-screen Android Auto: open Phone Settings → Android Auto → tap Version 10 times → ⋮ Developer settings → check Unknown sources."
            textSize = 12f
            setTextColor(Color.parseColor("#94A3B8"))
            gravity = Gravity.CENTER
        }

        root.addView(header)
        root.addView(subHeader)
        root.addView(artView)
        root.addView(statusText)
        root.addView(titleText)
        root.addView(artistText)
        root.addView(playButton)
        root.addView(carNote)

        setContentView(root)
    }

    override fun onStart() {
        super.onStart()
        val sessionToken = SessionToken(
            this,
            ComponentName(this, RetroStereoCarService::class.java)
        )
        val future = MediaController.Builder(this, sessionToken).buildAsync()
        controllerFuture = future
        future.addListener({
            val mediaController = future.get()
            controller = mediaController
            syncUi(mediaController)
            mediaController.addListener(object : Player.Listener {
                override fun onIsPlayingChanged(isPlaying: Boolean) {
                    syncUi(mediaController)
                }

                override fun onMediaMetadataChanged(mediaMetadata: MediaMetadata) {
                    syncUi(mediaController)
                }
            })
        }, MoreExecutors.directExecutor())
    }

    override fun onStop() {
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controllerFuture = null
        controller = null
        super.onStop()
    }

    private fun syncUi(player: MediaController) {
        val meta = player.mediaMetadata
        titleText.text = meta.title ?: "Live Broadcast"
        artistText.text = meta.artist ?: "No Commercials · 60s–2000s"
        statusText.text = if (player.isPlaying) "ON AIR" else "READY"
        playButton.text = if (player.isPlaying) "Pause" else "Play Live"

        val bytes = meta.artworkData
        if (bytes != null && bytes.isNotEmpty()) {
            val bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            if (bmp != null) {
                artView.setImageBitmap(bmp)
                return
            }
        }
        artView.setImageResource(R.drawable.retrostereo_logo)
    }
}

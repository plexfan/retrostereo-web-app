# RetroStereo Private Android Auto App

This standalone Android Studio project gives you a **full-screen RetroStereo car app on Android Auto** with live song titles, artist names, and 600×600 album artwork—without changing anything in your `retrostereo.vip` web app, GitHub deployment, or Cloudflare setup.

## How to Build the Private APK (Free)

1. Download **Android Studio** (free) on Windows or Mac.
2. Download this project's ZIP from your GitHub repo (**Code → Download ZIP**) and unzip it.
3. In Android Studio, click **Open** and choose the **`android-auto-app`** folder.
4. Wait ~1 minute for Gradle Sync to finish.
5. Plug in your Android phone with USB Debugging enabled and click **Run ▶** (or click **Build → Build Bundle(s) / APK(s) → Build APK(s)** and copy `app-debug.apk` to your phone to install).

## One-Time Android Auto Setup on Your Phone

Because this is a private APK (not from the Google Play Store), enable Android Auto's Unknown Sources toggle once:

1. On your phone, go to **Settings → Connected devices → Connection preferences → Android Auto** (or search **Android Auto** in Settings).
2. Scroll to the bottom and tap **Version** 10 times until it asks to enable Developer mode → tap **OK**.
3. Tap the **⋮** menu at the top right → **Developer settings**.
4. Check **Unknown sources**.

Next time you connect to your car, **RetroStereo** appears in your Android Auto app drawer and opens full-screen with live album art.

# Accessibility Copilot — Android app (Capacitor)

The Android app is this same React app packaged in a native WebView with Capacitor.
It has **no server inside**. All AI features call your deployed backend (`server.ts`), so the Gemini key never goes into the APK.

## 1. Deploy the backend (once)
Host `server.ts` anywhere with HTTPS (Google Cloud Run, Render, Railway ...):
* Env vars: `GEMINI_API_KEY`, `NODE_ENV=production`
* Build/start: `npm install && npm run build`, then `npm start`
* Open `https://YOUR-BACKEND/api/health` — it should say `geminiConfigured: true`.
(CORS already allows the app's `https://localhost` origin.)

## 2A. Build the APK in the cloud (no Android Studio)
1. Push this folder to a GitHub repository.
2. Repo → Settings → Secrets and variables → Actions → **Variables** → add `VITE_API_BASE_URL` = your backend URL (no trailing slash).
3. Actions tab → **Build Android APK** → Run workflow.
4. Download `accessibility-copilot-debug-apk` from the run, unzip, copy `app-debug.apk` to your phone and install it (allow "install unknown apps").

## 2B. Build on your PC
Needs Node 22, JDK 21, Android Studio (SDK).
```bash
npm install
echo VITE_API_BASE_URL=https://YOUR-BACKEND > .env.local
npx cap add android        # first time only
npm run android:apk        # APK: android/app/build/outputs/apk/debug/app-debug.apk
# or: npm run android:build && npm run android:open   (run from Android Studio)
```

## Notes
* Camera and microphone permissions are added automatically by `scripts/android-prepare.mjs`; Android asks the user on first use.
* Android WebView has no browser speech recognition, so `src/native/nativeSpeech.ts` maps it to Android's native recogniser. This part has not been run on a device yet — test the mic buttons first.
* Needs internet for AI features. A debug APK is for testing; for Play Store you need a signed release build (`./gradlew bundleRelease` + your keystore).
* Change app name/id in `capacitor.config.ts` (before `cap add android`).

# VidLink Vault — Android Companion App

A React Native (Expo) companion app for the VidLinkVault website. Browse your vault, save links, manage your Watch Later queue, and share URLs directly from any Android app.

---

## Features

- **Vault Browser** — Browse, search, and filter all your saved video links
- **Save Link** — Paste a URL or share directly from YouTube, Rumble, Chrome, etc.
- **Watch Later Queue** — View and play your queued videos in order
- **One-tap Favorite** — Star/unstar links from the card
- **Android Share Sheet** — "Share → VidLink Vault" from any app
- **Profile & Account** — View account info, manage billing, sign out

---

## Build Options

### Option A: EAS Cloud Build (Recommended — No Android SDK needed)

This is the easiest way. Expo's cloud service builds the APK for free.

1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```

2. Log in to Expo (create a free account at expo.dev if needed):
   ```bash
   eas login
   ```

3. Navigate to this folder and run the cloud build:
   ```bash
   cd VidLinkVaultApp
   npm install
   eas build --platform android --profile preview
   ```

4. EAS will build the APK in the cloud (~5–10 minutes) and give you a download link.

5. Download the `.apk` file and install it on your Android device.

---

### Option B: Local Build (Requires Android Studio)

**Prerequisites:**
- Android Studio with Android SDK 34 installed
- Java 17 (JDK)
- Node.js 18+

**Steps:**
```bash
cd VidLinkVaultApp
npm install
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

The APK will be at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Installing the APK on Your Android Device

1. Transfer the `.apk` file to your phone (email, Google Drive, USB cable, etc.)
2. On your Android device, go to **Settings → Security → Unknown Sources** and enable "Install from Unknown Sources" (or "Install Unknown Apps" depending on Android version)
3. Open the `.apk` file and tap **Install**
4. Open **VidLink Vault** from your app drawer

---

## First-Time Sign In

1. Open the app and tap **Sign In with Manus**
2. The app opens your browser to the VidLinkVault login page
3. Sign in with your Manus account
4. Return to the app — you'll be signed in automatically

---

## Using the Share Feature

While watching a video in any app (YouTube, Rumble, Chrome, etc.):
1. Tap the **Share** button in that app
2. Select **VidLink Vault** from the share sheet
3. The Save Link screen opens with the URL pre-filled
4. Optionally add a category and tap **Save to Vault**

---

## Project Structure

```
app/
  _layout.tsx          ← Root navigation stack
  index.tsx            ← Auth check / splash
  login.tsx            ← OAuth sign-in screen
  save.tsx             ← Save link modal
  (tabs)/
    _layout.tsx        ← Bottom tab navigation
    vault.tsx          ← Main vault browser
    watchlater.tsx     ← Watch Later queue
    profile.tsx        ← Profile & settings
src/
  lib/
    api.ts             ← tRPC client config + website URL
    auth.ts            ← OAuth + session management
    vaultApi.ts        ← All API calls (links, categories, queue)
    theme.ts           ← Design tokens (colors, spacing, typography)
  hooks/
    useAuth.ts         ← Auth state hook
assets/
  icon.png             ← App icon
  adaptive-icon.png    ← Android adaptive icon
  splash.png           ← Splash screen
```

---

## Connecting to a Different Website Instance

If you're running VidLinkVault on a custom domain, update `WEBSITE_URL` in `src/lib/api.ts`:

```ts
export const WEBSITE_URL = "https://your-custom-domain.com";
```

Also update the `appId` in `src/lib/auth.ts` to match your `VITE_APP_ID` environment variable.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.76 + Expo 52 |
| Navigation | Expo Router 4 (file-based) |
| API | tRPC + fetch (same backend as website) |
| Auth | Manus OAuth via expo-web-browser |
| Storage | expo-secure-store (encrypted session) |
| UI | React Native StyleSheet + custom design tokens |

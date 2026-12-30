# KSV Market — test APK + IPA (Windows)

IDs already set: `com.ksv.market`. Profile: `preview` (`eas.json`). Cloud builds; no Xcode needed on this PC.

Before a store/preview build, shrink photos: `npm run optimize-images`.

## 1. Prerequisites

- Free [Expo account](https://expo.dev/signup)
- Node.js (this repo already uses it)
- Android phone: allow **Install unknown apps** for your browser/Files
- iOS: either a **paid Apple Developer** account (official ad-hoc), **or** a jailbroken device (TrollStore / Filza) if you sideload the IPA yourself
- Optional global CLI: `npm install -g eas-cli` — otherwise use `npx eas-cli@latest` as below

## 2. One-time

In `C:\Users\MSI\ksv-market`:

```bash
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest build:configure
```

If it asks to create/link an EAS project, accept. Do **not** overwrite `eas.json` if the CLI offers to regenerate it (`preview` APK is already there).

## 3. Android APK

```bash
npx eas-cli@latest build -p android --profile preview
```

First-build prompt: **Generate a new Android Keystore?** → **Yes**.

When done, open the build URL → **Download** the `.apk`.

Install:

- Send the APK to the phone and open it, or
- USB: `adb install path\to\app.apk`

## 4. iOS IPA

```bash
npx eas-cli@latest build -p ios --profile preview
```

If EAS asks for Apple credentials (paid Developer team): sign in in the terminal (do not paste passwords into chat). Register test iPhones with `npx eas-cli@latest device:create` (UDIDs). Ad-hoc = those devices only; new phones often need a **rebuild**.

When done, open the build URL → **Download** the `.ipa`.

Install:

- **Official:** EAS page **Install** QR / link on a registered device
- **Jailbreak sideload:** copy the IPA onto the phone and install with **TrollStore** or **Filza** (no Apple ad-hoc list). Unsigned/untrusted IPA will not install on stock iOS.

This Windows PC cannot run an iOS Simulator.

## 5. Common first-build prompts

| Prompt | Choose |
|---|---|
| Generate new Android Keystore? | **Yes** |
| Create EAS project / generate credentials? | **Yes** |
| iOS Apple ID / team | Your Apple Developer team (skip only if you only need the IPA file for jb sideload **and** EAS still allows a simulator/unsigned path — device IPA for stock iOS still needs a team) |
| iOS distribution | **internal** / ad-hoc for preview |

Wait for **finished** on [expo.dev](https://expo.dev) (often 10–20 min). Status: `npx eas-cli@latest build:list --limit 5`.

Both platforms:

```bash
npx eas-cli@latest build -p all --profile preview
```

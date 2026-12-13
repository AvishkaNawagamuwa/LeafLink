# ReadList

ReadList is a React Native CLI Android book discovery and personal reading-list app for IN3210 Assignment 2 (index `234136J`). The verified mapping is last digit `6`: Books & Reading; second-last digit `3`: Share & Deep Link.

## Features

- DummyJSON login with Zod validation and simulated registration.
- Secure auth-token storage with React Native Keychain; no token in AsyncStorage.
- Open Library search and independent work-detail loading.
- Home discovery, debounced title/author search, loading/error/empty states, and cover fallbacks.
- Redux Toolkit state with persistent favourites and remembered dark mode.
- Typed React Navigation auth flow, bottom tabs, and details route.
- `readlist://book/<OpenLibraryWorkId>` share links using React Native Share and Android intent-filter configuration.

## Stack and architecture

The app uses React Native CLI and TypeScript. UI is in `src/components` and feature folders; API calls are in `src/services/api.ts`; persistence is in `src/services/storage.ts`; Redux slices are in `src/features`; navigation is in `src/navigation`.

RTK keeps auth, favourites, and preferences testable. API access is isolated from screens. AsyncStorage is used only for non-sensitive favourites/theme data, while Keychain stores the auth token.

## Install and run

```bash
npm install
npx react-native start
npx react-native run-android
```

The Android environment must provide a JDK, Android SDK, emulator/device, and `adb`. Java and adb were not discoverable during this workstation verification.

## Tests and checks

```bash
npm test -- --runInBand
npx eslint .
npx tsc --noEmit
cd android && ./gradlew assembleRelease
```

Tests cover auth validation, favourite add/remove, and deep-link parsing.

Verified locally on 13 December 2026: `npm test -- --runInBand` passed 4 suites / 5 tests; `npx tsc --noEmit` passed; `npx eslint .` completed with 0 errors and 13 warnings; `android/./gradlew assembleDebug` completed successfully with JDK 17. `adb shell am start ...` could not be executed here because the ADB daemon was blocked by the workstation sandbox (`Operation not permitted`), so a device launch still needs to be demonstrated on the student's Android emulator/device.

## Deep-link demo

```bash
adb shell am start -a android.intent.action.VIEW -d "readlist://book/OL45804W" com.readlist
```

The app receives only the work ID, routes to Details, and fetches the work independently from Open Library. React Navigation linking and the Android manifest filter cover warm and cold starts.

## Screenshots and demo

Add screenshots of Login, Home, Details, Favourites, and the share/deep-link flow before publishing. The required video should show login, discovery, details, adding a favourite, restarting, persistence, share/deep link, and a narrated code walkthrough.

## Key decisions

1. Open Library is the assignment's suggested free API for Books & Reading and exposes stable work IDs for deep links.
2. Only IDs cross the details navigation boundary. Details always fetches its own data, satisfying the rubric and avoiding stale object snapshots.
3. Keychain and AsyncStorage are separated: credentials are sensitive, while favourites and theme preferences are local non-secret data.
4. `readlist://book/<workId>` maps directly to the Open Library work endpoint and is easy to demonstrate with ADB.

## Assignment source

Requirements were verified against `IN3210_Assignment_2_React_Native (1).pdf` supplied in the local Downloads folder. The public GitHub repository and narrated demo-video deliverables require the student's own publication/recording step.

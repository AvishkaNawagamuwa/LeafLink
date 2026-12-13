# LeafLink — Discover • Save • Share

**LeafLink** is a React Native CLI Android book discovery and personal reading-shelf application built for **IN3210 Mobile Applications Development — Assignment 2** (Student Index: `234136J`).

- **Last digit (`6`) — Domain:** Books & Reading (**Open Library API**)
- **Second-last digit (`3`) — Special Twist:** Share & Deep Link (`leaflink://book/{workId}`)

---

## Application Objectives

1. Authenticate users via **DummyJSON** (`POST /auth/login`, `GET /auth/me`, simulated `POST /users/add`) with Zod + React Hook Form validation and hardware-backed **Keychain / Android Keystore** token storage.
2. Discover and search books from the **Open Library API** using **RTK Query**, including parallel author resolution (`/authors/{id}.json`), cover images with fallbacks, animated loading skeletons, error retry, and empty states.
3. Curate a persistent personal reading list (**Favourites**) stored locally via **AsyncStorage** across app restarts, paired with a remembered **Dark Mode** bonus feature.
4. Share any book via the native Android **Share** sheet and open shared `leaflink://book/{workId}` links directly into the **Book Details** screen on both warm and cold app starts.

---

## Technologies Used

- **Framework:** React Native `0.89.0` (CLI, New Architecture, Hermes), React `19.3.0`, TypeScript `6.0.3`
- **Navigation:** `@react-navigation/native` v7, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- **State & API:** `@reduxjs/toolkit` (`createApi` / RTK Query + `createSlice` + `createAsyncThunk`), `react-redux`
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod`
- **Persistence & Security:** `react-native-keychain` (tokens only), `@react-native-async-storage/async-storage` (favourites, theme, non-sensitive display profile)
- **UI & Icons:** `react-native-vector-icons/Feather`, `react-native-safe-area-context`, `Animated` spring/pulse transitions
- **Testing & Quality:** `jest`, `eslint` (`@react-native/eslint-config`), `tsc`

---

## Installation & Running

### Prerequisites
- Node.js `>= 22.11.0` (tested on `v22.14.0`)
- Java JDK (tested with Android Studio JBR OpenJDK `25.0.2`)
- Android SDK, `platform-tools` (`adb`), and an Android Emulator or physical device

### Steps
```bash
# 1. Install JavaScript dependencies
npm install

# 2. Start Metro bundler
npx react-native start

# 3. Build, install, and launch on Android Emulator (in a second terminal)
npx react-native run-android
```

To generate a standalone debug APK:
```bash
cd android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Architecture Overview

```text
App.tsx                         # Redux Provider, SafeAreaProvider, Splash gate, NavigationContainer + linking
src/
├── assets/leaflink-icon.png    # Original LeafLink Book-Leaf-Link emblem
├── components/
│   ├── BookCard.tsx            # Reusable book summary card with cover fallback & animated heart
│   ├── FavouriteButton.tsx     # Spring-animated 48x48dp favourite toggle
│   ├── Input.tsx               # Accessible TextInput with leading icon, error state, & password eye toggle
│   ├── LeafLinkLogo.tsx        # Brand wordmark + emblem component
│   ├── SplashScreen.tsx        # Animated startup splash while Keychain session hydrates
│   └── States.tsx              # BookListSkeleton, ErrorState (with retry), EmptyState
├── features/
│   ├── auth/                   # authSlice.ts, validation.ts, LoginScreen.tsx, RegisterScreen.tsx
│   ├── books/                  # booksApi.ts (RTK Query), HomeScreen.tsx, SearchScreen.tsx, DetailsScreen.tsx
│   ├── favourites/             # favouritesSlice.ts, FavouritesScreen.tsx
│   ├── preferences/            # preferencesSlice.ts (light/dark persistence)
│   └── profile/                # ProfileScreen.tsx (user info, dark mode switch, sign out)
├── navigation/
│   ├── RootNavigator.tsx       # Typed Auth stack vs MainTabs + Details stack
│   └── linking.ts              # React Navigation linking config for leaflink://book/:bookId
├── services/
│   ├── api.ts                  # DummyJSON auth & Open Library cover URL helpers
│   ├── deeplink.ts             # leaflink://book/{workId} parser, builder, & share message formatter
│   └── storage.ts              # Keychain (auth token) vs AsyncStorage (favourites, theme, display profile)
├── store/                      # Redux store configuration & typed hooks
├── theme/                      # Light & dark palettes, spacing, radius, typography, useAppTheme()
└── types/                      # Shared TypeScript interfaces (BookSummary, BookDetails, AuthorProfile, User)
```

---

## API Integration

- **Open Library (`https://openlibrary.org`):**
  - `GET /search.json?q=<query>&limit=20` powers Home curated shelves and debounced Search.
  - `GET /works/<workId>.json` fetches full synopsis, subjects, cover IDs, and author references on Details.
  - `GET /authors/<authorId>.json` resolves human-readable author names, birth dates, and biographies in parallel.
- **DummyJSON (`https://dummyjson.com`):**
  - `POST /auth/login` authenticates demo users (e.g. `emilys` / `emilyspass`) and returns an access token and user profile.
  - `GET /auth/me` refreshes user metadata on app restart when a Keychain token is present.
  - `POST /users/add` simulates account registration after full local Zod validation, then guides the user to Sign In.

---

## Authentication, Redux Toolkit & Persistence

- **Redux Toolkit + RTK Query:** `booksApi` manages Open Library caching, loading (`isLoading`/`isFetching`), and error/retry state automatically, while `authSlice`, `favouritesSlice`, and `preferencesSlice` manage local state and async thunks (`restoreSession`, `signIn`, `signOut`, `hydrateFavourites`, `loadPreferences`).
- **Storage Separation:**
  - **Sensitive:** The JWT access token is stored exclusively in **`react-native-keychain`** (Android Keystore) under service `com.leaflink.auth`. It is **never** written to `AsyncStorage`.
  - **Non-sensitive:** Saved favourites (`@leaflink/favourites`), theme preference (`@leaflink/preferences`), and non-sensitive display profile (`@leaflink/user_profile`) are persisted in **`AsyncStorage`**.

---

## Share & Deep Link Implementation

1. **Android Intent Filter** ([AndroidManifest.xml](android/app/src/main/AndroidManifest.xml)): Registers `ACTION_VIEW` with `android:scheme="leaflink"` and `android:host="book"` on `MainActivity` (`launchMode="singleTask"`).
2. **React Navigation Linking** ([src/navigation/linking.ts](src/navigation/linking.ts)): Maps `leaflink://book/:bookId` directly to the `Details` stack screen (`{bookId: string}`).
3. **Native Sharing** ([src/features/books/DetailsScreen.tsx](src/features/books/DetailsScreen.tsx)): Uses React Native `Share.share()` with `buildBookShareMessage()` to share the book's title, author, and `leaflink://book/{workId}` link.
4. **Cold-Start & Signed-Out Handling** ([App.tsx](App.tsx)): If a link arrives while signed out, `pendingBookId` remembers the work ID and navigates to `Details` immediately after login.
5. **Validation & Error States:** `isValidWorkId()` rejects malformed IDs (`"This book link is not valid."`) and HTTP 404 responses show `"Book details could not be found."` with a `Try again` button.

### Testing Deep Links via ADB
```bash
# Warm or cold start to a valid Open Library work
adb shell am start -W -a android.intent.action.VIEW -d "leaflink://book/OL45804W" com.readlist

# Cold start after force-stop
adb shell am force-stop com.readlist
adb shell am start -W -a android.intent.action.VIEW -d "leaflink://book/OL27448W" com.readlist

# Invalid link test
adb shell am start -W -a android.intent.action.VIEW -d "leaflink://book/INVALID_WORK_ID" com.readlist
```

---

## Screenshots

| Login | Home Discovery | Book Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/01-login.png) | ![Home](docs/screenshots/02-home.png) | ![Details](docs/screenshots/03-details.png) |

| Favourites Persistence | Native Share Sheet | Profile (Dark Mode) | Deep Link (Dark Mode) |
| :---: | :---: | :---: | :---: |
| ![Favourites](docs/screenshots/04-favourites.png) | ![Share](docs/screenshots/05-share.png) | ![Profile Dark](docs/screenshots/06-profile-dark.png) | ![Deep Link Dark](docs/screenshots/07-deeplink-dark.png) |

---

## Testing Instructions

```bash
# TypeScript static type check
npx tsc --noEmit

# ESLint check (0 errors, 0 warnings)
npx eslint .

# Jest unit test suite (4 suites, 21 tests)
npm test -- --runInBand
```

---

## Key Decisions

1. **RTK Query for Open Library + Thunks for Auth:** I used RTK Query (`booksApi`) for book search and details so caching, deduplication, and retry states are handled declaratively without boilerplate, while using `createAsyncThunk` in `authSlice` so Keychain token persistence stays cleanly coupled to sign-in/sign-out transitions.
2. **ID-Only Details Boundary + Parallel Author Resolution:** `DetailsScreen` receives only `bookId: string` rather than a serialized book object. This ensures deep links (`leaflink://book/OL45804W`) and in-app navigation share the exact same data-fetching path, and `booksApi` resolves `/authors/{id}.json` in parallel so users see real author names and biographies instead of raw `OL...A` keys.
3. **Strict Keychain vs. AsyncStorage Separation:** Sensitive authentication tokens live only in `react-native-keychain` (Android Keystore), while local reading-list items and light/dark theme preferences live in `AsyncStorage`. On logout, Keychain credentials are wiped while the user's local reading shelf and theme choice stay intact.
4. **Android Keyboard Ergonomics:** Auth forms use `ScrollView` with `keyboardShouldPersistTaps="handled"`, `windowSoftInputMode="adjustResize"`, `returnKeyType` field chaining, and automatic scroll-to-focused-field calculations so the soft keyboard never covers the active input or primary action button.

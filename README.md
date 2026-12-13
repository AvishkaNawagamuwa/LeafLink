# LeafLink — Discover • Save • Share

**LeafLink** is a React Native CLI TypeScript mobile application built for **IN3210 Mobile Applications Development — Assignment 2** (Index: `234136J`).

- **Domain (Last digit `6`):** Books & Reading powered by the **Open Library API**
- **Special Feature (Second-last digit `3`):** **Share & Deep Linking** via `leaflink://book/<bookId>`

Users can authenticate via DummyJSON, discover curated literary shelves, search Open Library works, view book and author details, save persistent favourites locally, switch between light and dark themes, and share or open `leaflink://book/<bookId>` deep links.

---

## Technologies & Libraries Used

| Category | Packages & Versions (`package.json`) |
| :--- | :--- |
| **Core Framework** | `react` (`19.3.0`), `react-native` (`0.89.0`, CLI, New Architecture & Hermes), `typescript` (`^6.0.3`) |
| **Navigation** | `@react-navigation/native` (`^7.1.17`), `@react-navigation/native-stack` (`^7.3.26`), `@react-navigation/bottom-tabs` (`^7.4.7`), `react-native-screens` (`^4.16.0`), `react-native-gesture-handler` (`^2.28.0`), `react-native-safe-area-context` (`^5.5.2`) |
| **State & API** | `@reduxjs/toolkit` (`^2.9.0` — slices, async thunks, and RTK Query), `react-redux` (`^9.2.0`) |
| **Forms & Validation** | `react-hook-form` (`^7.63.0`), `@hookform/resolvers` (`^5.2.2`), `zod` (`^4.1.12`) |
| **Storage & Security** | `react-native-keychain` (`^10.0.0`), `@react-native-async-storage/async-storage` (`^2.2.0`) |
| **UI & Icons** | `react-native-vector-icons` (`^10.3.0`, Feather icons) |
| **Testing & Linting** | `jest` (`^29.6.3`), `@react-native/jest-preset` (`0.89.0`), `eslint` (`^8.19.0`), `@react-native/eslint-config` (`0.89.0`) |

---

## Installation & Setup

### Prerequisites
- **Node.js:** `>= 22.11.0`
- **Java JDK:** JDK 17+ (verified with Android Studio JBR OpenJDK 25)
- **Android SDK & Emulator:** Android SDK Platform, `platform-tools` (`adb`), and a configured Android Virtual Device (AVD) or physical Android device

### Setup Steps
```bash
# 1. Install JavaScript dependencies
npm install

# 2. Configure Android SDK path if not set globally (android/local.properties)
# sdk.dir=/Users/<your-user>/Library/Android/sdk

# 3. Start the Metro bundler
npx react-native start
```

### Running on Android
In a second terminal (with an Android Emulator running or device connected):
```bash
npm run android
# or
npx react-native run-android
```

To build a standalone debug APK:
```bash
cd android
./gradlew assembleDebug
# Generated at: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## API Integration Details

### 1. Books API — Open Library
- **Base URL:** `https://openlibrary.org` (and `https://covers.openlibrary.org` for cover images)
- **Configuration & Requests:**
  - `src/features/books/booksApi.ts` defines the RTK Query API slice (`booksApi`) with `keepUnusedDataFor: 300`.
  - `src/services/api.ts` exports `coverUrl(id, size)` returning `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`.
- **Endpoints Used:**
  - `GET /search.json?q={query}&limit=20` (`useSearchBooksQuery`): Powers curated shelves on `HomeScreen` and debounced search (450 ms) on `SearchScreen`. Filters results to valid `/works/OL...W` keys and normalizes them into `BookSummary` objects (`id`, `title`, `authors`, `year`, `coverId`, `editionCount`).
  - `GET /works/{workId}.json` (`useGetBookDetailsQuery`): Independently fetches full work details (`title`, `description`, `covers`, `subjects`, `first_publish_date`, `isbn_13`/`isbn_10`, `number_of_pages`) using only `bookId`. Validates `workId` against `/^OL\d+W$/i` first, returning `"This book link is not valid."` for malformed IDs and `"Book details could not be found."` on HTTP 404.
  - `GET /authors/{authorId}.json`: Called in parallel inside `getBookDetails.queryFn` (up to 3 authors) to resolve human-readable `AuthorProfile` data (`name`, `bio`, `birthDate`) instead of raw Open Library author keys.

### 2. Authentication API — DummyJSON
- **Base URL:** `https://dummyjson.com`
- **Configuration & Requests:** Handled in `src/services/api.ts` and dispatched via async thunks in `src/features/auth/authSlice.ts`.
- **Endpoints Used:**
  - `POST /auth/login` (`login(username, password)`): Sends `{username, password, expiresInMins: 60}` and extracts `data.accessToken || data.token` along with `User` profile fields (`id`, `username`, `email`, `firstName`, `lastName`, `image`). Throws `"Invalid username or password. Please try again."` on non-OK responses.
  - `GET /auth/me` (`fetchAuthenticatedUser(token)`): Sends `Authorization: Bearer <token>` on app startup (`restoreSession`) to refresh user profile details; returns `null` if offline or rejected.
  - `POST /users/add` (`register(values)`): Submits validated registration fields (`firstName`, `lastName`, `username`, `email`, `password`) to DummyJSON's simulated registration endpoint. Because DummyJSON does not permanently persist newly added users, the app informs the user and navigates back to `LoginScreen` to sign in with a valid DummyJSON demo account (e.g., `emilys` / `emilyspass`).

---

## Project Folder Structure

```text
├── App.tsx                             # Root Provider, SafeAreaProvider, Splash gate, NavigationContainer & linking
├── android/                            # Native Android project, AndroidManifest.xml, Gradle config, launcher icons
├── __tests__/                          # Jest unit test suites
│   ├── App.test.tsx                    # Auth reducer & theme token tests
│   ├── deeplink.test.ts                # Deep-link parser, share message, & linking route tests
│   ├── favourites.test.ts              # Favourites reducer & persistence tests
│   └── validation.test.ts              # Zod login & registration schema tests
└── src/
    ├── assets/leaflink-icon.png        # LeafLink emblem asset
    ├── components/                     # Reusable UI components
    │   ├── BookCard.tsx                # Book summary card with cover fallback & favourite toggle
    │   ├── FavouriteButton.tsx         # Animated heart button (48x48dp touch target)
    │   ├── Input.tsx                   # TextInput with leading icon, validation error, & password eye toggle
    │   ├── LeafLinkLogo.tsx            # Brand logo & tagline component
    │   ├── SplashScreen.tsx            # Startup splash shown while Keychain session restores
    │   └── States.tsx                  # BookListSkeleton, ErrorState (with retry), & EmptyState
    ├── features/
    │   ├── auth/                       # authSlice.ts, validation.ts, LoginScreen.tsx, RegisterScreen.tsx
    │   ├── books/                      # booksApi.ts (RTK Query), HomeScreen.tsx, SearchScreen.tsx, DetailsScreen.tsx
    │   ├── favourites/                 # favouritesSlice.ts, FavouritesScreen.tsx
    │   ├── preferences/                # preferencesSlice.ts (light/dark theme mode)
    │   └── profile/                    # ProfileScreen.tsx (user details, dark mode switch, sign out)
    ├── navigation/
    │   ├── RootNavigator.tsx           # Typed Auth stack vs MainTabs + Details stack
    │   └── linking.ts                  # React Navigation deep-link configuration
    ├── services/
    │   ├── api.ts                      # DummyJSON auth & Open Library cover URL helpers
    │   ├── deeplink.ts                 # leaflink://book/{workId} parser, builder, & share message builder
    │   └── storage.ts                  # Keychain (tokens) & AsyncStorage (favourites, theme, display profile)
    ├── store/
    │   ├── index.ts                    # configureStore with auth, favourites, preferences, & booksApi
    │   └── hooks.ts                    # Typed useAppDispatch & useAppSelector
    ├── theme/index.ts                  # lightColors, darkColors, spacing, radius, typography, useAppTheme()
    └── types/                          # BookSummary, AuthorProfile, BookDetails, User, icon declarations
```

---

## Application Architecture Overview

LeafLink follows a feature-based architecture with strict separation of concerns:
- **UI Layer (`src/features/*/*.tsx`, `src/components/*`):** Pure presentation and user interaction; no direct `fetch` or storage calls.
- **API & Services Layer (`src/features/books/booksApi.ts`, `src/services/*`):** Encapsulates Open Library RTK Query endpoints, DummyJSON HTTP requests, Keychain/AsyncStorage persistence, and `leaflink://` URL helpers.
- **State Layer (`src/store/index.ts`, `src/features/*/*Slice.ts`):** Coordinates authentication status, favourites, theme preferences, and RTK Query cache.

---

## Navigation Implementation

Configured in `src/navigation/RootNavigator.tsx` with full TypeScript route typing (`RootStackParamList` and `MainTabParamList`):
- **Unauthenticated Stack:** `Login` and `Register`.
- **Authenticated Stack:** `MainTabs` (bottom tab navigator with `Home`, `Search`, `Favourites`, and `Profile`) plus `Details: {bookId: string}` pushed above the tabs so `Home → Details`, `Search → Details`, `Favourites → Details`, and deep links share a single typed route.

---

## Redux Toolkit State Management

Configured in `src/store/index.ts`:
- `booksApi` (RTK Query): Manages Open Library search and book/author detail caching, loading states (`isLoading`/`isFetching`), and error retry (`refetch`).
- `auth` (`authSlice.ts`): Manages `booting`, `idle`, `submitting`, `authenticated`, and `error` states via `restoreSession`, `signIn`, and `signOut` thunks.
- `favourites` (`favouritesSlice.ts`): Manages saved `BookSummary[]` items with `toggle`, `remove`, and `hydrateFavourites`.
- `preferences` (`preferencesSlice.ts`): Manages `light`/`dark` theme mode with `setMode`, `toggleMode`, and `loadPreferences`.

---

## Authentication & Secure Token Storage

- **Validation:** `src/features/auth/validation.ts` enforces Zod rules for login (`username` ≥ 3 chars, `password` ≥ 6 chars) and registration (`firstName`/`lastName` ≥ 2 chars, alphanumeric/dot/underscore/hyphen `username`, valid `email`, `password` ≥ 6 chars, matching `confirmPassword`).
- **Keychain Storage (`src/services/storage.ts`):** Authentication tokens are saved exclusively via `react-native-keychain` (`Keychain.setGenericPassword`, `getGenericPassword`, `resetGenericPassword` under service `com.leaflink.auth`). Tokens are **never** stored in `AsyncStorage`.
- **Session Restoration & Logout:** On app launch, `restoreSession` checks Keychain for a token and calls `GET /auth/me` (falling back to the non-sensitive cached display profile `@leaflink/user_profile` if offline). Logging out clears both the Keychain token and cached display profile while preserving local favourites and theme preferences.

---

## Favourite Management & Local Persistence

- Users can add or remove books from `BookCard` (on `Home`, `Search`, and `Favourites`) or from `DetailsScreen`.
- `favouritesSlice.ts` prevents duplicate work IDs and persists the array to `AsyncStorage` under `@leaflink/favourites`.
- On startup, `App.tsx` dispatches `hydrateFavourites()`, restoring saved books across full app restarts.

---

## Share & Deep Linking (`leaflink://book/<bookId>`)

1. **Android Intent Filter (`android/app/src/main/AndroidManifest.xml`):** Registers `android.intent.action.VIEW` with `DEFAULT` and `BROWSABLE` categories and `<data android:scheme="leaflink" android:host="book" />` on `MainActivity` (`launchMode="singleTask"`).
2. **React Navigation Linking (`src/navigation/linking.ts`):** Maps prefix `leaflink://` and route `Details: 'book/:bookId'`, handling both cold starts (`Linking.getInitialURL()`) and warm starts (`Linking` URL events).
3. **Share Functionality (`src/features/books/DetailsScreen.tsx`, `src/services/deeplink.ts`):** Uses React Native's `Share.share()` with `buildBookShareMessage()` to share the book title, author(s), and `leaflink://book/<bookId>`.
4. **Signed-Out Link Handling (`App.tsx`):** If a `leaflink://book/<bookId>` link is opened while unauthenticated, `parseBookDeepLink()` stores the ID in `pendingBookId` and automatically navigates to `Details` once the user signs in.

### Testing Deep Links via ADB
```bash
# Launch Book Details for an Open Library work ID (warm or cold start)
adb shell am start -a android.intent.action.VIEW -d "leaflink://book/OL16578442W"
```

---

## Testing Instructions & Results

```bash
# Run Jest unit tests
npm test -- --runInBand

# Run TypeScript type check
npx tsc --noEmit

# Run ESLint
npx eslint .
```

**Verified Test Results:**
- **Jest (`npm test -- --runInBand`):** **4 suites passed, 22 tests passed** (`0.553 s`):
  - `__tests__/validation.test.ts` — Login and registration Zod schema validation
  - `__tests__/favourites.test.ts` — Favourites reducer add/remove, deduplication, AsyncStorage persistence, and hydration
  - `__tests__/deeplink.test.ts` — `leaflink://book/<id>` parsing, work ID validation, share message generation, and React Navigation `getStateFromPath` mapping
  - `__tests__/App.test.tsx` — Auth reducer state transitions (booting, sign in, sign out, error, expired/missing session) and light/dark theme tokens
- **TypeScript (`npx tsc --noEmit`):** 0 errors
- **ESLint (`npx eslint .`):** 0 errors, 0 warnings

---

## Screenshots

> Captures from the Android Emulator (`docs/screenshots/`) are included below; replace with updated captures if needed before final submission.

| Login | Home | Book Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/01-login.png) | ![Home](docs/screenshots/02-home.png) | ![Book Details](docs/screenshots/03-details.png) |

| Favourites | Share & Deep Linking |
| :---: | :---: |
| ![Favourites](docs/screenshots/04-favourites.png) | ![Share & Deep Linking](docs/screenshots/05-share.png) |

---

## Key Decisions

1. **RTK Query for Open Library + Thunks for Auth:** Using RTK Query (`booksApi.ts`) for book search and details eliminates manual loading/error boilerplate and provides built-in caching (`keepUnusedDataFor: 300`), while Redux Toolkit `createAsyncThunk` in `authSlice.ts` keeps DummyJSON authentication cleanly integrated with `react-native-keychain` persistence.
2. **ID-Only Details Navigation & Parallel Author Resolution:** `DetailsScreen` accepts only `{bookId: string}` rather than a serialized book object so deep links (`leaflink://book/<bookId>`) and in-app navigation use the exact same data pipeline. Inside `booksApi.ts`, `/authors/{authorId}.json` is fetched in parallel so users see real author names and biographies instead of raw Open Library author IDs.
3. **Strict Keychain vs. AsyncStorage Separation:** Sensitive authentication tokens are stored exclusively in `react-native-keychain` (Android Keystore), while non-sensitive favourites and theme preferences live in `AsyncStorage`. Logging out clears Keychain credentials without erasing the user's saved reading list.
4. **Pending Deep-Link Handoff Across Auth:** Because `Details` is only mounted in the authenticated navigation stack, `App.tsx` captures incoming `leaflink://book/<bookId>` URLs while signed out and navigates to `Details` immediately after login completes.

---

## Android APK Download

- **GitHub Repository:** https://github.com/AvishkaNawagamuwa/LeafLink
- **GitHub Release (`v1.0.0`):** https://github.com/AvishkaNawagamuwa/LeafLink/releases/tag/v1.0.0
- **Direct APK Download:** https://github.com/AvishkaNawagamuwa/LeafLink/releases/download/v1.0.0/app-debug.apk


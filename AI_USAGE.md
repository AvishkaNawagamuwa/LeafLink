# AI Usage Declaration (`AI_USAGE.md`)

This document honestly describes how AI coding assistants were used during the development of **LeafLink** (IN3210 Assignment 2, index `234136J`) and highlights specific cases where AI-generated output was reviewed, corrected, or redesigned.

## How AI Was Used

- **Project Transformation & Branding:** Assisted in designing the LeafLink botanical color palette (`lightColors` and `darkColors`), generating the Book-Leaf-Link emblem and Android `mipmap-*` launcher icons, and refactoring screens into a cohesive design system.
- **State & API Architecture:** Assisted in upgrading Open Library data fetching to **RTK Query** (`booksApi.ts`), typing React Navigation stacks, and writing unit tests for validation, favourites persistence, auth state, and deep-link parsing.
- **Android Build & Emulator Verification:** Assisted in diagnosing Gradle/Metro build issues and running automated ADB/UI verification on the Android Emulator.

## Corrections & Modifications Made to AI-Generated Output

1. **Author Key vs. Author Name Resolution on Book Details:**
   - *Initial AI output:* The initial `DetailsScreen` API mapping read `data.authors` from `/works/{id}.json` and displayed the raw Open Library author key (e.g., `OL34184A`) directly in the UI.
   - *Correction:* I updated `booksApi.ts` (`getBookDetails.queryFn`) to extract the author IDs from `/works/{id}.json` and fetch `/authors/{authorId}.json` in parallel so the Book Details screen displays the real author's name, birth date, and biography.
2. **Zod v4 ES2020 Namespace Export in Metro:**
   - *Initial issue:* Metro threw a `TransformError` (`Export namespace should be first transformed by @babel/plugin-transform-export-namespace-from`) when bundling `zod@4`.
   - *Correction:* Enabled `@babel/plugin-transform-export-namespace-from` in `babel.config.js` and reset the Metro transform cache.
3. **Android Vector Icon Font Bundling with Gradle 9:**
   - *Initial issue:* `react-native-vector-icons/fonts.gradle` referenced `$buildDir`, which caused Feather icons not to bundle into the APK under Gradle 9.
   - *Correction:* Copied `Feather.ttf` directly into `android/app/src/main/assets/fonts/` and verified its presence inside `app-debug.apk`.
4. **Strict React Native 0.89 TypeScript Ref Types:**
   - *Initial AI output:* Used `useRef<ScrollView>` and `useRef<TextInput>` which failed `npx tsc --noEmit` under React Native `0.89.0` strict instance types.
   - *Correction:* Switched to `ScrollViewInstance` and `TextInputInstance` and verified `npx tsc --noEmit` and `npx eslint .` both pass with 0 errors.

I have reviewed, tested on a live Android Emulator, and can independently explain and demonstrate every file in this submission.

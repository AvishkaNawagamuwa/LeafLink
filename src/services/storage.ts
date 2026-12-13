import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import {BookSummary, User} from '../types';
import {ThemeMode} from '../theme';

const FAV_KEY = '@leaflink/favourites';
const LEGACY_FAV_KEY = '@readlist/favourites';
const PREF_KEY = '@leaflink/preferences';
const LEGACY_PREF_KEY = '@readlist/preferences';
const USER_PROFILE_KEY = '@leaflink/user_profile';

const AUTH_SERVICE = 'com.leaflink.auth';
const LEGACY_AUTH_SERVICE = 'com.readlist.auth';

export async function saveFavourites(items: BookSummary[]): Promise<void> {
  await AsyncStorage.setItem(FAV_KEY, JSON.stringify(items));
}

export async function getFavourites(): Promise<BookSummary[]> {
  const value =
    (await AsyncStorage.getItem(FAV_KEY)) ??
    (await AsyncStorage.getItem(LEGACY_FAV_KEY));
  if (!value) {
    return [];
  }
  try {
    return JSON.parse(value) as BookSummary[];
  } catch {
    return [];
  }
}

export async function savePreferences(value: {mode: ThemeMode}): Promise<void> {
  await AsyncStorage.setItem(PREF_KEY, JSON.stringify(value));
}

export async function getPreferences(): Promise<{mode: ThemeMode}> {
  const value =
    (await AsyncStorage.getItem(PREF_KEY)) ??
    (await AsyncStorage.getItem(LEGACY_PREF_KEY));
  if (!value) {
    return {mode: 'light'};
  }
  try {
    const parsed = JSON.parse(value) as {mode?: ThemeMode};
    return {mode: parsed.mode === 'dark' ? 'dark' : 'light'};
  } catch {
    return {mode: 'light'};
  }
}

/**
 * Stores non-sensitive display profile fields (never tokens!) so the user's
 * name remains visible in Home/Profile even when offline after session restore.
 */
export async function saveCachedUserProfile(user: User): Promise<void> {
  const safeProfile: User = {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    image: user.image,
  };
  await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(safeProfile));
}

export async function getCachedUserProfile(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(USER_PROFILE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function clearCachedUserProfile(): Promise<void> {
  await AsyncStorage.removeItem(USER_PROFILE_KEY);
}

/**
 * Auth tokens are stored exclusively in hardware-backed Keychain / Android Keystore.
 */
export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword('leaflink', token, {service: AUTH_SERVICE});
}

export async function getToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({service: AUTH_SERVICE});
  if (credentials) {
    return credentials.password;
  }
  const legacy = await Keychain.getGenericPassword({
    service: LEGACY_AUTH_SERVICE,
  });
  if (legacy) {
    await saveToken(legacy.password);
    await Keychain.resetGenericPassword({service: LEGACY_AUTH_SERVICE});
    return legacy.password;
  }
  return null;
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({service: AUTH_SERVICE});
  await Keychain.resetGenericPassword({service: LEGACY_AUTH_SERVICE});
}

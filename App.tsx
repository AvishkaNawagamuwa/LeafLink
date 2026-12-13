import React, {useEffect, useRef} from 'react';
import {Linking, StatusBar} from 'react-native';
import {
  createNavigationContainerRef,
  DarkTheme as NavigationDarkTheme,
  DefaultTheme,
  NavigationContainer,
  Theme,
} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {store} from './src/store';
import {RootNavigator, RootStackParamList} from './src/navigation/RootNavigator';
import {linking} from './src/navigation/linking';
import {useAppDispatch, useAppSelector} from './src/store/hooks';
import {restoreSession} from './src/features/auth/authSlice';
import {loadPreferences} from './src/features/preferences/preferencesSlice';
import {hydrateFavourites} from './src/features/favourites/favouritesSlice';
import {parseBookDeepLink} from './src/services/deeplink';
import {SplashScreen} from './src/components/SplashScreen';
import {useAppTheme} from './src/theme';

const navigationRef = createNavigationContainerRef<RootStackParamList>();

function AppContent() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const prefsHydrated = useAppSelector(state => state.preferences.hydrated);
  const {colors, isDark} = useAppTheme();
  const isAuthenticated = status === 'authenticated';

  // A book link opened while signed out is remembered and opened after login.
  const pendingBookId = useRef<string | null>(null);

  useEffect(() => {
    dispatch(loadPreferences());
    dispatch(hydrateFavourites());
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    const remember = (url?: string | null) => {
      const bookId = url ? parseBookDeepLink(url) : null;
      if (bookId && store.getState().auth.status !== 'authenticated') {
        pendingBookId.current = bookId;
      }
    };
    Linking.getInitialURL().then(remember).catch(() => undefined);
    const sub = Linking.addEventListener('url', event => remember(event.url));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (isAuthenticated && pendingBookId.current && navigationRef.isReady()) {
      const bookId = pendingBookId.current;
      pendingBookId.current = null;
      const frame = requestAnimationFrame(() => {
        if (navigationRef.isReady()) {
          navigationRef.navigate('Details', {bookId});
        }
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [isAuthenticated]);

  if (status === 'booting' || !prefsHydrated) {
    return <SplashScreen />;
  }

  const base = isDark ? NavigationDarkTheme : DefaultTheme;
  const navTheme: Theme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
      notification: colors.gold,
    },
  };

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer
        ref={navigationRef}
        linking={linking}
        theme={navTheme}
        onReady={() => {
          if (isAuthenticated && pendingBookId.current) {
            const bookId = pendingBookId.current;
            pendingBookId.current = null;
            navigationRef.navigate('Details', {bookId});
          }
        }}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}

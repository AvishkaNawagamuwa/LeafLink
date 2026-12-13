import React, {useEffect} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer, DarkTheme as NavigationDarkTheme, DefaultTheme, LinkingOptions} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {store} from './src/store';
import {RootNavigator, RootStackParamList} from './src/navigation/RootNavigator';
import {useAppDispatch, useAppSelector} from './src/store/hooks';
import {restoreSession} from './src/features/auth/authSlice';
import {loadPreferences} from './src/features/preferences/preferencesSlice';
import {colors} from './src/theme';
const linking: LinkingOptions<RootStackParamList> = {prefixes: ['readlist://'], config: {screens: {Main: {path: '', screens: {Home: 'home', Search: 'search', Favourites: 'favourites', Profile: 'profile', Details: 'book/:bookId'}}, Login: 'login', Register: 'register'} as any}};
function AppContent() { const dispatch = useAppDispatch(); const {status} = useAppSelector(state => state.auth); const mode = useAppSelector(state => state.preferences.mode); useEffect(() => {dispatch(restoreSession()); dispatch(loadPreferences());}, [dispatch]); if (status === 'loading') return <View style={styles.splash}><Text style={styles.logo}>ReadList</Text><ActivityIndicator color={colors.accent}/></View>; const base = mode === 'dark' ? NavigationDarkTheme : DefaultTheme; return <NavigationContainer linking={linking} theme={{...base, colors: {...base.colors, background: mode === 'dark' ? '#121212' : colors.background, card: mode === 'dark' ? '#1d1d1d' : colors.surface, text: mode === 'dark' ? '#f5f5f5' : colors.text, primary: colors.accent}}}><RootNavigator/></NavigationContainer>; }
export default function App() {return <Provider store={store}><SafeAreaProvider><AppContent/></SafeAreaProvider></Provider>;}
const styles = StyleSheet.create({splash: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background}, logo: {fontSize: 36, fontWeight: '700', color: colors.accent, marginBottom: 18}});

import React from 'react';
import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import {
  BottomTabScreenProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import {useAppSelector} from '../store/hooks';
import {useAppTheme} from '../theme';
import LoginScreen from '../features/auth/LoginScreen';
import RegisterScreen from '../features/auth/RegisterScreen';
import HomeScreen from '../features/books/HomeScreen';
import SearchScreen from '../features/books/SearchScreen';
import DetailsScreen from '../features/books/DetailsScreen';
import FavouritesScreen from '../features/favourites/FavouritesScreen';
import ProfileScreen from '../features/profile/ProfileScreen';

/** Bottom tabs shown once the user is authenticated. */
export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Favourites: undefined;
  Profile: undefined;
};

/**
 * Root stack. Auth screens and app screens are mutually exclusive (auth flow),
 * and Details sits above the tabs so Home → Details is a real stack push.
 * Details only receives the Open Library work ID, never the whole book object.
 */
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Details: {bookId: string};
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  Home: 'home',
  Search: 'search',
  Favourites: 'heart',
  Profile: 'user',
};

function makeTabIcon(routeName: keyof MainTabParamList) {
  return ({color, size}: {color: string; size: number}) => (
    <Feather name={TAB_ICONS[routeName]} color={color} size={size} />
  );
}

function MainTabs() {
  const {colors} = useAppTheme();
  return (
    <Tabs.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
        tabBarIcon: makeTabIcon(route.name),
      })}>
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Search" component={SearchScreen} />
      <Tabs.Screen name="Favourites" component={FavouritesScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const isAuthenticated = useAppSelector(
    state => state.auth.status === 'authenticated',
  );
  const {colors} = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: {backgroundColor: colors.background},
      }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Details" component={DetailsScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

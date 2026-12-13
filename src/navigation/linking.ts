import {LinkingOptions} from '@react-navigation/native';
import {APP_SCHEME} from '../services/deeplink';
import {RootStackParamList} from './RootNavigator';

/**
 * React Navigation deep-link configuration.
 * leaflink://book/OL45804W  →  Details {bookId: 'OL45804W'}
 * Works for both cold start (getInitialURL) and warm start (URL events),
 * which React Navigation handles internally via the Linking API.
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [`${APP_SCHEME}://`],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
          Search: 'search',
          Favourites: 'favourites',
          Profile: 'profile',
        },
      },
      Details: 'book/:bookId',
      Login: 'login',
      Register: 'register',
    },
  },
};

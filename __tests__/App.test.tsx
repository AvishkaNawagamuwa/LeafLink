import reducer, {
  clearAuthError,
  restoreSession,
  signIn,
  signOut,
} from '../src/features/auth/authSlice';
import {darkColors, getThemeColors, lightColors, spacing} from '../src/theme';

describe('auth reducer', () => {
  test('boots in a loading state until the Keychain session is checked', () => {
    expect(reducer(undefined, {type: '@@INIT'}).status).toBe('booting');
  });

  test('stores user on successful sign in and clears it on sign out', () => {
    const user = {
      id: 1,
      username: 'emilys',
      email: 'emily@x.dummyjson.com',
      firstName: 'Emily',
      lastName: 'Johnson',
    };
    let state = reducer(
      undefined,
      signIn.fulfilled({token: 'abc', user}, 'req', {
        username: 'emilys',
        password: 'emilyspass',
      }),
    );
    expect(state.status).toBe('authenticated');
    expect(state.user?.firstName).toBe('Emily');

    state = reducer(state, signOut.fulfilled(undefined, 'req2'));
    expect(state.status).toBe('idle');
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  test('surfaces a readable error when sign in fails', () => {
    let state = reducer(
      undefined,
      signIn.rejected(new Error('Invalid username or password.'), 'req', {
        username: 'emilys',
        password: 'wrong',
      }),
    );
    expect(state.status).toBe('error');
    expect(state.error).toBe('Invalid username or password.');
    state = reducer(state, clearAuthError());
    expect(state.error).toBeUndefined();
  });

  test('handles expired and missing Keychain sessions gracefully', () => {
    const expiredState = reducer(
      undefined,
      restoreSession.fulfilled(
        {token: null, user: null, expired: true},
        'req3',
      ),
    );
    expect(expiredState.status).toBe('idle');
    expect(expiredState.token).toBeNull();
    expect(expiredState.error).toBe(
      'Your session has expired. Please sign in again.',
    );

    const noTokenState = reducer(
      undefined,
      restoreSession.fulfilled({token: null, user: null}, 'req4'),
    );
    expect(noTokenState.status).toBe('idle');
    expect(noTokenState.error).toBeUndefined();
  });
});

describe('theme tokens', () => {
  test('light and dark palettes are both available and distinct', () => {
    expect(getThemeColors('light')).toBe(lightColors);
    expect(getThemeColors('dark')).toBe(darkColors);
    expect(lightColors.background).not.toBe(darkColors.background);
    expect(spacing.md).toBeGreaterThanOrEqual(16);
  });
});

import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {User} from '../../types';
import {
  clearCachedUserProfile,
  clearToken,
  getCachedUserProfile,
  getToken,
  saveCachedUserProfile,
  saveToken,
} from '../../services/storage';
import {fetchAuthenticatedUser, login} from '../../services/api';

export type AuthStatus =
  | 'booting'
  | 'idle'
  | 'submitting'
  | 'authenticated'
  | 'error';

type AuthState = {
  user: User | null;
  token: string | null;
  status: AuthStatus;
  error?: string;
};

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'booting',
};

export const restoreSession = createAsyncThunk(
  'auth/restore',
  async (): Promise<{
    token: string | null;
    user: User | null;
    expired?: boolean;
  }> => {
    const token = await getToken();
    if (!token) {
      return {token: null, user: null};
    }

    const sessionCheck = await fetchAuthenticatedUser(token);
    if (sessionCheck.status === 'expired') {
      await clearToken();
      await clearCachedUserProfile();
      return {token: null, user: null, expired: true};
    }

    if (sessionCheck.status === 'valid') {
      await saveCachedUserProfile(sessionCheck.user);
      return {token, user: sessionCheck.user};
    }

    // Network is offline: fall back to cached non-sensitive display profile.
    const cachedUser = await getCachedUserProfile();
    return {token, user: cachedUser};
  },
);

export const signIn = createAsyncThunk(
  'auth/signIn',
  async (values: {username: string; password: string}) => {
    const result = await login(values.username, values.password);
    await saveToken(result.token);
    await saveCachedUserProfile(result.user);
    return result;
  },
);

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await clearToken();
  await clearCachedUserProfile();
});

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = undefined;
    },
  },
  extraReducers: builder =>
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.status = action.payload.token ? 'authenticated' : 'idle';
        state.error = action.payload.expired
          ? 'Your session has expired. Please sign in again.'
          : undefined;
      })
      .addCase(restoreSession.rejected, state => {
        state.token = null;
        state.user = null;
        state.status = 'idle';
      })
      .addCase(signIn.pending, state => {
        state.status = 'submitting';
        state.error = undefined;
      })
      .addCase(
        signIn.fulfilled,
        (state, action: PayloadAction<{token: string; user: User}>) => {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.status = 'authenticated';
          state.error = undefined;
        },
      )
      .addCase(signIn.rejected, (state, action) => {
        state.status = 'error';
        state.error =
          action.error.message || 'Sign in failed. Please try again.';
      })
      .addCase(signOut.fulfilled, state => {
        state.token = null;
        state.user = null;
        state.status = 'idle';
        state.error = undefined;
      }),
});

export const {clearAuthError} = slice.actions;
export default slice.reducer;

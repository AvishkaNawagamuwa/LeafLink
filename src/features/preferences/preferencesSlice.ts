import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {getPreferences, savePreferences} from '../../services/storage';
import {ThemeMode} from '../../theme';

export const loadPreferences = createAsyncThunk(
  'preferences/load',
  getPreferences,
);

const slice = createSlice({
  name: 'preferences',
  initialState: {mode: 'light' as ThemeMode, hydrated: false},
  reducers: {
    setMode: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      savePreferences({mode: state.mode}).catch(() => undefined);
    },
    toggleMode: state => {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      savePreferences({mode: state.mode}).catch(() => undefined);
    },
  },
  extraReducers: builder =>
    builder
      .addCase(loadPreferences.fulfilled, (state, action) => {
        state.mode = action.payload.mode;
        state.hydrated = true;
      })
      .addCase(loadPreferences.rejected, state => {
        state.hydrated = true;
      }),
});

export const {setMode, toggleMode} = slice.actions;
export default slice.reducer;

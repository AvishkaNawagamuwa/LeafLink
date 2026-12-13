import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {BookSummary} from '../../types';
import {getFavourites, saveFavourites} from '../../services/storage';

type FavouritesState = {
  items: BookSummary[];
  hydrated: boolean;
};

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk(
  'favourites/hydrate',
  getFavourites,
);

const slice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggle: (state, action: PayloadAction<BookSummary>) => {
      const exists = state.items.some(item => item.id === action.payload.id);
      state.items = exists
        ? state.items.filter(item => item.id !== action.payload.id)
        : [action.payload, ...state.items];
      saveFavourites(state.items).catch(() => undefined);
    },
    remove: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      saveFavourites(state.items).catch(() => undefined);
    },
  },
  extraReducers: builder =>
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, state => {
        state.hydrated = true;
      }),
});

export const {toggle, remove} = slice.actions;
export default slice.reducer;

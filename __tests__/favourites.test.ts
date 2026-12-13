import AsyncStorage from '@react-native-async-storage/async-storage';
import reducer, {
  hydrateFavourites,
  remove,
  toggle,
} from '../src/features/favourites/favouritesSlice';
import {BookSummary} from '../src/types';

const hobbit: BookSummary = {
  id: 'OL27482W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  year: 1937,
};
const dune: BookSummary = {
  id: 'OL893415W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  year: 1965,
};

describe('favourites reducer', () => {
  beforeEach(() => {
    (AsyncStorage.setItem as jest.Mock).mockClear();
  });

  test('starts empty and not hydrated', () => {
    const state = reducer(undefined, {type: '@@INIT'});
    expect(state.items).toEqual([]);
    expect(state.hydrated).toBe(false);
  });

  test('toggle adds a book, newest first, and toggling again removes it', () => {
    let state = reducer(undefined, toggle(hobbit));
    state = reducer(state, toggle(dune));
    expect(state.items.map(b => b.id)).toEqual([dune.id, hobbit.id]);

    state = reducer(state, toggle(hobbit));
    expect(state.items.map(b => b.id)).toEqual([dune.id]);
  });

  test('never stores duplicates of the same work ID', () => {
    let state = reducer(undefined, toggle(hobbit));
    state = reducer(state, toggle({...hobbit, title: 'Hobbit (copy)'}));
    expect(state.items).toHaveLength(0);
  });

  test('remove deletes by ID and persists the new list', () => {
    let state = reducer(undefined, toggle(hobbit));
    state = reducer(state, remove(hobbit.id));
    expect(state.items).toHaveLength(0);
    expect(AsyncStorage.setItem).toHaveBeenLastCalledWith(
      '@leaflink/favourites',
      JSON.stringify([]),
    );
  });

  test('hydrateFavourites restores persisted items after an app restart', () => {
    const state = reducer(
      undefined,
      hydrateFavourites.fulfilled([hobbit, dune], 'requestId'),
    );
    expect(state.hydrated).toBe(true);
    expect(state.items.map(b => b.id)).toEqual([hobbit.id, dune.id]);
  });
});

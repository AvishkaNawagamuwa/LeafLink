import React, {useEffect, useState} from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import {MainTabScreenProps} from '../../navigation/RootNavigator';
import {BookCard} from '../../components/BookCard';
import {
  BookListSkeleton,
  EmptyState,
  ErrorState,
} from '../../components/States';
import {
  extractApiErrorMessage,
  useSearchBooksQuery,
} from './booksApi';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {toggle} from '../favourites/favouritesSlice';
import {radius, spacing, useAppTheme} from '../../theme';

const SUGGESTIONS = ['J.R.R. Tolkien', 'Jane Austen', 'Dune', 'Roald Dahl'];

export default function SearchScreen({
  navigation,
}: MainTabScreenProps<'Search'>) {
  const {colors} = useAppTheme();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(s => s.favourites.items);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDebouncedQuery('');
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, 450);
    return () => clearTimeout(timer);
  }, [query]);

  const isTyping = query.trim().length > 0 && query.trim() !== debouncedQuery;

  const {
    data: books = [],
    isFetching,
    isError,
    error,
    refetch,
  } = useSearchBooksQuery(debouncedQuery, {
    skip: debouncedQuery.length === 0,
  });

  const showLoading = isTyping || isFetching;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.page, {backgroundColor: colors.background}]}>
      <View style={styles.header}>
        <Text style={[styles.title, {color: colors.text}]}>Discover Books</Text>
        <Text style={[styles.subtitle, {color: colors.muted}]}>
          Search millions of works across Open Library
        </Text>

        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <Feather name="search" size={18} color={colors.accent} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by book title or author"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={() => {
              Keyboard.dismiss();
              if (query.trim()) {
                setDebouncedQuery(query.trim());
              }
            }}
            style={[styles.input, {color: colors.text}]}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search query"
              onPress={() => {
                setQuery('');
                setDebouncedQuery('');
              }}
              style={styles.clearButton}>
              <Feather name="x-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {!query.trim() ? (
          <View style={styles.suggestionRow}>
            {SUGGESTIONS.map(item => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityLabel={`Search ${item}`}
                onPress={() => {
                  setQuery(item);
                  setDebouncedQuery(item);
                }}
                style={[
                  styles.suggestionChip,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}>
                <Feather name="compass" size={13} color={colors.accent} />
                <Text
                  style={[
                    styles.suggestionText,
                    {color: colors.textSecondary},
                  ]}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {showLoading ? (
        <View style={styles.skeletonWrap}>
          <BookListSkeleton count={4} />
        </View>
      ) : isError ? (
        <ErrorState
          message={extractApiErrorMessage(error, 'Search failed.')}
          retry={refetch}
        />
      ) : (
        <FlatList
          data={debouncedQuery ? books : []}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <BookCard
              book={item}
              favourite={favourites.some(f => f.id === item.id)}
              onPress={() => {
                Keyboard.dismiss();
                navigation.navigate('Details', {bookId: item.id});
              }}
              onToggle={() => dispatch(toggle(item))}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={debouncedQuery ? 'book' : 'search'}
              title={
                debouncedQuery
                  ? 'No matching books found'
                  : 'Start your next discovery'
              }
              message={
                debouncedQuery
                  ? `No Open Library works matched "${debouncedQuery}". Try another title or author.`
                  : 'Enter a book title or author above, or tap a suggested author chip.'
              }
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
    minHeight: 52,
    paddingLeft: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: spacing.sm,
    fontSize: 15,
  },
  clearButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  suggestionChip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  skeletonWrap: {
    paddingHorizontal: spacing.md,
    flex: 1,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
});

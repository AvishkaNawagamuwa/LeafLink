import React, {useEffect, useState} from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import {MainTabScreenProps} from '../../navigation/RootNavigator';
import {BookCard} from '../../components/BookCard';
import {LeafLinkLogo} from '../../components/LeafLinkLogo';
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
import {hydrateFavourites, toggle} from '../favourites/favouritesSlice';
import {radius, spacing, useAppTheme} from '../../theme';

const CURATED_SHELVES = [
  {label: 'Classic Literature', query: 'classic literature'},
  {label: 'Science Fiction', query: 'science fiction'},
  {label: 'Philosophy', query: 'philosophy'},
  {label: 'Mystery', query: 'mystery detective'},
  {label: 'Fantasy', query: 'epic fantasy'},
] as const;

export default function HomeScreen({navigation}: MainTabScreenProps<'Home'>) {
  const {colors} = useAppTheme();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(s => s.favourites.items);
  const hydrated = useAppSelector(s => s.favourites.hydrated);
  const user = useAppSelector(s => s.auth.user);

  const [selectedShelf, setSelectedShelf] = useState<string>(
    CURATED_SHELVES[0].query,
  );

  const {
    data: books = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSearchBooksQuery(selectedShelf);

  useEffect(() => {
    if (!hydrated) {
      dispatch(hydrateFavourites());
    }
  }, [dispatch, hydrated]);

  const initials = user?.firstName
    ? `${user.firstName[0]}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'LL';

  const headerComponent = (
    <View style={styles.headerWrap}>
      <View style={styles.brandBar}>
        <LeafLinkLogo size="sm" showTagline={false} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => navigation.navigate('Profile')}
          style={[
            styles.avatarButton,
            {
              backgroundColor: colors.accentSoft,
              borderColor: colors.border,
            },
          ]}>
          <Text style={[styles.avatarText, {color: colors.accent}]}>
            {initials}
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.greeting, {color: colors.muted}]}>
        Good reading{user?.firstName ? `, ${user.firstName}` : ''} • Discover •
        Save • Share
      </Text>
      <Text style={[styles.heading, {color: colors.text}]}>
        Curated stories ready to explore.
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search books or authors"
        onPress={() => navigation.navigate('Search')}
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}>
        <Feather name="search" size={18} color={colors.accent} />
        <Text style={[styles.searchPlaceholder, {color: colors.muted}]}>
          Search books, authors, or subjects…
        </Text>
        <Feather name="arrow-up-right" size={16} color={colors.muted} />
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shelfRow}>
        {CURATED_SHELVES.map(shelf => {
          const active = shelf.query === selectedShelf;
          return (
            <Pressable
              key={shelf.query}
              accessibilityRole="button"
              accessibilityLabel={`Filter by ${shelf.label}`}
              accessibilityState={{selected: active}}
              onPress={() => setSelectedShelf(shelf.query)}
              style={[
                styles.shelfChip,
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.shelfChipText,
                  {color: active ? colors.accentText : colors.textSecondary},
                ]}>
                {shelf.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, {color: colors.text}]}>
          Featured Shelf
        </Text>
        <Text style={[styles.sectionMeta, {color: colors.muted}]}>
          Open Library
        </Text>
      </View>
    </View>
  );

  if (isError && books.length === 0) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.page, {backgroundColor: colors.background}]}>
        <View style={styles.paddedHeader}>{headerComponent}</View>
        <ErrorState
          message={extractApiErrorMessage(
            error,
            "We couldn't load today's featured books.",
          )}
          retry={refetch}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.page, {backgroundColor: colors.background}]}>
      <FlatList
        data={isLoading ? [] : books}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        ListHeaderComponent={headerComponent}
        renderItem={({item}) => (
          <BookCard
            book={item}
            favourite={favourites.some(f => f.id === item.id)}
            onPress={() => navigation.navigate('Details', {bookId: item.id})}
            onToggle={() => dispatch(toggle(item))}
          />
        )}
        ListEmptyComponent={
          isLoading || isFetching ? (
            <BookListSkeleton count={4} />
          ) : (
            <EmptyState
              title="No books on this shelf"
              message="Try refreshing or selecting another literary shelf above."
              actionLabel="Reload shelf"
              onAction={refetch}
            />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  paddedHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  headerWrap: {
    marginBottom: spacing.xs,
  },
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  avatarButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  greeting: {
    fontSize: 13,
    fontWeight: '600',
  },
  heading: {
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 31,
    letterSpacing: -0.4,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  searchBar: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
  },
  shelfRow: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  shelfChip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  shelfChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionMeta: {
    fontSize: 12,
    fontWeight: '600',
  },
});

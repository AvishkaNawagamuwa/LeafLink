import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import {MainTabScreenProps} from '../../navigation/RootNavigator';
import {BookCard} from '../../components/BookCard';
import {EmptyState} from '../../components/States';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {toggle} from './favouritesSlice';
import {radius, spacing, useAppTheme} from '../../theme';

export default function FavouritesScreen({
  navigation,
}: MainTabScreenProps<'Favourites'>) {
  const {colors} = useAppTheme();
  const books = useAppSelector(s => s.favourites.items);
  const dispatch = useAppDispatch();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.page, {backgroundColor: colors.background}]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, {color: colors.text}]}>Favourites</Text>
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: colors.accentSoft,
                borderColor: colors.border,
              },
            ]}>
            <Feather name="bookmark" size={13} color={colors.accent} />
            <Text style={[styles.countText, {color: colors.accent}]}>
              {books.length} {books.length === 1 ? 'book' : 'books'}
            </Text>
          </View>
        </View>
        <Text style={[styles.subtitle, {color: colors.muted}]}>
          Saved locally on your device across restarts
        </Text>
      </View>

      <FlatList
        data={books}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({item}) => (
          <BookCard
            book={item}
            favourite
            onPress={() => navigation.navigate('Details', {bookId: item.id})}
            onToggle={() => dispatch(toggle(item))}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="Your reading shelf is empty"
            message="Tap the heart icon on any book in Home or Search to save it here for quick reading."
            actionLabel="Explore featured books"
            onAction={() => navigation.navigate('Home')}
          />
        }
      />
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
    paddingBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
});

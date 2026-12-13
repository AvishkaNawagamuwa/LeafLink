import React, {useState} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {BookSummary} from '../types';
import {coverUrl} from '../services/api';
import {FavouriteButton} from './FavouriteButton';
import {radius, spacing, useAppTheme} from '../theme';

type Props = {
  book: BookSummary;
  onPress: () => void;
  onToggle: () => void;
  favourite: boolean;
};

export function BookCard({book, onPress, onToggle, favourite}: Props) {
  const {colors} = useAppTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const uri = !imageFailed ? coverUrl(book.coverId, 'M') : undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${book.authors.join(', ')}`}
      onPress={onPress}
      style={({pressed}) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        pressed && {backgroundColor: colors.surfaceElevated},
      ]}>
      {uri ? (
        <Image
          source={{uri}}
          onError={() => setImageFailed(true)}
          style={[styles.cover, {backgroundColor: colors.surfaceMuted}]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.fallbackCover,
            {
              backgroundColor: colors.accentSoft,
              borderColor: colors.border,
            },
          ]}>
          <Feather name="book-open" size={22} color={colors.accent} />
          <Text
            numberOfLines={1}
            style={[styles.fallbackLabel, {color: colors.accent}]}>
            LeafLink
          </Text>
        </View>
      )}

      <View style={styles.info}>
        <Text
          numberOfLines={2}
          style={[styles.title, {color: colors.text}]}>
          {book.title}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.author, {color: colors.muted}]}>
          {book.authors.join(', ')}
        </Text>

        <View style={styles.metaRow}>
          <View
            style={[
              styles.badge,
              {backgroundColor: colors.surfaceMuted},
            ]}>
            <Feather name="calendar" size={11} color={colors.muted} />
            <Text style={[styles.badgeText, {color: colors.textSecondary}]}>
              {book.year || book.firstPublishYear || 'Classic'}
            </Text>
          </View>

          {book.editionCount ? (
            <View
              style={[
                styles.badge,
                {backgroundColor: colors.goldSoft},
              ]}>
              <Text style={[styles.badgeText, {color: colors.gold}]}>
                {book.editionCount} ed.
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <FavouriteButton favourite={favourite} onPress={onToggle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm + 4,
    minHeight: 120,
  },
  cover: {
    width: 74,
    height: 104,
    borderRadius: radius.sm,
  },
  fallbackCover: {
    width: 74,
    height: 104,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    gap: 6,
  },
  fallbackLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  info: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
  },
  author: {
    fontSize: 13,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    gap: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

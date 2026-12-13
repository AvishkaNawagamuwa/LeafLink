import React, {useEffect, useState} from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import {RootStackParamList} from '../../navigation/RootNavigator';
import {coverUrl} from '../../services/api';
import {
  buildBookDeepLink,
  buildBookShareMessage,
} from '../../services/deeplink';
import {
  extractApiErrorMessage,
  useGetBookDetailsQuery,
} from './booksApi';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {toggle} from '../favourites/favouritesSlice';
import {FavouriteButton} from '../../components/FavouriteButton';
import {ErrorState, LoadingState} from '../../components/States';
import {radius, spacing, useAppTheme} from '../../theme';

export default function DetailsScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Details'>) {
  const {colors} = useAppTheme();
  const {bookId} = route.params;
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [bookId]);

  const dispatch = useAppDispatch();
  const favourite = useAppSelector(s =>
    s.favourites.items.some(f => f.id === bookId),
  );

  const {
    data: book,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetBookDetailsQuery(bookId);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs');
    }
  };

  const topHeader = (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={handleBack}
        style={[
          styles.iconButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}>
        <Feather name="arrow-left" size={20} color={colors.text} />
      </Pressable>

      <Text
        numberOfLines={1}
        style={[styles.topBarTitle, {color: colors.textSecondary}]}>
        Book Details
      </Text>

      <View style={styles.topActions}>
        {book ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share book link"
              onPress={async () => {
                const payload = buildBookShareMessage(book);
                try {
                  await Share.share({
                    title: payload.title,
                    message: payload.message,
                  });
                } catch {
                  Alert.alert('Share unavailable', 'Unable to open Share menu.');
                }
              }}
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}>
              <Feather name="share-2" size={19} color={colors.accent} />
            </Pressable>

            <FavouriteButton
              elevated
              favourite={favourite}
              onPress={() =>
                dispatch(
                  toggle({
                    id: book.id,
                    title: book.title,
                    authors: book.authors,
                    year: book.year,
                    coverId: book.coverId,
                  }),
                )
              }
            />
          </>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safe, {backgroundColor: colors.background}]}>
        {topHeader}
        <LoadingState label="Loading work from Open Library…" />
      </SafeAreaView>
    );
  }

  if (isError || !book) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safe, {backgroundColor: colors.background}]}>
        {topHeader}
        <ErrorState
          icon="alert-circle"
          message={extractApiErrorMessage(
            error,
            'Unable to load this book from Open Library.',
          )}
          retry={refetch}
        />
      </SafeAreaView>
    );
  }

  const imageUri = !coverFailed ? coverUrl(book.coverId, 'L') : undefined;
  const deepLinkUrl = buildBookDeepLink(book.id);
  const summary = {
    id: book.id,
    title: book.title,
    authors: book.authors,
    year: book.year,
    coverId: book.coverId,
  };

  const handleShare = async () => {
    const payload = buildBookShareMessage(book);
    try {
      await Share.share({
        title: payload.title,
        message: payload.message,
      });
    } catch {
      Alert.alert('Share unavailable', 'Unable to open Share menu.');
    }
  };

  const primaryAuthorBio = book.authorProfiles?.find(a => Boolean(a.bio));

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safe, {backgroundColor: colors.background}]}>
      {topHeader}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}>
          {imageUri ? (
            <Image
              source={{uri: imageUri}}
              onError={() => setCoverFailed(true)}
              style={[styles.cover, {backgroundColor: colors.surfaceMuted}]}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.noCover,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.border,
                },
              ]}>
              <Feather name="book-open" size={42} color={colors.accent} />
              <Text style={[styles.noCoverText, {color: colors.accent}]}>
                No cover available
              </Text>
            </View>
          )}

          <Text style={[styles.title, {color: colors.text}]}>{book.title}</Text>
          <Text style={[styles.author, {color: colors.accent}]}>
            {book.authors.join(', ')}
          </Text>

          <View style={styles.metaChips}>
            <View
              style={[styles.metaChip, {backgroundColor: colors.surfaceMuted}]}>
              <Feather name="calendar" size={12} color={colors.muted} />
              <Text style={[styles.metaChipText, {color: colors.textSecondary}]}>
                {book.year ? `First published ${book.year}` : 'Classic work'}
              </Text>
            </View>

            <View
              style={[styles.metaChip, {backgroundColor: colors.goldSoft}]}>
              <Feather name="hash" size={12} color={colors.gold} />
              <Text style={[styles.metaChipText, {color: colors.gold}]}>
                {book.id}
              </Text>
            </View>

            {book.pages ? (
              <View
                style={[
                  styles.metaChip,
                  {backgroundColor: colors.surfaceMuted},
                ]}>
                <Text
                  style={[styles.metaChipText, {color: colors.textSecondary}]}>
                  {book.pages} pages
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.ctaRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                favourite ? 'Saved in favourites' : 'Save to favourites'
              }
              onPress={() => dispatch(toggle(summary))}
              style={[
                styles.ctaButton,
                {
                  backgroundColor: favourite
                    ? colors.dangerSoft
                    : colors.surface,
                  borderColor: favourite ? colors.danger : colors.border,
                },
              ]}>
              <Feather
                name="heart"
                size={17}
                color={favourite ? colors.danger : colors.text}
              />
              <Text
                style={[
                  styles.ctaButtonText,
                  {color: favourite ? colors.danger : colors.text},
                ]}>
                {favourite ? 'Saved' : 'Save'}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share via LeafLink"
              onPress={handleShare}
              style={[
                styles.ctaButtonPrimary,
                {backgroundColor: colors.accent},
              ]}>
              <Feather name="share-2" size={17} color={colors.accentText} />
              <Text
                style={[
                  styles.ctaButtonPrimaryText,
                  {color: colors.accentText},
                ]}>
                Share Book Link
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.deepLinkBadge,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}>
            <Feather name="link-2" size={14} color={colors.accent} />
            <Text
              selectable
              numberOfLines={1}
              style={[styles.deepLinkText, {color: colors.textSecondary}]}>
              {deepLinkUrl}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <Text style={[styles.sectionHeading, {color: colors.text}]}>
            About this book
          </Text>
          <Text style={[styles.body, {color: colors.textSecondary}]}>
            {book.description ||
              'Open Library has not published a detailed synopsis for this edition yet.'}
          </Text>
        </View>

        {book.authorProfiles && book.authorProfiles.length > 0 ? (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}>
            <Text style={[styles.sectionHeading, {color: colors.text}]}>
              Author Information
            </Text>
            {book.authorProfiles.map(author => (
              <View key={author.id} style={styles.authorItem}>
                <View style={styles.authorRow}>
                  <View
                    style={[
                      styles.authorAvatar,
                      {backgroundColor: colors.accentSoft},
                    ]}>
                    <Feather name="feather" size={16} color={colors.accent} />
                  </View>
                  <View style={styles.authorTextCol}>
                    <Text style={[styles.authorName, {color: colors.text}]}>
                      {author.name}
                    </Text>
                    <Text style={[styles.authorMeta, {color: colors.muted}]}>
                      {author.birthDate
                        ? `Born ${author.birthDate} • ${author.id}`
                        : `Open Library Author • ${author.id}`}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
            {primaryAuthorBio?.bio ? (
              <Text
                numberOfLines={5}
                style={[styles.authorBio, {color: colors.textSecondary}]}>
                {primaryAuthorBio.bio}
              </Text>
            ) : null}
          </View>
        ) : null}

        {book.subjects.length > 0 ? (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}>
            <Text style={[styles.sectionHeading, {color: colors.text}]}>
              Subjects & Themes
            </Text>
            <View style={styles.subjectWrap}>
              {book.subjects.map(subject => (
                <View
                  key={subject}
                  style={[
                    styles.subjectPill,
                    {
                      backgroundColor: colors.accentSoft,
                      borderColor: colors.border,
                    },
                  ]}>
                  <Text style={[styles.subjectText, {color: colors.accent}]}>
                    {subject}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  topBarTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginHorizontal: spacing.sm,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerSpacer: {
    width: 48,
    height: 48,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cover: {
    width: 196,
    height: 288,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  noCover: {
    width: 196,
    height: 288,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  noCoverText: {
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  author: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
  },
  metaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    gap: 5,
  },
  metaChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ctaRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  ctaButton: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ctaButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  ctaButtonPrimary: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaButtonPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  deepLinkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    gap: spacing.sm,
  },
  deepLinkText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
  },
  authorItem: {
    marginBottom: spacing.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorTextCol: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
  },
  authorMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  authorBio: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  subjectWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  subjectPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

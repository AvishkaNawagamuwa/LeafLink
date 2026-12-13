import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {radius, spacing, useAppTheme} from '../theme';

type Props = {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  centered?: boolean;
};

const ICON_SIZES = {
  sm: 36,
  md: 56,
  lg: 84,
} as const;

const TITLE_SIZES = {
  sm: 20,
  md: 30,
  lg: 38,
} as const;

export function LeafLinkLogo({
  size = 'md',
  showTagline = true,
  centered = false,
}: Props) {
  const {colors} = useAppTheme();
  const iconSize = ICON_SIZES[size];
  const titleSize = TITLE_SIZES[size];

  return (
    <View style={[styles.container, centered && styles.centered]}>
      <View style={[styles.row, size === 'lg' && styles.column]}>
        <View
          style={[
            styles.emblemWrap,
            {
              width: iconSize,
              height: iconSize,
              borderRadius: Math.round(iconSize * 0.28),
              borderColor: colors.border,
              backgroundColor: colors.accentSoft,
            },
          ]}>
          <Image
            source={require('../assets/leaflink-icon.png')}
            style={{width: iconSize, height: iconSize}}
            resizeMode="contain"
          />
          <View
            style={[
              styles.linkBadge,
              {
                backgroundColor: colors.gold,
                borderColor: colors.surface,
              },
            ]}>
            <Feather
              name="link-2"
              size={size === 'sm' ? 9 : 11}
              color="#FFFFFF"
            />
          </View>
        </View>

        <View
          style={[
            size === 'lg' ? styles.wordmarkCentered : styles.wordmarkInline,
          ]}>
          <View style={styles.wordRow}>
            <Text style={[styles.leafWord, {fontSize: titleSize, color: colors.accent}]}>
              Leaf
            </Text>
            <Text style={[styles.linkWord, {fontSize: titleSize, color: colors.text}]}>
              Link
            </Text>
          </View>
          {showTagline ? (
            <Text
              style={[
                styles.tagline,
                {color: colors.muted},
                size === 'lg' && styles.taglineLg,
              ]}>
              Discover • Save • Share
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  centered: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  emblemWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  linkBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkInline: {
    marginLeft: spacing.md,
  },
  wordmarkCentered: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  leafWord: {
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  linkWord: {
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  taglineLg: {
    fontSize: 13,
    marginTop: spacing.xs,
  },
});

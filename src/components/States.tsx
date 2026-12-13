import React, {useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {radius, spacing, useAppTheme} from '../theme';

export function LoadingState({label = 'Loading books…'}: {label?: string}) {
  const {colors} = useAppTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={[styles.muted, {color: colors.muted}]}>{label}</Text>
    </View>
  );
}

export function BookListSkeleton({count = 4}: {count?: number}) {
  const {colors} = useAppTheme();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <View style={styles.skeletonList} accessibilityLabel="Loading books">
      {Array.from({length: count}).map((_, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.skeletonCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pulse,
            },
          ]}>
          <View
            style={[
              styles.skeletonCover,
              {backgroundColor: colors.skeleton},
            ]}
          />
          <View style={styles.skeletonBody}>
            <View
              style={[
                styles.skeletonLineWide,
                {backgroundColor: colors.skeleton},
              ]}
            />
            <View
              style={[
                styles.skeletonLineMed,
                {backgroundColor: colors.skeleton},
              ]}
            />
            <View
              style={[
                styles.skeletonBadge,
                {backgroundColor: colors.skeleton},
              ]}
            />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

export function ErrorState({
  message,
  retry,
  icon = 'wifi-off',
}: {
  message: string;
  retry: () => void;
  icon?: string;
}) {
  const {colors} = useAppTheme();
  return (
    <View style={styles.center}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.dangerSoft,
            borderColor: colors.danger,
          },
        ]}>
        <Feather name={icon} size={26} color={colors.danger} />
      </View>
      <Text style={[styles.stateTitle, {color: colors.text}]}>
        Something went wrong
      </Text>
      <Text style={[styles.errorMessage, {color: colors.muted}]}>
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Try again"
        onPress={retry}
        style={[styles.button, {backgroundColor: colors.accent}]}>
        <Feather name="refresh-cw" size={16} color={colors.accentText} />
        <Text style={[styles.buttonText, {color: colors.accentText}]}>
          Try again
        </Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  message,
  icon = 'book-open',
  actionLabel,
  onAction,
}: {
  title?: string;
  message: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const {colors} = useAppTheme();
  return (
    <View style={styles.center}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.accentSoft,
            borderColor: colors.border,
          },
        ]}>
        <Feather name={icon} size={26} color={colors.accent} />
      </View>
      <Text style={[styles.stateTitle, {color: colors.text}]}>{title}</Text>
      <Text style={[styles.emptyMessage, {color: colors.muted}]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={[styles.button, {backgroundColor: colors.accent}]}>
          <Text style={[styles.buttonText, {color: colors.accentText}]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    flex: 1,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  muted: {
    marginTop: spacing.md,
    fontSize: 14,
  },
  emptyMessage: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 280,
  },
  errorMessage: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: spacing.lg,
    maxWidth: 280,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 14,
  },
  skeletonList: {
    paddingVertical: spacing.xs,
  },
  skeletonCard: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm + 2,
    minHeight: 118,
  },
  skeletonCover: {
    width: 74,
    height: 104,
    borderRadius: radius.sm,
  },
  skeletonBody: {
    flex: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    gap: 10,
  },
  skeletonLineWide: {
    height: 16,
    borderRadius: 6,
    width: '86%',
  },
  skeletonLineMed: {
    height: 13,
    borderRadius: 6,
    width: '58%',
  },
  skeletonBadge: {
    height: 20,
    borderRadius: 10,
    width: 76,
    marginTop: 4,
  },
});

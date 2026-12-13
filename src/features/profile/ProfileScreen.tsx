import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import {MainTabScreenProps} from '../../navigation/RootNavigator';
import {LeafLinkLogo} from '../../components/LeafLinkLogo';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {signOut} from '../auth/authSlice';
import {setMode} from '../preferences/preferencesSlice';
import {radius, spacing, useAppTheme} from '../../theme';

export default function ProfileScreen({
  navigation,
}: MainTabScreenProps<'Profile'>) {
  const {colors, isDark} = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const count = useAppSelector(s => s.favourites.items.length);

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'LeafLink Reader';
  const initials = user?.firstName
    ? `${user.firstName[0]}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'LL';

  const confirmLogout = () => {
    Alert.alert(
      'Sign out of LeafLink?',
      'Your Keychain session token will be cleared. Your saved favourites and theme preference will remain on this device.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => {
            dispatch(signOut());
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, {backgroundColor: colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, {color: colors.text}]}>Profile</Text>
          <LeafLinkLogo size="sm" showTagline={false} />
        </View>

        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.userRow}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.border,
                },
              ]}>
              <Text style={[styles.avatarText, {color: colors.accent}]}>
                {initials}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.name, {color: colors.text}]}>
                {fullName}
              </Text>
              <Text style={[styles.username, {color: colors.accent}]}>
                @{user?.username || 'reader'}
              </Text>
              <Text style={[styles.email, {color: colors.muted}]}>
                {user?.email || 'Authenticated via Keychain'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.securityPill,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}>
            <Feather name="lock" size={14} color={colors.accent} />
            <Text
              style={[styles.securityText, {color: colors.textSecondary}]}>
              Session token secured in Keychain / Android Keystore
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View saved favourites"
            onPress={() => navigation.navigate('Favourites')}
            style={[
              styles.statButton,
              {
                backgroundColor: colors.accentSoft,
                borderColor: colors.border,
              },
            ]}>
            <View style={styles.statLeft}>
              <Feather name="heart" size={17} color={colors.accent} />
              <Text style={[styles.statLabel, {color: colors.text}]}>
                Saved Favourites
              </Text>
            </View>
            <View style={styles.statRight}>
              <Text style={[styles.statValue, {color: colors.accent}]}>
                {count} {count === 1 ? 'book' : 'books'}
              </Text>
              <Feather name="chevron-right" size={16} color={colors.accent} />
            </View>
          </Pressable>
        </View>

        <View
          style={[
            styles.settingsCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <Text style={[styles.sectionLabel, {color: colors.muted}]}>
            APPEARANCE & FEATURES
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.settingIcon,
                  {backgroundColor: colors.surfaceMuted},
                ]}>
                <Feather
                  name={isDark ? 'moon' : 'sun'}
                  size={17}
                  color={colors.accent}
                />
              </View>
              <View>
                <Text style={[styles.settingTitle, {color: colors.text}]}>
                  Dark mode
                </Text>
                <Text style={[styles.settingHint, {color: colors.muted}]}>
                  Remembered across app restarts
                </Text>
              </View>
            </View>

            <Switch
              accessibilityLabel="Toggle dark mode"
              value={isDark}
              onValueChange={enabled => {
                dispatch(setMode(enabled ? 'dark' : 'light'));
              }}
              trackColor={{false: colors.border, true: colors.accent}}
              thumbColor="#FFFFFF"
            />
          </View>

          <View
            style={[styles.divider, {backgroundColor: colors.border}]}
          />

          <View style={styles.infoBlock}>
            <View style={styles.infoHeader}>
              <Feather name="share-2" size={15} color={colors.gold} />
              <Text style={[styles.infoTitle, {color: colors.text}]}>
                Share & Deep Link Scheme
              </Text>
            </View>
            <Text style={[styles.infoBody, {color: colors.muted}]}>
              LeafLink connects directly to Open Library works using the{' '}
              <Text style={[styles.codeText, {color: colors.accent}]}>
                leaflink://book/&lt;workId&gt;
              </Text>{' '}
              custom URI scheme for instant warm and cold deep-link navigation.
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={confirmLogout}
          style={[
            styles.logoutButton,
            {
              backgroundColor: colors.dangerSoft,
              borderColor: colors.danger,
            },
          ]}>
          <Feather name="log-out" size={18} color={colors.danger} />
          <Text style={[styles.logoutText, {color: colors.danger}]}>
            Sign out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  profileCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
  },
  username: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  email: {
    fontSize: 13,
    marginTop: 2,
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.sm,
    borderWidth: 1,
    gap: spacing.sm,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  statButton: {
    minHeight: 48,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  statRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  settingsCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: spacing.md,
  },
  settingRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingHint: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  infoBlock: {
    gap: 6,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoBody: {
    fontSize: 13,
    lineHeight: 20,
  },
  codeText: {
    fontWeight: '700',
  },
  logoutButton: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

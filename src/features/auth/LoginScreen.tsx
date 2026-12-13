import React, {useRef} from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {ScrollViewInstance, TextInputInstance} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import Feather from 'react-native-vector-icons/Feather';
import {RootStackParamList} from '../../navigation/RootNavigator';
import {Input} from '../../components/Input';
import {LeafLinkLogo} from '../../components/LeafLinkLogo';
import {loginSchema, LoginValues} from './validation';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {clearAuthError, signIn} from './authSlice';
import {radius, spacing, useAppTheme} from '../../theme';

export default function LoginScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Login'>) {
  const {colors} = useAppTheme();
  const dispatch = useAppDispatch();
  const {error, status} = useAppSelector(s => s.auth);
  const isSubmitting = status === 'submitting';

  const scrollRef = useRef<ScrollViewInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const fieldPositions = useRef<Record<string, number>>({});
  const cardOffsetY = useRef<number>(0);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {username: '', password: ''},
  });

  const scrollToField = (key: string) => {
    const fieldY = fieldPositions.current[key] ?? 0;
    const targetY = Math.max(0, cardOffsetY.current + fieldY - 72);
    setTimeout(() => {
      scrollRef.current?.scrollTo({y: targetY, animated: true});
    }, 120);
  };

  const submit = form.handleSubmit(values => {
    Keyboard.dismiss();
    dispatch(signIn(values));
  });

  const fillDemoAccount = () => {
    dispatch(clearAuthError());
    form.setValue('username', 'emilys', {shouldValidate: true});
    form.setValue('password', 'emilyspass', {shouldValidate: true});
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safe, {backgroundColor: colors.background}]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 12}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}>
          <Pressable
            accessible={false}
            onPress={Keyboard.dismiss}
            style={styles.heroSection}>
            <LeafLinkLogo size="md" showTagline />
            <Text style={[styles.title, {color: colors.text}]}>
              Welcome back to your reading sanctuary.
            </Text>
            <Text style={[styles.subtitle, {color: colors.muted}]}>
              Sign in to explore Open Library classics, curate persistent
              favourites, and share instant book links.
            </Text>
          </Pressable>

          <View
            onLayout={e => {
              cardOffsetY.current = e.nativeEvent.layout.y;
            }}
            style={[
              styles.card,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}>
            {error ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderColor: colors.danger,
                  },
                ]}>
                <Feather name="alert-triangle" size={16} color={colors.danger} />
                <Text style={[styles.errorText, {color: colors.danger}]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Controller
              control={form.control}
              name="username"
              render={({field, fieldState}) => (
                <Input
                  label="Username"
                  icon="user"
                  placeholder="Enter your username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={text => {
                    if (error) {
                      dispatch(clearAuthError());
                    }
                    field.onChange(text);
                  }}
                  onLayoutY={y => {
                    fieldPositions.current.username = y;
                  }}
                  onFocus={() => scrollToField('username')}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={form.control}
              name="password"
              render={({field, fieldState}) => (
                <Input
                  ref={passwordRef}
                  label="Password"
                  icon="lock"
                  placeholder="Enter your password"
                  isPassword
                  autoCapitalize="none"
                  returnKeyType="done"
                  value={field.value}
                  onChangeText={text => {
                    if (error) {
                      dispatch(clearAuthError());
                    }
                    field.onChange(text);
                  }}
                  onLayoutY={y => {
                    fieldPositions.current.password = y;
                  }}
                  onFocus={() => scrollToField('password')}
                  onSubmitEditing={() => {
                    submit();
                  }}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign in"
              disabled={isSubmitting}
              onPress={() => {
                submit();
              }}
              style={({pressed}) => [
                styles.primaryButton,
                {backgroundColor: colors.accent},
                (pressed || isSubmitting) && styles.buttonPressed,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator color={colors.accentText} size="small" />
              ) : (
                <>
                  <Text
                    style={[
                      styles.primaryButtonText,
                      {color: colors.accentText},
                    ]}>
                    Sign in
                  </Text>
                  <Feather
                    name="arrow-right"
                    size={18}
                    color={colors.accentText}
                  />
                </>
              )}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fill demo credentials"
              onPress={fillDemoAccount}
              style={[
                styles.demoChip,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.border,
                },
              ]}>
              <Feather name="key" size={14} color={colors.accent} />
              <Text style={[styles.demoChipText, {color: colors.accent}]}>
                Use DummyJSON demo account (emilys)
              </Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create an account"
            onPress={() => {
              dispatch(clearAuthError());
              navigation.navigate('Register');
            }}
            style={styles.secondaryLink}>
            <Text style={[styles.secondaryMuted, {color: colors.muted}]}>
              New to LeafLink?{' '}
            </Text>
            <Text style={[styles.secondaryAccent, {color: colors.accent}]}>
              Create an account
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    justifyContent: 'center',
  },
  heroSection: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    marginTop: spacing.lg,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  demoChip: {
    minHeight: 48,
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  demoChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryLink: {
    minHeight: 48,
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryMuted: {
    fontSize: 14,
  },
  secondaryAccent: {
    fontSize: 14,
    fontWeight: '700',
  },
});

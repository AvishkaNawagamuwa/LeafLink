import React, {useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {registerSchema, RegisterValues} from './validation';
import {register} from '../../services/api';
import {radius, spacing, useAppTheme} from '../../theme';

export default function RegisterScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Register'>) {
  const {colors} = useAppTheme();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const cardOffsetY = useRef<number>(0);
  const fieldPositions = useRef<Record<string, number>>({});

  const lastNameRef = useRef<TextInputInstance>(null);
  const usernameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const scrollToField = (key: string) => {
    const fieldY = fieldPositions.current[key] ?? 0;
    const targetY = Math.max(0, cardOffsetY.current + fieldY - 72);
    setTimeout(() => {
      scrollRef.current?.scrollTo({y: targetY, animated: true});
    }, 120);
  };

  const submit = form.handleSubmit(async values => {
    Keyboard.dismiss();
    setError('');
    setSubmitting(true);
    try {
      await register(values);
      Alert.alert(
        'Simulated Registration Complete',
        'DummyJSON accepted the registration request (POST /users/add). Because DummyJSON does not persist new users on its demo backend, please sign in using an existing DummyJSON demo account (e.g., emilys).',
        [{text: 'Continue to Sign In', onPress: () => navigation.navigate('Login')}],
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Registration could not be completed.',
      );
    } finally {
      setSubmitting(false);
    }
  });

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
          <View style={styles.topRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to sign in"
              onPress={() => navigation.goBack()}
              style={[
                styles.backBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}>
              <Feather name="arrow-left" size={20} color={colors.text} />
            </Pressable>
            <LeafLinkLogo size="sm" showTagline={false} />
          </View>

          <Pressable accessible={false} onPress={Keyboard.dismiss}>
            <Text style={[styles.title, {color: colors.text}]}>
              Create your LeafLink profile
            </Text>
            <View
              style={[
                styles.noticeBox,
                {
                  backgroundColor: colors.goldSoft,
                  borderColor: colors.border,
                },
              ]}>
              <Feather name="info" size={16} color={colors.gold} />
              <Text style={[styles.noticeText, {color: colors.textSecondary}]}>
                Simulated registration via DummyJSON (POST /users/add). New
                accounts are not persisted on DummyJSON; use a valid demo
                account to sign in.
              </Text>
            </View>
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
              name="firstName"
              render={({field, fieldState}) => (
                <Input
                  label="First name"
                  icon="user"
                  placeholder="e.g. Emily"
                  autoCapitalize="words"
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.firstName = y;
                  }}
                  onFocus={() => scrollToField('firstName')}
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={form.control}
              name="lastName"
              render={({field, fieldState}) => (
                <Input
                  ref={lastNameRef}
                  label="Last name"
                  icon="user"
                  placeholder="e.g. Johnson"
                  autoCapitalize="words"
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.lastName = y;
                  }}
                  onFocus={() => scrollToField('lastName')}
                  onSubmitEditing={() => usernameRef.current?.focus()}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={form.control}
              name="username"
              render={({field, fieldState}) => (
                <Input
                  ref={usernameRef}
                  label="Username"
                  icon="at-sign"
                  placeholder="e.g. emilyreader"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.username = y;
                  }}
                  onFocus={() => scrollToField('username')}
                  onSubmitEditing={() => emailRef.current?.focus()}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={form.control}
              name="email"
              render={({field, fieldState}) => (
                <Input
                  ref={emailRef}
                  label="Email address"
                  icon="mail"
                  placeholder="e.g. emily@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.email = y;
                  }}
                  onFocus={() => scrollToField('email')}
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
                  placeholder="Minimum 6 characters"
                  isPassword
                  autoCapitalize="none"
                  returnKeyType="next"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.password = y;
                  }}
                  onFocus={() => scrollToField('password')}
                  onSubmitEditing={() => confirmRef.current?.focus()}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={form.control}
              name="confirmPassword"
              render={({field, fieldState}) => (
                <Input
                  ref={confirmRef}
                  label="Confirm password"
                  icon="shield"
                  placeholder="Re-enter your password"
                  isPassword
                  autoCapitalize="none"
                  returnKeyType="done"
                  value={field.value}
                  onChangeText={field.onChange}
                  onLayoutY={y => {
                    fieldPositions.current.confirmPassword = y;
                  }}
                  onFocus={() => scrollToField('confirmPassword')}
                  onSubmitEditing={() => {
                    submit();
                  }}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create account"
              disabled={submitting}
              onPress={() => {
                submit();
              }}
              style={({pressed}) => [
                styles.primaryButton,
                {backgroundColor: colors.accent},
                (pressed || submitting) && styles.buttonPressed,
              ]}>
              {submitting ? (
                <ActivityIndicator color={colors.accentText} size="small" />
              ) : (
                <>
                  <Text
                    style={[
                      styles.primaryButtonText,
                      {color: colors.accentText},
                    ]}>
                    Create account
                  </Text>
                  <Feather
                    name="user-plus"
                    size={18}
                    color={colors.accentText}
                  />
                </>
              )}
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Already have an account? Sign in"
            onPress={() => navigation.goBack()}
            style={styles.backLink}>
            <Text style={[styles.backLinkMuted, {color: colors.muted}]}>
              Already have an account?{' '}
            </Text>
            <Text style={[styles.backLinkAccent, {color: colors.accent}]}>
              Sign in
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
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl + 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: spacing.sm,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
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
  backLink: {
    minHeight: 48,
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backLinkMuted: {
    fontSize: 14,
  },
  backLinkAccent: {
    fontSize: 14,
    fontWeight: '700',
  },
});

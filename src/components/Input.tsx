import React, {forwardRef, useState} from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import type {TextInputInstance} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {radius, spacing, useAppTheme} from '../theme';

export type InputProps = TextInputProps & {
  label: string;
  error?: string;
  icon?: string;
  isPassword?: boolean;
  onLayoutY?: (y: number) => void;
};

export const Input = forwardRef<TextInputInstance, InputProps>(function InputField(
  {
    label,
    error,
    icon,
    isPassword = false,
    secureTextEntry,
    onLayoutY,
    onFocus,
    onBlur,
    style,
    ...props
  },
  ref,
) {
  const {colors} = useAppTheme();
  const passwordMode = isPassword || Boolean(secureTextEntry);
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleLayout = (event: LayoutChangeEvent) => {
    if (onLayoutY) {
      onLayoutY(event.nativeEvent.layout.y);
    }
  };

  const borderColor = error
    ? colors.danger
    : focused
    ? colors.accent
    : colors.border;

  return (
    <View style={styles.wrap} onLayout={handleLayout}>
      <Text style={[styles.label, {color: colors.textSecondary}]}>{label}</Text>
      <View
        style={[
          styles.fieldRow,
          {
            backgroundColor: colors.surface,
            borderColor,
          },
          focused && styles.fieldFocused,
        ]}>
        {icon ? (
          <View style={styles.leadingIcon}>
            <Feather
              name={icon}
              size={18}
              color={focused ? colors.accent : colors.muted}
            />
          </View>
        ) : null}

        <TextInput
          ref={ref}
          placeholderTextColor={colors.muted}
          secureTextEntry={passwordMode ? !revealed : false}
          autoCorrect={passwordMode ? false : props.autoCorrect}
          spellCheck={passwordMode ? false : props.spellCheck}
          autoComplete={passwordMode ? 'off' : props.autoComplete}
          multiline={false}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            {color: colors.text},
            icon ? styles.inputWithIcon : null,
            passwordMode ? styles.inputWithToggle : null,
            style,
          ]}
          {...props}
        />

        {passwordMode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            onPress={() => setRevealed(prev => !prev)}
            hitSlop={8}
            style={styles.eyeButton}>
            <Feather
              name={revealed ? 'eye-off' : 'eye'}
              size={19}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={13} color={colors.danger} />
          <Text style={[styles.error, {color: colors.danger}]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
    minHeight: 52,
  },
  fieldFocused: {
    borderWidth: 1.8,
  },
  leadingIcon: {
    paddingLeft: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  inputWithIcon: {
    paddingLeft: spacing.sm,
  },
  inputWithToggle: {
    paddingRight: spacing.xs,
  },
  eyeButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 5,
  },
  error: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});

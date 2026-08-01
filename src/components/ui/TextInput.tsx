import { forwardRef, useState } from 'react';
import {
  StyleSheet,
  TextInput as RNTextInput,
  type TextInputProps as RNTextInputProps,
} from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, textStyles } from '@/theme';

export type TextInputProps = RNTextInputProps & {
  /** Zmienia obramowanie na kolor błędu. Komunikat wyświetla `FormField`. */
  hasError?: boolean;
};

/**
 * Samo pole tekstowe. Etykieta, podpowiedź i komunikat błędu należą do `FormField` —
 * dzięki temu pole daje się użyć również poza formularzem.
 */
export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput(
  { hasError = false, style, onFocus, onBlur, multiline, ...rest },
  ref,
) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <RNTextInput
      ref={ref}
      placeholderTextColor={colors.textMuted}
      multiline={multiline}
      onFocus={(event) => {
        setIsFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setIsFocused(false);
        onBlur?.(event);
      }}
      style={[
        styles.input,
        multiline && styles.multiline,
        isFocused && styles.focused,
        hasError && styles.error,
        rest.editable === false && styles.disabled,
        style,
      ]}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  input: {
    ...textStyles.body,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  multiline: {
    minHeight: MIN_TOUCH_TARGET * 2,
    textAlignVertical: 'top',
  },
  focused: {
    borderColor: colors.borderFocus,
  },
  error: {
    borderColor: colors.danger,
  },
  disabled: {
    backgroundColor: colors.disabled,
    color: colors.textDisabled,
  },
});

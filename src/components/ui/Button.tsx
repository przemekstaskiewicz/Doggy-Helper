import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, textStyles } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const BACKGROUND: Record<ButtonVariant, string> = {
  primary: colors.primary,
  secondary: colors.primarySurface,
  ghost: 'transparent',
  danger: colors.danger,
};

const LABEL_COLOR: Record<ButtonVariant, string> = {
  primary: colors.textInverse,
  secondary: colors.primaryDark,
  ghost: colors.primaryDark,
  danger: colors.textInverse,
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  // Trwająca operacja blokuje przycisk tak samo jak `disabled` — inaczej
  // dwukrotne dotknięcie wysyła dwa razy ten sam zapis.
  const isInactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        { backgroundColor: BACKGROUND[variant] },
        variant === 'ghost' && styles.ghost,
        fullWidth && styles.fullWidth,
        pressed && !isInactive && styles.pressed,
        isInactive && styles.inactive,
        style,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={LABEL_COLOR[variant]} />
        ) : (
          <Text
            style={[textStyles.button, { color: LABEL_COLOR[variant] }]}
            numberOfLines={1}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  md: {
    paddingVertical: spacing.md,
  },
  lg: {
    paddingVertical: spacing.lg,
  },
  ghost: {
    paddingHorizontal: spacing.md,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  pressed: {
    opacity: 0.85,
  },
  inactive: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});

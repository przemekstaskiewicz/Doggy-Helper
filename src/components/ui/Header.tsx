import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '@/locales';
import { colors, MIN_TOUCH_TARGET, spacing, textStyles } from '@/theme';

export type HeaderProps = {
  title: string;
  subtitle?: string;
  /** Podanie funkcji pokazuje przycisk powrotu po lewej stronie. */
  onBack?: () => void;
  /** Dowolny element po prawej stronie — zwykle przycisk akcji. */
  right?: ReactNode;
};

/**
 * Nagłówek ekranu do użycia tam, gdzie nagłówek nawigacji jest wyłączony
 * albo potrzebny jest podtytuł.
 */
export function Header({ title, subtitle, onBack, right }: HeaderProps) {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Text style={styles.backLabel}>←</Text>
        </Pressable>
      ) : null}

      <View style={styles.titles}>
        <Text style={textStyles.h2} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text style={textStyles.bodySmall} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  back: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backLabel: {
    ...textStyles.h2,
    color: colors.primaryDark,
  },
  pressed: {
    opacity: 0.6,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  right: {
    flexShrink: 0,
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, textStyles } from '@/theme';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
};

const BACKGROUND: Record<BadgeTone, string> = {
  neutral: colors.surface,
  success: colors.successSurface,
  warning: colors.warningSurface,
  danger: colors.dangerSurface,
  info: colors.infoSurface,
};

const FOREGROUND: Record<BadgeTone, string> = {
  neutral: colors.textSecondary,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  info: colors.info,
};

/** Krótka etykieta statusu — typ zdarzenia, nasilenie alergii, stan terminu. */
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: BACKGROUND[tone] }]}>
      <Text style={[styles.label, { color: FOREGROUND[tone] }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    ...textStyles.caption,
    fontWeight: '600',
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles } from '@/theme';

import { Button } from './Button';

export type EmptyStateProps = {
  title: string;
  description?: string;
  /** Symbol nad tekstem. Domyślnie łapa — motyw przewodni aplikacji. */
  icon?: string;
  /** Główna akcja wyprowadzająca ze stanu pustego. */
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
};

/**
 * Stan pusty. Obowiązkowy na każdym ekranie z listą — pusty ekran bez podpowiedzi
 * wygląda jak awaria (docs/09-conventions.md).
 */
export function EmptyState({
  title,
  description,
  icon = '🐾',
  actionLabel,
  onAction,
  testID,
}: EmptyStateProps) {
  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.icon} accessibilityElementsHidden>
        {icon}
      </Text>
      <Text style={[textStyles.h3, styles.centered]}>{title}</Text>
      {description ? (
        <Text style={[textStyles.bodySmall, styles.centered]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  icon: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.lg,
  },
});

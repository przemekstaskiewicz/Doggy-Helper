import { StyleSheet, Text, View } from 'react-native';

import { t } from '@/locales';
import { spacing, textStyles } from '@/theme';

import { Button } from './Button';

export type ErrorStateProps = {
  /** Domyślnie „Coś poszło nie tak". */
  title?: string;
  /**
   * Komunikat dla użytkownika — zawsze po polsku, przepuszczony przez
   * `src/lib/errors.ts`. Surowy błąd bazy nigdy nie trafia na ekran.
   */
  description?: string;
  onRetry?: () => void;
  testID?: string;
};

export function ErrorState({ title, description, onRetry, testID }: ErrorStateProps) {
  return (
    <View style={styles.container} accessibilityRole="alert" testID={testID}>
      <Text style={styles.icon} accessibilityElementsHidden>
        ⚠️
      </Text>
      <Text style={[textStyles.h3, styles.centered]}>{title ?? t('states.errorTitle')}</Text>
      <Text style={[textStyles.bodySmall, styles.centered]}>
        {description ?? t('states.errorDescription')}
      </Text>
      {onRetry ? (
        <Button
          title={t('common.retry')}
          onPress={onRetry}
          variant="secondary"
          style={styles.action}
        />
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
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.lg,
  },
});

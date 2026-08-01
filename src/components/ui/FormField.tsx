import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { t } from '@/locales';
import { colors, spacing, textStyles } from '@/theme';

export type FormFieldProps = {
  label: string;
  children: ReactNode;
  /** Komunikat błędu walidacji. Zastępuje podpowiedź, gdy jest obecny. */
  error?: string | undefined;
  /** Podpowiedź pod polem, widoczna gdy nie ma błędu. */
  hint?: string;
  /** Dopisuje „(opcjonalne)" do etykiety. Pola wymagane nie są oznaczane gwiazdką. */
  optional?: boolean;
};

/**
 * Otoczka pola formularza: etykieta, treść, komunikat błędu lub podpowiedź.
 *
 * Oznaczamy pola opcjonalne, a nie wymagane — w formularzach tej aplikacji
 * wymagane jest zwykle jedno pole, więc gwiazdki przy reszcie byłyby szumem.
 */
export function FormField({ label, children, error, hint, optional = false }: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {optional ? <Text style={styles.optional}> ({t('common.optional')})</Text> : null}
      </Text>

      {children}

      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    ...textStyles.label,
  },
  optional: {
    ...textStyles.caption,
  },
  error: {
    ...textStyles.caption,
    color: colors.danger,
  },
  hint: {
    ...textStyles.caption,
  },
});

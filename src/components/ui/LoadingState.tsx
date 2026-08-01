import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { t } from '@/locales';
import { colors, spacing, textStyles } from '@/theme';

export type LoadingStateProps = {
  /** Tekst pod wskaźnikiem. Domyślnie „Ładowanie…". */
  label?: string;
  /** Wariant kompaktowy — do użycia wewnątrz karty lub sekcji. */
  inline?: boolean;
  testID?: string;
};

export function LoadingState({ label, inline = false, testID }: LoadingStateProps) {
  const text = label ?? t('states.loading');

  return (
    <View
      style={[styles.container, inline && styles.inline]}
      accessibilityRole="progressbar"
      accessibilityLabel={text}
      testID={testID}
    >
      <ActivityIndicator size={inline ? 'small' : 'large'} color={colors.primary} />
      {!inline ? <Text style={textStyles.bodySmall}>{text}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
  inline: {
    flex: 0,
    paddingVertical: spacing.lg,
  },
});

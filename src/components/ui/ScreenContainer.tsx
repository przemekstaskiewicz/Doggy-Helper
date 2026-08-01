import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

export type ScreenContainerProps = {
  children: ReactNode;
  /** Zawija treść w ScrollView. Wyłącz dla ekranów z własną listą (FlatList). */
  scrollable?: boolean;
  /** Wyłącza domyślny padding poziomy — dla list dochodzących do krawędzi. */
  noPadding?: boolean;
  /** Element przyklejony do dolnej krawędzi, nad obszarem bezpiecznym. */
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * Wspólna ramka ekranu: tło, obszary bezpieczne, padding i unikanie klawiatury.
 *
 * Górny obszar bezpieczny obsługuje nagłówek nawigacji, więc tutaj respektujemy
 * wyłącznie dolny — inaczej ekrany z nagłówkiem miałyby podwójny odstęp u góry.
 */
export function ScreenContainer({
  children,
  scrollable = false,
  noPadding = false,
  footer,
  style,
  testID,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, spacing.lg);

  const content = scrollable ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        !noPadding && styles.padded,
        { paddingBottom: footer ? spacing.lg : bottomInset },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.flex,
        !noPadding && styles.padded,
        !footer && { paddingBottom: bottomInset },
      ]}
    >
      {children}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.screen, style]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID={testID}
    >
      {content}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: bottomInset }]}>{footer}</View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    gap: spacing.lg,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});

import type { ReactNode } from 'react';
import {
  Modal as RNModal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/locales';
import { colors, MIN_TOUCH_TARGET, radius, shadows, spacing, textStyles } from '@/theme';

export type ModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Stopka na przyciski akcji. */
  footer?: ReactNode;
  /** Blokuje zamykanie dotknięciem tła — dla operacji wymagających decyzji. */
  dismissOnBackdropPress?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Okno modalne wysuwane od dołu. Zamyka się przyciskiem, gestem wstecz
 * na Androidzie oraz dotknięciem tła (o ile nie wyłączono).
 */
export function Modal({
  visible,
  onClose,
  title,
  children,
  footer,
  dismissOnBackdropPress = true,
  contentStyle,
}: ModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={styles.backdrop}
        onPress={dismissOnBackdropPress ? onClose : undefined}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />

      <View style={styles.anchor} pointerEvents="box-none">
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) },
            contentStyle,
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={[textStyles.h3, styles.title]} numberOfLines={2}>
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              hitSlop={spacing.sm}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <Text style={styles.closeLabel}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.body}>{children}</View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.backdrop,
  },
  anchor: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
    ...shadows.modal,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  close: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeLabel: {
    ...textStyles.h3,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.6,
  },
  body: {
    gap: spacing.md,
  },
  footer: {
    gap: spacing.sm,
  },
});

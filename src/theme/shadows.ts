import { Platform, type ViewStyle } from 'react-native';

/**
 * Cienie. iOS i Android liczą je inaczej, więc każdy poziom ma osobną definicję
 * dla obu platform — dzięki temu komponenty nie zawierają `Platform.select`.
 */
const level = (
  ios: { height: number; opacity: number; radius: number },
  androidElevation: number,
): ViewStyle =>
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1A202C',
      shadowOffset: { width: 0, height: ios.height },
      shadowOpacity: ios.opacity,
      shadowRadius: ios.radius,
    },
    android: { elevation: androidElevation },
    default: {},
  }) ?? {};

export const shadows = {
  none: {} as ViewStyle,
  card: level({ height: 1, opacity: 0.06, radius: 3 }, 1),
  raised: level({ height: 3, opacity: 0.1, radius: 8 }, 4),
  modal: level({ height: 8, opacity: 0.16, radius: 20 }, 12),
} as const;

export type ShadowToken = keyof typeof shadows;

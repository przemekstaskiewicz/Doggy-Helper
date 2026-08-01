import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Warianty aplikacji.
 *
 * APP_VARIANT=development  → build deweloperski, osobny bundle id, instalowalny
 *                            obok wersji produkcyjnej na tym samym telefonie
 * APP_VARIANT=preview      → build testowy (TestFlight / internal testing)
 * (brak zmiennej)          → produkcja
 *
 * Osobne identyfikatory dla wariantów są celowe: pozwalają trzymać na jednym
 * urządzeniu wersję deweloperską i produkcyjną bez wzajemnego nadpisywania.
 */
type Variant = 'development' | 'preview' | 'production';

const variant = (process.env.APP_VARIANT ?? 'production') as Variant;

const NAME: Record<Variant, string> = {
  development: 'Łapka (dev)',
  preview: 'Łapka (test)',
  production: 'Łapka',
};

const BUNDLE_ID: Record<Variant, string> = {
  development: 'com.lapka.app.dev',
  preview: 'com.lapka.app.preview',
  production: 'com.lapka.app',
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: NAME[variant],
  slug: 'lapka',
  scheme: 'lapka',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: BUNDLE_ID[variant],
    infoPlist: {
      // Uzasadnienia wymagane przez App Store Review. Muszą być po polsku,
      // bo MVP jest wyłącznie polskojęzyczne.
      NSCameraUsageDescription:
        'Aparat jest używany do robienia zdjęć dokumentów i zdjęć profilowych psa.',
      NSPhotoLibraryUsageDescription:
        'Galeria jest używana do dodawania zdjęć dokumentów i zdjęć profilowych psa.',
    },
  },
  android: {
    package: BUNDLE_ID[variant],
    adaptiveIcon: {
      backgroundColor: '#E8F3EF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
      },
    ],
    [
      'expo-notifications',
      {
        color: '#2F855A',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Łapka potrzebuje dostępu do zdjęć, aby dodać dokumenty i zdjęcie psa.',
        cameraPermission:
          'Łapka potrzebuje dostępu do aparatu, aby zrobić zdjęcie dokumentu lub psa.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    variant,
    eas: {
      // Uzupełniane automatycznie przy `eas init`.
      projectId: process.env.EAS_PROJECT_ID,
    },
  },
});

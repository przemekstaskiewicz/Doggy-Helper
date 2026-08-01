import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient, queryPersister } from '@/lib/queryClient';
import { colors, textStyles } from '@/theme';

/**
 * Korzeń aplikacji: dostawcy kontekstu i wspólny wygląd nawigacji.
 *
 * Etap 1 doda tutaj kontekst sesji oraz grupy tras `(auth)` i `(app)`
 * z przekierowaniem niezalogowanych użytkowników.
 */
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister: queryPersister }}
      >
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: textStyles.h3,
              headerTintColor: colors.primaryDark,
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          />
        </SafeAreaProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}

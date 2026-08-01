import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';

import { isAuthError } from './errors';

/**
 * Jedyny magazyn stanu serwerowego w aplikacji. Nie ma Reduxa ani Zustanda —
 * stan UI trzymamy w React Context i `useState`.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Dane o psie zmieniają się rzadko i wyłącznie na skutek działań użytkownika,
      // więc odpytywanie serwera co chwilę nic nie wnosi.
      staleTime: 5 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      retry: (failureCount, error) => {
        // Wygasła sesja nie naprawi się przez ponowienie — trzeba się zalogować.
        if (isAuthError(error)) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      // Zapisów nie ponawiamy automatycznie: powtórzony `insert` tworzy duplikat.
      retry: false,
    },
  },
});

/**
 * Utrwalanie cache na dysku.
 *
 * MVP działa online, ale dzięki temu **odczyt** przeżywa restart aplikacji i brak
 * zasięgu — łącznie z podsumowaniem przed wizytą, otwieranym zwykle w gabinecie
 * o słabym połączeniu. Zapis offline nie jest wspierany (docs/06-architecture.md).
 */
export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'lapka.query-cache',
  throttleTime: 2000,
});

/** Po wylogowaniu czyścimy cache — dane poprzedniego konta nie mogą zostać na urządzeniu. */
export async function clearQueryCache(): Promise<void> {
  queryClient.clear();
  await queryPersister.removeClient();
}

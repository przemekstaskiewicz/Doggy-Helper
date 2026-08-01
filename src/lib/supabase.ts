import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

import { env } from './env';

/**
 * Klient Supabase. Tworzony raz, na cały czas życia aplikacji.
 *
 * To jedno z dwóch miejsc w kodzie, w których wolno importować `@supabase/supabase-js`
 * (drugie to `src/features/<domena>/api.ts`) — reguła jest egzekwowana przez ESLint.
 */

/**
 * Sesja trafia do Keychain (iOS) lub Keystore (Android), nie do AsyncStorage.
 *
 * SecureStore ma limit 2048 bajtów na wartość. Token sesji Supabase zwykle się mieści,
 * ale przy dużej liczbie roszczeń potrafi go przekroczyć — dlatego wartość jest dzielona
 * na fragmenty. Liczba fragmentów jest zapisywana pod kluczem głównym.
 */
const CHUNK_SIZE = 1800;

const secureStorageAdapter = {
  async getItem(key: string): Promise<string | null> {
    const head = await SecureStore.getItemAsync(key);
    if (head === null) return null;

    const chunkCount = Number(head);
    if (!Number.isInteger(chunkCount) || chunkCount <= 0) {
      // Wartość zapisana przed wprowadzeniem dzielenia — zwracamy ją wprost.
      return head;
    }

    const chunks: string[] = [];
    for (let index = 0; index < chunkCount; index += 1) {
      const chunk = await SecureStore.getItemAsync(`${key}.${index}`);
      if (chunk === null) return null; // niekompletny zapis — traktujemy jak brak sesji
      chunks.push(chunk);
    }
    return chunks.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const chunkCount = Math.ceil(value.length / CHUNK_SIZE);
    await SecureStore.setItemAsync(key, String(chunkCount));

    for (let index = 0; index < chunkCount; index += 1) {
      await SecureStore.setItemAsync(
        `${key}.${index}`,
        value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
      );
    }
  },

  async removeItem(key: string): Promise<void> {
    const head = await SecureStore.getItemAsync(key);
    const chunkCount = Number(head);

    if (Number.isInteger(chunkCount) && chunkCount > 0) {
      for (let index = 0; index < chunkCount; index += 1) {
        await SecureStore.deleteItemAsync(`${key}.${index}`);
      }
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    // SecureStore nie istnieje w środowisku web; tam i tak nie budujemy aplikacji,
    // ale zapasowy magazyn pozwala uruchomić podgląd bez wywrotki.
    storage: Platform.OS === 'web' ? AsyncStorage : secureStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    // To nie jest aplikacja webowa — nie ma adresu URL z tokenem do przechwycenia.
    detectSessionInUrl: false,
  },
});

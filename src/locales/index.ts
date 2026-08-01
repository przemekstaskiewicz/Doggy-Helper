import { pl, type Translations } from './pl';

/** Rekurencyjnie buduje ścieżki z kropkami do wszystkich liści (stringów) w obiekcie. */
type Leaves<T> = T extends string
  ? ''
  : {
      [K in Extract<keyof T, string>]: Leaves<T[K]> extends infer R
        ? R extends ''
          ? K
          : `${K}.${R & string}`
        : never;
    }[Extract<keyof T, string>];

export type TranslationKey = Leaves<Translations>;

export type TranslationParams = Record<string, string | number>;

const dictionary: Translations = pl;

/**
 * Zwraca tekst spod podanego klucza, podstawiając parametry w miejsce `{nazwa}`.
 *
 * Klucze są typowane — literówka jest błędem kompilacji, nie pustym ekranem.
 * Gdyby mimo to klucz nie istniał w czasie działania, zwracamy sam klucz:
 * brakujący tekst ma być widoczny, a nie wywracać ekran.
 *
 *   t('dogs.ageYears', { count: 3 })  →  '3 lat'
 */
export function t(key: TranslationKey, params?: TranslationParams): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, segment) =>
        typeof node === 'object' && node !== null
          ? (node as Record<string, unknown>)[segment]
          : undefined,
      dictionary,
    );

  if (typeof value !== 'string') {
    // `__DEV__` istnieje tylko w środowisku React Native — testy działają w Node.
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn(`[locales] Brak tekstu dla klucza: ${key}`);
    }
    return key;
  }

  if (!params) return value;

  return value.replace(/\{(\w+)\}/g, (match, name: string) => {
    const replacement = params[name];
    return replacement === undefined ? match : String(replacement);
  });
}

export { pl } from './pl';
export type { Translations } from './pl';

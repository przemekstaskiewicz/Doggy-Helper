import { t } from '@/locales';
import { MAX_FILE_SIZE_MB } from '@/constants/config';

/**
 * Zamiana błędu na komunikat dla użytkownika.
 *
 * Surowy błąd Postgresa ani angielski tekst z biblioteki nie trafia na ekran —
 * użytkownik dostaje zdanie po polsku mówiące, co się stało i co może zrobić.
 */

/** Kody błędów Postgresa, które mają własny komunikat. */
const POSTGRES_MESSAGES: Record<string, string> = {
  // unique_violation — w MVP jedyne wymuszone unikalności to jeden pomiar wagi dziennie
  '23505': t('errors.duplicateWeight'),
  // foreign_key_violation
  '23503': t('errors.notFound'),
  // check_violation — dane niezgodne z ograniczeniem, np. waga poza zakresem
  '23514': t('errors.generic'),
  // insufficient_privilege — brak uprawnień wynikający z polityki RLS
  '42501': t('errors.forbidden'),
};

function hasStringProperty<K extends string>(
  value: unknown,
  key: K,
): value is Record<K, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    key in value &&
    typeof (value as Record<string, unknown>)[key] === 'string'
  );
}

/** Czy błąd oznacza brak lub utratę sesji — wtedy trzeba wylogować użytkownika. */
export function isAuthError(error: unknown): boolean {
  if (!hasStringProperty(error, 'message')) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes('jwt') ||
    message.includes('token') ||
    message.includes('not authenticated') ||
    message.includes('invalid login')
  );
}

/** Czy błąd wynika z braku łączności. */
export function isNetworkError(error: unknown): boolean {
  if (!hasStringProperty(error, 'message')) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes('network request failed') ||
    message.includes('failed to fetch') ||
    message.includes('timeout')
  );
}

/**
 * Komunikat dla użytkownika. Zawsze zwraca zdanie po polsku —
 * nigdy pustego tekstu ani surowej treści błędu.
 */
export function toUserMessage(error: unknown): string {
  if (isNetworkError(error)) return t('errors.network');
  if (isAuthError(error)) return t('errors.unauthorized');

  if (hasStringProperty(error, 'code')) {
    const known = POSTGRES_MESSAGES[error.code];
    if (known) return known;
  }

  if (hasStringProperty(error, 'statusCode')) {
    if (error.statusCode === '413') {
      return t('errors.fileTooLarge', { max: MAX_FILE_SIZE_MB });
    }
    if (error.statusCode === '403') return t('errors.forbidden');
    if (error.statusCode === '404') return t('errors.notFound');
  }

  return t('errors.generic');
}

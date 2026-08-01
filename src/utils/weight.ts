/**
 * Obliczanie i formatowanie wagi.
 *
 * Waga jest przechowywana w `health_events.weight_value` (typ `weight`) —
 * nie ma osobnej tabeli. Patrz docs/adr/0005-waga-jako-typ-zdarzenia.md
 */

export type WeightChange = {
  /** Różnica w kilogramach ze znakiem, zaokrąglona do dwóch miejsc. */
  kg: number;
  /** Zmiana procentowa ze znakiem, zaokrąglona do jednego miejsca. */
  percent: number;
  direction: 'up' | 'down' | 'same';
};

function round(value: number, places: number): number {
  const factor = 10 ** places;
  // Korekta błędu zmiennoprzecinkowego przed zaokrągleniem: bez niej
  // 1.005 zaokrągla się w dół, bo w binarnym zapisie jest odrobinę mniejsze.
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Zmiana względem poprzedniego pomiaru.
 *
 * Zwraca `null`, gdy nie ma z czym porównywać (pierwszy pomiar) albo gdy dane
 * są niepoprawne. Poprzednia waga równa zeru również daje `null` — nie dzielimy
 * przez zero, żeby wyliczyć procent.
 */
export function calculateWeightChange(
  current: number,
  previous: number | null | undefined,
): WeightChange | null {
  if (previous === null || previous === undefined) return null;
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;
  if (previous <= 0 || current <= 0) return null;

  const diff = current - previous;
  const kg = round(diff, 2);

  return {
    kg,
    percent: round((diff / previous) * 100, 1),
    direction: kg > 0 ? 'up' : kg < 0 ? 'down' : 'same',
  };
}

/**
 * Waga w postaci do wyświetlenia, z polskim przecinkiem dziesiętnym.
 * Wartości całkowite pokazujemy bez części ułamkowej: „12 kg", nie „12,0 kg".
 */
export function formatWeight(kg: number): string {
  if (!Number.isFinite(kg)) return '';
  const rounded = round(kg, 2);
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
  return `${text.replace('.', ',')} kg`;
}

/**
 * Zmiana wagi w postaci do wyświetlenia, ze znakiem: „+0,4 kg (+3,3%)".
 * Brak zmiany pokazujemy jako „bez zmian" — „+0 kg" wygląda na błąd.
 */
export function formatWeightChange(change: WeightChange | null): string {
  if (!change) return '';
  if (change.direction === 'same') return 'bez zmian';

  const sign = change.kg > 0 ? '+' : '−';
  const kg = formatWeight(Math.abs(change.kg));
  const percent = Math.abs(change.percent).toFixed(1).replace('.', ',');

  return `${sign}${kg} (${sign}${percent}%)`;
}

/**
 * Operacje na datach kalendarzowych.
 *
 * Data kalendarzowa to `string` w formacie `YYYY-MM-DD` — nigdy obiekt `Date`.
 * Obiekt `Date` jest momentem w czasie i przy każdej konwersji grozi przesunięciem
 * o dobę. Powód i konsekwencje: docs/adr/0006-daty-kalendarzowe-jako-date.md
 *
 * Cała arytmetyka idzie przez `Date.UTC`, żeby lokalna strefa i czas letni
 * nie miały na nią żadnego wpływu.
 */

/** Data kalendarzowa w formacie `YYYY-MM-DD`. */
export type IsoDate = string;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

type DateParts = { year: number; month: number; day: number };

/** Rozbija `YYYY-MM-DD` na części. Zwraca `null`, gdy format lub data są niepoprawne. */
function parts(value: IsoDate): DateParts | null {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  return { year, month, day };
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function toIso({ year, month, day }: DateParts): IsoDate {
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
}

/** Liczba dni w miesiącu. `month` liczony od 1. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Czy tekst jest poprawną datą kalendarzową. Odrzuca m.in. 2026-02-30. */
export function isValidIsoDate(value: string): value is IsoDate {
  return parts(value) !== null;
}

/**
 * Zamienia moment w czasie na datę kalendarzową w **strefie lokalnej**.
 * To jedyne miejsce, w którym `Date` styka się z datą kalendarzową.
 */
export function toIsoDate(date: Date): IsoDate {
  return toIso({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

/** Dzisiejsza data w strefie lokalnej użytkownika. */
export function today(): IsoDate {
  return toIsoDate(new Date());
}

/**
 * Zamienia datę kalendarzową na `Date` w południe UTC.
 *
 * Południe, a nie północ: przy przesunięciach stref do ±12 godzin dzień pozostaje
 * ten sam, także po konwersji na czas lokalny. Używaj wyłącznie na granicy
 * z bibliotekami formatującymi, które wymagają obiektu `Date`.
 */
export function toDate(value: IsoDate): Date | null {
  const p = parts(value);
  if (!p) return null;
  return new Date(Date.UTC(p.year, p.month - 1, p.day, 12));
}

/** Dodaje dni (ujemna liczba odejmuje). Zwraca `null` dla niepoprawnego wejścia. */
export function addDays(value: IsoDate, days: number): IsoDate | null {
  const p = parts(value);
  if (!p) return null;

  const shifted = new Date(Date.UTC(p.year, p.month - 1, p.day) + days * MS_PER_DAY);
  return toIso({
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  });
}

/**
 * Dodaje miesiące, przycinając dzień do długości miesiąca docelowego.
 *
 * 31 stycznia + 1 miesiąc daje 28 lutego, a nie 3 marca — użytkownik ustawiający
 * „za miesiąc" oczekuje końca lutego, nie początku marca.
 */
export function addMonths(value: IsoDate, months: number): IsoDate | null {
  const p = parts(value);
  if (!p) return null;

  const absolute = p.year * 12 + (p.month - 1) + months;
  const year = Math.floor(absolute / 12);
  const month = (absolute % 12) + 1;

  return toIso({ year, month, day: Math.min(p.day, daysInMonth(year, month)) });
}

/** Różnica `to - from` w dniach. Zwraca `null` dla niepoprawnego wejścia. */
export function diffInDays(from: IsoDate, to: IsoDate): number | null {
  const a = parts(from);
  const b = parts(to);
  if (!a || !b) return null;

  const start = Date.UTC(a.year, a.month - 1, a.day);
  const end = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((end - start) / MS_PER_DAY);
}

/**
 * Porównanie dat: ujemne gdy `a` wcześniejsza, 0 gdy równe, dodatnie gdy późniejsza.
 * Format `YYYY-MM-DD` jest porównywalny leksykograficznie, więc nie ma tu arytmetyki.
 */
export function compareDates(a: IsoDate, b: IsoDate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Czy data jest wcześniejsza niż punkt odniesienia (domyślnie dziś). */
export function isBefore(value: IsoDate, reference: IsoDate = today()): boolean {
  return compareDates(value, reference) < 0;
}

/** Czy data jest późniejsza niż punkt odniesienia (domyślnie dziś). */
export function isAfter(value: IsoDate, reference: IsoDate = today()): boolean {
  return compareDates(value, reference) > 0;
}

/** Formatuje do postaci `DD.MM.RRRR`. Zwraca pusty tekst dla niepoprawnego wejścia. */
export function formatDate(value: IsoDate): string {
  const p = parts(value);
  if (!p) return '';
  return `${pad(p.day)}.${pad(p.month)}.${p.year}`;
}

/**
 * Parsuje datę wpisaną ręcznie w formacie `DD.MM.RRRR` (także `D.M.RRRR`).
 * Zwraca `null`, gdy tekst nie jest poprawną datą.
 */
export function parseDisplayDate(value: string): IsoDate | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const candidate = toIso({
    year: Number(match[3]),
    month: Number(match[2]),
    day: Number(match[1]),
  });

  return isValidIsoDate(candidate) ? candidate : null;
}

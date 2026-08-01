import { t } from '@/locales';

import { isValidIsoDate, today, type IsoDate } from './date';

export type DogAge = {
  years: number;
  months: number;
  /** Łączna liczba pełnych miesięcy — przydatna do sortowania i porównań. */
  totalMonths: number;
};

/**
 * Wiek psa w pełnych latach i miesiącach.
 *
 * Zwraca `null`, gdy brak daty urodzenia, data jest niepoprawna albo z przyszłości.
 * Pies urodzony 29 lutego „kończy lata" 28 lutego w latach nieprzestępnych — tak samo
 * jak w potocznym rozumieniu.
 */
export function calculateAge(birthDate: string | null, reference: IsoDate = today()): DogAge | null {
  if (!birthDate || !isValidIsoDate(birthDate) || !isValidIsoDate(reference)) return null;
  if (birthDate > reference) return null;

  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number) as [
    number,
    number,
    number,
  ];
  const [refYear, refMonth, refDay] = reference.split('-').map(Number) as [number, number, number];

  let totalMonths = (refYear - birthYear) * 12 + (refMonth - birthMonth);

  // Dzień miesiąca jeszcze nie nadszedł — ostatni miesiąc nie jest pełny.
  if (refDay < birthDay) {
    totalMonths -= 1;
  }

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    totalMonths,
  };
}

/**
 * Wiek w postaci gotowej do wyświetlenia.
 * Poniżej roku pokazujemy same miesiące — „0 lat 5 mies." brzmi niezręcznie.
 */
export function formatAge(birthDate: string | null, reference: IsoDate = today()): string {
  const age = calculateAge(birthDate, reference);
  if (!age) return t('dogs.ageUnknown');

  if (age.years === 0) return t('dogs.ageMonths', { count: age.months });
  if (age.months === 0) return t('dogs.ageYears', { count: age.years });

  return t('dogs.ageYearsMonths', { years: age.years, months: age.months });
}

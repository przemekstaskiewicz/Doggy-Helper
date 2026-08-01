import { DEFAULT_LEAD_DAYS, type HealthEventType } from '@/constants/config';

import { addDays, addMonths, diffInDays, today, type IsoDate } from './date';

/**
 * Typowe odstępy do kolejnego terminu, w miesiącach.
 *
 * To wyłącznie **podpowiedź** wstawiana do formularza — użytkownik zawsze może ją
 * zmienić. Aplikacja nie zaleca terminów, tylko ułatwia wpisanie tego, co ustalił
 * weterynarz (docs/07-security-privacy.md).
 */
const SUGGESTED_INTERVAL_MONTHS: Partial<Record<HealthEventType, number>> = {
  vaccination: 12,
  deworming: 3,
  parasite_protection: 1,
};

/**
 * Podpowiedź daty kolejnego terminu dla danego typu zdarzenia.
 * Zwraca `null`, gdy typ nie ma typowego odstępu — wtedy pole zostaje puste.
 */
export function suggestNextDueDate(type: HealthEventType, eventDate: IsoDate): IsoDate | null {
  const months = SUGGESTED_INTERVAL_MONTHS[type];
  if (months === undefined) return null;
  return addMonths(eventDate, months);
}

/** Data, w której ma zostać pokazane powiadomienie o zbliżającym się terminie. */
export function reminderDate(dueOn: IsoDate, leadDays: number = DEFAULT_LEAD_DAYS): IsoDate | null {
  return addDays(dueOn, -Math.abs(leadDays));
}

export type Urgency = 'overdue' | 'next7' | 'next30' | 'later';

/**
 * Grupa pilności terminu — steruje sekcjami na ekranie Terminy.
 * Termin przypadający dzisiaj trafia do `next7`, nie do `overdue`.
 */
export function urgencyOf(dueOn: IsoDate, reference: IsoDate = today()): Urgency | null {
  const days = diffInDays(reference, dueOn);
  if (days === null) return null;

  if (days < 0) return 'overdue';
  if (days <= 7) return 'next7';
  if (days <= 30) return 'next30';
  return 'later';
}

/** Czy termin minął. Dzień terminu jeszcze nie jest przekroczeniem. */
export function isOverdue(dueOn: IsoDate, reference: IsoDate = today()): boolean {
  return urgencyOf(dueOn, reference) === 'overdue';
}

/**
 * Liczba dni pozostałych do terminu. Wartość ujemna oznacza przekroczenie.
 * Zwraca `null` dla niepoprawnej daty.
 */
export function daysUntilDue(dueOn: IsoDate, reference: IsoDate = today()): number | null {
  return diffInDays(reference, dueOn);
}

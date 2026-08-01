import { describe, expect, it } from 'vitest';

import { daysUntilDue, isOverdue, reminderDate, suggestNextDueDate, urgencyOf } from './dueDates';

describe('suggestNextDueDate', () => {
  it('podpowiada typowe odstępy', () => {
    expect(suggestNextDueDate('vaccination', '2026-08-01')).toBe('2027-08-01');
    expect(suggestNextDueDate('deworming', '2026-08-01')).toBe('2026-11-01');
    expect(suggestNextDueDate('parasite_protection', '2026-08-01')).toBe('2026-09-01');
  });

  it('nie podpowiada dla typów bez cyklu', () => {
    expect(suggestNextDueDate('vet_visit', '2026-08-01')).toBeNull();
    expect(suggestNextDueDate('weight', '2026-08-01')).toBeNull();
    expect(suggestNextDueDate('note', '2026-08-01')).toBeNull();
    expect(suggestNextDueDate('symptom', '2026-08-01')).toBeNull();
  });

  it('przycina dzień, gdy miesiąc docelowy jest krótszy', () => {
    expect(suggestNextDueDate('deworming', '2026-11-30')).toBe('2027-02-28');
    expect(suggestNextDueDate('parasite_protection', '2026-01-31')).toBe('2026-02-28');
  });

  it('szczepienie z 29 lutego wypada rok później 28 lutego', () => {
    expect(suggestNextDueDate('vaccination', '2024-02-29')).toBe('2025-02-28');
  });
});

describe('reminderDate', () => {
  it('cofa termin o liczbę dni wyprzedzenia', () => {
    expect(reminderDate('2026-08-15', 7)).toBe('2026-08-08');
    expect(reminderDate('2026-08-15', 0)).toBe('2026-08-15');
  });

  it('domyślnie stosuje siedem dni', () => {
    expect(reminderDate('2026-08-15')).toBe('2026-08-08');
  });

  it('traktuje wartość ujemną jak dodatnią — przypomnienie zawsze przed terminem', () => {
    expect(reminderDate('2026-08-15', -7)).toBe('2026-08-08');
  });

  it('przechodzi przez granicę miesiąca', () => {
    expect(reminderDate('2026-01-03', 7)).toBe('2025-12-27');
  });
});

describe('urgencyOf', () => {
  const dzis = '2026-08-01';

  it('rozpoznaje termin przekroczony', () => {
    expect(urgencyOf('2026-07-31', dzis)).toBe('overdue');
    expect(urgencyOf('2025-01-01', dzis)).toBe('overdue');
  });

  it('termin dzisiejszy nie jest przekroczony', () => {
    expect(urgencyOf(dzis, dzis)).toBe('next7');
  });

  it('dzieli przyszłość na progi 7 i 30 dni', () => {
    expect(urgencyOf('2026-08-08', dzis)).toBe('next7');
    expect(urgencyOf('2026-08-09', dzis)).toBe('next30');
    expect(urgencyOf('2026-08-31', dzis)).toBe('next30');
    expect(urgencyOf('2026-09-01', dzis)).toBe('later');
  });

  it('zwraca null dla niepoprawnej daty', () => {
    expect(urgencyOf('nie-data', dzis)).toBeNull();
  });
});

describe('isOverdue', () => {
  it('dzień terminu nie jest jeszcze przekroczeniem', () => {
    expect(isOverdue('2026-08-01', '2026-08-01')).toBe(false);
    expect(isOverdue('2026-07-31', '2026-08-01')).toBe(true);
    expect(isOverdue('2026-08-02', '2026-08-01')).toBe(false);
  });
});

describe('daysUntilDue', () => {
  it('liczy dni do terminu, ujemnie po przekroczeniu', () => {
    expect(daysUntilDue('2026-08-08', '2026-08-01')).toBe(7);
    expect(daysUntilDue('2026-08-01', '2026-08-01')).toBe(0);
    expect(daysUntilDue('2026-07-25', '2026-08-01')).toBe(-7);
  });
});

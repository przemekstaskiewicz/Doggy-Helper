import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonths,
  compareDates,
  daysInMonth,
  diffInDays,
  formatDate,
  isAfter,
  isBefore,
  isValidIsoDate,
  parseDisplayDate,
  toDate,
  toIsoDate,
} from './date';

describe('isValidIsoDate', () => {
  it('przyjmuje poprawne daty', () => {
    expect(isValidIsoDate('2026-08-01')).toBe(true);
    expect(isValidIsoDate('2024-02-29')).toBe(true); // rok przestępny
  });

  it('odrzuca daty nieistniejące i zły format', () => {
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2025-02-29')).toBe(false); // rok nieprzestępny
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('2026-00-10')).toBe(false);
    expect(isValidIsoDate('01.08.2026')).toBe(false);
    expect(isValidIsoDate('2026-8-1')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });
});

describe('daysInMonth', () => {
  it('liczy poprawnie, w tym luty w roku przestępnym', () => {
    expect(daysInMonth(2026, 1)).toBe(31);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2000, 2)).toBe(29); // rok podzielny przez 400
    expect(daysInMonth(1900, 2)).toBe(28); // podzielny przez 100, ale nie 400
  });
});

describe('toIsoDate', () => {
  it('bierze datę z kalendarza lokalnego, nie z UTC', () => {
    // Konstruktor z komponentami tworzy datę lokalną — dzień musi się zgadzać
    // niezależnie od strefy, w której działa test.
    expect(toIsoDate(new Date(2026, 7, 1, 23, 30))).toBe('2026-08-01');
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe('2026-01-01');
  });
});

describe('addDays', () => {
  it('dodaje i odejmuje dni', () => {
    expect(addDays('2026-08-01', 7)).toBe('2026-08-08');
    expect(addDays('2026-08-01', -1)).toBe('2026-07-31');
    expect(addDays('2026-08-01', 0)).toBe('2026-08-01');
  });

  it('przechodzi przez granicę miesiąca i roku', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2025-02-28', 1)).toBe('2025-03-01');
  });

  it('nie gubi dnia przy przejściu na czas letni', () => {
    // W Polsce zmiana czasu wypada 29 marca 2026. Arytmetyka w UTC musi to zignorować.
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 1)).toBe('2026-10-25');
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26');
  });

  it('zwraca null dla niepoprawnej daty', () => {
    expect(addDays('2026-02-30', 1)).toBeNull();
  });
});

describe('addMonths', () => {
  it('dodaje pełne miesiące', () => {
    expect(addMonths('2026-08-01', 12)).toBe('2027-08-01');
    expect(addMonths('2026-08-15', 3)).toBe('2026-11-15');
    expect(addMonths('2026-08-15', -3)).toBe('2026-05-15');
  });

  it('przycina dzień do długości miesiąca docelowego', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
    expect(addMonths('2026-03-31', 1)).toBe('2026-04-30');
    expect(addMonths('2026-05-31', -1)).toBe('2026-04-30');
  });

  it('przechodzi przez granicę roku w obie strony', () => {
    expect(addMonths('2026-12-10', 1)).toBe('2027-01-10');
    expect(addMonths('2026-01-10', -1)).toBe('2025-12-10');
    expect(addMonths('2026-01-10', -13)).toBe('2024-12-10');
  });

  it('szczepienie 29 lutego po roku wypada 28 lutego', () => {
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
  });
});

describe('diffInDays', () => {
  it('liczy różnicę ze znakiem', () => {
    expect(diffInDays('2026-08-01', '2026-08-08')).toBe(7);
    expect(diffInDays('2026-08-08', '2026-08-01')).toBe(-7);
    expect(diffInDays('2026-08-01', '2026-08-01')).toBe(0);
  });

  it('liczy przez granicę roku i przez luty', () => {
    expect(diffInDays('2026-12-31', '2027-01-01')).toBe(1);
    expect(diffInDays('2024-02-28', '2024-03-01')).toBe(2); // rok przestępny
    expect(diffInDays('2025-02-28', '2025-03-01')).toBe(1);
  });

  it('nie gubi doby przy zmianie czasu', () => {
    expect(diffInDays('2026-03-01', '2026-04-01')).toBe(31);
    expect(diffInDays('2026-10-01', '2026-11-01')).toBe(31);
  });
});

describe('compareDates, isBefore, isAfter', () => {
  it('porównuje daty', () => {
    expect(compareDates('2026-08-01', '2026-08-02')).toBeLessThan(0);
    expect(compareDates('2026-08-02', '2026-08-01')).toBeGreaterThan(0);
    expect(compareDates('2026-08-01', '2026-08-01')).toBe(0);
  });

  it('rozstrzyga wcześniej/później względem punktu odniesienia', () => {
    expect(isBefore('2026-07-31', '2026-08-01')).toBe(true);
    expect(isBefore('2026-08-01', '2026-08-01')).toBe(false);
    expect(isAfter('2026-08-02', '2026-08-01')).toBe(true);
    expect(isAfter('2026-08-01', '2026-08-01')).toBe(false);
  });
});

describe('formatDate', () => {
  it('formatuje do DD.MM.RRRR', () => {
    expect(formatDate('2026-08-01')).toBe('01.08.2026');
    expect(formatDate('2026-12-31')).toBe('31.12.2026');
  });

  it('zwraca pusty tekst dla niepoprawnej daty', () => {
    expect(formatDate('2026-02-30')).toBe('');
  });
});

describe('parseDisplayDate', () => {
  it('parsuje datę wpisaną ręcznie', () => {
    expect(parseDisplayDate('01.08.2026')).toBe('2026-08-01');
    expect(parseDisplayDate('1.8.2026')).toBe('2026-08-01');
    expect(parseDisplayDate('  01.08.2026  ')).toBe('2026-08-01');
  });

  it('odrzuca tekst niebędący datą', () => {
    expect(parseDisplayDate('30.02.2026')).toBeNull();
    expect(parseDisplayDate('2026-08-01')).toBeNull();
    expect(parseDisplayDate('jutro')).toBeNull();
  });
});

describe('toDate', () => {
  it('zwraca południe UTC, żeby dzień przetrwał konwersję stref', () => {
    const date = toDate('2026-08-01');
    expect(date?.getUTCFullYear()).toBe(2026);
    expect(date?.getUTCMonth()).toBe(7);
    expect(date?.getUTCDate()).toBe(1);
    expect(date?.getUTCHours()).toBe(12);
  });

  it('zwraca null dla niepoprawnej daty', () => {
    expect(toDate('nie-data')).toBeNull();
  });
});

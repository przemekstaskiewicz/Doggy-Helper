import { describe, expect, it } from 'vitest';

import { calculateAge, formatAge } from './dogAge';

describe('calculateAge', () => {
  it('liczy pełne lata i miesiące', () => {
    expect(calculateAge('2020-08-01', '2026-08-01')).toEqual({
      years: 6,
      months: 0,
      totalMonths: 72,
    });
    expect(calculateAge('2024-02-15', '2026-08-01')).toEqual({
      years: 2,
      months: 5,
      totalMonths: 29,
    });
  });

  it('nie zalicza miesiąca przed dniem urodzin', () => {
    expect(calculateAge('2026-01-20', '2026-02-19')?.totalMonths).toBe(0);
    expect(calculateAge('2026-01-20', '2026-02-20')?.totalMonths).toBe(1);
    expect(calculateAge('2025-08-15', '2026-08-14')).toEqual({
      years: 0,
      months: 11,
      totalMonths: 11,
    });
    expect(calculateAge('2025-08-15', '2026-08-15')).toEqual({
      years: 1,
      months: 0,
      totalMonths: 12,
    });
  });

  it('obsługuje psa urodzonego 29 lutego', () => {
    // W roku nieprzestępnym urodziny „wypadają" 1 marca — 28 lutego rok jeszcze nie minął.
    expect(calculateAge('2024-02-29', '2025-02-28')?.totalMonths).toBe(11);
    expect(calculateAge('2024-02-29', '2025-03-01')?.totalMonths).toBe(12);
    expect(calculateAge('2024-02-29', '2028-02-29')).toEqual({
      years: 4,
      months: 0,
      totalMonths: 48,
    });
  });

  it('zwraca zerowy wiek w dniu urodzenia', () => {
    expect(calculateAge('2026-08-01', '2026-08-01')).toEqual({
      years: 0,
      months: 0,
      totalMonths: 0,
    });
  });

  it('zwraca null dla braku daty, złej daty i daty z przyszłości', () => {
    expect(calculateAge(null)).toBeNull();
    expect(calculateAge('')).toBeNull();
    expect(calculateAge('2026-02-30', '2026-08-01')).toBeNull();
    expect(calculateAge('2027-01-01', '2026-08-01')).toBeNull();
  });
});

describe('formatAge', () => {
  it('poniżej roku pokazuje same miesiące', () => {
    expect(formatAge('2026-02-01', '2026-08-01')).toBe('6 mies.');
  });

  it('pełne lata bez miesięcy', () => {
    expect(formatAge('2020-08-01', '2026-08-01')).toBe('6 lat');
  });

  it('lata i miesiące razem', () => {
    expect(formatAge('2024-02-01', '2026-08-01')).toBe('2 lat 6 mies.');
  });

  it('brak daty urodzenia daje czytelny tekst', () => {
    expect(formatAge(null, '2026-08-01')).toBe('Wiek nieznany');
  });
});

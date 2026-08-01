import { describe, expect, it } from 'vitest';

import { calculateWeightChange, formatWeight, formatWeightChange } from './weight';

describe('calculateWeightChange', () => {
  it('liczy przyrost w kilogramach i procentach', () => {
    expect(calculateWeightChange(12.4, 12)).toEqual({
      kg: 0.4,
      percent: 3.3,
      direction: 'up',
    });
  });

  it('liczy spadek ze znakiem ujemnym', () => {
    expect(calculateWeightChange(11.5, 12)).toEqual({
      kg: -0.5,
      percent: -4.2,
      direction: 'down',
    });
  });

  it('rozpoznaje brak zmiany', () => {
    expect(calculateWeightChange(12, 12)).toEqual({
      kg: 0,
      percent: 0,
      direction: 'same',
    });
  });

  it('zwraca null przy pierwszym pomiarze', () => {
    expect(calculateWeightChange(12, null)).toBeNull();
    expect(calculateWeightChange(12, undefined)).toBeNull();
  });

  it('nie dzieli przez zero ani nie liczy wag niedodatnich', () => {
    expect(calculateWeightChange(12, 0)).toBeNull();
    expect(calculateWeightChange(12, -1)).toBeNull();
    expect(calculateWeightChange(0, 12)).toBeNull();
  });

  it('odrzuca wartości niebędące liczbami skończonymi', () => {
    expect(calculateWeightChange(Number.NaN, 12)).toBeNull();
    expect(calculateWeightChange(12, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('nie gubi się na błędzie zmiennoprzecinkowym', () => {
    // 0.3 - 0.1 daje w zapisie binarnym 0.19999999999999998
    expect(calculateWeightChange(0.3, 0.1)?.kg).toBe(0.2);
  });

  it('radzi sobie z dużymi i małymi psami', () => {
    expect(calculateWeightChange(1.2, 1.1)?.kg).toBe(0.1);
    expect(calculateWeightChange(85, 80)).toEqual({ kg: 5, percent: 6.3, direction: 'up' });
  });
});

describe('formatWeight', () => {
  it('używa przecinka dziesiętnego', () => {
    expect(formatWeight(12.4)).toBe('12,4 kg');
    expect(formatWeight(0.5)).toBe('0,5 kg');
    expect(formatWeight(12.45)).toBe('12,45 kg');
  });

  it('pomija część ułamkową dla liczb całkowitych', () => {
    expect(formatWeight(12)).toBe('12 kg');
    expect(formatWeight(12.0)).toBe('12 kg');
  });

  it('zwraca pusty tekst dla wartości nieliczbowej', () => {
    expect(formatWeight(Number.NaN)).toBe('');
  });
});

describe('formatWeightChange', () => {
  it('pokazuje znak przy wzroście i spadku', () => {
    expect(formatWeightChange(calculateWeightChange(12.4, 12))).toBe('+0,4 kg (+3,3%)');
    expect(formatWeightChange(calculateWeightChange(11.5, 12))).toBe('−0,5 kg (−4,2%)');
  });

  it('brak zmiany opisuje słownie', () => {
    expect(formatWeightChange(calculateWeightChange(12, 12))).toBe('bez zmian');
  });

  it('zwraca pusty tekst, gdy nie ma z czym porównywać', () => {
    expect(formatWeightChange(null)).toBe('');
  });
});

import { describe, expect, it } from 'vitest';

import { t } from './index';

describe('t()', () => {
  it('zwraca tekst spod klucza zagnieżdżonego', () => {
    expect(t('common.save')).toBe('Zapisz');
    expect(t('health.type.vaccination')).toBe('Szczepienie');
  });

  it('podstawia parametry w miejsce {nazwa}', () => {
    expect(t('dogs.ageYears', { count: 3 })).toBe('3 lat');
    expect(t('dogs.ageYearsMonths', { years: 2, months: 4 })).toBe('2 lat 4 mies.');
  });

  it('podstawia ten sam parametr wielokrotnie i pomija nieużyte', () => {
    expect(t('validation.passwordTooShort', { min: 8, nieuzyty: 'x' })).toBe(
      'Hasło musi mieć co najmniej 8 znaków',
    );
  });

  it('zostawia znacznik nietknięty, gdy brakuje parametru', () => {
    expect(t('validation.passwordTooShort')).toContain('{min}');
  });

  it('zwraca klucz zamiast wywracać ekran, gdy tekstu nie ma', () => {
    // Rzutowanie celowe — sprawdzamy zachowanie w czasie działania,
    // bo typy nie chronią przed danymi spoza kodu.
    expect(t('nie.istnieje' as never)).toBe('nie.istnieje');
  });

  it('zwraca klucz, gdy ścieżka wskazuje na gałąź, a nie na tekst', () => {
    expect(t('health.type' as never)).toBe('health.type');
  });
});

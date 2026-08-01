# ADR 0001 — Jedna tabela `health_events` zamiast tabeli na typ zdarzenia

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** 3

## Kontekst

Aplikacja rejestruje kilkanaście rodzajów zdarzeń: szczepienia, odrobaczanie, zabezpieczenie
przeciw kleszczom, wizyty, zabiegi, leczenie, objawy, diagnozy, pielęgnację, pomiary wagi,
notatki. Naturalnym odruchem jest tabela na każdy rodzaj.

W praktyce te rodzaje różnią się etykietą, dwoma–trzema polami i tym, czy mają datę
następnego terminu. Wspólne mają: psa, datę, tytuł, opis, autora, koszt, znaczniki czasu.

## Decyzja

Jedna tabela `health_events` z kolumną `type` (`text` + `CHECK`, 13 wartości).
Pola wspólne jako kolumny. Pola specyficzne dla pojedynczego typu — w `metadata jsonb`.
Pola najczęściej filtrowane lub sortowane (`event_date`, `type`, `next_due_date`,
`weight_value`) zawsze jako własne kolumny, nigdy w JSON-ie.

## Konsekwencje

**Pozytywne**

- Jeden formularz z polami zależnymi od typu zamiast trzynastu formularzy.
- Jeden zestaw polityk RLS zamiast trzynastu.
- Oś czasu to jedno zapytanie z sortowaniem po dacie, a nie `UNION` z trzynastu tabel.
- Dodanie nowego typu zdarzenia to jedna wartość w `CHECK` plus gałąź w formularzu.

**Negatywne**

- Część kolumn jest `NULL` dla większości wierszy. To koszt akceptowalny —
  PostgreSQL przechowuje `NULL` w mapie bitowej, nie w pełnym rozmiarze kolumny.
- Baza nie wymusi „szczepienie musi mieć preparat". Takie reguły egzekwuje Zod w kliencie.
  Wyjątek zapisany jako `CHECK`: `type='weight'` wymaga `weight_value`.
- `metadata` może się rozrosnąć i po cichu zastąpić schemat. Przeciwdziałanie:
  twarda reguła w `CLAUDE.md` — nigdy nie filtruj i nie sortuj po `metadata`;
  pierwsza taka potrzeba oznacza migrację pola na własną kolumnę.

## Rozważone alternatywy

- **Tabela na typ.** Odrzucona: trzynastokrotne powielenie CRUD, polityk i formularzy przy
  pracy w pojedynkę. Oś czasu wymagałaby `UNION ALL` z trzynastu źródeł.
- **Dziedziczenie tabel w PostgreSQL.** Odrzucone: słaba obsługa kluczy obcych i RLS.
- **Wszystko w `metadata`, tylko `id`, `dog_id`, `type`, `date` jako kolumny.** Odrzucone:
  brak indeksów, brak ograniczeń, brak typów w wygenerowanym `database.ts`.

## Odwracalność

**Trudna po zebraniu danych produkcyjnych.** Rozbicie na osobne tabele wymagałoby migracji
wszystkich rekordów, przepisania warstwy `api.ts` i wszystkich polityk. Decyzja podjęta
świadomie przed etapem 3.

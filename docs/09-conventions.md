# 09 — Konwencje

## Nazewnictwo

| Element | Konwencja | Przykład |
|---|---|---|
| Pliki komponentów | `PascalCase.tsx` | `EmptyState.tsx` |
| Pliki logiki | `camelCase.ts` | `dueDates.ts` |
| Katalogi domen | `kebab-case` | `health-profile/` |
| Trasy Expo Router | `kebab-case` | `visit-summary.tsx` |
| Tabele i kolumny | `snake_case`, liczba mnoga dla tabel | `health_events`, `next_due_date` |
| Typy TypeScript | `PascalCase` | `HealthEvent` |
| Schematy Zod | `<nazwa>Schema` | `healthEventSchema` |
| Klucze tekstów | ścieżka z kropkami | `dogs.empty.title` |

## Struktura domeny

Każda domena w `src/features/<domena>/` zawiera:

```
api.ts          zapytania do Supabase — jedyne miejsce z supabase.from()
hooks.ts        useQuery / useMutation, invalidacja cache
schemas.ts      Zod: wejście formularza i wyjście z bazy
components/     komponenty używane wyłącznie w tej domenie
index.ts        publiczne wejście domeny (opcjonalnie)
```

Komponent używany w więcej niż jednej domenie trafia do `src/components/ui/`.

## Daty

- W bazie: `date` dla dat kalendarzowych, `timestamptz` dla znaczników czasu.
- W TypeScripcie: data kalendarzowa to **`string` w formacie `YYYY-MM-DD`**, nigdy `Date`.
  Obiekt `Date` niesie ze sobą strefę czasową i psuje daty kalendarzowe.
- Konwersje wyłącznie przez `src/utils/date.ts`. Nie wołaj `new Date()` w komponentach.
- Wyświetlanie zawsze w strefie lokalnej użytkownika.

## Teksty

Każdy tekst widoczny dla użytkownika pochodzi z `src/locales/pl.ts` przez `t('klucz')`.
Zero literałów w komponentach. Klucze są typowane — literówka jest błędem kompilacji.

Ta reguła istnieje po to, żeby dodanie angielskiego po MVP nie wymagało przechodzenia
przez każdy komponent.

## Style

Kolory, odstępy, promienie, typografia i cienie wyłącznie z `src/theme`.
Zero wartości magicznych w `StyleSheet.create`. Wyjątek: `flex: 1` i podobne wartości
strukturalne bez związku z wyglądem.

## Stany ekranu

Każdy ekran pokazujący dane obsługuje trzy stany, w tej kolejności sprawdzania:

```tsx
if (query.isPending) return <LoadingState />;
if (query.isError)   return <ErrorState onRetry={query.refetch} />;
if (isEmpty(data))   return <EmptyState ... />;
```

Ekran bez tych trzech gałęzi nie jest skończony.

## Testy

**Testujemy** (Vitest, `src/**/*.test.ts`):

- schematy Zod i walidację formularzy,
- obliczanie wieku psa,
- obliczanie terminów i dat przypomnień,
- logikę zdarzeń cyklicznych,
- obliczanie zmiany wagi (kg i procent),
- funkcje mapujące dane z Supabase na model domenowy.

**Nie testujemy** w MVP: interfejsu, nawigacji, end-to-end. Zamiast tego przed każdym
buildem przechodzimy [`runbooks/manual-qa-checklist.md`](runbooks/manual-qa-checklist.md).

Żaden test nie importuje modułu React Native — dzięki temu zestaw wykonuje się
w ułamku sekundy bez środowiska natywnego.

## Commity

Format: `typ(zakres): opis` po polsku, tryb rozkazujący lub rzeczownikowy.

```
feat(dogs): dodanie profilu psa
fix(reminders): poprawka godziny powiadomienia w strefie lokalnej
docs(adr): decyzja o jednej tabeli zdarzeń
chore(deps): aktualizacja Expo do SDK 57
refactor(health): wydzielenie mapowania zdarzeń
test(utils): testy obliczania wieku psa
```

Typy: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `style`.

Migracja bazy zawsze w tym samym commicie co kod, który z niej korzysta.

## Gałęzie

Praca na `claude/dog-owner-mobile-app-xgsda9`. Gałąź domyślna: `main`.

## Przed commitem

```bash
npm run verify        # typecheck + lint + testy
```

Nie commituj kodu, który tego nie przechodzi.

## Migracje

```bash
supabase migration new nazwa_migracji     # utwórz plik
npm run db:reset                          # zastosuj od zera lokalnie
npm run db:types                          # przegeneruj typy
```

Nazwa pliku migracji opisuje zmianę: `20260801120000_dodanie_tabeli_dogs.sql`.
Migracji już wypchniętych na zdalny projekt **nie edytujemy** — poprawka to nowa migracja.

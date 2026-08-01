# CLAUDE.md — kontrakt pracy nad projektem Łapka

Aplikacja mobilna do prowadzenia historii zdrowia i opieki nad psem.
Expo (dev build) + TypeScript strict + Expo Router + Supabase. Jedna osoba, brak backendu własnego.

## Komendy

| Cel | Komenda |
|---|---|
| Weryfikacja przed commitem | `npm run verify` (typecheck + lint + test) |
| Typy z bazy | `npm run db:types` (nadpisuje `src/types/database.ts`) |
| Lokalna baza | `npm run db:start` / `db:reset` |
| Start aplikacji | `npm start` (wymaga development build, nie Expo Go) |

## Reguły architektury — nie negocjuj ich bez ADR

1. **Plik w `app/` nigdy nie importuje `supabase`.** Ekran = layout + hook z `src/features/*/hooks.ts` + komponenty.
2. **Każde zapytanie do bazy przechodzi przez `src/features/<domena>/api.ts`.** To jedyne miejsce z `supabase.from(...)`. Funkcja zwraca dane sparsowane Zodem.
3. **Filtrowanie po użytkowniku należy do RLS, nigdy do kodu.** Kod filtruje po `dog_id` dla wygody, nie dla bezpieczeństwa.
4. **`src/types/database.ts` jest generowany** przez `npm run db:types`. Nigdy nie edytuj go ręcznie.
5. **Nowa tabela = migracja + `enable row level security` + polityki w tym samym commicie.** Tabela bez RLS nie trafia do repo.
6. **Zero literałów tekstowych w komponentach.** Każdy tekst widoczny dla użytkownika pochodzi z `src/locales/pl.ts` przez `t('klucz')`.
7. **Zero wartości magicznych w stylach.** Kolory, odstępy, promienie i typografia wyłącznie z `src/theme`.

## Reguły danych — najczęstsze źródła kosztownych błędów

- **Daty kalendarzowe to `date`, nie `timestamptz`.** `event_date`, `next_due_date`, `diagnosed_at`, `start_date`, `end_date`, `due_on` — zawsze `date` w bazie i `YYYY-MM-DD` (string) w TypeScripcie. `timestamptz` wyłącznie dla `created_at` / `updated_at`. Konwersja daty kalendarzowej na UTC powoduje przesunięcia o jeden dzień.
- **Nigdy nie filtruj ani nie sortuj po `metadata` (JSONB).** Trafia tam wyłącznie to, czego nigdy nie ma w `where` ani `order by`. Potrzeba filtrowania = migracja pola na własną kolumnę.
- **Waga ma jedno źródło prawdy:** `health_events` z `type = 'weight'` i wypełnionym `weight_value`. Nie ma osobnej tabeli wag.
- **Leki mają dwie role:** `medications` to stan („pies bierze na stałe"), `health_events` z `type='medication'` to fakt („podano / rozpoczęto"). Zdarzenie może wskazywać lek przez `medication_id`.
- **`subscription_tier` nie jest zapisywalny przez klienta.** Polityka `update` na `profiles` obejmuje wyłącznie `display_name`, `reminder_time`, `locale`.
- **Identyfikatorów powiadomień systemowych nie zapisujemy w bazie.** Są lokalne dla urządzenia — mapowanie trzymamy w AsyncStorage.

## Granica produktowa — twarde ograniczenie

Aplikacja **nie diagnozuje, nie ocenia stanu zdrowia, nie sugeruje leków, dawek ani pilności**. Jest rejestrem danych wprowadzonych przez właściciela.

Nie generuj tekstów interfejsu zawierających: „diagnoza", „prawdopodobna przyczyna", „zalecane leczenie", „pilne", „skonsultuj natychmiast". Dozwolone słownictwo: zapis, historia, zestawienie, przypomnienie, notatka.

## Zakres MVP

W MVP: konta, wiele psów, zdarzenia zdrowotne, waga, alergie/choroby/leki, dokumenty, przypomnienia lokalne, podsumowanie przed wizytą.

Poza MVP — nie implementuj bez wyraźnej prośby: współdzielenie psa i zaproszenia, płatności/RevenueCat, powiadomienia push serwerowe, tryb offline z zapisem, wykresy, eksport PDF, OCR, funkcje AI, język angielski.

Schemat bazy **przewiduje** współdzielenie (`dog_members` z rolami) i freemium (`subscription_tier`), ale UI ich nie udostępnia.

## Konwencje

- Commity: `typ(zakres): opis` po polsku, np. `feat(dogs): dodanie profilu psa`.
- Klucze TanStack Query: `['dogs']`, `['dog', dogId]`, `['health', dogId, filtry]`, `['reminders']`. Po mutacji unieważniaj konkretny klucz — nigdy `invalidateQueries()` bez argumentu.
- Testy pisze się razem z kodem i obejmują `src/utils/*` oraz schematy Zod. Bez testów UI i E2E.
- Każdy ekran obsługuje trzy stany: ładowanie, błąd, pusta lista. Ekran bez nich nie jest skończony.

## Szczegóły

Pełna dokumentacja w `docs/`. Decyzje architektoniczne i ich uzasadnienia w `docs/adr/`.

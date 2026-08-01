# 10 — Log decyzji

Decyzje podjęte przed rozpoczęciem kodowania. Zmiana którejkolwiek wymaga świadomego
przeglądu konsekwencji — przy oznaczonych **⚠** także migracji danych produkcyjnych.

## Produkt

| # | Decyzja | Ustalenie |
|---|---|---|
| D-01 | Nazwa | „Łapka", w sklepach „Łapka – zdrowie i opieka nad psem" |
| D-02 | Identyfikator | `com.lapka.app` (dev: `.dev`, test: `.preview`). Rezerwowo `com.lapka.dogcare` |
| D-03 | Język MVP | Wyłącznie polski, teksty scentralizowane w `src/locales/pl.ts` |
| D-04 | Model biznesowy | MVP darmowe; freemium po MVP, bez płatności w kodzie |
| D-05 ⚠ | Limit freemium | Liczony wyłącznie od `dogs.created_by`. Psy współdzielone nie zajmują slotu → [`adr/0004`](adr/0004-freemium-limit-liczony-od-tworcy.md) |
| D-06 | Leki na stałe | Checkbox „lek przyjmowany na stałe" na formularzu zdarzenia tworzy wpis w `medications` i wiąże go przez `medication_id` |
| D-07 | Waluta | PLN domyślnie, kolumna `currency` istnieje od początku |
| D-08 | Jednostka wagi | Kilogramy. Przeliczniki dopiero z i18n |

## Techniczne

| # | Decyzja | Ustalenie |
|---|---|---|
| D-09 | Logowanie | E-mail + hasło z potwierdzeniem adresu. Bez Google, Apple i magic linków w MVP |
| D-10 | Potwierdzenie e-mail | Prosta strona statyczna „Adres potwierdzony — wróć do aplikacji" zamiast deep linków. Deep linki dopiero z social loginem |
| D-11 | Środowisko uruchomieniowe | Development build od etapu 0. Expo Go niewspierane |
| D-12 | Region Supabase | UE, Frankfurt |
| D-13 | Środowiska | Dwa projekty: development i production. Produkcja przed pierwszym testem z użytkownikami |
| D-14 | Biblioteka UI | Własne komponenty + `StyleSheet`, tokeny w `src/theme`. Bez NativeWind i Tamagui |
| D-15 | Powiadomienia | Wyłącznie lokalne → [`adr/0003`](adr/0003-powiadomienia-lokalne-w-mvp.md) |
| D-16 | Śledzenie błędów | Sentry przed pierwszym wydaniem testowym (etap 9), nie wcześniej |
| D-17 | Testy | Vitest, wyłącznie czysta logika. Bez testów UI i E2E. Ręczna lista kontrolna przed buildem |
| D-18 | Tryb offline | Online-first; cache TanStack Query utrwalany w AsyncStorage daje odczyt bez sieci. Zapis offline poza MVP |

## Model danych

| # | Decyzja | Ustalenie |
|---|---|---|
| D-19 ⚠ | Jedna tabela zdarzeń | `health_events` z 13 typami → [`adr/0001`](adr/0001-jedna-tabela-health-events.md) |
| D-20 ⚠ | Waga | Bez osobnej tabeli; `type='weight'` + `weight_value` → [`adr/0005`](adr/0005-waga-jako-typ-zdarzenia.md) |
| D-21 ⚠ | Członkostwo | `dog_members` z rolami `owner`/`caregiver`/`viewer` od etapu 2, mimo braku współdzielenia w UI → [`adr/0002`](adr/0002-rls-oparty-na-czlonkostwie.md) |
| D-22 ⚠ | Daty kalendarzowe | Typ `date`, nie `timestamptz`; w TS `string` w formacie `YYYY-MM-DD` → [`adr/0006`](adr/0006-daty-kalendarzowe-jako-date.md) |
| D-23 | Alergie, choroby, leki | Osobne encje od początku, nie wolny tekst — podsumowanie przed wizytą ma być wyróżnikiem |
| D-24 | `metadata` JSONB | Wolno tam wyłącznie dane, po których nigdy nie filtrujemy ani nie sortujemy |
| D-25 | Enumeracje | `text` + `CHECK`, nie `ENUM` |
| D-26 | Usuwanie psa | Soft delete (`deleted_at`) + potwierdzenie przez przepisanie imienia |
| D-27 | Pliki | 10 MB, JPG/PNG/WEBP/PDF, bucket prywatny, bez limitu liczby plików w MVP |
| D-28 | `subscription_tier` | Niezapisywalny przez klienta — polityka `update` zawężona do trzech kolumn |
| D-29 | Identyfikator powiadomienia | Nie w bazie; mapowanie w AsyncStorage, bo jest lokalny dla urządzenia |

## Ryzyka do pilnowania w trakcie

| Ryzyko | Gdzie się objawi | Zabezpieczenie |
|---|---|---|
| Data przesunięta o dobę | Wszędzie, gdzie widać datę zdarzenia | D-22 + testy `src/utils/date.ts` |
| `metadata` puchnie i zastępuje schemat | Po kilku miesiącach, przy pierwszym filtrze | D-24 w `CLAUDE.md`, przegląd przy każdym nowym polu |
| Rozjazd `medications` i zdarzeń typu `medication` | Podsumowanie przed wizytą gubi aktualne leczenie | D-06 — checkbox na formularzu |
| Użytkownik nadaje sobie premium | Dzień uruchomienia płatności | D-28, zawężona polityka `update` od etapu 1 |
| Zdjęcia z iPhone'a odrzucane | Etap 6, zgłoszenie od testera | Konwersja HEIC → JPEG w warstwie uploadu |
| Powiadomienia gubione na iOS | Przy większej liczbie psów i terminów | Limit 30 zaplanowanych naraz |
| Brak konta w sklepach na etapie 9 | Tydzień opóźnienia wydania | Załatwić w trakcie etapów 6–7 |
| Usunięcie konta niemożliwe z klienta | Odrzucenie w App Store Review | Edge Function zaplanowana na etap 9 |

## Decyzje otwarte

| # | Pytanie | Kiedy trzeba rozstrzygnąć |
|---|---|---|
| O-01 | Czy `com.lapka.app` i nazwa „Łapka" są wolne w App Store Connect i Google Play? | Przed pierwszym buildem produkcyjnym |
| O-02 | Hosting polityki prywatności i strony potwierdzenia e-mail | Etap 9 |
| O-03 | Czy `viewer` może dodawać dokumenty? (dziś: nie) | v1.1, przy współdzieleniu |
| O-04 | Czy archiwizować przeterminowane przypomnienia, czy kasować | Etap 7 |

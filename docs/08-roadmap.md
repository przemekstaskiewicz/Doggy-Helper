# 08 — Kolejność implementacji

Każdy etap kończy się aplikacją działającą na fizycznym telefonie. Nie ma etapu
„infrastruktura przez dwa tygodnie". Etap nie jest zamknięty bez spełnionego DoD.

Testy pisze się razem z etapem, nie po nim.

## Etap 0 — Fundament ✅ zakończony

Projekt Expo SDK 57, TypeScript strict, Expo Router, ESLint z regułami architektury,
Prettier, Vitest, `CLAUDE.md`, dokumentacja, design system (`src/theme`), teksty
(`src/locales/pl.ts`), 11 komponentów UI, `src/lib` i `src/utils` z testami,
konfiguracja Supabase CLI, `eas.json`, `.env.example`.

**DoD:** `npm run verify` przechodzi; aplikacja startuje na urządzeniu; ekran-piaskownica
pokazuje wszystkie komponenty UI.

**Stan:** `npm run verify` przechodzi (66 testów), `npx expo export` buduje bundle.
Reguły architektury z `CLAUDE.md` (nr 1 i 2) są egzekwowane przez ESLint i zweryfikowane.
Pozostaje do wykonania na sprzęcie użytkownika: development build i uruchomienie
na fizycznym telefonie (`docs/runbooks/local-setup.md`).

## Etap 1 — Uwierzytelnianie

`profiles` + trigger `handle_new_user`, polityki RLS z zawężonym `update`.
Rejestracja, potwierdzenie adresu e-mail, logowanie, reset hasła, sesja w SecureStore,
guard tras, odświeżanie tokenu na `AppState`.

**DoD:** pełny cykl rejestracja → potwierdzenie → logowanie → wylogowanie.
Niezalogowany nie wchodzi do `(app)`. Próba zapisu `subscription_tier` z klienta odrzucona.

## Etap 2 — Psy i RLS

`dogs`, `dog_members`, `is_dog_member`, `has_dog_role`, triggery, komplet polityk.
Lista psów, dodawanie, edycja, soft delete z potwierdzeniem przez przepisanie imienia,
zdjęcie profilowe, kontekst aktywnego psa.

**DoD:** test dwóch kont — użytkownik B nie widzi psa użytkownika A i nie może go
zmodyfikować. Sprawdzone ręcznie.

## Etap 3 — Zdarzenia zdrowotne

`health_events` z ograniczeniami i indeksami, polityki. Oś czasu z filtrem po typie
i zakresie dat, formularz z polami zależnymi od typu, szczegóły, edycja, usuwanie.

**DoD:** pełny CRUD dla wszystkich 13 typów; filtry działają; wymagane wyłącznie typ i data.

## Etap 4 — Waga

Ekran wagi oparty na `health_events` z `type='weight'`: aktualna, poprzednia, zmiana
w kg i procentach, lista pomiarów. Testy `src/utils/weight.ts`.

**DoD:** pomiar dodany na ekranie wagi pojawia się na osi czasu i odwrotnie.
Próba dodania drugiego pomiaru tego samego dnia daje czytelny komunikat, nie błąd bazy.

## Etap 5 — Profil zdrowotny

`allergies`, `chronic_conditions`, `medications` z politykami.
`alter table health_events add column medication_id` (osobno, żeby etap 3 nie zależał
od etapu 5). Ekran z trzema sekcjami, CRUD, przełącznik aktywne/archiwalne,
checkbox „lek przyjmowany na stałe" na formularzu zdarzenia.

**DoD:** trzy listy z pełnym CRUD; zaznaczenie checkboxa na zdarzeniu tworzy wpis
w `medications` i wiąże go przez `medication_id`.

## Etap 6 — Dokumenty

Bucket `dog-files` z politykami, wybór z aparatu / galerii / plików, konwersja HEIC → JPEG,
kompresja, walidacja rozmiaru i MIME, siatka miniatur, kategorie, podgląd, usuwanie.

**DoD:** plik wgrany przez użytkownika A jest niedostępny dla użytkownika B (sprawdzone
na signed URL). Zdjęcie z iPhone'a wgrywa się poprawnie.

## Etap 7 — Przypomnienia

`reminders`, generowanie z `next_due_date`, `expo-notifications`, uprawnienie
`POST_NOTIFICATIONS` na Androidzie 13+, przeplanowanie przy starcie, limit 30 oczekujących,
akcje zrobione / odłóż / odrzuć, ekran Terminy.

**DoD:** powiadomienie faktycznie przychodzi na fizycznym iPhonie **i** Androidzie,
o właściwej godzinie lokalnej. Po ponownej instalacji przypomnienia odtwarzają się z bazy.

## Etap 8 — Podsumowanie i wykończenie

Ekran podsumowania przed wizytą, udostępnienie jako tekst, wszystkie stany
pusty / ładowanie / błąd, zastrzeżenia medyczne, ustawienia, godzina powiadomień.

**DoD:** nie istnieje ekran, na którym przy pustych danych „nic się nie dzieje".
Ręczna lista kontrolna przechodzi w całości.

## Etap 9 — Wydanie

Sentry, ikona, splash, projekt Supabase production z migracjami, Edge Function do usuwania
konta, polityka prywatności na hostingu, EAS Build production, TestFlight i Google Play
internal testing.

**DoD:** aplikacja zainstalowana ze sklepu u testera zewnętrznego.

> **Poza kolejnością:** konto Apple Developer (99 USD/rok, weryfikacja bywa kilkudniowa)
> i Google Play (25 USD jednorazowo) załatw w trakcie etapów 6–7. Zostawienie tego na
> etap 9 zablokuje wydanie na tydzień. Nazwę „Łapka" zarezerwuj w App Store Connect
> od razu — rezerwacja jest darmowa i trzyma nazwę 90 dni.

## Po MVP

**v1.1 — rodzina i rutyna:** współdzielenie psa (`dog_invites` + Edge Function + ekran
Osoby — schemat gotowy od etapu 2), harmonogram dawkowania leków, dziennik objawów
z nasileniem, wykres wagi, płatności.

**v1.2 — wygoda:** push serwerowy, eksport PDF, kalendarz miesięczny, skan dokumentu
z kadrowaniem, język angielski.

**v2 — inteligencja:** OCR dokumentów z zatwierdzaniem przez użytkownika, generowane
podsumowania, wykrywanie luk w danych regułami. Wyłącznie w granicach z
[`07-security-privacy.md`](07-security-privacy.md).

# 07 — Bezpieczeństwo i prywatność

## Model zagrożeń w jednym zdaniu

Aplikacja mobilna z publicznym kluczem `anon` rozmawia bezpośrednio z bazą danych.
Jedyną warstwą kontroli dostępu jest RLS w PostgreSQL — nie ma serwera pośredniczącego,
który mógłby cokolwiek dofiltrować.

## Baza danych

- **`enable row level security` na każdej tabeli**, w tej samej migracji, w której tabela
  powstaje. Tabela bez RLS nie trafia do repozytorium. Domyślnie brak dostępu — polityki
  dodają uprawnienia, nie odbierają.
- Cały dostęp opiera się na dwóch funkcjach: `is_dog_member(dog_id)` i
  `has_dog_role(dog_id, roles[])`. Obie `stable security definer` z ustawionym
  `search_path`, z uprawnieniem `execute` wyłącznie dla roli `authenticated`.
  `security definer` omija RLS, dzięki czemu polityka na `dog_members` może z nich
  korzystać bez rekurencji.
- Polityki rozdzielone na `select` / `insert` / `update` / `delete`. Odczyt wymaga
  członkostwa, zapis roli `owner` lub `caregiver`, usunięcie psa wyłącznie roli `owner`.
- **`profiles.subscription_tier` nie jest zapisywalny przez klienta.** Polityka `update`
  na `profiles` obejmuje wyłącznie `display_name`, `reminder_time` i `locale`. Bez tego
  użytkownik jednym zapytaniem z kluczem `anon` nadałby sobie plan premium. Dziś jest to
  nieszkodliwe, bo nic nie jest egzekwowane — w dniu uruchomienia płatności byłoby dziurą.
- **`service_role` nigdy nie trafia do aplikacji mobilnej.** Klucz `anon` jest publiczny
  z założenia; bezpieczeństwo daje RLS, nie tajność klucza.
- Zero zmian schematu klikanych w panelu. Wszystko przez `supabase/migrations/`.

### Test RLS jako warunek zamknięcia etapu

Dla każdej tabeli: zaloguj się jako użytkownik B, spróbuj odczytać i zmodyfikować dane psa
użytkownika A, oczekuj pustego wyniku i odmowy zapisu. Etap nie jest skończony bez tego testu.

## Storage

- Bucket `dog-files` jest **prywatny**. Publiczne buckety nie są używane nigdzie.
- Dostęp wyłącznie przez signed URL z TTL 300 s, generowany na żądanie.
- Limit 10 MB na plik i biała lista MIME (`image/jpeg`, `image/png`, `image/webp`,
  `application/pdf`) egzekwowane na poziomie bucketu, nie tylko w kliencie.
- Polityki czytają `dog_id` z pierwszego segmentu ścieżki i wołają `is_dog_member`.
  Format ścieżki `{dog_id}/{uuid}.{ext}` jest wymuszany w warstwie uploadu.
- Zdjęcia są kompresowane przed wysłaniem; HEIC z iPhone'a jest konwertowany do JPEG.
- Signed URL nie trafiają do logów.

## Aplikacja

- Sesja w `expo-secure-store` (Keychain / Keystore), nigdy w AsyncStorage.
- Odświeżanie tokenu sterowane `AppState`.
- Walidacja wejścia po obu stronach: Zod w kliencie, `CHECK` w bazie. Klientowa walidacja
  służy komunikatom dla użytkownika, bazowa — poprawności danych.
- Brak logowania danych osobowych i signed URL w buildzie produkcyjnym.
- Komunikaty błędów mapowane w `src/lib/errors.ts` na czytelne zdania po polsku.
  Surowy błąd Postgresa nigdy nie trafia na ekran.

## Prywatność i RODO

- **Region Supabase: UE (Frankfurt).** Dane osobowe użytkownika (adres e-mail) podlegają
  RODO. Dane psa nie są danymi medycznymi człowieka, ale traktujemy je jako wrażliwe.
- **Minimalizacja.** Nie zbieramy adresu, numeru telefonu ani lokalizacji. Nie ma powodu.
- **Usunięcie konta z poziomu aplikacji** jest wymogiem App Store i obowiązkiem z RODO.
  Wymaga Edge Function z kluczem `service_role` — klient nie usunie rekordu z `auth.users`.
  To jedyny wyjątek od zasady „bez Edge Functions w MVP"; planowany na etap 9.
  Usunięcie konta kasuje profil, psy, wszystkie dane domenowe i pliki ze Storage.
- **Eksport danych** (JSON) — po MVP, ale zadeklarowany w polityce prywatności.
- **Brak analityki firm trzecich w MVP.** Sentry dochodzi przed pierwszym wydaniem
  testowym i nie zbiera danych psów ani treści wpisów.

## Granica medyczna

Traktowana jako wymaganie funkcjonalne, nie jako formułka prawna.

- Zastrzeżenie widoczne: na ekranie powitalnym, w ustawieniach, na ekranie podsumowania
  przed wizytą oraz w opisie w sklepach.
- **Słownictwo zakazane w interfejsie:** diagnoza, prawdopodobna przyczyna, zalecane
  leczenie, pilne, skonsultuj natychmiast.
- **Słownictwo dozwolone:** zapis, historia, zestawienie, przypomnienie, notatka.
- Aplikacja nie ocenia stanu zdrowia, nie sugeruje leków, dawek ani pilności interwencji.
- W sklepach: unikamy kategorii „Medycyna" i opisów sugerujących diagnostykę.

Pełna treść: [`legal/medical-disclaimer.md`](../legal/medical-disclaimer.md).

## Zasady dla przyszłych funkcji AI

Ustalone teraz, żeby nie improwizować pod presją terminu.

1. Wywołania modelu wyłącznie przez Edge Function. Klucz API nigdy w aplikacji.
2. Zgoda użytkownika osobna dla każdej funkcji, wyłączalna, **domyślnie wyłączona**.
3. Dane wysyłane pseudonimizowane: imię psa zastąpione słowem „pies", bez identyfikatorów
   użytkownika i bez adresu e-mail.
4. **Dozwolone zadania:** streszczanie, porządkowanie, odczyt tekstu z dokumentu,
   formułowanie pytań do weterynarza.
5. **Zabronione zadania:** ocena stanu zdrowia, sugestia leku lub dawki, ocena pilności,
   interpretacja wyników badań.
6. Każdy wynik AI oznaczony wizualnie, opatrzony zastrzeżeniem i zatwierdzany przez
   użytkownika przed zapisaniem do bazy.

# Runbook — ręczna lista kontrolna przed buildem

MVP nie ma testów UI ani end-to-end (decyzja D-17). Tę listę przechodzi się **w całości,
na fizycznym urządzeniu**, przed każdym buildem `preview` i `production`.

Pozycje oznaczone **[A]** wykonaj na Androidzie, **[i]** na iOS, resztę na obu.

## Konto

- [ ] Rejestracja nowym adresem e-mail kończy się ekranem „Potwierdź adres"
- [ ] Wiadomość z linkiem dociera; po kliknięciu i powrocie „Sprawdź ponownie" wpuszcza do aplikacji
- [ ] „Wyślij ponownie" ma odliczanie i nie da się go spamować
- [ ] Logowanie błędnym hasłem daje czytelny komunikat po polsku, nie surowy błąd
- [ ] Reset hasła: mail dociera, nowe hasło działa
- [ ] Po zamknięciu i ponownym otwarciu aplikacji sesja jest zachowana
- [ ] Wylogowanie czyści sesję — po restarcie aplikacja pokazuje ekran logowania
- [ ] Niezalogowany użytkownik nie dostaje się do żadnego ekranu z danymi

## Psy

- [ ] Pusta lista pokazuje stan pusty z przyciskiem „Dodaj pierwszego psa"
- [ ] Da się zapisać psa wypełniając **wyłącznie imię**
- [ ] Zdjęcie profilowe: wybór z galerii i z aparatu
- [ ] Wiek liczy się poprawnie (sprawdź psa urodzonego 29 lutego)
- [ ] Edycja zapisuje zmiany i odświeża listę
- [ ] Usunięcie wymaga przepisania imienia; po usunięciu pies znika z listy
- [ ] Dodanie drugiego psa działa; przełączanie między psami nie miesza danych

## Izolacja danych — krytyczne

- [ ] Na drugim koncie (użytkownik B) lista psów jest pusta
- [ ] Wejście w link do psa użytkownika A z konta B nie pokazuje danych
- [ ] Signed URL do dokumentu użytkownika A otwarty z konta B nie działa

## Zdarzenia zdrowotne

- [ ] Zapis zdarzenia z wypełnionym **wyłącznie typem i datą**
- [ ] Formularz pokazuje właściwe pola dla każdego z 13 typów
- [ ] Zdarzenie z `next_due_date` tworzy przypomnienie
- [ ] Filtr po typie i po zakresie dat zwraca poprawne wyniki
- [ ] Edycja i usunięcie działają; lista odświeża się bez restartu
- [ ] Data zdarzenia wyświetla się **tego samego dnia**, który wybrano (sprawdź o 23:30 i o 0:30)

## Waga

- [ ] Pomiar dodany na ekranie wagi pojawia się na osi czasu zdrowia
- [ ] Pomiar typu `weight` dodany z osi czasu pojawia się na ekranie wagi
- [ ] Delta w kg i procentach liczy się poprawnie, także przy spadku wagi
- [ ] Drugi pomiar tego samego dnia daje czytelny komunikat, nie błąd bazy
- [ ] Pierwszy pomiar w historii nie pokazuje delty ani nie dzieli przez zero

## Profil zdrowotny

- [ ] CRUD dla alergii, chorób przewlekłych i leków
- [ ] Przełącznik aktywne / archiwalne filtruje listy
- [ ] Checkbox „lek przyjmowany na stałe" tworzy wpis w lekach i wiąże go ze zdarzeniem

## Dokumenty

- [ ] Wgranie zdjęcia z galerii, z aparatu **[i]** (sprawdź HEIC) i pliku PDF
- [ ] Plik powyżej 10 MB odrzucony z czytelnym komunikatem
- [ ] Plik o niedozwolonym typie odrzucony z czytelnym komunikatem
- [ ] Miniatury się ładują; podgląd otwiera pełny plik
- [ ] Filtr po kategorii działa
- [ ] Usunięcie kasuje plik i wpis

## Przypomnienia

- [ ] **[A]** Prośba o `POST_NOTIFICATIONS` pojawia się po dodaniu pierwszego terminu
- [ ] Powiadomienie przychodzi o właściwej godzinie lokalnej
- [ ] Tap w powiadomienie otwiera właściwy ekran
- [ ] „Zrobione" otwiera formularz nowego zdarzenia z wypełnionymi polami
- [ ] „Odłóż" przesuwa termin o 7 dni i przeplanowuje powiadomienie
- [ ] Po ponownej instalacji i zalogowaniu przypomnienia odtwarzają się z bazy
- [ ] Przy wielu psach i wielu terminach nic nie ginie (limit 30 zaplanowanych)

## Podsumowanie przed wizytą

- [ ] Zawiera dane psa, alergie, choroby, aktywne leki, 3 ostatnie wagi, zdarzenia z 6 miesięcy, terminy
- [ ] Zastrzeżenie medyczne jest widoczne i nie da się go pominąć
- [ ] Udostępnianie przekazuje czytelny tekst do maila i komunikatora
- [ ] Ekran działa dla psa bez żadnych danych (nie pokazuje pustej ściany)

## Stany i odporność

- [ ] Każdy ekran z danymi ma stan ładowania, błędu i pusty
- [ ] Tryb samolotowy: dane z cache są widoczne, próba zapisu daje czytelny komunikat
- [ ] Żaden komunikat nie pokazuje surowego błędu Postgresa ani angielskiego tekstu
- [ ] Powrót do aplikacji po dłuższym czasie w tle odświeża sesję bez wylogowania

## Wygląd

- [ ] Największy rozmiar czcionki systemowej nie rozbija układu
- [ ] Bezpieczne obszary (notch, pasek gestów) respektowane na obu systemach
- [ ] Klawiatura nie zasłania aktywnego pola w żadnym formularzu
- [ ] Polskie znaki wyświetlają się poprawnie wszędzie, łącznie z nazwą aplikacji

## Przed samym buildem

- [ ] `npm run verify` przechodzi
- [ ] Wersja w `app.config.ts` podniesiona
- [ ] `.env` nie trafił do repozytorium
- [ ] Build wskazuje na właściwy projekt Supabase (production ≠ development)

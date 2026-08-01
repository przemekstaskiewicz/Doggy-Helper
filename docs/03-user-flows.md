# 03 — Główne przepływy użytkownika

## A. Pierwsze uruchomienie → pierwszy pies

```
Ekran powitalny (z zastrzeżeniem medycznym)
  → Rejestracja (e-mail, hasło)
  → Ekran „Potwierdź adres e-mail" (przycisk: Sprawdź ponownie / Wyślij ponownie)
  → Logowanie
  → Pusta lista psów z jednym wyraźnym przyciskiem: „Dodaj pierwszego psa"
  → Formularz psa: imię wymagane, cała reszta opcjonalna
  → Profil psa ze stanami pustymi i skrótami
```

**Wymaganie:** użytkownik ma wartość po około minucie. Formularz psa nie może wymagać
niczego poza imieniem — dane uzupełni później albo nigdy.

## B. Zapis szczepienia z terminem — przepływ krytyczny

```
Profil psa → „Dodaj zdarzenie" → typ: Szczepienie
  → data (domyślnie dziś)
  → nazwa preparatu
  → weterynarz / klinika (opcjonalnie)
  → data następnego terminu (podpowiedź: +12 miesięcy)
  → zdjęcie książeczki (opcjonalnie)
  → Zapisz
  → komunikat: „Przypomnę Ci 7 dni wcześniej"
```

To najczęściej powtarzany przepływ w aplikacji i główny powód, dla którego użytkownik
wraca. Musi być najkrótszy ze wszystkich. Wypełnienie wyłącznie typu i daty musi wystarczyć
do zapisania zdarzenia.

## C. Dodanie dokumentu

```
Profil psa → Dokumenty → „+"
  → aparat / galeria / plik
  → (automatycznie) konwersja HEIC → JPEG, kompresja, walidacja rozmiaru i typu
  → wybór kategorii (książeczka, wynik badania, recepta, faktura, zdjęcie, inne)
  → opcjonalne powiązanie ze zdarzeniem
  → zapis do prywatnego Storage
  → miniatura na liście
```

## D. Zapis wagi

```
Profil psa → kafelek wagi → „Dodaj pomiar"
  → waga w kg + data (domyślnie dziś)
  → zapis jako zdarzenie type='weight'
  → ekran pokazuje: aktualna, poprzednia, zmiana w kg, zmiana w procentach
```

Pomiar dodany tutaj pojawia się również na osi czasu zdrowia — to jeden i ten sam rekord.

## E. Reakcja na przypomnienie

```
Powiadomienie systemowe → tap → ekran terminu
  → „Zrobione"  → formularz nowego zdarzenia z wypełnionymi polami
  → „Odłóż"     → przesunięcie o 7 dni
  → „Odrzuć"    → status 'dismissed', powiadomienie anulowane
```

## F. Przygotowanie do wizyty

```
Profil psa → „Przygotuj się do wizyty"
  → ekran zbiorczy:
      dane psa (wiek, waga, chip, sterylizacja)
      aktywne alergie
      choroby przewlekłe
      aktywne leki
      3 ostatnie pomiary wagi
      zdarzenia z ostatnich 6 miesięcy
      nadchodzące terminy
  → „Udostępnij" → tekst do maila / komunikatora
```

Nagłówek zestawienia, obowiązkowy i nieusuwalny:
*„Zestawienie danych wprowadzonych przez właściciela. Nie stanowi diagnozy ani porady weterynaryjnej."*

## G. Współdzielenie psa — v1.1, nie w MVP

```
Profil psa → Osoby → „Zaproś"
  → e-mail + rola (opiekun / obserwator)
  → zaproszony otrzymuje link
  → po zalogowaniu pies pojawia się na jego liście z etykietą roli
```

Schemat bazy (`dog_members` z rolami `owner` / `caregiver` / `viewer`) jest gotowy od
etapu 2. Brakuje wyłącznie polityk zapisu dla członkostwa, tabeli zaproszeń i Edge Function.

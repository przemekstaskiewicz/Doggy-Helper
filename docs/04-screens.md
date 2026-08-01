# 04 — Ekrany MVP

Każdy ekran pokazujący dane obsługuje trzy stany: **ładowanie**, **błąd** (z możliwością
ponowienia) i **pusto** (z podpowiedzią, co zrobić). Ekran bez tych trzech stanów nie jest
skończony — służą do tego komponenty `LoadingState`, `ErrorState` i `EmptyState`.

## Grupa `(auth)`

| # | Trasa | Zawartość |
|---|---|---|
| 1 | `(auth)/welcome` | Nazwa, jedno zdanie o produkcie, zastrzeżenie medyczne, przyciski Zaloguj / Załóż konto |
| 2 | `(auth)/sign-in` | E-mail, hasło, link do resetu, link do rejestracji |
| 3 | `(auth)/sign-up` | E-mail, hasło, powtórz hasło, akceptacja regulaminu i polityki prywatności |
| 4 | `(auth)/verify-email` | Informacja o wysłanym linku, „Sprawdź ponownie", „Wyślij ponownie" (z odliczaniem) |
| 5 | `(auth)/forgot-password` | E-mail, potwierdzenie wysłania |

## Grupa `(app)` — zakładki: Psy · Terminy · Ustawienia

| # | Trasa | Zawartość |
|---|---|---|
| 6 | `(tabs)/index` | Lista psów: zdjęcie, imię, wiek, najbliższy termin. Pusto → „Dodaj pierwszego psa" |
| 7 | `(tabs)/reminders` | Nadchodzące terminy ze wszystkich psów, pogrupowane (przeterminowane / 7 dni / 30 dni / dalej), dodanie ręcznego przypomnienia |
| 8 | `(tabs)/settings` | Konto, godzina powiadomień, polityka prywatności, regulamin, zastrzeżenie medyczne, wersja, wyloguj, usuń konto |
| 9 | `dogs/new` | Formularz psa. Wymagane wyłącznie imię |
| 10 | `dogs/[dogId]/index` | Profil: zdjęcie, wiek, waga z deltą, aktywne alergie/choroby/leki (skrót), najbliższe terminy, 3 ostatnie zdarzenia, skróty do sekcji, przycisk „Przygotuj się do wizyty" |
| 11 | `dogs/[dogId]/edit` | Edycja danych psa, zdjęcie, usunięcie psa z potwierdzeniem przez przepisanie imienia |
| 12 | `dogs/[dogId]/health` | Oś czasu zdarzeń, filtr po typie i zakresie dat, paginacja |
| 13 | `dogs/[dogId]/events/new` | Formularz zdarzenia — najpierw wybór typu, potem pola zależne od typu |
| 14 | `dogs/[dogId]/events/[eventId]` | Szczegóły zdarzenia, załączniki, edycja, usunięcie |
| 15 | `dogs/[dogId]/weight` | Aktualna waga, poprzednia, zmiana w kg i procentach, lista pomiarów, dodanie pomiaru |
| 16 | `dogs/[dogId]/health-profile` | Trzy sekcje: alergie, choroby przewlekłe, leki. CRUD, przełącznik aktywne/archiwalne |
| 17 | `dogs/[dogId]/documents` | Siatka miniatur, filtr po kategorii, dodanie pliku |
| 18 | `dogs/[dogId]/documents/[documentId]` | Podgląd (obraz lub PDF), metadane, pobranie, usunięcie |
| 19 | `dogs/[dogId]/visit-summary` | Zestawienie przed wizytą (tylko do odczytu) + udostępnienie |

## Zasady formularza zdarzenia (ekran 13)

Jeden formularz, pola pojawiają się zależnie od wybranego typu:

| Typ | Pola dodatkowe poza wspólnymi |
|---|---|
| `vaccination` | preparat, numer serii (→ `metadata`), następny termin |
| `deworming`, `parasite_protection` | preparat, następny termin |
| `medication`, `treatment` | nazwa leku, dawka, częstotliwość, checkbox „lek przyjmowany na stałe" |
| `vet_visit`, `surgery` | weterynarz, klinika, koszt |
| `weight` | waga w kg (wymagane) |
| `symptom` | nasilenie 1–5 (→ `metadata`) |
| `diagnosis`, `grooming`, `note`, `other` | tylko pola wspólne |

Pola wspólne: typ, data, tytuł, opis, koszt, waluta.
Wymagane zawsze: **typ i data**. Wszystko poza tym jest opcjonalne — poza `weight_value`
dla typu `weight`, który wymusza ograniczenie w bazie.

**Checkbox „lek przyjmowany na stałe"** przy typach `medication` i `treatment` tworzy
dodatkowo wpis w tabeli `medications` i ustawia `medication_id` na zdarzeniu. Bez niego
podsumowanie przed wizytą gubiłoby aktualne leczenie — patrz `docs/10-decisions.md`, D-06.

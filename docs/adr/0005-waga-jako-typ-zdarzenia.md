# ADR 0005 — Waga jako typ zdarzenia, bez osobnej tabeli

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** 4

## Kontekst

Pomiary wagi mają cechy szeregu czasowego: jeden pomiar na dzień, sortowanie po dacie,
obliczanie różnicy względem poprzedniego wpisu. To sugeruje osobną tabelę `weights`.

Jednocześnie pomiar wagi jest zdarzeniem w historii psa i użytkownik oczekuje, że zobaczy
go na osi czasu obok wizyty i szczepienia. `health_events` ma już typ `weight`
i kolumnę `weight_value`.

Utrzymanie obu rozwiązań naraz oznacza dwa źródła prawdy.

## Decyzja

Waga żyje wyłącznie w `health_events` z `type = 'weight'` i wypełnionym `weight_value`.
Osobna tabela nie powstaje.

Wsparcie ze strony bazy:

```sql
check (type <> 'weight' or weight_value is not null)
check (weight_value > 0 and weight_value < 200)
unique index (dog_id, event_date) where type = 'weight'
```

Ekran wagi to przefiltrowany widok tej samej tabeli.

## Konsekwencje

**Pozytywne**

- Jedno źródło prawdy. Pomiar dodany na ekranie wagi natychmiast jest na osi czasu
  i odwrotnie — bez synchronizacji, bez ryzyka rozjazdu.
- Częściowy indeks unikalny daje regułę „jeden pomiar dziennie" tak samo dobrze jak
  ograniczenie w osobnej tabeli.
- Zero dodatkowych polityk RLS, zero dodatkowej warstwy `api.ts`.

**Negatywne**

- Zapytanie o wagi zawsze niesie ze sobą warunek `type = 'weight'`. Adresowane
  częściowym indeksem `(dog_id, event_date desc)`.
- Kolumna `weight_value` jest `NULL` dla większości wierszy tabeli. Koszt pomijalny.
- Naruszenie unikalności („już zapisałeś wagę tego dnia") wymaga przechwycenia błędu
  bazy i zamiany na czytelny komunikat — obsłużone w `src/lib/errors.ts`.

## Rozważone alternatywy

- **Osobna tabela `weights`.** Odrzucona: albo pomiary nie pojawiają się na osi czasu,
  albo trzeba je duplikować do `health_events`. Duplikacja to gwarantowany rozjazd.
- **Widok `weights` nad `health_events`.** Odrzucony jako niepotrzebna warstwa —
  filtr w `api.ts` robi to samo bez dodatkowego obiektu w bazie i w wygenerowanych typach.

## Wpływ na przyszły wykres wagi

Wykres (v1.1) potrzebuje pary `(data, wartość)` posortowanej rosnąco — dokładnie tego,
co zwraca istniejące zapytanie. Decyzja nie utrudnia jego dodania.

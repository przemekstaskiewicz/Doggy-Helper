# ADR 0006 — Daty kalendarzowe jako `date`, nie `timestamptz`

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** 2 i dalej

## Kontekst

Ogólna zasada „przechowuj czas w UTC" jest słuszna dla **momentów w czasie** —
kiedy coś się wydarzyło z dokładnością do sekundy.

Nie jest słuszna dla **dat kalendarzowych**. „Szczepienie 15 marca" nie jest momentem
w czasie, tylko faktem przypisanym do dnia w kalendarzu. Zapisane jako `timestamptz`
staje się konkretną chwilą, którą baza przelicza na strefę odbiorcy — i użytkownikowi
w Polsce potrafi wyświetlić 14 marca o 23:00.

Błąd jest zdradliwy, bo pojawia się zależnie od pory dnia wprowadzenia danych i od tego,
czy obowiązuje czas letni. Przy testach w ciągu dnia może się nie ujawnić ani razu.

## Decyzja

**W bazie:**

- Typ `date` dla: `event_date`, `next_due_date`, `diagnosed_at`, `start_date`, `end_date`,
  `due_on`, `birth_date`.
- Typ `timestamptz` wyłącznie dla: `created_at`, `updated_at`, `deleted_at`.

**W TypeScripcie:**

- Data kalendarzowa to **`string` w formacie `YYYY-MM-DD`**, nigdy obiekt `Date`.
  Obiekt `Date` zawsze niesie strefę i przy każdej konwersji grozi przesunięciem o dobę.
- Wszystkie konwersje przechodzą przez `src/utils/date.ts`. Komponenty nie wołają
  `new Date()` bezpośrednio.
- Wyświetlanie zawsze w strefie lokalnej użytkownika.

**Godziny powiadomień** są planowane w strefie lokalnej urządzenia i nie są konwertowane
na UTC — patrz [`0003`](0003-powiadomienia-lokalne-w-mvp.md).

## Konsekwencje

**Pozytywne**

- Data wprowadzona przez użytkownika jest tą samą datą, którą zobaczy — niezależnie
  od strefy, pory dnia i czasu letniego.
- Porównania („czy termin minął") to porównania stringów `YYYY-MM-DD`, leksykograficznie
  równoważne porównaniu dat. Brak arytmetyki stref.
- Wygenerowane typy z Supabase dają `string` dla kolumn `date`, więc reguła jest wsparta
  przez kompilator.

**Negatywne**

- Trzeba świadomie unikać `new Date()` przy pracy z datami kalendarzowymi, co bywa
  nieintuicyjne. Przeciwdziałanie: komplet konwersji w `src/utils/date.ts` z testami.
- Biblioteki formatujące (`date-fns`) oczekują obiektu `Date`, więc konwersja odbywa się
  na granicy warstwy prezentacji — w jednym miejscu, nie w każdym komponencie.

## Rozważone alternatywy

- **Wszystko jako `timestamptz` w UTC.** Odrzucone: przesunięcia o dobę, w praktyce
  niemożliwe do naprawienia po fakcie, bo nie da się odtworzyć intencji użytkownika.
- **`text` w formacie `YYYY-MM-DD`.** Odrzucone: brak walidacji i arytmetyki dat po
  stronie bazy. Typ `date` daje jedno i drugie.

## Odwracalność

**Praktycznie nieodwracalna po zebraniu danych produkcyjnych.** Naprawa wymagałaby
zgadywania, jaką datę użytkownik miał na myśli przy każdym rekordzie. Dlatego reguła
jest zapisana w `CLAUDE.md` i pokryta testami od etapu 0.

# ADR 0002 — RLS oparty na członkostwie, nie na `owner_id`

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** 2

## Kontekst

MVP nie zawiera współdzielenia psa — każdy pies należy do jednej osoby. Najprostszym
rozwiązaniem byłaby kolumna `dogs.owner_id` i polityki postaci `owner_id = auth.uid()`.

Współdzielenie z partnerem lub rodziną jest jednak jedną z pierwszych funkcji po MVP
i wprost wymienioną potrzebą produktową.

## Decyzja

Od etapu 2 istnieje tabela `dog_members (dog_id, user_id, role)` z rolami
`owner` / `caregiver` / `viewer`. Cały dostęp opiera się na dwóch funkcjach:

```sql
is_dog_member(p_dog_id uuid) returns boolean
has_dog_role(p_dog_id uuid, p_roles text[]) returns boolean
```

Obie `stable security definer` z ustawionym `search_path`, `execute` wyłącznie dla roli
`authenticated`. Wiersz członkostwa powstaje triggerem przy dodaniu psa i w MVP zawsze
ma rolę `owner`.

W MVP tabela nie ma polityk `insert`, `update` ani `delete` — członkostwa nie da się
zmienić z klienta. Zaproszenia (v1.1) dołożą polityki ograniczone do roli `owner`.

## Konsekwencje

**Pozytywne**

- Włączenie współdzielenia nie wymaga zmiany **ani jednej** polityki RLS — wystarczy
  dopisywać wiersze do `dog_members`.
- Role są w modelu od początku, więc rozróżnienie „może edytować" / „tylko podgląd"
  jest gotowe do użycia.
- `security definer` omija RLS, dzięki czemu polityka na `dog_members` może wołać
  `is_dog_member` bez rekurencji.

**Negatywne**

- Każde sprawdzenie dostępu to podzapytanie zamiast porównania kolumny. Koszt niwelowany
  indeksem `dog_members (user_id, dog_id)`; przy skali tej aplikacji jest pomijalny.
- Jedna tabela i dwa triggery więcej na etapie 2.

## Rozważone alternatywy

- **`dogs.owner_id` teraz, migracja później.** Odrzucona: migracja po zebraniu danych
  produkcyjnych oznacza przepisanie wszystkich polityk RLS naraz, na żywym systemie,
  bez możliwości testu na realnych danych. To najdroższy możliwy moment.
- **Tablica `user_ids uuid[]` w `dogs`.** Odrzucona: brak ról, brak kluczy obcych,
  trudne indeksowanie.

## Odwracalność

Decyzja jest tania w utrzymaniu i droga do cofnięcia w drugą stronę. To celowa asymetria:
płacimy jedną tabelą teraz, żeby nie płacić migracją bezpieczeństwa później.

# Runbook — migracje bazy danych

## Zasady

1. `supabase/migrations/` jest **jedynym** źródłem prawdy o schemacie.
   Zero zmian klikanych w panelu — także na środowisku deweloperskim.
2. Nowa tabela = migracja + `enable row level security` + polityki **w tym samym pliku**.
   Tabela bez RLS nie trafia do repozytorium.
3. Migracji już wypchniętej na zdalny projekt **nie edytujemy**. Poprawka to nowa migracja.
4. Migracja musi przechodzić od zera (`npm run db:reset`). To, że działa na Twojej
   aktualnej bazie, niczego nie dowodzi.
5. Migracja i kod, który z niej korzysta, idą w jednym commicie.

## Dodanie migracji

```bash
supabase migration new opis_zmiany
# → supabase/migrations/20260801120000_opis_zmiany.sql
```

Nazwa opisuje zmianę po polsku, bez znaków diakrytycznych:
`dodanie_tabeli_dogs`, `zawezenie_polityki_profiles`, `indeks_na_health_events`.

### Szablon migracji tworzącej tabelę

```sql
-- Krótki opis: co i po co.

create table public.nazwa (
  id          uuid primary key default gen_random_uuid(),
  dog_id      uuid not null references public.dogs(id) on delete cascade,
  created_by  uuid not null references public.profiles(id) on delete restrict,
  -- kolumny domenowe
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index nazwa_dog_idx on public.nazwa (dog_id);

create trigger nazwa_updated_at
  before update on public.nazwa
  for each row execute function public.set_updated_at();

alter table public.nazwa enable row level security;

create policy "nazwa_select" on public.nazwa for select to authenticated
  using (public.is_dog_member(dog_id));

create policy "nazwa_insert" on public.nazwa for insert to authenticated
  with check (created_by = auth.uid()
              and public.has_dog_role(dog_id, array['owner','caregiver']));

create policy "nazwa_update" on public.nazwa for update to authenticated
  using (public.has_dog_role(dog_id, array['owner','caregiver']))
  with check (public.has_dog_role(dog_id, array['owner','caregiver']));

create policy "nazwa_delete" on public.nazwa for delete to authenticated
  using (public.has_dog_role(dog_id, array['owner','caregiver']));
```

## Zastosowanie i weryfikacja

```bash
npm run db:reset       # od zera, lokalnie
npm run db:types       # regeneracja src/types/database.ts
npm run verify         # typecheck wyłapie rozjazd typów z kodem
```

### Test RLS — obowiązkowy dla każdej nowej tabeli

Nie zamykaj etapu bez tego. W panelu lokalnego Supabase (SQL Editor) albo z aplikacji
na dwóch kontach:

1. Zaloguj się jako użytkownik A, dodaj psa i rekord w nowej tabeli.
2. Zaloguj się jako użytkownik B.
3. `select` na nowej tabeli musi zwrócić **pusty** wynik.
4. `insert`, `update` i `delete` na rekordzie użytkownika A muszą zostać **odrzucone**.

Pusty wynik zamiast błędu to poprawne zachowanie RLS — polityka nie ujawnia istnienia
wiersza.

## Wypchnięcie na zdalny projekt

```bash
supabase link --project-ref <ref-projektu>
supabase db push
```

Kolejność środowisk: **lokalnie → development → production**. Nigdy odwrotnie
i nigdy z pominięciem środowiska pośredniego.

Przed `db push` na produkcję sprawdź, że migracja przechodzi od zera na czystej bazie
lokalnej — na produkcji nie ma cofnięcia.

## Zmiany wymagające szczególnej ostrożności

| Zmiana | Ryzyko | Postępowanie |
|---|---|---|
| Usunięcie lub zmiana nazwy kolumny | Utrata danych, awaria starszych wersji aplikacji | Dwa kroki: najpierw dodaj nową kolumnę i przepisz dane, usuń starą dopiero po aktualizacji klientów |
| Dodanie kolumny `not null` bez wartości domyślnej | Migracja nie przejdzie na niepustej tabeli | Dodaj z `default`, wypełnij, potem ewentualnie zdejmij `default` |
| Zmiana wartości w `CHECK` | Istniejące wiersze mogą łamać nowe ograniczenie | Najpierw popraw dane, potem ograniczenie |
| Zmiana polityki RLS | Cicha utrata lub nadmiar dostępu | Po zmianie powtórz pełny test RLS na dwóch kontach |

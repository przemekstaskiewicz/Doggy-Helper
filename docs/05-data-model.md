# 05 — Model danych

PostgreSQL w Supabase. Wszystkie tabele w schemacie `public`, wszystkie z włączonym RLS.
Migracje w `supabase/migrations/` są jedynym źródłem prawdy o schemacie — żadnych zmian
klikanych w panelu.

## Konwencje

- **`text` + `CHECK` zamiast `ENUM`.** Dodanie wartości to jedna linijka w migracji,
  a nie `ALTER TYPE` z blokadą.
- **Daty kalendarzowe to `date`.** `event_date`, `next_due_date`, `diagnosed_at`,
  `start_date`, `end_date`, `due_on`, `birth_date`. Typ `timestamptz` wyłącznie dla
  `created_at` i `updated_at`. Powód: [`adr/0006-daty-kalendarzowe-jako-date.md`](adr/0006-daty-kalendarzowe-jako-date.md).
- **Klucze główne:** `uuid` z `gen_random_uuid()`.
- **`created_by`** wskazuje na `profiles(id)` z `on delete restrict` — historii nie
  osieroca się przez usunięcie użytkownika.
- **Kasowanie danych psa:** `on delete cascade` od `dogs`. Sam pies ma soft delete
  (`deleted_at`), reszta znika razem z nim dopiero przy usunięciu trwałym.

## Diagram zależności

```
auth.users ──1:1── profiles
                      │
                      ├──< dog_members >── dogs
                      │                      │
                      │                      ├──< health_events ──> medications
                      │                      ├──< allergies
                      │                      ├──< chronic_conditions
                      │                      ├──< medications
                      │                      ├──< reminders ──> health_events
                      │                      └──< documents ──> health_events
                      └──< (created_by na wszystkich tabelach domenowych)
```

## Tabele

### `profiles`

Rozszerzenie `auth.users`. Tworzone automatycznie triggerem po rejestracji.

| Kolumna | Typ | Uwagi |
|---|---|---|
| `id` | `uuid` PK | = `auth.users.id`, `on delete cascade` |
| `display_name` | `text` | |
| `subscription_tier` | `text` | `free` \| `premium`, domyślnie `free`. **Nie zapisywalny przez klienta** |
| `reminder_time` | `time` | domyślnie `09:00`, godzina lokalna wysyłki przypomnień |
| `locale` | `text` | domyślnie `pl` |
| `created_at`, `updated_at` | `timestamptz` | |

### `dogs`

| Kolumna | Typ | Uwagi |
|---|---|---|
| `id` | `uuid` PK | |
| `created_by` | `uuid` | `profiles(id)`, `on delete restrict`. Wyznacza właściciela dla limitu freemium |
| `name` | `text` | wymagane, 1–60 znaków po przycięciu |
| `breed`, `microchip`, `notes` | `text` | |
| `sex` | `text` | `male` \| `female` \| `unknown` |
| `birth_date` | `date` | nie z przyszłości |
| `is_sterilized` | `boolean` | |
| `photo_path` | `text` | ścieżka w Storage |
| `deleted_at` | `timestamptz` | soft delete; aplikacja zawsze filtruje `is null` |
| `created_at`, `updated_at` | `timestamptz` | |

### `dog_members`

Członkostwo w psie. Istnieje od etapu 2, mimo że współdzielenie nie jest w MVP —
przejście z `owner_id` na członkostwo po zebraniu danych produkcyjnych oznaczałoby migrację
wszystkich polityk RLS naraz. Patrz [`adr/0002`](adr/0002-rls-oparty-na-czlonkostwie.md).

| Kolumna | Typ | Uwagi |
|---|---|---|
| `id` | `uuid` PK | |
| `dog_id` | `uuid` | `dogs(id)`, cascade |
| `user_id` | `uuid` | `profiles(id)`, cascade |
| `role` | `text` | `owner` \| `caregiver` \| `viewer` |
| `created_at` | `timestamptz` | |

`unique (dog_id, user_id)`. W MVP wiersz powstaje wyłącznie triggerem przy dodaniu psa
i zawsze ma rolę `owner`.

### `health_events` — tabela centralna

Jedna tabela dla wszystkich zdarzeń. Uzasadnienie: [`adr/0001`](adr/0001-jedna-tabela-health-events.md).

| Kolumna | Typ | Uwagi |
|---|---|---|
| `id` | `uuid` PK | |
| `dog_id` | `uuid` | cascade |
| `created_by` | `uuid` | restrict |
| `type` | `text` | 13 wartości, lista niżej |
| `title`, `description` | `text` | |
| `event_date` | `date` | **wymagane** |
| `next_due_date` | `date` | napędza przypomnienia; `>= event_date` |
| `veterinarian`, `clinic` | `text` | |
| `cost` | `numeric(10,2)` | `>= 0` |
| `currency` | `char(3)` | domyślnie `PLN` |
| `weight_value` | `numeric(5,2)` | wymagane gdy `type='weight'`, zakres (0, 200) |
| `medication_id` | `uuid` | `medications(id)`, `on delete set null` |
| `medication_name`, `dosage`, `frequency` | `text` | dla wpisów niepowiązanych z receptą |
| `metadata` | `jsonb` | domyślnie `{}` |
| `created_at`, `updated_at` | `timestamptz` | |

Typy: `vaccination`, `medication`, `vet_visit`, `deworming`, `parasite_protection`,
`symptom`, `diagnosis`, `treatment`, `surgery`, `weight`, `grooming`, `note`, `other`.

Ograniczenia i indeksy:

- `check (type <> 'weight' or weight_value is not null)`
- `check (next_due_date is null or next_due_date >= event_date)`
- `unique index (dog_id, event_date) where type = 'weight'` — jeden pomiar wagi dziennie
- indeksy: `(dog_id, event_date desc)`, `(dog_id, type, event_date desc)`,
  `(dog_id, next_due_date) where next_due_date is not null`

**Reguła `metadata`:** trafia tam wyłącznie to, po czym nigdy nie filtrujemy ani nie
sortujemy — numer serii szczepionki, nasilenie objawu, nazwa preparatu przeciwkleszczowego.
Pierwsza potrzeba `where metadata->>'x' = ...` na liście oznacza migrację pola na kolumnę.
Bez tej dyscypliny `metadata` staje się drugą, nietypowaną bazą danych.

### `allergies`

`id`, `dog_id`, `created_by`, `name` (wymagane), `reaction`, `severity`
(`mild` \| `moderate` \| `severe`), `diagnosed_at` (`date`), `notes`,
`is_active` (domyślnie `true`), `created_at`, `updated_at`.

### `chronic_conditions`

`id`, `dog_id`, `created_by`, `name` (wymagane), `diagnosed_at` (`date`),
`status` (`active` \| `monitored` \| `in_remission` \| `resolved`, domyślnie `active`),
`notes`, `created_at`, `updated_at`.

### `medications`

`id`, `dog_id`, `created_by`, `name` (wymagane), `dosage`, `frequency`,
`start_date`, `end_date` (`date`, `end_date >= start_date`), `instructions`,
`is_active` (domyślnie `true`), `created_at`, `updated_at`.

**Podział odpowiedzialności z `health_events`:** `medications` opisuje **stan**
(„pies bierze to teraz") i zasila podsumowanie przed wizytą. `health_events`
z `type='medication'` opisuje **fakt** („podano / rozpoczęto dnia X"). Zdarzenie może
wskazywać lek przez `medication_id`.

### `reminders`

`id`, `dog_id`, `created_by`, `health_event_id` (nullable, cascade),
`medication_id` (nullable, cascade), `title`, `due_on` (`date`),
`lead_days` (`int`, 0–90, domyślnie 7), `status` (`pending` \| `done` \| `dismissed`),
`created_at`, `updated_at`.

**Brak kolumny na identyfikator powiadomienia systemowego** — jest lokalny dla urządzenia.
Mapowanie `reminder.id → notificationId` żyje w AsyncStorage.
Patrz [`adr/0003`](adr/0003-powiadomienia-lokalne-w-mvp.md).

### `documents`

`id`, `dog_id`, `health_event_id` (nullable, `on delete set null`), `uploaded_by`,
`storage_path` (unikalne), `file_name`, `mime_type`, `size_bytes`, `category`, `created_at`.

- `mime_type` ograniczone do `image/jpeg`, `image/png`, `image/webp`, `application/pdf`
- `size_bytes` w zakresie (0, 10 485 760] — 10 MB
- `category`: `vaccination_card`, `test_result`, `prescription`, `invoice`, `photo`, `other`

## Storage

Jeden prywatny bucket `dog-files`, limit 10 MB, biała lista MIME jak wyżej.
Ścieżka: **`{dog_id}/{uuid}.{ext}`** — `dog_id` musi być pierwszym segmentem, bo polityki
odczytują go przez `storage.foldername(name)[1]`.

Dostęp wyłącznie przez signed URL z TTL 300 s. Zdjęcia są kompresowane przed wysłaniem,
a pliki HEIC z aparatu iPhone'a konwertowane do JPEG w warstwie uploadu — bez tego
polityka bucketu odrzuci połowę zdjęć z iOS.

## Funkcje pomocnicze

```sql
is_dog_member(p_dog_id uuid) returns boolean
has_dog_role(p_dog_id uuid, p_roles text[]) returns boolean
```

Obie `stable security definer` z `set search_path = public`, uprawnienie `execute`
wyłącznie dla roli `authenticated`. `security definer` omija RLS, dzięki czemu polityka
na `dog_members` może z nich korzystać bez rekurencji.

Triggery: `handle_new_user` (tworzy profil), `add_owner_membership` (twórca psa zostaje
`owner`), `set_updated_at` (na każdej tabeli z `updated_at`).

## Zmiany planowane po MVP

`dog_invites`, `medication_doses` (harmonogram dawkowania), rozbudowa `symptom` o własną
tabelę z nasileniem. Żadna z nich nie zmienia powyższego schematu — tylko go rozszerza.

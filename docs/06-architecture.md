# 06 — Architektura

## Zasada przewodnia

Jedna aplikacja Expo i Supabase jako jedyny backend. Zero własnego serwera, zero
mikroserwisów. Edge Functions wyłącznie tam, gdzie klient fizycznie nie może wykonać
operacji — w MVP jest to jeden przypadek: usunięcie konta (klient nie ma prawa usunąć
rekordu z `auth.users`).

## Stos

| Warstwa | Wybór |
|---|---|
| Runtime | Expo SDK 57, **development build** (nigdy Expo Go) |
| Język | TypeScript `strict` + `noUncheckedIndexedAccess` |
| Nawigacja | Expo Router, typed routes, grupy `(auth)` i `(app)` |
| Backend | Supabase: PostgreSQL, Auth, Storage |
| Stan serwerowy | TanStack Query — jedyny |
| Stan UI | React Context (sesja, aktywny pies) + `useState`. Bez Reduxa i Zustanda |
| Formularze | React Hook Form + `zodResolver` |
| Walidacja | Zod — te same schematy dla formularzy i dla odpowiedzi z bazy |
| Style | Własne komponenty + `StyleSheet`, tokeny w `src/theme` |
| Teksty | `src/locales/pl.ts`, dostęp przez `t()` |
| Powiadomienia | `expo-notifications`, wyłącznie lokalne |
| Testy | Vitest, wyłącznie czysta logika |
| Build | EAS Build: `development`, `preview`, `production` |

## Warstwy i przepływ danych

```
app/<trasa>.tsx                     ekran: layout + hook + komponenty
        │  importuje wyłącznie hook
        ▼
src/features/<domena>/hooks.ts      useQuery / useMutation, invalidacja cache
        │
        ▼
src/features/<domena>/api.ts        JEDYNE miejsce z supabase.from(...)
        │  parsuje odpowiedź
        ▼
src/features/<domena>/schemas.ts    Zod: wejście formularza + wyjście z bazy
```

### Reguły egzekwowane maszynowo

Reguły 1 i 2 z `CLAUDE.md` są pilnowane przez ESLint (`eslint.config.js`,
`no-restricted-imports`):

- pliki w `app/**` nie mogą importować `@supabase/supabase-js`, `@/lib/supabase`
  ani `features/*/api`;
- import `@supabase/supabase-js` w `src/**` jest dozwolony wyłącznie
  w `src/lib/supabase.ts` i `src/features/*/api.ts`.

Naruszenie zatrzymuje `npm run verify`, więc nie ma potrzeby pilnowania tego w code review.

### Dlaczego akurat tak

Podział na `api` / `hooks` / `schemas` w każdej domenie kosztuje trzy pliki zamiast jednego,
ale daje trzy rzeczy istotne przy pracy w pojedynkę: zmiana zapytania nie dotyka ekranu,
schemat Zod jest wspólny dla formularza i odpowiedzi (jeden opis kształtu, nie dwa),
a testy obejmują `schemas.ts` bez uruchamiania czegokolwiek z React Native.

## Klucze TanStack Query

```
['session']
['dogs']
['dog', dogId]
['health', dogId, { type?, from?, to? }]
['health-event', eventId]
['weights', dogId]                    // health_events filtrowane po type='weight'
['allergies', dogId]
['conditions', dogId]
['medications', dogId]
['documents', dogId]
['reminders']                         // wszystkie psy
['visit-summary', dogId]              // składane po stronie klienta
```

Po mutacji unieważniaj **konkretny** klucz, plus `['reminders']` jeśli zmienił się
`next_due_date`. Nigdy `queryClient.invalidateQueries()` bez argumentu.

## Sesja i uwierzytelnianie

- Klient Supabase tworzony raz w `src/lib/supabase.ts`, z adapterem `expo-secure-store`
  (Keychain / Keystore) jako magazynem sesji. `detectSessionInUrl: false` — to nie jest web.
- Automatyczne odświeżanie tokenu sterowane `AppState`: start przy powrocie na pierwszy plan,
  stop przy przejściu w tło.
- Kontekst sesji (`src/features/auth/context.tsx`) wystawia stan `loading | signedOut | signedIn`.
  Layout `app/(app)/_layout.tsx` przekierowuje niezalogowanych do `(auth)`.

## Konfiguracja i środowiska

- `app.config.ts` czyta `APP_VARIANT` i wybiera nazwę oraz identyfikator pakietu.
  Warianty mają osobne bundle id, więc wersja deweloperska i produkcyjna współistnieją
  na jednym telefonie.
- Adres i klucz Supabase pochodzą ze zmiennych `EXPO_PUBLIC_SUPABASE_URL`
  i `EXPO_PUBLIC_SUPABASE_ANON_KEY`, walidowanych Zodem w `src/lib/env.ts` przy starcie.
  Brak zmiennej kończy się czytelnym błędem, nie `undefined` w połowie ekranu.
- Klucz `anon` jest publiczny z założenia — bezpieczeństwo daje RLS, nie tajność klucza.
  Klucz `service_role` nigdy nie trafia do aplikacji.
- Dwa projekty Supabase: `development` i `production`. Produkcja powstaje przed pierwszym
  zamkniętym testem z prawdziwymi użytkownikami.

## Cache i tryb offline

MVP działa online. Cache TanStack Query jest utrwalany w AsyncStorage
(`@tanstack/react-query-persist-client`), więc **odczyt** działa bez sieci — łącznie
z podsumowaniem przed wizytą, które zwykle otwiera się w gabinecie o słabym zasięgu.
Zapis offline nie jest wspierany i nie będzie w MVP: to zmiana architektury, nie funkcja.

## Powiadomienia lokalne

Baza jest źródłem prawdy (`reminders`), system operacyjny tylko wykonawcą.

1. Przy starcie aplikacji i po każdej mutacji dotykającej terminów: pobierz przypomnienia
   `pending` z przyszłą datą, anuluj wszystkie zaplanowane powiadomienia, zaplanuj
   **30 najbliższych**. iOS ma twardy limit 64 oczekujących — po przekroczeniu gubi je po cichu.
2. Identyfikator powiadomienia systemowego jest lokalny dla urządzenia. Mapowanie
   `reminder.id → notificationId` trzymamy w AsyncStorage, nigdy w bazie.
3. Godzina wyzwolenia: `due_on - lead_days` o `profiles.reminder_time` w **lokalnej strefie
   urządzenia**. Bez konwersji na UTC.
4. Android 13+ wymaga uprawnienia `POST_NOTIFICATIONS` w czasie działania. Pytamy o nie
   po dodaniu pierwszego terminu, nie przy starcie aplikacji.

## Struktura katalogów

```
app/                              WYŁĄCZNIE routing i kompozycja
  _layout.tsx                     providers, motyw
  (auth)/                         welcome, sign-in, sign-up, verify-email, forgot-password
  (app)/
    _layout.tsx                   guard sesji
    (tabs)/                       index (psy), reminders, settings
    dogs/new.tsx
    dogs/[dogId]/                 index, edit, health, weight, health-profile,
                                  documents, visit-summary, events/

src/
  features/<domena>/              api.ts  hooks.ts  schemas.ts  components/
    auth · dogs · health · weight · health-profile · documents · reminders · visit-summary
  components/ui/                  11 komponentów wielokrotnego użytku
  theme/                          colors, spacing, radius, typography, shadows
  locales/pl.ts                   jedyne źródło tekstów
  lib/                            supabase, queryClient, notifications, storage, errors, env
  utils/                          czysta logika — TU MIESZKAJĄ TESTY
  types/                          database.ts (generowany), domain.ts
  constants/                      limity, typy MIME, wartości domyślne

supabase/
  migrations/                     jedyne źródło prawdy o schemacie
  seed.sql
```

## Czego świadomie nie ma

- Biblioteki UI (NativeWind, Tamagui, Paper) — walka z cudzymi stylami kosztuje więcej,
  niż oszczędza przy jedenastu komponentach.
- Biblioteki stanu poza TanStack Query.
- Warstwy abstrakcji nad Supabase („repository", „service") — `api.ts` jest tą warstwą.
- `babel.config.js` i `metro.config.js` — domyślne ustawienia Expo SDK 57 obsługują
  ścieżki z `tsconfig.json` i Reanimated bez dodatkowej konfiguracji.

# Runbook — środowisko lokalne

## Wymagania

- Node 22+
- Docker (do lokalnego Supabase)
- Fizyczne urządzenie z Androidem lub iOS
- Do buildów iOS: macOS z Xcode. Android buduje się także przez EAS w chmurze

**Expo Go nie jest wspierane.** Projekt korzysta z modułów natywnych
(`expo-notifications`, `expo-secure-store`, `expo-image-picker`), których Expo Go nie
udostępnia. Potrzebny jest development build.

## Pierwsze uruchomienie

```bash
npm install
cp .env.example .env
```

### 1. Lokalna baza

```bash
npm run db:start
```

Komenda wypisuje adresy i klucze. Przepisz `API URL` i `anon key` do `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key z wyjścia komendy>
```

> Na fizycznym urządzeniu `127.0.0.1` wskazuje na sam telefon. Użyj adresu IP komputera
> w sieci lokalnej, np. `http://192.168.1.10:54321`. Oba urządzenia muszą być w tej samej sieci.

Panel lokalnego Supabase: http://127.0.0.1:54323

### 2. Typy z bazy

```bash
npm run db:types
```

Nadpisuje `src/types/database.ts`. **Nie edytuj tego pliku ręcznie** — powtarzaj komendę
po każdej migracji.

### 3. Development build

Raz na urządzenie, potem wystarcza `npm start`.

```bash
# Android — build w chmurze, instalacja z linku
npx eas build --profile development --platform android

# iOS — wymaga konta Apple Developer
npx eas build --profile development --platform ios

# Alternatywa lokalna (Android z Android Studio, iOS z Xcode)
npx expo run:android
npx expo run:ios
```

### 4. Start

```bash
npm start
```

Zeskanuj kod QR aplikacją development build (nie Expo Go).

## Codzienna praca

```bash
npm start              # serwer deweloperski
npm run verify         # typecheck + lint + testy — przed każdym commitem
npm run test:watch     # testy w trybie ciągłym
```

## Reset bazy

```bash
npm run db:reset       # kasuje dane, stosuje wszystkie migracje od zera + seed.sql
```

Rób to często. Migracja, która nie przechodzi od zera, jest zepsuta niezależnie od tego,
czy działa na Twojej lokalnej bazie.

## Najczęstsze problemy

| Objaw | Przyczyna | Rozwiązanie |
|---|---|---|
| `Missing environment variable` przy starcie | Brak `.env` lub pustej zmiennej | Skopiuj `.env.example`, uzupełnij wartości z `npm run db:start` |
| Aplikacja nie łączy się z bazą na telefonie | `127.0.0.1` wskazuje na telefon | Wpisz IP komputera w sieci lokalnej |
| „This project requires a development build" | Uruchomiono w Expo Go | Zainstaluj development build |
| Typy nie zgadzają się ze schematem | Migracja bez regeneracji typów | `npm run db:types` |
| Docker nie startuje | Zajęte porty 54321–54324 | `npm run db:stop`, potem ponownie `db:start` |

# Łapka — zdrowie i opieka nad psem

Aplikacja mobilna (Android + iOS), która trzyma w jednym miejscu wszystkie informacje
o zdrowiu i codziennej opiece nad psem: historię wizyt, szczepienia, odrobaczanie,
zabezpieczenie przeciw kleszczom, leki, alergie, choroby przewlekłe, pomiary wagi,
dokumenty i przypomnienia o zbliżających się terminach.

> **Łapka nie diagnozuje chorób i nie zastępuje weterynarza.**
> Jest rejestrem danych wprowadzonych przez właściciela psa.

## Stos technologiczny

React Native · Expo (development build) · TypeScript · Expo Router ·
Supabase (PostgreSQL, Auth, Storage) · TanStack Query · React Hook Form · Zod

## Szybki start

Wymagania: Node 22+, Docker (dla lokalnej bazy), fizyczne urządzenie z zainstalowanym
development buildem. **Expo Go nie jest wspierane** — projekt korzysta z modułów natywnych.

```bash
npm install                 # zależności
cp .env.example .env        # uzupełnij danymi swojego projektu Supabase
npm run db:start            # lokalny Supabase (Docker)
npm run db:types            # wygeneruj typy z bazy
npm start                   # serwer deweloperski
```

Pełna instrukcja: [`docs/runbooks/local-setup.md`](docs/runbooks/local-setup.md).

## Weryfikacja

```bash
npm run verify              # typecheck + lint + testy
```

Przed każdym buildem przejdź ręczną listę kontrolną:
[`docs/runbooks/manual-qa-checklist.md`](docs/runbooks/manual-qa-checklist.md).

## Dokumentacja

| Dokument | Zawartość |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Kontrakt pracy — reguły obowiązujące przy każdej zmianie |
| [`docs/01-product.md`](docs/01-product.md) | Problem, użytkownik, zakres |
| [`docs/02-mvp-scope.md`](docs/02-mvp-scope.md) | Co jest w MVP, a co świadomie nie |
| [`docs/03-user-flows.md`](docs/03-user-flows.md) | Główne przepływy użytkownika |
| [`docs/04-screens.md`](docs/04-screens.md) | Ekrany MVP i ich stany |
| [`docs/05-data-model.md`](docs/05-data-model.md) | Model danych i uzasadnienia |
| [`docs/06-architecture.md`](docs/06-architecture.md) | Warstwy, katalogi, przepływ danych |
| [`docs/07-security-privacy.md`](docs/07-security-privacy.md) | RLS, Storage, RODO, granica medyczna |
| [`docs/08-roadmap.md`](docs/08-roadmap.md) | Etapy 0–9 i plan po MVP |
| [`docs/09-conventions.md`](docs/09-conventions.md) | Nazewnictwo, commity, testy |
| [`docs/10-decisions.md`](docs/10-decisions.md) | Log decyzji projektowych |
| [`docs/adr/`](docs/adr/) | Decyzje architektoniczne z uzasadnieniem |
| [`legal/`](legal/) | Polityka prywatności, regulamin, zastrzeżenie medyczne |

## Status

Etap 0 (fundament) zakończony — projekt, design system, komponenty UI, logika z testami
i konfiguracja bazy. Następny krok: etap 1 (uwierzytelnianie).
Postęp: [`docs/08-roadmap.md`](docs/08-roadmap.md).

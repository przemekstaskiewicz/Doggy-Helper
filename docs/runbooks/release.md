# Runbook — wydanie

## Przygotowanie jednorazowe

| Krok | Uwagi |
|---|---|
| Konto Apple Developer | 99 USD/rok, weryfikacja bywa kilkudniowa. Załatw w trakcie etapów 6–7 |
| Konto Google Play | 25 USD jednorazowo |
| Rezerwacja nazwy „Łapka" w App Store Connect | Darmowa, trzyma nazwę 90 dni. Zrób od razu |
| Sprawdzenie `com.lapka.app` | W obu sklepach. Rezerwowo `com.lapka.dogcare` |
| `npx eas init` | Uzupełnia `EAS_PROJECT_ID` |
| Projekt Supabase production | Region UE (Frankfurt), migracje przez `supabase db push` |
| Hosting polityki prywatności | Publiczny URL wymagany przez oba sklepy |
| Strona potwierdzenia adresu e-mail | Statyczna, ustawiona jako `Site URL` w Supabase Auth |

## Warianty buildów

| Profil | Bundle ID | Przeznaczenie |
|---|---|---|
| `development` | `com.lapka.app.dev` | Codzienna praca, development client |
| `preview` | `com.lapka.app.preview` | TestFlight, Google Play internal testing |
| `production` | `com.lapka.app` | Sklepy |

Osobne identyfikatory pozwalają trzymać wszystkie trzy wersje na jednym telefonie.

## Wydanie testowe

```bash
npm run verify
# przejdź docs/runbooks/manual-qa-checklist.md w całości

npx eas build --profile preview --platform all
npx eas submit --profile preview --platform ios      # TestFlight
```

Android: pobierz APK z linku EAS albo wgraj do internal testing w Play Console.

## Wydanie produkcyjne

```bash
# 1. Migracje na produkcję
supabase link --project-ref <ref-produkcji>
supabase db push

# 2. Weryfikacja
npm run verify

# 3. Podniesienie wersji w app.config.ts (pole version)

# 4. Build
npx eas build --profile production --platform all

# 5. Wysyłka
npx eas submit --profile production --platform ios
npx eas submit --profile production --platform android
```

## Przed wysłaniem do recenzji

- [ ] Build wskazuje na produkcyjny projekt Supabase
- [ ] Polityka prywatności dostępna pod publicznym URL
- [ ] Usunięcie konta działa z poziomu aplikacji (**twardy wymóg App Store**)
- [ ] Opis w sklepach zawiera zastrzeżenie medyczne
- [ ] Kategoria **nie** jest ustawiona na „Medycyna"
- [ ] Opis nie sugeruje diagnozy ani porady weterynaryjnej
- [ ] Uzasadnienia uprawnień (aparat, galeria, powiadomienia) są po polsku i konkretne
- [ ] Zrzuty ekranu w wymaganych rozdzielczościach
- [ ] Ankieta prywatności w App Store Connect i Data Safety w Play Console wypełnione
      zgodnie z `legal/privacy-policy.md`

## Najczęstsze powody odrzucenia

| Powód | Zabezpieczenie |
|---|---|
| Brak możliwości usunięcia konta | Edge Function + ekran w ustawieniach (etap 9) |
| Sugerowanie funkcji medycznych | Rewizja opisu i tekstów interfejsu — patrz `docs/07-security-privacy.md` |
| Ogólnikowe uzasadnienia uprawnień | Konkretne zdania w `app.config.ts` |
| Niedziałający link do polityki prywatności | Sprawdź URL przed wysyłką |
| Konto testowe nie działa | Przygotuj działające dane logowania dla recenzenta |

## Po wydaniu

- Sentry: sprawdzaj pierwsze 48 godzin
- Supabase: obserwuj rozmiar Storage i liczbę zapytań
- Kolejne wydanie zaczyna się od aktualizacji tej listy o to, co poszło nie tak

# 01 — Produkt

## Problem

Informacje o zdrowiu psa są rozproszone: książeczka zdrowia w szufladzie, faktura od
weterynarza w mailu, zdjęcie wyniku badania w galerii telefonu, data odrobaczania
w pamięci właściciela. Skutki są przewidywalne — przeterminowane szczepienie, powtórzone
badanie, a u weterynarza odpowiedź „nie pamiętam, kiedy to było".

## Użytkownik

Właściciel jednego lub kilku psów, korzystający z telefonu, bez wiedzy weterynaryjnej.
Nie prowadzi dokumentacji systematycznie — wpisze coś raz na kilka tygodni, zwykle
zaraz po wizycie albo wtedy, gdy dostanie przypomnienie.

Konsekwencja projektowa: **każdy wpis musi dać się dodać w kilkanaście sekund**, a aplikacja
ma być użyteczna nawet przy niekompletnych danych. Formularz wymagający dziesięciu pól
nie zostanie wypełniony ani razu.

## Propozycja wartości

1. Wszystko o psie w jednym miejscu, dostępne z telefonu.
2. Przypomnienie o terminie, zanim będzie za późno.
3. Gotowe zestawienie do pokazania weterynarzowi.

## Czym Łapka nie jest

**Nie jest narzędziem medycznym.** Nie diagnozuje, nie ocenia stanu zdrowia, nie sugeruje
leków, dawek ani pilności interwencji. Jest rejestrem danych wprowadzonych przez właściciela.

To ograniczenie jest wymaganiem funkcjonalnym, nie formułką prawną — kształtuje
słownictwo interfejsu, zakres funkcji i przyszłe zastosowania AI. Szczegóły:
[`07-security-privacy.md`](07-security-privacy.md) i [`legal/medical-disclaimer.md`](../legal/medical-disclaimer.md).

Nie jest też: komunikatorem z weterynarzem, sklepem, siecią społecznościową ani
trackerem aktywności.

## Model biznesowy

MVP jest w pełni darmowe. Docelowo freemium:

- **Free** — jeden pies, podstawowa historia, przypomnienia.
- **Premium** — wiele psów, eksport raportów, współdzielenie opieki, większy limit plików,
  rozbudowane podsumowania.

Baza przewiduje `profiles.subscription_tier`, ale w MVP żaden limit nie jest egzekwowany
i płatności nie są zaimplementowane. Zasada rozliczania limitu psów ustalona z góry:
**limit liczy się wyłącznie od psów, których użytkownik jest twórcą** (`dogs.created_by`) —
psy współdzielone przez inną osobę nie zajmują slotu. Uzasadnienie:
[`adr/0004-freemium-limit-liczony-od-tworcy.md`](adr/0004-freemium-limit-liczony-od-tworcy.md).

## Platformy i język

Android i iOS. MVP wyłącznie po polsku, ale wszystkie teksty są od początku scentralizowane
w `src/locales/pl.ts`, więc dodanie angielskiego nie wymaga przebudowy.

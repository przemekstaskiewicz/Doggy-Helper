# ADR 0004 — Limit freemium liczony od twórcy psa

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** po MVP, ustalona teraz

## Kontekst

Docelowy model freemium: jeden pies za darmo, więcej w planie premium. Dopóki pies należy
do jednej osoby, reguła jest jednoznaczna.

Po wprowadzeniu współdzielenia (v1.1) pojawiają się pytania bez oczywistej odpowiedzi:
czy pies współdzielony liczy się do limitu obu osób? Czy rola `viewer` na cudzym psie
zużywa darmowy slot? Czy przyjęcie zaproszenia może zostać zablokowane przez limit?

Odpowiedź zmienia zapytania, interfejs i komunikaty. Podjęcie jej dopiero przy
projektowaniu zaproszeń oznaczałoby przeprojektowanie gotowego ekranu.

## Decyzja

**Limit liczy się wyłącznie od psów, których użytkownik jest twórcą** — czyli od liczby
wierszy w `dogs` z `created_by = auth.uid()` i `deleted_at is null`.

Konsekwentnie:

- Psy współdzielone przez inną osobę **nie zajmują slotu** niezależnie od roli.
- Przyjęcie zaproszenia nigdy nie jest blokowane limitem.
- Plan premium właściciela nie rozciąga się na opiekunów — każdy płaci za własne psy.
- Usunięcie psa (soft delete) zwalnia slot.

W MVP limit nie jest egzekwowany nigdzie w kodzie. `profiles.subscription_tier` istnieje
i ma wartość `free`, ale nic z niej nie wynika.

## Konsekwencje

**Pozytywne**

- Reguła daje się wyrazić jednym zapytaniem, bez odwoływania się do `dog_members`.
- Zaproszenie zawsze da się przyjąć — brak najgorszego możliwego doświadczenia,
  czyli „ktoś Cię zaprosił, ale nie możesz wejść, dopłać".
- Rodzina z jednym psem i dwiema osobami mieści się w planie darmowym. To realistyczny
  i najczęstszy przypadek użycia współdzielenia.

**Negatywne**

- Teoretyczne obejście: użytkownik zakłada drugie konto, tworzy tam psy i udostępnia je
  sobie. Wymaga dwóch adresów e-mail i ręcznej pracy przy każdym psie — nieopłacalne
  wobec ceny planu premium.
- Przychód z rodziny współdzielącej jednego psa to jeden plan, nie dwa. Świadomy wybór:
  współdzielenie ma napędzać adopcję, nie być punktem poboru opłat.

## Rozważone alternatywy

- **Limit od członkostwa (`dog_members`).** Odrzucona: blokuje przyjęcie zaproszenia
  i karze użytkownika za to, że ktoś mu zaufał.
- **Współdzielenie wyłącznie w planie premium (limit po stronie zapraszającego).**
  Odrzucona na MVP, ale możliwa później jako oddzielna reguła — dotyczyłaby prawa do
  wysłania zaproszenia, nie prawa do jego przyjęcia. Nie koliduje z tą decyzją.

## Odwracalność

Umiarkowana. Zmiana reguły po uruchomieniu płatności oznacza, że część użytkowników nagle
przekracza limit. Wymagałoby to okresu przejściowego i komunikacji — dlatego decyzja
zapada teraz, przed napisaniem pierwszego ekranu zaproszeń.

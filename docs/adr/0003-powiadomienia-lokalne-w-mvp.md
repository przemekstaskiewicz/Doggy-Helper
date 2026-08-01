# ADR 0003 — Powiadomienia wyłącznie lokalne w MVP

**Status:** przyjęta · **Data:** 2026-08-01 · **Etap:** 7

## Kontekst

Przypomnienia o terminach to główny powód, dla którego użytkownik wraca do aplikacji.
Można je dostarczyć dwiema drogami: powiadomieniami lokalnymi planowanymi na urządzeniu
albo powiadomieniami push wysyłanymi z serwera.

Push serwerowy wymaga: przechowywania tokenów urządzeń, zadania cyklicznego sprawdzającego
nadchodzące terminy, Edge Function wysyłającej powiadomienia, obsługi wygasłych tokenów
i kont Apple Push / Firebase. To pełny etap prac.

## Decyzja

W MVP wyłącznie powiadomienia lokalne (`expo-notifications`), z bazą jako źródłem prawdy.

1. Tabela `reminders` przechowuje stan przypomnienia (`pending` / `done` / `dismissed`).
2. Przy starcie aplikacji i po każdej mutacji dotykającej terminów: pobierz przypomnienia
   `pending` z przyszłą datą, anuluj wszystkie zaplanowane powiadomienia systemowe,
   zaplanuj **30 najbliższych**.
3. Identyfikator powiadomienia systemowego **nie trafia do bazy** — jest lokalny dla
   urządzenia. Mapowanie `reminder.id → notificationId` żyje w AsyncStorage.
4. Godzina wyzwolenia: `due_on - lead_days` o `profiles.reminder_time`, w **lokalnej
   strefie urządzenia**, bez konwersji na UTC.

## Konsekwencje

**Pozytywne**

- Zero infrastruktury serwerowej. Brak cronów, tokenów i Edge Functions w MVP.
- Działa bez sieci — powiadomienie jest już zaplanowane w systemie.
- Trzymanie stanu w bazie sprawia, że przypomnienia przeżywają reinstalację aplikacji
  i pojawiają się na drugim urządzeniu po zalogowaniu.

**Negatywne**

- Powiadomienie nie dotrze, jeśli użytkownik nigdy nie otworzy aplikacji przez długi czas,
  a zaplanowane wcześniej terminy się wyczerpią. Limit 30 daje zapas rzędu miesięcy.
- iOS ogranicza liczbę oczekujących powiadomień do 64 na aplikację i po przekroczeniu
  gubi je bez ostrzeżenia. Stąd twardy limit 30 planowanych naraz.
- Android 13+ wymaga uprawnienia `POST_NOTIFICATIONS` w czasie działania. Pytamy o nie
  po dodaniu pierwszego terminu, nie przy starcie — inaczej odmowa jest niemal pewna.
- Zmiana strefy czasowej przez użytkownika w podróży może przesunąć godzinę powiadomienia.
  Akceptowalne: przypomnienie z tygodniowym wyprzedzeniem nie jest wrażliwe na godziny.

## Rozważone alternatywy

- **Push serwerowy od razu.** Odrzucony: cały etap prac dla funkcji, którą lokalne
  powiadomienia realizują w MVP wystarczająco dobrze.
- **Rezygnacja z tabeli `reminders`, planowanie wyłącznie z `next_due_date`.** Odrzucona:
  nie da się wtedy zapisać „odłożone o tydzień" ani „załatwione".

## Ścieżka wyjścia

Push serwerowy (v1.2) dokłada tabelę tokenów urządzeń, zadanie cykliczne i Edge Function.
Tabela `reminders` i cała logika terminów pozostają bez zmian — dochodzi drugi kanał
dostarczania, nie nowy model danych.

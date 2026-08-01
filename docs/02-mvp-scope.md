# 02 — Zakres MVP

Kryterium przynależności do MVP: *„jedna osoba może w telefonie zapisać, co się działo
z psem, i nie zapomnieć o kolejnym terminie"*. Funkcja, która nie służy temu zdaniu, wypada.

## W MVP

| Obszar | Zakres |
|---|---|
| Konto | Rejestracja e-mail + hasło, potwierdzenie adresu, logowanie, reset hasła, wylogowanie, usunięcie konta |
| Psy | Wiele psów na koncie, CRUD, zdjęcie profilowe, imię, rasa, płeć, data urodzenia, chip, sterylizacja, notatki |
| Zdarzenia zdrowotne | Jedna oś czasu, 13 typów zdarzeń, filtr po typie i zakresie dat, pełny CRUD |
| Waga | Pomiary jako zdarzenia `type='weight'`; ekran z aktualną i poprzednią wagą, zmianą w kg i procentach, listą pomiarów |
| Profil zdrowotny | Alergie, choroby przewlekłe i leki jako osobne encje z pełnym CRUD i flagą aktywności |
| Dokumenty | Zdjęcia i PDF-y w prywatnym Storage, kategorie, powiązanie ze zdarzeniem, podgląd, usuwanie |
| Przypomnienia | Wyłącznie lokalne powiadomienia, generowane z `next_due_date` i wpisów ręcznych |
| Podsumowanie przed wizytą | Ekran zbiorczy + udostępnienie jako tekst |
| Prawne | Zastrzeżenie medyczne przy onboardingu i na podsumowaniu, polityka prywatności, regulamin |

## Poza MVP — świadomie

| Funkcja | Kiedy | Dlaczego nie teraz |
|---|---|---|
| Współdzielenie psa, zaproszenia | v1.1 | Wymaga Edge Function i przepływu zaproszeń. Schemat (`dog_members` z rolami) jest gotowy, brakuje tylko UI i polityk zapisu |
| Harmonogram dawkowania leków | v1.1 | Silnik powtarzalności to osobny projekt. W MVP lek ma tekstową częstotliwość |
| Dziennik objawów z nasileniem | v1.1 | Typ `symptom` istnieje w bazie; brakuje dedykowanego UI i śledzenia trendu |
| Wykres wagi | v1.1 | Dane są gotowe do wykresu. Liczby i lista wystarczą do walidacji pomysłu |
| Płatności, RevenueCat | v1.1+ | `subscription_tier` istnieje, ale nic go nie egzekwuje |
| Powiadomienia push serwerowe | v1.2 | Wymagają cronów, tokenów urządzeń i Edge Functions |
| Eksport PDF, paszport zdrowia | v1.2 | Udostępnienie tekstu wystarczy w MVP |
| Tryb offline z zapisem | v1.2 | Zmienia architekturę. W MVP jest tylko cache do odczytu |
| Język angielski, i18n | v1.2 | Teksty są scentralizowane, dodanie języka nie wymaga przebudowy |
| OCR, funkcje AI | v2 | Wymagają ustabilizowanych danych i osobnego modelu zgód |
| Katalog chorób i leków | — | Użytkownik wpisuje nazwy samodzielnie |

## Poza zakresem produktu na stałe

Cokolwiek przypominające diagnozę, triage, ocenę pilności lub rekomendację leku albo dawki.
To granica produktowa i prawna, nie techniczna — obowiązuje także przyszłe funkcje AI.

## Uproszczenia MVP i ich uzasadnienia

1. **Jedna tabela zdarzeń zamiast trzynastu.** Szczepienie, odrobaczanie i wizyta różnią się
   etykietą, kilkoma polami i datą następnego terminu. Jedna tabela = jeden formularz,
   jeden zestaw polityk RLS, jedna oś czasu.
   → [`adr/0001-jedna-tabela-health-events.md`](adr/0001-jedna-tabela-health-events.md)
2. **Waga jako typ zdarzenia, nie osobna tabela.** Dwa źródła prawdy dla wagi gwarantują
   rozjazd między ekranem wagi a osią czasu.
   → [`adr/0005-waga-jako-typ-zdarzenia.md`](adr/0005-waga-jako-typ-zdarzenia.md)
3. **Alergie, choroby i leki jako encje mimo małego MVP.** Podsumowanie przed wizytą ma być
   głównym wyróżnikiem, a z wolnego tekstu nie da się go zbudować sensownie.
4. **Członkostwo w psie od pierwszego dnia, mimo braku współdzielenia w UI.** Przejście
   z `owner_id` na członkostwo po zebraniu danych produkcyjnych to migracja wszystkich
   polityk RLS naraz.
   → [`adr/0002-rls-oparty-na-czlonkostwie.md`](adr/0002-rls-oparty-na-czlonkostwie.md)
5. **Powiadomienia wyłącznie lokalne.** Push serwerowy to cały etap sam w sobie.
   → [`adr/0003-powiadomienia-lokalne-w-mvp.md`](adr/0003-powiadomienia-lokalne-w-mvp.md)

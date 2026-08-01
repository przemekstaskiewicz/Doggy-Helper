# Zastrzeżenie medyczne

> **Status: szkic roboczy.** Treść przygotowana na potrzeby projektu.
> Przed publikacją w sklepach wymaga weryfikacji przez prawnika.

## Treść pełna

**Łapka nie jest narzędziem medycznym i nie zastępuje weterynarza.**

Aplikacja służy wyłącznie do przechowywania i porządkowania informacji wprowadzonych
przez właściciela psa. Nie diagnozuje chorób, nie ocenia stanu zdrowia zwierzęcia,
nie sugeruje leczenia, leków ani dawek, nie ocenia pilności interwencji i nie interpretuje
wyników badań.

Wszystkie dane widoczne w aplikacji — w tym zestawienia i podsumowania — pochodzą od
użytkownika i mogą być niekompletne lub nieprawidłowe. Aplikacja ich nie weryfikuje.

W sprawach zdrowia psa zawsze konsultuj się z lekarzem weterynarii. W sytuacji nagłej
skontaktuj się bezpośrednio z lecznicą weterynaryjną — nie polegaj na przypomnieniach
ani zestawieniach z aplikacji.

Przypomnienia o terminach są funkcją pomocniczą i mogą nie zadziałać, na przykład
po zmianie urządzenia, cofnięciu uprawnień do powiadomień lub przy wyłączonym telefonie.
Odpowiedzialność za dotrzymanie terminów szczepień i innych zabiegów pozostaje po stronie
właściciela.

## Wersja skrócona — ekran powitalny

Łapka porządkuje informacje o zdrowiu Twojego psa.
Nie diagnozuje i nie zastępuje weterynarza.

## Wersja skrócona — nagłówek podsumowania przed wizytą

Zestawienie danych wprowadzonych przez właściciela.
Nie stanowi diagnozy ani porady weterynaryjnej.

## Gdzie musi być widoczne

| Miejsce | Wersja |
|---|---|
| Ekran powitalny (przed rejestracją) | skrócona |
| Ustawienia → Zastrzeżenie medyczne | pełna |
| Nagłówek ekranu podsumowania przed wizytą | skrócona, nieusuwalna |
| Opis w App Store i Google Play | skrócona |

## Konsekwencje dla produktu

To zastrzeżenie jest wymaganiem funkcjonalnym, nie formułką. Wynikają z niego twarde
reguły opisane w [`../docs/07-security-privacy.md`](../docs/07-security-privacy.md):

- **Słownictwo zakazane w interfejsie:** diagnoza, prawdopodobna przyczyna, zalecane
  leczenie, pilne, skonsultuj natychmiast.
- **Słownictwo dozwolone:** zapis, historia, zestawienie, przypomnienie, notatka.
- Kategoria w sklepach nie może być ustawiona na „Medycyna".
- Przyszłe funkcje AI mogą streszczać i porządkować, nigdy oceniać stanu zdrowia.

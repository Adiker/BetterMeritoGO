# BetterMeritoGO

[English](README.md) · **Polski**

BetterMeritoGO to nieoficjalny dodatek do przeglądarki dla użytkowników [MeritoGO](https://meritogo.pl/). Pozwala przeszukać pocztę i materiały uczelni, sprawdzić najbliższe zajęcia i zobaczyć, co zmieniło się od ostatniej wizyty. Interfejs jest po polsku.

**Wersja 2.2.2** otwiera stronę kursów Moodle bezpośrednio, sprawdza stan poczty przed ponowieniem operacji i wycofuje zgodę we wszystkich kartach. Przy ręcznej aktualizacji z 2.2.1 zastąp zawartość tego samego folderu, przeładuj rozszerzenie i odśwież wszystkie karty portalu. Zachowasz zgodę, ustawienia, zaszyfrowane ulubione i powiązanie Moodle. Nie odinstalowuj wcześniej dodatku.

Przy pierwszym uruchomieniu przeczytaj informację o danych w MeritoGO i wybierz **Zgadzam się i włączam**. Po wybraniu **Nie teraz** dodatek pozostaje nieaktywny. Usunięcie wszystkich danych dodatku wycofuje zgodę.

## Co potrafi dodatek?

| Funkcja | Możliwości |
| --- | --- |
| Pulpit | Wybierz kafelki i ustaw ich kolejność. Zobacz dzisiejsze zajęcia, nieprzeczytane wiadomości i ostatnie zmiany. |
| Wyszukiwarka | Naciśnij **Alt + K**, aby przeszukać pocztę, wykładowców, kontakty, oceny, plan, FAQ i bazę wiedzy. Możesz pominąć polskie znaki i włączyć obsługę literówek. |
| Poczta | Filtruj odebrane i archiwum według daty, pilności lub stanu odczytu. Sam podgląd nie zmienia statusu. Ctrl + kliknięcie zaznacza lub odznacza wiadomość bez otwierania podglądu. Kliknij pierwszą i ostatnią wiadomość z wciśniętym klawiszem Shift, aby zaznaczyć lub odznaczyć zakres. Aby odznaczyć zakres, zacznij od zaznaczonej wiadomości. Aby odwrócić zaznaczenie w zakresie, przytrzymaj Ctrl+Shift podczas obu kliknięć. Ctrl+A na liście wyników zaznacza wszystkie pasujące wiadomości ze wszystkich stron. Możesz też je odznaczyć lub odwrócić zaznaczenie. Zmieniaj status pojedynczej wiadomości, zaznaczonych wiadomości lub całej pobranej poczty. |
| Plan zajęć | Przeglądaj bieżący tydzień i cztery kolejne. Sprawdzaj okienka i kolizje, porównuj plan z kalendarzem wykładowcy i pobieraj wybrany tydzień jako plik ICS. |
| Powiadomienia | Śledź nowe wiadomości, oceny i zmiany w planie. Opcjonalne powiadomienia systemowe wymagają otwartej karty portalu i aktywnej sesji. |
| Ulubione | Oznaczaj wyniki gwiazdką i dodawaj własne linki HTTPS, aby mieć je pod ręką na pulpicie. |

## Ponawianie zmian w poczcie

Po przerwaniu operacji grupowej pulpit ponownie sprawdza oba foldery. Przed kolejną próbą sprawdź liczniki. Przy zaznaczeniu następne kliknięcie obejmie tylko zaznaczone wiadomości, które nadal wymagają zmiany. Jeśli którejś brakuje, wyczyść zaznaczenie i wybierz wiadomości ponownie. Niepełne lub sprzeczne dane folderów blokują operacje grupowe.

## Moodle

Zaloguj się do [Moodle](https://moodle2.e-wsb.pl/my/courses.php) i raz wybierz **Włącz synchronizację Moodle** na pulpicie MeritoGO lub w menu **Narzędzia**. Przy otwarciu strony i co 30 minut w widocznej karcie dodatek pobiera widoczne kursy oraz terminy oddania zadań i zamknięcia quizów na najbliższe 30 dni. Szukaj przez **Alt + K** lub wybierz **Kursy i terminy**. Gdy sesja wygaśnie, zaloguj się ponownie i wróć do MeritoGO.

Przeglądarka zapamiętuje jedno powiązanie kont. Wyniki pozostają w pamięci karty i są dostępne dla skryptów strony meritogo.pl. Opcja **Wyłącz synchronizację** usuwa powiązanie i wyniki.

Jeśli zmiana powiązania się nie uda, poprzednie pozostaje aktywne. Do utworzenia powiązania userscript wymaga obsługi Web Locks. Jeśli menedżer nie obsługuje powiadomień o zmianach danych GM, po rozłączeniu odśwież pozostałe karty.

## Instalacja

1. [Pobierz archiwum ZIP](https://github.com/Adiker/BetterMeritoGO/archive/refs/heads/main.zip) i rozpakuj je w miejscu, w którym możesz zostawić pliki.
2. Otwórz `chrome://extensions/` w Chrome lub `brave://extensions/` w Brave. Włącz **Tryb dewelopera**.
3. Kliknij **Załaduj rozpakowane** i wskaż wypakowany katalog **`extension/`** zawierający plik `manifest.json`.
4. Otwórz lub odśwież [MeritoGO](https://meritogo.pl/) i zaloguj się. Wybierz **Dostosuj pulpit**, aby ułożyć kafelki.

Przy aktualizacji podmień pliki w tym samym katalogu, przeładuj rozszerzenie i odśwież kartę portalu. Jeśli korzystasz z [wersji skryptowej](meritogo.user.js), menedżer musi obsługiwać `unsafeWindow`, pamięć GM i `GM_xmlhttpRequest` z dostępem do moodle2.e-wsb.pl. Używaj tylko jednej wersji naraz.

## Dane i prywatność

Dodatek korzysta z Twojej sesji w portalu bez zewnętrznego serwera, analityki i reklam. Część danych, w tym ulubione i historia planu, może pozostać w przeglądarce po wylogowaniu. Skrypty witryny meritogo.pl mają do nich dostęp. Wszystkie lokalne dane dodatku możesz usunąć w **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku**, a na współdzielonym komputerze dodatkowo wyczyść dane witryny. [Opis prywatności](PRIVACY.md) wyjaśnia, co zapisuje dodatek i jak to usunąć.

Usunięcie wszystkich danych wycofuje zgodę we wszystkich kartach. Pozostaw kartę otwartą do wyświetlenia wyniku. Jeśli usuwanie jest zablokowane, zamknij pozostałe karty MeritoGO.

## Współpraca

Zgłoszenia w Issues i pull requesty są mile widziane. W przykładach używaj fikcyjnych danych. [Poradnik dla współtwórców](CONTRIBUTING.md) opisuje konfigurację środowiska i testy.

[Lista zmian](CHANGELOG.md) · [Instrukcja obsługi](docs/guide.pl.md) · [Architektura](ARCHITECTURE.md) · [GPL-3.0-only](LICENSE)

# BetterMeritoGO — instrukcja obsługi

[Instalacja](../README.pl.md#instalacja) · [Prywatność](../PRIVACY.md)

Przy pierwszym uruchomieniu wybierz **Zgadzam się i włączam** lub **Nie teraz**. Zgoda obejmuje konta w tym profilu przeglądarki. Usunięcie wszystkich danych dodatku wyłącza go do ponownego wyrażenia zgody po odświeżeniu strony.

## Mój pulpit

Na stronie głównej wybierz **Dostosuj pulpit** lub **Ustawienia → Mój pulpit**. Zaznacz widoczne kafelki, ustaw ich kolejność strzałkami i wybierz, które mają być szerokie. Na wąskim ekranie wszystkie zajmują pełną szerokość. Zmiany zapisują się w profilu przeglądarki. Ustawienia układu są wspólne dla kont. Dane kafelków pochodzą z aktywnego kontekstu.

- **Podsumowanie dnia** pokazuje liczbę dzisiejszych zajęć, stan nieprzeczytanych w odebranych, nowe wpisy o ocenach i zmiany w planie. Najbliższe lub trwające zajęcia zawierają czas, dostępne informacje o sali i prowadzących. Kliknięcie otwiera tydzień tych zajęć.
- **Dzisiejsze zajęcia** obejmują cały dzień według czasu urządzenia, z oznaczeniem trwających i zakończonych terminów. Odwołane i stare terminy przeniesionych zajęć są pomijane.
- **Nieprzeczytane wiadomości** zawierają maksymalnie trzy najnowsze pozycje z odebranych. Kliknięcie otwiera lokalny podgląd bez zmiany statusu.
- **Co nowego** pokazuje do czterech nieprzejrzanych wpisów z centrum. **Ulubione** wyświetlają do pięciu dostępnych pozycji.
- Kafelki uczelni domyślnie pozostają poniżej. Możesz je ukryć i ponownie pokazać. Tryb oryginalnego układu i edycja kafelków w samym portalu ukrywają dodatkowy pulpit.

### Powiadomienia systemowe

Funkcja jest domyślnie wyłączona. Wybierz **Ustawienia → Powiadomienia systemowe → Włącz powiadomienia** i udziel w przeglądarce zgody witrynie meritogo.pl. Zgoda dotyczy całej witryny. „Wyślij test” przekazuje przykładowy komunikat przeglądarce. Jeżeli go nie widać, sprawdź ustawienia witryny, uprawnienia przeglądarki w systemie i tryb „Nie przeszkadzać”.

Możesz osobno wybrać wiadomości, oceny i plan. Dla danego źródła musi działać także lokalne wykrywanie zmian. Komunikat podaje kategorię i liczbę zdarzeń. Kliknięcie otwiera odpowiedni filtr w centrum. Wyłączenie funkcji w dodatku zatrzymuje jego komunikaty. Zgodę dla witryny można osobno cofnąć w przeglądarce.

Potrzebna jest otwarta karta z działającym dodatkiem i aktywną sesją. Po włączeniu powiadomień i udzieleniu zgody dodatek sprawdza również w tle pocztę co 10 minut oraz oceny i plan co 30 minut. Uśpienie karty, ograniczenia przeglądarki i wygaśnięcie sesji mogą opóźnić sprawdzenie. Zamknięcie wszystkich kart portalu zatrzymuje odczyty do następnego otwarcia. Pierwszy odczyt ustala stan początkowy.

## Wyszukiwanie

- Domyślnie Alt + K zaznacza pole wyszukiwania. Enter otwiera podgląd pierwszej wiadomości lub zwykły odnośnik w nowej karcie. Esc w polu czyści zapytanie i filtry.
- Automatycznie aktualizowane są FAQ, baza wiedzy, kategorie oraz artykuły dostępne przez klienta Nuxt MeritoGO. Skrypt wywołuje metody odczytu `$api.contents`. Dostęp zależy od wersji aplikacji i aktywnego kontekstu studiów.
- „Przeszukaj podstrony” poszerza wyniki o treści z innych sekcji. Dla stron bez obsługi API dodatek ładuje widok w ramce. Shift + kliknięcie pomija pamięć podręczną. Skanowanie ramek pomija załączniki oraz kolejne strony list. Osobna integracja API obsługuje wszystkie strony poczty przychodzącej.
- „Wyczyść indeks” usuwa zapis bieżącego kontekstu i wstrzymuje automatyczne odświeżanie w tej karcie do ręcznego skanowania albo ponownego załadowania. Inne otwarte karty mają własne zadania odświeżania.

## Zwijanie wyników

„Zwiń wyniki” ukrywa listę i pozostawia licznik, frazę, zakres, filtry oraz sortowanie. „Rozwiń wyniki” przywraca listę. Ostatni ręczny wybór jest zapamiętany w profilu przeglądarki na kolejne otwarcie strony. Wpisywanie w polu lub wybór zakresu rozwija wyniki na czas wyszukiwania. Gdy lista jest zwinięta, pierwszy Enter w polu tylko ją rozwija. Automatyczna synchronizacja nie rozwija listy.

## Poczta i pozostałe moduły

W polu zakresu wybierz „Wszystkie wiadomości”, „Odebrane” albo „Archiwum”. Pusty filtr tekstowy wyświetli cały wybrany zbiór, domyślnie po 20 wyników. Można łączyć słowa z tematu, treści, nazwy nadawcy i daty, także bez polskich znaków. Daty są wyszukiwane w formatach DD.MM.RRRR oraz RRRR-MM-DD. Kliknięcie wiadomości wyświetla lokalny podgląd. Tylko osobny odnośnik do oryginału prowadzi do widoku wiadomości w portalu.

Indeks działa w pamięci karty. Po przeładowaniu dodatek pobiera oba foldery od nowa przez metody listujące getInboxMessages i getInboxArchives. Synchronizacja nie zmienia stanu wiadomości. Pobiera do 50 rekordów na żądanie i sprawdza sumę unikalnych identyfikatorów względem metadanych. W przypadku błędu folderu zachowuje ostatni kompletny odczyt, jeśli taki istnieje. Odczyt nie obejmuje treści załączników ani folderów poczty wychodzącej.

Automatyczna synchronizacja folderów odbywa się co 10 minut w widocznej karcie. Wykładowcy, kontakty, przebieg studiów i plan na bieżący tydzień i cztery kolejne odświeżają się co 30 minut. Shift + „Przeszukaj podstrony” zleca odświeżenie także tych zbiorów, jeżeli poprzednia synchronizacja już się zakończyła. Wyniki wykładowców mają osobne przyciski profilu i kalendarza. Wyniki ocen i kontaktów otwierają odpowiedni moduł. Pole „Całe MeritoGO” łączy wyniki modułów i stron informacyjnych.

## Podgląd, filtry i skróty

- Wybierz „Wszystkie wiadomości”, „Odebrane” lub „Archiwum”, żeby wyświetlić filtry stanu, pilności oraz daty wysłania. Oba końce zakresu są wliczane. „Wyczyść filtry” pozostawia frazę i folder.
- Wynik wiadomości jest przyciskiem „Podgląd”. Kliknięcie albo Enter na pierwszym wyniku pocztowym wyświetla tekst z listy API bez pobierania szczegółów, uruchamiania HTML, obrazów i załączników. Jeżeli serwer skraca treść listy, podgląd zawiera tylko tę część. Esc zamyka okno. „Otwórz w MeritoGO” prowadzi do oryginału i może zmienić status.
- W podglądzie nieprzeczytanej wiadomości wybierz **Oznacz jako przeczytaną**. Po potwierdzeniu przez MeritoGO wiadomość znika z filtra „Nieprzeczytane”. Dla odebranych aktualizują się też kafelek i licznik na pulpicie. Jeśli zapis się nie powiedzie, możesz ponowić próbę.
- W podglądzie przeczytanej wiadomości wybierz **Oznacz jako nieprzeczytaną**. Możesz cofnąć zmianę w tym samym oknie. Wiadomość z archiwum pozostaje w archiwum i nie zwiększa licznika odebranych.
- Zaznacz pola przy wiadomościach na liście wyników lub przytrzymaj **Ctrl** i kliknij wiadomość, aby zaznaczyć ją bez otwierania podglądu. Kolejne kliknięcie z **Ctrl** odznacza tę wiadomość i zachowuje pozostałe zaznaczenia. Możesz zmienić frazę, filtr lub folder albo kliknąć „Pokaż więcej”. Pasek nad wynikami podaje liczbę zaznaczonych wiadomości oraz liczbę pozycji poza bieżącym widokiem.
- Przytrzymaj **Shift** i kliknij pierwszą oraz ostatnią wiadomość zakresu. Jeśli pierwsza była zaznaczona, odznaczysz cały zakres. Jeśli była niezaznaczona, zaznaczysz cały zakres. Możesz klikać w treść wiadomości lub w pola wyboru. Przy pierwszym kliknięciu w pole wyboru klawisz Shift jest opcjonalny. Zakres obejmuje oba końce i wszystkie wiadomości pomiędzy nimi w bieżącej kolejności, w obu kierunkach. Jeśli potrzebujesz dalszych wyników, kliknij „Pokaż więcej”. Wcześniejsze zaznaczenia poza zakresem pozostają aktywne.
- Przytrzymaj **Ctrl + Shift** i kliknij pierwszą oraz ostatnią wiadomość, aby odwrócić zaznaczenie w tym zakresie. Pierwsze kliknięcie zmienia zaznaczenie pierwszej wiadomości, a drugie odwraca wybór pozostałych wiadomości aż do końca zakresu. Możesz klikać w pola wyboru lub w treść wiadomości. Zaznaczenie poza zakresem pozostaje bez zmian.
- Kliknij **Zaznacz wszystkie pasujące wiadomości**, aby dodać do zaznaczenia wszystkie wiadomości spełniające bieżące kryteria, również te dostępne po kliknięciu „Pokaż więcej”. Liczba na przycisku obejmuje wszystkie pasujące wiadomości. Wcześniejsze zaznaczenia pozostają aktywne. Aby wybrać wyłącznie bieżące wyniki, najpierw kliknij **Wyczyść zaznaczenie**. Samo zaznaczenie nie zmienia statusu w MeritoGO.
- Skrót **Ctrl+A** działa jak „Zaznacz wszystkie pasujące wiadomości”. Użyj go na rozwiniętej liście wyników, np. po przejściu klawiszem Tab do pola wyboru wiadomości. W polu wyszukiwania z wpisaną frazą Ctrl+A zaznacza tekst. W pustym polu wyszukiwania przy widocznych wynikach poczty zaznacza wiadomości.
- **Odznacz wszystkie pasujące wiadomości** usuwa z zaznaczenia tylko wiadomości spełniające bieżące kryteria na wszystkich stronach wyników. Liczba w nawiasie pokazuje, ile wiadomości zostanie odznaczonych. Pozostałe zaznaczenia i statusy odczytu pozostają bez zmian.
- **Odwróć zaznaczenie** zamienia zaznaczone wiadomości na niezaznaczone i odwrotnie na wszystkich stronach bieżących wyników. Liczba w nawiasie obejmuje wszystkie pasujące wiadomości. Wybór poza wynikami pozostaje bez zmian. Jeśli wyniki się nie zmieniły, drugie kliknięcie przywraca poprzedni wybór.
- Wybierz **Oznacz zaznaczone jako przeczytane** lub **Oznacz zaznaczone jako nieprzeczytane**. Liczba na przycisku dotyczy tylko wiadomości wymagających zmiany. Po udanym zapisie zaznaczenie znika. Po przerwaniu zapisu dodatek sprawdza oba foldery. Sprawdź liczniki i ponów zmianę dla pozostałych wiadomości. Jeśli brakuje zaznaczonej wiadomości, wyczyść wybór i zaznacz ponownie. **Wyczyść zaznaczenie** usuwa wybór bez zmiany statusu i ponownie udostępnia akcje dla całej poczty.
- Na kafelku „Nieprzeczytane wiadomości” lub przy filtrach poczty kliknij **Oznacz wszystkie jako przeczytane** lub **Oznacz wszystkie jako nieprzeczytane**. Liczba w nawiasie pokazuje, ile wiadomości zmieni status. Obie akcje obejmują odebrane i archiwum z ostatniego pełnego odczytu, także poza widoczną stroną i wynikami wyszukiwania. Jedno kliknięcie zapisuje zmianę w MeritoGO bez dodatkowego potwierdzenia. Przycisk jest nieaktywny, gdy licznik wskazuje zero, trwa synchronizacja poczty lub odczyt folderu się nie powiódł. Zmiana wszystkich wiadomości na przeczytane nie przywraca wcześniejszego podziału na przeczytane i nieprzeczytane.
- Podświetlenia obejmują tytuł, nadawcę, opis i tekst podglądu. Możesz pominąć polskie znaki. „Literówki” pozwalają na jedną różnicę w słowie od 5 do 32 liter, również zamianę dwóch sąsiednich liter. Liczby i daty wymagają dokładnego dopasowania.
- Sortuj według trafności, od najnowszych albo od najstarszych. Wyniki bez daty trafiają na koniec przy sortowaniu po dacie.
- W ustawieniach kliknij przycisk „Skrót” i naciśnij Ctrl, Alt lub Meta razem z literą lub cyfrą. Można dołączyć Shift. Esc anuluje nagrywanie. „Przywróć Alt + K” resetuje ustawienie. Skrót jest zapisany w localStorage domeny meritogo.pl w tym profilu przeglądarki. Kombinacje przejęte przez system lub przeglądarkę mogą być niedostępne.

## Profile i sortowanie

- W zakresach „Całe MeritoGO” i „Wykładowcy” każda osoba ma dwa przyciski. „Profil” korzysta z userId, a „Kalendarz” z lecturerId. Oba otwierają nową kartę. Enter na pierwszym wyniku wykładowcy otwiera profil, a przy braku jego identyfikatora listę. Brak identyfikatora wyłącza odpowiedni przycisk.
- „Sortuj” oferuje trafność i porządek alfabetyczny w obu kierunkach z polską kolejnością liter. Dla wykładowców używane jest nazwisko, potem imię. Można też uporządkować osoby według zespołu dydaktycznego. Brak zespołu umieszcza osobę na końcu takiego zestawienia.
- Poczta pozwala sortować według nadawcy, pilności i stanu odczytu. Sortowanie chronologiczne jest dostępne w poczcie, planie oraz wynikach globalnych.
- Menu „Narzędzia” zawiera skanowanie, zmianę układu pulpitu i czyszczenie indeksu.

## Plan zajęć

Przycisk „Plan zajęć” otwiera tydzień od poniedziałku do niedzieli. Strzałki zmieniają tydzień, „Dziś” przywraca bieżący, a nagłówek dnia prowadzi do kalendarza uczelni. W planie widać dni z wydarzeniami, godziny, sale, tryb online, formę i dostępnych prowadzących. Kolor paska zależy od nazwy przedmiotu. Wiersz nad wynikami odlicza do pierwszych zajęć lub wskazuje trwające. Kliknij go, żeby zobaczyć właściwy tydzień.

- Zakres obejmuje tydzień bieżący i cztery następne. Dane pochodzą z aktywnego kontekstu studenta. Portal może ograniczyć dostęp do szczegółów i danych wykładowców.
- Przerwy i kolizje dotyczą aktywnych terminów godzinowych w tym samym dniu. Przeniesione stare terminy oraz odwołane zajęcia pozostają widoczne jako przekreślone. Nie wliczają się do przerw, kolizji i eksportu.
- Wpisz przynajmniej dwie litery nazwiska, wybierz podpowiedź i kliknij „Porównaj”. Plan wykładowcy dotyczy wskazanego tygodnia, używa przerywanego paska i nie trafia do historii ani eksportu. Wspólny termin oznacza nakładanie się zajęć. Zmiana tygodnia usuwa porównanie.
- „Eksport ICS” pobiera plik kalendarza z własnymi zajęciami z wyświetlanego tygodnia. To jednorazowa kopia. Nie synchronizuje późniejszych zmian.
- Przycisk „Odśwież” pobiera plan bez odświeżania reszty modułów. Automatyczny odczyt odbywa się co 30 minut w widocznej karcie. W przypadku nieudanego pobrania planu dodatek zachowuje ostatni udany odczyt.
- „Zmiany” zawierają do 100 pozycji z ostatnich 30 dni. Licznik przy przycisku planu pokazuje niewyświetlone zmiany. Pierwsze pobranie ustala punkt odniesienia. Kolejne porównują terminy, status, salę, tryb, nazwę, formę i dostępnych prowadzących. Zniknięcie przyszłych zajęć z zakresu wspólnego wymaga dwóch kolejnych poprawnych odczytów. To sygnał do sprawdzenia w portalu, nie potwierdzenie odwołania. Gdy portal zmieni równocześnie identyfikator i termin wydarzenia, mogą pojawić się dwa wpisy zamiast jednego przeniesienia.
- Domyślnie localStorage witryny przechowuje dla danego konta, kontekstu i języka ostatni plan i historię, także po wylogowaniu. Zapis zawiera m.in. nazwy, daty, sale i dostępne nazwiska prowadzących. Nie obejmuje opisów ani linków do spotkań. Skrypty portalu mają do niego dostęp. „Ustawienia” pozwalają usunąć zapis albo wyłączyć śledzenie. Usunięcie bez wyłączenia oznacza, że kolejny odczyt tworzy nową bazę porównania.

## Powiadomienia i historia zmian

Wybierz **Powiadomienia** na pasku wyszukiwarki. Licznik pokazuje nowe wpisy w dodatku. Wybierz źródło lub „Tylko nowe”. Przycisk „Oznacz widoczne jako przejrzane” obejmuje wszystkie wpisy pasujące do filtrów, również te poniżej widocznego obszaru. Możesz też oznaczyć pojedynczy wpis. Przejrzane wpisy pozostają w historii.

- Pierwszy poprawny odczyt poczty i ocen ustala stan początkowy. Dodatek uwzględnia wcześniejszą historię planu z wersji 1.8. Wyświetla czas wykrycia zmiany. „Odśwież” sprawdza te trzy źródła. Od wersji 2.0 opcjonalne powiadomienia systemowe umożliwiają również sprawdzanie w karcie w tle.
- Poczta jest porównywana po kompletnym pobraniu obu folderów. Przeniesienie wiadomości między folderami z zachowaniem identyfikatora nie tworzy nowego wpisu. „Podgląd” i „Przejrzane” nie zmieniają stanu wiadomości w MeritoGO.
- Oceny są porównywane dla każdego przedmiotu z uwzględnieniem formy zajęć, zaliczenia i daty. W historii widać aktualne oceny z ostatniego odczytu. Nie można z niej odtworzyć poprzednich wartości. Jeśli cały przedmiot z oceną zniknie z indeksu, dodatek zgłosi jego brak po dwóch udanych odczytach. Błędy pobierania nie liczą się jako potwierdzenie. Jeśli przedmiot pozostaje na liście, usunięcie ostatniej oceny jest zgłaszane od razu.
- Plan i centrum korzystają z tej samej historii i wspólnego stanu przejrzenia. Otwarcie „Zmian” w planie oznacza zmiany planu jako przejrzane także w centrum.
- Historia obejmuje ostatnie 30 dni, do 100 zdarzeń poczty i ocen łącznie oraz osobno do 100 zmian planu. W localStorage witryny pozostają identyfikatory wiadomości, skróty danych przedmiotów i ocen, rodzaje zdarzeń, czas oraz status przejrzenia. Tytuły i treści wiadomości oraz wartości ocen są pobierane do pamięci karty. Zapis jest oddzielny dla konta, kontekstu i języka, dostępny dla skryptów witryny i pozostaje po wylogowaniu. „Wyczyść indeks” go zachowuje. Wyłączenie monitorowania w ustawieniach usuwa lokalny zapis poczty i ocen bieżącego konta. Śledzenie planu ma osobny przełącznik.

**×** usuwa samą frazę i przywraca kursor w polu wyszukiwania. Zakres, filtry i sortowanie pozostają bez zmian. Esc w polu resetuje również zakres i filtry.

## Ustawienia

Przycisk **Ustawienia** otwiera panel z automatycznym zapisem. „Gotowe” zamyka okno. Preferencje dotyczą profilu przeglądarki. Wybierz stały zakres startowy albo ostatnio używany, wielkość partii (10, 20, 50 lub 100 wyników), obsługę literówek, skrót klawiszowy, układ pulpitu, widoczność liczników i gęstość wyników. Każdy zakres zapamiętuje własne sortowanie. Frazy oraz filtry dat i stanu poczty są tymczasowe. Reset przywraca ustawienia domyślne bez usuwania ulubionych.

### Ulubione

- Kliknij ☆ po prawej stronie wyniku, aby go przypiąć. Kliknij ★, żeby usunąć. Przycisk „★ Ulubione” otwiera listę i pozwala wrócić do poprzedniego zakresu. W ulubionych można wyszukiwać i sortować.
- Zapisany wykładowca zachowuje przyciski profilu i kalendarza. Przypięta wiadomość otwiera podgląd, również po przeniesieniu jej do archiwum, jeśli portal zachowa identyfikator.
- W ustawieniach można dodać nazwę i własny adres HTTPS. Nie podawaj linków zawierających tokeny, dane logowania lub tymczasowe uprawnienia. Własne odnośniki są dostępne również w zakresie globalnym.
- Ulubione są powiązane z bieżącym użytkownikiem, kontekstem i językiem portalu. Dodatek zapisuje odwołania do wyników, a nie kopie ich treści. Pozycje pojawiają się po załadowaniu odpowiednich modułów. Wyniki poza indeksem, np. wydarzenia spoza zakresu planu, można usunąć w ustawieniach.
- localStorage domeny meritogo.pl przechowuje preferencje, identyfikatory ulubionych, nazwy i adresy własnych linków. Dane są dostępne dla skryptów tej witryny i pozostają po wylogowaniu. „Wyczyść indeks” nie usuwa ulubionych. Wyczyszczenie danych witryny w przeglądarce usuwa również preferencje i ulubione.

## Dane lokalne

Indeks `meritogo-search-v1` znajduje się w IndexedDB domeny meritogo.pl. Skrypty tej domeny mają do niego dostęp. Treści indeksu, ulubione, plan i historia są szyfrowane algorytmem AES-GCM. Skrypty portalu mogą użyć klucza z tej samej bazy. Starsze zapisy są szyfrowane po otwarciu odpowiedniego konta, kontekstu i języka. Po wylogowaniu wpisy na dysku mogą pozostać. Wszystkie dane zapisane przez dodatek (preferencje, skrót, ulubione, plan, historię i indeks) możesz usunąć dwuetapowym przyciskiem **Ustawienia → Dane i prywatność → Usuń wszystkie dane dodatku** bez wylogowywania z MeritoGO i poczekać na wynik. Jeśli usuwanie jest zablokowane, zamknij inne karty MeritoGO. Wyczyszczenie samych danych witryny może zakończyć sesję i nie usuwa powiązania Moodle.

Dodatek sprawdza aktualność wpisów w widocznej karcie. Odświeża treść po 30 minutach. Przy otwieraniu indeksu usuwa wpisy starsze niż doba. Przy niedostępnym API mogą być widoczne wcześniejsze wyniki. Dane z widoków prywatnych i ręcznego skanowania ramek pozostają w pamięci karty z wyjątkiem opisanego wyżej zapisu planu.

## Moodle

1. Sprawdź konto w [Moodle](https://moodle2.e-wsb.pl/my/courses.php). W MeritoGO wybierz **Włącz synchronizację Moodle** na kafelku lub w menu **Narzędzia**. Dane będą dostępne dla skryptów MeritoGO.
2. Przy kolejnych otwarciach i odświeżeniach portalu synchronizacja rozpocznie się sama. Karta Moodle może być zamknięta. Widoczna karta MeritoGO pobiera dane co 30 minut. Po błędzie ponawia próbę po 5 minutach. Możesz też wybrać **Odśwież Moodle**.
3. Kafelek pokazuje trzy najbliższe terminy. **Kursy i terminy** otwiera pełną listę. W oryginalnym układzie wybierz zakres **Moodle** w wyszukiwarce. Możesz szukać nazw kursów, zadań i quizów oraz sortować według daty.
4. Dodatek pobiera widoczne kursy i terminy z osi czasu na najbliższe 30 dni. Moodle może pomijać ukończone aktywności. Pełny kalendarz sprawdzaj w Moodle.
5. Gdy sesja wygaśnie, wybierz **Otwórz Moodle**, zaloguj się i wróć do MeritoGO. Zmiana konta Moodle blokuje odczyt przy następnej synchronizacji. Aby powiązać inne konto, wyłącz synchronizację i włącz ją ponownie.
6. Powiązanie dotyczy jednego konta, kontekstu studiów i języka MeritoGO. Włączenie w innym kontekście zastępuje poprzednie powiązanie. **Narzędzia → Wyłącz synchronizację Moodle** usuwa powiązanie. Samo czyszczenie danych strony meritogo.pl pozostawia je w pamięci rozszerzenia lub menedżera skryptów.

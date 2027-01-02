# Raport z realizacji zadania: testy reducerów Redux

## 1. Lista utworzonych plików testowych

Zadanie objectwało uzupełnienie testów dla ośmiu reducerów Redux. Poniżej znajduje się lista utworzonych plików:

1. `src/store/reducers/cacheReducer.test.ts`
2. `src/store/reducers/dataSourceReducer.test.ts`
3. `src/store/reducers/detailsReducer.test.ts`
4. `src/store/reducers/errorReducer.test.ts`
5. `src/store/reducers/filtersVisibilityReducer.test.ts`
6. `src/store/reducers/loadingReducer.test.ts`
7. `src/store/reducers/onlineReducer.test.ts`
8. `src/store/reducers/removeBookModalReducer.test.ts`

## 2. Szczegóły pokrycia testami

Każdy reducer został przetestowany pod kątem:

- zwracania poprawnego stanu początkowego,
- obsługi wszystkich zdefiniowanych akcji (zmiana stanu zgodnie z implementacją),
- zachowania niezmienności stanu (zwracanie tej samej referencji) przy nieznanych akcjach.

| Plik testowy                       | Liczba testów | Pokryte akcje                                            |
| ---------------------------------- | ------------- | -------------------------------------------------------- |
| `cacheReducer.test.ts`             | 3             | `cacheSupported`                                         |
| `dataSourceReducer.test.ts`        | 4             | `setIsFromNetwork`                                       |
| `detailsReducer.test.ts`           | 6             | `fetchDetails`, `showPreviousDetails`, `showNextDetails` |
| `errorReducer.test.ts`             | 4             | `showError`                                              |
| `filtersVisibilityReducer.test.ts` | 4             | `toggleFiltersVisibility`                                |
| `loadingReducer.test.ts`           | 4             | `setIsLoading`                                           |
| `onlineReducer.test.ts`            | 4             | `setIsOnline`                                            |
| `removeBookModalReducer.test.ts`   | 4             | `showRemoveBookModal`, `closeRemoveBookModal`            |

## 3. Wynik kontroli ESLint

Każdy z ośmiu plików testowych przeszedł pomyślnie kontrolę ESLint (`npx eslint <plik>`) bez żadnych błędów ani ostrzeżeń.

## 4. Wynik pełnej suite testów

Wszystkie testy w projekcie (209 testów w 17 plikach) zakończyły się sukcesem.
Uruchomiono polecenie: `npm run test:run`.

## 5. Wynik kontroli typów (TypeScript)

Polecenie `npx tsc --noEmit` zakończyło się sukcesem. Nie wykryto błędów typów w nowo dodanych plikach testowych ani w kodzie produkcyjnym.

## 6. Zmianione i nowe pliki

- Nowe pliki:
    - `src/store/reducers/cacheReducer.test.ts`
    - `src/store/reducers/dataSourceReducer.test.ts`
    - `src/store/reducers/detailsReducer.test.ts`
    - `src/store/reducers/errorReducer.test.ts`
    - `src/store/reducers/filtersVisibilityReducer.test.ts`
    - `src/store/reducers/loadingReducer.test.ts`
    - `src/store/reducers/onlineReducer.test.ts`
    - `src/store/reducers/removeBookModalReducer.test.ts`
- Zmodyfikowane pliki:
    - Brak (zmiany dotyczyły wyłącznie nowych testów).

## 7. Podsumowanie

Zadanie zostało zrealizowane zgodnie z wymaganiami. Wszystkie testy przechodzą, kontrola ESLint oraz TypeScript nie zgłasza problemów. Branch `test/redux-remaining-reducers` został przygotowany do scalenia.

## 8. Rozszerzenie pokrycia testami booksReducer

W ramach kolejnego etapu prac nad pokryciem testami, uzupełniono testy dla reducerów `booksReducer` o brakujące akcje.

### 8.1. Wykonane zmiany

Zmodyfikowano plik `src/store/reducers/booksReducer.test.ts`, dodając testy dla czterech nowych akcji:

1. `changePage`
2. `sortBooks`
3. `filterBooks`
4. `setNumberOfPages`

### 8.2. Dodane przypadki testowe

- **`changePage`**:
    - zmiana numeru strony,
    - ignorowanie `null`,
    - ignorowanie wartości równej bieżącej stronie.

- **`sortBooks`**:
    - ustawienie kolumny sortowania przy pierwszym użyciu,
    - przełączenie kierunku sortowania przy ponownym użyciu tej samej kolumny,
    - zachowanie kierunku sortowania przy zmianie kolumny.

- **`filterBooks`**:
    - ustawienie nowego filtra,
    - ignorowanie `null`,
    - ignorowanie filtra równego bieżącemu,
    - podmiana filtra na inny.

- **`setNumberOfPages`**:
    - ustawienie liczby stron,
    - ustawienie zera.

### 8.3. Wyniki kontroli

- **ESLint**: `src/store/reducers/booksReducer.test.ts` przeszedł kontrolę bez błędów.
- **Testy**: Cała suite (221 testów w 17 plikach) zakończyła się sukcesem.
- **TypeScript**: `npx tsc --noEmit` nie wykrył błędów.

### 8.4. Podsumowanie

Pokrycie testami reducerów `booksReducer` zostało rozszerzone o wszystkieremaining akcje. Wszystkie testy są zgodne z istniejącą konwencją projektu i przechodzą pomyślnie.

## 9. Testy integracyjne AppProvider

W ramach kolejnego etapu prac nad pokryciem testami, dodano testy integracyjne dla komponentu `AppProvider`.

### 9.1. Nowy plik testowy

Utworzono plik `src/components/AppProvider.test.tsx` z 27 testami integracyjnymi.

### 9.2. Sprawdzane zachowania

1. **Konfiguracja store**:
    - wszystkie 9 reducerów jest zarejestrowanych w store,
    - każdy reducer ma poprawny stan początkowy:
        - `books`: pusta tablica książek, strona 1, brak filtra/sortowania,
        - `cache`: `isSupported: false`,
        - `dataSource`: `isNetwork: true`,
        - `loading`: `isLoading: false`,
        - `online`: `isOnline: true`,
        - `filtersVisibility`: `areFiltersVisible: true`,
        - `removeBookModal`: ukryty, `book: null`,
        - `details`: pusta lista, indeks 0,
        - `error`: pusty komunikat.

2. **Konfiguracja Redux Persist**:
    - store działa poprawnie z `persistReducer`,
    - whitelist obejmuje `books` i `details`,
    - pozostałe gałęzie nie są persystowane (ale są dostępne w store).

3. **Akcje Redux z komponentów potomnych**:
    - `storeBooks` - aktualizuje listę książek,
    - `sortBooks` - ustawia kolumnę sortowania,
    - `cacheSupported` - ustawia `isSupported: true`,
    - `setIsLoading` - aktualizuje stan ładowania,
    - `setIsOnline` - aktualizuje stan online,
    - `setIsFromNetwork` - aktualizuje źródło danych,
    - `toggleFiltersVisibility` - przełącza widoczność filtrów,
    - `showRemoveBookModal` - pokazuje modal z książką,
    - `showError` - ustawia komunikat błędu.

4. **Konfiguracja middleware**:
    - standardowe akcje Redux nie powodują błędów,
    - akcje persist (np. `PAUSE`) nie powodują błędów.

5. **Renderowanie AppProvider**:
    - komponent renderuje komponenty potomne,
    - store jest dostępny przez `useSelector`,
    - dispatch akcji działa z komponentów potomnych.

### 9.3. Zastosowane mocki

- `redux-persist/lib/storage` - mock storage z metodami zwracającymi `Promise`,
- `serviceWorkerRegistration` - mock funkcji `register`,
- `react-i18next` - mock `useTranslation`,
- `@tanstack/react-query-devtools` - mock `ReactQueryDevtools`.

Mocki zostały zastosowane w celu izolacji testów od zewnętrznych zależności, które mogą powodować błędy w środowisku testowym.

### 9.4. Wyniki kontroli

- **ESLint**: `src/components/AppProvider.test.tsx` przeszedł kontrolę bez błędów.
- **Testy**: Cała suite (248 testów w 18 plikach) zakończyła się sukcesem.
- **TypeScript**: `npx tsc --noEmit` nie wykrył błędów.

### 9.5. Lista zmienionych plików

- Nowy plik:
    - `src/components/AppProvider.test.tsx`

### 9.6. Podsumowanie

Testy integracyjne `AppProvider` pokrywają kluczowe aspekty konfiguracji Redux store, Redux Persist oraz renderowania komponentu. Wszystkie testy przechodzą pomyślnie.

## 10. Poprawa jakości testów integracyjnych AppProvider

### 10.1. Zakres zmian

Zmieniono wyłącznie plik `src/components/AppProvider.test.tsx` (bez zmian w kodzie produkcyjnym i zależności). Liczba testów w tym pliku wzrosła z 27 do 30.

### 10.2. Rzeczywista weryfikacja whitelist Redux Persist

Poprzednie testy "Redux Persist configuration" ograniczały się do sprawdzania obecności właściwości w stanie store i nie weryfikowałyły whitelisty. Zastąpiono je describe `Redux Persist whitelist verification` z trzema testami używającymi rzeczywistych mechanizmów redux-persist (v6.0.0):

1. **"should persist only books and details branches to storage"** — używa `createPersistoid` (ten sam mechanizm wewnętrzny, który `persistReducer` wykorzystuje do zapisu) z kontrolowanym mockiem storage. `persistoid.update()` otrzymuje pełny stan ze wszystkimi 9 gałęziami, a następnie test sprawdza faktyczny zapis do `storage.setItem`: klucz `persist:root` oraz sparsowany JSON zawierający wyłącznie gałęzie `books` i `details` — potwierdzone asercjami `toHaveProperty` dla whitelist i `not.toHaveProperty` dla pozostałych 7 gałęzi.
2. **"should not write non-whitelisted branches to storage even when they change"** — `createPersistoid` otrzymuje stan, w którym gałęzie spoza whitelist (`error`, `cache`, `dataSource`, `filtersVisibility`, `loading`, `online`, `removeBookModal`) zostały zmienione. Zapis do storage zawiera dokładnie klucze `["books", "details"]` (`Object.keys(...).sort()`), dowodząc, że zmiany gałęzi nielistowanych nigdy nie trafiają do persystencji.
3. **"should have the production whitelist exactly [books, details] by rehydrating stored state through persistReducer"** — buduje store z `persistReducer` + `combineReducers` (te same 9 reducerów co w `AppProvider.tsx`) i kontrolowanym mockiem storage zawierającym uprzednio zapisany stan. `persistStore` uruchamia rzeczywistą rehydratację, a `getStoredState` (mechanizm wywoływany wewnętrznie przez redux-persist) zwraca dane wyłącznie dla gałęzi z whitelist.

Konfiguracja produkcyjna (`persistConfig` w `AppProvider.tsx`) nie została zmieniona — testy odtwarzają ją z tymi samymi reducerami i whitelist.

### 10.3. Dispatch akcji z komponentów potomnych

Describe `AppProvider rendering` rozszerzono o trzy dodatkowe testy (obok istniejącego testu `setIsLoading`), w których akcje są dispatchowane z komponentów renderowanych wewnątrz `AppProvider` przez `useDispatch`, a wynik przez `useSelector` widoczny jest w wyrenderowanym wyjściu (asercje na tekstach w `screen`):

- `storeBooks` — komponent `BooksComponent` wyświetla liczbę książek (`books.length`); kliknięcie przycisku dispatchuje `storeBooks` z jedną książką, a test sprawdza zmianę tekstu `0` → `1`.
- `toggleFiltersVisibility` — komponent `FiltersComponent` wyświetla stan `areFiltersVisible`; kliknięcie zmienia `visible` → `hidden`.
- `showRemoveBookModal` — komponent `ModalComponent` wyświetla `book.id` z `removeBookModal`; kliknięcie zmienia `none` → `book-123`.

Interakcje wykonują się przez `fireEvent.click` (Testing Library). Produkcyjny store nie był niczym zastępowany ani mockowany.

### 10.4. Izolacja testów

`beforeEach` resetuje globalny (produkcyjny) store do znanego stanu początkowego za pomocą realnych akcji: `storeBooks([])`, `closeRemoveBookModal()`, `setIsLoading(false)`, `setIsOnline(true)`, `setIsFromNetwork(true)`, `showError({isError: false, errorMessage: ""})` oraz warunkowy `toggleFiltersVisibility()` (bo jedyną available akcją jest toggle bez wartości payloadu). Reduktory są czyste, więc reset jest deterministyczny i testy nie zależą od kolejności wykonania.

Ograniczenie odnotowane w komentarzu w kodzie: gałąź `cache` nie ma akcji resetującej (jedyna akcja to `cacheSupported`, przechodząca false → true). Test tej gałęzi przekształcono w `should reflect cacheSupported action changing cache state from initial false to true`, który najpierw sprawdza stan początkowy `false`, a po dispatchu `true` — test jest samowystarczalny i nie zależy od kolejności. Testy weryfikujące whitelist i dispatch z komponentów używają w pełni izolowanych, tworzonych w teście store'ów lub czystego renderowania, więc nie są dotknięte współdzielonym stanem.

### 10.5. Kontrola jakości

- Usunięto mylące komentarze i testy sugerujące weryfikację whitelisty przez samą obecność właściwości w stanie (testyreplace replace testami z 10.2).
- Nazwy testów odpowiadają rzeczywistym asercjom.
- Mocki ograniczone do zależności zewnętrznych: `redux-persist/lib/storage` (warstwa persystencji — kontrolowany mock pozwala zweryfikować faktyczny zapis), `serviceWorkerRegistration` (rejestracja service workera — efektx uboczny DOM/Network), `react-i18next` (tłumaczenia), `@tanstack/react-query-devtools` (devtools). Mechanizmy Redux Persist (`persistReducer`, `createPersistoid`, `getStoredState`, `persistStore`) nie są mockowane.
- Testy weryfikujące persystencję tworzą własne, lokalne mocki storage (`createMockStorage`), nie nadpisując globalnego mocka modułu.

### 10.6. Wyniki kontroli

- ESLint (`npx eslint src/components/AppProvider.test.tsx`): 0 błędów, 0 ostrzeżeń.
- Testy pliku (`npm run test:run -- src/components/AppProvider.test.tsx`): 30/30 przechodzi.
- Pełna suite (`npm run test:run`): 251 testów w 18 plikach — wszystkie przechodzą.
- Typy (`npx tsc --noEmit`): 0 błędów.

### 10.7. Zmienione pliki

- `src/components/AppProvider.test.tsx` (zmodyfikowany)
- `ZOO_REPORT.md` (dopisano sekcję 10)

### 10.8. Podsumowanie

Testy integracyjne AppProvider weryfikują teraz rzeczywiste zachowanie Redux Persist (zapis wyłącznie gałęzi `books` i `details` do storage, potwierdzone `createPersistoid` i rehydratacją przez `persistReducer`), dispatch akcji z komponentów potomnych widoczny w renderowanym wyjściu oraz izolację stanu między testami. Wszystkie kontrole (ESLint, suite, typy) przechodzą.

## 11. Ostateczna poprawa izolacji testów AppProvider

### 11.1. Problem

Reset stanu globalnego (produkcyjnego) store przez dispatch akcji w `beforeEach` nie przywracał wszystkich gałęzi do stanu początkowego:

- `cache` nie ma akcji resetującej (jedyna akcja `cacheSupported` przechodzi tylko false → true),
- ustawienia sortowania w `books` nie były resetowane,
- inne potencjalne zmiany stanu (np. kolejkowanie `details`, `numberOfPages`) nie były objęte resetem.

### 11.2. Stosowane rozwiązanie

W [`src/components/AppProvider.test.tsx`](src/components/AppProvider.test.tsx) dodano funkcję pomocniczą [`createTestStore()`](src/components/AppProvider.test.tsx:63), która tworzy świeży store dla każdego testu z:

- tymi samymi rzeczywistymi reducerami co produkcyjny `AppProvider` (`createRootReducer()` — `combineReducers` z wszystkich 9 reducerów z `store/reducers`),
- tą samą konfiguracją middleware Redux Toolkit (`serializableCheck` + `ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]`) co w `AppProvider.tsx`.

Każdy test dostaje niezależną instancję store — rzeczywista izolacja bez resetowania globalnego store. Reduktory i mechanizmy Redux Toolkit nie są mockowane. Kod produkcyjny nie został zmodyfikowany.

### 11.3. Rozdział testów na dwie grupy

Zgodnie z wymaganiem, `AppProvider` używa eksportowanego globalnego store — testy nie udają, że korzystają ze store testowego:

1. **"AppProvider integration (production store)"** — testy sprawdzające rzeczywisty produkcyjny store i jego Provider:
    - renderowanie komponentów potomnych w `AppProvider`,
    - dostępność produkcyjnego store w komponencie potomnym (`useSelector` zwraca gałąź stanu równą `store.getState().books` — dowód podłączenia Providera).
      Testy tej grupy są wyłącznie odczytowe (bez dispatchów), więc nie modyfikują globalnego stanu i nie zakładają jego resetowalności.

2. **Pozostałe grupy** korzystają ze świeżego store z `createTestStore()`:
    - "Store configuration (fresh store)" — 10 testów rejestracji reducerów i stanów początkowych (każdy na swoim świeżym store),
    - "Redux actions from components (fresh store)" — 9 testów dispatchu akcji,
    - "Middleware configuration (fresh store)" — 2 testy middleware,
    - "Child component dispatch (fresh store via Provider)" — 4 testy dispatchu z komponentów potomnych przez `useDispatch`/`useSelector` + `fireEvent`, gdzie komponenty są renderowane w `Provider` ze świeżym store (uczciwe oznaczenie — to nie jest `AppProvider`, ale izołowany Provider z realnym store).

### 11.4. Cykl życia Redux Persist

- Testy z `createPersistoid` wywołują `await persistoid.flush()` — `flush()` przetwarza kolejkę kluczy i czyści wewnętrzny `setInterval` tworzony przez `createPersistoid`, więc nie zostawia otwartych timerów.
- Test rehydratacji z `persistStore` ma blok `try/finally`: w `finally` wywoływane są `persistor.pause()` oraz `await persistor.flush()`, co zamyka aktywny persistor i kończy cykl życia persystencji — bez otwartych timerów i wiszących zadań asynchronicznych.

### 11.5. Wyniki kontroli

- ESLint (`npx eslint src/components/AppProvider.test.tsx`): 0 błędów, 0 ostrzeżeń.
- Testy pliku (`npm run test:run -- src/components/AppProvider.test.tsx`): 30/30 przechodzi.
- Pełna suite (`npm run test:run`): 251 testów w 18 plikach — wszystkie przechodzą.
- Typy (`npx tsc --noEmit`): 0 błędów.

### 11.6. Zmienione pliki

- `src/components/AppProvider.test.tsx` (zmodyfikowany)
- `ZOO_REPORT.md` (dopisano sekcję 11)

### 11.7. Podsumowanie

Izolacja testów AppProvider została zapewniona przez świeży store (`createTestStore`) z rzeczywistymi reducerami i identyczną konfiguracją middleware dla każdego testu modyfikującego stan. Testy globalnego store są wyłącznie odczytowe i nie zakładają resetowalności stanu. Testy Redux Persist sprzątają cykl życia persystencji (`flush`, `pause`), nie pozostawiając aktywnych persistorów ani timerów.

### 11.8. Aktualizacja: synchronizacja rehydratacji

W teście rehydratacji Redux Persist arbitralne opóźnienie ``setTimeout(50)`` zostało zastąpione deterministycznym oczekiwaniem na rzeczywiste zakończenie rehydratacji przez publiczne API redux-persist: ``persistor.subscribe()`` z sprawdzeniem ``persistor.getState().bootstrapped``. Zmiana nie wpłynęła na zakres innych testów ani na kod produkcyjny; sprzątanie w ``finally`` (``persistor.pause()`` + ``await persistor.flush()``) pozostało bez zmian. Weryfikacja: testy pliku 30/30, ESLint 0 problemów, ``tsc --noEmit`` 0 błędów.

## 12. Etap 1 testow komponentow Redux

### 12.1. Utworzone pliki

| Plik | Liczba testow |
|------|---------------|
| src/components/NavigationFactory/Pagination/Pagination.test.tsx | 4 |
| src/components/LoadingIndicator/LoadingIndicator.test.tsx | 4 |
| src/components/NavigationFactory/FiltersVisibilityToggler.test.tsx | 6 |
| src/pages/BooksPage/components/buttons/RemoveBookButton.test.tsx | 4 |

Razem: 18 nowych testow.

### 12.2. Infrastruktura testow

- Kazdy plik: `// @vitest-environment jsdom`, prawdziwe reducery przez `createRootReducer()` (9 reducerow), `createTestStore()` z ta sama konfiguracja `serializableCheck.ignoredActions` co w AppProvider.test.tsx.
- Swiezy store dla kazdego testu, render w prawdziwym `<Provider store={testStore}>`.
- Brak mockow react-redux, reducerow i akcji; fake timers Vitest (`vi.useFakeTimers()` / `vi.advanceTimersByTime()` w `act()`) dla debounce 200 ms i opoznienia 1000 ms; `vi.useRealTimers()` w `afterEach`.
- Redux Persist nie byl potrzebny - nie usewany w tych testach.

### 12.3. Zakres testow

- **Pagination**: numberOfPages = 0 -> nic nie renderowane; renderowanie stron na podstawie stanu Redux; klikniecie strony aktualizuje `currentPageNumber` w store; zmiana stanu w store -> re-render (aria-current).
- **LoadingIndicator**: isLoading = false -> brak `role="progressbar"`; true -> brak indykatora przed 1000 ms; po 1000 ms -> indykator widoczny; tranzycja false -> true przez prawdziwy dispatch `setIsLoading`.
- **FiltersVisibilityToggler**: poczatkowe `aria-expanded` zgodne z realnym stanem (`areFiltersVisible: true`); brak zmiany Redux przed 200 ms; po 200 ms `areFiltersVisible` = false i `aria-expanded` = false; drugie klikniecie przywraca true; dwa szybkie klikniecia = jeden dispatch (trailing debounce); bezposredni dispatch aktualizuje `aria-expanded`.
- **RemoveBookButton**: przycisk renderowany z `aria-label="removeBook"` i `data-content` = bookID; poczatkowy stan `removeBookModal` = `{ isRemoveBookModalVisible: false, book: null }`; brak zmiany przed 200 ms; po 200 ms prawdziwy reducer ustawia `isRemoveBookModalVisible: true` i `book: { id: bookID }`.

### 12.4. Rozbieznosci wzgledem planu

- Plan zakladal poczatkowe `aria-expanded="false"` dla FiltersVisibilityToggler, natomiast realny `filtersVisibilityReducer` ma `initialState.areFiltersVisible = true`. Testy asertuja rzeczywiste zachowanie (poczatkowo true, pierwsze klikniecie -> false).
- Test znikania wskaźnika LoadingIndicator po uplywie duration celowo nie zostal dodany (zgodnie z poleceniem - zaleznosc od arbitralnych opoznien).
- W Pagination nazwy dostepne MUI roznia sie dla biezacej strony (`aria-label="page N"`, `aria-current="true"`) i pozostalych (`aria-label="Go to page N"`) - asercje dopasowane do rzeczywistego DOM.

### 12.5. Wyniki kontroli

| Kontrola | Wynik |
|----------|-------|
| Testy per plik (4 pliki) | 18/18 zaliczone |
| ESLint (4 nowe pliki) | 0 problemow |
| Pelna suite | 22 plikow / 269 testow zaliczone |
| TypeScript (`npx tsc --noEmit`) | 0 bledow |

### 12.6. Podsumowanie

Etap 1 planu testow komponentow Redux zrealizowany: cztery nowe pliki testowe obok zrodel, 18 testow opartych o prawdziwe reducery, swiezy store i prawdziwy Provider, deterministyczne fake timers. Kod produkcyjny i istniejace testy bez zmian.

## 13. Etap 2 testow komponentow Redux

### 13.1. Utworzone pliki

| Plik | Liczba testow |
|------|---------------|
| src/components/NavigationFactory/NavigationFactory.test.tsx | 5 |
| src/pages/BooksPage/components/RemoveBookModal.test.tsx | 5 |
| src/pages/BooksPage/components/BooksTableHeader.test.tsx | 4 |
| src/pages/ErrorPage.test.tsx | 6 |

Razem: 20 nowych testow.

### 13.2. Infrastruktura testow

- Kazdy plik: `// @vitest-environment jsdom`, prawdziwe reducery przez `createRootReducer()` (9 reducerow), `createTestStore()` z ta sama konfiguracja `serializableCheck.ignoredActions` co w AppProvider.test.tsx.
- Swiezy store dla kazdego testu, render w prawdziwym `<Provider store={testStore}>`.
- Brak mockow react-redux, reducerow i akcji; fake timers Vitest (`vi.useFakeTimers()` / `vi.advanceTimersByTime()` w `act()`) dla debounce 200 ms i opoznienia 3000 ms; `vi.useRealTimers()` w `afterEach`.
- Redux Persist nie byl potrzebny - nie usewany w tych testach.

### 13.3. Zakres testow

- **NavigationFactory**: render na trasie /books (link + Pagination + FiltersVisibilityToggler); null na nieznanej trasie; wylaczone przyciski previous/next przy pustym stanie details; debounce 200 ms showPreviousDetails po kliknieciu (199 ms brak dispatchu, 200 ms dispatch); re-render po rzeczywistej zmianie stanu (fetchDetails -> previous button enabled).
- **RemoveBookModal**: brak widocznosci przy starcie; widoczny po dispatchu showRemoveBookModal; debounce 200 ms zamykania (cancel button); debounce 200 ms usuwania ksiazki (confirm button -> removeBook + closeRemoveBookModal); bezposredni dispatch closeRemoveBookModal natychmiast zamyka modal.
- **BooksTableHeader**: render 6 naglowkow bez markerow sortowania; debounce 200 ms sortBooks po kliknieciu kolumny; przełaczenie kierunku sortowania przy ponownym kliknieciu tej samej kolumny; re-render po bezposrednim dispatchu sortBooks (marker w naglowku).
- **ErrorPage**: render z pustym komunikatem przy braku bledu; wyswietlanie komunikatu po dispatchu showError; brak nawigacji przed 3000 ms; nawigacja po 3000 ms (timer useEffect); debounce 200 ms klikniecia w obszar komunikatu; sprzatanie timera po odmontowaniu.

### 13.4. Rozbieznosci wzgledem planu

- **BooksTableFilter**: komponent importuje `useSelector` z glebokiej sciezki `react-redux/es/hooks/useSelector`, co w srodowisku testowym tworzy oddzienna instancje modulu i powoduje blad `uSES not initialized!` (Provider nie udostepnia kontekstu dla tej instancji). Nie mozna przetestowac tego komponentu bez zmiany kodu produkcyjnego lub konfiguracji vitest. Plik testowy nie zostal utworzony.
- **NavigationFactory**: plan zakladal testy visibility przyciskow previous/next na podstawie selectorow; rzeczywista implementacja uzywa `disabled` (nie widocznosci), a `fetchDetails` (nie `showRemoveBookModal`) wypelnia liste ksiazek w details. Testy dopasowane do rzeczywistego zachowania.
- **BooksTableHeader**:klikniecie na `<th>` uzywa `e.target.cellIndex` do okreslenia kolumny; po re-renderze po pierwszym dispatchu referencja do elementu moze byc nieaktualna - testy ponownie wyszukuja element po kazdym kliknieciu.

### 13.5. Wyniki kontroli

| Kontrola | Wynik |
|----------|-------|
| Testy per plik (4 pliki) | 20/20 zaliczone |
| ESLint (4 nowe pliki) | 0 problemow (po usunieciu BOM z RemoveBookModal.test.tsx) |
| Pelna suite | 26 plikow / 289 testow zaliczone |
| TypeScript (`npx tsc --noEmit`) | 0 bledow |

### 13.6. Podsumowanie

Etap 2 planu testow komponentow Redux zrealizowany w czesci: cztery nowe pliki testowe obok zrodel, 20 testow opartych o prawdziwe reducery, swiezy store i prawdziwy Provider, deterministyczne fake timers. Komponent BooksTableFilter nie zostal przetestowany z powodu problemu z glebokim importem react-redux w kodzie produkcyjnym. Kod produkcyjny i istniejace testy bez zmian.
## 14. Test komponentu BooksTableFilter - rozwiazanie problemu uSES

### 14.1. Przyczyna problemu

Komponent `src/pages/BooksPage/components/BooksTableFilter.tsx` importuje hook
`useSelector` z glebokiej sciezki `react-redux/es/hooks/useSelector`. Paket
`react-redux@8.1.3` uruchamia inicjalizacje shima `useSyncExternalStore`
(funkcja `initializeUseSelector`) jednorazowo jako efekt uboczny importu glownego
punktu wejscia (`es/index.js` lub `lib/index.js`). Modul `es/hooks/useSelector`
sam w sobie nie wykonuje tej inicjalizacji - gdy jest importowany bezposrednio
(traktowany jako osobna instancja modulu przez Vite), jego zmienna
`useSyncExternalStoreWithSelector` pozostaje rowna `notInitialized`, co
powoduje blad `Error: uSES not initialized!` podczas renderowania komponentu
w srodowisku testowym (Provider z `react-redux` inicjalizuje tylko swoja
instancje modulu).

### 14.2. Zastosowane rozwiazanie

Zmiana wylacznie w konfiguracji Vitest (`vitest.config.mts`), bez zmian w kodzie
produkcyjnym: alias `resolve.alias` przekierowuje import
`react-redux/es/hooks/useSelector` na glowny punkt wejscia modulu
(`node_modules/react-redux/es/index.js`). dzieki temu caly graph modurow
korzysta z jednej, poprawnie zainicjalizowanej instancji react-redux - jest to
rowniez zachowanie, ktoreosiagaja bundlery produkcyjne (pojedynczy graph modulu
pakietu). Nie modyfikowano `useSelector`, reducerow, selektorow ani akcji; test
uzywa prawdziwego `<Provider>`, swizego store i 9 prawdziwych reducerow.

Uwaga: alias musi byc stringiem (`find: "react-redux/es/hooks/useSelector"`),
a nie regexem - regex nie zostal poprawnie dopasowany przez resolver Vite w
tym scenariuszu.

### 14.3. Zakres testow

Nowy plik: `src/pages/BooksPage/components/BooksTableFilter.test.tsx`
(6 testow):

1. renderowanie obszaru filtrów (`#FiltrationArea`) gdy `areFiltersVisible = true`
2. brak obszaru filtrów po rzeczywistym dispatchu `toggleFiltersVisibility`
3. dokladnie 6 pol filtrowych zgodnych z `columns.fields`
   (title, authors, language, categories, subtitle, publishedDate), 6 komorek `<td>`
4. rzeczywisty dispatch `filterBooks` przy zmianie wartosci (`{ authors: "Adam" }`)
5. usuniecie pustych pol z filtru (`removeEmptyFields` -> pusty obiekt po wyczyszczeniu)
6. aktualizacja stanu Redux przy kolejnych zmianach w roznych polach oraz ignorowanie
   payloadu rownego biezacemu filtrowi (zachowanie `booksReducer.filterBooks`)

### 14.4. Wyniki kontroli

- Testy pliku: 6/6 przechodza
- ESLint (plik testu + `vitest.config.mts`): 0 problemow
- Pelna suite: 27 plikow / 295 testow przechodza (brak efektow ubocznych aliasu)
- TypeScript (`npx tsc --noEmit`): 0 bledow

### 14.5. Ograniczenia

- Alias obowiazuje wylacznie dla uruchomien Vitest; w buildzie produkcyjnym
  (webpack/CRA) problem nie wystepuje, gdyz bundlery traktuja glebokie importy
  i glowny punkt wejscia jako czesc jednego graphu modurow - jednak zalecana
  dlugoterminowo jest korekta importu w kodzie produkcyjnym na
  `import { useSelector } from "react-redux"` (wymaga decyzji wlasciciela).
- Testy weryfluja zachowanie komponentu w srodowisku jsdom z react-hook-form
  (`register`/`getValues`); struktura DOM (id pol = nazwy kolumn) zostala
  potwierdzona empirycznie, bez odpytywania po etykiecie (FilterField ukrywa
  skurczona etyquette przez CSS).

## 16. Poprawa importu useSelector w BooksTableFilter

### 16.1. Dokladna zmiana importu

W pliku `src/pages/BooksPage/components/BooksTableFilter.tsx` zmieniono jedyny
import (wiersz 7) z:

```tsx
import { useSelector } from "react-redux/es/hooks/useSelector";
```

na:

```tsx
import { useSelector } from "react-redux";
```

Zmiana dotyczy wylacnie sciezki importu - logika komponentu, pozostałe importy
oraz jakiekolwiek testy nie zostaly zmienione. Import z publicznego punktu
wejscia `react-redux` gwarantuje, ze modul jest poprawnie zainicjalizowany
(`initializeUseSelector` wykonywany jako efekt uboczny glowego punktu wejscia),
wiec problem `uSES not initialized!` nie wystepuje.

### 16.2. Decyzja dotyczaca aliasu Vitest

Po zmianie importu alias w `vitest.config.mts` przestal by zbędny - nie istnieje
zadny głęboki import `react-redux/es/...` w kodzie zrodlowym (potwierdzone
przeszukaniem repozytorium). Usunieto wiec wylacznie:

- wpis aliasu `resolve.alias` przekierowujacy `react-redux/es/hooks/useSelector`
  na `node_modules/react-redux/es/index.js`,
- zwiazane komentarze opisujace przyczynę aliasu,
- nieuzywana zmienna `reactReduxEntry` oraz importy `path`/`fileURLToPath`.

Pozostale ustawienia Vitest (`tsconfigPaths`, `globals`, `environment`,
`setupFiles`, `maxWorkers`) sa nietkniete. Test `BooksTableFilter.test.tsx`
przechodzi bez aliasu, na publicznym imporcie.

### 16.3. Wyniki kontroli

- Test `src/pages/BooksPage/components/BooksTableFilter.test.tsx`: 6/6 przechodza
  (bez aliasu w konfiguracji)
- ESLint (`BooksTableFilter.tsx` + `vitest.config.mts`): 0 problemow
- Pelna suite: 27 plikow / 295 testow przechodza
- TypeScript (`npx tsc --noEmit`): 0 bledow

### 16.4. Lista zmienionych plikow

- `src/pages/BooksPage/components/BooksTableFilter.tsx` - zmiana importu
  `useSelector` na publiczny punkt wejscia `react-redux`
- `vitest.config.mts` - usuniecie aliasu react-redux oraz zwiazanych komentarzy
  i nieuzytej zmiennej
- `ZOO_REPORT.md` - dopisanie sekcji 16 (bez zmian w secsjcjach 1-15)

## 17. Etap 1: Testy thunkFetchFromFavorites

### 17.1. Zakres zmian

Utworzono plik testowy `src/store/thunks/thunkFetchFromFavorites.test.ts` (7 testĂłw) weryfikujÄ…cy thunk `thunkFetchFromFavorites` na rzeczywistym magazynie Redux. Nie zmieniono ĹĽadnego kodu produkcyjnego ani konfiguracji.

### 17.2. Konfiguracja rzeczywistego magazynu

- `createRootReducer()` Ĺ‚Ä…czy 9 rzeczywistych reducerĂłw (`books`, `details`, `error`, `cache`, `dataSource`, `filtersVisibility`, `loading`, `online`, `removeBookModal`) przez `combineReducers`.
- `createTestStore()` tworzy `configureStore` z `serializableCheck.ignoredActions` dla akcji redux-persist (FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER).
- ĹšwieĹĽy magazyn tworzony w `beforeEach`; czyszczenie `localStorage` w `beforeEach` i `afterEach`, `vi.restoreAllMocks()` w `afterEach`.
- Thunk dyszowany przez `store.dispatch` z rzutowaniem typĂłw w miejscu dispatchu (thunk oczekuje `RootStateType`; korzeĹ„ testowego magazynu ma ten sam ksztaĹ‚t).

### 17.3. Pokryte scenariusze

1. Pomyslny odczyt ulubionych z localStorage -> `books.books` zawiera zapisane ksiazki, `dataSource.isNetwork` = false (akcja `setIsFromNetwork(false)`).
2. Pusty magazyn -> `books.books` = [] oraz zrodlo lokalne.
3. Blad odczytu magazynu -> dispatch `showError` z `errorMessage` rownym `error.message`.
4. Rzucana wartosc nie-bedaca instancja `Error` -> komunikat awaryjny `Podczas probuy pobrania ulubionych wystapil blad`.
5. Wzajemne wykluczanie sciezek: sukces nie ustawia stanu bledu; blad nie dispatchuje `storeBooks` ani `setIsFromNetwork` (books puste, `isNetwork` = true).
6. Ponowne wykonanie odczytuje biezaca tresc magazynu (nowa `FilteredStorage` tworzona przy kazdym dispatchu).

### 17.4. Symulacja bledu odczytu localStorage

`LocalStorage.getAll()` enumeruje klucze prefiksowane petla `for...in`, a nastepnie kazdy odczytuje przez `localStorage.getItem`. Spy na `Storage.prototype.getItem` nie przechwytuje wszystkich wywolan w srodowisku jsdom Vitest (enumeracja `for...in` i wewnetrzne mechanizmy magazynu omijaja czesc sciezek), dlatego zastosowano celowany spy: rzuca wyjatek tylko dla kluczy zaczynajacych sie od prefiksu `window.location.host`, a dla pozostalych kluczy zwraca `null`. Dane testowe sa zasilane PRZED zainstalowaniem spy, poniewaz spy blokowaloby wlasne odczyty podczas rozliczen enumeracji.

### 17.5. Wyniki kontroli

- Testy pliku: 7/7 przechodzi (`src/store/thunks/thunkFetchFromFavorites.test.ts`).
- ESLint: 0 problemow dla nowego pliku.
- Pelna suita: 28 plikow / 302 testy â€” wszystkie przechodza.
- `npx tsc --noEmit`: 0 bledow.

### 17.6. Problemy i ograniczenia

- Spy na `Storage.prototype.getItem` z `mockImplementation` rzucajacym bezwarunkowo nie dziala w tym srodowisku â€” czesc wywolan (enumeracja, obsluzenie wewnetrzne) nie przechodzi przez spy. Rozwiazanie: warunkowy spy rzucajacy tylko dla kluczy z prefiksem hosta.
- Stan `dataSource` po sukcesie to `isNetwork: false` (rzeczywista nazwa pola w reducerze), nie `isFromNetwork`.
- `errorReducer` nie przechowuje flagi `isError` â€” zapisuje jedynie `errorMessage` khi `payload.isError === true`.

### 17.7. Lista zmienionych plikow

- `src/store/thunks/thunkFetchFromFavorites.test.ts` (nowy)
- `ZOO_REPORT.md` (sekcja 17)

## 18. Etap 2 â€“ testy prostych hookĂłw Redux

### 18.1. Utworzone pliki testowe

| Plik                                         | Liczba testĂłw | Wynik          |
| -------------------------------------------- | ------------- | -------------- |
| src/hooks/useSortBooks.test.tsx              | 5             | 5/5 przechodzi |
| src/hooks/useRemoveBook.test.tsx             | 6             | 6/6 przechodzi |
| src/hooks/useHandleConnectionStatus.test.tsx | 5             | 5/5 przechodzi |
| src/hooks/useGoToShop.test.tsx               | 4             | 4/4 przechodzi |

ĹÄ…cznie: 20 testĂłw, wszystkie przechodzÄ….

### 18.2. Pokryte zachowania

**useSortBooks (5 testĂłw):**

- Mapowanie `cellIndex` na `columns.sourceFields[cellIndex]` (indeks 0 â†’ "title", indeks 2 â†’ "language").
- Rzeczywisty dispatch `sortBooks` â€“ kolumna sortowania zapisywana w Redux po upĹ‚ywie debounce.
- Zmiana kierunku sortowania (`isSortOrderDescending`) przy ponownym klikniÄ™ciu tej samej kolumny.
- Ustawienie nowej kolumny i zresetowanie kierunku przy klikniÄ™ciu innej kolumny.
- Debounce 200 ms: przed 199 ms brak dispatchu, po 200 ms dispatch wykonany (fake timers w `act()`).

**useRemoveBook (6 testĂłw):**

- Stan poczÄ…tkowy: modal ukryty, brak wybranej ksiÄ…ĹĽki.
- WybĂłr ksiÄ…ĹĽki przez rzeczywisty dispatch `showRemoveBookModal` (`removeBookModal.isRemoveBookModalVisible` i `book` w realnym Redux).
- Rzeczywisty dispatch `BOOK_REMOVE` â€“ ksiÄ…ĹĽka znika z `books.books` po debounce; `closeModal` wywoĹ‚ywane wewnÄ™trznie po `removeBook`.
- Debounce 200 ms: brak usuniÄ™cia przed upĹ‚ywem 199 ms, usuniÄ™cie po 200 ms.
- `handleRemove` bez wybranej ksiÄ…ĹĽki (`book === null`) nie dispatchuje niczego.
- `closeModal` dziaĹ‚a natychmiast (bez debounce) i nie usuwa ksiÄ…ĹĽki.

**useHandleConnectionStatus (5 testĂłw):**

- Montowanie hooka bez dispatchowania akcji â€“ hook nie synchronizuje stanu Redux przy montowaniu (stan `online.isOnline` pozostaje `true`).
- Zdarzenie `online` â†’ rzeczywisty dispatch `setIsOnline(true)` (`online.isOnline: true` w realnym Redux) + komunikat sukcesu.
- Zdarzenie `offline` â†’ rzeczywisty dispatch `setIsOnline(false)` + komunikat bĹ‚Ä™du.
- naprzemienne zdarzenia online/offline poprawnie odzwierciedlajÄ… stan w realnym Redux.
- Unmount usuwa oba listenery (`online` i `offline`) â€“ zweryfikowane spy-em na `window.removeEventListener`.

**useGoToShop (4 testy):**

- Poprawny URL `https://books.google.pl/books?id=abc123` z celem `_blank` (`window.open` jako spy).
- `{}` (brak `bookID`) â†’ no-op, brak dispatchu bĹ‚Ä™du, brak nawigacji.
- `{ bookID: "" }` â†’ no-op.
- WyjÄ…tek z `window.open` â†’ rzeczywisty dispatch `showError` (`error.errorMessage` ustawiony) oraz nawigacja do `/error`.

### 18.3. Zastosowane mocki i uzasadnienie

- **notistack (`useSnackbar`)** â€“ wyĹ‚Ä…cznie w `useHandleConnectionStatus.test.tsx`. ZewnÄ™trzna granica (biblioteka powiadomieĹ„); bez mocka test wymagaĹ‚by peĹ‚nego `SnackbarProvider`.
- **react-router-dom (`useNavigate`)** â€“ wyĹ‚Ä…cznie w `useGoToShop.test.tsx`. Router jest granicÄ… aplikacji; bez mocka hook wymagaĹ‚by `MemoryRouter`.
- **`window.open`** â€“ spy w `useGoToShop.test.tsx`. Otwieranie okna przeglÄ…darki jest efektem ubocznym pozatestowym.
- **`navigator.onLine`** â€“ nie jest mockowany jako zaleĹĽnoĹ›Ä‡; definicja przez `Object.defineProperty` symuluje stan przeglÄ…darki (wartoĹ›Ä‡ odczytywana przez hook).
- Redukery, store, akcje i selektory NIE sÄ… mockowane â€“ wszystkie testy uĹĽywajÄ… rzeczywistego `configureStore` z 9 reducerami i konfiguracjÄ… `serializableCheck.ignoredActions`.
- `renderHook` z @testing-library/react nie jest dostÄ™pny (wersja 11.2.7) â€“ hooki renderowane przez komponent wrapper w `<Provider>`; wynik hooka przechwytywany przez mutowalny holder (`{ current }`) aktualizowany przy kaĹĽdym renderze, dziÄ™ki czemu testy czytajÄ… najnowszy wynik po dispatchach w `act()`.

### 18.4. Wyniki kontroli jakoĹ›ci

- Testy kaĹĽdej pliki osobno: useSortBooks 5/5, useRemoveBook 6/6, useHandleConnectionStatus 5/5, useGoToShop 4/4.
- ESLint (4 pliki): 0 problemĂłw.
- PeĹ‚na suite (`npm run test:run`): 32 pliki / 322 testy przechodzÄ… (baseline 28 plikĂłw / 302 testy; +4 pliki, +20 testĂłw).
- `npx tsc --noEmit`: 0 bĹ‚Ä™dĂłw.

### 18.5. OdstÄ™pstwa od specyfikacji

- Specyfikacja wskazywaĹ‚a nazwy plikĂłw `.test.ts`; ze wzglÄ™du na uĹĽycie JSX (`<Provider>`) pliki muszÄ… mieÄ‡ rozszerzenie `.tsx` â€“ utworzono `useSortBooks.test.tsx`, `useRemoveBook.test.tsx`, `useHandleConnectionStatus.test.tsx`, `useGoToShop.test.tsx`.
- Nie dodano testu asynchronicznego "brak dispatchu przy montowaniu" dla `useHandleConnectionStatus` w formie osobnego scenariusza z oczekiwaniem dispatchu â€“ zgodnie z instrukcjÄ… brak testu synchronizacji przy montowaniu; test weryfikuje stan poczÄ…tkowy Redux bez dispatchu.

### 18.6. Podejrzane zachowania produkcyjne (ZGĹASZANE, NIE NAPRAWIANE)

1. **`useGoToShop(null)`** â€“ destructuring `const { bookID: ID } = bookID;` rzuca TypeError dla `null`/`undefined`. Nie naprawiono; odnotowane.
2. **`useDebouncedEvent` (linie 28â€“30)** â€“ martwy `useCallback`; stabilnoĹ›Ä‡ delegatu zapewnia dopiero `useRef` â€“ zbÄ™dny kod. Nie naprawiono; odnotowane.
3. **`useHandleConnectionStatus`** â€“ hook nie synchronizuje stanu Redux (`online.isOnline`) z `navigator.onLine` przy montowaniu; stan poczÄ…tkowy moĹĽe byÄ‡ niezgodny z rzeczywistym stanem poĹ‚Ä…czenia. Nie naprawiono; odnotowane.
4. **`useGoToShop` â€“ rozproszenie stanu bĹ‚Ä™du** â€“ `showError` przekazuje obiekt `{ isError, errorMessage }`, ale `errorReducer` przechowuje wyĹ‚Ä…cznie `errorMessage`; pole `isError` jest tracone. Nie naprawiono; odnotowane.

### 18.7. Lista zmienionych plikĂłw

- Nowe: src/hooks/useSortBooks.test.tsx, src/hooks/useRemoveBook.test.tsx, src/hooks/useHandleConnectionStatus.test.tsx, src/hooks/useGoToShop.test.tsx
- Zmienione: ZOO_REPORT.md (sekcja 18)
- Brak zmian w kodzie produkcyjnym.

## 19. Etap 3 â€“ testy cienkich hookĂłw Redux i createEndpoints

### 19.1. Utworzone pliki testowe

| Plik                                              | Liczba testĂłw | Wynik          |
| ------------------------------------------------- | ------------- | -------------- |
| src/hooks/useTypedSelector.test.tsx               | 2             | 2/2 przechodzi |
| src/hooks/useDispatchAction.test.tsx              | 4             | 4/4 przechodzi |
| src/hooks/useGetEndpoints/createEndpoints.test.ts | 4             | 4/4 przechodzi |

ĹÄ…cznie: 10 testĂłw, wszystkie przechodzÄ….

### 19.2. Sprawdzane zachowania

**useTypedSelector (2 testy):**

- Odczyt prawidĹ‚owej wartoĹ›ci (`online.isOnline`) z rzeczywistego Redux store.
- Reakcja hooka na dispatch `setIsOnline(false)` oraz `storeBooks` â€“ hook zwraca zaktualizowanÄ… wartoĹ›Ä‡ po dispatchu w `act()`.

**useDispatchAction (4 testy):**

- DostÄ™pnoĹ›Ä‡ zbindowanych akcji `storeBooks`, `setIsLoading`, `setIsOnline` (typ function).
- WywoĹ‚anie `storeBooks` aktualizuje `books.books` (rzeczywisty dispatch przez bindAsyncActions).
- WywoĹ‚anie `setIsLoading` aktualizuje `loading.isLoading` z `false` na `true`.
- WywoĹ‚anie `setIsOnline(false)` aktualizuje stan poĹ‚Ä…czenia (`online.isOnline`).

**createEndpoints (4 testy):**

- `totalNumber` mniejszy od `MAX_RESULTS` â†’ jeden endpoint z indeksem 0.
- `totalNumber` wiÄ™kszy niĹĽ `MAX_RESULTS * 2` â†’ trzy endpointy z indeksami 0, `MAX_RESULTS`, `2 * MAX_RESULTS`.
- `totalNumber = 0` â†’ tablica z jednym endpointem `path + 0` (rzeczywiste zachowanie pÄ™tli do-while â€“ patrz 19.5).
- Granice: `MAX_RESULTS` â†’ jeden endpoint; `MAX_RESULTS + 1` â†’ dwa endpointy.
- `MAX_RESULTS` importowane z rzeczywistej konfiguracji (`src/config.ts`, wartoĹ›Ä‡ 40).

### 19.3. SposĂłb wykorzystania prawdziwego Redux store

- ĹšwieĹĽy store (`createTestStore`) tworzony w kaĹĽdym teĹ›cie przez `configureStore` z 9 rzeczywistymi reducerami (`books`, `details`, `error`, `cache`, `dataSource`, `filtersVisibility`, `loading`, `online`, `removeBookModal`) i konfiguracjÄ… `serializableCheck.ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]`.
- Hooki renderowane przez minimalny komponent testowy (`HookWrapper`) w `<Provider store={store}>`, wynik przechwytywany przez mutowalny holder (`{ current }`) aktualizowany przy kaĹĽdym renderze.
- Dispatchy realizowane w `act()`, aby wymusiÄ‡ ponowny render hooka i odczyt najnowszego stanu.
- `createEndpoints` testowany jako czysta funkcja â€“ bez store (brak zaleĹĽnoĹ›ci od Redux).

### 19.4. Zastosowane mocki i uzasadnienie

- Brak mockĂłw. Wszystkie trzy pliki testujÄ… rzeczywiste zachowania:
    - `useTypedSelector` â€“ rzeczywisty `useSelector` z react-redux (bez mockowania react-redux ani selektorĂłw).
    - `useDispatchAction` â€“ rzeczywiste `bindActionCreators` i `actionCreators` z `store/index` (bez mockowania bindActionCreators ani Redux).
    - `createEndpoints` â€“ czysta funkcja z rzeczywistym `MAX_RESULTS` z konfiguracji.

### 19.5. Wyniki kontroli jakoĹ›ci

- Testy kaĹĽdego pliku osobno: useTypedSelector 2/2, useDispatchAction 4/4, createEndpoints 4/4.
- ESLint (kaĹĽdy plik osobno + Ĺ‚Ä…cznie): 0 problemĂłw.
- PeĹ‚na suite (`npm run test:run`): **35 plikĂłw / 332 testy** przechodzÄ… (baseline po Etapie 2: 32 pliki / 322 testy; +3 pliki, +10 testĂłw).
- `npx tsc --noEmit`: 0 bĹ‚Ä™dĂłw.

### 19.6. OdstÄ™pstwa i obserwacje

- **`createEndpoints` dla `totalNumber = 0`**: specyfikacja oczekiwaĹ‚a pustej tablicy, jednak rzeczywista implementacja uĹĽywa pÄ™tli `do...while`, ktĂłra dla `numberOfPages = 0` i tak wykonuje jednÄ… iteracjÄ™ â€” zwraca `["path0"]`. Test dokumentuje rzeczywiste zachowanie (oczekiwanie zgodne z implementacjÄ…), nie naprawiono kodu produkcyjnego.
- Import `React` usuniÄ™ty z dwĂłch plikĂłw `.tsx` (TS6133 â€“ nieuĹĽywany przy JSX runtime automatycznym); zachowanie testĂłw bez zmian.
- `useAppDispatch` i `useFavoriteBooks` pominiÄ™te zgodnie z zakresem zadania.

### 19.7. Lista zmienionych plikĂłw

- Nowe: src/hooks/useTypedSelector.test.tsx, src/hooks/useDispatchAction.test.tsx, src/hooks/useGetEndpoints/createEndpoints.test.ts
- Zmienione: ZOO_REPORT.md (sekcja 19)
- Brak zmian w kodzie produkcyjnym i konfiguracji.

## 20. Testy hooków wykorzystujących Web Workery

### 20.1. Utworzone pliki testowe

- `src/hooks/useGetBookTableData/useGetBookTableData.test.tsx` (5 testów)
- `src/hooks/useGetEndpoints/useGetEndpoints.test.tsx` (9 testów)

### 20.2. Sprawdzane zachowania

**useGetBookTableData:**

- Tworzenie Workera przy montażu (jedno wywołanie `new Worker`)
- Wysyłanie wiadomości `postMessage({ args, books })` przy montażu
- Obsługa `onmessage` – aktualizacja stanu hooka oraz dispatch `changePage` / `setNumberOfPages` do prawdziwego store
- Brak ponownego `postMessage` po zmianie `books` w store (patrz 20.6)
- Brak wysyłki wiadomości, gdy `window.Worker` jest niedostępne
- Brak sprzątania (`terminate` nie wywoływane) przy odmontowaniu

**useGetEndpoints:**

- Tworzenie Workera przy montażu
- Wysyłanie wiadomości `postMessage({ countURL, booksURL })`
- Ustawianie `isLoading: true` w prawdziwym store przy starcie
- Obsługa `onmessage` z `notFound` – wyłączenie ładowania i komunikat warning
- Obsługa `onmessage` z endpointami – aktualizacja zwracanego stanu hooka
- Obsługa `onmessage` z pustą tablicą endpointów – komunikat warning
- Obsługa `onmessage` z `e.data.error` – komunikat error (ładowanie NIE wyłączane – patrz 20.6)
- Obsługa zdarzenia `onerror` – komunikat error z prefiksem "GetEndpointsWorker wywołał błąd: "
- Brak wysyłki wiadomości, gdy `window.Worker` jest niedostępne
- Brak sprzątania (`terminate` nie wywoływane) przy odmontowaniu

### 20.3. Sposób testowania Web Workerów

- Vitrst w środowisku jsdom nie obsługuje konstrukcji `new Worker(new URL("./xWorker.ts", import.meta.url))`, dlatego granicę Web Workera zamockowano na poziomie modułu memoizującego Workera (`vi.mock("./useGetWorker")` w obu katalogach hooków).
- Mock Workera to obiekt `{ onmessage, onerror, postMessage: vi.fn(), terminate: vi.fn() }`; instancje gromadzone są w tablicy `workerInstances`, co pozwala symulować wiadomości przychodzące (`worker.onmessage!(...)`) oraz błędy (`worker.onerror!(...)`) wewnątrz `act()`.
- `window.Worker` ustawiane w `beforeEach` (hooki sprawdzają `if (window.Worker)` jako warunek istnienia wsparcia przeglądarki).
- Logika hooków, Reacta i Reduxa nie była mockowana – używany jest prawdziwy store (`createTestStore` z 9 reducerami), prawdziwe akcje (`storeBooks`, `changePage`, `setNumberOfPages`, `setIsLoading`) oraz prawdziwy hook `useMessage` (zmockowany wyłącznie `notistack.useSnackbar`, co daje kontrolę nad wywołaniami `enqueueSnackbar`).

### 20.4. Zastosowane mocki i uzasadnienie

- `./useGetWorker` (moduł memoizacji Workera) – jedyny mock związany z Workerem; Vitrst nie implementuje dedykowanego parsowania `new Worker(new URL(...))` w środowisku jsdom.
- `notistack` (`useSnackbar`) – granica zewnętrznej biblioteki powiadomień; `enqueueSnackbar` jako `vi.fn()` pozwala asertować treści i warianty komunikatów.
- Brak mocków dla: hooków produkcyjnych, Reacta, react-redux, reducerów, akcji, selectorów.

### 20.5. Wyniki kontroli jakości

- Testy obu plików: 14/14 przechodzi (`npx vitest run` na obu plikach).
- Pełna suita: 37 plików / 346 testów – wszystkie przechodzą (`npm run test:run`).
- ESLint obu nowych plików: 0 błędów, 0 ostrzeżeń.
- `npx tsc --noEmit`: 0 błędów (po usunięciu nieużywanego importu React z `useGetBookTableData.test.tsx` – automatyczny runtime JSX nie wymaga tego importu).

### 20.6. Podejrzane zachowania produkcyjne (ZGŁASZANE, NIE NAPRAWIANE)

1. **`useGetBookTableData` – kolejność `postMessage` przed `onmessage`:** w `useEffect` hook najpierw wywołuje `getTableDataWorker.postMessage({ args, books })`, a dopiero potem przypisuje `getTableDataWorker.onmessage`. Jeśli Worker odpowie synchronicznie lub wcześniej niż zostanie przypisany handler, odpowiedź może zostać zgubiona. Kolejność nie była zmieniana w kodzie produkcyjnym – odnotowana zgodnie z poleceniem zadania.
2. **`useGetBookTableData` – brak reaktywności na zmianę `books`:** test wykazał, że dispatch `storeBooks` zmienia `state.books.books`, ale efekt hooka (zależny od `[getTableDataWorker, args, books]`) nie uruchamia się ponownie – `postMessage` nie jest wywoływane po zmianie książek. Prawdopodobna przyczyna: `useSelector(booksSelector, shallowEqual)` nie wymusza re-renderu w sposób uruchamiający efekt lub memoizacja selektora. Zachowanie udokumentowane techem, nie naprawiane.
3. **`useGetEndpoints` – ładowanie nie wyłączane w ścieżce `e.data.error`:** gdy Worker zwraca `{ error: message }`, hook wyświetla komunikat błędu, ale nie wywołuje `setIsLoading(false)` – stan ładowania pozostaje `true`. Test aserduje到这个 fakcie (oczekiwane `isLoading === true`), co dokumentuje podejrzane zachowanie. Ścieżka `notFound` poprawnie wyłącza ładowanie. Nie naprawiane.
4. **Brak sprzątania Workera w obu hookach:** przy odmontowaniu komponentu `terminate` nie jest wywoływane, a `onmessage`/`onerror` nie są odłączane. Testy aserują brak `terminate` (zgodnie z implementacją).

### 20.7. Lista zmienionych plików

- `src/hooks/useGetBookTableData/useGetBookTableData.test.tsx` (nowy)
- `src/hooks/useGetEndpoints/useGetEndpoints.test.tsx` (nowy)
- `ZOO_REPORT.md` (Sekcja 20)

## 21. Etap 5: testy hooka useFetchBooks

### 21.1. Utworzone pliki testowe

- `src/hooks/useFetchBooks.test.tsx` — 11 testów dla hooka `useFetchBooks` (`fetchBooksFromAPI`).

### 21.2. Sprawdzane scenariusze

1. Inicjacja pobierania — `fetchBooksFromAPI` wywołuje `fetch` z pierwszym indeksem (`path + "0"`), ustawia `isLoading` na `true` w magazynie.
2. Rekurencyjne pobieranie kolejnych stron — łańcuch 4 odpowiedzi z `items` (indeksy 0/40/80/120), książki gromadzone przez realne `addBooks`/`increaseCounter`, po zakończeniu `storeBooks`, `isFromNetwork: true`, `isLoading: false`, nawigacja na `/books` i komunikat sukcesu.
3. Zakończenie łańcucha — sformatowane książki (`formatFetchedDataAsBooks`) trafiają do magazynu.
4. Brak wyników — `handleNotFound`: ostrzeżenie w snackbarze, `isLoading: false`.
5. Odrzucenie `fetch` (sieć) — `handleError` z komunikatem `error: networkError`, `showError`, `isLoading: false`, nawigacja na `/error`.
6. Odpowiedź HTTP 500 — komunikat zawiera `HTTP error! status: 500`.
7. Kod błędu w odpowiedzi (`code: 404`) — `isErrorCode` aktywuje `handleError(response)`.
8. Odpowiedź z polem `error` bez `items` — `handleError(response)`.
9. Filtrowanie po `subject:` w URL — client-side filtrowanie (`filterBooksBySubject`), tylko pasujące książki trafiają do magazynu.
10. `AbortSignal` przekazywany do `fetch` (kontroler `AbortController` tworzony per wywołanie).
11. Błąd po udanej stronie — `showError` + nawigacja na `/error`, książki NIE są zapisywane do magazynu.

### 21.3. Sposób testowania

- Prawdziwy magazyn Redux (`createRootReducer` + `configureStore`), prawdziwe akcje (`storeBooks`, `showError`, `setIsLoading`, `setIsFromNetwork`) i prawdziwe utils (`formatFetchedDataAsBooks`, `getValue`, `isErrorCode`).
- Mockowane wyłącznie zewnętrzne granice: globalny `fetch` (`vi.stubGlobal`), `useNavigate` (react-router-dom), `useSnackbar` (notistack), `useTranslation` (t zwraca klucz).
- Łańcuch async `fetch` flushowany przez `await act(async () => setTimeout 0)`.

### 21.4. Wyniki kontroli jakości

- ESLint (plik testowy): 0 problemów.
- Vitest (plik testowy): 11/11 testów przeszło.
- TypeScript (`npx tsc --noEmit`): 0 błędów.
- Pełna suite: 38 plików / 357 testów — wszystkie przeszły.
- Pełny ESLint: 0 błędów, 6 ostrzeżeń — wszystkie wcześniej istniejące w plikach produkcyjnych/starych testach (useDelayedCondition, useFetchBooks.ts:176, useGetBookTableData, useGetEndpoints, usePersistDetailsURL, filtrate.test.ts); żadne w nowym pliku testowym.

### 21.5. Podejrzane zachowania produkcyjne (ZGŁASZANE, NIE NAPRAWIANE)

1. `recursiveFetch()` wywoływane rekurencyjnie BEZ `await` — łańcuch rekurencji nie jest czekany, co osłabia gwarancje zakończenia operacji i propagacji błędów.
2. `if (response.items)` jest prawdziwe dla `{ items: [] }` — pusta tablica nie kończy rekurencji; przy stałej odpowiedzi API z pustymi `items` hook rekuruje w nieskończoność (testy zgłaszają OOM stacku).
3. `INITIAL_FETCH_SUMMARY` to współdzielony, mutowany const na poziomie modułu — `handleError` nadpisuje jego pola między wywołaniami hooka.
4. `handleSuccess` wywołuje `controller.abort()` po zakończeniu pobierania, a zwracany z hooka cleanup `() => controller.abort()` nigdy nie jest wywoływany przez konsumenta hooka.
5. `errorReducer` gubi pole `isError` z payloadu `showError` (przechowuje tylko `errorMessage`).
6. `handleError` wywołuje `console.error("Error details:", error)` — testy wyciszają tylko console.error, nie jest to zmiana produkcyjna.

### 21.6. Lista zmienionych plików

- Nowy: `src/hooks/useFetchBooks.test.tsx`
- Zmodyfikowany: `ZOO_REPORT.md` (dopisanie sekcji 21, append-only)


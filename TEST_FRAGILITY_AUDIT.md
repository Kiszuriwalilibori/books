# Raport z audytu kruchości testów

## 1. Podsumowanie ogólne

- Liczba przeanalizowanych plików: 8
- Rozkład kruchości:
    - Niska: 6 plików
    - Średnia: 2 pliki
    - Wysoka: 0 plików

## 2. Tabela z ocenami kruchości

| Plik                                               | Kruchość    | Konkretne ryzyka                                                                                                                                               | Rekomendacja                                                                                                     |
| -------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `src/pages/SearchPage/utils/validateInput.test.ts` | Niska       | Brak krytycznych problemów. Testy sprawdzają dokładne polskie komunikaty błędów (linie 54, 67, 81, 95, 109, 125–133).                                          | Brak działania. Migracja CSS→MUI nie wpływa na te testy.                                                         |
| `src/store/reducers/booksReducer.test.ts`          | Niska       | Brak krytycznych problemów. Testy operują na reducerze przez `configureStore` (linie 13–20), dobra izolacja stanu.                                             | Brak działania.                                                                                                  |
| `src/tableHelpers/filtrate.test.ts`                | Niska       | Testy czysto funkcjonalne (bez DOM), stabilne dane, brak opóźnień.                                                                                             | Brak działania.                                                                                                  |
| `src/tableHelpers/getNumberOfPages.test.ts`        | **Średnia** | Testy wydajnościowe: `expect(endTime - startTime).toBeLessThan(100)` (linie 183–184).                                                                          | **Zalecenie:** Usunąć testy wydajnościowe lub zwiększyć limit czasowy. Fałszywe błędy na wolniejszych maszynach. |
| `src/tableHelpers/getSinglePageData.test.ts`       | **Średnia** | Test wydajnościowy: `expect(endTime - startTime).toBeLessThan(50)` (linie 312–313).                                                                            | **Zalecenie:** Usunąć test wydajnościowy lub zwiększyć limit.                                                    |
| `src/pages/DetailsPage/DetailsPage.test.tsx`       | Niska       | Testy komponentu poprawnie korzystają z `@testing-library/react` (`getByTestId`, `findByTestId`) oraz asynchronicznych metod.                                  | Brak działania. Stabilne przy migracji UI.                                                                       |
| `src/tableHelpers/remove.test.ts`                  | Niska       | Czysty test jednostkowy czystej funkcji. Testy "Exception Handling" (linie 136–177) używają `any[]` i nieprawidłowych danych — świadome testowanie odporności. | Brak działania.                                                                                                  |
| `src/tableHelpers/sorting.test.ts`                 | Niska       | Czysty test jednostkowy. Testy "complex structures" (linie 291–306) używają `as` na typy — potencjalnie kruche przy zmianach typów w `Book`.                   | Brak pilnych działań, ale monitorować przy zmianach typów.                                                       |

## 3. Kluczowe ustalenia

### Brak krytycznych problemów z migracją CSS→MUI

- **Wszystkie testy helperów** (`filtrate`, `getNumberOfPages`, `getSinglePageData`, `remove`, `sorting`) są testami czysto funkcjonalnymi — nie dotykają DOM, CSS ani MUI.
- **Testy reducerów** (`booksReducer`) operują na logice biznesowej, nie na UI.
- **Jedyny test komponentu** (`DetailsPage.test.tsx`) poprawnie korzysta z ról ARIA i `data-testid`, co zapewnia stabilność przy migracji UI.

### Główne ryzyka (do rozważenia)

1. **Testy wydajnościowe** w `getNumberOfPages.test.ts` i `getSinglePageData.test.ts`:
    - Ryzyko: fałszywe błędy na wolniejszych maszynach lub przy równoległym uruchamianiu.
    - Rekomendacja: usunąć lub zwiększyć limity czasowe.

2. **Sztywne komunikaty błędów** w `validateInput.test.ts`:
    - Ryzyko: testy złamią się przy zmianie treści komunikatów w `validateInput.ts`.
    - Rekomendacja: to celowe testowanie kontraktu — zachować, ale aktualizować komunikaty synchronicznie.

3. **Testy odporności z `any`** w `remove.test.ts` i `sorting.test.ts`:
    - Ryzyko: minimalne, ale mogą wymagać aktualizacji przy zmianach typów.
    - Rekomendacja: monitorować przy refaktoryzacji typów `Book`.

## 4. Podsumowanie

**Wynik audytu:** 8 z 8 plików testowych ma **Niską lub Średnią kruchość**. Brak plików o wysokiej kruchości. Testy są dobrze napisane i odporne na migrację CSS→MUI, z wyjątkiem dwóch testów wydajnościowych, które mogą powodować fałszywe błędy.

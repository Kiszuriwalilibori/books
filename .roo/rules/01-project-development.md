# Project Development and Accessibility Rules

## Zasady pracy z kodem

1. Przed zmianą analizuj istniejący kod i jego zależności.
2. Przestrzegaj obecnej architektury projektu.
3. Wprowadzaj minimalne, punktowe zmiany.
4. Nie refaktoryzuj kodu, jeśli zadanie tego nie wymaga.
5. Nie naprawiaj problemów niezwiązanych z aktualnym zadaniem.
6. Nie dodawaj nowych zależności.
7. Nie stosuj any, jeśli można użyć właściwego typu.
8. Nie wyciszaj ESLint bez uzasadnienia.
9. Nie deklaruj sukcesu bez wykonania wymaganych kontroli.

## Zasady dostępności WCAG i ARIA

1. Dąż do zgodności z WCAG 2.2 AA.
2. Preferuj natywną semantykę HTML zamiast zbędnych ról ARIA.
3. Nie dodawaj ARIA mechanicznie. Każdy atrybut musi być uzasadniony rzeczywistym zachowaniem komponentu.
4. Nie dodawaj aria-label, jeśli dostępna nazwa już wynika z widocznego tekstu lub prawidłowego alt.
5. aria-expanded i aria-controls stosuj tylko dla rzeczywiście rozwijanych elementów. aria-controls musi wskazywać istniejący element.
6. aria-current stosuj tylko dla rzeczywiście aktywnego elementu.
7. aria-pressed stosuj tylko dla przycisków pełniących funkcję przełączników.
8. aria-invalid i aria-describedby muszą odpowiadać rzeczywistemu stanowi walidacji. aria-describedby musi wskazywać istniejący element.
9. aria-live="polite" stosuj dla zwykłych aktualizacji, a assertive lub role="alert" tylko dla pilnych komunikatów.
10. aria-required nie zastępuje natywnego required.
11. aria-sort stosuj zgodnie z rzeczywistym stanem sortowania.
12. aria-rowcount i aria-rowindex stosuj tylko wtedy, gdy są uzasadnione, np. przy wirtualizowanych tabelach.
13. aria-modal="true" stosuj wyłącznie dla rzeczywiście modalnych dialogów. Sam atrybut nie zapewnia obsługi fokusu.
14. Nie dodawaj redundantnych ról do natywnych elementów HTML.
15. Nie traktuj role="button" i tabIndex jako kompletnego rozwiązania dostępności bez obsługi klawiatury.
16. Nie dodawaj aria-label do obrazów, jeśli prawidłowy alt już zapewnia ich nazwę.
17. Etykiety dostępności muszą być zgodne z językiem interfejsu i mechanizmem lokalizacji projektu.

## Weryfikacja zmian

1. Po każdej zmianie sprawdź diff.
2. Zweryfikuj, że nie zmieniły się tagi, struktura DOM, style ani logika aplikacji.
3. Każde zalecenie audytu oceń w kontekście rzeczywistego kodu.
4. Jeśli zalecenie jest zbędne lub niepoprawne, nie implementuj go i odnotuj uzasadnienie.
5. Jeśli zalecenia nie można wykonać bez naruszenia ograniczeń, odnotuj to w raporcie.

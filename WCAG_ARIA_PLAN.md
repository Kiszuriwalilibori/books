# Plan poprawek WCAG (ARIA) — GoogleBooksFinder

**Zasady:** Zero zmian CSS/wyglądu, zakaz zamiany tagów HTML (`div` -> `button`), zakaz dodawania widocznego tekstu w DOM, po edycji każdego pliku uruchamiać `npx tsc --noEmit` oraz `npx eslint <plik>`.

## Lista plików do poprawy:

# WCAG Audit Results - Google Books Finder

# Data: 2026-12-30

# Focus: ARIA attributes and semantic roles only

## PART 1: Components - Navigation & Layout

### src/components/ErrorMessage.tsx

- ✅ role="alert" jest obecny na AlertBox
- ❌ Brak aria-live dla dynamicznych błędów

### src/components/SkipLink.tsx

- ✅ Poprawna implementacja skip link
- ❌ Brak aria-label na elemencie <a> (opcjonalnie, ale zalecane)

### src/components/NavigationFactory/NavigationFactory.tsx

- ✅ aria-label na NavigationContainer
- ❌ Brak aria-current="page" na aktywnych elementach nawigacji

### src/components/NavigationFactory/FiltersVisibilityToggler.tsx

- ❌ Brak aria-expanded na przycisku przełączającym widoczność filtrów
- ❌ Brak aria-controls wskazującego na obszar filtrów

### src/components/NavigationFactory/Pagination/Pagination.tsx

- ✅ Komponent MUI Pagination automatycznie dodaje odpowiednie ARIA
- ❌ Brak aria-label na kontenerze paginacji

## PART 2: Components - Forms & Validation

### src/components/ValidationAlert/ValidationAlert.tsx

- ✅ role="alert" na StyledAlert
- ✅ aria-label na IconButton (close)
- ✅ aria-label na IconButton (toggle)
- ❌ Brak aria-expanded na przycisku toggle (ExpandMore/ExpandLess)
- ❌ Brak aria-controls wskazującego na Collapse

### src/pages/SearchPage/components/SearchField.tsx

- ✅ aria-label na TextField
- ❌ Brak aria-describedby dla błędów walidacji
- ❌ Brak aria-invalid=true gdy pole ma błędy
- ❌ Tooltip z role="tooltip" nie jest poprawnie powiązany z polem

### src/pages/SearchPage/components/SearchForm.tsx

- ❌ Brak aria-live na kontenerze formularza dla dynamicznych zmian
- ❌ Brak aria-describedby dla komunikatu walidacji

### src/pages/BooksPage/components/FilterField.tsx

- ❌ Brak aria-label lub aria-labelledby dla pola filtrowania
- ❌ Brak aria-describedby dla instrukcji filtrowania

## PART 3: Components - Buttons & Icons

### src/pages/BooksPage/components/buttons/RoundIconButton.tsx

- ✅ aria-label z factory
- ❌ Brak aria-disabled na przycisku gdy isDisabled=true

### src/utils/buttonsFactory.ts

- ✅ ariaLabel zdefiniowane dla wszystkich przycisków
- ❌ Brak spolszczenia/tłumaczenia aria-label (tylko angielskie klucze)

### src/components/Button.tsx

- ❌ Brak aria-disabled na przycisku gdy disabled=true

## PART 4: Tables

### src/pages/BooksPage/BooksPage.tsx

- ✅ aria-label="Table of Books" na table
- ❌ Brak aria-live dla aktualizacji tabeli

### src/pages/BooksPage/components/BooksTableHeader.tsx

- ✅ role="columnheader" na th
- ❌ Brak aria-sort na nagłówkach kolumn
- ❌ Brak aria-label na Tooltip
- ❌ onClick na <tr> bez roli lub aria-label

### src/pages/BooksPage/components/BooksTableBody.tsx

- ❌ Brak aria-rowcount lub aria-rowindex na wierszach

### src/pages/BooksPage/components/TableCellWithButtons.tsx

- ✅ role="group" i aria-label na td
- ❌ Brak aria-describedby dla tooltipów

## PART 5: Details Page

### src/pages/DetailsPage/components/Details.tsx

- ✅ aria-label na article
- ❌ Brak aria-live dla dynamicznych zmian
- ❌ Brak aria-describedby dla przycisków akcji

### src/pages/DetailsPage/components/authors.tsx

- ❌ Brak aria-labelledby dla <ul> (powinien wskazywać na id="authors")
- ❌ Brak aria-label na liście autorów

### src/pages/DetailsPage/components/categories.tsx

- ✅ aria-labelledby na ul
- ❌ Brak aria-label na liście kategorii

### src/pages/DetailsPage/components/ISBN.tsx

- ✅ aria-labelledby na ul
- ❌ Brak aria-label na liście ISBN

### src/pages/DetailsPage/components/cover.tsx

- ✅ alt na img
- ❌ Brak aria-label dla obrazka okładki

## PART 6: Loading States

### src/components/LoadingIndicator/LoadingIndicator.tsx

- ❌ Brak role="status" lub aria-live na wskaźniku ładowania
- ❌ Brak aria-label dla wskaźnika ładowania

### src/components/LogoFactory/HiddenH1.tsx

- ✅ Semantyczny h1
- ❌ Brak aria-hidden na header (jeśli ukryty wizualnie)

## PART 7: Modals

### src/pages/BooksPage/components/RemoveBookModal.tsx

- ✅ role="dialog" na Modal
- ✅ aria-label na Modal
- ❌ Brak aria-modal="true"
- ❌ Brak aria-labelledby lub aria-describedby dla treści modalu

## PART 8: General Issues

### Wszystkie komponenty z onClick na div/span

- ❌ src/pages/LandingPage.tsx - div z onClick bez role="button"
- ❌ src/components/ErrorMessage.tsx - PageContainer z onClick bez roli

### Brak globalnych landmarków

- ❌ Brak role="navigation" na NavigationContainer (choć używa <nav>)
- ❌ Brak role="search" na formularzu wyszukiwania

## PART 9: Missing ARIA Patterns

### Formularze

- ❌ Brak aria-required dla pól wymaganych
- ❌ Brak aria-errormessage dla błędów walidacji

### Stantery

- ❌ Brak aria-pressed dla przełączników (FiltersVisibilityToggler)

### Progres

- ❌ Brak aria-valuenow, aria-valuemin, aria-valuemax dla wskaźnika ładowania

## SUMMARY

**Krytyczne braki (WCAG 4.1.1, 4.1.2, 4.1.3):**

1. Brak aria-live dla dynamicznych komunikatów
2. Brak aria-expanded/aria-controls dla elementami rozwijanymi
3. Brak aria-invalid/aria-describedby dla formularzy
4. Brak aria-sort dla sortowania tabeli
5. Brak aria-current dla nawigacji
6. Niepoprawne role na interaktywnych elementach (div ze onClick)

**Rekomendowane poprawki:**

1. Dodać aria-live="polite" lub "assertive" dla komunikatów błędów i ładowania
2. Dodać aria-expanded i aria-controls dla FiltersVisibilityToggler i ValidationAlert
3. Dodać aria-invalid i aria-describedby dla pól formularza z błędami
4. Dodać aria-sort dla nagłówków kolumn tabeli
5. Dodać aria-current="page" dla aktywnych elementów nawigacji
6. div z onClick dodać role="button" i tabIndex={0}
7. Dodać aria-modal="true" dla modalu
8. Przetłumaczyć aria-label na polski lub angielski (依 locale)

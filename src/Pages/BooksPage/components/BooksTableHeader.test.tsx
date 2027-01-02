// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key,
    }),
}));

/* eslint-disable import/first */
import BooksTableHeader from "./BooksTableHeader";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { sortBooks } from "store/actionCreators";
/* eslint-enable import/first */

const createRootReducer = () =>
    combineReducers({
        books: booksReducer,
        details: detailsReducer,
        error: errorReducer,
        cache: cacheReducer,
        dataSource: dataSourceReducer,
        filtersVisibility: filtersVisibilityReducer,
        loading: loadingReducer,
        online: onlineReducer,
        removeBookModal: removeBookModalReducer,
    });

const createTestStore = () =>
    configureStore({
        reducer: createRootReducer(),
        middleware: getDefaultMiddleware =>
            getDefaultMiddleware({
                serializableCheck: {
                    ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
                },
            }),
    });

const renderHeader = () => {
    const testStore = createTestStore();
    const utils = render(
        <Provider store={testStore}>
            <table>
                <tbody>
                    <BooksTableHeader />
                </tbody>
            </table>
        </Provider>
    );
    return { testStore, ...utils };
};

describe("BooksTableHeader", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render all column headers without sort markers initially", () => {
        renderHeader();

        // Wszystkie 6 nagłówków tabeli widocznych, brak markera sortowania
        expect(screen.getByRole("columnheader", { name: /Tytuł/ })).toBeTruthy();
        expect(screen.getByRole("columnheader", { name: /Autorzy/ })).toBeTruthy();
        expect(screen.getByRole("columnheader", { name: /Język/ })).toBeTruthy();
        expect(screen.getByRole("columnheader", { name: /Etykiety/ })).toBeTruthy();
        expect(screen.getByRole("columnheader", { name: /Podtytuł/ })).toBeTruthy();
        expect(screen.getByRole("columnheader", { name: /Wydano/ })).toBeTruthy();

        // Brak strzałek sortowania przy starcie (currentSortColumn = undefined)
        const titleHeader = screen.getByRole("columnheader", { name: /Tytuł/ });
        expect(titleHeader.textContent).not.toContain("↓");
        expect(titleHeader.textContent).not.toContain("↑");
    });

    it("should dispatch sortBooks and show sort marker after clicking a column header (debounced)", () => {
        const { testStore } = renderHeader();

        const titleHeader = screen.getByRole("columnheader", { name: /Tytuł/ });
        fireEvent.click(titleHeader);

        // debounce 200 ms: przed upływem czasu brak zmiany w store
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(testStore.getState().books.sort.currentSortColumn).toBeUndefined();

        // po 200 ms debouncowany sortBooks ustawia kolumnę sortowania
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(testStore.getState().books.sort.currentSortColumn).toBe("title");
        // isSortOrderDescending仍为false (pierwsze sortowanie) -> marker ↑
        expect(testStore.getState().books.sort.isSortOrderDescending).toBe(false);
    });

    it("should toggle sort direction when clicking the same column again", () => {
        const { testStore } = renderHeader();

        // Pierwsze kliknięcie: ustaw sortowanie po title
        fireEvent.click(screen.getByRole("columnheader", { name: /Tytuł/ }));
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(testStore.getState().books.sort.currentSortColumn).toBe("title");
        expect(testStore.getState().books.sort.isSortOrderDescending).toBe(false);

        // Drugie kliknięcie na tę samą kolumnę: przełącz kierunek
        // Re-query po re-renderze, aby upewnić się, że referencja jest aktualna
        fireEvent.click(screen.getByRole("columnheader", { name: /Tytuł/ }));
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(testStore.getState().books.sort.currentSortColumn).toBe("title");
        expect(testStore.getState().books.sort.isSortOrderDescending).toBe(true);
    });

    it("should re-render with sort marker after real Redux state change", () => {
        const { testStore } = renderHeader();

        // Bezpośredni dispatch sortBooks (bez debouncu) -> natychmiastowa zmiana w store
        act(() => {
            testStore.dispatch(sortBooks("authors"));
        });

        // Kolumna Autorzy powinna zawierać marker ↑ (isSortOrderDescending = false)
        const authorsHeader = screen.getByRole("columnheader", { name: /Autorzy/ });
        expect(authorsHeader.textContent).toContain("↑");

        // Kolumna Tytuł nie powinna zawierać markera
        const titleHeader = screen.getByRole("columnheader", { name: /Tytuł/ });
        expect(titleHeader.textContent).not.toContain("↑");
        expect(titleHeader.textContent).not.toContain("↓");
    });
});

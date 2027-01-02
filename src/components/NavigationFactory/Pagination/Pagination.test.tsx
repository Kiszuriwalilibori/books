/*
 * Testy komponentu Pagination (connect) sprawdzają:
 * - brak renderowania przy numberOfPages === 0 (zachowanie z implementacji),
 * - przekazanie page/count z rzeczywistego store przez mapStateToProps,
 * - dispatch akcji changePage po kliknięciu konkretnej strony,
 * - odświeżenie komponentu po zmianie stanu w store (dispatch setNumberOfPages/changePage).
 *
 * Izolacja: świeży store (createTestStore) z rzeczywistymi reducerami
 * i prawdziwy Provider z react-redux. Brak mocków react-redux/reducerów/akcji.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

import Pagination from "./Pagination";
import { changePage, setNumberOfPages } from "store/actionCreators";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";

// Root reducer złożony z tych samych rzeczywistych reducerów co w AppProvider.tsx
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

// Świeży store z tą samą konfiguracją middleware co produkcyjny store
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

describe("Pagination", () => {
    let testStore: ReturnType<typeof createTestStore>;

    beforeEach(() => {
        testStore = createTestStore();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render nothing when numberOfPages is 0", () => {
        const { container } = render(
            <Provider store={testStore}>
                <Pagination />
            </Provider>
        );

        // initialState.books.numberOfPages === 0, więc komponent zwraca null
        expect(container.firstChild).toBeNull();
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });

    it("should render pagination with pages based on state from Redux store", () => {
        act(() => {
            testStore.dispatch(setNumberOfPages(5));
        });

        render(
            <Provider store={testStore}>
                <Pagination />
            </Provider>
        );

        const navigation = screen.getByRole("navigation");
        expect(navigation).toBeInTheDocument();
        // MUI Pagination renderuje przyciski dla pierwszej i ostatniej strony
        expect(screen.getByRole("button", { name: "page 1" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Go to page 5" })).toBeInTheDocument();
        // Bieżąca strona (currentPageNumber === 1) jest aktywna
        expect(screen.getByRole("button", { name: "page 1" })).toHaveAttribute("aria-current", "true");
    });

    it("should dispatch changePage and update currentPageNumber in store after clicking a page", () => {
        act(() => {
            testStore.dispatch(setNumberOfPages(5));
        });

        render(
            <Provider store={testStore}>
                <Pagination />
            </Provider>
        );

        expect(testStore.getState().books.currentPageNumber).toBe(1);

        fireEvent.click(screen.getByRole("button", { name: "Go to page 3" }));

        expect(testStore.getState().books.currentPageNumber).toBe(3);
    });

    it("should re-render with updated page when store state changes", () => {
        act(() => {
            testStore.dispatch(setNumberOfPages(5));
        });

        render(
            <Provider store={testStore}>
                <Pagination />
            </Provider>
        );

        expect(screen.getByRole("button", { name: "page 1" })).toHaveAttribute("aria-current", "true");

        // Zmiana stanu w store (nowa strona) musi odświeżyć komponent
        act(() => {
            testStore.dispatch(changePage(4));
        });

        const page1Button = screen.getByRole("button", { name: "Go to page 1" });
        const page4Button = screen.getByRole("button", { name: "page 4" });
        expect(page1Button).not.toHaveAttribute("aria-current", "true");
        expect(page4Button).toHaveAttribute("aria-current", "true");
    });
});

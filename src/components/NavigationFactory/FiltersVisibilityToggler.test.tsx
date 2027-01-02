/*
 * Testy komponentu FiltersVisibilityToggler (useDispatch + useSelector) sprawdzają:
 * - początkowe aria-expanded odpowiadające areFiltersVisible ze store
 *   (stan początkowy reducer to true),
 * - debounced dispatch toggleFiltersVisibility: brak zmiany stanu przed 200 ms,
 * - po 200 ms areFiltersVisible zmienia się na false i aria-expanded przyjmuje false,
 * - ponowne kliknięcie po debounce przywraca true,
 * - dwa szybkie kliknięcia: semantyka debounce (lodash) oznacza jeden dispatch,
 *   nie dwa (drugi klik resetuje licznik debouncera).
 *
 * Izolacja: świeży store (createTestStore) z rzeczywistymi reducerami
 * i prawdziwy Provider z react-redux. Fake timers Vitest dla debouncera.
 * Brak mocków react-redux/reducerów/akcji.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

import FiltersVisibilityToggler from "./FiltersVisibilityToggler";
import { toggleFiltersVisibility } from "store/actionCreators";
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

describe("FiltersVisibilityToggler", () => {
    let testStore: ReturnType<typeof createTestStore>;

    const renderToggler = () =>
        render(
            <Provider store={testStore}>
                <FiltersVisibilityToggler />
            </Provider>
        );

    const getTogglerButton = () => screen.getByRole("button", { name: "Ukryj/pokaż filtry" });

    beforeEach(() => {
        testStore = createTestStore();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render with aria-expanded matching initial areFiltersVisible state", () => {
        renderToggler();

        // Stan początkowy rzeczywistego reducer: areFiltersVisible === true
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(true);
        expect(getTogglerButton()).toHaveAttribute("aria-expanded", "true");
    });

    it("should not change Redux state before 200 ms after click (debounce)", () => {
        renderToggler();

        fireEvent.click(getTogglerButton());

        // Debounce 200 ms - przed upływem czasu store się nie zmienia
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(true);
    });

    it("should dispatch toggleFiltersVisibility after 200 ms and update aria-expanded", () => {
        renderToggler();

        fireEvent.click(getTogglerButton());

        act(() => {
            vi.advanceTimersByTime(200);
        });

        // Rzeczywisty reducer zaktualizował stan (true -> false)
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(false);
        expect(getTogglerButton()).toHaveAttribute("aria-expanded", "false");
    });

    it("should toggle back to true after a second click following the debounce", () => {
        renderToggler();

        // Pierwszy cykl: click -> 200 ms -> false
        fireEvent.click(getTogglerButton());
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(false);

        // Drugi cykl: click -> 200 ms -> true
        fireEvent.click(getTogglerButton());
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(true);
        expect(getTogglerButton()).toHaveAttribute("aria-expanded", "true");
    });

    it("should dispatch only once for two quick clicks (debounce semantics)", () => {
        renderToggler();

        // Dwa szybkie kliknięcia - debounce resetuje licznik, dispatch tylko raz
        fireEvent.click(getTogglerButton());
        fireEvent.click(getTogglerButton());

        act(() => {
            vi.advanceTimersByTime(200);
        });

        // Jeden dispatch toggleFiltersVisibility => stan zmienia się jednokrotnie (true -> false)
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(false);

        // Gdyby były dwa dispatch'e, stan wróciłby do wartości początkowej (true)
        expect(testStore.getState().filtersVisibility.areFiltersVisible).not.toBe(true);
    });

    it("should reflect store state changes dispatched directly (realistic useSelector binding)", () => {
        renderToggler();

        expect(getTogglerButton()).toHaveAttribute("aria-expanded", "true");

        // Bezpośredni dispatch akcji - useSelector musi odświeżyć aria-expanded
        act(() => {
            testStore.dispatch(toggleFiltersVisibility());
        });

        expect(getTogglerButton()).toHaveAttribute("aria-expanded", "false");
    });
});

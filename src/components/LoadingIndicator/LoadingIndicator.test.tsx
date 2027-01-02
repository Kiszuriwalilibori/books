/*
 * Testy komponentu LoadingIndicator (connect) sprawdzają:
 * - brak renderowania przy isLoading === false,
 * - opóźnione pojawienie się wskaźnika: brak przed upływem 1000 ms
 *   (useDelayedCondition opóźnia render o 1000 ms),
 * - widoczność po upływie 1000 ms (role="progressbar" z MUI CircularProgress),
 * - przejście ze stanu false do true przez rzeczywisty dispatch setIsLoading.
 *
 * Uwaga: wskaźnik renderowany jest przez useDelayedCondition (opóźnienie 1000 ms),
 * dlatego testy używają fake timers. Test znikania wskaźnika po duration nie został
 * dodany - wymagałby niestabilnych, arbitralnych opóźnień.
 *
 * Izolacja: świeży store (createTestStore) z rzeczywistymi reducerami
 * i prawdziwy Provider z react-redux. Brak mocków react-redux/reducerów/akcji.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

import LoadingIndicator from "./LoadingIndicator";
import { setIsLoading } from "store/actionCreators";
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

describe("LoadingIndicator", () => {
    let testStore: ReturnType<typeof createTestStore>;

    beforeEach(() => {
        testStore = createTestStore();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should not render the indicator when isLoading is false", () => {
        render(
            <Provider store={testStore}>
                <LoadingIndicator />
            </Provider>
        );

        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });

    it("should not render the indicator before 1000 ms elapsed when isLoading is true", () => {
        // Wstępne ustawienie isLoading w store przed renderem
        act(() => {
            testStore.dispatch(setIsLoading(true));
        });

        render(
            <Provider store={testStore}>
                <LoadingIndicator />
            </Provider>
        );

        // useDelayedCondition opóźnia render o 1000 ms - przed tym czasem brak wskaźnika
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(999);
        });
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });

    it("should render the indicator after 1000 ms elapsed when isLoading is true", () => {
        act(() => {
            testStore.dispatch(setIsLoading(true));
        });

        render(
            <Provider store={testStore}>
                <LoadingIndicator />
            </Provider>
        );

        act(() => {
            vi.advanceTimersByTime(1000);
        });

        expect(screen.getByRole("progressbar")).toBeInTheDocument();
    });

    it("should render the indicator after transitioning from false to true via real dispatch", () => {
        render(
            <Provider store={testStore}>
                <LoadingIndicator />
            </Provider>
        );

        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

        // Rzeczywisty dispatch akcji Redux zmienia gałąź loading w store
        act(() => {
            testStore.dispatch(setIsLoading(true));
        });

        // Po transition wskaźnik wciąż nie jest widoczny od razu (opóźnienie 1000 ms)
        act(() => {
            vi.advanceTimersByTime(500);
        });
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(500);
        });
        expect(screen.getByRole("progressbar")).toBeInTheDocument();
    });
});

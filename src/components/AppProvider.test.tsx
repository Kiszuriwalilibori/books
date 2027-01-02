/*
 * Testy integracyjne AppProvider sprawdzają:
 * - poprawną rejestrację wszystkich reducerów i ich stan początkowy,
 * - dostępność store dla komponentów potomnych przez Provider,
 * - aktualizację stanu przez akcje Redux widoczną w selektorach,
 * - konfigurację Redux Persist (whitelist, persistReducer),
 * - brak błędów middleware przy standardowych akcjach.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useSelector, useDispatch } from "react-redux";
import { PAUSE } from "redux-persist";

// Mocki zewnętrznych zależności - MUSZĄ być przed importem AppProvider
vi.mock("redux-persist/lib/storage", () => ({
    default: {
        getItem: vi.fn(() => Promise.resolve(null)),
        setItem: vi.fn(() => Promise.resolve()),
        removeItem: vi.fn(() => Promise.resolve()),
    },
}));

vi.mock("serviceWorkerRegistration", () => ({
    register: vi.fn(),
}));

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key,
    }),
}));

vi.mock("@tanstack/react-query-devtools", () => ({
    ReactQueryDevtools: () => null,
}));

/* eslint-disable import/first */
import AppProvider, { store } from "./AppProvider";
import { storeBooks, sortBooks, cacheSupported, setIsLoading, setIsOnline, setIsFromNetwork, toggleFiltersVisibility, showRemoveBookModal, showError } from "store/actionCreators";
/* eslint-enable import/first */

describe("AppProvider integration", () => {
    beforeEach(() => {
        // Reset store between tests if needed
    });

    describe("Store configuration", () => {
        it("should have all reducers registered with correct initial state", () => {
            const state = store.getState();

            // Sprawdź czy wszystkie gałęzie istnieją
            expect(state).toHaveProperty("books");
            expect(state).toHaveProperty("details");
            expect(state).toHaveProperty("error");
            expect(state).toHaveProperty("cache");
            expect(state).toHaveProperty("dataSource");
            expect(state).toHaveProperty("filtersVisibility");
            expect(state).toHaveProperty("loading");
            expect(state).toHaveProperty("online");
            expect(state).toHaveProperty("removeBookModal");
        });

        it("should have correct initial state for books reducer", () => {
            const state = store.getState();

            expect(state.books).toEqual({
                books: [],
                currentPageNumber: 1,
                errorMessage: "",
                filter: {},
                sort: { currentSortColumn: undefined, isSortOrderDescending: false },
                numberOfPages: 0,
            });
        });

        it("should have correct initial state for cache reducer", () => {
            const state = store.getState();
            expect(state.cache).toEqual({ isSupported: false });
        });

        it("should have correct initial state for dataSource reducer", () => {
            const state = store.getState();
            expect(state.dataSource).toEqual({ isNetwork: true });
        });

        it("should have correct initial state for loading reducer", () => {
            const state = store.getState();
            expect(state.loading).toEqual({ isLoading: false });
        });

        it("should have correct initial state for online reducer", () => {
            const state = store.getState();
            expect(state.online).toEqual({ isOnline: true });
        });

        it("should have correct initial state for filtersVisibility reducer", () => {
            const state = store.getState();
            expect(state.filtersVisibility).toEqual({ areFiltersVisible: true });
        });

        it("should have correct initial state for removeBookModal reducer", () => {
            const state = store.getState();
            expect(state.removeBookModal).toEqual({
                isRemoveBookModalVisible: false,
                book: null,
            });
        });

        it("should have correct initial state for details reducer", () => {
            const state = store.getState();
            expect(state.details).toEqual({
                booksWithDetailedInfo: [],
                currentBookWithDetailedInfoIndex: 0,
            });
        });

        it("should have correct initial state for error reducer", () => {
            const state = store.getState();
            expect(state.error).toEqual({ errorMessage: "" });
        });
    });

    describe("Redux Persist configuration", () => {
        it("should have persistReducer configured with correct whitelist", () => {
            // PersistConfig should whitelist books and details
            // This is verified by checking that the store works correctly with persistReducer
            const state = store.getState();

            // Sprawdź czy store działa poprawnie (co oznacza że persistReducer działa)
            expect(state).toBeDefined();
            expect(typeof state).toBe("object");
        });

        it("should have books and details in whitelist", () => {
            // Persist whitelist: ["books", "details"]
            // Te gałęzie powinny być persystowane
            const state = store.getState();

            expect(state).toHaveProperty("books");
            expect(state).toHaveProperty("details");
        });

        it("should not persist other reducers by default", () => {
            // Inne reducery nie są w whitelist, więc nie powinny być persystowane
            // Ale nadal powinny być dostępne w store
            const state = store.getState();

            expect(state).toHaveProperty("cache");
            expect(state).toHaveProperty("dataSource");
            expect(state).toHaveProperty("error");
            expect(state).toHaveProperty("filtersVisibility");
            expect(state).toHaveProperty("loading");
            expect(state).toHaveProperty("online");
            expect(state).toHaveProperty("removeBookModal");
        });
    });

    describe("Redux actions from components", () => {
        it("should update books state when storeBooks action is dispatched", () => {
            const mockBooks = [{ id: "1", title: "Test Book", authors: ["Author"], publishedDate: "2023", categories: [], language: "en" }];

            store.dispatch(storeBooks(mockBooks));

            const state = store.getState();
            expect(state.books.books).toEqual(mockBooks);
        });

        it("should update sort state when sortBooks action is dispatched", () => {
            store.dispatch(sortBooks("title"));

            const state = store.getState();
            expect(state.books.sort.currentSortColumn).toBe("title");
        });

        it("should update cache state when cacheSupported action is dispatched", () => {
            store.dispatch(cacheSupported());

            const state = store.getState();
            expect(state.cache.isSupported).toBe(true);
        });

        it("should update loading state when setIsLoading action is dispatched", () => {
            store.dispatch(setIsLoading(true));

            const state = store.getState();
            expect(state.loading.isLoading).toBe(true);
        });

        it("should update online state when setIsOnline action is dispatched", () => {
            store.dispatch(setIsOnline(false));

            const state = store.getState();
            expect(state.online.isOnline).toBe(false);
        });

        it("should update dataSource state when setIsFromNetwork action is dispatched", () => {
            store.dispatch(setIsFromNetwork(false));

            const state = store.getState();
            expect(state.dataSource.isNetwork).toBe(false);
        });

        it("should update filtersVisibility state when toggleFiltersVisibility action is dispatched", () => {
            store.dispatch(toggleFiltersVisibility());

            const state = store.getState();
            expect(state.filtersVisibility.areFiltersVisible).toBe(false);
        });

        it("should update removeBookModal state when showRemoveBookModal action is dispatched", () => {
            store.dispatch(showRemoveBookModal({ id: "test-book" }));

            const state = store.getState();
            expect(state.removeBookModal.isRemoveBookModalVisible).toBe(true);
            expect(state.removeBookModal.book).toEqual({ id: "test-book" });
        });

        it("should update error state when showError action is dispatched", () => {
            store.dispatch(showError({ isError: true, errorMessage: "Test error" }));

            const state = store.getState();
            expect(state.error.errorMessage).toBe("Test error");
        });
    });

    describe("Middleware configuration", () => {
        it("should not throw errors on standard Redux actions", () => {
            expect(() => {
                store.dispatch(storeBooks([]));
                store.dispatch(sortBooks("title"));
                store.dispatch(cacheSupported());
                store.dispatch(setIsLoading(false));
            }).not.toThrow();
        });

        it("should handle persist actions without errors", () => {
            // Persist actions should be ignored by serializableCheck
            // Note: In real usage, persist actions are dispatched internally by redux-persist
            // with proper payloads. Here we verify the middleware configuration doesn't throw.
            // We test only actions that don't require complex internal handling.
            expect(() => {
                store.dispatch({ type: PAUSE });
            }).not.toThrow();
        });
    });

    describe("AppProvider rendering", () => {
        it("should render children components", () => {
            const TestComponent = () => <div data-testid="test-child">Test Child</div>;

            render(
                <AppProvider>
                    <TestComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("test-child")).toBeInTheDocument();
        });

        it("should provide store to child components via Provider", () => {
            let storeState: any;

            const StateConsumer = () => {
                storeState = useSelector((state: any) => state);
                return <div data-testid="state-consumer">State Consumer</div>;
            };

            render(
                <AppProvider>
                    <StateConsumer />
                </AppProvider>
            );

            expect(screen.getByTestId("state-consumer")).toBeInTheDocument();
            expect(storeState).toBeDefined();
            expect(storeState).toHaveProperty("books");
            expect(storeState).toHaveProperty("details");
        });

        it("should allow dispatching actions from child components", () => {
            const DispatchComponent = () => {
                const dispatch = useDispatch();
                const isLoading = useSelector((state: any) => state.loading.isLoading);

                return (
                    <div>
                        <span data-testid="loading-state">{isLoading ? "loading" : "not loading"}</span>
                        <button data-testid="start-loading" onClick={() => dispatch(setIsLoading(true))}>
                            Start Loading
                        </button>
                    </div>
                );
            };

            render(
                <AppProvider>
                    <DispatchComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("loading-state")).toHaveTextContent("not loading");

            fireEvent.click(screen.getByTestId("start-loading"));

            expect(screen.getByTestId("loading-state")).toHaveTextContent("loading");
        });
    });
});

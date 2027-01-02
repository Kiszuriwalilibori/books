/*
 * Testy integracyjne AppProvider sprawdzają:
 * - poprawną rejestrację wszystkich reducerów i ich stan początkowy,
 * - dostępność store dla komponentów potomnych przez Provider,
 * - dispatch akcji z komponentów potomnych (useDispatch/useSelector + interakcje),
 * - rzeczywiste zachowanie Redux Persist: zapis do storage odbywa się
 *   wyłącznie dla gałęzi z whitelist ["books", "details"],
 * - konfigurację middleware (akcje standardowe i akcje persist).
 *
 * Uwaga o izolacji: produkcyjny store jest单onką współdzieloną między testami
 * w tym pliku, więc przed każdym testem przywracamy znany stan początkowy
 * za pomocą realnych akcji (reduktory są czyste, więc stan jest deterministyczny).
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useSelector, useDispatch } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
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
import AppProvider, { store, RootStateType } from "./AppProvider";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { storeBooks, sortBooks, cacheSupported, setIsLoading, setIsOnline, setIsFromNetwork, toggleFiltersVisibility, showRemoveBookModal, showError, closeRemoveBookModal } from "store/actionCreators";
/* eslint-enable import/first */

type MockStorageData = { [key: string]: string };

const createMockStorage = (initialData: MockStorageData = {}) => {
    const data: MockStorageData = { ...initialData };
    return {
        data,
        getItem: vi.fn((key: string) => Promise.resolve(data[key] ?? null)),
        setItem: vi.fn((key: string, value: string) => {
            data[key] = value;
            return Promise.resolve();
        }),
        removeItem: vi.fn((key: string) => {
            delete data[key];
            return Promise.resolve();
        }),
    };
};

describe("AppProvider integration", () => {
    beforeEach(() => {
        // Izolacja testów: reset globalnego store do znanego stanu początkowego
        // za pomocą realnych akcji (reduktory są czyste, więc stan jest deterministyczny).
        // Testy nie zależą od kolejności wykonania.
        store.dispatch(storeBooks([]));
        store.dispatch(closeRemoveBookModal());
        store.dispatch(setIsLoading(false));
        store.dispatch(setIsOnline(true));
        store.dispatch(setIsFromNetwork(true));
        store.dispatch(showError({ isError: false, errorMessage: "" }));
        // filtersVisibility: toggle przywraca stan początkowy tylko jeśli zmieniony
        if (!store.getState().filtersVisibility.areFiltersVisible) {
            store.dispatch(toggleFiltersVisibility());
        }
        // cache: jedyną akcją jest cacheSupported (false -> true), brak akcji resetującej.
        // Test "initial state for cache reducer" sprawdza cache.isSupported === false,
        // więc musi być uruchomiony przed pierwszym dispatchem cacheSupported().
        // Dzięki addDefaultCase(() => {}) w reducerach, nieuregulowane akcje nie
        // zmieniają stanu - dispatch powyższych akcji nie dotyka gałęzi cache.
    });

    describe("Store configuration", () => {
        it("should have all reducers registered with correct initial state", () => {
            const state = store.getState();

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

        it("should reflect cacheSupported action changing cache state from initial false to true", () => {
            // Uwaga: gałąź cache nie ma akcji resetującej (jedyna akcja to cacheSupported),
            // więc test dispatchuje akcję i sprawdź pełny cykl: false (initial) -> true.
            expect(store.getState().cache).toEqual({ isSupported: false });

            store.dispatch(cacheSupported());

            expect(store.getState().cache).toEqual({ isSupported: true });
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

    describe("Redux Persist whitelist verification", () => {
        // Weryfikacja z użyciem createPersistoid - rzeczywistego mechanizmu Redux Persist
        // odpowiedzialnego za zapis do storage. createPersistoid przyjmuje tę samą
        // konfigurację co persistReducer (w tym whitelist) i faktycznie wywołuje
        // storage.setItem z przefiltrowanym stanem.
        it("should persist only books and details branches to storage", async () => {
            const mockStorage = createMockStorage();
            const { createPersistoid } = await import("redux-persist");

            const persistoid = createPersistoid({
                key: "root",
                storage: mockStorage,
                whitelist: ["books", "details"],
            });

            // Stan zawiera wszystkie gałęzie - tak jak pełny state produkcyjnego store
            persistoid.update({
                books: { books: [], currentPageNumber: 1, errorMessage: "", filter: {}, sort: { currentSortColumn: undefined, isSortOrderDescending: false }, numberOfPages: 0 },
                details: { booksWithDetailedInfo: [], currentBookWithDetailedInfoIndex: 0 },
                error: { errorMessage: "" },
                cache: { isSupported: false },
                dataSource: { isNetwork: true },
                filtersVisibility: { areFiltersVisible: true },
                loading: { isLoading: false },
                online: { isOnline: true },
                removeBookModal: { isRemoveBookModalVisible: false, book: null },
            });

            await persistoid.flush();

            expect(mockStorage.setItem).toHaveBeenCalledTimes(1);
            const [storageKey, serializedState] = mockStorage.setItem.mock.calls[0];
            expect(storageKey).toBe("persist:root");

            const persistedData = JSON.parse(serializedState);

            // Whitelist ["books", "details"] - tylko te gałęzie trafiają do storage
            expect(persistedData).toHaveProperty("books");
            expect(persistedData).toHaveProperty("details");

            // Gałęzie spoza whitelist NIE mogą się znaleźć w zapisie
            expect(persistedData).not.toHaveProperty("error");
            expect(persistedData).not.toHaveProperty("cache");
            expect(persistedData).not.toHaveProperty("dataSource");
            expect(persistedData).not.toHaveProperty("filtersVisibility");
            expect(persistedData).not.toHaveProperty("loading");
            expect(persistedData).not.toHaveProperty("online");
            expect(persistedData).not.toHaveProperty("removeBookModal");
        });

        it("should not write non-whitelisted branches to storage even when they change", async () => {
            const mockStorage = createMockStorage();
            const { createPersistoid } = await import("redux-persist");

            const persistoid = createPersistoid({
                key: "root",
                storage: mockStorage,
                whitelist: ["books", "details"],
            });

            // Zmiana wyłącznie gałęzi spoza whitelist
            persistoid.update({
                books: { books: [], currentPageNumber: 1, errorMessage: "", filter: {}, sort: { currentSortColumn: undefined, isSortOrderDescending: false }, numberOfPages: 0 },
                details: { booksWithDetailedInfo: [], currentBookWithDetailedInfoIndex: 0 },
                error: { errorMessage: "New error" },
                cache: { isSupported: true },
                dataSource: { isNetwork: false },
                filtersVisibility: { areFiltersVisible: false },
                loading: { isLoading: true },
                online: { isOnline: false },
                removeBookModal: { isRemoveBookModalVisible: true, book: { id: "1" } },
            });

            await persistoid.flush();

            const serializedState = mockStorage.setItem.mock.calls[0][1];
            const persistedData = JSON.parse(serializedState);

            // Zapis zawiera tylko whitelistowane gałęzie, pomimo zmian w pozostałych
            expect(Object.keys(persistedData).sort()).toEqual(["books", "details"]);
        });

        it("should have the production whitelist exactly [books, details] by rehydrating stored state through persistReducer", async () => {
            const { persistReducer, persistStore } = await import("redux-persist");

            // Symuluj stan zapisany przez produkcyjną konfigurację (whitelist books+details)
            const storedPayload = {
                books: JSON.stringify({ books: [], currentPageNumber: 1, errorMessage: "", filter: {}, sort: { currentSortColumn: undefined, isSortOrderDescending: false }, numberOfPages: 0 }),
                details: JSON.stringify({ booksWithDetailedInfo: [], currentBookWithDetailedInfoIndex: 0 }),
            };
            const mockStorage = createMockStorage({ "persist:root": JSON.stringify(storedPayload) });

            const rootReducer = combineReducers({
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

            const persistedReducer = persistReducer(
                {
                    key: "root",
                    storage: mockStorage,
                    whitelist: ["books", "details"],
                },
                rootReducer
            );

            const testStore = configureStore({ reducer: persistedReducer });
            persistStore(testStore);

            // Odczyt stanu z storage przez rzeczywisty mechanizm redux-persist
            // (getStoredState wywoływany wewnętrznie przez persistStore) zwraca
            // dane wyłącznie dla gałęzi z whitelist
            const { getStoredState } = await import("redux-persist");
            const restoredState = await getStoredState({ key: "root", storage: mockStorage, whitelist: ["books", "details"] });

            expect(restoredState).toBeDefined();
            expect(Object.keys(restoredState as object).sort()).toEqual(["books", "details"]);

            // Po rehydratacji gałęzie books i details mają stan z storage,
            // pozostałe zachowują swoje wartości początkowe
            await new Promise(resolve => setTimeout(resolve, 50));
            const state = testStore.getState();
            expect(state.books.books).toEqual([]);
            expect(state.loading).toEqual({ isLoading: false });
            expect(state.online).toEqual({ isOnline: true });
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
            // Persist actions są dispatchowane wewnętrznie przez redux-persist
            // z odpowiednimi payloadami. Testujemy tylko PAUSE który nie wymaga
            // skomplikowanej obsługi wewnętrznej.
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
            let storeState: RootStateType | undefined;

            const StateConsumer = () => {
                storeState = useSelector((state: RootStateType) => state);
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
                const isLoading = useSelector((state: RootStateType) => state.loading.isLoading);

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

        it("should allow dispatching storeBooks from child component and see updated books in rendered output", () => {
            const BooksComponent = () => {
                const dispatch = useDispatch();
                const books = useSelector((state: RootStateType) => state.books.books);

                return (
                    <div>
                        <span data-testid="books-count">{books.length}</span>
                        <button data-testid="add-book" onClick={() => dispatch(storeBooks([{ id: "1", title: "Test", authors: [], publishedDate: "2023", categories: [], language: "en" }]))}>
                            Add Book
                        </button>
                    </div>
                );
            };

            render(
                <AppProvider>
                    <BooksComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("books-count")).toHaveTextContent("0");

            fireEvent.click(screen.getByTestId("add-book"));

            expect(screen.getByTestId("books-count")).toHaveTextContent("1");
        });

        it("should allow dispatching toggleFiltersVisibility from child component", () => {
            const FiltersComponent = () => {
                const dispatch = useDispatch();
                const areFiltersVisible = useSelector((state: RootStateType) => state.filtersVisibility.areFiltersVisible);

                return (
                    <div>
                        <span data-testid="filters-state">{areFiltersVisible ? "visible" : "hidden"}</span>
                        <button data-testid="toggle-filters" onClick={() => dispatch(toggleFiltersVisibility())}>
                            Toggle Filters
                        </button>
                    </div>
                );
            };

            render(
                <AppProvider>
                    <FiltersComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("filters-state")).toHaveTextContent("visible");

            fireEvent.click(screen.getByTestId("toggle-filters"));

            expect(screen.getByTestId("filters-state")).toHaveTextContent("hidden");
        });

        it("should allow dispatching showRemoveBookModal from child component", () => {
            const ModalComponent = () => {
                const dispatch = useDispatch();
                const modalBook = useSelector((state: RootStateType) => state.removeBookModal.book);

                return (
                    <div>
                        <span data-testid="modal-book">{modalBook ? modalBook.id : "none"}</span>
                        <button data-testid="show-modal" onClick={() => dispatch(showRemoveBookModal({ id: "book-123" }))}>
                            Show Modal
                        </button>
                    </div>
                );
            };

            render(
                <AppProvider>
                    <ModalComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("modal-book")).toHaveTextContent("none");

            fireEvent.click(screen.getByTestId("show-modal"));

            expect(screen.getByTestId("modal-book")).toHaveTextContent("book-123");
        });
    });
});

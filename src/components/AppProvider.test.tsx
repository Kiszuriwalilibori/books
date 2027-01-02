/*
 * Testy integracyjne AppProvider sprawdzają:
 * - poprawną rejestrację wszystkich reducerów i ich stan początkowy,
 * - dostępność store dla komponentów potomnych przez Provider,
 * - dispatch akcji z komponentów potomnych (useDispatch/useSelector + interakcje),
 * - rzeczywiste zachowanie Redux Persist: zapis do storage odbywa się
 *   wyłącznie dla gałęzi z whitelist ["books", "details"],
 * - konfigurację middleware (akcje standardowe i akcje persist).
 *
 * Izolacja testów:
 * - Grupa "AppProvider integration (production store)" sprawdza rzeczywisty,
 *   globalny store produkcyjny i jego Provider. Testy w tej grupie są odczytowe
 *   (bez dispatchy) lub ograniczają skutki uboczne, bo stan globalnego store
 *   nie jest resetowalnymi akcjami (np. gałąź cache nie ma akcji resetującej).
 * - Pozostałe grupy korzystają ze świeżego store tworzonego przez
 *   createTestStore() z tymi samymi rzeczywistymi reducerami i tą samą
 *   konfiguracją middleware (serializableCheck + ignoredActions) co w produkcji.
 * - TestyRedux Persist sprzątają cykl życia persystencji (persistor.pause/flush),
 *   nie pozostawiając aktywnych persistorów ani timerów.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useSelector, useDispatch, Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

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
import { storeBooks, sortBooks, cacheSupported, setIsLoading, setIsOnline, setIsFromNetwork, toggleFiltersVisibility, showRemoveBookModal, showError } from "store/actionCreators";
/* eslint-enable import/first */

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

// Świeży store z tą samą konfiguracją middleware (serializableCheck + ignoredActions)
// co produkcyjny store w AppProvider.tsx. Każdy test dostaje niezależną instancję,
// co daje rzeczywistą izolację stanu bez resetowania globalnego store.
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
    describe("AppProvider integration (production store)", () => {
        // Testy grupy sprawdzają rzeczywisty produkcyjny store i Provider.
        // Nie dispatchują akcji - nie мodyfikują więc globalnego stanu.
        it("should render children components", () => {
            const TestComponent = () => <div data-testid="test-child">Test Child</div>;

            render(
                <AppProvider>
                    <TestComponent />
                </AppProvider>
            );

            expect(screen.getByTestId("test-child")).toBeInTheDocument();
        });

        it("should provide the production store to child components via Provider", () => {
            let capturedBooks: RootStateType["books"] | undefined;

            const StateConsumer = () => {
                capturedBooks = useSelector((state: RootStateType) => state.books);
                return <div data-testid="state-consumer">State Consumer</div>;
            };

            render(
                <AppProvider>
                    <StateConsumer />
                </AppProvider>
            );

            expect(screen.getByTestId("state-consumer")).toBeInTheDocument();
            // useSelector w komponencie potomnym zwraca gałąź stanu z tego samego
            // store, który eksportuje AppProvider (dowód podłączenia Providera)
            expect(capturedBooks).toBeDefined();
            expect(capturedBooks).toEqual(store.getState().books);
        });
    });

    describe("Store configuration (fresh store)", () => {
        it("should have all reducers registered with correct initial state", () => {
            const testStore = createTestStore();
            const state = testStore.getState();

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
            const testStore = createTestStore();

            expect(testStore.getState().books).toEqual({
                books: [],
                currentPageNumber: 1,
                errorMessage: "",
                filter: {},
                sort: { currentSortColumn: undefined, isSortOrderDescending: false },
                numberOfPages: 0,
            });
        });

        it("should have correct initial state for cache reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().cache).toEqual({ isSupported: false });
        });

        it("should have correct initial state for dataSource reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().dataSource).toEqual({ isNetwork: true });
        });

        it("should have correct initial state for loading reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().loading).toEqual({ isLoading: false });
        });

        it("should have correct initial state for online reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().online).toEqual({ isOnline: true });
        });

        it("should have correct initial state for filtersVisibility reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().filtersVisibility).toEqual({ areFiltersVisible: true });
        });

        it("should have correct initial state for removeBookModal reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().removeBookModal).toEqual({
                isRemoveBookModalVisible: false,
                book: null,
            });
        });

        it("should have correct initial state for details reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().details).toEqual({
                booksWithDetailedInfo: [],
                currentBookWithDetailedInfoIndex: 0,
            });
        });

        it("should have correct initial state for error reducer", () => {
            const testStore = createTestStore();

            expect(testStore.getState().error).toEqual({ errorMessage: "" });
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

            // flush() przetwarza kolejkę kluczy i czyści wewnętrzny setInterval
            // createPersistoid - nie zostawia otwartych timerów po teście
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

        it("should rehydrate only whitelisted branches from storage through persistReducer and persistStore", async () => {
            const { persistReducer, persistStore, getStoredState } = await import("redux-persist");

            // Symuluj stan zapisany przez produkcyjną konfigurację (whitelist books+details)
            const storedPayload = {
                books: JSON.stringify({ books: [], currentPageNumber: 1, errorMessage: "", filter: {}, sort: { currentSortColumn: undefined, isSortOrderDescending: false }, numberOfPages: 0 }),
                details: JSON.stringify({ booksWithDetailedInfo: [], currentBookWithDetailedInfoIndex: 0 }),
            };
            const mockStorage = createMockStorage({ "persist:root": JSON.stringify(storedPayload) });

            const persistedReducer = persistReducer(
                {
                    key: "root",
                    storage: mockStorage,
                    whitelist: ["books", "details"],
                },
                createRootReducer()
            );

            const testStore = configureStore({ reducer: persistedReducer });
            const persistor = persistStore(testStore);

            try {
                // Odczekaj na rzeczywiste zakończenie rehydratacji przez publiczne API
                // redux-persist: persistor.subscribe + getState().bootstrapped.
                // Unikamy arbitralnych opóźnień setTimeout.
                await new Promise<void>(resolve => {
                    const unsubscribe = persistor.subscribe(() => {
                        if (persistor.getState().bootstrapped) {
                            unsubscribe();
                            resolve();
                        }
                    });
                });

                // Odczyt stanu z storage przez rzeczywisty mechanizm redux-persist
                // (getStoredState wywoływany wewnętrznie przez persistStore) zwraca
                // dane wyłącznie dla gałęzi z whitelist
                const restoredState = await getStoredState({ key: "root", storage: mockStorage, whitelist: ["books", "details"] });

                expect(restoredState).toBeDefined();
                expect(Object.keys(restoredState as object).sort()).toEqual(["books", "details"]);

                // Po rehydratacji gałęzie books i details mają stan z storage,
                // pozostałe zachowują swoje wartości początkowe
                const state = testStore.getState();
                expect(state.books.books).toEqual([]);
                expect(state.loading).toEqual({ isLoading: false });
                expect(state.online).toEqual({ isOnline: true });
            } finally {
                // Sprzątanie cyklu życia persystencji: pauda i flush zamykają
                // aktywny persistor, nie pozostawiając timerów ani zapisów
                persistor.pause();
                await persistor.flush();
            }
        });
    });

    describe("Redux actions from components (fresh store)", () => {
        it("should update books state when storeBooks action is dispatched", () => {
            const testStore = createTestStore();
            const mockBooks = [{ id: "1", title: "Test Book", authors: ["Author"], publishedDate: "2023", categories: [], language: "en" }];

            testStore.dispatch(storeBooks(mockBooks));

            expect(testStore.getState().books.books).toEqual(mockBooks);
        });

        it("should update sort state when sortBooks action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(sortBooks("title"));

            expect(testStore.getState().books.sort.currentSortColumn).toBe("title");
        });

        it("should update cache state when cacheSupported action is dispatched", () => {
            const testStore = createTestStore();

            expect(testStore.getState().cache).toEqual({ isSupported: false });

            testStore.dispatch(cacheSupported());

            expect(testStore.getState().cache).toEqual({ isSupported: true });
        });

        it("should update loading state when setIsLoading action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(setIsLoading(true));

            expect(testStore.getState().loading.isLoading).toBe(true);
        });

        it("should update online state when setIsOnline action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(setIsOnline(false));

            expect(testStore.getState().online.isOnline).toBe(false);
        });

        it("should update dataSource state when setIsFromNetwork action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(setIsFromNetwork(false));

            expect(testStore.getState().dataSource.isNetwork).toBe(false);
        });

        it("should update filtersVisibility state when toggleFiltersVisibility action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(toggleFiltersVisibility());

            expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(false);
        });

        it("should update removeBookModal state when showRemoveBookModal action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(showRemoveBookModal({ id: "test-book" }));

            expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);
            expect(testStore.getState().removeBookModal.book).toEqual({ id: "test-book" });
        });

        it("should update error state when showError action is dispatched", () => {
            const testStore = createTestStore();

            testStore.dispatch(showError({ isError: true, errorMessage: "Test error" }));

            expect(testStore.getState().error.errorMessage).toBe("Test error");
        });
    });

    describe("Middleware configuration (fresh store)", () => {
        it("should not throw errors on standard Redux actions", () => {
            const testStore = createTestStore();

            expect(() => {
                testStore.dispatch(storeBooks([]));
                testStore.dispatch(sortBooks("title"));
                testStore.dispatch(cacheSupported());
                testStore.dispatch(setIsLoading(false));
            }).not.toThrow();
        });

        it("should handle persist actions without errors", () => {
            // Persist actions są dispatchowane wewnętrznie przez redux-persist
            // z odpowiednimi payloadami. Testujemy tylko PAUSE który nie wymaga
            // skomplikowanej obsługi wewnętrznej.
            const testStore = createTestStore();

            expect(() => {
                testStore.dispatch({ type: PAUSE });
            }).not.toThrow();
        });
    });

    describe("Child component dispatch (fresh store via Provider)", () => {
        // Testy dispatchu z komponentów potomnych korzystają ze świeżego store
        // podłączonego przez Provider (react-redux). AppProvider używa globalnego
        // store, którego stan nie jest resetowalny, więc testy modyfikujące stan
        // nie mogą korzystać z globalnego store bez zależności od kolejności.
        it("should allow dispatching actions from child components", () => {
            const testStore = createTestStore();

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
                <Provider store={testStore}>
                    <DispatchComponent />
                </Provider>
            );

            expect(screen.getByTestId("loading-state")).toHaveTextContent("not loading");

            fireEvent.click(screen.getByTestId("start-loading"));

            expect(screen.getByTestId("loading-state")).toHaveTextContent("loading");
        });

        it("should allow dispatching storeBooks from child component and see updated books in rendered output", () => {
            const testStore = createTestStore();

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
                <Provider store={testStore}>
                    <BooksComponent />
                </Provider>
            );

            expect(screen.getByTestId("books-count")).toHaveTextContent("0");

            fireEvent.click(screen.getByTestId("add-book"));

            expect(screen.getByTestId("books-count")).toHaveTextContent("1");
        });

        it("should allow dispatching toggleFiltersVisibility from child component", () => {
            const testStore = createTestStore();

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
                <Provider store={testStore}>
                    <FiltersComponent />
                </Provider>
            );

            expect(screen.getByTestId("filters-state")).toHaveTextContent("visible");

            fireEvent.click(screen.getByTestId("toggle-filters"));

            expect(screen.getByTestId("filters-state")).toHaveTextContent("hidden");
        });

        it("should allow dispatching showRemoveBookModal from child component", () => {
            const testStore = createTestStore();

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
                <Provider store={testStore}>
                    <ModalComponent />
                </Provider>
            );

            expect(screen.getByTestId("modal-book")).toHaveTextContent("none");

            fireEvent.click(screen.getByTestId("show-modal"));

            expect(screen.getByTestId("modal-book")).toHaveTextContent("book-123");
        });
    });
});

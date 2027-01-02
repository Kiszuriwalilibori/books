// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
import { thunkFetchFromFavorites } from "./thunkFetchFromFavorites";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
/* eslint-enable import/first */
import { FAVORITE_BOOK_IDENTIFIER } from "config";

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

// Thunk expects RootStateType; the test store root state has the same shape.
// Cast at dispatch site keeps types honest without changing production code.
const dispatchThunk = (store: ReturnType<typeof createTestStore>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (store.dispatch as any)(thunkFetchFromFavorites() as any);
};

const makeFavorite = (id: string, title: string) => ({
    id,
    kind: FAVORITE_BOOK_IDENTIFIER,
    volumeInfo: { title, authors: ["A"], publishedDate: "2020", language: "en", categories: [] },
});

const seedFavorites = (books: ReturnType<typeof makeFavorite>[]) => {
    const prefix = window.location.host;
    books.forEach(book => {
        localStorage.setItem(prefix + book.id, JSON.stringify(book));
    });
};

const clearStorage = () => {
    localStorage.clear();
};

// LocalStorage.getAll() enumerates prefixed keys with for...in and then reads
// each key through localStorage.getItem(prefix-stripped). To simulate a storage
// read failure without touching production code, we spy on the prototype
// getItem and throw only when the prefixed key is requested. Seeding happens
// before installing the spy, because the spy would otherwise block our own
// setItem-driven reads during enumeration bookkeeping.
const simulateStorageReadError = (thrown: unknown) => {
    const prefix = window.location.host;
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (this: Storage, key: string) {
        if (key.startsWith(prefix)) {
            throw thrown;
        }
        return null;
    });
    return spy;
};

describe("thunkFetchFromFavorites", () => {
    let store: ReturnType<typeof createTestStore>;

    beforeEach(() => {
        store = createTestStore();
        clearStorage();
    });

    afterEach(() => {
        clearStorage();
        vi.restoreAllMocks();
    });

    it("should store favorites from local storage and set data source to local", () => {
        const favorites = [makeFavorite("fav-1", "Book One"), makeFavorite("fav-2", "Book Two")];
        seedFavorites(favorites);

        dispatchThunk(store);

        expect(store.getState().books.books).toHaveLength(2);
        expect(store.getState().books.books.map(book => book.id)).toEqual(["fav-1", "fav-2"]);
        // dataSource: setIsFromNetwork(false) -> isNetwork = false
        expect(store.getState().dataSource.isNetwork).toBe(false);
        // brak błędu po sukcesie
        expect(store.getState().error.errorMessage).toBe("");
    });

    it("should store an empty books array when favorites storage is empty", () => {
        dispatchThunk(store);

        expect(store.getState().books.books).toEqual([]);
        expect(store.getState().dataSource.isNetwork).toBe(false);
        expect(store.getState().error.errorMessage).toBe("");
    });

    it("should dispatch showError with error.message when reading storage throws", () => {
        seedFavorites([makeFavorite("fav-1", "Book One")]);
        simulateStorageReadError(new Error("storage read failure"));

        dispatchThunk(store);

        // errorReducer zapisuje errorMessage tylko gdy payload.isError === true
        expect(store.getState().error.errorMessage).toBe("storage read failure");
    });

    it("should use fallback message when thrown value is not an Error instance", () => {
        seedFavorites([makeFavorite("fav-1", "Book One")]);
        simulateStorageReadError("plain string failure");

        dispatchThunk(store);

        expect(store.getState().error.errorMessage).toBe("Podczas próby pobrania ulubionych wystąpił błąd");
    });

    it("should not set error state on success path", () => {
        seedFavorites([makeFavorite("fav-3", "Only Book")]);

        dispatchThunk(store);

        expect(store.getState().error.errorMessage).toBe("");
        expect(store.getState().dataSource.isNetwork).toBe(false);
        expect(store.getState().books.books).toHaveLength(1);
    });

    it("should not store books or change data source on error path", () => {
        seedFavorites([makeFavorite("fav-1", "Book One")]);
        simulateStorageReadError(new Error("broken storage"));

        dispatchThunk(store);

        // storeBooks nie zostało zdispatchowane -> books pozostaje pusty
        expect(store.getState().books.books).toEqual([]);
        // setIsFromNetwork nie zostało zdispatchowane -> wartość początkowa true
        expect(store.getState().dataSource.isNetwork).toBe(true);
        expect(store.getState().error.errorMessage).toBe("broken storage");
    });

    it("should read current storage content on every dispatch (re-run reads fresh data)", () => {
        seedFavorites([makeFavorite("fav-1", "First")]);
        dispatchThunk(store);
        expect(store.getState().books.books).toHaveLength(1);

        // Dodanie kolejnej ulubionej książki po pierwszym wykonaniu
        seedFavorites([makeFavorite("fav-2", "Second")]);
        dispatchThunk(store);
        expect(store.getState().books.books).toHaveLength(2);
        expect(store.getState().books.books.map(book => book.id)).toContain("fav-2");
    });
});

// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
import useDispatchAction from "./useDispatchAction";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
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

type BoundActions = ReturnType<typeof useDispatchAction>;

const renderHookWithStore = () => {
    const store = createTestStore();
    const holder: { current: BoundActions | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useDispatchAction();
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getActions = () => {
        if (!holder.current) {
            throw new Error("useDispatchAction was not initialized");
        }
        return holder.current;
    };

    return { store, getActions };
};

const makeBook = (id: string) => ({
    id,
    title: "Book",
    authors: ["A"],
    publishedDate: "2020",
    language: "en",
    categories: [],
});

describe("useDispatchAction", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should expose storeBooks, setIsLoading and setIsOnline bound action creators", () => {
        const { getActions } = renderHookWithStore();
        const actions = getActions();

        expect(typeof actions.storeBooks).toBe("function");
        expect(typeof actions.setIsLoading).toBe("function");
        expect(typeof actions.setIsOnline).toBe("function");
    });

    it("should update books.books when storeBooks is called", () => {
        const { store, getActions } = renderHookWithStore();
        const book = makeBook("book-1");

        act(() => {
            getActions().storeBooks([book]);
        });

        expect(store.getState().books.books).toHaveLength(1);
        expect(store.getState().books.books[0]).toEqual(book);
    });

    it("should update loading.isLoading when setIsLoading is called", () => {
        const { store, getActions } = renderHookWithStore();

        expect(store.getState().loading.isLoading).toBe(false);

        act(() => {
            getActions().setIsLoading(true);
        });

        expect(store.getState().loading.isLoading).toBe(true);
    });

    it("should update connection state when setIsOnline is called", () => {
        const { store, getActions } = renderHookWithStore();

        act(() => {
            getActions().setIsOnline(false);
        });

        expect(store.getState().online.isOnline).toBe(false);
    });
});

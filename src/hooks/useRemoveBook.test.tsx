// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
import useRemoveBook from "./useRemoveBook";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { showRemoveBookModal, storeBooks } from "store/actionCreators";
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

const makeBook = (id: string, title: string) => ({
    id,
    title,
    authors: ["A"],
    publishedDate: "2020",
    language: "en",
    categories: [],
});

// Hook returns { handleRemove, isRemoveBookModalVisible, closeModal } — capture via wrapper.
// Mutable holder is updated on every render, so tests always read the LATEST hook result.
const renderHookWithStore = () => {
    const store = createTestStore();
    const holder: { current: ReturnType<typeof useRemoveBook> | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useRemoveBook();
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getHook = () => {
        if (!holder.current) {
            throw new Error("useRemoveBook was not initialized");
        }
        return holder.current;
    };

    return { store, getHook };
};

describe("useRemoveBook", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("should start with the modal hidden and no selected book", () => {
        const { store, getHook } = renderHookWithStore();

        expect(getHook().isRemoveBookModalVisible).toBe(false);
        expect(store.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(store.getState().removeBookModal.book).toBeNull();
    });

    it("should select a book through the real showRemoveBookModal dispatch", () => {
        const { store, getHook } = renderHookWithStore();
        const book = makeBook("book-1", "Selected Book");

        act(() => {
            store.dispatch(showRemoveBookModal(book));
        });

        expect(getHook().isRemoveBookModalVisible).toBe(true);
        expect(store.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);
        expect(store.getState().removeBookModal.book).toEqual(book);
    });

    it("should dispatch the real BOOK_REMOVE action and remove the book from state after debounce", () => {
        const { store, getHook } = renderHookWithStore();
        const book = makeBook("book-2", "Removed Book");

        act(() => {
            store.dispatch(storeBooks([book]));
            store.dispatch(showRemoveBookModal(book));
        });
        expect(store.getState().books.books).toHaveLength(1);

        act(() => {
            getHook().handleRemove();
        });
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(store.getState().books.books).toHaveLength(0);
        // closeModal wywolanewnetrzne po removeBook — modal zamkniety
        expect(store.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(store.getState().removeBookModal.book).toBeNull();
    });

    it("should not dispatch anything before the 200 ms debounce delay elapses", () => {
        const { store, getHook } = renderHookWithStore();
        const book = makeBook("book-3", "Pending Book");

        act(() => {
            store.dispatch(storeBooks([book]));
            store.dispatch(showRemoveBookModal(book));
        });

        act(() => {
            getHook().handleRemove();
        });
        act(() => {
            vi.advanceTimersByTime(199);
        });

        expect(store.getState().books.books).toHaveLength(1);
        expect(store.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(store.getState().books.books).toHaveLength(0);
    });

    it("should do nothing when no book is selected (book === null)", () => {
        const { store, getHook } = renderHookWithStore();
        const book = makeBook("book-4", "Untouched Book");

        act(() => {
            store.dispatch(storeBooks([book]));
        });

        act(() => {
            getHook().handleRemove();
        });
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(store.getState().books.books).toHaveLength(1);
        expect(store.getState().books.books[0]).toEqual(book);
    });

    it("should close the modal immediately via closeModal without debounce", () => {
        const { store, getHook } = renderHookWithStore();
        const book = makeBook("book-5", "Direct Close");

        act(() => {
            store.dispatch(storeBooks([book]));
            store.dispatch(showRemoveBookModal(book));
        });

        act(() => {
            getHook().closeModal();
        });

        expect(store.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(store.getState().removeBookModal.book).toBeNull();
        // Ksiazka nie zostala usunieta — closeModal nie wywoluje removeBook
        expect(store.getState().books.books).toHaveLength(1);
    });
});

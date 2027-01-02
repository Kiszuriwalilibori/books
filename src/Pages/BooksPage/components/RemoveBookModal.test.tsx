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
import RemoveBookModal from "./RemoveBookModal";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { showRemoveBookModal, closeRemoveBookModal, storeBooks } from "store/actionCreators";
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

const TEST_BOOK_ID = { id: "book-to-remove" };

const renderModal = () => {
    const testStore = createTestStore();
    const utils = render(
        <Provider store={testStore}>
            <RemoveBookModal />
        </Provider>
    );
    return { testStore, ...utils };
};

describe("RemoveBookModal", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should not be visible when removeBookModal has initial state", () => {
        renderModal();

        // MUI Modal z open=false nie renderuje dialogu w DOM
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should become visible after real showRemoveBookModal dispatch", () => {
        const { testStore } = renderModal();

        act(() => {
            testStore.dispatch(showRemoveBookModal(TEST_BOOK_ID));
        });

        // Modal renderuje siÄ™ po dispatchu showRemoveBookModal (isRemoveBookModalVisible = true)
        const dialog = screen.getByRole("dialog");
        expect(dialog).toBeTruthy();
        expect(screen.getByText("modal.removeBook.message")).toBeTruthy();
    });

    it("should close the modal and reset state after cancel button click (debounced closeModal)", () => {
        const { testStore } = renderModal();

        act(() => {
            testStore.dispatch(showRemoveBookModal(TEST_BOOK_ID));
        });

        const cancelButton = screen.getByRole("button", { name: "modal.removeBook.cancel" });
        fireEvent.click(cancelButton);

        // debounce 200 ms w useDebouncedCallback: przed upĹ‚ywem czasu modal wciÄ…ĹĽ widoczny
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);

        // po 200 ms debouncowany closeModal resetuje stan
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(testStore.getState().removeBookModal.book).toBeNull();
    });

    it("should remove the book from books state after confirm button click (debounced removeBook + closeModal)", () => {
        const { testStore } = renderModal();

        // Ustaw ksiÄ…ĹĽki w store, aby removeBook miaĹ‚ co usuwaÄ‡
        act(() => {
            testStore.dispatch(
                storeBooks([
                    { id: "book-to-remove", title: "A", authors: [], publishedDate: "2020", language: "en", categories: [] },
                    { id: "other-book", title: "B", authors: [], publishedDate: "2021", language: "en", categories: [] },
                ])
            );
        });
        act(() => {
            testStore.dispatch(showRemoveBookModal(TEST_BOOK_ID));
        });

        const confirmButton = screen.getByRole("button", { name: "modal.removeBook.confirm" });
        fireEvent.click(confirmButton);

        // debounce 200 ms w useDebouncedEvent: przed upĹ‚ywem czasu ksiÄ…ĹĽka wciÄ…ĹĽ w store
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(testStore.getState().books.books.map(b => b.id)).toContain("book-to-remove");

        // po 200 ms debouncowany removeBook usuwa ksiÄ…ĹĽkÄ™ i zamyka modal
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(testStore.getState().books.books.map(b => b.id)).not.toContain("book-to-remove");
        expect(testStore.getState().books.books.map(b => b.id)).toContain("other-book");
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(testStore.getState().removeBookModal.book).toBeNull();
    });

    it("should not close the modal when closeRemoveBookModal is not dispatched (state stays until real action)", () => {
        const { testStore } = renderModal();

        act(() => {
            testStore.dispatch(showRemoveBookModal(TEST_BOOK_ID));
        });

        // Bez interakcji stan pozostaje
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);

        // Rzeczywisty dispatch closeRemoveBookModal zamyka modal natychmiast (bez debounce)
        act(() => {
            testStore.dispatch(closeRemoveBookModal());
        });
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});


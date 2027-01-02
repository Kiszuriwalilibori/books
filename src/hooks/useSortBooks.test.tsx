// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
import useSortBooks from "./useSortBooks";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
/* eslint-enable import/first */
import { columns } from "models";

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

// Hook returns { handleSortClicked } — render via wrapper component and capture the result.
const renderHookWithStore = () => {
    const store = createTestStore();
    let hookResult: ReturnType<typeof useSortBooks> | undefined;

    const HookWrapper = () => {
        hookResult = useSortBooks();
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    if (!hookResult) {
        throw new Error("useSortBooks was not initialized");
    }

    return { store, hookResult };
};

const clickColumn = (hookResult: ReturnType<typeof useSortBooks>, cellIndex: number) => {
    const event = {
        target: { cellIndex },
    } as unknown as React.MouseEvent<HTMLTableRowElement>;

    act(() => {
        hookResult.handleSortClicked(event);
    });
};

describe("useSortBooks", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("should map cellIndex 0 to the title source field and dispatch sortBooks", () => {
        const { store, hookResult } = renderHookWithStore();

        expect(store.getState().books.sort.currentSortColumn).toBeUndefined();

        clickColumn(hookResult, 0);
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(store.getState().books.sort.currentSortColumn).toBe(columns.sourceFields[0]);
    });

    it("should dispatch the real sortBooks action with the mapped column field", () => {
        const { store, hookResult } = renderHookWithStore();

        clickColumn(hookResult, 2);
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(store.getState().books.sort.currentSortColumn).toBe("language");
        expect(columns.sourceFields[2]).toBe("language");
    });

    it("should toggle sort direction when clicking the same column again", () => {
        const { store, hookResult } = renderHookWithStore();

        clickColumn(hookResult, 0);
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(store.getState().books.sort.isSortOrderDescending).toBe(false);

        clickColumn(hookResult, 0);
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(store.getState().books.sort.currentSortColumn).toBe(columns.sourceFields[0]);
        expect(store.getState().books.sort.isSortOrderDescending).toBe(true);
    });

    it("should change the sorted column when clicking a different column", () => {
        const { store, hookResult } = renderHookWithStore();

        clickColumn(hookResult, 0);
        act(() => {
            vi.advanceTimersByTime(200);
        });

        clickColumn(hookResult, 1);
        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(store.getState().books.sort.currentSortColumn).toBe(columns.sourceFields[1]);
        // Nowa kolumna nie dziedziczy kierunku poprzedniej
        expect(store.getState().books.sort.isSortOrderDescending).toBe(false);
    });

    it("should not dispatch before 200 ms and dispatch after the debounce delay", () => {
        const { store, hookResult } = renderHookWithStore();

        clickColumn(hookResult, 0);
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(store.getState().books.sort.currentSortColumn).toBeUndefined();

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(store.getState().books.sort.currentSortColumn).toBe(columns.sourceFields[0]);
    });
});
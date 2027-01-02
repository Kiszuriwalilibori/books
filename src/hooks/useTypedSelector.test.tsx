// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
import useTypedSelector from "./useTypedSelector";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { setIsOnline, storeBooks } from "store/actionCreators";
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

const renderHookWithStore = <T,>(selector: (state: ReturnType<ReturnType<typeof createTestStore>["getState"]>) => T) => {
    const store = createTestStore();
    const holder: { current: T | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useTypedSelector(selector);
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getValue = () => holder.current;

    return { store, getValue };
};

describe("useTypedSelector", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should read the correct value from the real Redux store", () => {
        const { getValue } = renderHookWithStore(state => state.online.isOnline);

        expect(getValue()).toBe(true);
    });

    it("should react to a dispatched action that changes the state", () => {
        const { store, getValue } = renderHookWithStore(state => state.online.isOnline);

        expect(getValue()).toBe(true);

        act(() => {
            store.dispatch(setIsOnline(false));
        });

        expect(getValue()).toBe(false);
        expect(store.getState().online.isOnline).toBe(false);

        act(() => {
            store.dispatch(storeBooks([{ id: "b1", title: "T", authors: ["A"], publishedDate: "2020", language: "en", categories: [] }]));
        });

        expect(store.getState().books.books).toHaveLength(1);
    });
});

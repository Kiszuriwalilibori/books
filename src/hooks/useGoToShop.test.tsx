// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
const navigate = vi.fn();

vi.mock("react-router-dom", () => ({
    useNavigate: () => navigate,
}));

import useGoToShop from "./useGoToShop";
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

const renderHookWithStore = () => {
    const store = createTestStore();
    const holder: { current: ReturnType<typeof useGoToShop> | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useGoToShop();
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getGoToShop = () => {
        if (!holder.current) {
            throw new Error("useGoToShop was not initialized");
        }
        return holder.current;
    };

    return { store, getGoToShop };
};

describe("useGoToShop", () => {
    let openSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        navigate.mockClear();
        openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should open the shop URL with the book id in a new tab", () => {
        const { getGoToShop } = renderHookWithStore();

        act(() => {
            getGoToShop()({ bookID: "abc123" });
        });

        expect(openSpy).toHaveBeenCalledWith("https://books.google.pl/books?id=abc123", "_blank");
    });

    it("should do nothing when bookID is missing (empty object)", () => {
        const { store, getGoToShop } = renderHookWithStore();

        act(() => {
            getGoToShop()({});
        });

        expect(openSpy).not.toHaveBeenCalled();
        expect(store.getState().error.errorMessage).toBe("");
        expect(navigate).not.toHaveBeenCalled();
    });

    it("should do nothing when bookID is an empty string", () => {
        const { store, getGoToShop } = renderHookWithStore();

        act(() => {
            getGoToShop()({ bookID: "" });
        });

        expect(openSpy).not.toHaveBeenCalled();
        expect(store.getState().error.errorMessage).toBe("");
        expect(navigate).not.toHaveBeenCalled();
    });

    it("should dispatch real showError and navigate to /error when window.open throws", () => {
        const { store, getGoToShop } = renderHookWithStore();
        openSpy.mockImplementation(() => {
            throw new Error("popup blocked");
        });

        act(() => {
            getGoToShop()({ bookID: "xyz789" });
        });

        // errorReducer przechowuje wyłącznie errorMessage — isError nie jest zachowywany w stanie.
        expect(store.getState().error.errorMessage).toBe("popup blocked");
        expect(navigate).toHaveBeenCalledWith("/error");
    });
});

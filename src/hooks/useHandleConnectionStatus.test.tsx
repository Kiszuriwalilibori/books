// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
const enqueueSnackbar = vi.fn();

vi.mock("notistack", () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

import useHandleConnectionStatus from "./useHandleConnectionStatus";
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

const setNavigatorOnLine = (value: boolean) => {
    Object.defineProperty(navigator, "onLine", {
        configurable: true,
        get: () => value,
    });
};

const renderHookWithStore = () => {
    const store = createTestStore();
    const holder: { current: ReturnType<typeof useHandleConnectionStatus> | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useHandleConnectionStatus();
        return null;
    };

    render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getHook = () => {
        if (!holder.current) {
            throw new Error("useHandleConnectionStatus was not initialized");
        }
        return holder.current;
    };

    return { store, getHook };
};

const dispatchEvent = (type: string) => {
    act(() => {
        window.dispatchEvent(new Event(type));
    });
};

describe("useHandleConnectionStatus", () => {
    beforeEach(() => {
        enqueueSnackbar.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        setNavigatorOnLine(true);
    });

    it("should mount without dispatching any action (no sync on mount)", () => {
        const { store } = renderHookWithStore();

        // Hook nie synchronizuje stanu Redux przy montowaniu — onlineReducer startuje z isOnline: true.
        expect(store.getState().online.isOnline).toBe(true);
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });

    it("should dispatch real setIsOnline(true) and show a success message on online event", () => {
        const { store } = renderHookWithStore();
        setNavigatorOnLine(false);

        act(() => {
            store.dispatch({ type: "IS_ONLINE", payload: false });
        });
        expect(store.getState().online.isOnline).toBe(false);

        setNavigatorOnLine(true);
        dispatchEvent("online");

        expect(store.getState().online.isOnline).toBe(true);
        expect(enqueueSnackbar).toHaveBeenCalledWith("Przywrócono połaczenie z internetem", expect.anything());
    });

    it("should dispatch real setIsOnline(false) and show an error message on offline event", () => {
        const { store } = renderHookWithStore();

        setNavigatorOnLine(false);
        dispatchEvent("offline");

        expect(store.getState().online.isOnline).toBe(false);
        expect(enqueueSnackbar).toHaveBeenCalledWith("Utraciłeś połaczenie  internetem. Niektóre funkcjonalnosci mogą nie działać normalnie", expect.anything());
    });

    it("should reflect connection status in real Redux store state after repeated events", () => {
        const { store } = renderHookWithStore();

        setNavigatorOnLine(false);
        dispatchEvent("offline");
        expect(store.getState().online.isOnline).toBe(false);

        setNavigatorOnLine(true);
        dispatchEvent("online");
        expect(store.getState().online.isOnline).toBe(true);

        setNavigatorOnLine(false);
        dispatchEvent("offline");
        expect(store.getState().online.isOnline).toBe(false);
    });

    it("should remove both window listeners on unmount", () => {
        const store = createTestStore();
        const removeSpy = vi.spyOn(window, "removeEventListener");

        const { unmount } = render(
            <Provider store={store}>
                <HookWrapperForRemoval />
            </Provider>
        );

        unmount();

        const removedEvents = removeSpy.mock.calls.map(call => call[0]);
        expect(removedEvents).toContain("online");
        expect(removedEvents).toContain("offline");
    });
});

// Wrapper used only for the unmount test so we can obtain unmount from render.
const HookWrapperForRemoval = () => {
    useHandleConnectionStatus();
    return null;
};

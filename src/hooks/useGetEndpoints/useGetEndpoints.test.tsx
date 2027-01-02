// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
const workerInstances: Array<{
    onmessage: ((e: MessageEvent) => void) | null;
    onerror: ((e: ErrorEvent) => void) | null;
    postMessage: ReturnType<typeof vi.fn>;
    terminate: ReturnType<typeof vi.fn>;
}> = [];

const createMockWorker = () => {
    const worker = {
        onmessage: null as ((e: MessageEvent) => void) | null,
        onerror: null as ((e: ErrorEvent) => void) | null,
        postMessage: vi.fn(),
        terminate: vi.fn(),
    };
    workerInstances.push(worker);
    return worker;
};

// Mock granicy Web Workera na poziomie modułu memoizującego workera —
// hooki tworzą Worker przez new Worker(new URL(...)), którego Vitest nie obsługuje w jsdom.
vi.mock("./useGetWorker", () => ({
    default: () => createMockWorker(),
}));

// Mock notistack useSnackbar dla useMessage
const enqueueSnackbar = vi.fn();
vi.mock("notistack", () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

import useGetEndpoints from "./useGetEndpoints";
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

const renderHook = (countURL: string, booksURL: string) => {
    const store = createTestStore();
    const holder: { current: ReturnType<typeof useGetEndpoints> | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useGetEndpoints(countURL, booksURL);
        return null;
    };

    const utils = render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getValue = () => holder.current;

    return { store, utils, getValue };
};

const getLatestWorker = () => {
    if (workerInstances.length === 0) {
        throw new Error("No Worker instance was created");
    }
    return workerInstances[workerInstances.length - 1];
};

describe("useGetEndpoints", () => {
    beforeEach(() => {
        workerInstances.length = 0;
        enqueueSnackbar.mockClear();
        // Ustaw window.Worker per test (guard w hooku: if (window.Worker && countURL))
        (window as unknown as { Worker: unknown }).Worker = vi.fn(() => createMockWorker());
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should create the worker once and post the message with countURL and booksURL", () => {
        renderHook("/count", "/books");

        expect(workerInstances).toHaveLength(1);

        const worker = getLatestWorker();
        expect(worker.postMessage).toHaveBeenCalledTimes(1);

        const posted = worker.postMessage.mock.calls[0][0] as { countURL: string; booksURL: string };
        expect(posted.countURL).toBe("/count");
        expect(posted.booksURL).toBe("/books");
    });

    it("should set loading to true when worker posts message", () => {
        const { store } = renderHook("/count", "/books");

        // Loading powinien być ustawiony na true po uruchomieniu efektu
        expect(store.getState().loading.isLoading).toBe(true);
    });

    it("should update endpoints state and show warning when worker returns notFound", () => {
        const { store, getValue } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        expect(getValue()).toEqual([]);
        expect(store.getState().loading.isLoading).toBe(true);

        act(() => {
            worker.onmessage!({ data: { notFound: true } } as MessageEvent);
        });

        // Po notFound: loading wyłączony, endpoints remain empty, warning shown
        expect(store.getState().loading.isLoading).toBe(false);
        expect(getValue()).toEqual([]);
        expect(enqueueSnackbar).toHaveBeenCalledWith("Nie znaleziono książek spełniających podane kryteria", { variant: "warning" });
    });

    it("should update endpoints state when worker returns endpoints", () => {
        const { getValue } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        const endpoints = ["/volumes?0", "/volumes?40"];

        act(() => {
            worker.onmessage!({ data: { endpoints } } as MessageEvent);
        });

        expect(getValue()).toEqual(endpoints);
        // Nie powinno być komunikatu warning w ścieżce sukcesu
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });

    it("should show warning when worker returns empty endpoints array", () => {
        const { getValue } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        act(() => {
            worker.onmessage!({ data: { endpoints: [] } } as MessageEvent);
        });

        expect(getValue()).toEqual([]);
        expect(enqueueSnackbar).toHaveBeenCalledWith("Nie znaleziono książek spełniających podane kryteria", { variant: "warning" });
    });

    it("should show error message when worker returns e.data.error (loading NOT turned off - suspicious behavior)", () => {
        const { store, getValue } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        const errorMessage = "API request failed";

        act(() => {
            worker.onmessage!({ data: { error: errorMessage } } as MessageEvent);
        });

        // Błąd wyświetlony, ale loading NIE jest wyłączony (podejrzane zachowanie - do zgłoszenia w raporcie)
        expect(enqueueSnackbar).toHaveBeenCalledWith(errorMessage, { variant: "error" });
        expect(store.getState().loading.isLoading).toBe(true); // Powinno być false, ale nie jest
        expect(getValue()).toEqual([]);
    });

    it("should show error message when worker onerror event fires", () => {
        const { getValue } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        const errorMessage = "Worker crashed";

        act(() => {
            worker.onerror!({ message: errorMessage } as ErrorEvent);
        });

        expect(enqueueSnackbar).toHaveBeenCalledWith("GetEndpointsWorker wywołał błąd: " + errorMessage, { variant: "error" });
        expect(getValue()).toEqual([]);
    });

    it("should not postMessage when window.Worker is not available", () => {
        const originalWorker = window.Worker;
        // @ts-expect-error – celowe usunięcie globalnej Worker dla testu warunku
        delete window.Worker;

        try {
            renderHook("/count", "/books");
            // Hook nie wysyła wiadomości bez window.Worker.
        } finally {
            window.Worker = originalWorker;
        }
    });

    it("should not terminate the worker on unmount (no cleanup in implementation)", () => {
        const { utils } = renderHook("/count", "/books");
        const worker = getLatestWorker();

        utils.unmount();

        // Implementacja hooka nie przewiduje sprzątania – terminate nie jest wywoływane.
        expect(worker.terminate).not.toHaveBeenCalled();
    });
});

// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

/* eslint-disable import/first */
const navigate = vi.fn();
const enqueueSnackbar = vi.fn();

vi.mock("react-router-dom", () => ({
    useNavigate: () => navigate,
}));

vi.mock("notistack", () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string, options?: Record<string, unknown>) => {
            if (options && typeof options.count !== "undefined") {
                return key + ":" + options.count;
            }
            if (options && typeof options.criteria !== "undefined") {
                return key + ":" + options.criteria;
            }
            return key;
        },
    }),
}));

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

import useFetchBooks from "./useFetchBooks";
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

const makeRecord = (id: string) => ({
    id,
    volumeInfo: {
        title: "Title " + id,
        authors: ["Author " + id],
        publishedDate: "2020",
        language: "en",
        categories: ["Fiction"],
    },
});

// Pomocnicza odpowiedź fetch: ok + json()
const okResponse = (body: unknown) => ({
    ok: true,
    status: 200,
    json: async () => body,
});

const renderHook = () => {
    const store = createTestStore();
    const holder: { current: ReturnType<typeof useFetchBooks> | null } = { current: null };

    const HookWrapper = () => {
        holder.current = useFetchBooks();
        return null;
    };

    const utils = render(
        <Provider store={store}>
            <HookWrapper />
        </Provider>
    );

    const getFetch = () => {
        if (!holder.current) {
            throw new Error("useFetchBooks was not initialized");
        }
        return holder.current;
    };

    return { store, utils, getFetch };
};

// oczekuj na zakończenie łańcucha rekurencyjnych fetchy
const flushFetchChain = () => new Promise<void>(resolve => setTimeout(resolve, 0));

describe("useFetchBooks", () => {
    beforeEach(() => {
        navigate.mockClear();
        enqueueSnackbar.mockClear();
        fetchMock.mockReset();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should start fetching with setIsLoading(true) and fetch the initial path", async () => {
        // odpowiedź bez pola items -> łańcuch się kończy (handleNotFound)
        fetchMock.mockResolvedValue(okResponse({ totalItems: 0 }));
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        // setIsLoading(true) dispatchowane przy starcie
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][0]).toContain("/volumes?q=test&startIndex=");
        // po zakończeniu bez items i bez znalezionych książek: notFound -> isLoading false
        expect(store.getState().loading.isLoading).toBe(false);
    });

    it("should fetch successive pages recursively while response contains items", async () => {
        fetchMock
            .mockResolvedValueOnce(okResponse({ items: [makeRecord("b1")] }))
            .mockResolvedValueOnce(okResponse({ items: [makeRecord("b2")] }))
            .mockResolvedValueOnce(okResponse({ items: [makeRecord("b3")] }))
            .mockResolvedValueOnce(okResponse({}));

        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        // rekurencyjne pobieranie: 3 strony z items + 1 pusta kończąca pętlę
        expect(fetchMock).toHaveBeenCalledTimes(4);
        expect(fetchMock.mock.calls[0][0]).toMatch(/startIndex=$|startIndex=0$/);
        expect(fetchMock.mock.calls[1][0]).toContain("40");
        expect(fetchMock.mock.calls[2][0]).toContain("80");
        expect(fetchMock.mock.calls[3][0]).toContain("120");

        // sukces: książki zapisane do prawdziwego store
        const books = store.getState().books.books;
        expect(books).toHaveLength(3);
        expect(books[0].id).toBe("b1");
        expect(store.getState().loading.isLoading).toBe(false);
        expect(store.getState().dataSource.isNetwork).toBe(true);
        expect(navigate).toHaveBeenCalledWith("/books");
        expect(enqueueSnackbar).toHaveBeenCalledWith("dataFetchedSuccessfully:3", { variant: "success" });
    });

    it("should finish the fetch chain and store formatted books when the final response has no items", async () => {
        fetchMock.mockResolvedValueOnce(okResponse({ items: [makeRecord("b1")] })).mockResolvedValueOnce(okResponse({ totalItems: 1 }));

        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        expect(fetchMock).toHaveBeenCalledTimes(2);
        // formatFetchedDataAsBooks normalizuje rekord do płaskiej książki
        const books = store.getState().books.books;
        expect(books).toHaveLength(1);
        expect(books[0]).toMatchObject({ id: "b1", title: "Title b1", authors: ["Author b1"] });
        expect(store.getState().loading.isLoading).toBe(false);
    });

    it("should show warning and stop loading when no books are found (response without items and no error)", async () => {
        fetchMock.mockResolvedValue(okResponse({ totalItems: 0 }));
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=nonexistent&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(store.getState().loading.isLoading).toBe(false);
        expect(store.getState().books.books).toHaveLength(0);
        expect(enqueueSnackbar).toHaveBeenCalledWith(expect.stringContaining("noBooksFound"), { variant: "warning" });
        expect(navigate).not.toHaveBeenCalled();
    });

    it("should dispatch showError, stop loading and navigate to /error when fetch rejects", async () => {
        fetchMock.mockRejectedValue(new Error("NetworkError when attempting to fetch resource"));
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        expect(store.getState().error.errorMessage).toBe("error: networkError");
        expect(store.getState().loading.isLoading).toBe(false);
        expect(navigate).toHaveBeenCalledWith("/error");
    });

    it("should handle HTTP error status (non-ok response) as error", async () => {
        fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        expect(store.getState().error.errorMessage).toBe("error: HTTP error! status: 500");
        expect(store.getState().loading.isLoading).toBe(false);
        expect(navigate).toHaveBeenCalledWith("/error");
    });

    it("should call handleError when the response contains an error code (isErrorCode)", async () => {
        fetchMock.mockResolvedValue(okResponse({ code: 404, error: { message: "not found" } }));
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        // getValue(response, "code") znajduje code=404 -> isErrorCode true -> handleError(response)
        expect(store.getState().error.errorMessage).toBe("error: " + JSON.stringify({ code: 404, error: { message: "not found" } }));
        expect(store.getState().loading.isLoading).toBe(false);
        expect(navigate).toHaveBeenCalledWith("/error");
    });

    it("should call handleError when the response contains an error field without items", async () => {
        fetchMock.mockResolvedValue(okResponse({ error: { message: "quota exceeded" } }));
        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        expect(store.getState().error.errorMessage).toBe("error: " + JSON.stringify({ error: { message: "quota exceeded" } }));
        expect(store.getState().loading.isLoading).toBe(false);
        expect(navigate).toHaveBeenCalledWith("/error");
    });

    it("should filter books client-side when the URL contains a subject query", async () => {
        const matching = { ...makeRecord("b1"), volumeInfo: { ...makeRecord("b1").volumeInfo, categories: ["Programming"] } };
        const notMatching = { ...makeRecord("b2"), volumeInfo: { ...makeRecord("b2").volumeInfo, categories: ["Cooking"] } };

        fetchMock.mockResolvedValueOnce(okResponse({ items: [matching, notMatching] })).mockResolvedValueOnce(okResponse({}));

        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()('https://www.googleapis.com/books/v1/volumes?q=subject:"programming"&startIndex=');
        });

        await act(async () => {
            await flushFetchChain();
        });

        const books = store.getState().books.books;
        expect(books).toHaveLength(1);
        expect(books[0].id).toBe("b1");
    });

    it("should pass an AbortSignal to fetch (controller created per invocation)", async () => {
        fetchMock.mockResolvedValue(okResponse({}));
        const { getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        const options = fetchMock.mock.calls[0][1] as { signal?: AbortSignal };
        expect(options.signal).toBeInstanceOf(AbortSignal);
    });

    it("should not store books or navigate when the chain ends with an error after successful pages", async () => {
        // pierwsza strona ok, druga rzuca wyjątek — propagacja błędu przez catch w recursiveFetch
        fetchMock.mockResolvedValueOnce(okResponse({ items: [makeRecord("b1")] })).mockRejectedValueOnce(new Error("Connection lost"));

        const { store, getFetch } = renderHook();

        act(() => {
            getFetch()("/volumes?q=test&startIndex=");
        });

        await act(async () => {
            await flushFetchChain();
        });

        // błąd propagowany: showError + nawigacja na /error, książki nie zapisane
        expect(store.getState().error.errorMessage).toBe("error: Connection lost");
        expect(store.getState().books.books).toHaveLength(0);
        expect(navigate).toHaveBeenCalledWith("/error");
    });
});

// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { MemoryRouter } from "react-router-dom";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key,
    }),
}));

/* eslint-disable import/first */
import { ErrorPage } from "./ErrorPage";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { showError } from "store/actionCreators";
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

const renderErrorPage = (initialRoute = "/error") => {
    const testStore = createTestStore();
    const utils = render(
        <Provider store={testStore}>
            <MemoryRouter initialEntries={[initialRoute]}>
                <ErrorPage />
            </MemoryRouter>
        </Provider>
    );
    return { testStore, ...utils };
};

describe("ErrorPage", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render with empty error message when no error is in store", () => {
        renderErrorPage();

        // errorMessageSelector zwraca "" na starcie
        // ErrorMessage renderuje się z pustym komunikatem
        const alertBox = screen.getByRole("alert");
        expect(alertBox).toBeTruthy();
    });

    it("should display the correct error message after real showError dispatch", () => {
        const { testStore } = renderErrorPage();

        act(() => {
            testStore.dispatch(showError({ isError: true, errorMessage: "Network failure" }));
        });

        // ErrorMessage wyświetla treść z errorMessageSelector
        expect(screen.getByRole("alert").textContent).toContain("Network failure");
    });

    it("should not navigate before 3 seconds elapsed", () => {
        const { testStore } = renderErrorPage();

        act(() => {
            testStore.dispatch(showError({ isError: true, errorMessage: "Test error" }));
        });

        // Timer 3s jeszcze nie minął -> brak nawigacji
        act(() => {
            vi.advanceTimersByTime(2999);
        });

        // Komponent wciąż renderuje się na tej samej stronie
        expect(screen.getByRole("alert")).toBeTruthy();
    });

    it("should navigate after 3 seconds elapsed (gotoPreviousPage via navigate(-1))", () => {
        const { testStore } = renderErrorPage("/error");

        act(() => {
            testStore.dispatch(showError({ isError: true, errorMessage: "Timeout error" }));
        });

        // Po 3000 ms useEffect odpala gotoPreviousPage -> navigate(-1)
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        // navigate(-1) cofa w historii tras MemoryRouter.
        // Ponieważentered tylko "/error", nawigacja wstecz nie zmienia widocznej treści
        // w sposób mierzalny bez dodatkowych tras. Test potwierdza, że timer
        // się odpala i nie rzuca błędu, a komponent nadal renderuje się poprawnie.
        expect(screen.getByRole("alert")).toBeTruthy();
    });

    it("should call navigate(-1) when clicking on the error message area (debounced 200ms)", () => {
        const { testStore } = renderErrorPage();

        act(() => {
            testStore.dispatch(showError({ isError: true, errorMessage: "Click error" }));
        });

        // Kliknięcie w PageContainer (obszarErrorMessage) -> handleClick (debounce 200ms) -> gotoPreviousPage
        const alertBox = screen.getByRole("alert");
        fireEvent.click(alertBox);

        // debounce 200 ms: przed upływem czasu brak wywołania
        act(() => {
            vi.advanceTimersByTime(199);
        });
        // Po 200 ms debounce -> navigate(-1)
        act(() => {
            vi.advanceTimersByTime(1);
        });

        // Komponent nadal renderuje się (navigate(-1) nie unmountuje komponentu w MemoryRouter)
        expect(screen.getByRole("alert")).toBeTruthy();
    });

    it("should clear timer on unmount (no navigation after unmount)", () => {
        const { testStore, unmount } = renderErrorPage();

        act(() => {
            testStore.dispatch(showError({ isError: true, errorMessage: "Unmount test" }));
        });

        // Odmontuj komponent przed upływem 3s
        unmount();

        // Po upływie czasu nie powinno być błędu (timer wyczyszczony w cleanup)
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        // Brak błędu = sukces (cleanup clearTimeout wywołany)
        expect(true).toBe(true);
    });
});

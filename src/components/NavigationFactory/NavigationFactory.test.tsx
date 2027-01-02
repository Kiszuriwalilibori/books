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
import { NavigationFactory } from "./NavigationFactory";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { fetchDetails } from "store/actionCreators";
/* eslint-enable import/first */

// Root reducer z tych samych rzeczywistych reducerów co w produkcji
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

// Świeży store z tą samą konfiguracją middleware co produkcyjny store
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

const renderNavigation = (initialRoute = "/books") => {
    const testStore = createTestStore();
    const utils = render(
        <Provider store={testStore}>
            <MemoryRouter initialEntries={[initialRoute]}>
                <NavigationFactory />
            </MemoryRouter>
        </Provider>
    );
    return { testStore, ...utils };
};

describe("NavigationFactory", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render books page navigation with links and pagination controls on /books route", () => {
        renderNavigation("/books");

        // NavigationContainer dla strony książek (rzeczywista nazwa dostępna z aria-label)
        expect(screen.getByRole("navigation", { name: "navigation from books page" })).toBeTruthy();
        // LinkButton do strony wyszukiwania oraz FiltersVisibilityToggler obecne
        expect(screen.getByRole("link", { name: "navigation.searchPage" }).getAttribute("href")).toBe("/search");
        expect(screen.getByRole("button", { name: "Ukryj/pokaż filtry" })).toBeTruthy();
    });

    it("should render nothing on a route that is neither books nor details", () => {
        const { container } = renderNavigation("/error");

        expect(container.firstChild).toBeNull();
    });

    it("should disable both previous and next buttons when no details were fetched", () => {
        renderNavigation("/details");

        const navigation = screen.getByRole("navigation", { name: "navigation for single book page" });
        const previousButton = screen.getByRole("button", { name: "navigation.previousBook" });
        const nextButton = screen.getByRole("button", { name: "navigation.nextBook" });

        // previousButtonVisibleSelector: currentIndex >= 1 -> false przy starcie (0)
        // nextButtonVisibleSelector: currentIndex < URLs.length - 1 -> false przy pustej liście
        expect(previousButton).toHaveProperty("disabled", true);
        expect(nextButton).toHaveProperty("disabled", true);
        expect(navigation).toBeTruthy();
    });

    it("should dispatch showPreviousDetails through real reducer after debounced click on details page", () => {
        const { testStore } = renderNavigation("/details");

        // Dwie książki: indeks = 1, więc previousButton jest aktywny (currentIndex >= 1)
        act(() => {
            testStore.dispatch(fetchDetails("book-1"));
            testStore.dispatch(fetchDetails("book-2"));
        });

        const previousButton = screen.getByRole("button", { name: "navigation.previousBook" });
        fireEvent.click(previousButton);

        // debounce 200 ms: przed upływem czasu brak dispatchu
        act(() => {
            vi.advanceTimersByTime(199);
        });
        expect(testStore.getState().details.currentBookWithDetailedInfoIndex).toBe(1);

        // po 200 ms debouncowany showPreviousDetails zmniejsza indeks
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(testStore.getState().details.currentBookWithDetailedInfoIndex).toBe(0);
    });

    it("should re-render with previous button enabled after real Redux state change", () => {
        const { testStore } = renderNavigation("/details");

        act(() => {
            testStore.dispatch(fetchDetails("book-1"));
        });

        const nextButton = screen.getByRole("button", { name: "navigation.nextBook" });
        expect(nextButton).toHaveProperty("disabled", true);

        // Rzeczywista zmiana stanu w store (useSelector + selektory) -> re-render
        act(() => {
            testStore.dispatch(fetchDetails("book-2"));
        });

        // Po dwóch książkach: currentIndex (1) < URLs.length - 1 (1) -> false dla book-2 (ostatnia)
        // nextButtonVisibleSelector: currentIndex < URLs.length - 1 -> 1 < 1 -> false
        // ale previousButtonVisibleSelector: currentIndex >= 1 -> true
        expect(screen.getByRole("button", { name: "navigation.previousBook" })).toHaveProperty("disabled", false);
    });
});

/*
 * Testy sprawdzają:
 * - proste selektory (booksSelector, isOnlineSelector, isLoadingSelector, errorMessageSelector,
 *   sortOrderDescendingSelector, currentSortColumnSelector, areFiltersVisibleSelector),
 * - selektory złożone oparte o createSelector (previousButtonVisibleSelector, currentURLSelector,
 *   nextButtonVisibleSelector, canAddToFavoritesSelector, getTableDataArgsSelector),
 * - przypadki brzegowe (puste listy URL-i, indeksy poza zakresem, brak klamrowania),
 * - memoizację createSelector: stabilność referencji obiektu przy niezmienionych wejściach,
 *   zmianę referencji po zmianie zależności oraz zachowanie referencji po zmianie niezależnej gałęzi.
 */
import { configureStore } from "@reduxjs/toolkit";
import { describe, it, expect, beforeEach } from "vitest";

import {
    booksSelector,
    isOnlineSelector,
    isLoadingSelector,
    errorMessageSelector,
    sortOrderDescendingSelector,
    currentSortColumnSelector,
    previousButtonVisibleSelector,
    currentURLSelector,
    nextButtonVisibleSelector,
    canAddToFavoritesSelector,
    getTableDataArgsSelector,
    areFiltersVisibleSelector,
} from "./selectors";

import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "../reducers";

import { storeBooks, setIsOnline, setIsLoading, showError, sortBooks, changePage, filterBooks, fetchDetails, showPreviousDetails, showNextDetails, toggleFiltersVisibility, cacheSupported, setIsFromNetwork } from "../actionCreators";

import { Book, BooksState } from "types";

// Helper function to create mock books
const createMockBooks = (count: number): Book[] => {
    return Array.from({ length: count }, (_, index) => ({
        id: `book-${index + 1}`,
        title: `Book ${index + 1}`,
        authors: [`Author ${index + 1}`],
        publishedDate: "2023",
        categories: ["Test"],
        language: "en",
    }));
};

describe("Redux selectors", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                books: booksReducer,
                cache: cacheReducer,
                dataSource: dataSourceReducer,
                details: detailsReducer,
                error: errorReducer,
                filtersVisibility: filtersVisibilityReducer,
                loading: loadingReducer,
                online: onlineReducer,
                removeBookModal: removeBookModalReducer,
            },
        });
    });

    describe("booksSelector", () => {
        it("should return empty array in initial state", () => {
            expect(booksSelector(store.getState())).toEqual([]);
        });

        it("should return the stored books array by reference", () => {
            const books = createMockBooks(3);
            store.dispatch(storeBooks(books));
            expect(booksSelector(store.getState())).toBe(store.getState().books.books);
        });
    });

    describe("isOnlineSelector", () => {
        it("should return true in initial state", () => {
            expect(isOnlineSelector(store.getState())).toBe(true);
        });

        it("should return false after setIsOnline(false)", () => {
            store.dispatch(setIsOnline(false));
            expect(isOnlineSelector(store.getState())).toBe(false);
        });

        it("should return true after setIsOnline(true) following offline", () => {
            store.dispatch(setIsOnline(false));
            store.dispatch(setIsOnline(true));
            expect(isOnlineSelector(store.getState())).toBe(true);
        });
    });

    describe("isLoadingSelector", () => {
        it("should return false in initial state", () => {
            expect(isLoadingSelector(store.getState())).toBe(false);
        });

        it("should return true after setIsLoading(true)", () => {
            store.dispatch(setIsLoading(true));
            expect(isLoadingSelector(store.getState())).toBe(true);
        });

        it("should return false after setIsLoading(false) following loading", () => {
            store.dispatch(setIsLoading(true));
            store.dispatch(setIsLoading(false));
            expect(isLoadingSelector(store.getState())).toBe(false);
        });
    });

    describe("errorMessageSelector", () => {
        it("should return empty string in initial state", () => {
            expect(errorMessageSelector(store.getState())).toBe("");
        });

        it("should return the message after showError with isError true", () => {
            store.dispatch(showError({ isError: true, errorMessage: "Błąd sieci" }));
            expect(errorMessageSelector(store.getState())).toBe("Błąd sieci");
        });

        it("should not change the message when showError has isError false", () => {
            store.dispatch(showError({ isError: true, errorMessage: "Pierwszy błąd" }));
            store.dispatch(showError({ isError: false, errorMessage: "Ignorowany" }));
            expect(errorMessageSelector(store.getState())).toBe("Pierwszy błąd");
        });
    });

    describe("sortOrderDescendingSelector", () => {
        it("should return false in initial state", () => {
            expect(sortOrderDescendingSelector(store.getState())).toBe(false);
        });

        it("should stay false after sorting by a new column", () => {
            store.dispatch(sortBooks("title"));
            expect(sortOrderDescendingSelector(store.getState())).toBe(false);
        });

        it("should toggle to true when the same column is sorted again", () => {
            store.dispatch(sortBooks("title"));
            store.dispatch(sortBooks("title"));
            expect(sortOrderDescendingSelector(store.getState())).toBe(true);
        });
    });

    describe("currentSortColumnSelector", () => {
        it("should return undefined in initial state", () => {
            expect(currentSortColumnSelector(store.getState())).toBeUndefined();
        });

        it("should return the sorted column after sortBooks", () => {
            store.dispatch(sortBooks("title"));
            expect(currentSortColumnSelector(store.getState())).toBe("title");
        });

        it("should return the latest column after sorting by another column", () => {
            store.dispatch(sortBooks("title"));
            store.dispatch(sortBooks("authors"));
            expect(currentSortColumnSelector(store.getState())).toBe("authors");
        });
    });

    describe("previousButtonVisibleSelector", () => {
        it("should return false when currentIndex is 0", () => {
            expect(previousButtonVisibleSelector(store.getState())).toBe(false);
        });

        it("should return true when currentIndex is 1", () => {
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(fetchDetails("urlB"));
            expect(previousButtonVisibleSelector(store.getState())).toBe(true);
        });

        it("should return true when currentIndex is greater than 1", () => {
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(fetchDetails("urlB"));
            store.dispatch(fetchDetails("urlC"));
            expect(previousButtonVisibleSelector(store.getState())).toBe(true);
        });
    });

    describe("currentURLSelector", () => {
        it("should return undefined for empty URL list", () => {
            expect(currentURLSelector(store.getState())).toBeUndefined();
        });

        it("should return the URL at the current index", () => {
            store.dispatch(fetchDetails("urlB"));
            store.dispatch(fetchDetails("urlA"));
            expect(currentURLSelector(store.getState())).toBe("urlA");
        });

        it("should return undefined when currentIndex exceeds list length after showNextDetails (no clamping)", () => {
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(showNextDetails());
            expect(currentURLSelector(store.getState())).toBeUndefined();
        });

        it("should return undefined when currentIndex is -1 (no clamping)", () => {
            store.dispatch(showPreviousDetails());
            expect(currentURLSelector(store.getState())).toBeUndefined();
        });

        it("should return undefined when currentIndex equals list length (no clamping)", () => {
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(showNextDetails());
            expect(currentURLSelector(store.getState())).toBeUndefined();
        });
    });

    describe("nextButtonVisibleSelector", () => {
        it("should return false for an empty URL list", () => {
            expect(nextButtonVisibleSelector(store.getState())).toBe(false);
        });

        it("should return false for a single-element list at index 0", () => {
            store.dispatch(fetchDetails("urlA"));
            expect(nextButtonVisibleSelector(store.getState())).toBe(false);
        });

        it("should return true for a two-element list at index 0", () => {
            store.dispatch(fetchDetails("urlB"));
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(showPreviousDetails());
            expect(nextButtonVisibleSelector(store.getState())).toBe(true);
        });

        it("should return false for a two-element list at the last index", () => {
            store.dispatch(fetchDetails("urlA"));
            store.dispatch(fetchDetails("urlB"));
            store.dispatch(showNextDetails());
            expect(nextButtonVisibleSelector(store.getState())).toBe(false);
        });
    });

    describe("canAddToFavoritesSelector", () => {
        it("should return true when both network and cache are supported", () => {
            store.dispatch(cacheSupported());
            expect(canAddToFavoritesSelector(store.getState())).toBe(true);
        });

        it("should return false when cache is not supported", () => {
            store.dispatch(setIsFromNetwork(true));
            expect(canAddToFavoritesSelector(store.getState())).toBe(false);
        });

        it("should return false when network is unavailable", () => {
            store.dispatch(cacheSupported());
            store.dispatch(setIsFromNetwork(false));
            expect(canAddToFavoritesSelector(store.getState())).toBe(false);
        });

        it("should return true when both network is available and cache is supported", () => {
            store.dispatch(cacheSupported());
            store.dispatch(setIsFromNetwork(true));
            expect(canAddToFavoritesSelector(store.getState())).toBe(true);
        });
    });

    describe("getTableDataArgsSelector", () => {
        it("should return initial args in the initial state", () => {
            expect(getTableDataArgsSelector(store.getState())).toEqual({
                pageNumber: 1,
                filter: {},
                sort: { currentSortColumn: undefined, isSortOrderDescending: false },
            });
        });

        it("should reflect the page number after changePage", () => {
            store.dispatch(changePage(3));
            expect(getTableDataArgsSelector(store.getState()).pageNumber).toBe(3);
        });

        it("should reflect the filter after filterBooks", () => {
            const filterArg = { title: "Book" } as BooksState["filter"];
            store.dispatch(filterBooks(filterArg));
            expect(getTableDataArgsSelector(store.getState()).filter).toEqual({ title: "Book" });
        });

        it("should reflect the sort column after sortBooks", () => {
            store.dispatch(sortBooks("title"));
            expect(getTableDataArgsSelector(store.getState()).sort.currentSortColumn).toBe("title");
        });
    });

    describe("createSelector memoization", () => {
        it("should keep the same object reference when inputs are unchanged", () => {
            const result1 = getTableDataArgsSelector(store.getState());
            const result2 = getTableDataArgsSelector(store.getState());
            expect(result1).toBe(result2);
        });

        it("should change the object reference when a dependency changes", () => {
            const result1 = getTableDataArgsSelector(store.getState());
            const filterArg = { title: "Book" } as BooksState["filter"];
            store.dispatch(filterBooks(filterArg));
            const result2 = getTableDataArgsSelector(store.getState());
            expect(result2).not.toBe(result1);
            expect(result2.filter).toEqual({ title: "Book" });
        });

        it("should keep the object reference when an unrelated branch changes", () => {
            const result1 = getTableDataArgsSelector(store.getState());
            store.dispatch(setIsLoading(true));
            const result2 = getTableDataArgsSelector(store.getState());
            expect(result2).toBe(result1);
        });
    });

    describe("areFiltersVisibleSelector", () => {
        it("should return true in initial state", () => {
            expect(areFiltersVisibleSelector(store.getState())).toBe(true);
        });

        it("should toggle visibility", () => {
            store.dispatch(toggleFiltersVisibility());
            expect(areFiltersVisibleSelector(store.getState())).toBe(false);
            store.dispatch(toggleFiltersVisibility());
            expect(areFiltersVisibleSelector(store.getState())).toBe(true);
        });
    });
});

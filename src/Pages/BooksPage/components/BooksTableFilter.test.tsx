// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, fireEvent } from "@testing-library/react";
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
import BooksTableFilter from "./BooksTableFilter";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";
import { toggleFiltersVisibility } from "store/actionCreators";
import { columns } from "models";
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

const renderFilter = () => {
    const testStore = createTestStore();
    const utils = render(
        <Provider store={testStore}>
            <table>
                <tbody>
                    <BooksTableFilter />
                </tbody>
            </table>
        </Provider>
    );
    return { testStore, ...utils };
};

describe("BooksTableFilter", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render the filtration area when filters are visible", () => {
        renderFilter();

        // areFiltersVisible = true w stanie początkowym -> obszar filtrów widoczny
        expect(document.getElementById("FiltrationArea")).not.toBeNull();
    });

    it("should not render the filtration area after toggleFiltersVisibility hides filters", () => {
        const { testStore } = renderFilter();

        // Rzeczywista zmiana stanu Redux -> komponent przerysowuje się i zwraca null
        testStore.dispatch(toggleFiltersVisibility());
        expect(testStore.getState().filtersVisibility.areFiltersVisible).toBe(false);

        expect(document.getElementById("FiltrationArea")).toBeNull();
    });

    it("should render one filter input for every searchable column field", () => {
        renderFilter();

        // Dokładnie tyle pól, ile kolumn definiuje model columns.fields
        const expectedFieldNames = ["title", "authors", "language", "categories", "subtitle", "publishedDate"];
        expect(columns.fields).toEqual(expectedFieldNames);

        expectedFieldNames.forEach(fieldName => {
            const input = document.getElementById(fieldName) as HTMLInputElement | null;
            expect(input).not.toBeNull();
            expect(input!.tagName).toBe("INPUT");
        });

        // 6 pól w wierszu filtrów, każde w osobnej komórce
        const filtrationArea = document.getElementById("FiltrationArea")!;
        expect(filtrationArea.querySelectorAll("td")).toHaveLength(6);
        expect(filtrationArea.querySelectorAll("input")).toHaveLength(6);
    });

    it("should dispatch real filterBooks with the entered value on input change", () => {
        const { testStore } = renderFilter();

        const authorsInput = document.getElementById("authors") as HTMLInputElement;
        fireEvent.change(authorsInput, { target: { value: "Adam" } });

        // filterBooks dispatchowane bezpośrednio (bez debouncu) w onChange
        expect(testStore.getState().books.filter).toEqual({ authors: "Adam" });
    });

    it("should remove empty fields from the dispatched filter", () => {
        const { testStore } = renderFilter();

        // Wpis do pola, a następnie wyczyszczenie go
        const titleInput = document.getElementById("title") as HTMLInputElement;
        fireEvent.change(titleInput, { target: { value: "Java" } });
        expect(testStore.getState().books.filter).toEqual({ title: "Java" });

        fireEvent.change(titleInput, { target: { value: "" } });

        // removeEmptyFields usuwa puste wartości -> pusty filtr
        expect(testStore.getState().books.filter).toEqual({});
    });

    it("should update Redux state after subsequent value changes in different fields", () => {
        const { testStore } = renderFilter();

        // Pierwsza zmiana
        fireEvent.change(document.getElementById("authors") as HTMLInputElement, {
            target: { value: "Adam" },
        });
        expect(testStore.getState().books.filter).toEqual({ authors: "Adam" });

        // Druga zmiana w innym polu -> oba pola trafiają do filtra
        fireEvent.change(document.getElementById("language") as HTMLInputElement, {
            target: { value: "en" },
        });
        expect(testStore.getState().books.filter).toEqual({ authors: "Adam", language: "en" });

        // Trzecia zmiana: wyczyszczenie pierwszego pola usuwa je z filtra
        fireEvent.change(document.getElementById("authors") as HTMLInputElement, {
            target: { value: "" },
        });
        expect(testStore.getState().books.filter).toEqual({ language: "en" });

        // Wpisanie tej samej wartości co obecny filtr nie zmienia stanu
        // (booksReducer ignoruje payload równy bieżącemu filtrowi)
        fireEvent.change(document.getElementById("language") as HTMLInputElement, {
            target: { value: "en" },
        });
        expect(testStore.getState().books.filter).toEqual({ language: "en" });
    });
});

/*
 * Testy komponentu RemoveBookButton (useAppDispatch + useCreateDebouncedCallback) sprawdzają:
 * - render przycisku identyfikowanego przez aria-label/data-content (RoundIconButton),
 * - brak zmiany stanu removeBookModal przed upływem 200 ms (debounce),
 * - po 200 ms rzeczywisty removeBookModalReducer ustawia isRemoveBookModalVisible
 *   na true i book na payload showRemoveBookModal({ id: bookID }).
 *
 * Uwaga: komponent nie renderuje tekstu - przycisk identyfikowany jest
 * przez aria-label ("removeBook" z buttonsFactory) oraz data-content (bookID).
 *
 * Izolacja: świeży store (createTestStore) z rzeczywistymi reducerami
 * i prawdziwy Provider z react-redux. Fake timers Vitest dla debouncera.
 * Brak mocków react-redux/reducerów/akcji.
 */
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";

import RemoveBookButton from "./RemoveBookButton";
import { booksReducer, cacheReducer, dataSourceReducer, detailsReducer, errorReducer, filtersVisibilityReducer, loadingReducer, onlineReducer, removeBookModalReducer } from "store/reducers";

// Root reducer złożony z tych samych rzeczywistych reducerów co w AppProvider.tsx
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

describe("RemoveBookButton", () => {
    const TEST_BOOK_ID = "book-id-123";
    let testStore: ReturnType<typeof createTestStore>;

    const renderButton = () =>
        render(
            <Provider store={testStore}>
                <RemoveBookButton bookID={TEST_BOOK_ID} />
            </Provider>
        );

    // RoundIconButton renderuje MUI IconButton z aria-label z buttonsFactory
    const getRemoveButton = () => screen.getByLabelText("removeBook");

    beforeEach(() => {
        testStore = createTestStore();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should render the button with aria-label and data-content matching bookID", () => {
        renderButton();

        const button = getRemoveButton();
        expect(button).toBeInTheDocument();
        expect(button).toHaveAttribute("data-content", TEST_BOOK_ID);
        // Przycisk nie jest wyłącony - RemoveBookButton nie podaje isDisabled
        expect(button).not.toBeDisabled();
    });

    it("should have initial removeBookModal state with visible false and book null", () => {
        // Weryfikacja rzeczywistego kształtu stanu początkowego removeBookModalReducer
        expect(testStore.getState().removeBookModal).toEqual({
            isRemoveBookModalVisible: false,
            book: null,
        });
    });

    it("should not change removeBookModal state before 200 ms after click (debounce)", () => {
        renderButton();

        fireEvent.click(getRemoveButton());

        // Debounce 200 ms (useCreateDebouncedCallback) - przed upływem czasu reducer nie działa
        act(() => {
            vi.advanceTimersByTime(199);
        });

        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(false);
        expect(testStore.getState().removeBookModal.book).toBeNull();
    });

    it("should update removeBookModal state via real reducer after 200 ms following showRemoveBookModal", () => {
        renderButton();

        fireEvent.click(getRemoveButton());

        act(() => {
            vi.advanceTimersByTime(200);
        });

        // Rzeczywisty removeBookModalReducer po showRemoveBookModal({ id: bookID })
        expect(testStore.getState().removeBookModal.isRemoveBookModalVisible).toBe(true);
        expect(testStore.getState().removeBookModal.book).toEqual({ id: TEST_BOOK_ID });
    });
});

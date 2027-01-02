import { configureStore } from "@reduxjs/toolkit";
import detailsReducer from "./detailsReducer";
import { fetchDetails, showPreviousDetails, showNextDetails } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("detailsReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                details: detailsReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().details).toEqual({
            booksWithDetailedInfo: [],
            currentBookWithDetailedInfoIndex: 0,
        });
    });

    it("should handle fetchDetails action for a new book", () => {
        const bookId = "book-1";
        store.dispatch(fetchDetails(bookId));
        expect(store.getState().details).toEqual({
            booksWithDetailedInfo: ["book-1"],
            currentBookWithDetailedInfoIndex: 0,
        });
    });

    it("should handle fetchDetails action for an existing book", () => {
        store.dispatch(fetchDetails("book-1"));
        store.dispatch(fetchDetails("book-2"));
        // Fetching book-1 again should move it to the end (or keep it, based on logic)
        // Wait, the logic: if (!includes) push. indexOf.
        // If it's already there, it doesn't push. It finds the index.
        store.dispatch(fetchDetails("book-1"));
        expect(store.getState().details).toEqual({
            booksWithDetailedInfo: ["book-1", "book-2"],
            currentBookWithDetailedInfoIndex: 0,
        });
    });

    it("should handle showPreviousDetails action", () => {
        store.dispatch(fetchDetails("book-1"));
        store.dispatch(fetchDetails("book-2"));
        store.dispatch(showPreviousDetails());
        expect(store.getState().details.currentBookWithDetailedInfoIndex).toBe(0);
    });

    it("should handle showNextDetails action", () => {
        store.dispatch(fetchDetails("book-1"));
        store.dispatch(showNextDetails());
        expect(store.getState().details.currentBookWithDetailedInfoIndex).toBe(1);
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().details;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().details).toBe(stateBefore);
    });
});

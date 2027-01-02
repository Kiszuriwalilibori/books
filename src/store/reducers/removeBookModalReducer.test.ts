import { configureStore } from "@reduxjs/toolkit";
import removeBookModalReducer from "./removeBookModalReducer";
import { showRemoveBookModal, closeRemoveBookModal } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("removeBookModalReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                removeBookModal: removeBookModalReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().removeBookModal).toEqual({
            isRemoveBookModalVisible: false,
            book: null,
        });
    });

    it("should handle showRemoveBookModal action", () => {
        const bookId = { id: "book-123" };
        store.dispatch(showRemoveBookModal(bookId));
        expect(store.getState().removeBookModal).toEqual({
            isRemoveBookModalVisible: true,
            book: { id: "book-123" },
        });
    });

    it("should handle closeRemoveBookModal action", () => {
        store.dispatch(showRemoveBookModal({ id: "book-123" }));
        store.dispatch(closeRemoveBookModal());
        expect(store.getState().removeBookModal).toEqual({
            isRemoveBookModalVisible: false,
            book: null,
        });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().removeBookModal;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().removeBookModal).toBe(stateBefore);
    });
});

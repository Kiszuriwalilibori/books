import { configureStore } from "@reduxjs/toolkit";
import errorReducer from "./errorReducer";
import { showError } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("errorReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                error: errorReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().error).toEqual({ errorMessage: "" });
    });

    it("should set errorMessage when isError is true", () => {
        store.dispatch(showError({ isError: true, errorMessage: "Something went wrong" }));
        expect(store.getState().error).toEqual({ errorMessage: "Something went wrong" });
    });

    it("should not change errorMessage when isError is false", () => {
        store.dispatch(showError({ isError: false, errorMessage: "Something went wrong" }));
        expect(store.getState().error).toEqual({ errorMessage: "" });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().error;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().error).toBe(stateBefore);
    });
});

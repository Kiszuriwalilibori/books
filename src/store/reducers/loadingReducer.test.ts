import { configureStore } from "@reduxjs/toolkit";
import loadingReducer from "./loadingReducer";
import { setIsLoading } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("loadingReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                loading: loadingReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().loading).toEqual({ isLoading: false });
    });

    it("should set isLoading to true when setIsLoading(true) is dispatched", () => {
        store.dispatch(setIsLoading(true));
        expect(store.getState().loading).toEqual({ isLoading: true });
    });

    it("should set isLoading to false when setIsLoading(false) is dispatched", () => {
        store.dispatch(setIsLoading(true));
        store.dispatch(setIsLoading(false));
        expect(store.getState().loading).toEqual({ isLoading: false });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().loading;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().loading).toBe(stateBefore);
    });
});

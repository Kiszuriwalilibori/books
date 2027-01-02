import { configureStore } from "@reduxjs/toolkit";
import cacheReducer from "./cacheReducer";
import { cacheSupported } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("cacheReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                cache: cacheReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().cache).toEqual({ isSupported: false });
    });

    it("should set isSupported to true when cacheSupported action is dispatched", () => {
        store.dispatch(cacheSupported());
        expect(store.getState().cache).toEqual({ isSupported: true });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().cache;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().cache).toBe(stateBefore);
    });
});

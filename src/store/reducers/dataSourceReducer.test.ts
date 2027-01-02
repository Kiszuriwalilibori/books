import { configureStore } from "@reduxjs/toolkit";
import dataSourceReducer from "./dataSourceReducer";
import { setIsFromNetwork } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("dataSourceReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                dataSource: dataSourceReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().dataSource).toEqual({ isNetwork: true });
    });

    it("should set isNetwork to false when setIsFromNetwork(false) is dispatched", () => {
        store.dispatch(setIsFromNetwork(false));
        expect(store.getState().dataSource).toEqual({ isNetwork: false });
    });

    it("should set isNetwork to true when setIsFromNetwork(true) is dispatched", () => {
        store.dispatch(setIsFromNetwork(false));
        store.dispatch(setIsFromNetwork(true));
        expect(store.getState().dataSource).toEqual({ isNetwork: true });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().dataSource;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().dataSource).toBe(stateBefore);
    });
});

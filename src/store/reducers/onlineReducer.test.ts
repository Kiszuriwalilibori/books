import { configureStore } from "@reduxjs/toolkit";
import onlineReducer from "./onlineReducer";
import { setIsOnline } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("onlineReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                online: onlineReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().online).toEqual({ isOnline: true });
    });

    it("should set isOnline to false when setIsOnline(false) is dispatched", () => {
        store.dispatch(setIsOnline(false));
        expect(store.getState().online).toEqual({ isOnline: false });
    });

    it("should set isOnline to true when setIsOnline(true) is dispatched", () => {
        store.dispatch(setIsOnline(false));
        store.dispatch(setIsOnline(true));
        expect(store.getState().online).toEqual({ isOnline: true });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().online;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().online).toBe(stateBefore);
    });
});

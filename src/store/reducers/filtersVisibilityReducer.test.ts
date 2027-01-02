import { configureStore } from "@reduxjs/toolkit";
import filtersVisibilityReducer from "./filtersVisibilityReducer";
import { toggleFiltersVisibility } from "../actionCreators";
import { describe, it, expect, beforeEach } from "vitest";

describe("filtersVisibilityReducer", () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                filtersVisibility: filtersVisibilityReducer,
            },
        });
    });

    it("should return the initial state", () => {
        expect(store.getState().filtersVisibility).toEqual({ areFiltersVisible: true });
    });

    it("should toggle areFiltersVisible from true to false", () => {
        store.dispatch(toggleFiltersVisibility());
        expect(store.getState().filtersVisibility).toEqual({ areFiltersVisible: false });
    });

    it("should toggle areFiltersVisible from false to true", () => {
        store.dispatch(toggleFiltersVisibility());
        store.dispatch(toggleFiltersVisibility());
        expect(store.getState().filtersVisibility).toEqual({ areFiltersVisible: true });
    });

    it("should handle unknown actions by returning the same state", () => {
        const stateBefore = store.getState().filtersVisibility;
        store.dispatch({ type: "UNKNOWN_ACTION" });
        expect(store.getState().filtersVisibility).toBe(stateBefore);
    });
});

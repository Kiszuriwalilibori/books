import { describe, it, expect, afterEach, vi } from "vitest";

import { MAX_RESULTS } from "config";
import createEndpoints from "./createEndpoints";

describe("createEndpoints", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should return a single endpoint when totalNumber is less than or equal to MAX_RESULTS", () => {
        const endpoints = createEndpoints("/volumes?", MAX_RESULTS - 1);

        expect(endpoints).toEqual(["/volumes?0"]);
    });

    it("should return endpoints with indices 0, MAX_RESULTS and 2 * MAX_RESULTS when totalNumber is greater than MAX_RESULTS", () => {
        const endpoints = createEndpoints("/volumes?", MAX_RESULTS * 2 + 1);

        expect(endpoints).toEqual(["/volumes?0", `/volumes?${MAX_RESULTS}`, `/volumes?${MAX_RESULTS * 2}`]);
        expect(endpoints).toHaveLength(3);
    });

    it("should return an empty array when totalNumber is 0", () => {
        const endpoints = createEndpoints("/volumes?", 0);

        expect(endpoints).toEqual(["/volumes?0"]);
    });

    it("should handle the boundary values MAX_RESULTS and MAX_RESULTS + 1", () => {
        const atBoundary = createEndpoints("/volumes?", MAX_RESULTS);
        const overBoundary = createEndpoints("/volumes?", MAX_RESULTS + 1);

        expect(atBoundary).toEqual(["/volumes?0"]);
        expect(overBoundary).toEqual(["/volumes?0", `/volumes?${MAX_RESULTS}`]);
    });
});

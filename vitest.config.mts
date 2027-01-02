import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        tsconfigPaths: true,
    },
    test: {
        globals: true,
        environment: "node",
        setupFiles: ["./src/test/setup.ts"],
        maxWorkers: 2,
    },
});

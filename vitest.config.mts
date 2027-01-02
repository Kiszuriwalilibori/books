import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vitest/config";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const reactReduxEntry = path.resolve(currentDir, "node_modules/react-redux/es/index.js");

export default defineConfig({
    resolve: {
        tsconfigPaths: true,
        // BooksTableFilter imports useSelector from the deep path
        // "react-redux/es/hooks/useSelector". That module only exports the
        // hook factory without the initialization side effect performed by
        // the "react-redux" main entry (initializeUseSelector), so the uSES
        // shim inside it is never set up and calling useSelector throws
        // "uSES not initialized!".
        // The alias unifies all deep imports to the canonical ES entry so a
        // single, initialized module instance is used. This mirrors what
        // bundlers do in production (single module graph per package).
        alias: [
            {
                find: "react-redux/es/hooks/useSelector",
                replacement: reactReduxEntry,
            },
        ],
    },
    test: {
        globals: true,
        environment: "node",
        setupFiles: ["./src/test/setup.ts"],
        maxWorkers: 2,
    },
});

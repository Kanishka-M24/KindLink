
import { defineConfig } from "vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { globSync } from "node:fs";

const rootDir = dirname(fileURLToPath(import.meta.url));

const htmlPages = globSync("html/**/*.html", {
    cwd: rootDir
});

const input = {
    main: resolve(rootDir, "index.html")
};

htmlPages.forEach((file, index) => {
    input[`page-${index}`] = resolve(rootDir, file);
});

export default defineConfig({
    build: {
        rollupOptions: {
            input
        }
    }
});

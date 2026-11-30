import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Windows: a lowercase drive letter in the working directory (e.g. "c:\..." from VS Code) makes
// Vitest load itself twice ("failed to find the current suite"). Normalise to an uppercase drive.
const fix = (p: string) => p.replace(/^([a-z]):/, (_, d: string) => `${d.toUpperCase()}:`);
const root = fix(fileURLToPath(new URL("./", import.meta.url)));

export default defineConfig({
  root,
  resolve: { alias: { "@": root } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    testTimeout: 20000,
    // Never call paid APIs in tests: Demo Mode on, keys removed (see tests/unit/setup.ts).
    setupFiles: ["tests/unit/setup.ts"],
  },
});

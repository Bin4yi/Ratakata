// Runs Vitest from a working directory with an UPPERCASE drive letter.
// On Windows, VS Code terminals often start in "c:\..." (lowercase); Vitest then loads two copies
// of itself and every test fails with "failed to find the current suite". Usage: node scripts/vitest.mjs run
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..").replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`);
const bin = join(root, "node_modules", "vitest", "vitest.mjs");
const r = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd: root, stdio: "inherit", env: process.env });
process.exit(r.status ?? 1);

/** Fails (exit 1) if any UI text/background pair is below WCAG AA. Usage: npm run contrast:check */
import { checkAll } from "../lib/contrast";

const rows = checkAll();
console.table(rows);
const bad = rows.filter((r) => !r.pass);
if (bad.length) {
  console.error(`✗ ${bad.length} pair(s) fail WCAG AA`);
  process.exit(1);
}
console.log(`✓ all ${rows.length} pairs pass WCAG AA`);

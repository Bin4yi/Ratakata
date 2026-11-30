/** Dev helper: light/dark check image for one raw asset. Usage: npx tsx scripts/check-asset.ts <raw.png> <out.png> */
import { readFileSync, writeFileSync } from "node:fs";
import { checkSheet, removeBackground } from "./lib/keying";

async function main() {
  const [inp, out] = process.argv.slice(2);
  const { png, method } = await removeBackground(readFileSync(inp));
  writeFileSync(out, await checkSheet(png, 400));
  console.log("background:", method);
}
main();

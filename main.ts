// The Keeper's Last Watch — entry checker.
// Run with Node 22.18+ :  node main.ts
// Validates the game bundle and prints a file manifest. No dependencies.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));
const required: string[] = [
  "game/index.html",
  "README.md",
  "LICENSE",
  "screenshots/01-room.png",
  "screenshots/02-tide-chart.png",
  "screenshots/03-keypad.png",
  "screenshots/04-escape.png",
];

let failures = 0;
function check(ok: boolean, label: string): void {
  console.log((ok ? "  ok   " : "  FAIL ") + label);
  if (!ok) failures++;
}

console.log("The Keeper's Last Watch — bundle check\n");
for (const rel of required) {
  const p = join(root, rel);
  check(existsSync(p) && statSync(p).size > 0, rel + (existsSync(p) ? ` (${statSync(p).size} bytes)` : " — missing"));
}

const html: string = readFileSync(join(root, "game/index.html"), "utf8");
check(!/https?:\/\//.test(html), "game/index.html makes no network requests (no http/https URLs)");
check(!/<script[^>]+src=/.test(html) && !/<link[^>]+href=/.test(html), "no external scripts or stylesheets");
check(html.includes("The Keeper's Last Watch"), "game title present");
check((html.match(/class="hotspot"/g) || []).length >= 8, "interactive hotspots present");
check(html.includes("0417") && html.includes("star") && html.includes("ironGear"), "puzzle chain present (keypad, sign dials, gear)");

console.log("\nManifest:");
function walk(dir: string, prefix: string): void {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, prefix + name + "/");
    else console.log(`  ${prefix}${name}  ${statSync(p).size} bytes`);
  }
}
walk(root, "");

console.log(failures === 0 ? "\nAll checks passed. Open game/index.html in a desktop browser to play." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

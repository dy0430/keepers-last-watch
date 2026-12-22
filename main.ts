// main.ts — Node 22, stdlib only
// Resolves its own directory, sets output dir, copies game/ and screenshots/,
// builds a dossier via vendor/makefun-game.ts, and writes output/dossier.json.

import { lstatSync, mkdirSync, readdirSync, renameSync } from 'node:fs';
import crypto from 'node:crypto';
import { join, dirname, relative, resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { buildDossier } from './vendor/makefun-game.ts';

// --- Resolve own directory (where this .ts lives) ---
const __dirname = dirname(new URL(import.meta.url).pathname);

// --- Output directory: env var or default ---
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// --- Copy game/ recursively to output/game ---
function copyGameSrc(src: string, dst: string): void {
  // Ensure dst directory exists
  mkdirSync(dst, { recursive: true });

  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const dstPath = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyGameSrc(srcPath, dstPath);
    } else {
      // Copy file: read then write
      const data = readFileSync(srcPath);
      writeFileSync(dstPath, data);
    }
  }
}

// --- Copy screenshots/ recursively to output/screenshots ---
function copyScreenshotsSrc(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue; // skip hidden files
    const srcPath = join(src, entry.name);
    const dstPath = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyScreenshotsSrc(srcPath, dstPath);
    } else {
      const data = readFileSync(srcPath);
      writeFileSync(dstPath, data);
    }
  }
}

// --- Main entry point ---
async function main(): Promise<void> {
  try {
    // Ensure output directory exists
    mkdirSync(outputDir, { recursive: true });

    // Copy game/ to output/game
    const gameSrc = join(__dirname, 'game');
    const gameDst = join(outputDir, 'game');
    try {
      copyGameSrc(gameSrc, gameDst);
    } catch (copyErr) {
      console.error(`Error copying game/: ${copyErr.message}`);
      process.exitCode = 1;
      return;
    }

    // Copy screenshots/ to output/screenshots
    const screenshotsSrc = join(__dirname, 'screenshots');
    const screenshotsDst = join(outputDir, 'screenshots');
    try {
      copyScreenshotsSrc(screenshotsSrc, screenshotsDst);
    } catch (copyErr) {
      console.error(`Error copying screenshots/: ${copyErr.message}`);
      process.exitCode = 1;
      return;
    }

    // Build dossier via vendor library
    const caps = {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    };

    const dossierBytes = buildDossier(outputDir, caps);
    const dossierPath = join(outputDir, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes);

    // Log a short summary line
    const hash = crypto.createHash('sha256').update(dossierBytes).digest('hex').slice(0, 8);
    console.log(`Dossier built: ${dossierPath} (hash: ${hash})`);
  } catch (err: any) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
// THE DROWNED HOUR — entry hand-in program.
//
// Copies the playable game (game/) and its screenshots (screenshots/) into the
// output directory and writes dossier.json there with the kit's buildDossier.
// The grader runs this in a sandbox with a read-only repository and a writable
// /output; locally MAKEFUN_OUTPUT_DIR stands in for /output.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The caps the gate holds this entry to (see RULES.txt): dossier text 160 KiB,
// at most 4 screenshots of 256 KiB each, game/ at most 993 entries / 48 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isHidden(name: string): boolean {
  return name.startsWith('.');
}

// Recursively copy one tree, skipping dotfiles and dot-directories so nothing
// like .gitkeep or .DS_Store ever reaches the output.
function copyTree(fromDir: string, toDir: string): number {
  let copied = 0;
  mkdirSync(toDir, { recursive: true });
  for (const entry of readdirSync(fromDir, { withFileTypes: true })) {
    if (isHidden(entry.name)) continue;
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) {
      copied += copyTree(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

function requireTree(name: string): string {
  const dir = join(repoRoot, name);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    throw new Error(`entry is missing its ${name}/ directory`);
  }
  return dir;
}

function main(): void {
  const gameDir = requireTree('game');
  const shotsDir = requireTree('screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html is missing');
  }

  // Start from a clean output so a re-run writes exactly the same bytes.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  const gameFiles = copyTree(gameDir, join(outputDir, 'game'));
  const shotFiles = copyTree(shotsDir, join(outputDir, 'screenshots'));
  if (shotFiles < 3 || shotFiles > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotFiles}`);
  }
  // Name each screenshot with its size so an over-cap image is obvious in
  // the log before the gate ever sees it (256 KiB each, cover first).
  for (const name of readdirSync(join(outputDir, 'screenshots')).sort()) {
    const bytes = statSync(join(outputDir, 'screenshots', name)).size;
    if (bytes > CAPS.screenshots.max_bytes) {
      throw new Error(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    }
    console.log(`  screenshots/${name}: ${bytes} bytes`);
  }

  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  const where = relative(process.cwd(), outputDir) || outputDir;
  console.log(`handed in ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes -> ${where}/`);
}

main();

// Hands the entry in. Needs Node 22.18 or later and nothing else.
// Copies game/ and screenshots/ to /output, then writes /output/dossier.json with make.fun's library.
// On your own computer, set MAKEFUN_OUTPUT_DIR to use another folder in place of /output.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The bounty's published limits. The grader refuses anything over them, so refuse it here first.
const bountyLimits: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1000,
};

/** Copies one folder fresh, so a file deleted from the entry cannot linger from an earlier local run. */
function handIn(folder: string): void {
  const target = join(outputDir, folder);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(entryDir, folder), target, { recursive: true, filter: (path) => basename(path) !== '.gitkeep' });
}

mkdirSync(outputDir, { recursive: true });
handIn('game');
handIn('screenshots');

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, bountyLimits));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`No dossier written: ${error.message}`);
  process.exitCode = 1;
}

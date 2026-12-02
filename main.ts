// Suncrest Hollow hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output folder
// and writes dossier.json there with the vendored make.fun library, so the
// judge reads exactly the game and screenshots shipped in the repo.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (existsSync(from)) cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
copyTree('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Suncrest Hollow: game, screenshots and dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`Suncrest Hollow: dossier refused: ${err.message}`);
  console.error(describeCaps(caps));
  process.exitCode = 1;
}

// A plain-words reminder of the caps buildDossier enforces, printed only
// when it refuses, so a local run says what to trim before submitting.
function describeCaps(c: DossierCaps): string {
  const lines = [
    'Caps in force for this entry:',
    `  dossier text at most ${c.text_max_bytes} bytes`,
    `  at most ${c.screenshots?.max} screenshots, each at most ${c.screenshots?.max_bytes} bytes`,
    `  game/ at most ${c.game_max_files} entries and ${c.game_max_bytes} bytes`,
    `  every game/ path at most ${c.game_path_max_bytes} bytes`,
    'Trim the named file or screenshot and run again.',
  ];
  return lines.join('\n');
}

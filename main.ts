// Lantern Tide hand-in (Node 22, standard library only): copies this repository's game/ and
// screenshots/ into the output directory and writes dossier.json with the vendored make.fun
// library, so the dossier matches what the scorer rebuilds byte for byte.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 3-4 screenshots of at most 256 KiB, game/ within 993 entries and 48 MiB,
// dossier text capped at 160 KiB. Passing them here makes a local run refuse what the scorer would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
// The grader reads /output as a different user than the one running this program, so every
// file and folder handed in is made world-readable (the output directory itself is untouched).
function makeReadable(dir: string): void {
  for (const name of readdirSync(dir)) {
    const entryPath = join(dir, name);
    if (statSync(entryPath).isDirectory()) { chmodSync(entryPath, 0o755); makeReadable(entryPath); }
    else chmodSync(entryPath, 0o644);
  }
}
makeReadable(out);
console.log('Lantern Tide handed in: game/, screenshots/ and dossier.json written to ' + out);

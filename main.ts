// SIGNALFALL's hand-in program (Node 22, standard library only).
// The game itself is static: game/index.html and its ES modules, loaded offline by the browser,
// with no library and no network request. This program copies game/ and screenshots/ beside
// itself to the output directory and writes dossier.json there, the summary the judge reads,
// using the vendored make.fun library.
//
// Play locally: `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gates this competition's dossier takes: 160 KiB of text, 4 screenshots of at most 256 KiB,
// 993 files and 48 MiB under game/, and paths under game/ of at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(join(output, 'screenshots'), { recursive: true });
cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps its run's output to itself, so print the refusal here and now: a local run
  // is where you read it before submitting.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

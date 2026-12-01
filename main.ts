// Emberwild — Last Light of the Vale
// A top-down 2D survival game: gather wood, stone and berries, craft a campfire, lean-to shelter and torch, and survive 3 day-night cycles against wolves.
//
// How to run locally:
// MAKEFUN_OUTPUT_DIR=./output node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

if (existsSync(join(outputDir, 'game'))) {
  rmSync(join(outputDir, 'game'), { recursive: true, force: true });
}
if (existsSync(join(outputDir, 'screenshots'))) {
  rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
}

cpSync(join(__dirname, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(__dirname, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossierJson = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossierJson);

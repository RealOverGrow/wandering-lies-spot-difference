// Wandering Lies — entry program for make.fun's spot-the-difference bounty.
// It hands the game in: copies game/ and screenshots/ into the output
// directory ($MAKEFUN_OUTPUT_DIR, default /output) and WRITES dossier.json
// there with the vendored buildDossier. It writes nowhere else — the repo
// tree may be read-only in the grading sandbox — and it asserts the gate
// before writing: game/index.html present, 3-4 screenshots, each PNG or
// JPEG and at most 256 KiB, finished dossier at most 1.5 MiB.
// Print is not delivery: the files under the output directory are.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SHOT_BYTES = 256 * 1024;
const MAX_DOSSIER_BYTES = 1536 * 1024;

function fail(reason: string): never {
  console.error('wandering-lies gate: ' + reason);
  process.exit(1);
}

/* ---- gate assertions, checked before anything is copied ---- */
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html missing');
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) fail('screenshots/ directory missing');
const shots = readdirSync(shotDir).filter((n) => /\.(png|jpe?g)$/i.test(n)).sort();
if (shots.length < 3 || shots.length > 4) fail('need 3-4 screenshots, found ' + shots.length);
for (const name of shots) {
  const bytes = readFileSync(join(shotDir, name));
  if (bytes.length > MAX_SHOT_BYTES) fail('screenshots/' + name + ' is ' + bytes.length + ' bytes, over 256 KiB');
  const isPng = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isPng && !isJpeg) fail('screenshots/' + name + ' is neither PNG nor JPEG');
}

/* ---- hand the game in: copy game/ + screenshots/, write dossier.json ---- */
mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

/* The scorer's caps for this bounty: dossier text budget, at most 4
   screenshots of at most 256 KiB, and the game tree limits. */
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: MAX_SHOT_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
};
let dossier: Uint8Array;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  fail('buildDossier refused: ' + (err instanceof Error ? err.message : String(err)));
}
if (dossier.length > MAX_DOSSIER_BYTES) {
  fail('dossier.json would be ' + dossier.length + ' bytes, over 1.5 MiB');
}
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);

/* Delivery is files on disk under the output directory, not stdout. */
for (const rel of ['game/index.html', 'dossier.json', ...shots.map((s) => 'screenshots/' + s)]) {
  if (!existsSync(join(out, rel))) fail('output missing ' + rel);
}
console.log('wandering-lies: gate ok — game/index.html, ' + shots.length +
  ' screenshots, dossier.json ' + dossier.length + ' bytes -> ' + dossierPath);

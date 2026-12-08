// Copies the Stockfish WASM engine (lite, single-threaded) from node_modules into public/engine
// so Vite serves it as a static asset. Runs automatically before `dev` and `build`.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'stockfish', 'bin');
const dest = join(root, 'public', 'engine');
mkdirSync(dest, { recursive: true });
for (const file of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) {
  const from = join(src, file);
  if (!existsSync(from)) {
    console.warn(`[copy-engine] ${file} not found; the built-in fallback AI will be used.`);
    continue;
  }
  copyFileSync(from, join(dest, file));
}
console.log('[copy-engine] Stockfish engine copied to public/engine');

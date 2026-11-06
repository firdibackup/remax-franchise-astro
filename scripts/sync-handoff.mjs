import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const source = new URL('../../remax-franchise-landing-v2/handoff/', import.meta.url);
const root = new URL('../', import.meta.url);
mkdirSync(new URL('src/data/handoff/', root), { recursive: true });
for (const name of ['content.mjs', 'manifest.json', 'countries.json', 'globe-points.json', 'HANDOFF.md']) {
  cpSync(new URL(name, source), new URL('src/data/handoff/' + name, root));
}
cpSync(new URL('public/assets/', source), new URL('public/assets/', root), { recursive: true });
console.log('Synced authoritative handoff from ' + fileURLToPath(source));

// Adds sounds from SFX Kit by Wyzowl (free for any use, CC0): https://github.com/wyzowl/sfx-kit
//   node scripts/get-sounds.mjs                     lists every sound in the kit
//   node scripts/get-sounds.mjs pop-small-in ...    adds those sounds
// Files go to public/sfx/kit/. Lengths and sync points go to src/lib/sounds.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const source = 'https://raw.githubusercontent.com/wyzowl/sfx-kit/main/';
const get = async (path) => {
  const res = await fetch(source + path, { signal: AbortSignal.timeout(40000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res;
};

const kit = await (await get('sounds.json')).json();
if (kit.license !== 'CC0-1.0') throw new Error(`The licence is now "${kit.license}". Read it before using these sounds.`);
const wanted = process.argv.slice(2);
if (!wanted.length) for (const s of kit.sounds) console.log(`${s.id.padEnd(32)} ${s.duration.toFixed(2)}s  ${s.description}`);

const index = join(root, 'src/lib/sounds.json');
const have = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
mkdirSync(join(root, 'public/sfx/kit'), { recursive: true });
await Promise.all(wanted.map(async (id) => {
  const s = kit.sounds.find((x) => x.id === id);
  if (!s) throw new Error(`No sound called "${id}"`);
  writeFileSync(join(root, `public/sfx/kit/${id}.wav`), Buffer.from(await (await get(s.file)).arrayBuffer()));
  have[id] = { seconds: s.duration, sync: s.sync.at, about: s.description };
}));
if (wanted.length) {
  writeFileSync(index, JSON.stringify(Object.fromEntries(Object.entries(have).sort()), null, 2) + '\n');
  console.log(`Added ${wanted.length}. ${Object.keys(have).length} sounds in total.`);
}

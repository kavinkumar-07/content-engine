// Makes the small sound effects from scratch, so there is nothing to license. Run: npm run sfx
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RATE = 44100;
let seed = 1;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function save(name, length, sample) {
  const n = Math.round(length * RATE);
  const out = new Float64Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    out[i] = sample(i / RATE, i) * Math.min(1, (n - i) / 300) * Math.min(1, i / 40);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  const wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
  out.forEach((v, i) => wav.writeInt16LE(Math.round((v / peak) * 0.9 * 32767), 44 + i * 2));
  writeFileSync(join(import.meta.dirname, '..', 'public', 'sfx', `${name}.wav`), wav);
}

const sweep = (from, to, length) => {
  let phase = 0;
  return (t) => Math.sin((phase += (2 * Math.PI * (from + (to - from) * Math.min(1, t / length))) / RATE));
};

const pop = sweep(320, 820, 0.06);
save('pop', 0.11, (t) => pop(t) * Math.exp(-t * 32));

const hop = sweep(210, 460, 0.13);
save('hop', 0.18, (t) => hop(t) * Math.exp(-t * 14));

const low = sweep(150, 46, 0.12);
save('thud', 0.34, (t) => low(t) * Math.exp(-t * 13) + noise() * 0.25 * Math.exp(-t * 70));

save('tick', 0.05, (t) => noise() * Math.exp(-t * 130) + Math.sin(2 * Math.PI * 1900 * t) * 0.4 * Math.exp(-t * 110));

save('ding', 0.9, (t) => (Math.sin(2 * Math.PI * 1046.5 * t) + 0.5 * Math.sin(2 * Math.PI * 1568 * t) + 0.2 * Math.sin(2 * Math.PI * 2093 * t)) * Math.exp(-t * 6));

// Adds quiet background music to a rendered video. The picture isn't touched, so a new mix takes seconds.
//   node scripts/mix.mjs <video folder> <rendered.mp4> <out.mp4>
// Reads mix.json in the video's folder:
//   music: a file in public/music, start: where to begin in it (seconds)
//   underVoice, inPauses: how loud the music is compared with the voice, in dB
//   silent: moments where the music stops, in seconds after the end of a spoken word
// Needs a full ffmpeg. Set FFMPEG to its path if it is not on your PATH.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [folder, input, output] = process.argv.slice(2), root = join(import.meta.dirname, '..');
const ffmpeg = process.env.FFMPEG || 'ffmpeg', RATE = 48000, BLOCK = 480; // 10 ms
const plan = JSON.parse(readFileSync(join(root, 'src/videos', folder, 'mix.json'), 'utf8'));
const voice = JSON.parse(readFileSync(join(root, 'src/videos', folder, 'voice.json'), 'utf8'));
const read = (args, channels) => {
  const b = execFileSync(ffmpeg, ['-v', 'error', ...args, '-vn', '-ac', String(channels), '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 29 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
};
const sound = read(['-i', input], 2), spoken = read(['-i', join(root, 'public/voice', `${folder}.wav`)], 1);
// Even out the music, and lower the range where speech is clearest
const music = read(['-ss', String(plan.start), '-i', join(root, 'public/music', plan.music), '-af', 'loudnorm=I=-20:LRA=4:TP=-3,highpass=f=70,equalizer=f=2500:t=q:w=0.8:g=-5,lowpass=f=9000'], 2);

const db = (v) => 10 ** (v / 20), frames = sound.length / 2, seconds = frames / RATE;
const power = (a, from, to) => { let p = 0; for (let i = from; i < to; i++) p += (a[i] ?? 0) ** 2; return Math.sqrt(p / (to - from)); };
const blocks = Array.from({ length: Math.ceil(frames / BLOCK) }, (_, i) => power(spoken, i * BLOCK, (i + 1) * BLOCK));
const loudest = [...blocks].sort((a, b) => b - a), talking = loudest[Math.floor(blocks.length * 0.05)] * 0.06;
const voiceLevel = Math.sqrt(blocks.filter((v) => v > talking).reduce((s, v) => s + v * v, 0) / blocks.filter((v) => v > talking).length);
const musicLevel = power(music, 0, Math.min(music.length, frames * 2));
const stops = (plan.silent ?? []).map(({ line, afterWord, from, to }) => [voice.lines[line][afterWord][1] + from, voice.lines[line][afterWord][1] + to]);

const mixed = new Float32Array(sound.length);
let level = db(plan.inPauses), gate = 1;
for (let b = 0; b < blocks.length; b++) {
  const t = (b * BLOCK) / RATE;
  let speech = false;
  for (let k = -25; k <= 12; k++) if ((blocks[b + k] ?? 0) > talking) { speech = true; break; } // goes down just before a word, comes back a little after
  const wantLevel = db(speech ? plan.underVoice : plan.inPauses), wantGate = stops.some(([a, z]) => t >= a && t < z) ? 0 : 1;
  const l0 = level, g0 = gate;
  level += (wantLevel - level) * (wantLevel < level ? 0.12 : 0.03);
  gate += Math.sign(wantGate - gate) * Math.min(Math.abs(wantGate - gate), 0.12);
  for (let i = 0; i < BLOCK; i++) {
    const f = b * BLOCK + i, x = i / BLOCK, at = f / RATE;
    if (f >= frames) break;
    const g = (l0 + (level - l0) * x) * (g0 + (gate - g0) * x) * Math.min(1, at / 0.5) * Math.min(1, (seconds - at) / 1.5) * (voiceLevel / musicLevel);
    for (const c of [0, 1]) mixed[f * 2 + c] = sound[f * 2 + c] + (music[f * 2 + c] ?? 0) * g;
  }
}
const raw = `${output}.f32`, format = ['-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', raw];
writeFileSync(raw, Buffer.from(mixed.buffer));
const loud = Number([...spawnSync(ffmpeg, ['-hide_banner', '-nostats', ...format, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]);
execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', input, ...format, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `volume=${(-14 - loud).toFixed(2)}dB,alimiter=limit=0.82:level=false`, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', output]);
rmSync(raw);
console.log(`${output}: ${seconds.toFixed(1)} s, was ${loud} LUFS, music stops at ${stops.map(([a, z]) => `${a.toFixed(1)}-${z.toFixed(1)} s`).join(', ') || 'no point'}`);

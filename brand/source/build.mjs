// Rebuilds every file in brand/ from kay.mjs and wordmark.mjs.
//   node brand/source/build.mjs            everything
//   node brand/source/build.mjs youtube    only the PNG files with "youtube" in the name
// The PNG files need Chrome or Edge. Set CHROME to its path if it is not found.
import { mkdirSync, mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { colors as c, logo, kay, poses, pages, outfits, dressed } from './kay.mjs';
import { wordmark as w } from './wordmark.mjs';

const brand = join(dirname(fileURLToPath(import.meta.url)), '..');
const save = (file, text) => {
  mkdirSync(dirname(join(brand, file)), { recursive: true });
  writeFileSync(join(brand, file), text.trim() + '\n');
};
const svg = (width, height, body, title, box = `0 0 ${width} ${height}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${width}" height="${height}" role="img"><title>${title}</title>${body}</svg>`;
const at = (x, y, size, body) => `<g transform="translate(${x} ${y}) scale(${size / 100})">${body}</g>`;
const name = (x, baseline, size, color) => `<path transform="translate(${x - (w.left * size) / 100} ${baseline}) scale(${size / 100})" fill="${color}" d="${w.path}"/>`;
const nameWidth = (size) => ((w.right - w.left) * size) / 100;
const box = (width, height, fill, x = 0, y = 0) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;

const only = process.argv[2];
let png = []; // [file, width, height, svg markup or html, transparent]

// ---- logo ----
const looks = {
  ink: { color: c.ink, eye: c.white },
  white: { color: c.white, eye: c.ink },
};
for (const [look, o] of Object.entries(looks)) {
  const mark = svg(1024, 1024, logo(o), 'Kay, the Kavinkumar M logo', '0 0 100 100');
  const wide = svg(1920, 300, at(0, 0, 100, logo(o)) + name(112, 78, 80, o.color), 'Kavinkumar M', '0 0 640 100');
  const stacked = svg(1300, 1000, at(119, 0, 400, logo(o)) + name((650 - nameWidth(100)) / 2, 484, 100, o.color), 'Kavinkumar M', '0 0 650 500');
  for (const [kind, art, width, height] of [['kay', mark, 1024, 1024], ['wide', wide, 1920, 300], ['stacked', stacked, 1300, 1000]]) {
    save(`logo/${kind}-${look}.svg`, art);
    png.push([`logo/${kind}-${look}.png`, width, height, art, true]);
  }
  save(`logo/plain-k-${look}.svg`, svg(1024, 1024, logo({ ...o, face: false }), 'K', '0 0 100 100'));
}

// ---- poses and outfits ----
for (const [pose, draw] of Object.entries(poses)) save(`poses/${pose}.svg`, svg(900, 900, draw(), `Kay: ${pose}`, '-20 -50 150 150'));
for (const outfit of outfits) save(`outfits/${outfit}.svg`, svg(1000, 1000, dressed(outfit), `Kay wearing ${outfit}`, '0 0 100 100'));

// ---- profile picture ----
png.push(['profile/profile-picture.png', 1024, 1024, svg(1024, 1024, box(1024, 1024, c.sky) + at(205, 205, 614, logo()), 'Kay')]);

// ---- banners ----
const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@500;800&display=block">';
const tokens = (width, y0, y1, bar, seed) => {
  let s = seed, out = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = y0; y < y1; y += bar * 1.75) {
    for (let x = -r() * 60; x < width;) {
      const len = bar * (1.6 + r() * 4.5);
      out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${len.toFixed(0)}" height="${bar}" rx="${bar / 2}" fill="${r() < 0.07 ? c.spark : r() < 0.4 ? c.sky : r() < 0.45 ? c.white : c.slate}"/>`;
      x += len + bar * 0.7;
    }
  }
  return out;
};
// Kay asks, measures, explains, then celebrates
const bars = [18, 30, 42, 66].map((h, i) => `<rect x="${112 + i * 17}" y="${92 - h}" width="12" height="${h}" fill="${i === 3 ? c.spark : c.white}"/>`).join('');
const story = (x, floor, size, gap) => {
  const y = floor - size * 0.92;
  return at(x, y, size, kay({ tilt: -5, look: [1, -6] }) + [[34, -5, 3], [44, -16, 4.5], [59, -29, 7]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c.white}"/>`).join('')) +
    at(x + gap, y, size, pages(12) + kay({ arm: 48, look: [1, -3], mood: 'wide' })) +
    at(x + gap * 2, y, size, bars + kay({ arm: 48, look: [1.5, 1] })) +
    at(x + gap * 3.45, y - size * 0.1, size, kay({ arm: -20, leg: -12, tilt: -8, mood: 'happy' }));
};
// LinkedIn: Kay didn't believe the sign. The profile photo covers the lower left, so that part stays empty.
const sign = (x, y, size, t) => `<text x="${x}" y="${y}" font-family="Gabarito" font-weight="800" font-size="${size}" text-anchor="middle" fill="${c.ink}">${t}</text>`;
const reach = { arm: 48, look: [-2.5, -3.5] };
const hand = (fill, id) => `<mask id="${id}"><rect x="-20" y="-20" width="160" height="130" fill="#000"/>${kay({ ...reach, color: '#fff', eye: '#fff' })}</mask><g mask="url(#${id})">${box(40, 40, fill, 84, 28)}</g>`;
const notHand = `<clipPath id="not-hand"><path clip-rule="evenodd" d="M-20 -20H160V110H-20ZM84.500 28H124V68H84.500Z"/></clipPath><g clip-path="url(#not-hand)">${kay(reach)}</g>`;
const drips = `<rect x="89" y="54" width="3.600" height="17" rx="1.800" fill="${c.spark}"/><rect x="97" y="54" width="3.600" height="10" rx="1.800" fill="${c.spark}"/><circle cx="90.800" cy="78" r="2.300" fill="${c.spark}"/>`;
const wetPaint = box(322, 324, c.spark, 1262) + `<g transform="rotate(-3 1386 84)">${box(190, 104, c.white, 1291, 32)}${sign(1386, 76, 42, 'WET')}${sign(1386, 117, 42, 'PAINT')}</g>` +
  at(1103, 98.600, 245, hand(c.sky, 'print')) + at(985, 98.600, 245, notHand + hand(c.spark, 'hand') + drips);
png.push(['profile/linkedin-banner.png', 1584, 396, `${font}<div style="position:relative;width:1584px;height:396px;background:${c.sky};color:${c.ink};font-family:Gabarito,sans-serif">
<svg viewBox="0 0 1584 396" style="position:absolute;inset:0">${box(1584, 72, c.ink, 0, 324)}${tokens(1584, 336, 396, 14, 11)}${wetPaint}</svg>
<div style="position:absolute;left:412px;top:100px;font-size:66px;line-height:1.06;font-weight:800;letter-spacing:-.02em">I test what<br>everyone assumes.</div></div>`]);
// YouTube: phones only show the middle 1235 x 338 (x 407 to 1642, y 407 to 745).
png.push(['profile/youtube-banner.png', 2048, 1152, svg(2048, 1152, box(2048, 1152, c.sky) + box(2048, 422, c.ink, 0, 730) + tokens(2048, 752, 1152, 30, 5) + name(432, 700, 64, c.ink) + story(880, 730, 126, 168), 'Kavinkumar M')]);

// ---- link preview for this repo, set by hand in the GitHub settings ----
png.push(['profile/github-preview.png', 1280, 640, `${font}<div style="position:relative;width:1280px;height:640px;background:${c.sky};color:${c.ink};font-family:Gabarito,sans-serif">
<div style="position:absolute;left:80px;top:150px;width:660px"><div style="font-size:104px;line-height:.98;font-weight:800;letter-spacing:-.02em">Content Engine</div>
<div style="font-size:38px;line-height:1.25;font-weight:500;margin-top:28px">Real engineering experiments, turned into short videos</div></div>
<svg viewBox="0 0 1280 640" style="position:absolute;inset:0">${box(1280, 70, c.ink, 0, 570)}${tokens(1280, 584, 640, 16, 3)}${at(800, 234, 365, pages(9) + kay({ arm: 48, look: [1, -3], mood: 'wide' }))}</svg></div>`]);

// ---- overview used in the brand guide ----
const sheet = [
  box(1600, 1000, c.white), box(800, 600, c.sky), at(250, 60, 300, logo()), name(400 - nameWidth(80) / 2, 490, 80, c.ink),
  ...[['hello', c.white], ['think', c.mist], ['point', c.white], ['happy', c.spark], ['carry', c.sky], ['wait', c.ink]].map(([pose, bg], i) => {
    const x = 800 + (i % 3) * (800 / 3), y = Math.floor(i / 3) * 300;
    return box(800 / 3 + 1, 300, bg, x, y) + at(x + 62, y + 110, 135, poses[pose](bg === c.ink ? { color: c.white, eye: c.ink } : {}));
  }),
  ...outfits.map((o, i) => box(400, 400, [c.mist, c.white, c.mist, c.sky][i], i * 400, 600) + at(i * 400 + 75, 675, 250, dressed(o, { id: `sheet-${o}`, accent: i === 3 ? c.slate : c.sky }))),
].join('');
png.push(['overview.png', 1600, 1000, svg(1600, 1000, sheet, 'Kay: logo, poses and outfits')]);

// ---- colours for code ----
save('colors.json', JSON.stringify(c, null, 2));

// ---- PNG files ----
if (only) png = png.filter(([file]) => file.includes(only));
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chrome) {
  console.log('SVG files saved. No Chrome or Edge found, so the PNG files were not rebuilt.');
} else {
  const run = promisify(execFile), work = mkdtempSync(join(tmpdir(), 'kay-'));
  const one = async ([file, width, height, art, clear], i) => {
    const page = join(work, `${i}.html`);
    writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden;height:100%;scrollbar-width:none}svg{display:block}</style>${art}`);
    mkdirSync(dirname(join(brand, file)), { recursive: true });
    await run(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(work, `p${i}`)}`, `--window-size=${width},${height}`, '--virtual-time-budget=4000', ...(clear ? ['--default-background-color=00000000'] : []), `--screenshot=${join(brand, file)}`, pathToFileURL(page).href], { timeout: 45000 });
  };
  for (let i = 0; i < png.length; i += 6) await Promise.all(png.slice(i, i + 6).map((p, j) => one(p, i + j)));
  try { rmSync(work, { recursive: true, force: true }); } catch { /* Chrome can hold its temp files for a moment */ }
  console.log(`Saved the SVG files and ${png.length} PNG files.`);
}

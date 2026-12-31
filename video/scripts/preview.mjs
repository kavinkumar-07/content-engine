// Shows many frames of a video on one page, in seconds and without a full render.
//   node scripts/preview.mjs <video folder> <export name> <first frame> <step> [count] [columns] [scale]
// Saves out/preview-<first>-<step>.png. Needs Chrome or Edge (set CHROME to its path if it is not found).
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [folder, name, first = 0, step = 10, count = 24, columns = 8, scale = 0.25] = process.argv.slice(2).map((v, i) => (i > 1 ? Number(v) : v));
const root = join(import.meta.dirname, '..');
const out = join(root, 'out');
mkdirSync(out, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'preview-'));

// Small stand-ins for the parts of Remotion the videos use, so a frame can be drawn without a browser player.
const remotion = `
  import React from 'react';
  export { Easing } from ${JSON.stringify(join(root, 'node_modules/remotion/dist/cjs/easing.js'))};
  export const useCurrentFrame = () => globalThis.previewFrame;
  export const useVideoConfig = () => ({ fps: 30, width: 1080, height: 1920 });
  export const AbsoluteFill = ({ style, children }) => React.createElement('div', { style: { position: 'absolute', inset: 0, ...style } }, children);
  export const Sequence = () => null;
  export const Audio = () => null;
  export const staticFile = (f) => f;
`;
const file = join(root, 'node_modules', '.preview.mjs');
await build({
  stdin: {
    contents: `import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import * as video from './src/videos/${folder}/Video';
      export const draw = (f) => { globalThis.previewFrame = f; return renderToStaticMarkup(React.createElement(video.${name})); };`,
    resolveDir: root, loader: 'tsx',
  },
  bundle: true, platform: 'node', format: 'esm', outfile: file, jsx: 'automatic', logLevel: 'error',
  external: ['react', 'react-dom', 'react-dom/*'],
  plugins: [{ name: 'stand-ins', setup(b) {
    b.onResolve({ filter: /^remotion$/ }, () => ({ path: 'remotion', namespace: 'stub' }));
    b.onResolve({ filter: /^@remotion\/google-fonts\// }, (a) => ({ path: a.path.split('/').pop(), namespace: 'font' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: remotion, resolveDir: root, loader: 'js' }));
    b.onLoad({ filter: /.*/, namespace: 'font' }, (a) => ({ contents: `export const loadFont = () => ({ fontFamily: '${a.path}' });` }));
  } }],
});
const { draw } = await import(pathToFileURL(file).href);

const w = Math.round(1080 * scale), h = Math.round(1920 * scale), gap = 6;
const cells = Array.from({ length: count }, (_, i) => first + i * step).map((f) =>
  `<div class="cell"><div class="frame">${draw(f)}</div><b>${f}</b></div>`).join('');
const page = join(work, 'page.html');
writeFileSync(page, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@500;800&display=block">
<style>*{margin:0;box-sizing:border-box}body{background:#777;display:grid;grid-template-columns:repeat(${columns},${w}px);gap:${gap}px;overflow:hidden}
.cell{position:relative;width:${w}px;height:${h}px;overflow:hidden}.frame{position:absolute;width:1080px;height:1920px;transform:scale(${scale});transform-origin:0 0}
b{position:absolute;right:0;bottom:0;background:#000;color:#fff;font:16px monospace;padding:3px}</style>${cells}`);

const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
const png = join(out, `preview-${first}-${step}.png`);
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(work, 'profile')}`,
  `--window-size=${columns * (w + gap) - gap},${Math.ceil(count / columns) * (h + gap) - gap}`, '--virtual-time-budget=5000', `--screenshot=${png}`, pathToFileURL(page).href], { timeout: 60000, stdio: 'ignore' });
try { rmSync(work, { recursive: true, force: true }); } catch { /* Chrome can hold its temp files for a moment */ }
console.log(png);

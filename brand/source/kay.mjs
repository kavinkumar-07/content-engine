// Kay: the letter K with two eyes. One source for the logo, the poses and the video templates.
// Everything is drawn in a 100 x 100 box and returned as SVG markup.

export const colors = {
  sky: '#6cc8ff',
  ink: '#0b0d10',
  white: '#ffffff',
  spark: '#ff7a2f',
  mist: '#e4f5ff', // pale sky, for quiet backgrounds
  slate: '#3d5566', // muted fill inside outfits on a sky background
};

const BODY = 'M10.5 10.5H41.5V89.5H10.5Z';
const ARM = 'M36 53V45.5L66.5 10.5H92.5L58 53Z';
const LEG = 'M36 47H58L92.5 89.5H66.5L36 57Z';
const WHOLE = 'M10.5 10.5H41.5V41L66.5 10.5H92.5L61 50L92.5 89.5H66.5L41.5 59V89.5H10.5Z';
const JOINT = { x: 46, y: 50, r: 9.5 };

// The stroke rounds every corner by the same amount.
const paint = (c) => `fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"`;

// lid closes the open and wide eyes smoothly: 1 is open, 0 is shut.
export function eyes({ color = colors.white, look = [0, 0], mood = 'open', lid = 1 } = {}) {
  const y = 30 + look[1];
  return [21, 35].map((x0) => {
    const x = x0 + look[0];
    if (mood === 'wide') return lid === 1 ? `<circle cx="${x}" cy="${y}" r="6.3" fill="${color}"/>` : `<ellipse cx="${x}" cy="${y}" rx="6.3" ry="${Math.max(1.6, 6.3 * lid)}" fill="${color}"/>`;
    if (mood === 'happy') return `<path d="M${x - 4.2} ${y + 3}Q${x} ${y - 9} ${x + 4.2} ${y + 3}" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (mood === 'shut') return `<path d="M${x - 4.4} ${y}H${x + 4.4}" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>`;
    return `<ellipse cx="${x}" cy="${y}" rx="5" ry="${Math.max(1.6, 7 * lid)}" fill="${color}"/>`;
  }).join('');
}

// The logo. Pass face: false for the plain K.
export const logo = ({ color = colors.ink, eye = colors.white, face = true } = {}) =>
  `<path d="${WHOLE}" ${paint(color)}/>${face ? eyes({ color: eye }) : ''}`;

// Kay in motion. arm, leg and tilt are degrees away from the logo.
export function kay({ color = colors.ink, eye = colors.white, arm = 0, leg = 0, tilt = 0, look = [0, 0], mood = 'open', lid = 1 } = {}) {
  const limb = (d, deg) => `<path d="${d}" ${paint(color)} transform="rotate(${deg} ${JOINT.x} ${JOINT.y})"/>`;
  return `<g transform="rotate(${tilt} 26 92)"><path d="${BODY}" ${paint(color)}/>` +
    `<circle cx="${JOINT.x}" cy="${JOINT.y}" r="${JOINT.r}" fill="${color}"/>` +
    `${limb(ARM, arm)}${limb(LEG, leg)}${eyes({ color: eye, look, mood, lid })}</g>`;
}

// A stack of pages resting on Kay's level arm (use with arm: 48).
export const pages = (count, { height = 5.4, x = 57, width = 44, floor = 41, color = colors.white, from = Infinity, extra = colors.spark } = {}) =>
  Array.from({ length: count }, (_, i) => {
    const nudge = (((i * 37) % 7) - 3) * 0.4;
    return `<rect x="${(x + nudge).toFixed(1)}" y="${(floor - (i + 1) * height).toFixed(2)}" width="${width}" height="${(height * 0.78).toFixed(2)}" fill="${i < from ? color : extra}"/>`;
  }).join('');

const dots = (list) => list.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');

// color and eye can be swapped for dark backgrounds: poses.wait({ color: '#ffffff', eye: '#0b0d10' })
export const poses = {
  hello: (o) => kay({ arm: -8, ...o }),
  point: (o) => kay({ arm: 48, look: [1.5, 1], ...o }),
  think: (o) => kay({ tilt: -5, look: [1, -6], ...o }) + dots([[34, -8, 3, colors.sky], [44, -21, 4.5, colors.sky], [60, -37, 7, colors.sky]]),
  happy: (o) => kay({ arm: -20, leg: -12, tilt: -8, mood: 'happy', ...o }),
  carry: (o) => pages(9) + kay({ arm: 48, look: [1, -3], mood: 'wide', ...o }),
  wait: (o) => kay({ look: [-1.5, 3], mood: 'shut', ...o }) + dots([[16, -14, 5, colors.sky], [34, -14, 5, colors.spark], [52, -14, 5, colors.sky]]),
};

// Outfits: Kay wears the topic from the neck down. Each one uses a single kind of mark plus a little spark.
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fills = {
  tokens(a) {
    const r = random(7);
    let out = '';
    for (let y = 9; y < 98; y += 8.6) {
      for (let x = 4; x < 100;) {
        const w = 6 + r() * 16;
        out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="5" rx="2.5" fill="${r() < 0.12 ? colors.spark : r() < 0.5 ? a : colors.white}"/>`;
        x += w + 3;
      }
    }
    return out;
  },
  steps: (a) => Array.from({ length: 6 }, (_, i) => `<path d="M0 ${12 + i * 17}H100" stroke="${i === 4 ? colors.spark : a}" stroke-width="9"/>`).join(''),
  waves: (a) => Array.from({ length: 14 }, (_, i) => {
    const y = 2 + i * 8;
    return `<path d="M0 ${y}C20 ${y - 12} 35 ${y + 12} 55 ${y}S85 ${y - 12} 104 ${y}" fill="none" stroke="${i === 7 ? colors.spark : i % 2 ? a : colors.white}" stroke-width="4"/>`;
  }).join(''),
  cells(a) {
    const r = random(21);
    let out = '';
    for (let y = 0; y < 11; y++) {
      for (let x = 0; x < 11; x++) {
        const v = r();
        out += `<rect x="${(x * 9.2 + 1).toFixed(1)}" y="${(y * 9.2 + 1).toFixed(1)}" width="7.2" height="7.2" fill="${v < 0.07 ? colors.spark : v < 0.45 ? a : v < 0.75 ? colors.white : '#26323c'}"/>`;
      }
    }
    return out;
  },
};
export const outfits = Object.keys(fills);

// id must be unique on the page. Use accent: colors.slate on a sky background.
export const dressed = (outfit, { id = `kay-${outfit}`, accent = colors.sky } = {}) =>
  `<mask id="${id}"><path d="${WHOLE}" ${paint('#ffffff')}/></mask>` +
  `<g mask="url(#${id})"><rect width="100" height="100" fill="${colors.ink}"/>${fills[outfit](accent)}` +
  `<path d="M0 0H44.5V47H0Z" fill="${colors.ink}"/></g>${eyes()}`;

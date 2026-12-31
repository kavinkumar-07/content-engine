import { Easing } from 'remotion';

export const ease = {
  linear: Easing.linear,
  in: Easing.in(Easing.quad),
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  back: Easing.out(Easing.back(1.9)), // goes a little past the end, then settles
};

// Keyframes: [frame, value, how to arrive]. Holds the first and last value outside the range.
export type Key = [number, number, ((t: number) => number)?];
export function track(f: number, keys: Key[]): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, how = ease.inOut] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f < f1) return v0 + (v1 - v0) * how((f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Height of a jump at frame f: 0 on the ground, `height` at the top.
export const jump = (f: number, start: number, length: number, height: number) => {
  const t = (f - start) / length;
  return t <= 0 || t >= 1 ? 0 : 4 * height * t * (1 - t);
};

// The squash after landing at frame `at`: compresses, rebounds, settles.
export const land = (f: number, at: number, amount = 0.2) => {
  const t = f - at;
  return t < 0 || t > 30 ? 0 : amount * Math.exp(-t / 5.5) * Math.cos(t / 2.6);
};

// A hit that shakes something and dies out.
export const shake = (f: number, at: number, amount: number) => {
  const t = f - at;
  return t < 0 || t > 24 ? 0 : amount * Math.exp(-t / 5) * Math.sin(t * 1.9);
};

// A fixed random number for a whole number, so every render is the same.
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Kay blinks every few seconds. Returns how open the eyes are.
export const blink = (f: number, extra: number[] = []) => {
  const every = 96;
  const block = Math.floor(f / every);
  const times = [block * every + 30 + Math.floor(rand(block + 3) * 50), ...extra];
  return Math.min(...times.map((at) => (f < at || f > at + 7 ? 1 : Math.abs((f - at) / 3.5 - 1))));
};

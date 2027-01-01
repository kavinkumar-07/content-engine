import React from 'react';
import { colors, kay } from '../../../brand/source/kay.mjs';
import { clamp, ease } from './motion';

export type Pose = {
  x: number; y: number; scale: number; // where Kay's feet are, in pixels
  arm?: number; leg?: number; tilt?: number; squash?: number;
  look?: number[]; mood?: string; lid?: number; eye?: string;
  bored?: number; // 0 to 1: heavy eyelids, for when Kay is not impressed
};

// Anything in `load` sits on Kay's arm and moves with it. It is drawn in Kay's own 100 x 100 space.
export const Kay: React.FC<Pose & { load?: React.ReactNode }> = ({ x, y, scale, arm = 0, leg = 0, tilt = 0, squash = 0, look = [0, 0], mood = 'open', lid = 1, eye, bored = 0, load }) => (
  <g transform={`translate(${x} ${y}) scale(${scale * (1 + squash * 0.7)} ${scale * (1 - squash)}) rotate(${tilt}) translate(-51 -92)`}>
    {load && <g transform={`rotate(${arm - LEVEL} 46 50)`}>{load}</g>}
    <g dangerouslySetInnerHTML={{ __html: kay({ arm, leg, look, mood, lid, eye }) }} />
    {bored > 0 && <rect x={13 + look[0]} y={20 + look[1]} width={Math.min(29, 31 - look[0])} height={2.5 + bored * 14} fill={colors.ink} />}
  </g>
);

export const LEVEL = 48; // the arm angle that holds things flat
export const ARM_TOP = 36.8; // height of the level arm in Kay's space
export const ARM_X = 69; // middle of the part that carries things

export type Offset = (i: number) => { x?: number; y?: number; turn?: number };

// A pile of thin sheets on the arm. `offset` lets every sheet lag, slide in or wobble by itself.
export const SHEET = 2.05;
export const Sheets: React.FC<{ count: number; offset?: Offset; color?: string; width?: number }> = ({ count, offset, color = colors.white, width = 41 }) => (
  <>
    {Array.from({ length: Math.ceil(count) }, (_, i) => {
      const o = offset?.(i) ?? {};
      const nudge = (((i * 37) % 7) - 3) * 0.32;
      const cx = ARM_X + nudge + (o.x ?? 0);
      const cy = ARM_TOP - (i + 0.5) * SHEET - 0.4 + (o.y ?? 0);
      return <rect key={i} x={cx - width / 2} y={cy - SHEET * 0.36} width={width} height={SHEET * 0.72} rx={0.3} fill={color} transform={`rotate(${o.turn ?? 0} ${cx} ${cy})`} />;
    })}
  </>
);

// The question: one small egg. x and y are the point it stands on.
export const Egg: React.FC<{ x: number; y: number; scale?: number; turn?: number; squash?: number; eyes?: number; look?: number }> = ({ x, y, scale = 1, turn = 0, squash = 0, eyes = 0, look = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale * (1 + squash * 0.7)} ${scale * (1 - squash)})`}>
    <path d="M0 -25C6.2 -25 10.6 -15.5 10.6 -9.6A10.6 9.6 0 0 1 -10.6 -9.6C-10.6 -15.5 -6.2 -25 0 -25Z" fill={colors.white} />
    <path d="M-5.6 -14.5C-5 -17.6 -3.6 -20 -2 -21.2" fill="none" stroke={colors.mist} strokeWidth={2.2} strokeLinecap="round" />
    {eyes > 0 && [-3.6, 3.6].map((e) => <ellipse key={e} cx={e + look} cy={-10.5} rx={2} ry={Math.max(0.4, 3 * eyes)} fill={colors.ink} />)}
  </g>
);

// What Kay thinks, in a bubble. x and y are the tip of the tail, `left` is how far the bubble reaches to the left of it.
export const Says: React.FC<{ f: number; from: number; to: number; x: number; y: number; text: string; width: number; left?: number; size?: number; font: string }> = ({ f, from, to, x, y, text, width, left = 60, size = 60, font }) => {
  const s = ease.back(clamp((f - from) / 8)) * (1 - ease.in(clamp((f - to + 5) / 5)));
  if (f < from || f >= to) return null;
  const h = size * 1.75;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 0L10 -44H62Z" fill={colors.white} />
      <rect x={-left} y={-34 - h} width={width} height={h} rx={h * 0.4} fill={colors.white} />
      <text x={width / 2 - left} y={-34 - h / 2 + size * 0.33} fontFamily={font} fontSize={size} fontWeight={800} textAnchor="middle" fill={colors.ink} letterSpacing="-0.02em">{text}</text>
    </g>
  );
};

export const Sweat: React.FC<{ f: number; from: number; x: number; y: number }> = ({ f, from, x, y }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((f - from - i * 7) % 22) / 22;
      if (f < from + i * 7 || t < 0) return null;
      const px = x - 10 - i * 14 - t * 44;
      const py = y + i * 22 - 70 * t + 150 * t * t;
      return <path key={i} d="M0 -13C5 -5 8 -1 8 4A8 8 0 0 1 -8 4C-8 -1 -5 -5 0 -13Z" transform={`translate(${px} ${py}) rotate(${-28 + t * 40}) scale(${1.7 * (1 - t * 0.5)})`} fill={colors.white} opacity={t > 0.8 ? (1 - t) * 5 : 1} />;
    })}
  </>
);

// Two puffs that shoot out sideways when something lands.
export const Dust: React.FC<{ f: number; at: number; x: number; y: number; reach: number }> = ({ f, at, x, y, reach }) => {
  const t = (f - at) / 14;
  if (t < 0 || t > 1) return null;
  const go = 1 - (1 - t) ** 3;
  return (
    <>
      {[-1, 1].flatMap((side) => [0, 1, 2].map((i) => (
        <circle key={`${side}${i}`} cx={x + side * (reach + go * (30 + i * 50))} cy={y - 14 - go * i * 26} r={(1 - t) * (28 - i * 6)} fill={colors.white} />
      )))}
    </>
  );
};

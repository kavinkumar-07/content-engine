import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { colors } from '../../../../brand/source/kay.mjs';
import { wordmark } from '../../../../brand/source/wordmark.mjs';
import { Caption, font } from '../../lib/Caption';
import { Dust, Kay, Sweat } from '../../lib/Kay';
import { blink, clamp, ease, jump, land, mix, rand, shake, track } from '../../lib/motion';
import { type Cue, Sounds } from '../../lib/Sounds';
import type { TimedLine } from '../../lib/timing';

// No voice in this one, so the beats are plain frame numbers (30 per second).
const T = {
  wake: 14, zoom: 40, push: 68,
  meet: 78, arm: 106, leg: 134, plans: 164,
  two: 208, zero: 238, second: 268, show: 274, six: 324,
  look: 372, down: 382, shove: 398, windup: 424, kick: 434, seven: 456, top: 494,
  wish: 462, more: 512,
};
export const newYearFrames = 594;

const W = 1080;
const FLOOR = 1520;
const NAME = 1.42; // size of the name on screen
const BIG = 6.2;
const SMALL = 3.3;

// The name without its K. Kay is the K.
const letters = wordmark.path.split('Z').filter(Boolean).slice(2).map((p) => `${p}Z`).join('');

const say: [number, string][] = [
  [T.meet, 'This is Kay.'], [T.arm, 'One arm.'], [T.leg, 'One leg.'], [T.plans, 'Big plans.'],
  [T.two, 'Learned.'], [T.zero, 'Built.'], [T.second, 'Presented.'], [T.six, 'Won as a team.'],
  [T.look, "What's next?"],
];
const lines: TimedLine[] = say.map(([from, text]) => ({
  id: text, from, to: from,
  words: text.split(' ').map((word, i) => ({ text: word, mark: false, newCaption: false, from: from + i * 4, to: from + i * 4 + 4 })),
}));

/* ---------- The digits ---------- */

const DIGIT = 430;
const TOP = FLOOR - 296; // where Kay stands on a digit
const places = [150, 402, 656, 912];

const Digit: React.FC<{ x: number; char: string; color?: string; y?: number; turn?: number; squash?: number }> = ({ x, char, color = colors.white, y = 0, turn = 0, squash = 0 }) => (
  <g transform={`translate(${x} ${FLOOR + y}) rotate(${turn}) scale(${1 + squash * 0.6} ${1 - squash})`}>
    <text x={0} y={0} fontFamily={font} fontWeight={800} fontSize={DIGIT} textAnchor="middle" fill={color}>{char}</text>
  </g>
);

const Digits: React.FC<{ f: number }> = ({ f }) => {
  const rise = (at: number) => (1 - ease.back(clamp((f - at + 12) / 11))) * 420;
  // Every digit hops once when the new year lands.
  const cheer = (i: number) => -jump(f, T.seven + 8 + (3 - i) * 4, 13, 70) - jump(f, T.more + (3 - i) * 5, 13, 46);
  const shove = f > T.shove && f < T.windup - 4 ? Math.sin(f * 2.2) * 2.5 : 0;
  const away = Math.max(0, f - T.kick);
  const drop = clamp((f - T.seven + 11) / 11);
  return (
    <>
      <Digit x={places[0]} char="2" y={rise(T.two) + cheer(0)} squash={land(f, T.two, 0.09)} />
      <Digit x={places[1]} char="0" y={rise(T.zero) + cheer(1)} squash={land(f, T.zero, 0.09)} />
      <Digit x={places[2]} char="2" y={rise(T.second) + cheer(2)} squash={land(f, T.second, 0.09)} />
      {away < 40 && <Digit x={places[3] + shove + away * 23} char="6" y={rise(T.six) - away * 44 + away * away * 1.5} squash={land(f, T.six, 0.09)} turn={away * 11} />}
      {f > T.seven - 11 && <Digit x={places[3]} char="7" color={colors.spark} y={-1600 * (1 - ease.in(drop)) - jump(f, T.seven, 12, 60) - jump(f, T.more, 13, 46)} squash={land(f, T.seven, 0.16) + land(f, T.seven + 12, 0.1) + land(f, T.top, 0.08)} turn={(1 - drop) * -14} />}
    </>
  );
};

/* ---------- What Kay shows ---------- */

// A small board that comes up beside Kay, with a chart that grows.
const Board: React.FC<{ f: number }> = ({ f }) => {
  const up = track(f, [[T.show, 0], [T.show + 12, 1, ease.back], [T.six - 22, 1], [T.six - 13, 0, ease.in]]);
  return (
    <g transform={`translate(938 ${FLOOR + (1 - up) * 620})`}>
      <path d="M0 -300V120" stroke={colors.ink} strokeWidth={14} />
      <rect x={-112} y={-560} width={224} height={270} rx={14} fill={colors.white} />
      {[70, 125, 190].map((tall, i) => {
        const h = tall * ease.back(clamp((f - T.show - 10 - i * 6) / 9));
        return <rect key={i} x={-78 + i * 56} y={-322 - h} width={42} height={Math.max(0, h)} rx={4} fill={i === 2 ? colors.ink : colors.sky} />;
      })}
    </g>
  );
};

// The team's cup. x and y are the point it stands on.
const Cup: React.FC<{ x: number; y: number; size: number; turn: number }> = ({ x, y, size, turn }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill={colors.white}>
    <path d="M-34 -112H-56C-60 -78 -46 -62 -24 -58M34 -112H56C60 -78 46 -62 24 -58" fill="none" stroke={colors.white} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-40 -128H40C40 -78 30 -46 8 -40V-20H28V0H-28V-20H-8V-40C-30 -46 -40 -78 -40 -128Z" stroke={colors.white} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/* ---------- Kay ---------- */

const hop = (f: number, from: number, to: number, a: number[], b: number[], height: number) => {
  const t = clamp((f - from) / (to - from));
  return { x: mix(a[0], b[0], t), y: mix(a[1], b[1], t) - 4 * height * t * (1 - t) };
};

const Star: React.FC<{ f: number }> = ({ f }) => {
  const x0 = 80 - 5.1 * NAME; // left edge of the name
  const small = (68.1 * NAME) / 84; // Kay as tall as a capital letter
  const zoom = track(f, [[T.zoom, 1], [T.zoom + 15, BIG / small, ease.inOut]]);
  const home = 110;
  const stage = 415;
  const camera = track(f, [[T.zoom, home], [T.zoom + 15, stage, ease.inOut]]);

  const lane = [stage, FLOOR];
  const on = (i: number) => [places[i] + (i ? -8 : 28), TOP];
  const front = [places[2] - 62, FLOOR + 40];

  let at = { x: camera, y: FLOOR };
  if (f >= T.two - 22) at = hop(f, T.two - 20, T.two, lane, on(0), 330);
  if (f >= T.zero - 14) at = hop(f, T.zero - 14, T.zero, on(0), on(1), 190);
  if (f >= T.second - 14) at = hop(f, T.second - 14, T.second, on(1), on(2), 190);
  if (f >= T.six - 14) at = hop(f, T.six - 14, T.six, on(2), on(3), 230);
  if (f >= T.down) at = hop(f, T.down, T.down + 13, on(3), front, 130);
  if (f >= T.shove) at = { x: front[0] + track(f, [[T.shove, 0], [T.shove + 6, 32], [T.windup - 4, 32], [T.windup + 4, -80], [T.kick, 44, ease.in], [T.kick + 10, 0]]), y: front[1] - jump(f, T.windup + 3, 14, 70) - jump(f, T.seven, 15, 120) };
  if (f >= T.top - 17) at = hop(f, T.top - 17, T.top, front, [places[3] - 26, TOP], 300);
  const party = f > T.top ? Math.max(0, f - T.top - 14) : 0;
  const bounce = party ? jump(party % 26, 0, 14, 62) * (f < newYearFrames - 24 ? 1 : 0) + jump(f, T.more, 13, 0) : 0;

  const scale = f < T.zoom + 15 ? small * zoom : track(f, [[T.two - 20, BIG], [T.two - 2, SMALL]]);
  const spin = track(f, [[T.arm + 2, 0], [T.arm + 6, 16], [T.arm + 20, -360, ease.inOut]]);

  const arm = (f < T.arm + 20 ? spin : 0)
    + track(f, [[T.push - 8, 0], [T.push - 2, 10], [T.push + 3, 50, ease.out], [T.meet + 2, 50], [T.meet + 8, -10, ease.back], [T.arm - 4, 0]])
    + (f > T.meet + 8 && f < T.arm - 6 ? Math.sin((f - T.meet - 8) / 2.6) * 14 : 0)
    + track(f, [[T.plans, 0], [T.plans + 7, -22, ease.back], [T.two - 24, -22], [T.two - 16, 10], [T.two, 0]])
    + track(f, [[T.zero, 0], [T.zero + 5, -24, ease.back], [T.zero + 14, 0]])
    + track(f, [[T.show, 0], [T.show + 9, 24, ease.back], [T.show + 16, 14], [T.show + 23, 26], [T.six - 20, 26], [T.six - 12, 0], [T.six - 2, 0], [T.six + 5, -10, ease.back], [T.look - 6, -10], [T.look, 0], [T.shove - 6, 0], [T.shove + 2, 42, ease.back], [T.windup - 4, 42], [T.windup + 4, -10], [T.kick, -26], [T.kick + 12, 0], [T.top, -6]])
    + (f > T.top ? Math.sin((f - T.top) / 3.4) * 16 * clamp((newYearFrames - 8 - f) / 14) : 0);
  const leg = track(f, [[T.leg + 2, 0], [T.leg + 7, 16], [T.leg + 13, -66, ease.out], [T.leg + 19, -40], [T.leg + 23, -62], [T.plans - 3, 0], [T.windup, 0], [T.kick - 4, 22], [T.kick + 1, -52, ease.out], [T.kick + 12, 0]])
    + (bounce > 4 ? 8 : 0);
  const tilt = track(f, [[T.wake + 8, 0], [T.push - 8, 0], [T.push - 2, -7], [T.push + 3, 8, ease.out], [T.meet + 4, 0], [T.leg + 6, 0], [T.leg + 13, -9], [T.plans - 6, -9], [T.plans, 0], [T.plans + 7, -7], [T.two - 24, -7], [T.two - 14, 9], [T.two, 0],
    [T.six + 2, 0], [T.six + 9, -7, ease.back], [T.look - 8, -7], [T.look, 0],
    [T.down, 0], [T.shove, 0], [T.shove + 4, 11], [T.windup - 4, 11], [T.windup + 4, 10], [T.kick, -20, ease.out], [T.kick + 12, 0]]);
  const squash = land(f, T.zoom + 15, 0.12) + track(f, [[T.push - 8, 0], [T.push - 3, 0.1], [T.push + 3, -0.05], [T.push + 9, 0]]) + track(f, [[T.plans - 2, 0], [T.plans + 7, -0.09, ease.back], [T.two - 28, -0.05], [T.two - 21, 0.17], [T.two - 15, -0.12], [T.two - 1, 0]])
    + land(f, T.two, 0.2) + land(f, T.zero, 0.2) + land(f, T.second, 0.16) + land(f, T.six, 0.22) + land(f, T.down + 13, 0.16) + land(f, T.seven + 15, 0.18) + land(f, T.top, 0.2)
    + (party && party % 26 >= 14 ? land(party % 26, 14, 0.12) : 0) + Math.sin(f / 12) * (f > T.zoom + 15 ? 0.008 : 0);

  const look = [
    track(f, [[T.wake + 6, 0], [T.wake + 9, 4], [T.wake + 15, 4], [T.wake + 18, -3.5], [T.wake + 23, -3.5], [T.wake + 26, 0], [T.push - 11, 0], [T.push - 8, 4], [T.push + 8, 4], [T.meet, 0], [T.leg - 2, 0], [T.leg + 3, 3], [T.plans - 4, 3], [T.plans, 1.5],
      [T.two + 2, -3.5], [T.two + 8, 4], [T.two + 9, -3.5], [T.two + 15, 4], [T.zero, 1], [T.second, 0], [T.show + 4, 4], [T.show + 20, 4], [T.show + 24, -1], [T.six - 18, -1], [T.six - 12, 3], [T.six, 0], [T.six + 8, 3], [T.look - 10, 3], [T.down, 0], [T.down + 8, 4], [T.kick + 10, 4], [T.seven - 6, 3.5], [T.seven + 22, 3.5], [T.top, 0]]),
    track(f, [[T.arm - 2, 0], [T.arm + 3, -4], [T.arm + 20, 0], [T.leg, 0], [T.leg + 6, 6], [T.plans - 4, 6], [T.plans + 3, -8], [T.two - 24, -8], [T.two - 18, 0], [T.two + 2, 4], [T.two + 15, 4], [T.zero, 0], [T.six + 2, 0], [T.six + 8, -5], [T.look - 10, -5], [T.look, 7], [T.down - 3, 7], [T.down + 8, 0], [T.seven - 14, 0], [T.seven - 8, -7], [T.seven + 2, 1]]),
  ];
  const mood = (f > T.zero && f < T.zero + 15) || (f > T.show + 24 && f < T.six - 14) || (f > T.six + 16 && f < T.look - 3) || (f > T.top - 8) || (f > T.arm + 12 && f < T.leg - 3) ? 'happy'
      : (f > T.push - 11 && f < T.push + 8) || (f > T.plans && f < T.two - 16) || (f > T.six && f <= T.six + 16) || (f > T.shove && f < T.windup - 2) || (f > T.seven - 14 && f < T.top - 8) ? 'wide' : 'open';
  const awake = clamp((f - T.wake) / 4);
  const strain = f > T.shove + 4 && f < T.windup - 4 ? Math.sin(f * 2.6) * 2.4 : 0;

  // The other letters: part of the name first, then pushed off the screen.
  const gone = ease.in(clamp((f - T.push) / 11)) * 1500;
  // The cup stands on Kay's hand, wherever the arm is.
  const cup = track(f, [[T.six + 1, 0], [T.six + 10, 1, ease.back], [T.look - 8, 1], [T.look - 1, 0, ease.in]]);
  const a = ((arm + tilt) * Math.PI) / 180;
  const hand = [at.x + scale * (-5 + 33.5 * Math.cos(a) + 39.5 * Math.sin(a)), at.y + scale * (-42 + 33.5 * Math.sin(a) - 39.5 * Math.cos(a))];
  return (
    <>
      {gone < 1500 && (
        <g transform={`translate(${camera + gone} ${FLOOR}) scale(${zoom}) translate(${-home} 0) rotate(${gone / 90})`}>
          <g transform={`translate(${x0} 0) scale(${NAME})`}><path d={letters} fill={colors.ink} /></g>
        </g>
      )}
      <Kay x={at.x + strain} y={at.y - bounce} scale={scale} arm={arm} leg={leg} tilt={tilt} squash={squash} look={look} mood={mood}
        lid={awake * blink(f, [T.wake + 27, T.meet + 4, T.leg - 3, T.second + 3, T.down + 14])} eye={f < T.wake ? colors.ink : colors.white} />
      {cup > 0 && <Cup x={hand[0]} y={hand[1] - 6} size={cup} turn={Math.sin(f / 5) * 3} />}
      {f > T.shove + 4 && f < T.windup && <Sweat f={f} from={T.shove + 5} x={at.x - 128} y={FLOOR - 200} />}
      <Dust f={f} at={T.seven} x={places[3] + 6} y={FLOOR} reach={128} />
    </>
  );
};

/* ---------- The celebration ---------- */

const Confetti: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: 90 }, (_, i) => {
      const t = f - T.seven - 2 - rand(i + 400) * 46;
      if (t < 0) return null;
      const side = i % 2 ? 1 : -1;
      const x = 540 - side * 600 + side * (rand(i) * 1050) * (1 - Math.exp(-t / 14)) + Math.sin(t / 7 + i) * 16;
      const y = 1250 - (900 + rand(i + 90) * 620) * (1 - Math.exp(-t / 13)) + t * t * 0.16 + t * 2;
      const color = [colors.white, colors.spark, colors.white, colors.mist][i % 4];
      return <rect key={i} x={-13} y={-6} width={26} height={12} rx={2} fill={color} transform={`translate(${x} ${y}) rotate(${t * (6 + rand(i + 7) * 9) + i * 40}) scale(1 ${Math.cos(t / 4 + i)})`} />;
    })}
  </>
);

const Wish: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: 'absolute', left: 80, top: 210, width: 960, fontFamily: font, color: colors.ink }}>
    <div style={{ fontWeight: 800, fontSize: 178, lineHeight: 0.98, letterSpacing: '-0.025em' }}>
      {['Happy', 'New Year!'].map((row, i) => {
        const t = clamp((f - T.wish - i * 5) / 9);
        return <div key={row} style={{ opacity: clamp(t * 3), transform: `translateY(${(1 - ease.back(t)) * 60}px) rotate(${(1 - ease.back(t)) * -4}deg)`, transformOrigin: '0 100%' }}>{row}</div>;
      })}
    </div>
    <div style={{ fontWeight: 500, fontSize: 56, lineHeight: 1.15, marginTop: 30, opacity: clamp((f - T.more) / 8), transform: `translateY(${(1 - ease.out(clamp((f - T.more) / 10))) * 24}px)` }}>More to learn, more to build,<br />more opportunities for all of us.</div>
  </div>
);

// Kay's landings on 2-0-2-6 climb a scale, and the 7 ends it.
export const sounds: Cue[] = [
  [T.wake, 'pop-small-in', 0.8], [T.wake + 9, 'click-tap-soft', 0.8], [T.wake + 18, 'click-tap-soft', 0.8], [T.zoom + 15, 'pop-medium-in', 0.6],
  [T.push, 'impact-medium-soft', 0.9], [T.push + 3, 'swish-soft', 0.6],
  [T.meet + 3, 'pop-medium-bubble', 0.8], [T.arm + 5, 'move-spin', 0.7], [T.leg + 8, 'move-spring', 0.9], [T.plans + 4, 'tone-ding-mid', 0.7],
  [T.two - 20, 'pop-small-bubble', 0.8], [T.two, 'impact-light-soft', 1], [T.two, 'tone-step-1', 1],
  [T.zero - 14, 'pop-small-bubble', 0.7], [T.zero, 'impact-light-soft', 1], [T.zero, 'tone-step-2', 1],
  [T.second - 14, 'pop-small-bubble', 0.7], [T.second, 'impact-light-soft', 1], [T.second, 'tone-step-3', 1],
  [T.show + 7, 'pop-medium-in', 0.6], ...[0, 6, 12].map((i): Cue => [T.show + 15 + i, 'data-tick', 1]), [T.show + 28, 'foley-card-touch', 0.35],
  [T.six - 14, 'pop-small-bubble', 0.7], [T.six, 'impact-light-soft', 1], [T.six, 'tone-step-4', 1], [T.six + 8, 'notification-success-sparkle', 1],
  [T.down, 'pop-small-bubble', 0.6], [T.down + 13, 'impact-light-soft', 0.9], [T.shove + 3, 'transform-stretch', 0.9],
  [T.windup + 1, 'swish-soft', 0.5], [T.kick, 'impact-heavy-firm', 0.8], [T.kick + 1, 'move-spring', 0.5],
  [T.seven, 'impact-heavy-soft', 1], [T.seven, 'tone-step-5', 0.8], [T.seven + 2, 'celebration-popper', 0.6],
  [T.top, 'impact-light-soft', 0.8], [T.top + 2, 'sting-playful-short', 1], [T.more + 4, 'celebration-confetti', 0.8], [T.more + 24, 'shimmer-short-soft', 0.7],
];

export const NewYear: React.FC = () => {
  const f = useCurrentFrame();
  const hit = shake(f, T.kick, 12) + shake(f, T.seven, 24);
  const lift = track(f, [[T.zoom, -470], [T.zoom + 15, 0, ease.inOut]]); // the name starts in the middle of the screen
  const sign = track(f, [[T.wish + 16, 420], [T.wish + 34, 0, ease.back]]);
  return (
    <AbsoluteFill style={{ background: colors.sky }}>
      <svg width={W} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <g transform={`translate(0 ${hit + lift})`}>
          {f > T.seven && <Confetti f={f} />}
          {f > T.show && f < T.six && <Board f={f} />}
          {f > T.two - 14 && <Digits f={f} />}
          <rect x={-40} y={FLOOR} width={W + 80} height={1000} fill={colors.white} />
          {f >= T.wish && <g transform={`translate(80 ${1690 + sign}) scale(1.05)`}><path d={wordmark.path} fill={colors.ink} /></g>}
          <Star f={f} />
        </g>
      </svg>
      {f >= T.meet - 2 && f < T.kick && <Caption f={f} lines={lines} size={132} />}
      {f >= T.wish && <Wish f={f} />}
      <Sounds cues={sounds} />
    </AbsoluteFill>
  );
};

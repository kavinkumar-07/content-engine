import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { colors } from '../../../../brand/source/kay.mjs';
import { wordmark } from '../../../../brand/source/wordmark.mjs';
import { Caption, font } from '../../lib/Caption';
import { ARM_TOP, ARM_X, Dust, Egg, Kay, LEVEL, Says, SHEET, Sheets, Sweat } from '../../lib/Kay';
import { blink, clamp, ease, jump, land, mix, rand, shake, track } from '../../lib/motion';
import { timeScript, type Voice } from '../../lib/timing';
import { script, sent, sheets, SHEET_TOKENS } from './script';
import voice from './voice.json';

const { lines, at, frames } = timeScript(script, 30, voice as unknown as Voice);
export const longChatFrames = frames;

const W = 1080;
const TAGLINE = 'I test what everyone assumes.';
const FLOOR = 1520;
const FEW = sheets(sent.freshEgg);
const MANY = sheets(sent.longEgg);
const show = (n: number) => Math.round(n).toLocaleString('en-US');

const Text: React.FC<{ x: number; y: number; size: number; bold?: boolean; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ x, y, size, bold, anchor = 'middle', opacity = 1, children }) => (
  <text x={x} y={y} fontFamily={font} fontSize={size} fontWeight={bold ? 800 : 500} textAnchor={anchor} fill={colors.ink} opacity={opacity} letterSpacing={bold ? '-0.02em' : 0}>{children}</text>
);

// A card that pops up with a small label and a big number.
const Card: React.FC<{ f: number; from: number; x: number; y: number; w: number; label: string; big: string; color?: string; pulse?: number }> = ({ f, from, x, y, w, label, big, color = colors.white, pulse = 0 }) => {
  const s = ease.back(clamp((f - from) / 9)) * (1 + pulse);
  if (f < from) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-105} width={w} height={210} rx={36} fill={color} />
      <Text x={0} y={-38} size={44}>{label}</Text>
      <Text x={0} y={66} size={112} bold>{big}</Text>
    </g>
  );
};

/* ---------- Part 1: one egg, two chats ---------- */

const A = {
  up: 24, down: 43,
  egg: at('ask', 'egg') + 4,
  twice: at('ask', 'twice'),
  slip: at('fresh') + 5,
  freshNumber: at('fresh', script[1].text.split('*')[1]),
  pour: at('long', 'long chat') - 3,
  slam: at('long', script[2].text.split('*')[1]) + 2,
  out: at('why'),
};
const REALLY = A.slam + 16;
const BIG = { x: 372, scale: 6.2 };
const POUR = (i: number) => A.pour + ((i - FEW) / (MANY - FEW)) * (A.slam - A.pour);

const One: React.FC<{ f: number }> = ({ f }) => {
  const heavy = track(f, [[A.pour, 0], [A.slam, 1, ease.in]]);
  const strain = f > A.slam ? 1 : 0;

  // Peek over the floor, duck, then jump out.
  const flight = clamp((f - A.up) / (A.down - A.up));
  const y = FLOOR + (f < A.up ? track(f, [[0, 300], [16, 300], [A.up, 366]]) : mix(366, 0, flight) - 4 * 390 * flight * (1 - flight));
  const squash = (f < A.up ? 0 : track(f, [[A.up, 0], [A.up + 4, -0.13, ease.out], [A.down - 2, -0.05]]) * (f < A.down ? 1 : 0))
    + land(f, A.down, 0.24) + land(f, A.egg, 0.07) + land(f, A.slip + 13, 0.03) + heavy * 0.075 + land(f, A.slam, 0.1)
    + Math.sin(f / 13) * 0.008;
  const arm = track(f, [[A.up, 6], [A.up + 8, -26, ease.out], [A.down, 10], [A.down + 7, -4], [A.egg - 13, -8], [A.egg - 4, LEVEL, ease.back]])
    + (f > A.egg ? land(f, A.egg, 13) + land(f, A.slip + 13, 6) + heavy * 3.5 + land(f, A.slam, 8) : 0);
  const tilt = track(f, [[A.up, 0], [A.up + 8, 6], [A.down, 0], [A.egg - 14, 0], [A.egg - 6, -5], [A.egg + 3, 2], [A.egg + 12, 0], [A.twice, 0], [A.twice + 6, -5, ease.back], [A.slip - 4, -5], [A.slip + 4, 0]]) + heavy * 1.2;
  const look = [
    track(f, [[0, -3.5], [6, -3.5], [10, 4], [16, 4], [19, 0], [A.egg - 16, 0], [A.egg - 12, 3], [A.egg + 14, 2.5], [A.twice, 2.5], [A.twice + 4, 0], [A.slip - 6, 0], [A.slip, 3], [A.freshNumber + 8, 3], [A.freshNumber + 14, 0], [A.pour - 4, 0], [A.pour + 2, 3], [REALLY - 5, 3], [REALLY, 0]]),
    track(f, [[0, 0], [19, 0], [22, -3], [A.down, 0], [A.egg - 16, 0], [A.egg - 12, -7], [A.egg, 1], [A.twice, 1], [A.twice + 4, 0], [A.slip - 6, 0], [A.slip, 1], [A.pour - 4, 1], [A.slam, -7], [REALLY - 5, -7], [REALLY, 0]]),
  ];
  const mood = f >= REALLY - 2 ? 'open' : f > A.pour + 6 || (f > A.up && f < A.down) || (f > A.egg - 14 && f < A.egg) ? 'wide' : 'open';

  // The egg drops in, hops for the thin slip of paper, then rides the pile up.
  const pile = f < A.slip + 6 ? 0 : f < A.pour ? FEW : Array.from({ length: MANY - FEW }, (_, i) => clamp((f - POUR(i + FEW) - 3) / 4)).reduce((a, b) => a + b, FEW);
  const wobble = strain * Math.min(1, (f - A.slam) / 8);
  const sway = (h: number) => wobble * (h / MANY) ** 1.6 * (Math.sin((f - A.slam) / 5.2 - h * 0.035) * 5.5);
  const eggY = ARM_TOP - pile * SHEET + 0.2 - track(f, [[A.egg - 14, 190, ease.linear], [A.egg, 0, ease.in]]) - jump(f, A.egg, 11, 9) - jump(f, A.slip, 13, 20) - jump(f, A.slam, 14, 13)
    - (f > A.pour && f < A.slam ? Math.abs(Math.sin(f * 0.9)) * 2.5 : 0);

  return (
    <g>
      <Kay x={BIG.x + strain * Math.sin(f * 2.4) * 2.4} y={y} scale={BIG.scale} arm={arm} tilt={tilt} squash={squash} look={look} mood={mood} lid={blink(f, [19, A.down + 1, A.twice + 1, REALLY - 4])} bored={track(f, [[REALLY - 2, 0], [REALLY + 3, 0.5]])}
        load={f > A.egg - 14 && (
          <>
            <Sheets count={f < A.pour ? FEW : MANY} offset={(i) => {
              const t = i < FEW ? clamp((f - A.slip - i * 2) / 9) : clamp((f - POUR(i)) / 7);
              const side = i < FEW ? -1 : i % 2 ? 1 : -1;
              return { x: (1 - ease.out(t)) * 150 * side + sway(i), y: t === 0 ? 900 : 0, turn: (1 - t) * side * -16 };
            }} />
            <Egg x={ARM_X + sway(MANY)} y={eggY} squash={land(f, A.egg, 0.22) + land(f, A.slam + 14, 0.2)} turn={wobble * Math.sin((f - A.slam) / 5.2 - 1.6) * 9 + track(f, [[A.egg - 14, -40], [A.egg, 0]])} />
          </>
        )} />
      {strain > 0 && <Sweat f={f} from={A.slam + 5} x={125} y={1090} />}
      <Says f={f} from={REALLY + 2} to={B.in + 20} x={185} y={1012} text="Really?" width={262} left={130} size={58} font={font} />
      <Card f={f} from={A.freshNumber - 3} x={876} y={1090} w={332}
        label={f < A.pour ? 'new chat' : 'long chat'}
        big={show(f < A.pour ? sent.freshEgg * ease.out(clamp((f - A.freshNumber + 3) / 14)) : track(f, [[A.pour, sent.freshEgg], [A.slam, sent.longEgg, ease.in]]))}
        color={f >= A.slam ? colors.spark : colors.white} pulse={land(f, A.slam, 0.13) - land(f, A.pour, 0.05)} />
    </g>
  );
};

/* ---------- Part 2: Kay delivers the whole chat, every time ---------- */

const B = {
  in: at('why'),
  zero: at('why', 'zero'),
  back: at('again') - 4, chat: at('again', 'whole'), go: at('again', 'sent') + 5,
  trips: [at('trips'), at('trips', 'question two'), at('trips', 'question three'), at('twenty')],
  stop: at('twenty', 'everything') + 6,
  out: at('test'),
};
const SMALL = 4.5;
const GO = 26; // frames for the first delivery
const CHAT = 7; // messages in the example chat
const STEP = 13;

const Two: React.FC<{ f: number }> = ({ f }) => {
  const trip = B.trips.filter((t) => f >= t).length; // 0 before the first delivery, 4 for the heavy one
  const heavy = trip === 4;
  const start = B.trips[trip - 1] ?? 0;
  const length = (B.trips[trip] ?? 0) - start;
  const question = heavy ? Math.min(20, 3 + Math.floor(clamp((f - start) / 24) * 17.01)) : Math.max(1, trip);
  const load = heavy ? MANY : trip ? sheets(sent.longByQuestion[question - 1]) : CHAT;
  const fly = (i: number) => clamp((f - B.chat - i * 3) / 13); // message i on its way from the phone to Kay's arm

  const where = (g: number) => {
    if (trip === 0) return track(g, [[B.back, 555], [B.back + 11, 440], [B.go, 440], [B.go + GO, 1330, ease.in]]);
    if (!heavy) return mix(-230, 1330, clamp((g - start) / length));
    const t = clamp((g - start) / (B.stop - start)) * 6;
    return mix(-230, 455, (Math.floor(t) + ease.inOut(t % 1)) / 6);
  };
  const x = where(f);
  const walk = trip === 0 ? clamp((f - B.go) / GO, 0, 0.999) * GO : f - start;
  const beat = (walk % STEP) / STEP;
  const going = trip === 0 ? f > B.go : !heavy;
  const hopY = going ? 4 * 84 * beat * (1 - beat) : jump(f, B.back, 11, 60);
  const stepLength = (B.stop - B.trips[3]) / 6;
  const step = heavy ? (f - start) / stepLength : 0;
  const stepping = heavy && f < B.stop;
  const rest = heavy && f >= B.stop ? 1 : 0;

  const squash = heavy ? 0.07 + (stepping ? 0.05 * Math.cos(step * 2 * Math.PI) : land(f, B.stop, 0.1)) : going ? (beat < 0.2 ? 0.13 * (1 - beat / 0.2) : -0.07 * Math.sin(Math.PI * beat)) : Math.sin(f / 13) * 0.01 + land(f, B.zero, 0.05) + land(f, B.back + 11, 0.12) + land(f, B.chat + 20, 0.05);
  const tilt = heavy ? 3 + (stepping ? Math.sin(step * Math.PI) * 3.5 : 0) : going ? 7 : track(f, [[B.zero - 4, 0], [B.zero + 4, -7, ease.back], [B.back, -7], [B.back + 5, -10], [B.back + 11, 0]]);
  const arm = trip === 0 ? track(f, [[B.in, 20], [B.in + 14, 52, ease.back], [B.zero, 52], [B.zero + 6, 12, ease.back], [B.back, 0], [B.back + 11, LEVEL, ease.back]]) + land(f, B.chat + 14, 7) + land(f, B.chat + 24, 5) : LEVEL + (heavy ? 7 : 5 * Math.sin(beat * 2 * Math.PI));
  const look = trip === 0 ? [track(f, [[B.in + 6, 3], [B.zero, 3], [B.zero + 4, 0], [B.back - 4, 0], [B.back, -4], [B.chat + 8, -4], [B.chat + 14, 3]]), track(f, [[B.back, 0], [B.chat, -2], [B.chat + 6, -7], [B.chat + 14, -5], [B.go - 4, 0]])] : heavy ? [track(f, [[B.stop + 2, 2.5], [B.stop + 7, 4]]), track(f, [[B.stop + 2, -6], [B.stop + 7, 2]])] : [3, 0];

  const lean = (i: number) => (heavy ? (i / MANY) ** 1.5 * (Math.sin(f / 5 - i * 0.04) * 5 - (stepping ? 3 : 0)) : trip ? (where(f - i * 0.07) - x) / SMALL : 0);
  const lift = (i: number) => (heavy || !trip ? 0 : -Math.max(0, Math.sin(beat * Math.PI * 2 - 0.9)) * i * 0.55);

  // The model's screen fills with each delivery and is wiped again.
  const arrives = heavy ? 0 : trip ? clamp((f - start - length * 0.6) / 5) : clamp((f - B.go - GO * 0.7) / 5);
  const wiped = track(f, [[B.zero - 2, 0], [B.zero + 7, 1]]);
  const bubbles = Math.min(10, trip === 0 ? CHAT : heavy ? 3 + question : question * 2 - 1);
  const message = (i: number) => ({ x: i % 2 ? 14 : 58, y: FLOOR - 402 + i * 37, w: i % 2 ? 112 : 96 });
  const before = trip === 0 && wiped < 1;

  return (
    <g>
      {trip > 0 && (
        <g transform={`translate(540 0) scale(${1 + (heavy ? 0 : land(f, start, 0.12))}) translate(-540 0)`}>
          <Text x={540} y={860} size={250} bold>{question}</Text>
        </g>
      )}
      <Kay x={x} y={FLOOR - hopY} scale={SMALL} arm={arm} leg={going ? Math.sin(beat * 2 * Math.PI) * 12 : 0} tilt={tilt} squash={squash} look={look} mood={heavy ? 'wide' : 'open'} lid={blink(f, [B.zero + 1])}
        load={(trip > 0 || f > B.chat) && (
          <>
            <Sheets count={load} offset={(i) => ({ x: lean(i), y: lift(i) + (trip === 0 && fly(i) < 1 ? 900 : 0) })} />
            {heavy && <Egg x={ARM_X + lean(MANY)} y={ARM_TOP - load * SHEET} turn={Math.sin(f / 5 - 1.4) * 10} />}
          </>
        )} />
      {rest > 0 && <Sweat f={f} from={B.stop + 2} x={272} y={1205} />}

      <g>
        <rect x={-30} y={FLOOR - 440} width={222} height={440} rx={42} fill={colors.ink} />
        <rect x={-14} y={FLOOR - 422} width={188} height={404} rx={28} fill={colors.mist} />
        {Array.from({ length: bubbles }, (_, i) => (
          <rect key={i} x={message(i).x} y={message(i).y} width={message(i).w} height={27} rx={13} fill={i % 2 ? colors.ink : colors.sky} />
        ))}
      </g>
      <Says f={f} from={B.stop + 6} to={B.out + 20} x={318} y={1112} text="My arm..." width={300} left={190} size={56} font={font} />
      {/* a copy of every message flies onto the arm and becomes a sheet */}
      {trip === 0 && Array.from({ length: CHAT }, (_, i) => {
        const t = fly(i);
        if (t <= 0 || t >= 1) return null;
        const m = message(i), e = ease.inOut(t);
        const cx = mix(m.x + m.w / 2, x + (ARM_X - 51) * SMALL, e);
        const cy = mix(m.y + 13, FLOOR - (92 - ARM_TOP + i * SHEET) * SMALL, e) - 4 * 300 * t * (1 - t);
        const w = mix(m.w, 41 * SMALL, e), h = mix(27, 9, e);
        return <rect key={i} x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={mix(13, 2, e)} fill={colors.white} transform={`rotate(${Math.sin(t * Math.PI) * -24} ${cx} ${cy})`} />;
      })}

      <g transform={`translate(975 ${FLOOR}) scale(${1 + arrives * (1 - arrives) * 0.3}) translate(-975 ${-FLOOR})`}>
        <rect x={852} y={FLOOR - 470} width={270} height={470} rx={42} fill={colors.ink} />
        <rect x={880} y={FLOOR - 438} width={240} height={204} rx={22} fill={colors.mist} />
        {(before || arrives > 0) && Array.from({ length: before ? CHAT : load }, (_, i) => (
          <rect key={i} x={902 + (before ? wiped * 260 : 0)} y={FLOOR - 264 - i * 25} width={156} height={15} rx={4} fill={colors.ink} opacity={before ? 1 : arrives} />
        ))}
        {!before && arrives === 0 && <Text x={980} y={FLOOR - 320} size={52} bold>empty</Text>}
      </g>
    </g>
  );
};

/* ---------- Part 3: the result, the fix, the goodbye ---------- */

const bye = lines.find((l) => l.id === 'bye')!.words;
const testText = script.find((l) => l.id === 'test')!.text.split('*');
const C = {
  in: at('test'), enter: at('test') + 9,
  tall: at('test', 'one long'), tallNumber: at('test', testText[1]),
  short: at('test', 'twenty new'), shortNumber: at('test', testText[3]),
  repeats: at('cost', 'repeats'), cheaper: at('cost', 'cheaper'), reads: at('cost', 'still reads'),
  kick: at('fix', 'new topic') + 8,
  egg: at('fix', 'new chat') + 6,
  note: at('summary', 'bring') + 6,
  toss: at('end') + 4,
  mark: at('end') + 14,
  name: at('bye'), follow: at('bye', 'follow') + 2,
  stop: bye[1].to + 4, // Kay stops waving and looks at the camera
  his: bye[1].to + 10, mine: bye[1].to + 50, lift: bye[bye.length - 1].to + 5,
  eyes: bye[bye.length - 1].to + 26,
};
const TALL = 860;
const SHORT = (TALL * sent.freshTotal) / sent.longTotal;
const SLABS = 30;

const Three: React.FC<{ f: number; floor: number }> = ({ f, floor }) => {
  const tall = track(f, [[C.tall, 0], [C.tallNumber + 8, TALL, ease.inOut]]);
  const lift = track(f, [[C.short, 0], [C.short + 14, SHORT, ease.back]]);
  const short = f < C.kick - 12 ? lift : track(f, [[C.kick - 12, SHORT], [C.kick + 2, 0, ease.in]]);

  const leap = clamp((f - C.kick + 14) / 22); // off the small pile, kick, land
  const tossed = clamp((f - C.toss) / 20);
  const scale = track(f, [[C.kick + 10, 3.6], [C.egg - 2, 5.6]]);
  const x = track(f, [[C.enter, -230, ease.linear], [C.enter + 26, 285, ease.linear], [C.kick - 14, 285], [C.kick + 8, 420], [C.egg - 2, 385]]);
  const enter = f > C.enter && f < C.enter + 26 ? jump(((f - C.enter) % 13) + 0.001, 0, 13, 90) : 0;
  const stand = f < C.kick - 14 ? lift : mix(SHORT, 0, leap) + 4 * 130 * leap * (1 - leap);
  const joy = jump(f, C.note + 12, 15, 95) + jump(f, C.note + 27, 12, 45) + jump(f, C.shortNumber + 8, 12, 50) + jump(f, C.cheaper, 13, 70) + jump(f, C.name, 13, 70) + jump(f, C.mine, 11, 30) + jump(f, C.follow + 12, 12, 45);
  const y = floor - enter - stand - joy - jump(f, C.tall + 6, 11, 40);

  const squash = land(f, C.enter + 26, 0.16) + land(f, C.shortNumber + 20, 0.09) + land(f, C.cheaper + 13, 0.11) + land(f, C.tall + 17, 0.1) + land(f, C.short + 3, 0.12) + land(f, C.reads + 3, 0.06) + land(f, C.kick + 8, 0.2) + land(f, C.egg, 0.08) + land(f, C.note + 27, 0.13) + land(f, C.note + 39, 0.08) + land(f, C.name + 13, 0.12) + land(f, C.stop, 0.05) + land(f, C.mine + 11, 0.12) + land(f, C.lift, 0.05) + land(f, C.follow + 24, 0.09)
    + track(f, [[C.kick - 20, 0], [C.kick - 15, 0.14], [C.kick - 9, -0.08], [C.kick, 0]]) + track(f, [[C.toss - 5, 0], [C.toss - 1, 0.1], [C.toss + 5, -0.06], [C.toss + 12, 0]]) + Math.sin(f / 13) * 0.009;
  const wave = f > C.toss + 14 ? Math.sin((f - C.toss - 14) / 4.6) * 15 * (f < C.follow ? clamp((C.stop - f) / 5) : clamp((f - C.follow) / 6) * clamp((C.lift - f) / 8)) : 0;
  const arm = track(f, [[C.enter + 16, -10], [C.tall, 0], [C.tall + 10, -4], [C.repeats, 0], [C.repeats + 7, 26, ease.back], [C.cheaper + 12, 26], [C.reads, 4], [C.kick - 15, 10], [C.kick, -22, ease.out], [C.kick + 14, 6], [C.egg - 10, 0], [C.egg - 2, LEVEL, ease.back], [C.toss - 5, LEVEL], [C.toss - 1, LEVEL + 9], [C.toss + 5, -18, ease.out], [C.eyes - 4, -4], [C.eyes + 6, 0]])
    + (f > C.egg && f < C.toss ? land(f, C.egg, 12) + land(f, C.note + 8, 7) + land(f, C.note + 27, 7) : 0) + wave
    + track(f, [[C.stop, 0], [C.his, 20, ease.back], [C.mine - 2, 20], [C.mine + 5, 8, ease.back], [C.follow - 4, 8], [C.follow + 4, 0], [C.lift - 2, 0], [C.lift + 6, 7, ease.back]]); // the arm drops when Kay talks
  const leg = track(f, [[C.kick - 14, 0], [C.kick - 8, 20], [C.kick, -48, ease.out], [C.kick + 9, 0]]) + (joy > 0 ? 9 : 0);
  const tilt = track(f, [[C.enter, 6], [C.enter + 22, 6], [C.enter + 28, 0], [C.repeats, 0], [C.repeats + 7, -5, ease.back], [C.reads, -5], [C.reads + 6, 0], [C.kick - 20, 0], [C.kick - 9, 8], [C.kick, -17, ease.out], [C.kick + 9, 0], [C.toss, 0], [C.toss + 14, -4], [C.eyes, -4], [C.eyes + 8, 3]]);
  const look = [
    track(f, [[C.tall, 3], [C.kick - 16, 3], [C.kick + 4, 4], [C.egg - 14, 0], [C.egg - 10, 3], [C.toss + 16, 3], [C.toss + 22, 0], [C.stop, 0], [C.stop + 4, -2.5], [C.his, -2.5], [C.his + 4, 0], [C.eyes + 3, 0], [C.eyes + 7, 4], [C.eyes + 20, 4], [C.eyes + 24, 0]]),
    track(f, [[C.tall, 2], [C.tallNumber, -7], [C.short, -7], [C.short + 5, 5], [C.short + 14, 5], [C.shortNumber, -6], [C.repeats, -6], [C.repeats + 5, 0], [C.reads, 1], [C.reads + 26, -7], [C.kick - 16, -4], [C.kick - 10, 2], [C.egg - 14, 0], [C.egg - 11, -7], [C.egg, 1], [C.toss, 0], [C.toss + 7, -6], [C.toss + 20, 2], [C.toss + 22, 0], [C.stop, 0], [C.stop + 4, -5], [C.his, -5], [C.his + 4, 0], [C.his + 14, 0], [C.his + 18, 6], [C.his + 28, 6], [C.his + 32, 0], [C.eyes + 3, 0], [C.eyes + 7, 4], [C.eyes + 20, 4], [C.eyes + 24, 0]]),
  ];
  const mood = f > C.note + 10 && f < C.toss - 6 ? 'happy' : (f > C.toss + 24 && f < C.stop) || (f > C.mine && f < C.lift) ? 'happy' : f > C.tall + 4 && f < C.short ? 'wide' : 'open';
  const bored = track(f, [[C.stop + 4, 0], [C.his + 3, 0.5], [C.mine - 1, 0.5], [C.mine, 0]]) + track(f, [[C.lift, 0], [C.lift + 4, 0.5]]);

  // Where the egg is while Kay holds it, in pixels, so it can fly from there to the floor.
  const hand = { x: x + (ARM_X - 51) * scale, y: y - (92 - ARM_TOP) * scale };
  const noteIn = ease.out(clamp((f - C.note) / 9));
  const drop = track(f, [[C.egg - 15, 1100, ease.linear], [C.egg, 0, ease.in]]);
  const held = f < C.toss;
  const eggX = held ? hand.x : mix(hand.x, 835, tossed);
  const eggGround = held ? hand.y - (f > C.note + 6 ? 12 : 0) + (land(f, C.egg, 12) + land(f, C.note + 27, 7)) * 4 : mix(hand.y - 12, floor - 14, tossed) - 4 * 330 * tossed * (1 - tossed);
  const eggY = eggGround - drop - (held ? jump(f, C.egg, 10, 40) + jump(f, C.note, 12, 85) + jump(f, C.note + 20, 14, 60) : jump(f, C.toss + 20, 10, 26));
  const eyes = clamp((f - C.eyes) / 6) * blink(f, [C.eyes + 18]);
  const pill = ease.back(clamp((f - C.egg) / 9)) * (1 - ease.in(clamp((f - C.toss + 2) / 7)));

  return (
    <g>
      {/* the long chat */}
      {f >= C.tall && f < C.kick + 60 && Array.from({ length: SLABS }, (_, i) => {
        const h = TALL / SLABS;
        const t = Math.max(0, f - C.kick - i * 0.3);
        const p = track(f, [[C.reads - 2, -6, ease.linear], [C.reads + 28, SLABS + 6, ease.linear]]); // the model reading its way up
        const read = f > C.reads - 2 ? 34 * Math.exp(-(((SLABS - 1 - i - p) / 2) ** 2)) : 0;
        const dx = read + t * (24 + rand(i) * 30);
        const dy = -t * (14 + rand(i + 50) * 30) + t * t * 1.5;
        const nudge = (((i * 37) % 7) - 3) * 2.2;
        return <rect key={i} x={-190} y={-h / 2 + 2} width={380} height={h - 4} rx={3} fill={colors.spark} transform={`translate(${780 + nudge + dx} ${floor - tall + TALL - (i + 0.5) * h + dy}) rotate(${t * (rand(i + 9) - 0.35) * 14})`} />;
      })}
      {f >= C.tall && f < C.kick && (
        <g>
          <rect x={615} y={floor - tall + 34} width={330} height={178} rx={26} fill={colors.spark} />
          <Text x={780} y={floor - tall + 128} size={108} bold>{show(track(f, [[C.tall, 0], [C.tallNumber + 8, sent.longTotal, ease.inOut]]))}</Text>
          <Text x={780} y={floor - tall + 184} size={44}>one long chat</Text>
          {f >= C.repeats && (
            <g transform={`translate(780 ${floor - 330}) scale(${ease.back(clamp((f - C.repeats) / 9)) * (1 + land(f, C.reads, 0.1))})`}>
              <rect x={-165} y={-100} width={330} height={200} rx={36} fill={colors.white} />
              <Text x={0} y={16} size={112} bold>{`${Math.round(sent.repeats * 100)}%`}</Text>
              <Text x={0} y={66} size={44}>is repeats</Text>
            </g>
          )}
        </g>
      )}

      {/* twenty new chats */}
      {short > 0 && f >= C.short && (
        <g>
          <rect x={90} y={floor - short} width={400} height={SHORT + 60} rx={10} fill={colors.white} />
          <Text x={290} y={floor - short + SHORT / 2 + 14} size={92} bold opacity={clamp((f - C.short - 4) / 6)}>{show(sent.freshTotal * ease.out(clamp((f - C.short) / (C.shortNumber - C.short + 8))))}</Text>
          <Text x={290} y={floor - short + SHORT / 2 + 58} size={40} opacity={clamp((f - C.short - 4) / 6)}>twenty new chats</Text>
        </g>
      )}

      <Kay x={x} y={y} scale={scale} arm={arm} leg={leg} tilt={tilt} squash={squash} look={look} mood={mood} lid={blink(f, [C.enter + 27, C.short + 6, C.cheaper + 1, C.kick + 9, C.toss + 23, C.his + 1])} bored={bored} />
      <Says f={f} from={C.his} to={C.mine} x={262} y={y - 480} text="He's Kavinkumar M." width={650} left={150} font={font} />
      <Says f={f} from={C.mine + 1} to={C.follow - 2} x={262} y={y - 480} text="I'm Kay." width={320} left={150} font={font} />
      <Says f={f} from={C.lift} to={frames + 60} x={262} y={y - 480} text="I do the heavy lifting." width={730} left={150} font={font} />
      <Dust f={f} at={C.kick + 8} x={420} y={floor} reach={270} />

      {f >= C.note && <rect x={eggX - 115 + (1 - noteIn) * 700} y={eggGround - (held ? jump(f, C.note + 20, 14, 40) : 0)} width={230} height={14} rx={2} fill={colors.spark} />}
      {f > C.egg - 15 && <Egg x={eggX} y={eggY} scale={5.6} squash={land(f, C.egg, 0.2) + land(f, C.toss + 20, 0.2)} turn={track(f, [[C.egg - 15, 50], [C.egg, 0], [C.toss, 0], [C.toss + 20, 360, ease.linear]])} eyes={eyes} look={track(f, [[C.eyes + 6, 0], [C.eyes + 11, -2.4]])} />}

      {/* the follow button: it pops up, gets a tap, and turns into a tick */}
      {f >= C.follow && (
        <g transform={`translate(852 940) scale(${ease.back(clamp((f - C.follow) / 9)) * (1 - land(f, C.follow + 14, 0.12))})`}>
          <rect x={-165} y={-62} width={330} height={124} rx={62} fill={f < C.follow + 14 ? colors.ink : colors.spark} />
          <text x={0} y={21} fontFamily={font} fontSize={62} fontWeight={800} textAnchor="middle" fill={f < C.follow + 14 ? colors.white : colors.ink} letterSpacing="-0.02em">{f < C.follow + 14 ? '+ Follow' : '✓ Follow'}</text>
        </g>
      )}

      {pill > 0 && (
        <g transform={`translate(852 1090) scale(${pill * (1 + land(f, C.note, 0.12))})`}>
          <rect x={-185} y={-58} width={370} height={116} rx={58} fill={f < C.note ? colors.white : colors.spark} />
          <Text x={0} y={20} size={58} bold>{f < C.note ? '+ new chat' : '+ summary'}</Text>
        </g>
      )}
    </g>
  );
};

/* ---------- Putting it together ---------- */

type Sound = [number, 'pop' | 'hop' | 'thud' | 'tick' | 'ding', number];
export const sounds: Sound[] = [
  [A.up, 'hop', 0.5], [A.down, 'thud', 0.55], [A.egg, 'pop', 0.6], [A.slip, 'tick', 0.4], [A.slip + 13, 'pop', 0.4], [A.freshNumber - 3, 'pop', 0.3],
  ...Array.from({ length: 14 }, (_, i): Sound => [Math.round(A.pour + (i / 14) * (A.slam - A.pour)), 'tick', 0.25 + i * 0.02]),
  [A.slam, 'thud', 0.95],
  [B.zero, 'pop', 0.4], [B.back, 'hop', 0.35], ...Array.from({ length: CHAT }, (_, i): Sound => [B.chat + 13 + i * 3, 'tick', 0.35]), [B.go, 'hop', 0.4], [B.go + 13, 'hop', 0.35], [B.go + 20, 'pop', 0.35],
  ...B.trips.slice(0, 3).flatMap((t): Sound[] => [[t, 'hop', 0.4], [t + 13, 'hop', 0.35], [t + 22, 'pop', 0.35]]),
  ...Array.from({ length: 6 }, (_, i): Sound => [Math.round(B.trips[3] + ((i + 1) * (B.stop - B.trips[3])) / 6), 'thud', 0.4 + i * 0.08]),
  [C.enter, 'hop', 0.3], [C.enter + 13, 'hop', 0.3], [C.tallNumber + 8, 'thud', 0.5], [C.short, 'hop', 0.4], [C.shortNumber + 6, 'pop', 0.4],
  [C.repeats, 'pop', 0.45], [C.cheaper, 'hop', 0.3], ...Array.from({ length: 9 }, (_, i): Sound => [C.reads + i * 3, 'tick', 0.22]), [C.kick - 14, 'hop', 0.5], [C.kick, 'thud', 1], [C.egg, 'pop', 0.6], [C.note, 'tick', 0.4], [C.note + 8, 'ding', 0.35], [C.note + 12, 'hop', 0.35],
  [C.toss, 'hop', 0.12], [C.toss + 20, 'pop', 0.14], [C.name, 'hop', 0.3], [C.follow, 'pop', 0.45], [C.follow + 14, 'ding', 0.35], [C.eyes + 2, 'pop', 0.3],
  [REALLY + 2, 'pop', 0.4], [B.stop + 6, 'pop', 0.35], [C.his, 'pop', 0.5], [C.mine, 'hop', 0.35], [C.mine + 1, 'pop', 0.45], [C.lift, 'pop', 0.5],
];

// The still image people see before they press play.
export const LongChatCover: React.FC = () => {
  const times = Math.round(sent.longEgg / sent.freshEgg);
  return (
    <AbsoluteFill style={{ background: colors.sky }}>
      <svg width={W} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <Text x={80} y={250} size={136} bold anchor="start">Same question.</Text>
        <rect x={66} y={290} width={650} height={164} rx={34} fill={colors.white} />
        <Text x={92} y={420} size={136} bold anchor="start">{`Almost ${times}x`}</Text>
        <Text x={80} y={588} size={136} bold anchor="start">the tokens.</Text>
        <Kay x={BIG.x} y={FLOOR} scale={BIG.scale} arm={LEVEL + 4} tilt={1.2} squash={0.05} bored={0.5} load={<><Sheets count={MANY} offset={(i) => ({ x: (i / MANY) ** 1.6 * 5 })} /><Egg x={ARM_X + 5} y={ARM_TOP - MANY * SHEET} turn={9} /></>} />
        <Says f={99} from={0} to={999} x={185} y={1030} text="Really?" width={262} left={130} size={58} font={font} />
        <Card f={99} from={0} x={876} y={1090} w={332} label="long chat" big={show(sent.longEgg)} color={colors.spark} />
        <rect x={-40} y={FLOOR} width={W + 80} height={900} fill={colors.white} />
        <g transform="translate(80 1700) scale(1.42)"><path d={wordmark.path} fill={colors.ink} /></g>
        <Text x={82} y={1786} size={60} bold anchor="start">{TAGLINE}</Text>
      </svg>
    </AbsoluteFill>
  );
};

const PAN = 13;
export const LongChat: React.FC<{ quiet?: boolean }> = ({ quiet }) => {
  const f = useCurrentFrame();
  const cam = track(f, [[B.in - 2, 0], [B.in + PAN, W], [C.in - 2, W], [C.in + PAN, W * 2]]);
  const hit = shake(f, A.down, 7) + shake(f, A.slam, 20) + shake(f, B.stop, 12) + shake(f, C.kick, 20);
  const floor = track(f, [[C.toss + 2, FLOOR], [C.mark + 6, 1240]]);
  const scene = (i: number) => (Math.abs(cam - i * W) < W ? `translate(${i * W - cam} ${hit})` : null);
  const parts = [One, Two, Three];
  const markY = track(f, [[C.mark, 700], [C.mark + 16, 0, ease.back]]);

  return (
    <AbsoluteFill style={{ background: colors.sky }}>
      <svg width={W} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        {parts.map((Part, i) => {
          const move = scene(i);
          return move && <g key={i} transform={move}><Part f={f} floor={floor} /></g>;
        })}
        <rect x={-40} y={floor + hit} width={W + 80} height={900} fill={colors.white} />
        {/* labels under the floor line */}
        {scene(0) && <g transform={scene(0)!}><Dust f={f} at={A.down} x={372} y={FLOOR} reach={350} /><Text x={80} y={FLOOR + 66} size={40} anchor="start" opacity={clamp((f - A.slip) / 8)}>{`1 sheet = ${SHEET_TOKENS} tokens sent`}</Text></g>}
        {scene(1) && <g transform={scene(1)!}><Text x={122} y={FLOOR + 70} size={48} bold>you</Text><Text x={925} y={FLOOR + 70} size={48} bold>the model</Text></g>}
        {scene(2) && <g transform={scene(2)!}>
          <Text x={80} y={FLOOR + 66} size={40} anchor="start" opacity={clamp((f - C.tall) / 8) * clamp((C.kick - f) / 8)}>Tokens sent, average of 3 runs.</Text>
          <g transform={`translate(80 ${1432 + markY}) scale(1.42)`}><path d={wordmark.path} fill={colors.ink} /></g>
          <Text x={82} y={1512 + markY} size={60} bold anchor="start">{TAGLINE}</Text>
          <Text x={82} y={1596 + markY} size={42} anchor="start">github.com/kavinkumar-07/content-engine</Text>
          <Text x={82} y={1652 + markY} size={42} anchor="start">Folder: experiments/01-long-chat-tokens</Text>
        </g>}
      </svg>
      <Caption f={f} lines={lines} />
      {!quiet && <Audio src={staticFile('voice/01-long-chat-tokens.wav')} />}
      {!quiet && sounds.map(([from, name, volume], i) => (
        <Sequence key={i} from={from} durationInFrames={30}><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * 0.34} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

import React from 'react';
import { loadFont } from '@remotion/google-fonts/Gabarito';
import { colors } from '../../../brand/source/kay.mjs';
import { clamp, ease } from './motion';
import type { TimedLine, Word } from './timing';

export const font = loadFont('normal', { weights: ['500', '800'], subsets: ['latin'] }).fontFamily;

// Splits a line into sentences so only one is on screen at a time.
const sentences = (words: Word[]) => {
  const out: Word[][] = [[]];
  words.forEach((w, i) => {
    if (w.newCaption) out.push([]);
    out[out.length - 1].push(w);
    if (/[.?!]$/.test(w.text) && i < words.length - 1) out.push([]);
  });
  return out;
};

// The spoken words, one sentence at a time. Each word pops in when it is said.
export const Caption: React.FC<{ f: number; lines: TimedLine[]; keep?: string[]; size?: number }> = ({ f, lines, keep = [], size = 100 }) => {
  const all = lines.flatMap((l) => (keep.includes(l.id) ? [l.words] : sentences(l.words)));
  const now = all.filter((s) => f >= s[0].from - 2).pop() ?? all[0];
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, top: 225, height: 330, display: 'flex', alignItems: 'flex-end', fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.015em', color: colors.ink }}>
      <div>
        {now.map((w, i) => {
          const t = clamp((f - w.from + 2) / 7);
          return (
            <React.Fragment key={i}>
              <span style={{ display: 'inline-block', opacity: clamp(t * 2.5), transform: `translateY(${(1 - ease.back(t)) * 26}px)`, ...(w.mark ? { background: colors.white, borderRadius: 18, padding: '0 20px 4px', margin: '0 -4px' } : {}) }}>{w.text}</span>{' '}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

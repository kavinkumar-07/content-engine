// The script decides the timing. Each line gets a start, an end and a time for every word.
// With a recording, the times come from the voice. Until then, word lengths are estimated at a calm speaking pace.
export type Line = { id: string; text: string; after?: number }; // *stars* highlight a word, | starts a new caption, after = pause in seconds
export type Word = { text: string; mark: boolean; newCaption: boolean; from: number; to: number };
export type TimedLine = { id: string; from: number; to: number; words: Word[] };
export type Voice = { seconds: number; lines: Record<string, [number, number][]> }; // from a recording: the start and end of every word, in seconds

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '');

// Digits take longer to say than they look: "7,900" is "seven thousand nine hundred".
const letters = (w: string) => {
  const digits = w.replace(/[^0-9]/g, '');
  if (!digits) return plain(w).length;
  return digits.replace(/0+$/, '').length * 7 + (digits.length > 3 ? 8 : 6);
};
const seconds = (w: string) => 0.13 + letters(w) * 0.044 + (/[.?!:]$/.test(w) ? 0.3 : /,$/.test(w) ? 0.13 : 0);

export function timeScript(lines: Line[], fps: number, voice?: Voice, lead = 0.1) {
  let t = lead;
  if (voice) {
    const starts = lines.map(({ id, text }) => {
      if (voice.lines[id]?.length !== text.split(' ').length) throw new Error(`The recording's times for "${id}" don't match the script`);
      return voice.lines[id][0][0];
    });
    return pack(lines.map(({ id, text }, i) => ({
      id, from: Math.round(starts[i] * fps), to: Math.round((starts[i + 1] ?? voice.seconds) * fps),
      words: text.split(' ').map((raw, k) => ({ text: raw.replace(/[*|]/g, ''), mark: raw.includes('*'), newCaption: raw.startsWith('|'), from: Math.round(voice.lines[id][k][0] * fps), to: Math.round(voice.lines[id][k][1] * fps) })),
    })), Math.round(voice.seconds * fps));
  }
  const timed: TimedLine[] = lines.map(({ id, text, after = 0.25 }) => {
    const from = t;
    const words = text.split(' ').map((raw) => {
      const word = raw.replace(/[*|]/g, '');
      const s = t;
      t += seconds(word);
      return { text: word, mark: raw.includes('*'), newCaption: raw.startsWith('|'), from: Math.round(s * fps), to: Math.round(t * fps) };
    });
    t += after;
    return { id, from: Math.round(from * fps), to: Math.round(t * fps), words };
  });
  return pack(timed, Math.round(t * fps));
}

function pack(timed: TimedLine[], frames: number) {
  // The frame where a phrase starts. Animations use this, so they follow the voice.
  const at = (id: string, phrase?: string) => {
    const line = timed.find((l) => l.id === id);
    if (!line) throw new Error(`No line called ${id}`);
    if (!phrase) return line.from;
    const want = plain(phrase).split(' ');
    const i = line.words.findIndex((_, k) => want.every((w, j) => line.words[k + j] && plain(line.words[k + j].text) === w));
    if (i < 0) throw new Error(`"${phrase}" is not in line ${id}`);
    return line.words[i].from;
  };
  return { lines: timed, at, frames };
}

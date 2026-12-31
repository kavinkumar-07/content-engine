// The script decides the timing. Each line gets a start, an end and a time for every word.
// Until there is a recording, word lengths are estimated at a calm speaking pace.
export type Line = { id: string; text: string; after?: number }; // *stars* highlight a word, | starts a new caption, after = pause in seconds
export type Word = { text: string; mark: boolean; newCaption: boolean; from: number; to: number };
export type TimedLine = { id: string; from: number; to: number; words: Word[] };

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '');

// Digits take longer to say than they look: "7,900" is "seven thousand nine hundred".
const letters = (w: string) => {
  const digits = w.replace(/[^0-9]/g, '');
  if (!digits) return plain(w).length;
  return digits.replace(/0+$/, '').length * 7 + (digits.length > 3 ? 8 : 6);
};
const seconds = (w: string) => 0.13 + letters(w) * 0.044 + (/[.?!:]$/.test(w) ? 0.3 : /,$/.test(w) ? 0.13 : 0);

export function timeScript(lines: Line[], fps: number, lead = 0.1) {
  let t = lead;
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
  return { lines: timed, at, frames: Math.round(t * fps) };
}

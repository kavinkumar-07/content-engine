import summary from '../../../../experiments/01-long-chat-tokens/results/summary.json';
import type { Line } from '../../lib/timing';

// Every number in the video comes from the saved test results.
export const sent = {
  freshByQuestion: summary.fresh.meanSentByQuestion,
  longByQuestion: summary.long.meanSentByQuestion,
  freshEgg: summary.fresh.meanSentByQuestion[summary.questions - 1],
  longEgg: summary.long.meanSentByQuestion[summary.questions - 1],
  freshTotal: summary.fresh.meanTotalSent,
  longTotal: summary.long.meanTotalSent,
  repeats: summary.long.meanCacheRead / summary.long.meanTotalSent, // share billed at the lower rate for repeated text
};
export const SHEET_TOKENS = 250; // one sheet of paper on screen
export const sheets = (tokens: number) => Math.max(1, Math.round(tokens / SHEET_TOKENS));

const say = (n: number, step: number) => (Math.round(n / step) * step).toLocaleString('en-US');

export const script: Line[] = [
  { id: 'ask', text: 'I asked an AI how to boil an egg. Twice.', after: 0.35 },
  { id: 'fresh', text: `In a new chat, it sent about *${say(sent.freshEgg, 10)}* tokens.`, after: 0.3 },
  { id: 'long', text: `At the end of a long chat? About *${say(sent.longEgg, 100)}.*`, after: 0.75 },
  { id: 'why', text: "Here's why. The model starts from zero every time.", after: 0.2 },
  { id: 'again', text: 'So your whole chat gets sent again.', after: 0.2 },
  { id: 'trips', text: 'Question one. Question two. Question three.', after: 0.1 },
  { id: 'twenty', text: 'By question twenty, you are sending everything.', after: 0.5 },
  { id: 'test', text: `I ran it three times. One long chat: *${say(sent.longTotal, 1000)}* tokens. Twenty new chats: *${say(sent.freshTotal, 1000)}.*`, after: 0.6 },
  { id: 'cost', text: 'The repeats are billed cheaper, |but the model still reads them all.', after: 0.4 },
  { id: 'fix', text: 'So, new topic? New chat.', after: 0.35 },
  { id: 'summary', text: 'Need the old one? Bring a short summary.', after: 0.4 },
  { id: 'end', text: 'The test and the code are on my GitHub.', after: 0.4 },
  { id: 'bye', text: "I'm Kavin. Follow for more like this.", after: 1.7 },
];

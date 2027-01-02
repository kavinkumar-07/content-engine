# 1. Why does a long chat use more tokens than a fresh one?

**Short answer:** the model keeps nothing between messages, so the whole chat is sent again with every question. In this test, 20 questions in one long chat sent **4.3 times** as many tokens as the same 20 questions in 20 new chats. It did **not** cost 4.3 times as much, because repeated text is billed at a much lower rate.

## The test

The same 20 short, unrelated questions ([questions.json](questions.json)) were asked two ways:

- **Long:** all 20 in one chat, one after the other.
- **Fresh:** a new chat for each question.

The last question is "How do I boil an egg?". The whole test was run 3 times. "Tokens sent" is everything the model had to read for a question: new text, text saved for reuse, and text reused from earlier.

## Results

Averages of 3 runs:

| | One long chat | 20 new chats | Difference |
|---|---|---|---|
| Tokens sent, all 20 questions | 83,430 | 19,299 | 4.3 times |
| Tokens sent for the egg question | 7,549 | 963 | 7.8 times |
| Tokens written by the model | 6,148 | 5,526 | about the same |

The total for the long chat was 78,020, 89,175 and 83,094 in the three runs. It changes because the answers have different lengths each time. The raw numbers for every question are in [results/](results/).

## What about the cost?

About 91% of what the long chat sent was repeated text, billed at a tenth of the normal input price. Worked out from the list prices for this model, for input only:

| | One long chat | 20 new chats |
|---|---|---|
| As it ran, with repeats billed cheaper | $0.0023 | $0.0039 |
| If every token were billed at the normal price | $0.0083 | $0.0019 |

So here the long chat was the cheaper one. That depends on the setup: this tool saves each prompt for reuse, which costs more than normal input, and a new chat never gets to reuse it. Saved text also expires. Come back to a long chat after that, and the whole chat is billed at the higher rate again.

## Does the effort setting change it?

Yes. This model thinks before it answers, and effort sets how much. The thinking is hidden, but it counts as written tokens, and a long chat sends it again with every later question.

The main test left effort unset, so the tool decided. Then the long chat was run again, 3 times each, at three levels:

| Effort | Long chat, all 20 questions | Against 20 new chats | Egg question against a new chat |
|---|---|---|---|
| Low | 78,498 | 4.1 times | 7.2 times |
| Medium | 84,767 | 4.4 times | 8.1 times |
| High | 98,249 | 5.1 times | 9.5 times |

The new chats were not run again for this. They never send back anything the model wrote, so effort should barely change them.

## What this does not prove

- The gap depends on the number of questions and the length of the answers. A 5-question chat shows a small gap, and a chat with files or code shows a much bigger one.
- About 950 of the tokens in each new chat are setup text added by the tool, not the question. Without it, the difference would look larger.
- One small model was tested through one tool. Other tools may shorten or summarise old messages, which lowers the numbers.
- The quality of the answers was not compared.

## Setup

- Model: `claude-haiku-5-5`, through the Claude Code CLI 2.1.358, with tools and project settings turned off
- Effort: not set in the main test. Low, medium and high in the extra runs (`results/run-*-long-<level>.json`, dated 2 January 2027)
- Instruction: "You are a helpful assistant. Answer in two short paragraphs."
- Date: 31 December 2026
- Prices used, per million input tokens: $0.10 normal, $0.20 saved for reuse (one hour), $0.01 reused

## Run it yourself

You need Node 20 or newer and the Claude Code CLI, signed in. It makes 120 small calls and takes about 3 minutes.

```
node run.mjs
```

Set `CLAUDE_BIN` to the full path if `claude` is not on your PATH. `node run.mjs summary` rebuilds the summary from the saved runs. `node run.mjs effort` repeats the long chat at each effort level.

# Videos

Every video is code, built with [Remotion](https://www.remotion.dev/). When a video shows an experiment, its numbers are read from the saved results, so the video can't drift from the data.

| Path | What it holds |
|---|---|
| `src/videos/` | One folder per video: the script and the animation |
| `src/lib/timing.ts` | Turns the script into timings, so the animation follows the voice |
| `src/lib/Kay.tsx` | Kay with movement: squash, tilt, looks, and things to carry |
| `src/lib/motion.ts` | Keyframes, jumps, landings and shakes |
| `src/lib/Sounds.tsx` | Plays a sound so that it hits on an exact frame |
| `scripts/get-sounds.mjs` | Adds sounds from the sound kit |
| `scripts/preview.mjs` | Shows many frames on one page in seconds, without a full render |

## Use it

You need Node 20 or newer.

```
npm install
npm run studio                                                    # play and edit in the browser
node scripts/preview.mjs 00-new-year-2027 NewYear 0 18 32 8       # 32 frames on one page
npm run render -- new-year-2027 out/new-year-2027.mp4             # the full video
node scripts/get-sounds.mjs                                       # list every sound in the kit
```

## Credits

The sounds in `public/sfx/kit/` are from [SFX Kit](https://github.com/wyzowl/sfx-kit) by Wyzowl, shared under CC0.

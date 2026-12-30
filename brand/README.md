# Brand

![Kay as the logo, in six poses and in four outfits](overview.png)

**Kay** is a letter K with two eyes. Kay is the logo, and also the one who carries, points and reacts in the videos.

## Files

| Folder | What it holds | Use it for |
|---|---|---|
| [`logo/`](logo/) | `kay` alone, `wide` and `stacked` with the name, and `plain-k` without eyes | Use `ink` on light backgrounds and `white` on dark ones |
| [`poses/`](poses/) | hello, point, think, happy, carry, wait | Moments inside a video |
| [`outfits/`](outfits/) | tokens, steps, waves, cells | Covers, where Kay wears the topic |
| [`profile/`](profile/) | Profile picture, LinkedIn and YouTube banners, GitHub link preview | Upload as they are |
| [`source/`](source/) | The code that draws everything above | Changing Kay |

## Colours

| Name | Value | Job |
|---|---|---|
| Sky | `#6cc8ff` | The main background |
| Ink | `#0b0d10` | Kay and all text |
| White | `#ffffff` | Eyes, pages, second background |
| Spark | `#ff7a2f` | The one thing to notice |

Two helpers support these: Mist `#e4f5ff` for quiet backgrounds, and Slate `#3d5566` inside outfits. All six are in [`colors.json`](colors.json).

- Text is always Ink on Sky, White or Spark, or White on Ink. White text on Sky is too faint to read (contrast 1.9 to 1), and so is Sky text on White.
- Spark marks one thing per frame. It is a fill, never a text colour.

## Type

[Gabarito](https://fonts.google.com/specimen/Gabarito): ExtraBold (800) for headlines and numbers, Medium (500) for everything else. The name in the logo files is drawn as shapes, so it looks right without the font.

## Using Kay

- Kay's eyes look at whatever is being explained.
- Keep the head plain. Outfits start below the face.
- Leave at least the width of one eye pair clear around the logo.
- Do not stretch Kay, turn Kay blue or add a mouth.
- Use `plain-k` where a face would look out of place.

## Rebuilding

Change [`source/kay.mjs`](source/kay.mjs), then run:

```
node brand/source/build.mjs
```

The SVG files need only Node. The PNG files also need Chrome or Edge.

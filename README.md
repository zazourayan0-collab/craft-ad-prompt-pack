# Craft Ad Prompt Pack

Turn a handmade item or a craft pattern (crochet, knitting, sewing) into short, story-first AI video ads.

You describe your product once. The tool writes, for every video:

- a tiny story (hook, tension, twist, payoff) built around **one clear emotion**
- an **image prompt** for each start frame
- a **motion prompt** for each clip, with real casual action instead of a slow zoom on a still
- the **on-screen text** for each clip, about the feeling rather than the features
- **sound cues** for the edit

It runs entirely in your browser. No account, no API key, nothing is uploaded.

## Why

Small makers and pattern sellers increasingly make their ads with AI image and video models. The same problems come up again and again:

| Problem | What the tool does |
| --- | --- |
| The model makes the product the wrong size | Your measured size, a familiar comparison and a hand pose go into every prompt that shows the item |
| Clips look like an animated photo | Motion prompts describe what people *do*, from the first frame, with a handheld feel |
| Ads read like a feature list | Ten story angles, each with a twist and one named emotion |
| Image models refuse a frame | Optional "no people in start frames" mode, no sharp tools near hands, careful wording |
| Inconsistent people and places across clips | Attach lines that reuse the first frame (for tools that take reference images) |

There is also a **prompt checker**: paste any prompt and it points out zoom-only motion, a missing size, wording that often gets refused, text baked into images and more.

## Use it

Open `index.html` in any modern browser, or use the hosted version on GitHub Pages (see below).

1. Fill in the product, the finished item, its look and its real size.
2. Pick the tools you use: ChatGPT + Runway, Google Flow (Nano Banana 2 + Omni Flash), or any image and video model.
3. Choose story angles and press **Build the pack**.
4. Copy single prompts, copy everything, download a Markdown file, or print to PDF.

## Story angles

| Angle | Emotion |
| --- | --- |
| The gift they didn't expect | surprise |
| Three days, no gift | relief |
| The way grandma made it | nostalgia |
| The first thing I ever finished | pride |
| The weekend bet | triumph |
| The morning surprise | wonder |
| My 20-minute evening reset | cozy calm |
| A stranger stopped me | pride |
| Saved from the bin | satisfaction |
| We made matching ones | connection |

New angles are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Develop

There is no build step. The generator lives in `src/pack.js` and works in both the browser and Node.

```sh
node --test
```

## Host it on GitHub Pages

In the repository, open **Settings → Pages**, set the source to **Deploy from a branch**, choose `main` and `/ (root)`, and save. The site appears at `https://<your-username>.github.io/craft-ad-prompt-pack/`.

## Licence

MIT. See [LICENSE](LICENSE). Tool names mentioned here are trademarks of their owners; this project is not affiliated with them.

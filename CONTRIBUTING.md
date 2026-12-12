# Contributing

Thanks for helping. Issues and pull requests are welcome, especially:

- **New story angles** (in `ANGLES` in `src/pack.js`). Each angle needs an `id`, a `name`, one `emotion`, a `hook`, and four beats: hook, tension, twist, payoff. For every beat write:
  - `set`: the place and props with **no people**, so it works in "no people in start frames" mode
  - `people`: what people are doing in the still
  - `motion`: a real action that starts immediately (never only a camera move)
  - `item: true` when the finished item is visible
  - `text`: short on-screen text about the feeling
  - `sfx`: sounds for the visible actions
- **New crafts** (in `CRAFTS`): avoid sharp tools in the materials, since image models often refuse them.
- **New checker rules** (in `CHECKS`): describe the problem in plain words and how to fix it.
- **Prompt results**: if a model refuses or misreads a generated prompt, open an issue with the tool name and the prompt.

Before sending a pull request, run the tests:

```sh
node --test
```

Keep the project dependency-free so it keeps working by opening `index.html`.

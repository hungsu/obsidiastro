# obsidiastro

Spike: an Obsidian vault as the content of an Astro site, with wikilinks and backlinks resolved at build time.

- `garden/` is the vault. Open it in Obsidian. Every `.md` file in it is published.
- A note's URL is its `permalink` frontmatter if set, otherwise its vault path, slugified (`src/lib/vault.ts`).
- `[[wikilinks]]` resolve like Obsidian: by full path or by unique note name (`src/lib/wikilinks.ts`). Links to notes that aren't in the vault render as plain text and are listed after `astro build`.
- Backlinks carry the line they appear in as context (`src/lib/backlinks.ts`).
- Callouts (`> [!tip] Title`) render like Obsidian's, including folding (`[!faq]-`), aliases (`caution` looks like `warning`) and nesting (`src/lib/remark-callouts.ts`).

```sh
npm run dev     # local server
npm run build   # static site in dist/, plus the unresolved-link report
npm test        # link parsing, resolution and backlinks
```

Content in `garden/` and `public/img/user/` is copied from the Digital Garden repo's compiled output, so links use its `[[Path/Note\|Alias]]` form. Fresh notes can use plain `[[Note]]`.

Not yet handled: transclusions (`![[Note]]`), image embeds written as `![[image.png]]`, callout icons.

After changing the Markdown pipeline (a remark plugin or its options in `astro.config.ts`), restart the dev server: notes already rendered are cached and keep their old HTML until a fresh start.

## Tuning styles live

All tunable styles are CSS custom properties in `src/styles/tokens.css`, used by `src/styles/base.css`. During `astro dev`, the controller at `/__style/` changes them on every open page as you move its sliders, over the dev server's own HMR WebSocket. Nothing of this is in production builds.

1. Start the dev server on your network with `npm run dev -- --host`. The `--` matters: without it npm keeps `--host` for itself and the server only listens on localhost. Astro then prints a `Network:` URL; open it on your phone. If the phone can't connect, allow Node through Windows Firewall on private networks, and check that no VPN is blocking local traffic.
2. Open `http://localhost:4321/__style/` on your desktop.
3. Tune, then **Save to tokens.css** to keep it, or **Reset** to go back to the file.

The page title (`h1`) has its own group of controls (font, size, weight, line height, letter spacing, case, colour), separate from `h2`–`h4`. Its font menu includes display faces. Each Google font is requested with only the weights and italics it has, because asking for one it lacks fails the whole font request.

To add a control, add a token to `src/dev/live-style/tokens.ts` and a value for it in `tokens.css`, then use it in `base.css`.

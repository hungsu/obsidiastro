# obsidiastro

Spike: an Obsidian vault as the content of an Astro site, with wikilinks and backlinks resolved at build time.

- `garden/` is the vault. Open it in Obsidian. Every `.md` file in it is published.
- A note's URL is its `permalink` frontmatter if set, otherwise its vault path, slugified (`src/lib/vault.ts`).
- `[[wikilinks]]` resolve like Obsidian: by full path or by unique note name (`src/lib/wikilinks.ts`). Links to notes that aren't in the vault render as plain text and are listed after `astro build`.
- Backlinks carry the line they appear in as context (`src/lib/backlinks.ts`).

```sh
npm run dev     # local server
npm run build   # static site in dist/, plus the unresolved-link report
npm test        # link parsing, resolution and backlinks
```

Content in `garden/` and `public/img/user/` is copied from the Digital Garden repo's compiled output, so links use its `[[Path/Note\|Alias]]` form. Fresh notes can use plain `[[Note]]`.

Not yet handled: transclusions (`![[Note]]`), callouts, image embeds written as `![[image.png]]`, and styling.

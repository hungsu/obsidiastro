import { readFileSync } from 'node:fs';
import { unified } from '@astrojs/markdown-remark';
import { defineConfig, fontProviders } from 'astro/config';
import { liveStyle } from './src/dev/live-style/integration';
import { fontVariants, parseTokensCss, webFontsIn } from './src/dev/live-style/tokens';
import { noteIndex } from './src/lib/garden';
import { remarkCallouts } from './src/lib/remark-callouts';
import { remarkWikilinks } from './src/lib/remark-wikilinks';

/** Link targets that aren't published, and which notes point at them. Reported after each build. */
const unresolved = new Map<string, Set<string>>();

/** Web fonts saved in tokens.css, self-hosted. src/components/WebFonts.astro puts them on pages. */
const webFonts = webFontsIn(parseTokensCss(readFileSync(new URL('./src/styles/tokens.css', import.meta.url), 'utf8')));

export default defineConfig({
	site: 'https://hung.su',
	trailingSlash: 'always',
	fonts: webFonts.map(({ font, cssVariable }) => ({
		name: font.family,
		cssVariable,
		// Fontsource serves a variable file for a weight range, so variable fonts stay variable.
		provider: fontProviders.fontsource(),
		...fontVariants(font),
		fallbacks: [font.fallback],
	})),
	markdown: {
		processor: unified({
			remarkPlugins: [
				[
					remarkWikilinks,
					{
						index: noteIndex,
						onUnresolved: (target: string, file = 'unknown file') => {
							const files = unresolved.get(target) ?? new Set<string>();
							files.add(file);
							unresolved.set(target, files);
						},
					},
				],
				remarkCallouts,
			],
		}),
	},
	integrations: [
		liveStyle(),
		{
			name: 'unresolved-wikilinks',
			hooks: {
				'astro:build:done': ({ logger }) => {
					if (unresolved.size === 0) return;
					logger.warn(`${unresolved.size} link targets aren't published; their links render as plain text:`);
					for (const [target, files] of [...unresolved].sort(([a], [b]) => a.localeCompare(b))) {
						logger.warn(`  ${target}  ← ${files.size} note${files.size === 1 ? '' : 's'}`);
					}
				},
			},
		},
	],
});

import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import { liveStyle } from './src/dev/live-style/integration';
import { noteIndex } from './src/lib/garden';
import { remarkCallouts } from './src/lib/remark-callouts';
import { remarkWikilinks } from './src/lib/remark-wikilinks';

/** Link targets that aren't published, and which notes point at them. Reported after each build. */
const unresolved = new Map<string, Set<string>>();

export default defineConfig({
	trailingSlash: 'always',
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

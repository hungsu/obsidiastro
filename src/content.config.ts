import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { VAULT_DIR, slugFor } from './lib/vault';

const garden = defineCollection({
	loader: glob({
		base: `./${VAULT_DIR}`,
		pattern: ['**/*.md', '!**/.*/**'],
		generateId: ({ entry, data }) => slugFor(entry.replace(/\.md$/, ''), data),
	}),
	schema: z.object({
		title: z.string().optional(),
		tags: z.array(z.string()).optional(),
		created: z.coerce.date().optional(),
		updated: z.coerce.date().optional(),
	}),
});

export const collections = { garden };

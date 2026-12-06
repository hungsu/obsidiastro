import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { slug as slugify } from 'github-slugger';
import { parse as parseYaml } from 'yaml';
import type { NoteRef } from './wikilinks';

/** The Obsidian vault the garden is built from, relative to the project root. */
export const VAULT_DIR = 'garden';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function splitFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
	const match = FRONTMATTER.exec(source);
	if (!match) return { data: {}, body: source };
	return { data: (parseYaml(match[1]) as Record<string, unknown>) ?? {}, body: source.slice(match[0].length) };
}

/**
 * The one rule for a note's URL: its `permalink` if it has one (so URLs from
 * the old garden survive), otherwise its vault path, slugified per segment.
 */
export function slugFor(path: string, data: Record<string, unknown>): string {
	if (typeof data.permalink === 'string' && data.permalink.trim()) {
		return data.permalink.trim().replace(/^\/+|\/+$/g, '');
	}
	return path.split('/').map((segment) => slugify(segment)).join('/');
}

export function titleFor(path: string, data: Record<string, unknown>): string {
	return typeof data.title === 'string' && data.title.trim() ? data.title.trim() : posix.basename(path);
}

/** Reads every published note in the vault. Synchronous so the Astro config can use it. */
export function readVault(dir: string = VAULT_DIR): Array<{ ref: NoteRef; body: string; data: Record<string, unknown> }> {
	return readdirSync(dir, { recursive: true, encoding: 'utf8' })
		.map((file) => file.replace(/\\/g, '/'))
		.filter((file) => file.endsWith('.md') && !file.split('/').some((part) => part.startsWith('.')))
		.map((file) => {
			const { data, body } = splitFrontmatter(readFileSync(join(dir, file), 'utf8'));
			const path = file.slice(0, -'.md'.length);
			return { ref: { path, slug: slugFor(path, data), title: titleFor(path, data) }, body, data };
		});
}

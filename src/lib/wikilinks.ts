import { slug as slugify } from 'github-slugger';

/** A note as the link resolver sees it. */
export interface NoteRef {
	/** Vault-relative path without extension, forward slashes: `Concepts/PKM`. */
	path: string;
	/** URL slug without surrounding slashes: `concepts/pkm`. */
	slug: string;
	title: string;
}

export interface Wikilink {
	raw: string;
	target: string;
	heading?: string;
	alias?: string;
	embed: boolean;
}

/**
 * `[[target]]`, `[[target#heading|alias]]`, `![[embed]]`.
 * The alias separator may be escaped (`\|`), as it must be inside tables.
 */
const WIKILINK = /(!?)\[\[([^[\]\n]+?)\]\]/g;

function parseInner(embed: boolean, inner: string, raw: string): Wikilink | null {
	const [destination, ...aliasParts] = inner.replace(/\\\|/g, '|').split('|');
	const [target, ...headingParts] = destination.split('#');
	const alias = aliasParts.join('|').trim();
	const heading = headingParts.join('#').trim();

	if (!target.trim() && !heading) return null;

	return {
		raw,
		target: target.trim(),
		heading: heading || undefined,
		alias: alias || undefined,
		embed,
	};
}

export function parseWikilink(raw: string): Wikilink | null {
	const match = new RegExp(`^${WIKILINK.source}$`).exec(raw);
	return match ? parseInner(match[1] === '!', match[2], raw) : null;
}

export function findWikilinks(text: string): Array<Wikilink & { index: number }> {
	const links: Array<Wikilink & { index: number }> = [];
	for (const match of text.matchAll(WIKILINK)) {
		const link = parseInner(match[1] === '!', match[2], match[0]);
		if (link) links.push({ ...link, index: match.index });
	}
	return links;
}

/** The text a reader sees for a link, as Obsidian shows it. */
export function displayText(link: Wikilink): string {
	if (link.alias) return link.alias;
	if (link.heading) return link.target ? `${link.target} › ${link.heading}` : link.heading;
	return link.target;
}

/** `#heading-id`, matching the ids Astro gives headings. Block references (`^id`) get none. */
export function headingAnchor(heading?: string): string {
	return heading && !heading.startsWith('^') ? `#${slugify(heading)}` : '';
}

export function hrefFor(note: Pick<NoteRef, 'slug'>, heading?: string): string {
	return `/${note.slug}/${headingAnchor(heading)}`;
}

const normalize = (target: string) =>
	target.trim().replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.md$/i, '').toLowerCase();

/**
 * Resolves link targets the way Obsidian does: a target matches a note whose
 * vault path equals it or ends with it, so `PKM` and `Concepts/PKM` both work.
 * Ambiguous targets resolve to nothing rather than to a guess.
 */
export class NoteIndex {
	private readonly notes: Array<{ key: string; note: NoteRef }>;

	constructor(notes: Iterable<NoteRef>) {
		this.notes = [...notes].map((note) => ({ key: normalize(note.path), note }));
	}

	resolve(target: string): NoteRef | undefined {
		const key = normalize(target);
		if (!key) return undefined;

		const matches = this.notes.filter((n) => n.key === key || n.key.endsWith(`/${key}`));
		const exact = matches.find((n) => n.key === key);
		if (exact) return exact.note;
		return matches.length === 1 ? matches[0].note : undefined;
	}

	get all(): NoteRef[] {
		return this.notes.map((n) => n.note);
	}
}

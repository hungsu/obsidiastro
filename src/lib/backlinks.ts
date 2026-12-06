import { displayText, findWikilinks, type NoteIndex, type NoteRef } from './wikilinks';

export interface Backlink {
	source: NoteRef;
	/** The line the link sits in, as plain-ish text, so readers see why it links here. */
	context: string;
}

const MAX_CONTEXT = 280;

const INLINE_CODE = /`[^`\n]*`/g;
const FENCE = /^\s*(```|~~~)/;

/** Reduces one line of markdown to the text a reader would see. */
function contextFor(line: string): string {
	const text = line
		.replace(/^\s*(?:[-*+]|\d+\.|#{1,6}|>)\s+/, '')
		.replace(/!?\[\[[^[\]\n]+?\]\]/g, (raw) => {
			const link = findWikilinks(raw)[0];
			return link ? displayText(link) : raw;
		})
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(INLINE_CODE, (code) => code.slice(1, -1))
		.replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2')
		.replace(/(?<![\w*])([*_])(?=\S)(.+?)(?<=\S)\1(?![\w*])/g, '$2')
		.replace(/\s+/g, ' ')
		.trim();

	return text.length > MAX_CONTEXT ? `${text.slice(0, MAX_CONTEXT - 1).trimEnd()}…` : text;
}

/** Maps each note's slug to the notes that link to it. */
export function buildBacklinks(
	notes: Array<{ ref: NoteRef; body: string }>,
	index: NoteIndex,
): Map<string, Backlink[]> {
	const backlinks = new Map<string, Backlink[]>();

	for (const { ref, body } of notes) {
		const seen = new Set<string>();
		let inFence = false;

		for (const line of body.split('\n')) {
			if (FENCE.test(line)) inFence = !inFence;
			if (inFence) continue;

			for (const link of findWikilinks(line.replace(INLINE_CODE, ''))) {
				const target = link.target ? index.resolve(link.target) : undefined;
				if (!target || target.slug === ref.slug || seen.has(target.slug)) continue;

				seen.add(target.slug);
				const list = backlinks.get(target.slug) ?? [];
				list.push({ source: ref, context: contextFor(line) });
				backlinks.set(target.slug, list);
			}
		}
	}

	for (const list of backlinks.values()) {
		list.sort((a, b) => a.source.title.localeCompare(b.source.title));
	}

	return backlinks;
}

import type { PhrasingContent, Root, Text } from 'mdast';
import { SKIP, visit } from 'unist-util-visit';
import { displayText, findWikilinks, headingAnchor, hrefFor, type NoteIndex } from './wikilinks';

export interface RemarkWikilinksOptions {
	index: NoteIndex;
	/** Called once per link whose target isn't a published note. */
	onUnresolved?: (target: string, filePath: string | undefined) => void;
}

/**
 * Replaces `[[wikilinks]]` in text with links to published notes. Links to
 * notes that aren't published keep their text but lose the link, so private
 * notes leave no trace beyond the words around them.
 */
export function remarkWikilinks({ index, onUnresolved }: RemarkWikilinksOptions) {
	return (tree: Root, file: { path?: string }) => {
		visit(tree, 'text', (node: Text, position, parent) => {
			if (!parent || position === undefined || parent.type === 'link') return;

			const links = findWikilinks(node.value);
			if (links.length === 0) return;

			const replacement: PhrasingContent[] = [];
			let cursor = 0;

			for (const link of links) {
				if (link.index > cursor) {
					replacement.push({ type: 'text', value: node.value.slice(cursor, link.index) });
				}

				const note = link.target ? index.resolve(link.target) : undefined;
				const text: Text = { type: 'text', value: displayText(link) };

				if (note || !link.target) {
					replacement.push({
						type: 'link',
						url: note ? hrefFor(note, link.heading) : headingAnchor(link.heading),
						children: [text],
						data: { hProperties: { className: ['wikilink'] } },
					});
				} else {
					onUnresolved?.(link.target, file.path);
					replacement.push({
						type: 'emphasis',
						children: [text],
						data: { hName: 'span', hProperties: { className: ['wikilink', 'wikilink-unresolved'] } },
					});
				}

				cursor = link.index + link.raw.length;
			}

			if (cursor < node.value.length) {
				replacement.push({ type: 'text', value: node.value.slice(cursor) });
			}

			parent.children.splice(position, 1, ...replacement);
			return [SKIP, position + replacement.length];
		});
	};
}

import type { Blockquote, BlockContent, DefinitionContent, Paragraph, PhrasingContent, Root } from 'mdast';
import { visit } from 'unist-util-visit';

/** Obsidian's alternative names for callout types, mapped to the type they look like. */
const ALIASES: Record<string, string> = {
	summary: 'abstract',
	tldr: 'abstract',
	hint: 'tip',
	important: 'tip',
	check: 'success',
	done: 'success',
	help: 'question',
	faq: 'question',
	caution: 'warning',
	attention: 'warning',
	fail: 'failure',
	missing: 'failure',
	error: 'danger',
	cite: 'quote',
};

/** `[!type]`, then `+` or `-` for a callout that folds open or closed, then the title. */
const MARKER = /^\[!([\w-]+)\]([+-]?)[ \t]*/;

/**
 * Turns Obsidian callouts into HTML:
 *
 *     > [!tip] Title, which may hold *markdown* and [[links]]
 *     > Body
 *
 * becomes `<div class="callout" data-callout="tip">` with a `.callout-title` and a
 * `.callout-content`. `[!tip]-` and `[!tip]+` make a `<details>` that starts closed or open.
 * Types are case-insensitive; unknown types are kept, so they can still be styled.
 */
export function remarkCallouts() {
	return (tree: Root) => {
		visit(tree, 'blockquote', (node: Blockquote) => {
			const [first, ...rest] = node.children;
			if (first?.type !== 'paragraph') return;
			const lead = first.children[0];
			const marker = lead?.type === 'text' ? lead.value.match(MARKER) : null;
			if (!lead || lead.type !== 'text' || !marker) return;

			const written = marker[1]!.toLowerCase();
			const type = ALIASES[written] ?? written;
			const fold = marker[2];
			lead.value = lead.value.slice(marker[0].length);

			const { title, body } = splitFirstLine(first.children);
			if (title.length === 0) title.push({ type: 'text', value: written[0]!.toUpperCase() + written.slice(1) });

			const content: (BlockContent | DefinitionContent)[] = [
				...(body.length > 0 ? [{ type: 'paragraph', children: body } satisfies Paragraph] : []),
				...rest,
			];

			node.data = {
				hName: fold ? 'details' : 'div',
				hProperties: {
					className: ['callout'],
					dataCallout: type,
					...(written !== type ? { dataCalloutAlias: written } : {}),
					...(fold === '+' ? { open: true } : {}),
				},
			};
			node.children = [
				{ type: 'paragraph', children: title, data: { hName: fold ? 'summary' : 'div', hProperties: { className: ['callout-title'] } } },
				...(content.length > 0
					? [{ type: 'blockquote', children: content, data: { hName: 'div', hProperties: { className: ['callout-content'] } } } satisfies Blockquote]
					: []),
			];
		});
	};
}

/** Splits a paragraph's inline content at its first line break: the callout's title line, and the rest. */
function splitFirstLine(nodes: PhrasingContent[]): { title: PhrasingContent[]; body: PhrasingContent[] } {
	const title: PhrasingContent[] = [];
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i]!;
		if (node.type === 'break') return finish(title, nodes.slice(i + 1));
		if (node.type === 'text' && node.value.includes('\n')) {
			const at = node.value.indexOf('\n');
			title.push({ ...node, value: node.value.slice(0, at) });
			return finish(title, [{ ...node, value: node.value.slice(at + 1) }, ...nodes.slice(i + 1)]);
		}
		title.push(node);
	}
	return finish(title, []);
}

function finish(title: PhrasingContent[], body: PhrasingContent[]) {
	return { title: trimText(title), body: trimText(body) };
}

/** Drops whitespace at either end of a run of inline nodes, and any text node left empty. */
function trimText(nodes: PhrasingContent[]): PhrasingContent[] {
	const out = [...nodes];
	const first = out[0];
	if (first?.type === 'text') out[0] = { ...first, value: first.value.trimStart() };
	const last = out.at(-1);
	if (last?.type === 'text') out[out.length - 1] = { ...last, value: last.value.trimEnd() };
	return out.filter((node) => node.type !== 'text' || node.value !== '');
}

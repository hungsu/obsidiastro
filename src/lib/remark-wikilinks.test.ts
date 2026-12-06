import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { remarkWikilinks } from './remark-wikilinks';
import { NoteIndex } from './wikilinks';

const index = new NoteIndex([
	{ path: 'Concepts/PKM', slug: 'concepts/pkm', title: 'PKM' },
	{ path: 'Home', slug: 'home', title: 'Home' },
]);

async function toHtml(markdown: string, unresolved: string[] = []) {
	const file = await unified()
		.use(remarkParse)
		.use(remarkWikilinks, { index, onUnresolved: (target) => unresolved.push(target) })
		.use(remarkRehype)
		.use(rehypeStringify)
		.process(markdown);
	return String(file);
}

describe('remarkWikilinks', () => {
	it('turns a resolved wikilink into an anchor', async () => {
		expect(await toHtml('Read about [[PKM]] today.')).toBe(
			'<p>Read about <a href="/concepts/pkm/" class="wikilink">PKM</a> today.</p>',
		);
	});

	it('uses the alias as link text, including the escaped-pipe form', async () => {
		expect(await toHtml('[[Concepts/PKM\\|personal knowledge]]')).toBe(
			'<p><a href="/concepts/pkm/" class="wikilink">personal knowledge</a></p>',
		);
	});

	it('renders an unresolved link as plain text and reports it', async () => {
		const unresolved: string[] = [];
		expect(await toHtml('A [[Private/Headline|secret]] note.', unresolved)).toBe(
			'<p>A <span class="wikilink wikilink-unresolved">secret</span> note.</p>',
		);
		expect(unresolved).toEqual(['Private/Headline']);
	});

	it('leaves code alone', async () => {
		expect(await toHtml('Type `[[PKM]]` to link.')).toBe('<p>Type <code>[[PKM]]</code> to link.</p>');
	});
});

import { describe, expect, it } from 'vitest';
import { buildBacklinks } from './backlinks';
import { NoteIndex } from './wikilinks';

const refs = {
	pkm: { path: 'Concepts/PKM', slug: 'concepts/pkm', title: 'PKM' },
	claim: { path: 'Claims/Link notes', slug: 'claims/link-notes', title: 'Link notes' },
	home: { path: 'Home', slug: 'home', title: 'Home' },
};
const index = new NoteIndex(Object.values(refs));

describe('buildBacklinks', () => {
	const backlinks = buildBacklinks(
		[
			{ ref: refs.claim, body: '# Heading\n\n- Linking is the point of [[Concepts/PKM\\|PKM]], really.\n\nAlso [[PKM]] again.' },
			{ ref: refs.home, body: 'Start with [[Link notes]] and [[PKM|knowledge]].' },
			{ ref: refs.pkm, body: 'Self link [[PKM]] is ignored. [[Nowhere]] too.' },
		],
		index,
	);

	it('lists each linking note once, in title order', () => {
		expect(backlinks.get('concepts/pkm')?.map((b) => b.source.slug)).toEqual(['home', 'claims/link-notes']);
	});

	it('keeps the sentence-level context with wikilinks reduced to their text', () => {
		expect(backlinks.get('concepts/pkm')?.find((b) => b.source.slug === 'claims/link-notes')?.context).toBe(
			'Linking is the point of PKM, really.',
		);
	});

	it('strips inline markdown from the context', () => {
		const result = buildBacklinks(
			[{ ref: refs.home, body: '**Link first**. See _the_ [docs](https://example.com) and `code` near [[PKM]].' }],
			index,
		);
		expect(result.get('concepts/pkm')?.[0].context).toBe('Link first. See the docs and code near PKM.');
	});

	it('ignores links inside inline code and fenced code blocks', () => {
		const result = buildBacklinks(
			[{ ref: refs.home, body: 'Type `[[PKM]]` to link.\n\n```md\n[[Link notes]]\n```' }],
			index,
		);
		expect(result.size).toBe(0);
	});

	it('skips self links and unresolved targets', () => {
		expect(backlinks.get('home')).toBeUndefined();
		expect([...backlinks.keys()].sort()).toEqual(['claims/link-notes', 'concepts/pkm']);
	});
});

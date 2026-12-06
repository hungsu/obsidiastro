import { describe, expect, it } from 'vitest';
import { NoteIndex, findWikilinks, hrefFor, parseWikilink } from './wikilinks';

const notes = [
	{ path: 'Concepts/backlink', slug: 'concepts/backlink', title: 'Backlink' },
	{ path: 'Concepts/PKM', slug: 'concepts/pkm', title: 'PKM' },
	{ path: 'Claims/You should link your notes', slug: 'claims/you-should-link-your-notes', title: 'You should link your notes' },
	{ path: 'Home', slug: 'home', title: "Hung-Su's clues" },
	{ path: 'A/Duplicate', slug: 'a/duplicate', title: 'Duplicate' },
	{ path: 'B/Duplicate', slug: 'b/duplicate', title: 'Duplicate' },
];

describe('parseWikilink', () => {
	it('parses a bare target', () => {
		expect(parseWikilink('[[PKM]]')).toMatchObject({ target: 'PKM', embed: false });
	});

	it('parses alias, heading and embed', () => {
		expect(parseWikilink('![[Concepts/PKM#Why it matters|why]]')).toMatchObject({
			target: 'Concepts/PKM',
			heading: 'Why it matters',
			alias: 'why',
			embed: true,
		});
	});

	it('treats an escaped pipe as the alias separator', () => {
		expect(parseWikilink('[[Concepts/PKM\\|PKM]]')).toMatchObject({ target: 'Concepts/PKM', alias: 'PKM' });
	});

	it('trims whitespace around target and alias', () => {
		expect(parseWikilink('[[Home \\| Aliased]]')).toMatchObject({ target: 'Home', alias: 'Aliased' });
	});

	it('rejects text that is not a wikilink', () => {
		expect(parseWikilink('[not a wikilink]')).toBeNull();
	});
});

describe('findWikilinks', () => {
	it('finds every link with its offset', () => {
		const found = findWikilinks('See [[PKM]] and [[Home|home]].');
		expect(found.map((l) => [l.target, l.index])).toEqual([
			['PKM', 4],
			['Home', 16],
		]);
	});
});

describe('NoteIndex.resolve', () => {
	const index = new NoteIndex(notes);

	it('resolves a full vault path, case-insensitively', () => {
		expect(index.resolve('concepts/pkm')?.slug).toBe('concepts/pkm');
	});

	it('resolves a bare note name when it is unique', () => {
		expect(index.resolve('backlink')?.slug).toBe('concepts/backlink');
	});

	it('ignores a trailing .md', () => {
		expect(index.resolve('Home.md')?.slug).toBe('home');
	});

	it('refuses an ambiguous bare name but accepts a disambiguating path', () => {
		expect(index.resolve('Duplicate')).toBeUndefined();
		expect(index.resolve('B/Duplicate')?.slug).toBe('b/duplicate');
	});

	it('returns undefined for unpublished notes', () => {
		expect(index.resolve('Private/Headline')).toBeUndefined();
	});
});

describe('hrefFor', () => {
	it('builds a trailing-slash URL with a heading anchor', () => {
		expect(hrefFor({ slug: 'concepts/pkm' }, 'Why it matters')).toBe('/concepts/pkm/#why-it-matters');
		expect(hrefFor({ slug: 'home' })).toBe('/home/');
	});
});

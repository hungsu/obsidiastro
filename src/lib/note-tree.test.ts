import { expect, describe, it } from 'vitest';
import { buildNoteTree } from './note-tree';

const ref = (path: string) => ({ path, slug: path.toLowerCase(), title: 'unused' });
const note = (path: string, name: string) => ({ kind: 'note', name, slug: path.toLowerCase() });

describe('buildNoteTree', () => {
	it('mixes folders and top-level notes in name order, ignoring case', () => {
		expect(buildNoteTree([ref('videogame'), ref('Claims/b'), ref('ADHD'), ref('Claims/A')])).toEqual([
			note('ADHD', 'ADHD'),
			{ kind: 'folder', name: 'Claims', notes: [note('Claims/A', 'A'), note('Claims/b', 'b')] },
			note('videogame', 'videogame'),
		]);
	});

	it('labels a nested folder with its full path', () => {
		expect(buildNoteTree([ref('A/B/Note')])).toEqual([
			{ kind: 'folder', name: 'A/B', notes: [note('A/B/Note', 'Note')] },
		]);
	});
});

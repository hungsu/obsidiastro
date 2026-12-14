import type { NoteRef } from './wikilinks';

export interface TreeNote {
	kind: 'note';
	name: string;
	slug: string;
}

export interface TreeFolder {
	kind: 'folder';
	/** Path from the vault root, so a nested folder reads as `A/B`. */
	name: string;
	notes: TreeNote[];
}

export type TreeEntry = TreeNote | TreeFolder;

const byName = (a: TreeEntry, b: TreeEntry) => a.name.localeCompare(b.name);

/** Groups notes by folder, with folders and top-level notes mixed in name order. */
export function buildNoteTree(refs: NoteRef[]): TreeEntry[] {
	const topLevel: TreeNote[] = [];
	const folders = new Map<string, TreeFolder>();

	for (const { path, slug } of refs) {
		const split = path.lastIndexOf('/');
		const note: TreeNote = { kind: 'note', name: path.slice(split + 1), slug };
		if (split === -1) {
			topLevel.push(note);
			continue;
		}

		const name = path.slice(0, split);
		const folder = folders.get(name) ?? { kind: 'folder', name, notes: [] };
		folder.notes.push(note);
		folders.set(name, folder);
	}

	for (const folder of folders.values()) folder.notes.sort(byName);
	return [...topLevel, ...folders.values()].sort(byName);
}

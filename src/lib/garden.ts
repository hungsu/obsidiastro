import { buildBacklinks, type Backlink } from './backlinks';
import { buildNoteTree } from './note-tree';
import { readVault } from './vault';
import { NoteIndex, type NoteRef } from './wikilinks';

/** The vault as one graph: built once per build, shared by every page. */
const vault = readVault();

export const noteIndex = new NoteIndex(vault.map((note) => note.ref));

/** Every note, grouped by folder, for the sidebar. */
export const noteTree = buildNoteTree(vault.map((note) => note.ref));

const backlinks = buildBacklinks(vault, noteIndex);

const bySlug = new Map(vault.map((note) => [note.ref.slug, note.ref]));

export function backlinksTo(slug: string): Backlink[] {
	return backlinks.get(slug) ?? [];
}

export function noteFor(slug: string): NoteRef | undefined {
	return bySlug.get(slug);
}

/** The note marked as the garden's front door (Digital Garden's `gardenEntry` tag). */
export const entrySlug = vault.find((note) => (note.data.tags as string[] | undefined)?.includes('gardenEntry'))?.ref.slug;

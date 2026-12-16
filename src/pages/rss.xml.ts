import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { noteFor } from '../lib/garden';

/** Every dated note, most recently updated first. Notes without `updated` are left out. */
export async function GET(context: APIContext) {
	const notes = (await getCollection('garden'))
		.filter((note) => note.data.updated)
		.sort((a, b) => b.data.updated!.valueOf() - a.data.updated!.valueOf());

	return rss({
		title: "Hung-Su's Clues",
		description: 'Recently updated notes from the garden.',
		site: context.site!,
		trailingSlash: true,
		items: notes.map((note) => ({
			title: noteFor(note.id)?.title ?? note.id,
			link: `/${note.id}/`,
			pubDate: note.data.updated,
		})),
	});
}

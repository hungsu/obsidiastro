import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { noteFor } from './garden';
import { VAULT_DIR } from './vault';

/**
 * An RSS feed of dated notes, most recently updated first. Notes without `updated` are left out.
 * `folder` limits it to notes in that vault folder (e.g. `blog`), wherever their URL points.
 */
export async function noteFeed(
	context: APIContext,
	{ title, description, folder }: { title: string; description: string; folder?: string },
) {
	const prefix = folder ? `${VAULT_DIR}/${folder}/` : `${VAULT_DIR}/`;
	const notes = (await getCollection('garden'))
		.filter((note) => note.data.updated && note.filePath?.replace(/\\/g, '/').startsWith(prefix))
		.sort((a, b) => b.data.updated!.valueOf() - a.data.updated!.valueOf());

	return rss({
		title,
		description,
		site: context.site!,
		trailingSlash: true,
		items: notes.map((note) => ({
			title: noteFor(note.id)?.title ?? note.id,
			link: `/${note.id}/`,
			pubDate: note.data.updated,
		})),
	});
}

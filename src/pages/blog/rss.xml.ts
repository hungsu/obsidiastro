import type { APIContext } from 'astro';
import { noteFeed } from '../../lib/feed';

export function GET(context: APIContext) {
	return noteFeed(context, { title: "Hung-Su's Clues: blog", description: 'Blog posts from the garden.', folder: 'blog' });
}

import type { APIContext } from 'astro';
import { noteFeed } from '../lib/feed';

export function GET(context: APIContext) {
	return noteFeed(context, { title: "Hung-Su's Clues", description: 'Recently updated notes from the garden.' });
}

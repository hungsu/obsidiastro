import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { remarkCallouts } from './remark-callouts';

async function toHtml(markdown: string) {
	const file = await unified().use(remarkParse).use(remarkCallouts).use(remarkRehype).use(rehypeStringify).process(markdown);
	return String(file).replaceAll('\n', '');
}

describe('remarkCallouts', () => {
	it('renders a callout with a title and a body', async () => {
		expect(await toHtml('> [!quote] Ellen Lupton\n> Typography is what language looks like.')).toBe(
			'<div class="callout" data-callout="quote">' +
				'<div class="callout-title">Ellen Lupton</div>' +
				'<div class="callout-content"><p>Typography is what language looks like.</p></div>' +
				'</div>',
		);
	});

	it('gives an untitled callout its type as the title', async () => {
		expect(await toHtml('> [!info]\n> Not professional advice.')).toBe(
			'<div class="callout" data-callout="info">' +
				'<div class="callout-title">Info</div>' +
				'<div class="callout-content"><p>Not professional advice.</p></div>' +
				'</div>',
		);
	});

	it('keeps markdown in the title, and trims the space around it', async () => {
		expect(await toHtml('> [!tip]  [NHT Verve](https://example.com) ‧ 2007 \n> Fine bass.')).toBe(
			'<div class="callout" data-callout="tip">' +
				'<div class="callout-title"><a href="https://example.com">NHT Verve</a> ‧ 2007</div>' +
				'<div class="callout-content"><p>Fine bass.</p></div>' +
				'</div>',
		);
	});

	it('reads the type case-insensitively and keeps later paragraphs in the body', async () => {
		expect(await toHtml('> [!WARNING] Windows users\n>\n> No question marks.\n>\n> - Really.')).toBe(
			'<div class="callout" data-callout="warning">' +
				'<div class="callout-title">Windows users</div>' +
				'<div class="callout-content"><p>No question marks.</p><ul><li>Really.</li></ul></div>' +
				'</div>',
		);
	});

	it('maps aliases to the type they look like, keeping the written name', async () => {
		expect(await toHtml('> [!caution]\n> Hot.')).toBe(
			'<div class="callout" data-callout="warning" data-callout-alias="caution">' +
				'<div class="callout-title">Caution</div>' +
				'<div class="callout-content"><p>Hot.</p></div>' +
				'</div>',
		);
	});

	it('folds with - (closed) and + (open)', async () => {
		expect(await toHtml('> [!faq]- Why?\n> Because.')).toBe(
			'<details class="callout" data-callout="question" data-callout-alias="faq">' +
				'<summary class="callout-title">Why?</summary>' +
				'<div class="callout-content"><p>Because.</p></div>' +
				'</details>',
		);
		expect(await toHtml('> [!tip]+ Open\n> Body.')).toContain('<details class="callout" data-callout="tip" open>');
	});

	it('renders a title-only callout without an empty body', async () => {
		expect(await toHtml('> [!note] Just this')).toBe(
			'<div class="callout" data-callout="note"><div class="callout-title">Just this</div></div>',
		);
	});

	it('handles callouts nested in callouts', async () => {
		expect(await toHtml('> [!note] Outer\n> > [!tip] Inner\n> > Body.')).toBe(
			'<div class="callout" data-callout="note">' +
				'<div class="callout-title">Outer</div>' +
				'<div class="callout-content"><div class="callout" data-callout="tip">' +
				'<div class="callout-title">Inner</div>' +
				'<div class="callout-content"><p>Body.</p></div>' +
				'</div></div>' +
				'</div>',
		);
	});

	it('leaves ordinary blockquotes alone', async () => {
		expect(await toHtml('> Just a quote.\n> [!tip] not at the start')).toBe(
			'<blockquote><p>Just a quote.[!tip] not at the start</p></blockquote>',
		);
	});
});

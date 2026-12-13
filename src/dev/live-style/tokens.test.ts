import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cleanValues, FONTS, parseTokensCss, renderTokensCss, TOKENS } from './tokens';

const tokensCss = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');

describe('cleanValues', () => {
	it('keeps valid values for known tokens', () => {
		expect(
			cleanValues({
				'--font-size': '19.5px',
				'--line-height': '1.45',
				'--color-accent': '#AA3300',
				'--font-body': '"Inter",   sans-serif',
			}),
		).toEqual({
			'--font-size': '19.5px',
			'--line-height': '1.45',
			'--color-accent': '#aa3300',
			'--font-body': '"Inter", sans-serif',
		});
	});

	it('drops unknown tokens, wrong units, out-of-range numbers and injected CSS', () => {
		expect(
			cleanValues({
				'--anything': '1px',
				'--font-size': '19em',
				'--measure': '500ch',
				'--color-text': 'red; } body { display: none',
				'--font-body': 'x; background: url(https://example.com)',
				'--line-height': 1.5,
			}),
		).toEqual({});
	});

	it('accepts a zero length without its unit, as CSS does, but no other bare number', () => {
		expect(cleanValues({ '--callout-radius': '0', '--page-padding': '0rem' })).toEqual({
			'--callout-radius': '0',
			'--page-padding': '0rem',
		});
		expect(cleanValues({ '--callout-radius': '1', '--font-size': '16' })).toEqual({});
	});

	it('accepts only the listed choices', () => {
		expect(cleanValues({ '--h1-case': 'uppercase' })).toEqual({ '--h1-case': 'uppercase' });
		expect(cleanValues({ '--h1-case': 'inherit' })).toEqual({});
	});

	it('ignores payloads that are not objects', () => {
		expect(cleanValues(null)).toEqual({});
		expect(cleanValues('--font-size: 1px')).toEqual({});
	});
});

describe('tokens.css', () => {
	it('declares every token with a value the controller accepts', () => {
		const values = parseTokensCss(tokensCss);
		expect(Object.keys(values)).toEqual(TOKENS.map((token) => token.name));
		expect(cleanValues(values)).toEqual(values);
	});

	it('is what renderTokensCss writes for its own values', () => {
		expect(renderTokensCss(parseTokensCss(tokensCss))).toBe(tokensCss.replaceAll('\r\n', '\n'));
	});
});

describe('renderTokensCss', () => {
	it('imports the Google fonts in use, once each', () => {
		const css = renderTokensCss({
			...onDeviceFonts(),
			'--font-body': '"Source Serif 4", serif',
			'--font-heading': '"Source Serif 4", serif',
		});
		expect(css).toContain(
			'@import url("https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,700;1,400&display=swap");',
		);
		expect(parseTokensCss(css)['--font-body']).toBe('"Source Serif 4", serif');
	});

	it('requests only the axes each display font has', () => {
		const css = renderTokensCss({
			...onDeviceFonts(),
			'--h1-font': '"Playfair Display", serif',
			'--font-heading': '"Bebas Neue", sans-serif',
		});
		expect(css).toContain(
			'@import url("https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap");',
		);
	});

	it('keeps declarations it does not know about', () => {
		expect(parseTokensCss(renderTokensCss({ '--font-size': '18px', '--extra': '3px' }))).toEqual({
			'--font-size': '18px',
			'--extra': '3px',
		});
	});
});

/** The saved tokens with every font set to one on the device, so tests don't depend on what was last saved. */
function onDeviceFonts(): Record<string, string> {
	const values = parseTokensCss(tokensCss);
	for (const token of TOKENS) if (token.kind === 'font') values[token.name] = FONTS[0]!.stack;
	return values;
}

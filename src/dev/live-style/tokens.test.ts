import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cleanValues, FONTS, parseTokensCss, fontVariants, previewFontUrl, renderTokensCss, TOKENS, webFontsIn } from './tokens';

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
	it('does not load fonts itself: Astro self-hosts them', () => {
		const css = renderTokensCss({ ...onDeviceFonts(), '--font-body': '"Source Serif 4", serif' });
		expect(css).not.toContain('@import');
		expect(parseTokensCss(css)['--font-body']).toBe('"Source Serif 4", serif');
	});

	it('keeps declarations it does not know about', () => {
		expect(parseTokensCss(renderTokensCss({ '--font-size': '18px', '--extra': '3px' }))).toEqual({
			'--font-size': '18px',
			'--extra': '3px',
		});
	});
});

describe('webFontsIn', () => {
	it('lists each web font once, with the tokens that use it, and skips fonts on the device', () => {
		const uses = webFontsIn({
			...onDeviceFonts(),
			'--font-body': '"Source Serif 4", serif',
			'--font-heading': '"Playfair Display", serif',
			'--h1-font': '"Playfair Display", serif',
		});
		expect(uses.map(({ font, cssVariable, tokens }) => ({ family: font.family, fallback: font.fallback, cssVariable, tokens }))).toEqual([
			{ family: 'Source Serif 4', fallback: 'serif', cssVariable: '--webfont-source-serif-4', tokens: ['--font-body'] },
			{ family: 'Playfair Display', fallback: 'serif', cssVariable: '--webfont-playfair-display', tokens: ['--h1-font', '--font-heading'] },
		]);
	});

	it('finds nothing when every font is on the device', () => {
		expect(webFontsIn(onDeviceFonts())).toEqual([]);
	});
});

describe('fontVariants', () => {
	const font = (family: string) => FONTS.find((f) => f.family === family)!;

	it('turns Google axes into the weights and styles Astro asks Fontsource for', () => {
		expect(fontVariants(font('Source Serif 4'))).toEqual({ weights: ['400', '700'], styles: ['normal', 'italic'] });
		expect(fontVariants(font('Playfair Display'))).toEqual({ weights: ['400 900'], styles: ['normal', 'italic'] });
		expect(fontVariants(font('Oswald'))).toEqual({ weights: ['200 700'], styles: ['normal'] });
		expect(fontVariants(font('DM Serif Display'))).toEqual({ weights: ['400'], styles: ['normal', 'italic'] });
		expect(fontVariants(font('Bebas Neue'))).toEqual({ weights: ['400'], styles: ['normal'] });
	});
});

describe('previewFontUrl', () => {
	it('requests only the axes each font has', () => {
		const font = (family: string) => FONTS.find((f) => f.family === family)!;
		expect(previewFontUrl(font('Source Serif 4'))).toBe(
			'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,700;1,400&display=swap',
		);
		expect(previewFontUrl(font('Bebas Neue'))).toBe('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
		expect(previewFontUrl(FONTS[0]!)).toBeUndefined();
	});
});

/** The saved tokens with every font set to one on the device, so tests don't depend on what was last saved. */
function onDeviceFonts(): Record<string, string> {
	const values = parseTokensCss(tokensCss);
	for (const token of TOKENS) if (token.kind === 'font') values[token.name] = FONTS[0]!.stack;
	return values;
}

/**
 * The design tokens the live style controller can change, and the checks every value passes
 * before it reaches a page or `src/styles/tokens.css`. Shared by the dev server, the controller
 * and the pages, so a token added here shows up everywhere.
 */

export type TokenName = `--${string}`;

interface TokenBase {
	name: TokenName;
	label: string;
	group: string;
}

export interface RangeToken extends TokenBase {
	kind: 'range';
	min: number;
	max: number;
	step: number;
	unit: string;
}

export interface ColorToken extends TokenBase {
	kind: 'color';
}

export interface FontToken extends TokenBase {
	kind: 'font';
}

/** A fixed list of values, such as text case. */
export interface ChoiceToken extends TokenBase {
	kind: 'choice';
	options: { label: string; value: string }[];
}

export type Token = RangeToken | ColorToken | FontToken | ChoiceToken;

export type FontCategory = 'On device' | 'Text' | 'Display';

export interface FontOption {
	label: string;
	stack: string;
	category: FontCategory;
	/**
	 * Family name, for fonts that aren't on the device. Saved ones are self-hosted through Astro's
	 * Fonts API (see `webFontsIn`); the dev-only live preview loads them from Google Fonts.
	 */
	family?: string;
	/** The generic family the stack falls back to, for web fonts. */
	fallback?: string;
	/**
	 * Google Fonts axes the live preview requests, as in `family=Name:<axes>`. Asking for a weight or
	 * italic a family doesn't have fails the whole request, so display fonts list exactly what they have.
	 */
	axes?: string;
}

const TEXT_AXES = 'ital,wght@0,400;0,700;1,400';

const web = (category: FontCategory, family: string, fallback: string, axes?: string): FontOption => ({
	label: family,
	stack: `"${family}", ${fallback}`,
	category,
	family,
	fallback,
	axes: axes ?? (category === 'Text' ? TEXT_AXES : undefined),
});
const text = (family: string, fallback: string) => web('Text', family, fallback);
const display = (family: string, fallback: string, axes?: string) => web('Display', family, fallback, axes);

export const FONTS: FontOption[] = [
	{ category: 'On device', label: 'System sans', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
	{ category: 'On device', label: 'System serif', stack: 'ui-serif, Georgia, Cambria, "Times New Roman", serif' },
	{ category: 'On device', label: 'Old style serif', stack: '"Iowan Old Style", "Palatino Linotype", Palatino, serif' },
	{ category: 'On device', label: 'Monospace', stack: 'ui-monospace, "Cascadia Code", Consolas, Menlo, monospace' },
	text('Atkinson Hyperlegible', 'sans-serif'),
	text('Crimson Pro', 'serif'),
	text('DM Sans', 'sans-serif'),
	text('EB Garamond', 'serif'),
	text('IBM Plex Sans', 'sans-serif'),
	text('IBM Plex Serif', 'serif'),
	text('Inter', 'sans-serif'),
	text('Literata', 'serif'),
	text('Lora', 'serif'),
	text('Merriweather', 'serif'),
	text('Newsreader', 'serif'),
	text('Source Serif 4', 'serif'),
	text('Work Sans', 'sans-serif'),
	display('Abril Fatface', 'serif'),
	display('Anton', 'sans-serif'),
	display('Archivo Black', 'sans-serif'),
	display('Bebas Neue', 'sans-serif'),
	display('Big Shoulders Display', 'sans-serif', 'wght@100..900'),
	display('Bodoni Moda', 'serif', 'ital,wght@0,400..900;1,400..900'),
	display('Bricolage Grotesque', 'sans-serif', 'wght@200..800'),
	display('Cormorant Garamond', 'serif', 'ital,wght@0,300..700;1,300..700'),
	display('DM Serif Display', 'serif', 'ital@0;1'),
	display('Finlandica Headline', 'sans-serif', 'ital,wght@0,100..900;1,100..900'),
	display('Fraunces', 'serif', 'ital,wght@0,100..900;1,100..900'),
	display('Instrument Serif', 'serif', 'ital@0;1'),
	display('Libre Caslon Display', 'serif'),
	display('Mozilla Headline', 'sans-serif', 'wght@200..700'),
	display('Oswald', 'sans-serif', 'wght@200..700'),
	display('Playfair Display', 'serif', 'ital,wght@0,400..900;1,400..900'),
	display('Space Grotesk', 'sans-serif', 'wght@300..700'),
	display('Stack Sans Headline', 'sans-serif', 'wght@200..700'),
	display('Syne', 'sans-serif', 'wght@400..800'),
	display('Unbounded', 'sans-serif', 'wght@200..900'),
	display('Young Serif', 'serif'),
];

export const TOKENS: Token[] = [
	{ group: 'Type', name: '--font-body', label: 'Body font', kind: 'font' },
	{ group: 'Type', name: '--font-size', label: 'Body size', kind: 'range', min: 13, max: 26, step: 0.5, unit: 'px' },
	{ group: 'Type', name: '--line-height', label: 'Line height', kind: 'range', min: 1, max: 2.2, step: 0.05, unit: '' },
	{ group: 'Type', name: '--letter-spacing', label: 'Letter spacing', kind: 'range', min: -0.05, max: 0.1, step: 0.005, unit: 'em' },
	{ group: 'Heading 1', name: '--h1-font', label: 'Font', kind: 'font' },
	{ group: 'Heading 1', name: '--h1-size', label: 'Size', kind: 'range', min: 1, max: 6, step: 0.05, unit: 'em' },
	{ group: 'Heading 1', name: '--h1-weight', label: 'Weight', kind: 'range', min: 100, max: 900, step: 50, unit: '' },
	{ group: 'Heading 1', name: '--h1-line-height', label: 'Line height', kind: 'range', min: 0.8, max: 1.6, step: 0.05, unit: '' },
	{ group: 'Heading 1', name: '--h1-letter-spacing', label: 'Letter spacing', kind: 'range', min: -0.1, max: 0.2, step: 0.005, unit: 'em' },
	{
		group: 'Heading 1',
		name: '--h1-case',
		label: 'Case',
		kind: 'choice',
		options: [
			{ label: 'As written', value: 'none' },
			{ label: 'UPPERCASE', value: 'uppercase' },
			{ label: 'lowercase', value: 'lowercase' },
			{ label: 'Capitalise Each Word', value: 'capitalize' },
		],
	},
	{ group: 'Heading 1', name: '--h1-color', label: 'Colour', kind: 'color' },
	{ group: 'Headings 2–4', name: '--font-heading', label: 'Font', kind: 'font' },
	{ group: 'Headings 2–4', name: '--heading-scale', label: 'Scale ratio', kind: 'range', min: 1, max: 1.6, step: 0.01, unit: '' },
	{ group: 'Headings 2–4', name: '--heading-weight', label: 'Weight', kind: 'range', min: 100, max: 900, step: 100, unit: '' },
	{ group: 'Headings 2–4', name: '--heading-line-height', label: 'Line height', kind: 'range', min: 0.9, max: 1.6, step: 0.05, unit: '' },
	{ group: 'Layout', name: '--measure', label: 'Line length', kind: 'range', min: 30, max: 100, step: 1, unit: 'ch' },
	{ group: 'Layout', name: '--page-padding', label: 'Page padding', kind: 'range', min: 0, max: 4, step: 0.125, unit: 'rem' },
	{ group: 'Layout', name: '--paragraph-spacing', label: 'Paragraph spacing', kind: 'range', min: 0, max: 2.5, step: 0.05, unit: 'em' },
	{ group: 'Colour', name: '--color-text', label: 'Text', kind: 'color' },
	{ group: 'Colour', name: '--color-bg', label: 'Background', kind: 'color' },
	{ group: 'Colour', name: '--color-accent', label: 'Accent', kind: 'color' },
	{ group: 'Colour', name: '--color-muted', label: 'Muted', kind: 'color' },
	{ group: 'Callouts', name: '--callout-tint', label: 'Background tint', kind: 'range', min: 0, max: 30, step: 1, unit: '%' },
	{ group: 'Callouts', name: '--callout-border', label: 'Left border', kind: 'range', min: 0, max: 8, step: 0.5, unit: 'px' },
	{ group: 'Callouts', name: '--callout-radius', label: 'Corner radius', kind: 'range', min: 0, max: 1.5, step: 0.05, unit: 'rem' },
	{ group: 'Transitions', name: '--page-fade-duration', label: 'Page fade', kind: 'range', min: 0, max: 1000, step: 10, unit: 'ms' },
	{ group: 'Transitions', name: '--title-morph-duration', label: 'Title morph', kind: 'range', min: 0, max: 1000, step: 10, unit: 'ms' },
];

const tokensByName = new Map<string, Token>(TOKENS.map((token) => [token.name, token]));

export const tokenFor = (name: string): Token | undefined => tokensByName.get(name);

const squash = (value: string) => value.trim().replace(/\s+/g, ' ');

export const fontFor = (stack: string): FontOption | undefined =>
	FONTS.find((font) => font.stack === squash(stack));

/** The value as it should be stored, or undefined if it isn't one the token accepts. */
export function cleanValue(name: string, value: unknown): string | undefined {
	const token = tokenFor(name);
	if (!token || typeof value !== 'string') return undefined;
	switch (token.kind) {
		case 'color':
			return /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim().toLowerCase() : undefined;
		case 'font':
			return fontFor(value)?.stack;
		case 'choice':
			return token.options.find((option) => option.value === value.trim())?.value;
		case 'range': {
			const match = value.trim().match(/^(-?\d*\.?\d+)([a-z%]*)$/i);
			if (!match) return undefined;
			const n = Number(match[1]);
			// CSS lets a zero length drop its unit, so `0` is kept as written, e.g. in hand-edited tokens.css.
			const bareZero = n === 0 && match[2] === '' && token.unit !== '';
			if (match[2] !== token.unit && !bareZero) return undefined;
			if (n < token.min || n > token.max) return undefined;
			return bareZero ? '0' : `${n}${token.unit}`;
		}
	}
}

/** Keeps only known tokens with acceptable values. Anything on the network can send these. */
export function cleanValues(input: unknown): Record<string, string> {
	const clean: Record<string, string> = {};
	if (!input || typeof input !== 'object') return clean;
	for (const [name, value] of Object.entries(input)) {
		const cleaned = cleanValue(name, value);
		if (cleaned !== undefined) clean[name] = cleaned;
	}
	return clean;
}

/** Dev only: a Google Fonts stylesheet for previewing a web font live, before it is saved. */
export function previewFontUrl(font: FontOption): string | undefined {
	if (!font.family) return undefined;
	return `https://fonts.googleapis.com/css2?family=${font.family.replaceAll(' ', '+')}${font.axes ? `:${font.axes}` : ''}&display=swap`;
}

/**
 * The weights and styles a web font has, from its Google axes, in the form Astro's Fonts API takes.
 * A weight range such as `400..900` is a variable font and becomes `"400 900"`.
 */
export function fontVariants(font: FontOption): { weights: [string, ...string[]]; styles: [FontStyle, ...FontStyle[]] } {
	const [tags = '', tuples = ''] = (font.axes ?? '').split('@');
	const axes = tags.split(',');
	const values = tuples ? tuples.split(';').map((tuple) => tuple.split(',')) : [];
	const column = (axis: string) => {
		const index = axes.indexOf(axis);
		return index < 0 ? [] : [...new Set(values.map((tuple) => tuple[index]!))];
	};
	const weights = column('wght').map((weight) => weight.replace('..', ' '));
	const styles = column('ital').map((ital): FontStyle => (ital === '1' ? 'italic' : 'normal'));
	return {
		weights: weights.length > 0 ? (weights as [string, ...string[]]) : ['400'],
		styles: styles.length > 0 ? (styles as [FontStyle, ...FontStyle[]]) : ['normal'],
	};
}

type FontStyle = 'normal' | 'italic';

export interface WebFontUse {
	font: FontOption & { family: string; fallback: string };
	/** The variable Astro's Fonts API defines for the self-hosted font. */
	cssVariable: TokenName;
	/** The font tokens set to this font. */
	tokens: TokenName[];
}

/** The web fonts that the given token values use, once each, with the tokens that use them. */
export function webFontsIn(values: Record<string, string>): WebFontUse[] {
	const uses = new Map<string, WebFontUse>();
	for (const token of TOKENS) {
		const value = values[token.name];
		const font = token.kind === 'font' && value !== undefined ? fontFor(value) : undefined;
		if (!font?.family || !font.fallback) continue;
		const use = uses.get(font.family) ?? {
			font: font as WebFontUse['font'],
			cssVariable: `--webfont-${font.family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
			tokens: [],
		};
		use.tokens.push(token.name);
		uses.set(font.family, use);
	}
	return [...uses.values()];
}

/** Custom properties declared in a stylesheet, in order. */
export function parseTokensCss(css: string): Record<string, string> {
	const values: Record<string, string> = {};
	for (const [, name, value] of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
		values[name!] = squash(value!);
	}
	return values;
}

export function renderTokensCss(values: Record<string, string>): string {
	const names = [...TOKENS.map((token) => token.name).filter((name) => name in values)];
	for (const name of Object.keys(values)) if (!names.includes(name as TokenName)) names.push(name as TokenName);

	return [
		'/*',
		' * Design tokens. During `astro dev`, the style controller at /__style/ changes these live',
		' * on every open page, and its Save button rewrites this file. Web fonts set here are',
		' * self-hosted through Astro\'s Fonts API: see astro.config.ts and src/components/WebFonts.astro.',
		' */',
		'',
		':root {',
		...names.map((name) => `\t${name}: ${values[name]};`),
		'}',
		'',
	].join('\n');
}

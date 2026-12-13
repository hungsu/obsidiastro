/**
 * Injected into every page in dev by ./integration.ts: applies whatever the style controller
 * sends. The controller page itself is marked with `data-live-style-controller` and skipped.
 */
import { cleanValues, fontFor, googleFontsUrl, TOKENS } from './tokens';

const style = document.documentElement.style;
const loadedFonts = new Set<string>();

function loadFont(value: string) {
	const font = fontFor(value);
	if (!font?.google || loadedFonts.has(font.google)) return;
	loadedFonts.add(font.google);
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = googleFontsUrl([font])!;
	document.head.append(link);
}

function apply(values: unknown) {
	for (const [name, value] of Object.entries(cleanValues(values))) {
		style.setProperty(name, value);
		loadFont(value);
	}
}

function reset() {
	for (const token of TOKENS) style.removeProperty(token.name);
}

const device = navigator.userAgent.match(/iPhone|iPad|Android|Macintosh|Windows|Linux/)?.[0] ?? 'unknown device';

if (import.meta.hot && !document.documentElement.hasAttribute('data-live-style-controller')) {
	import.meta.hot.on('live-style:apply', apply);
	import.meta.hot.on('live-style:reset', reset);
	import.meta.hot.send('live-style:hello', { role: 'page', path: location.pathname, device });
}

import { readFile, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import type { ViteDevServer } from 'vite';

type TokensModule = typeof import('./tokens');

/**
 * tokens.ts as it is on disk now. Astro loads this file once, with the config, and only reloads
 * it when astro.config.ts itself changes, so importing it here directly would leave the relay
 * rejecting tokens added since the server started. Loading it through Vite picks up edits.
 */
async function currentTokens(server: ViteDevServer): Promise<TokensModule> {
	for (const name of ['astro', 'ssr']) {
		const environment = server.environments[name];
		if (environment && 'runner' in environment) {
			return (environment as { runner: { import(url: string): Promise<unknown> } }).runner.import(
				'/src/dev/live-style/tokens.ts',
			) as Promise<TokensModule>;
		}
	}
	return import('./tokens');
}

/**
 * Dev only: a style controller at /__style/ that restyles every open page live, over the dev
 * server's own HMR WebSocket. Open a note on your phone and the controller on your desktop.
 *
 * Messages (all `live-style:*`):
 *   hello  page/controller → server   server replies with the live values so far
 *   set    controller → server        merged into the live values and sent to every page
 *   reset  controller → server        drops the live values; pages fall back to tokens.css
 *   save   controller → server        writes the live values into tokens.css, which restarts
 *                                     the server so astro.config.ts registers its web fonts
 *   page   server → everyone          a page connected, so the controller can show it
 */
export function liveStyle(): AstroIntegration {
	return {
		name: 'live-style',
		hooks: {
			'astro:config:setup': ({ command, config, injectRoute, injectScript, updateConfig, addWatchFile, logger }) => {
				if (command !== 'dev') return;

				const tokensFile = new URL('./src/styles/tokens.css', config.root);
				// astro.config.ts reads the saved web fonts from tokens.css, so a change needs a restart.
				addWatchFile(tokensFile);
				injectRoute({ pattern: '/__style', entrypoint: './src/dev/live-style/Controller.astro' });
				// Every page listens for the controller. Only in dev: this hook returns early otherwise.
				injectScript('page', `import '/src/dev/live-style/client.ts';`);

				updateConfig({
					vite: {
						plugins: [
							{
								name: 'live-style',
								apply: 'serve',
								configureServer(server) {
									const hot = server.environments.client.hot;
									// Handle messages one at a time, in the order they arrive.
									let queue = Promise.resolve();
									const inOrder = (handle: (tokens: TokensModule) => Promise<void> | void) => {
										queue = queue.then(async () => handle(await currentTokens(server))).catch((error) => {
											logger.error(`live-style: ${error}`);
										});
									};
									let live: Record<string, string> = {};

									hot.on('live-style:hello', (data: { role?: string; path?: string; device?: string }, client) =>
										inOrder(() => {
											client.send('live-style:apply', live);
											if (data?.role === 'page') {
												hot.send('live-style:page', {
													path: String(data.path ?? '').slice(0, 300),
													device: String(data.device ?? '').slice(0, 40),
												});
											}
										}),
									);

									hot.on('live-style:set', (data: unknown) =>
										inOrder(({ cleanValues }) => {
											const values = cleanValues(data);
											if (Object.keys(values).length === 0) return;
											Object.assign(live, values);
											hot.send('live-style:apply', values);
										}),
									);

									hot.on('live-style:reset', () =>
										inOrder(() => {
											live = {};
											hot.send('live-style:reset', {});
										}),
									);

									hot.on('live-style:save', (_data: unknown, client) =>
										inOrder(async ({ parseTokensCss, renderTokensCss }) => {
											try {
												const current = parseTokensCss(await readFile(tokensFile, 'utf8'));
												await writeFile(tokensFile, renderTokensCss({ ...current, ...live }));
												logger.info('Saved live styles to src/styles/tokens.css');
												client.send('live-style:saved', { ok: true });
											} catch (error) {
												client.send('live-style:saved', { ok: false, error: String(error) });
											}
										}),
									);

									server.httpServer?.once('listening', () => {
										logger.info('Style controller: /__style/  (run `astro dev --host` to reach it from other devices)');
									});
								},
							},
						],
					},
				});
			},
		},
	};
}

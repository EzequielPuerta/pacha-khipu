import { useMessages } from '@pacha-cms/core/client';
import type { AssetUI } from '@pacha-cms/core';
import { khipuMessages } from '../messages/index.js';
import ChartAsset from './components/ChartAsset.svelte';
import TableAsset from './components/TableAsset.svelte';

/**
 * How the `chart` asset looks in the browser: what the editor offers and the renderer draws. The server side of the kind (what it
 * fetches, who may pick it) comes with the plugin.
 *
 * @param options.createHref Where charts are created in your app, so documents can make one without leaving. @default '/app/charts'
 */
export function chartAsset(options: { createHref?: string } = {}): AssetUI {
	return {
		key: 'chart',
		label: useMessages(khipuMessages)('kinds.chart'),
		Renderer: ChartAsset,
		create: { href: options.createHref ?? '/app/charts' }
	};
}

/**
 * How the `table` asset (a dataset shown as rows) looks in the browser.
 *
 * @param options.createHref Where datasets are uploaded in your app. @default '/app/datasets'
 */
export function tableAsset(options: { createHref?: string } = {}): AssetUI {
	return {
		key: 'table',
		label: useMessages(khipuMessages)('kinds.table'),
		Renderer: TableAsset,
		create: { href: options.createHref ?? '/app/datasets' }
	};
}

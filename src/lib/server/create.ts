import {
	AuthorizerSystem,
	checkOptions,
	composition,
	definePlugin,
	msg,
	provide
} from '@pacha-cms/core';
import type { Plugin } from '@pacha-cms/core';
import { khipuMessages } from '../messages/index.js';
import type { KhipuT } from '../messages/index.js';
import { chartSchema, datasetSchema } from '../schemas.js';
import type { KhipuConfig } from './config.js';
import { chartKind, tableKind } from './kinds.js';
import { PERMISSIONS } from './permissions.js';
import { createRoutes } from './routes/index.js';
import {
	ChartSystem,
	ChartSystemImplementation,
	DatasetSystem,
	DatasetSystemImplementation
} from './systems/index.js';

/**
 * Datasets (uploaded tables) and charts (built on them) as a pacha plugin.
 *
 * Storage comes from `createPacha({ collections, blobs })`; give `collections` or `blobs` here only to make khipu use others.
 *
 * @example
 * const khipu = createKhipu({
 * });
 * const pacha = createPacha({ plugins: [khipu], collections, blobs: new FsBlobStore('./storage') });
 */
export function createKhipu(config: KhipuConfig = {}) {
	checkOptions('createKhipu', config, {
		collections: {},
		blobs: {},
		names: {},
		storage: {
			fields: {
				datasets: { fields: { collections: {}, blobs: {}, names: {} } },
				charts: { fields: { collections: {}, blobs: {}, names: {} } }
			}
		},
		maxBytes: {},
		blobPrefix: {},
		paths: { fields: { chartEditor: {}, datasets: {}, charts: {} } },
		previewRows: {}
	});
	const paths = {
		chartEditor: config.paths?.chartEditor ?? '/app/charts',
		datasets: config.paths?.datasets ?? '/app/datasets',
		charts: config.paths?.charts ?? '/app/charts'
	};

	// The systems exist once createPacha has built them; the getters of what this returns read them from there.
	const host = composition('khipu');
	// What khipu says, in the language of the request being served: asked of `pacha` when it is needed, not when this runs.
	const t: KhipuT = (key, ...args) => host.pacha.scoped(khipuMessages)(key, ...args);
	const plugin: Plugin = definePlugin({
		name: 'khipu',
		messages: khipuMessages,
		// Seeing and editing everyone's datasets and charts is a permission like any other: give it to a role. The users plugin answers.
		requires: [AuthorizerSystem],
		permissions: [
			{ key: PERMISSIONS.writeDatasets, label: msg(khipuMessages, 'permissions.writeDatasets') },
			{ key: PERMISSIONS.adminDatasets, label: msg(khipuMessages, 'permissions.adminDatasets') },
			{ key: PERMISSIONS.writeCharts, label: msg(khipuMessages, 'permissions.writeCharts') },
			{ key: PERMISSIONS.adminCharts, label: msg(khipuMessages, 'permissions.adminCharts') }
		],
		adminNav: [
			{ label: msg(khipuMessages, 'nav.datasets'), href: paths.datasets, order: 40 },
			{ label: msg(khipuMessages, 'nav.charts'), href: paths.charts, order: 41 }
		],
		assets: [chartKind(host), tableKind(host)],
		storage: {
			collections: config.collections,
			blobs: config.blobs,
			names: config.names,
			systems: config.storage
		},
		onCompose: host.bind,
		systems: [
			provide(
				DatasetSystem,
				({ collections, blobs }) =>
					new DatasetSystemImplementation(
						collections('khipu_datasets', {
							schema: datasetSchema,
							indexes: [{ fields: ['ownerId'] }]
						}),
						blobs,
						{
							maxBytes: config.maxBytes ?? 10 * 1024 * 1024,
							prefix: config.blobPrefix ?? 'datasets',
							t
						}
					)
			),
			provide(
				ChartSystem,
				({ collections, system }) =>
					new ChartSystemImplementation(
						collections('khipu_charts', {
							schema: chartSchema,
							indexes: [{ fields: ['ownerId'] }]
						}),
						system(DatasetSystem),
						t
					)
			)
		]
	});

	// The `load` and `actions` of khipu's screens are not a system (nothing is stored): they are built from the systems, once.
	const routes = host.lazy((pacha) => {
		const authorizer = pacha.system(AuthorizerSystem);
		return createRoutes({
			t,
			datasets: pacha.system(DatasetSystem),
			charts: pacha.system(ChartSystem),
			isAdmin: {
				datasets: (user) => authorizer.can(user, PERMISSIONS.adminDatasets),
				charts: (user) => authorizer.can(user, PERMISSIONS.adminCharts)
			},
			chartEditorPath: paths.chartEditor,
			previewRows: config.previewRows ?? 2000
		});
	});

	return {
		plugin,
		/** The systems, available once the plugin has been composed by `createPacha`. Also reachable with `pacha.system(DatasetSystem)`. */
		get datasets() {
			return host.pacha.system(DatasetSystem);
		},
		get charts() {
			return host.pacha.system(ChartSystem);
		},
		/** The ready-made `load` and `actions` of khipu's screens. */
		get routes() {
			return routes();
		},
		paths
	};
}

export type Khipu = ReturnType<typeof createKhipu>;

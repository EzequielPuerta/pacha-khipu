import { AuthorizerSystem, composition, msg } from '@pacha-cms/core';
import type { AssetKind } from '@pacha-cms/core';
import type { ChartConfig } from '../chartConfig/index.js';
import { khipuMessages } from '../messages/index.js';
import { chartSchema, datasetSchema } from '../schemas.js';
import { PERMISSIONS } from './permissions.js';
import { ChartSystem, DatasetSystem } from './systems/index.js';

/** What `createKhipu` hands to each kind: the plugin's view of the finished `pacha`, read when something is resolved. */
type Host = ReturnType<typeof composition>;

/** The most rows of a dataset a document shows as a table. Longer ones say they were cut. */
const TABLE_ROWS = 200;

/** A chart, as an asset documents can embed. */
export function chartKind(host: Host): AssetKind {
	// A document embeds a chart by its id. A published version keeps the chart as it was (its rows too), so changing a chart later
	// does not rewrite what was published.
	const chart: AssetKind<
		{ title: string; config: ChartConfig; rows: Record<string, unknown>[] },
		typeof chartSchema
	> = {
		key: 'chart',
		label: msg(khipuMessages, 'kinds.chart'),
		schema: chartSchema,
		freeze: 'snapshot',
		text: '[gráfico]',
		resolve: async (id) => {
			const charts = host.pacha.system(ChartSystem);
			const found = await charts.get(id);
			if (!found) return null;
			// Embedding a chart in a document publishes its data along with the document.
			const { rows } = await charts.data(found);
			return { title: found.title, config: found.config, rows };
		},
		list: async (user, { query, limit = 200 }) => {
			if (!user) return [];
			const charts = host.pacha.system(ChartSystem);
			const everyone = await host.pacha.system(AuthorizerSystem).can(user, PERMISSIONS.adminCharts);
			const mine = everyone
				? await charts.list()
				: user.id
					? await charts.list({ ownerId: user.id })
					: [];
			const wanted = query?.trim().toLowerCase();
			return mine
				.filter((c) => !wanted || c.title.toLowerCase().includes(wanted))
				.slice(0, limit)
				.map((c) => ({ id: c.id, title: c.title, description: c.config.chartType }));
		}
	};

	return chart as AssetKind;
}

/** A table: a dataset shown as rows. */
export function tableKind(host: Host): AssetKind {
	// A table is a dataset shown as rows. Like a chart, a published version keeps the rows it had.
	const table: AssetKind<
		{
			name: string;
			description: string;
			columns: { name: string; type: string }[];
			rows: Record<string, unknown>[];
			truncated: boolean;
		},
		typeof datasetSchema
	> = {
		key: 'table',
		label: msg(khipuMessages, 'kinds.table'),
		schema: datasetSchema,
		freeze: 'snapshot',
		text: '[tabla]',
		resolve: async (id) => {
			const datasets = host.pacha.system(DatasetSystem);
			const found = await datasets.get(id);
			if (!found) return null;
			const rows = (await datasets.rows(id, { limit: TABLE_ROWS + 1 })) ?? [];
			return {
				name: found.name,
				description: found.description,
				columns: found.columns,
				rows: rows.slice(0, TABLE_ROWS),
				truncated: rows.length > TABLE_ROWS
			};
		},
		list: async (user, { query, limit = 200 }) => {
			if (!user) return [];
			const datasets = host.pacha.system(DatasetSystem);
			const everyone = await host.pacha
				.system(AuthorizerSystem)
				.can(user, PERMISSIONS.adminDatasets);
			const mine = everyone
				? await datasets.list()
				: user.id
					? await datasets.list({ ownerId: user.id })
					: [];
			const wanted = query?.trim().toLowerCase();
			return mine
				.filter((d) => !wanted || d.name.toLowerCase().includes(wanted))
				.slice(0, limit)
				.map((d) => ({
					id: d.id,
					title: d.name,
					description: host.pacha.scoped(khipuMessages)('kinds.table.rows', d.rowCount)
				}));
		}
	};

	return table as AssetKind;
}

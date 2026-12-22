import { defineSystem } from '@pacha-cms/core';
import type { Collection } from '@pacha-cms/core/collections';
import { buildChartProps, emptyChartConfig, parseCsvRows } from '../../chartConfig/index.js';
import type { ChartConfig } from '../../chartConfig/index.js';
import { defaultT } from '../../messages/index.js';
import type { KhipuT } from '../../messages/index.js';
import type { Row } from '../../table.js';
import type { Chart, ChartData, Column } from '../../types.js';
import type { DatasetSystem } from './datasets.js';

const now = () => new Date();

/** Charts: a configuration that draws rows from a dataset or from its own CSV. `khipu.charts`. */
export interface ChartSystem {
	get(id: string): Promise<Chart | null>;
	/** Newest edited first. */
	list(where?: { ownerId?: string | null }): Promise<Chart[]>;
	create(input: {
		ownerId: string | null;
		title: string;
		datasetId?: string | null;
		config?: ChartConfig;
	}): Promise<Chart>;
	update(
		id: string,
		patch: { title?: string; datasetId?: string | null; config?: ChartConfig }
	): Promise<Chart | null>;
	/** `false` when there was no such chart. Refused (AssetInUseError) while something embeds it. */
	remove(id: string): Promise<boolean>;
	/** The rows a chart draws: from its dataset, or from the CSV pasted into it. */
	data(chart: Chart, options?: { limit?: number }): Promise<ChartData>;
	/** What the chart component takes to draw it. */
	props(chart: Chart, rows: Row[]): ReturnType<typeof buildChartProps>;
}

/** The token: ask for it with `pacha.system(ChartSystem)`. */
export const ChartSystem = defineSystem<ChartSystem>('khipu.charts');

/** The one implementation of `ChartSystem`. */
export class ChartSystemImplementation implements ChartSystem {
	constructor(
		private readonly collection: Collection<Chart>,
		private readonly datasets: DatasetSystem,
		/** In the language of the request being served, when khipu built it; Spanish otherwise. */
		private readonly t: KhipuT = defaultT
	) {}

	get(id: string) {
		return this.collection.get(id);
	}

	list(where: { ownerId?: string | null } = {}) {
		return this.collection.find({ where, orderBy: { field: 'updatedAt', direction: 'desc' } });
	}

	async create(input: {
		ownerId: string | null;
		title: string;
		datasetId?: string | null;
		config?: ChartConfig;
	}): Promise<Chart> {
		const timestamp = now();
		return this.collection.create({
			ownerId: input.ownerId,
			title: input.title.trim() || this.t('defaults.chartTitle'),
			datasetId: input.datasetId ?? null,
			config: input.config ?? emptyChartConfig(),
			createdAt: timestamp,
			updatedAt: timestamp
		});
	}

	async update(
		id: string,
		patch: { title?: string; datasetId?: string | null; config?: ChartConfig }
	): Promise<Chart | null> {
		const current = await this.collection.get(id);
		if (!current) return null;
		const next: Chart = { ...current, updatedAt: now() };
		if (patch.title !== undefined && patch.title.trim()) next.title = patch.title.trim();
		if (patch.datasetId !== undefined) next.datasetId = patch.datasetId;
		if (patch.config !== undefined) next.config = patch.config;
		await this.collection.put(next);
		return next;
	}

	remove(id: string) {
		return this.collection.remove(id);
	}

	/** The rows a chart draws: from its dataset, or from the CSV pasted into it. */
	async data(chart: Chart, options: { limit?: number } = {}): Promise<ChartData> {
		if (chart.datasetId) {
			const dataset = await this.datasets.get(chart.datasetId);
			const rows = dataset ? await this.datasets.rows(dataset.id, options) : null;
			return { rows: rows ?? [], columns: dataset?.columns ?? [] };
		}
		const rows = parseCsvRows(chart.config.csvData);
		const columns: Column[] = Object.keys(rows[0] ?? {}).map((name) => ({
			name,
			type: typeof rows[0][name] === 'number' ? 'number' : 'string'
		}));
		return { rows: options.limit === undefined ? rows : rows.slice(0, options.limit), columns };
	}

	props(chart: Chart, rows: Row[]) {
		return buildChartProps(chart.config, rows);
	}
}

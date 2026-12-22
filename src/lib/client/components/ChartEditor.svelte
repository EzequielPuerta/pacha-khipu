<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import type { Snippet } from 'svelte';
	import type { ChartConfig } from '../../chartConfig/index.js';
	import { csvColumns } from '../../chartConfig/index.js';
	import AxesBuilder from './editor/AxesBuilder.svelte';
	import CsvSection from './editor/CsvSection.svelte';
	import DynamicsBuilder from './editor/DynamicsBuilder.svelte';
	import EncodingSection from './editor/EncodingSection.svelte';
	import LegendBuilder from './editor/LegendBuilder.svelte';
	import MarkersBuilder from './editor/MarkersBuilder.svelte';
	import SegmentsBuilder from './editor/SegmentsBuilder.svelte';
	import StylesBuilder from './editor/StylesBuilder.svelte';
	import ChartView from './ChartView.svelte';

	interface Props {
		/** Edited in place: pass a `$state` object. */
		config: ChartConfig;
		/** Column names to pick from. Omit to read them from the CSV pasted into `config`. */
		columns?: string[];
		/** The rows to preview. Omit to read them from the CSV pasted into `config`. */
		rows?: Record<string, unknown>[];
		/** Replaces the CSV tab, e.g. with a dataset picker. */
		data?: Snippet;
		/** @default the "Data" of the language */
		dataLabel?: string;
	}

	let { config, columns, rows, data, dataLabel }: Props = $props();

	const t = useMessages(khipuMessages);

	const cols = $derived(columns ?? csvColumns(config.csvData));
	const isChart = $derived(config.variant === 'chart');
	const group = `khipu-tabs-${Math.random().toString(36).slice(2)}`;

	// Scale the preview down to a small box; never up past the real size.
	const PREVIEW_MAX_W = 460;
	const PREVIEW_MAX_H = 340;
	const dims = $derived.by(() => {
		const w = config.width ?? 600;
		const h = config.height ?? 400;
		const scale = Math.min(PREVIEW_MAX_W / w, PREVIEW_MAX_H / h, 1);
		return {
			width: Math.max(1, Math.round(w * scale)),
			height: Math.max(1, Math.round(h * scale))
		};
	});
</script>

<div class="flex flex-col gap-4 md:flex-row">
	<div class="w-full min-w-0 md:w-3/5">
		<div class="tabs tabs-lift">
			<input
				type="radio"
				name={group}
				class="tab"
				aria-label={dataLabel ?? t('editor.tabs.data')}
				checked
			/>
			<div class="tab-content border-base-300 bg-base-100 p-3">
				{#if data}{@render data()}{:else}<CsvSection {config} />{/if}
			</div>

			<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.general')} />
			<div class="tab-content border-base-300 bg-base-100 p-3">
				<EncodingSection {config} columns={cols} />
			</div>

			<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.segments')} />
			<div class="tab-content border-base-300 bg-base-100 p-3"><SegmentsBuilder {config} /></div>

			<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.markers')} />
			<div class="tab-content border-base-300 bg-base-100 p-3"><MarkersBuilder {config} /></div>

			<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.axes')} />
			<div class="tab-content border-base-300 bg-base-100 p-3"><AxesBuilder {config} /></div>

			<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.styles')} />
			<div class="tab-content border-base-300 bg-base-100 p-3"><StylesBuilder {config} /></div>

			{#if isChart}
				<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.legend')} />
				<div class="tab-content border-base-300 bg-base-100 p-3"><LegendBuilder {config} /></div>

				<input type="radio" name={group} class="tab" aria-label={t('editor.tabs.facet')} />
				<div class="tab-content border-base-300 bg-base-100 p-3">
					<DynamicsBuilder {config} columns={cols} />
				</div>
			{/if}
		</div>
	</div>

	<aside class="w-full self-start md:sticky md:top-0 md:w-2/5 md:max-w-md">
		<div class="text-base-content/60 mb-1 text-xs font-semibold">{t('editor.preview')}</div>
		<div
			class="chart-host border-base-300 bg-base-200/40 flex max-h-96 min-h-64 items-center justify-center overflow-auto rounded-lg border p-3"
		>
			<ChartView {config} rows={rows ?? []} width={dims.width} height={dims.height} />
		</div>
	</aside>
</div>

<style>
	.chart-host :global(svg) {
		max-width: 100%;
		height: auto;
	}
</style>

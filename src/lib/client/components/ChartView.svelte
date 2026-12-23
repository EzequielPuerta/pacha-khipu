<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import { BarPlot, HeatmapPlot, LinePlot, PyramidPlot } from '@fundar/data-chart-telling';
	import { onMount } from 'svelte';
	import { buildChartProps } from '../../chartConfig/index.js';
	import type { ChartConfig } from '../../chartConfig/index.js';

	interface Props {
		config: ChartConfig;
		rows: Record<string, unknown>[];
		/** Overrides the configured size (the editor shrinks the chart to fit its preview). */
		width?: number;
		height?: number;
	}

	const { config, rows, width, height }: Props = $props();

	const t = useMessages(khipuMessages);

	// svelteplot measures the DOM, so the chart only renders in the browser.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	const chartProps = $derived.by(() => {
		const p = buildChartProps(config, rows);
		if (width) p.width = width;
		if (height) p.height = height;
		return p;
	});

	const needsZ = $derived(config.chartType === 'heatmap' || config.chartType === 'pyramid');
	const ready = $derived(rows.length > 0 && !!config.x && !!config.y && (!needsZ || !!config.z));

	const Component = $derived(
		{ line: LinePlot, bar: BarPlot, heatmap: HeatmapPlot, pyramid: PyramidPlot }[
			config.chartType
		] ?? LinePlot
	);
</script>

{#if rows.length === 0}
	<div class="alert alert-info w-full max-w-md"><span>{t('view.noData')}</span></div>
{:else if !ready}
	<div class="alert alert-warning w-full max-w-md">
		<span>{t('view.chooseColumns', needsZ)}</span>
	</div>
{:else if mounted}
	<svelte:boundary>
		{#key `${config.chartType}-${config.variant}`}
			<!-- eslint-disable-next-line @typescript-eslint/no-explicit-any -- the chart library types its props loosely -->
			<Component {...chartProps as any} />
		{/key}
		{#snippet failed(error)}
			<div class="alert alert-error w-full max-w-md text-xs">
				<span>{t('view.error', (error as Error)?.message ?? t('view.checkConfig'))}</span>
			</div>
		{/snippet}
	</svelte:boundary>
{:else}
	<div class="skeleton w-full" style={`height:${height ?? config.height ?? 400}px`}></div>
{/if}

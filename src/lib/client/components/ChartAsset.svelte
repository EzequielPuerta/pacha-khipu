<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import ChartView from './ChartView.svelte';
	import type { ChartConfig } from '../../chartConfig/index.js';

	let {
		data
	}: {
		/** What the `chart` kind's `resolve` returned on the server. */
		data: { title: string; config: ChartConfig; rows: Record<string, unknown>[] } | null;
	} = $props();

	const t = useMessages(khipuMessages);
</script>

<figure class="my-6 flex flex-col items-center">
	{#if data}
		<ChartView config={data.config} rows={data.rows} />
	{:else}
		<div class="alert alert-warning text-sm"><span>{t('view.chartUnavailable')}</span></div>
	{/if}
</figure>

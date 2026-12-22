<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import { csvColumns, parseCsvRows } from '../../chartConfig/index.js';
	import type { ChartConfig } from '../../chartConfig/index.js';
	import type { Column, PublicDataset } from '../../types.js';
	import ChartEditor from './ChartEditor.svelte';
	import CsvSection from './editor/CsvSection.svelte';

	let {
		data,
		form = null,
		backHref = '/app/charts',
		panels
	}: {
		/** What `khipu.routes.chartEditor.load` returned. */
		data: {
			chart: { id: string; title: string; datasetId: string | null; config: ChartConfig };
			datasets: PublicDataset[];
			rows: Record<string, unknown>[];
			columns: Column[];
		};
		form?: { error?: string; success?: boolean } | null;
		backHref?: string;
		/** More cards for this chart, after the editor: where the host puts what other plugins offer, such as chasqui's panel to publish it at an address. */
		panels?: Snippet;
	} = $props();

	const t = useMessages(khipuMessages);

	let title = $state(data.chart.title);
	let datasetId = $state(data.chart.datasetId ?? '');
	let config = $state<ChartConfig>(structuredClone(data.chart.config));
	let saving = $state(false);

	// Opened from a document's dialog (`?embed=1`): once the chart is saved, tell the editor which one to insert.
	const embed = $derived(page.url.searchParams.has('embed'));
	$effect(() => {
		if (embed && form?.success && window.parent !== window)
			window.parent.postMessage(
				{ type: 'pacha:asset-created', kind: 'chart', id: data.chart.id },
				location.origin
			);
	});

	// With a dataset the server sends the rows; without one they come from the CSV inside the config.
	const rows = $derived(datasetId ? data.rows : parseCsvRows(config.csvData));
	const columns = $derived(
		datasetId ? data.columns.map((c) => c.name) : csvColumns(config.csvData)
	);
	const chosen = $derived(data.datasets.find((d) => d.id === datasetId));

	// Choosing another dataset reloads the preview rows without saving anything yet.
	async function pickDataset() {
		const url = new URL(page.url);
		url.searchParams.set('dataset', datasetId);
		await goto(url, { replaceState: true, keepFocus: true, noScroll: true });
	}
</script>

<form
	method="POST"
	action="?/save"
	class="flex flex-col gap-4"
	use:enhance={() => {
		saving = true;
		return async ({ update }) => {
			await update({ reset: false });
			saving = false;
		};
	}}
>
	<div class="flex flex-wrap items-end gap-3">
		{#if !embed}<a class="link" href={backHref}>{t('screen.back')}</a>{/if}
		<label class="form-control min-w-64 flex-1">
			<span class="label-text text-xs">{t('screen.title')}</span>
			<input name="title" class="input input-bordered w-full" bind:value={title} required />
		</label>
		<button class="btn btn-primary" disabled={saving}>
			{saving ? t('screen.saving') : embed ? t('screen.saveInsert') : t('screen.save')}
		</button>
	</div>

	{#if form?.error}<div role="alert" class="alert alert-error"><span>{form.error}</span></div>{/if}
	{#if form?.success}<div role="status" class="alert alert-success">
			<span>{t('screen.saved')}</span>
		</div>{/if}

	<input type="hidden" name="datasetId" value={datasetId} />
	<input type="hidden" name="config" value={JSON.stringify($state.snapshot(config))} />

	{#snippet dataTab()}
		<div class="flex flex-col gap-3">
			<label class="form-control w-full">
				<span class="label-text text-xs font-semibold">{t('screen.dataset')}</span>
				<select class="select select-bordered w-full" bind:value={datasetId} onchange={pickDataset}>
					<option value="">{t('screen.uploadCsv')}</option>
					{#each data.datasets as d (d.id)}
						<option value={d.id}>
							{t('screen.datasetOption', d.name, d.rowCount, d.visibility === 'public')}
						</option>
					{/each}
				</select>
			</label>
			{#if chosen}
				<p class="text-base-content/60 text-xs">
					{t('screen.chosenInfo', chosen.columns.length, chosen.rowCount)}
				</p>
			{:else}
				<CsvSection {config} />
			{/if}
		</div>
	{/snippet}

	<ChartEditor {config} {columns} {rows} data={dataTab} />
</form>

{@render panels?.()}

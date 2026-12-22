<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../../messages/index.js';
	import type { ChartConfig } from '../../../chartConfig/index.js';

	interface Props {
		config: ChartConfig;
		columns: string[];
	}

	let { config, columns }: Props = $props();

	const t = useMessages(khipuMessages);

	const needsZ = $derived(config.chartType === 'heatmap' || config.chartType === 'pyramid');
</script>

<div class="flex flex-col gap-4">
	<div class="grid grid-cols-2 gap-3">
		<div>
			<label class="label">
				<span class="label-text font-semibold">{t('editor.encoding.mode')}</span>
			</label>
			<select bind:value={config.variant} class="select select-bordered w-full">
				<option value="chart">{t('editor.encoding.modeChart')}</option>
				<option value="plot">{t('editor.encoding.modePlot')}</option>
			</select>
		</div>
		<div>
			<label class="label">
				<span class="label-text font-semibold">{t('editor.encoding.chartType')}</span>
			</label>
			<select bind:value={config.chartType} class="select select-bordered w-full">
				<option value="line">{t('editor.encoding.line')}</option>
				<option value="bar">{t('editor.encoding.bar')}</option>
				<option value="heatmap">{t('editor.encoding.heatmap')}</option>
				<option value="pyramid">{t('editor.encoding.pyramid')}</option>
			</select>
		</div>
	</div>

	{#if !columns.length}
		<div class="alert alert-info text-xs">
			<span>{t('editor.encoding.loadBefore')} <b>CSV</b> {t('editor.encoding.loadAfter')}</span>
		</div>
	{/if}

	<div class="grid grid-cols-3 gap-3">
		<div>
			<label class="label"><span class="label-text font-semibold">X</span></label>
			<select bind:value={config.x} class="select select-bordered select-sm w-full">
				<option value="">—</option>
				{#each columns as col, ci (ci)}<option value={col}>{col}</option>{/each}
			</select>
		</div>
		<div>
			<label class="label"><span class="label-text font-semibold">Y</span></label>
			<select bind:value={config.y} class="select select-bordered select-sm w-full">
				<option value="">—</option>
				{#each columns as col, ci (ci)}<option value={col}>{col}</option>{/each}
			</select>
		</div>
		<div>
			<label class="label">
				<span class="label-text font-semibold">Z{needsZ ? ' *' : ''}</span>
			</label>
			<select bind:value={config.z} class="select select-bordered select-sm w-full">
				<option value="">—</option>
				{#each columns as col, ci (ci)}<option value={col}>{col}</option>{/each}
			</select>
		</div>
	</div>

	<div class="grid grid-cols-2 gap-3">
		<div>
			<label class="label">
				<span class="label-text font-semibold">{t('editor.encoding.width')}</span>
			</label>
			<input type="number" bind:value={config.width} class="input input-bordered input-sm w-full" />
		</div>
		<div>
			<label class="label">
				<span class="label-text font-semibold">{t('editor.encoding.height')}</span>
			</label>
			<input
				type="number"
				bind:value={config.height}
				class="input input-bordered input-sm w-full"
			/>
		</div>
	</div>

	{#if config.variant === 'chart'}
		<div class="flex flex-col gap-2">
			<input
				type="text"
				bind:value={config.title}
				placeholder={t('editor.encoding.title')}
				class="input input-bordered input-sm w-full"
			/>
			<input
				type="text"
				bind:value={config.subtitle}
				placeholder={t('editor.encoding.subtitle')}
				class="input input-bordered input-sm w-full"
			/>
			<input
				type="text"
				bind:value={config.caption}
				placeholder={t('editor.encoding.caption')}
				class="input input-bordered input-sm w-full"
			/>
		</div>
	{/if}
</div>

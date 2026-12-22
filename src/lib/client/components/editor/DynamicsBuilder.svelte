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

	let facetOn = $state(Boolean(config.facet?.by));
	let timelineOn = $state(Boolean(config.timeline?.accessor));

	config.facet ??= { by: '' };
	config.timeline ??= { accessor: '', progress: 1 };

	$effect(() => {
		config.facet = facetOn && config.facet!.by ? { ...config.facet! } : undefined;
	});
	$effect(() => {
		config.timeline = timelineOn && config.timeline!.accessor ? { ...config.timeline! } : undefined;
	});
</script>

<div class="flex flex-col gap-3">
	<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
		<label class="flex items-center gap-2 text-sm font-semibold">
			<input type="checkbox" bind:checked={facetOn} class="checkbox checkbox-sm" />
			{t('editor.dynamics.facet')}
		</label>
		{#if facetOn}
			<div class="grid grid-cols-3 gap-2">
				<label class="text-xs">
					{t('editor.dynamics.byColumn')}
					<select bind:value={config.facet!.by} class="select select-bordered select-xs w-full">
						<option value="">—</option>
						{#each columns as c, ci (ci)}<option value={c}>{c}</option>{/each}
					</select>
				</label>
				<label class="text-xs">
					{t('editor.dynamics.columns')}
					<input
						type="number"
						bind:value={config.facet!.columns}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.dynamics.gap')}
					<input
						type="number"
						bind:value={config.facet!.gap}
						class="input input-bordered input-xs w-full"
					/>
				</label>
			</div>
		{/if}
	</div>

	<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
		<label class="flex items-center gap-2 text-sm font-semibold">
			<input type="checkbox" bind:checked={timelineOn} class="checkbox checkbox-sm" />
			{t('editor.dynamics.timeline')}
		</label>
		{#if timelineOn}
			<div class="grid grid-cols-2 gap-2">
				<label class="text-xs">
					{t('editor.dynamics.accessor')}
					<select
						bind:value={config.timeline!.accessor}
						class="select select-bordered select-xs w-full"
					>
						<option value="">—</option>
						{#each columns as c, ci (ci)}<option value={c}>{c}</option>{/each}
					</select>
				</label>
				<label class="text-xs">
					{t('editor.dynamics.progress')}
					<input
						type="number"
						step="0.05"
						min="0"
						max="1"
						bind:value={config.timeline!.progress}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.dynamics.orientation')}
					<select
						bind:value={config.timeline!.orientation}
						class="select select-bordered select-xs w-full"
					>
						<option value="horizontal">{t('editor.dynamics.horizontal')}</option>
						<option value="vertical">{t('editor.dynamics.vertical')}</option>
					</select>
				</label>
				<label class="text-xs">
					{t('editor.dynamics.filterMode')}
					<select
						bind:value={config.timeline!.filterMode}
						class="select select-bordered select-xs w-full"
					>
						<option value="upTo">{t('editor.dynamics.upTo')}</option>
						<option value="exact">{t('editor.dynamics.exact')}</option>
					</select>
				</label>
			</div>
			<div class="flex gap-4 text-xs">
				<label class="flex items-center gap-1">
					<input
						type="checkbox"
						bind:checked={config.timeline!.show}
						class="checkbox checkbox-xs"
					/>
					{t('editor.dynamics.scrubber')}
				</label>
				<label class="flex items-center gap-1">
					<input
						type="checkbox"
						bind:checked={config.timeline!.interpolate}
						class="checkbox checkbox-xs"
					/>
					{t('editor.dynamics.interpolate')}
				</label>
			</div>
		{/if}
	</div>
</div>

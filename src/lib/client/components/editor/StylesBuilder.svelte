<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../../messages/index.js';
	import type { ChartConfig } from '../../../chartConfig/index.js';

	interface Props {
		config: ChartConfig;
	}

	let { config }: Props = $props();

	const t = useMessages(khipuMessages);
	const anchorLabels: Record<string, string> = $derived({
		outside: t('editor.anchor.outside'),
		start: t('editor.anchor.start'),
		middle: t('editor.anchor.middle'),
		end: t('editor.anchor.end')
	});

	config.styles ??= {};
	config.styles.values ??= {};
	config.styles.colors ??= {};

	const anchors = ['', 'outside', 'start', 'middle', 'end'];
	const showColors = $derived(config.chartType === 'heatmap' || config.chartType === 'pyramid');
</script>

<div class="flex flex-col gap-3">
	<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
		<span class="font-semibold text-sm">{t('editor.styles.valueLabels')}</span>
		<label class="flex items-center gap-2 text-sm">
			<input
				type="checkbox"
				bind:checked={config.styles!.values!.show}
				class="checkbox checkbox-sm"
			/>
			{t('editor.styles.showValues')}
		</label>
		<div class="grid grid-cols-3 gap-2">
			<label class="text-xs">
				{t('editor.styles.anchor')}
				<select
					bind:value={config.styles!.values!.anchor}
					class="select select-bordered select-xs w-full"
				>
					{#each anchors as a (a)}<option value={a}>{a ? anchorLabels[a] : '—'}</option>{/each}
				</select>
			</label>
			<label class="text-xs">
				dx
				<input
					type="number"
					bind:value={config.styles!.values!.dx}
					class="input input-bordered input-xs w-full"
				/>
			</label>
			<label class="text-xs">
				dy
				<input
					type="number"
					bind:value={config.styles!.values!.dy}
					class="input input-bordered input-xs w-full"
				/>
			</label>
		</div>
	</div>

	{#if showColors}
		<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
			<span class="font-semibold text-sm">{t('editor.styles.colors')}</span>
			{#if config.chartType === 'heatmap'}
				<div class="grid grid-cols-2 gap-2">
					<label class="text-xs">
						{t('editor.styles.minRamp')}
						<input
							type="color"
							bind:value={config.styles!.colors!.min}
							class="w-full h-7 rounded"
						/>
					</label>
					<label class="text-xs">
						{t('editor.styles.maxRamp')}
						<input
							type="color"
							bind:value={config.styles!.colors!.max}
							class="w-full h-7 rounded"
						/>
					</label>
				</div>
			{:else}
				<div class="grid grid-cols-2 gap-2">
					<label class="text-xs">
						{t('editor.styles.leftSide')}
						<input
							type="color"
							bind:value={config.styles!.colors!.left}
							class="w-full h-7 rounded"
						/>
					</label>
					<label class="text-xs">
						{t('editor.styles.rightSide')}
						<input
							type="color"
							bind:value={config.styles!.colors!.right}
							class="w-full h-7 rounded"
						/>
					</label>
				</div>
			{/if}
		</div>
	{/if}
</div>

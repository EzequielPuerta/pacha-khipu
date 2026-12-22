<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../../messages/index.js';
	import type { ChartConfig, AxisConfig } from '../../../chartConfig/index.js';

	interface Props {
		config: ChartConfig;
	}

	let { config }: Props = $props();

	const t = useMessages(khipuMessages);
	const scaleLabels: Record<string, string> = $derived({
		auto: t('editor.scale.auto'),
		linear: t('editor.scale.linear'),
		log: t('editor.scale.log'),
		sqrt: t('editor.scale.sqrt'),
		pow: t('editor.scale.pow'),
		time: t('editor.scale.time'),
		point: t('editor.scale.point'),
		band: t('editor.scale.band'),
		ordinal: t('editor.scale.ordinal')
	});

	// Scaffold so bindings have targets; buildChartProps() prunes empties later.
	config.scales ??= {};
	config.scales.x ??= {};
	config.scales.y ??= {};
	config.scales.z ??= {};
	config.margins ??= {};

	const scaleTypes = ['auto', 'linear', 'log', 'sqrt', 'pow', 'time', 'point', 'band', 'ordinal'];
	const showZ = $derived(config.chartType === 'heatmap' || config.chartType === 'pyramid');

	const axes = $derived([
		{ key: 'x', cfg: config.scales!.x! },
		{ key: 'y', cfg: config.scales!.y! },
		...(showZ ? [{ key: 'z', cfg: config.scales!.z! }] : [])
	] as { key: string; cfg: AxisConfig }[]);
</script>

<div class="flex flex-col gap-3">
	{#each axes as ax (ax.key)}
		<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
			<span class="font-semibold text-sm uppercase">{t('editor.axes.axis', ax.key)}</span>
			<div class="grid grid-cols-2 gap-2">
				<label class="text-xs">
					{t('editor.axes.type')}
					<select bind:value={ax.cfg.type} class="select select-bordered select-xs w-full">
						{#each scaleTypes as st (st)}<option value={st}>{scaleLabels[st]}</option>{/each}
					</select>
				</label>
				<label class="text-xs">
					{t('editor.axes.label')}
					<input
						type="text"
						bind:value={ax.cfg.label}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.axes.domainMin')}
					<input
						type="number"
						bind:value={ax.cfg.domainMin}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.axes.domainMax')}
					<input
						type="number"
						bind:value={ax.cfg.domainMax}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.axes.tickRotate')}
					<input
						type="number"
						bind:value={ax.cfg.tickRotate}
						class="input input-bordered input-xs w-full"
					/>
				</label>
				<label class="text-xs">
					{t('editor.axes.tickSpacing')}
					<input
						type="number"
						bind:value={ax.cfg.tickSpacing}
						class="input input-bordered input-xs w-full"
					/>
				</label>
			</div>
			<div class="flex flex-wrap gap-3 text-xs">
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={ax.cfg.grid} class="checkbox checkbox-xs" />
					{t('editor.axes.grid')}
				</label>
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={ax.cfg.nice} class="checkbox checkbox-xs" />
					{t('editor.axes.nice')}
				</label>
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={ax.cfg.zero} class="checkbox checkbox-xs" />
					{t('editor.axes.zero')}
				</label>
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={ax.cfg.reverse} class="checkbox checkbox-xs" />
					{t('editor.axes.reverse')}
				</label>
				<label class="flex items-center gap-1">
					<input type="checkbox" bind:checked={ax.cfg.percent} class="checkbox checkbox-xs" />
					{t('editor.axes.percent')}
				</label>
			</div>
		</div>
	{/each}

	<div class="border border-base-300 rounded-lg p-3 flex flex-col gap-2">
		<span class="font-semibold text-sm">{t('editor.axes.margins')}</span>
		<div class="grid grid-cols-4 gap-2">
			<label class="text-xs">
				{t('editor.axes.top')}
				<input
					type="number"
					bind:value={config.margins!.top}
					class="input input-bordered input-xs w-full"
				/>
			</label>
			<label class="text-xs">
				{t('editor.axes.right')}
				<input
					type="number"
					bind:value={config.margins!.right}
					class="input input-bordered input-xs w-full"
				/>
			</label>
			<label class="text-xs">
				{t('editor.axes.bottom')}
				<input
					type="number"
					bind:value={config.margins!.bottom}
					class="input input-bordered input-xs w-full"
				/>
			</label>
			<label class="text-xs">
				{t('editor.axes.left')}
				<input
					type="number"
					bind:value={config.margins!.left}
					class="input input-bordered input-xs w-full"
				/>
			</label>
		</div>
	</div>
</div>

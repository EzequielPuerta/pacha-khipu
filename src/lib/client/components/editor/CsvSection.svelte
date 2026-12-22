<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../../messages/index.js';
	import Papa from 'papaparse';
	import type { ChartConfig } from '../../../chartConfig/index.js';
	import { csvColumns } from '../../../chartConfig/index.js';

	interface Props {
		config: ChartConfig;
	}

	let { config }: Props = $props();

	const t = useMessages(khipuMessages);

	const columns = $derived(csvColumns(config.csvData));
	const rows = $derived.by(() => {
		if (!config.csvData?.trim()) return [];
		return Papa.parse(config.csvData, { header: true, skipEmptyLines: true }).data as Record<
			string,
			string
		>[];
	});

	function onUpload(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = (ev) => {
			config.csvData = (ev.target?.result as string) ?? '';
		};
		reader.readAsText(file);
	}
</script>

<div class="flex flex-col gap-3">
	<div>
		<label class="label">
			<span class="label-text font-semibold">{t('editor.csv.upload')}</span>
		</label>
		<input
			type="file"
			accept=".csv"
			onchange={onUpload}
			class="file-input file-input-bordered file-input-sm w-full"
		/>
	</div>

	{#if columns.length}
		<div class="text-xs text-success">{t('editor.csv.summary', columns.length, rows.length)}</div>
		<div class="overflow-auto max-h-96 border border-base-300 rounded-lg">
			<table class="table table-xs table-pin-rows">
				<thead>
					<tr>
						<th class="text-base-content/40">#</th>
						{#each columns as c, ci (ci)}<th>{c}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row, i (i)}
						<tr>
							<td class="text-base-content/40">{i + 1}</td>
							{#each columns as c, ci (ci)}<td>{row[c]}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<div class="alert alert-info text-sm">
			<span>{t('editor.csv.hint')}</span>
		</div>
	{/if}
</div>

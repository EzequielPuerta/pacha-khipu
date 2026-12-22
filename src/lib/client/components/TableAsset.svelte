<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	let {
		data
	}: {
		/** What the `table` kind's `resolve` returned on the server. */
		data: {
			name: string;
			description: string;
			columns: { name: string; type: string }[];
			rows: Record<string, unknown>[];
			truncated: boolean;
		} | null;
	} = $props();

	const t = useMessages(khipuMessages);

	const show = (value: unknown) => (value === null || value === undefined ? '' : String(value));
</script>

<figure class="my-6 overflow-x-auto">
	{#if data}
		<table class="table table-sm">
			<caption class="text-left font-semibold">{data.name}</caption>
			<thead>
				<tr>
					{#each data.columns as c (c.name)}<th class={c.type === 'number' ? 'text-right' : ''}>
							{c.name}
						</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each data.rows as row, i (i)}
					<tr>
						{#each data.columns as c (c.name)}<td
								class={c.type === 'number' ? 'text-right tabular-nums' : ''}
							>
								{show(row[c.name])}
							</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
		{#if data.truncated}<figcaption class="text-base-content/60 mt-1 text-xs">
				{t('view.firstRows', data.rows.length)}
			</figcaption>{/if}
	{:else}
		<div class="alert alert-warning text-sm"><span>{t('view.tableUnavailable')}</span></div>
	{/if}
</figure>

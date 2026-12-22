<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { GenericCRUD, defaultIconSet, getIconSet } from 'viracocha';
	import type { CustomAction, InterfaceMetadata } from 'viracocha';
	import { chartMetadata } from '../meta.js';
	import type { ChartRow } from '../meta.js';

	let {
		data,
		form = null,
		meta,
		icon,
		labelOne,
		labelMany,
		editorHref = (id: string) => `/app/charts/${id}`
	}: {
		/** What `khipu.routes.charts.load` returned. */
		data: { charts?: ChartRow[]; chart?: ChartRow };
		form?: { error?: string } | null;
		/** Replaces the default fields. Start from `chartMetadata()` and change what you need. */
		meta?: InterfaceMetadata<ChartRow>;
		icon?: unknown;
		/** @default the "Chart" of the language */
		labelOne?: string;
		/** @default the "Charts" of the language */
		labelMany?: string;
		editorHref?: (id: string) => string;
	} = $props();

	const t = useMessages(khipuMessages);

	// Inside a document's dialog (`?embed=1`) this screen only creates, and the editor's own screen takes over.
	const embed = $derived(page.url.searchParams.has('embed'));
	$effect(() => {
		if (embed && !page.url.searchParams.has('view'))
			void goto('?embed=1&view=create', { replaceState: true });
	});

	// A chart is edited in a screen of its own, so the row's action opens it.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- viracocha asks for the row type of its own table
	const open: CustomAction<any> = {
		label: t('ui.openEditor'),
		icon: (getIconSet() ?? defaultIconSet).edit,
		href: (chart) => editorHref(chart.id)
	};
</script>

<GenericCRUD
	labelOne={labelOne ?? t('ui.charts.labelOne')}
	labelMany={labelMany ?? t('ui.charts.labelMany')}
	{icon}
	{form}
	meta={meta ?? chartMetadata(t)}
	{data}
	idKey="id"
	dataKey="charts"
	creation={{ endpoint: embed ? '?/create&embed=1' : '?/create', continue: { enabled: false } }}
	read={{ enabled: false }}
	update={{ enabled: false }}
	deletion={{ endpoint: '?/delete', confirm: true, label: t('ui.delete') }}
	actions={{ custom: [open] }}
/>

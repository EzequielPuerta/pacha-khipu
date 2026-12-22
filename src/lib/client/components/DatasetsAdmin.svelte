<script lang="ts">
	import { useMessages } from '@pacha-cms/core/client';
	import { khipuMessages } from '../../messages/index.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { GenericCRUD, defaultIconSet, getIconSet } from 'viracocha';
	import type { CustomAction, InterfaceMetadata } from 'viracocha';
	import { datasetMetadata } from '../meta.js';
	import type { DatasetRow } from '../meta.js';

	let {
		data,
		form = null,
		meta,
		icon,
		labelOne,
		labelMany,
		downloadHref = (id: string) => `/api/datasets/${id}/file`
	}: {
		/** What `khipu.routes.datasets.load` returned. */
		/** An array is the list; with `?id=`, the one dataset being edited. */
		data: { datasets?: DatasetRow[] | DatasetRow };
		form?: { error?: string; success?: boolean; id?: string } | null;
		/** Replaces the default fields. Start from `datasetMetadata()` and change what you need. */
		meta?: InterfaceMetadata<DatasetRow>;
		icon?: unknown;
		/** @default the "Dataset" of the language */
		labelOne?: string;
		/** @default the "Datasets" of the language */
		labelMany?: string;
		downloadHref?: (id: string) => string;
	} = $props();

	const t = useMessages(khipuMessages);

	// Opened from a document's dialog (`?embed=1`): it goes straight to the upload form, and once the file is up it tells the editor which table to insert.
	const embed = $derived(page.url.searchParams.has('embed'));
	$effect(() => {
		if (embed && !page.url.searchParams.has('view'))
			void goto('?embed=1&view=create', { replaceState: true });
	});
	$effect(() => {
		if (embed && form?.success && form.id && window.parent !== window)
			window.parent.postMessage(
				{ type: 'pacha:asset-created', kind: 'table', id: form.id },
				location.origin
			);
	});

	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- viracocha asks for the row type of its own table
	const download: CustomAction<any> = {
		label: t('ui.download'),
		icon: (getIconSet() ?? defaultIconSet).download,
		href: (dataset) => downloadHref(dataset.id)
	};
</script>

<GenericCRUD
	labelOne={labelOne ?? t('ui.datasets.labelOne')}
	labelMany={labelMany ?? t('ui.datasets.labelMany')}
	{icon}
	{form}
	meta={meta ?? datasetMetadata(t)}
	{data}
	idKey="id"
	dataKey="datasets"
	creation={{ endpoint: '?/create', continue: { enabled: false } }}
	read={{ enabled: false }}
	update={{ endpoint: '?/update' }}
	deletion={{ endpoint: '?/delete', confirm: true, label: t('ui.delete') }}
	actions={{ custom: [download] }}
/>

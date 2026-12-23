import { AttributeType, formatDatetime } from 'viracocha';
import type { InterfaceMetadata } from 'viracocha';
import { defaultT } from '../messages/index.js';
import type { KhipuT } from '../messages/index.js';
import type { Chart, PublicDataset } from '../types.js';

/** A dataset as its screen lists it. `file` only exists in the upload form. */
export type DatasetRow = PublicDataset & { file?: File };

export type ChartRow = Chart;

const size = (bytes: unknown) => {
	const n = Number(bytes) || 0;
	return n > 1024 * 1024
		? `${(n / 1024 / 1024).toFixed(1)} MB`
		: `${Math.max(1, Math.round(n / 1024))} KB`;
};

/**
 * The columns and form fields of the datasets screen, as viracocha metadata.
 * Spread it and override or add entries to show your own fields. `t` is khipu's messages, from `useMessages(khipuMessages)`.
 */
export function datasetMetadata(t: KhipuT = defaultT) {
	return {
		file: {
			label: t('columns.file'),
			type: AttributeType.file,
			accept: '.csv,.json',
			required: true,
			excludedFromList: true,
			excludedFromRead: true,
			excludedFromUpdate: true
		},
		name: {
			label: t('columns.name'),
			type: AttributeType.text,
			placeholder: t('columns.namePlaceholder')
		},
		description: {
			label: t('columns.description'),
			type: AttributeType.textarea,
			excludedFromList: true
		},
		visibility: {
			label: t('columns.visibility'),
			type: AttributeType.select,
			options: [
				{ value: 'private', label: t('columns.private') },
				{ value: 'public', label: t('columns.public') }
			],
			default: 'private',
			required: true,
			formatter: () => (value: unknown) =>
				value === 'public' ? t('columns.public') : t('columns.private')
		},
		rowCount: {
			label: t('columns.rows'),
			type: AttributeType.number,
			excludedFromCreate: true,
			excludedFromUpdate: true
		},
		columns: {
			label: t('columns.columns'),
			type: AttributeType.text,
			excludedFromCreate: true,
			excludedFromUpdate: true,
			sortable: false,
			filterable: false,
			formatter: () => (value: unknown) => (Array.isArray(value) ? String(value.length) : '')
		},
		sizeBytes: {
			label: t('columns.size'),
			type: AttributeType.number,
			excludedFromCreate: true,
			excludedFromUpdate: true,
			formatter: () => (value: unknown) => size(value)
		},
		updatedAt: {
			label: t('columns.updated'),
			type: AttributeType.datetime,
			formatter: formatDatetime(),
			excludedFromCreate: true,
			excludedFromUpdate: true
		}
	} satisfies InterfaceMetadata<DatasetRow>;
}

/** The charts screen: a chart starts with a title, and its editor (a screen of its own) does the rest. */
export function chartMetadata(t: KhipuT = defaultT) {
	return {
		title: { label: t('columns.title'), type: AttributeType.text, required: true },
		config: {
			label: t('columns.type'),
			type: AttributeType.text,
			excludedFromCreate: true,
			excludedFromUpdate: true,
			sortable: false,
			filterable: false,
			formatter: () => (value: unknown) =>
				String((value as { chartType?: string } | null)?.chartType ?? '')
		},
		datasetId: {
			label: t('columns.data'),
			type: AttributeType.text,
			excludedFromCreate: true,
			excludedFromUpdate: true,
			sortable: false,
			filterable: false,
			formatter: () => (value: unknown) => (value ? t('columns.dataset') : t('columns.ownCsv'))
		},
		updatedAt: {
			label: t('columns.updated'),
			type: AttributeType.datetime,
			formatter: formatDatetime(),
			excludedFromCreate: true,
			excludedFromUpdate: true
		}
	} satisfies InterfaceMetadata<ChartRow>;
}

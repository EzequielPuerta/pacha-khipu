import type { CollectionNames, StorageOverride } from '@pacha-cms/core';
import type { BlobStore } from '@pacha-cms/core/blobs';
import type { CollectionFactory } from '@pacha-cms/core/collections';

export interface KhipuConfig {
	/** Where dataset descriptions and chart definitions live. Khipu asks it for `khipu_datasets` and `khipu_charts`, with its own schemas and indexes. @default the `collections` of `createPacha` */
	collections?: CollectionFactory;
	/** Where the uploaded files live. @default the `blobs` of `createPacha` */
	blobs?: BlobStore;
	/** The real names of the collections, when not the ones this plugin asks for: `{ khipu_charts: 'charts' }`, or a function such as `(name) => name.replace(/^khipu_/, '')`. @default none */
	names?: CollectionNames;
	/** A different place for one of khipu's systems, when it must not follow the rest. @default none */
	storage?: { datasets?: StorageOverride; charts?: StorageOverride };
	/** Largest accepted upload, in bytes. @default 10485760 (10 MB) */
	maxBytes?: number;
	/** Key prefix inside the blob store. @default 'datasets' */
	blobPrefix?: string;
	/** Where khipu's pages live in your app, for links and the admin menu. Every field is optional. */
	paths?: {
		/** Where the chart editor lives (`<path>/<chartId>`). @default '/app/charts' */
		chartEditor?: string;
		/** The datasets screen. @default '/app/datasets' */
		datasets?: string;
		/** The charts screen. @default '/app/charts' */
		charts?: string;
	};
	/** Rows loaded for the editor preview. @default 2000 */
	previewRows?: number;
}

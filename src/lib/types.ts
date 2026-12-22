import type { Infer } from '@pacha-cms/core/collections';
import type { chartSchema, datasetSchema } from './schemas.js';

export type ColumnType = 'number' | 'string' | 'boolean' | 'date';

export interface Column {
	name: string;
	type: ColumnType;
}

export type Visibility = 'private' | 'public';

/** A table someone uploaded. The rows live in a BlobStore under `blobKey`; this is its description. */
export type Dataset = Infer<typeof datasetSchema>;

/** A chart, stored as data. It reads from a dataset, or from its own inline CSV (`config.csvData`). */
export type Chart = Infer<typeof chartSchema>;

/** What the browser may see of a dataset: never the storage key. */
export type PublicDataset = Omit<Dataset, 'blobKey'>;

export interface ChartData {
	rows: Record<string, unknown>[];
	columns: Column[];
}

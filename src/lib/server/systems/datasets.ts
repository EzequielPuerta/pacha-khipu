import { randomUUID } from 'node:crypto';
import { defineSystem } from '@pacha-cms/core';
import type { BlobStore } from '@pacha-cms/core/blobs';
import type { Collection } from '@pacha-cms/core/collections';
import { detectFormat, parseTable, slugify, TableError } from '../../table.js';
import type { Row } from '../../table.js';
import { defaultT } from '../../messages/index.js';
import type { KhipuT } from '../../messages/index.js';
import type { Dataset, PublicDataset, Visibility } from '../../types.js';

export { TableError };

const now = () => new Date();

export const toPublic = ({ blobKey: _blobKey, ...rest }: Dataset): PublicDataset => rest;

export interface CreateDatasetInput {
	ownerId: string | null;
	name: string;
	description?: string;
	visibility?: Visibility;
	file: { name: string; content: Uint8Array | string };
}

/** Datasets: tables someone uploaded, kept as the file plus a description. `khipu.datasets`. */
export interface DatasetSystem {
	get(id: string): Promise<Dataset | null>;
	/** Datasets of one owner, or the public ones. Newest first. */
	list(where?: { ownerId?: string | null; visibility?: Visibility }): Promise<Dataset[]>;
	/** Reads the file, describes it (columns, rows) and keeps it. @throws TableError when it is not a table. */
	create(input: CreateDatasetInput): Promise<Dataset>;
	update(
		id: string,
		patch: { name?: string; description?: string; visibility?: Visibility }
	): Promise<Dataset | null>;
	/** `false` when there was no such dataset. Refused (AssetInUseError) while something embeds it. */
	remove(id: string): Promise<boolean>;
	/** The parsed rows, optionally only the first `limit`. */
	rows(id: string, options?: { limit?: number }): Promise<Row[] | null>;
	/** The file as it was uploaded. */
	file(
		id: string
	): Promise<(NonNullable<Awaited<ReturnType<BlobStore['get']>>> & { dataset: Dataset }) | null>;
}

/** The token: ask for it with `pacha.system(DatasetSystem)`. */
export const DatasetSystem = defineSystem<DatasetSystem>('khipu.datasets');

/** The one implementation of `DatasetSystem`, over a collection and a blob store. */
export class DatasetSystemImplementation implements DatasetSystem {
	constructor(
		private readonly collection: Collection<Dataset>,
		private readonly blobs: BlobStore,
		private readonly options: { maxBytes: number; prefix: string; t?: KhipuT }
	) {}

	/** In the language of the request being served, when khipu built it; Spanish otherwise. */
	#t: KhipuT = (key, ...args) => (this.options.t ?? defaultT)(key, ...args);

	get(id: string) {
		return this.collection.get(id);
	}

	/** Datasets of one owner, or the public ones. Newest first. */
	list(where: { ownerId?: string | null; visibility?: Visibility } = {}) {
		return this.collection.find({ where, orderBy: { field: 'createdAt', direction: 'desc' } });
	}

	async create(input: CreateDatasetInput): Promise<Dataset> {
		const name = input.name.trim();
		if (!name) throw new TableError(this.#t('table.nameRequired'));
		const text =
			typeof input.file.content === 'string'
				? input.file.content
				: new TextDecoder().decode(input.file.content);
		const sizeBytes = new TextEncoder().encode(text).length;
		if (sizeBytes === 0) throw new TableError(this.#t('table.emptyFile'));
		if (sizeBytes > this.options.maxBytes) {
			throw new TableError(
				this.#t('table.fileTooBig', Math.round(this.options.maxBytes / 1024 / 1024))
			);
		}
		const format = detectFormat(input.file.name, text);
		const { rows, columns } = parseTable(text, format, this.#t);

		const id = randomUUID();
		const blobKey = `${this.options.prefix}/${id}.${format}`;
		await this.blobs.put(blobKey, text, {
			contentType: format === 'json' ? 'application/json' : 'text/csv'
		});
		const timestamp = now();
		const dataset: Dataset = {
			id,
			ownerId: input.ownerId,
			name,
			slug: await this.#freeSlug(input.ownerId, slugify(name)),
			description: input.description?.trim() ?? '',
			visibility: input.visibility ?? 'private',
			format,
			blobKey,
			sizeBytes,
			rowCount: rows.length,
			columns,
			createdAt: timestamp,
			updatedAt: timestamp
		};
		await this.collection.put(dataset);
		return dataset;
	}

	async update(
		id: string,
		patch: { name?: string; description?: string; visibility?: Visibility }
	): Promise<Dataset | null> {
		const current = await this.collection.get(id);
		if (!current) return null;
		const next: Dataset = { ...current, updatedAt: now() };
		if (patch.name !== undefined && patch.name.trim()) next.name = patch.name.trim();
		if (patch.description !== undefined) next.description = patch.description.trim();
		if (patch.visibility === 'private' || patch.visibility === 'public')
			next.visibility = patch.visibility;
		await this.collection.put(next);
		return next;
	}

	async remove(id: string): Promise<boolean> {
		const current = await this.collection.get(id);
		if (!current) return false;
		await this.collection.remove(id);
		await this.blobs.delete(current.blobKey);
		return true;
	}

	/** The parsed rows, optionally only the first `limit`. */
	async rows(id: string, options: { limit?: number } = {}): Promise<Row[] | null> {
		const dataset = await this.collection.get(id);
		if (!dataset) return null;
		const blob = await this.blobs.get(dataset.blobKey);
		if (!blob) return null;
		const { rows } = parseTable(new TextDecoder().decode(blob.data), dataset.format);
		return options.limit === undefined ? rows : rows.slice(0, options.limit);
	}

	/** The file as it was uploaded. */
	async file(id: string) {
		const dataset = await this.collection.get(id);
		const blob = dataset && (await this.blobs.get(dataset.blobKey));
		return dataset && blob ? { dataset, ...blob } : null;
	}

	async #freeSlug(ownerId: string | null, base: string): Promise<string> {
		const taken = new Set((await this.collection.find({ where: { ownerId } })).map((d) => d.slug));
		let slug = base;
		for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
		return slug;
	}
}

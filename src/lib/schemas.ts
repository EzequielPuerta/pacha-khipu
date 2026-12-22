import { datetime, defineSchema, integer, json, text, uuid } from '@pacha-cms/core/collections';
import type { ChartConfig } from './chartConfig/index.js';
import type { Column, Visibility } from './types.js';

/**
 * What khipu stores. The entity types (`Dataset`, `Chart`) are inferred from these, so there is one definition.
 * `ownerId` is `null` for sources maintained by the platform itself; `slug` is unique per owner.
 */
export const datasetSchema = defineSchema({
	id: uuid(),
	ownerId: text({ nullable: true }),
	name: text(),
	slug: text(),
	description: text(),
	visibility: text<Visibility>(),
	format: text<'csv' | 'json'>(),
	blobKey: text(),
	sizeBytes: integer(),
	rowCount: integer(),
	columns: json<Column[]>(),
	createdAt: datetime(),
	updatedAt: datetime()
});

export const chartSchema = defineSchema({
	id: uuid(),
	ownerId: text({ nullable: true }),
	title: text(),
	datasetId: uuid({ nullable: true }),
	config: json<ChartConfig>(),
	createdAt: datetime(),
	updatedAt: datetime()
});

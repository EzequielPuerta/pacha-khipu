import Papa from 'papaparse';
import { defaultT } from './messages/index.js';
import type { KhipuT } from './messages/index.js';
import type { Column, ColumnType } from './types.js';

export type Row = Record<string, unknown>;

export class TableError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'TableError';
	}
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

function typeOf(values: unknown[]): ColumnType {
	const present = values.filter((v) => v !== null && v !== undefined && v !== '');
	if (present.length === 0) return 'string';
	if (present.every((v) => typeof v === 'number')) return 'number';
	if (present.every((v) => typeof v === 'boolean')) return 'boolean';
	if (
		present.every((v) => typeof v === 'string' && ISO_DATE.test(v) && !Number.isNaN(Date.parse(v)))
	)
		return 'date';
	return 'string';
}

/** Column names and inferred types, from the first rows that have a value. */
export function inferColumns(rows: Row[]): Column[] {
	const names: string[] = [];
	for (const row of rows)
		for (const key of Object.keys(row)) if (!names.includes(key)) names.push(key);
	return names.map((name) => ({ name, type: typeOf(rows.map((r) => r[name])) }));
}

export function parseCsv(text: string, t: KhipuT = defaultT): Row[] {
	const result = Papa.parse<Row>(text.replace(/^\uFEFF/, ''), {
		header: true,
		skipEmptyLines: 'greedy',
		dynamicTyping: true,
		transformHeader: (h) => h.trim()
	});
	// Papa reports one benign delimiter warning on single-column files; only structural errors matter.
	const fatal = result.errors.find((e) => e.type === 'Quotes');
	if (fatal) throw new TableError(t('table.csvMalformed', fatal.row ?? '?', fatal.message));
	return result.data.map((row) => {
		const out: Row = {};
		for (const [key, value] of Object.entries(row))
			if (key !== '') out[key] = value === '' ? null : value;
		return out;
	});
}

export function parseJson(text: string, t: KhipuT = defaultT): Row[] {
	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch {
		throw new TableError(t('table.jsonInvalid'));
	}
	if (
		!Array.isArray(data) ||
		data.some((r) => r === null || typeof r !== 'object' || Array.isArray(r))
	) {
		throw new TableError(t('table.jsonNotRows'));
	}
	return data as Row[];
}

export function detectFormat(filename: string, text: string): 'csv' | 'json' {
	if (/\.json$/i.test(filename)) return 'json';
	if (/\.csv$/i.test(filename)) return 'csv';
	return text.trimStart().startsWith('[') ? 'json' : 'csv';
}

export function parseTable(
	text: string,
	format: 'csv' | 'json',
	t: KhipuT = defaultT
): { rows: Row[]; columns: Column[] } {
	const rows = format === 'json' ? parseJson(text, t) : parseCsv(text, t);
	if (rows.length === 0) throw new TableError(t('table.noRows'));
	const columns = inferColumns(rows);
	if (columns.length === 0) throw new TableError(t('table.noColumns'));
	return { rows, columns };
}

/** `Población 2022 (CABA)` → `poblacion-2022-caba` */
export function slugify(text: string): string {
	return (
		text
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.slice(0, 60)
			.split('-')
			.filter(Boolean)
			.join('-') || 'sin-titulo'
	);
}

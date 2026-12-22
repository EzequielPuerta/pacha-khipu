import Papa from 'papaparse';

/** Parse the stored CSV into typed rows (numbers coerced where possible). */
export function parseCsvRows(csv: string): Record<string, unknown>[] {
	if (!csv?.trim()) return [];
	const result = Papa.parse(csv, { header: true, skipEmptyLines: true });
	return (result.data as Record<string, string>[]).map((row) => {
		const out: Record<string, unknown> = {};
		for (const [k, v] of Object.entries(row)) {
			const n = Number(v);
			out[k] = v !== '' && !Number.isNaN(n) ? n : v;
		}
		return out;
	});
}

export function csvColumns(csv: string): string[] {
	if (!csv?.trim()) return [];
	const result = Papa.parse(csv, { header: true, skipEmptyLines: true, preview: 1 });
	return result.meta.fields ?? [];
}

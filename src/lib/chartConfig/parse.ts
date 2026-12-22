import type { ChartConfig } from './types.js';

const CHART_TYPES = ['bar', 'line', 'heatmap', 'pyramid'];

/** Parses and sanity-checks a stored config. Returns `null` if it can't be a chart config. */
export function parseChartConfig(json: string): ChartConfig | null {
	let value: unknown;
	try {
		value = JSON.parse(json);
	} catch {
		return null;
	}
	if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
	const c = value as Record<string, unknown>;
	if (!CHART_TYPES.includes(c.chartType as string)) return null;
	if (c.variant !== 'chart' && c.variant !== 'plot') return null;
	for (const key of ['x', 'y']) if (typeof c[key] !== 'string') return null;
	if (c.z !== undefined && typeof c.z !== 'string') return null;
	for (const key of ['width', 'height'])
		if (c[key] !== undefined && typeof c[key] !== 'number') return null;
	return {
		...(c as unknown as ChartConfig),
		csvData: typeof c.csvData === 'string' ? c.csvData : ''
	};
}

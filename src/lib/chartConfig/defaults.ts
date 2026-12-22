import type { ChartConfig } from './types.js';

export function emptyChartConfig(): ChartConfig {
	return {
		chartType: 'line',
		variant: 'chart',
		csvData: '',
		x: '',
		y: '',
		width: 600,
		height: 400
	};
}

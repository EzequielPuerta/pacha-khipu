import { describe, expect, it } from 'vitest';
import type { ChartConfig } from '../src/lib/chartConfig/index.js';
import {
	detectFormat,
	inferColumns,
	parseCsv,
	parseJson,
	parseTable,
	slugify,
	TableError
} from '../src/lib/table.js';
import {
	buildChartProps,
	emptyChartConfig,
	parseChartConfig
} from '../src/lib/chartConfig/index.js';

describe('parseCsv', () => {
	it('reads typed rows, trims headers, strips a BOM, and maps empty cells to null', () => {
		const rows = parseCsv('﻿ año , valor ,nota\n2020,1.5,hola\n2021,,\n');
		expect(rows).toEqual([
			{ año: 2020, valor: 1.5, nota: 'hola' },
			{ año: 2021, valor: null, nota: null }
		]);
	});
	it('ignores blank lines and handles quoted commas', () => {
		expect(parseCsv('a,b\n"x, y",1\n\n,\n')).toEqual([{ a: 'x, y', b: 1 }]);
	});
});

describe('parseJson', () => {
	it('accepts a list of objects only', () => {
		expect(parseJson('[{"a":1}]')).toEqual([{ a: 1 }]);
		expect(() => parseJson('{"a":1}')).toThrow(TableError);
		expect(() => parseJson('[1,2]')).toThrow(/lista de objetos/);
		expect(() => parseJson('nope')).toThrow(/no es válido/);
	});
});

describe('inferColumns', () => {
	it('detects numbers, booleans, ISO dates and falls back to strings', () => {
		const cols = inferColumns([
			{ n: 1, b: true, d: '2024-01-31', s: 'x', mixed: 1 },
			{ n: 2.5, b: false, d: '2024-02-01T10:00:00Z', s: 'y', mixed: 'a' },
			{ n: null, b: null, d: null, s: null, mixed: null }
		]);
		expect(Object.fromEntries(cols.map((c) => [c.name, c.type]))).toEqual({
			n: 'number',
			b: 'boolean',
			d: 'date',
			s: 'string',
			mixed: 'string'
		});
	});
	it('collects columns that only appear in later rows', () => {
		expect(inferColumns([{ a: 1 }, { a: 2, b: 'x' }]).map((c) => c.name)).toEqual(['a', 'b']);
	});
});

describe('parseTable / detectFormat / slugify', () => {
	it('rejects empty tables', () => {
		expect(() => parseTable('', 'csv')).toThrow(TableError);
		expect(() => parseTable('a,b\n', 'csv')).toThrow(/no tiene filas/);
		expect(() => parseTable('[]', 'json')).toThrow(/no tiene filas/);
	});
	it('detects the format from the name, then from the content', () => {
		expect(detectFormat('x.JSON', '')).toBe('json');
		expect(detectFormat('x.csv', '[')).toBe('csv');
		expect(detectFormat('data', ' [{"a":1}]')).toBe('json');
		expect(detectFormat('data', 'a,b')).toBe('csv');
	});
	it('slugifies accents, symbols and empties', () => {
		expect(slugify('Población 2022 (CABA)')).toBe('poblacion-2022-caba');
		expect(slugify('***')).toBe('sin-titulo');
	});
});

describe('chart config', () => {
	it('builds props with only what was configured', () => {
		const config = { ...emptyChartConfig(), x: 'año', y: 'valor', title: 'T' };
		const props = buildChartProps(config, [{ año: 1, valor: 2 }]);
		expect(props).toMatchObject({ x: 'año', y: 'valor', title: 'T', width: 600, height: 400 });
		expect(props).not.toHaveProperty('segments');
		expect(props).not.toHaveProperty('markers');
	});
	it('validates stored configs', () => {
		const ok = JSON.stringify({ chartType: 'bar', variant: 'chart', x: 'a', y: 'b' });
		expect(parseChartConfig(ok)).toMatchObject({ chartType: 'bar', csvData: '' });
		for (const bad of [
			'nope',
			'[]',
			'{}',
			JSON.stringify({ chartType: 'pie', variant: 'chart', x: 'a', y: 'b' }),
			JSON.stringify({ chartType: 'bar', variant: 'chart', x: 1, y: 'b' }),
			JSON.stringify({ chartType: 'bar', variant: 'chart', x: 'a', y: 'b', width: '9' })
		]) {
			expect(parseChartConfig(bad)).toBeNull();
		}
	});
});

// What a stored config becomes for @fundar/data-chart-telling. The stored format is khipu's own, so saved charts depend on this.
describe('chart props', () => {
	const rows = [
		{ año: 2020, valor: 10, zona: 'Norte', nivel: 1 },
		{ año: 2021, valor: 30, zona: 'Sur', nivel: 2 },
		{ año: 2022, valor: 20, zona: 'Norte', nivel: 1 }
	];
	const build = (config: Partial<ChartConfig>) =>
		buildChartProps({ ...emptyChartConfig(), x: 'año', y: 'valor', ...config }, rows) as Record<
			string,
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			any
		>;

	it('splits series by `z`, and by its text when it is a number on a line', () => {
		expect(build({ z: 'zona' }).color).toBe('zona');
		const { color } = build({ z: 'nivel' });
		expect(color(rows[1])).toBe('2');
		expect(build({ chartType: 'heatmap', z: 'valor' }).color).toBe('valor');
	});

	it('draws no legend on a bare plot', () => {
		expect(build({ variant: 'plot', title: 'T' })).toMatchObject({ legend: false });
		expect(build({ variant: 'plot', title: 'T' })).not.toHaveProperty('title');
		expect(build({})).not.toHaveProperty('legend');
	});

	it('renames segment styles', () => {
		const { segments } = build({
			segments: { Norte: [{ style: { dots: { dotRadius: 3 } } }] }
		});
		expect(segments.Norte[0].styles).toEqual({ dot: { dotRadius: 3 } });
	});

	it('turns rules and deltas into the library markers', () => {
		const { markers } = build({
			markers: [
				{ type: 'ruleY', y: 16 },
				{
					type: 'delta',
					axis: 'x',
					at: 2021,
					from: { type: 'axis' },
					to: { type: 'series', series: 'Sur' }
				}
			]
		});
		expect(markers).toMatchObject([
			{ type: 'rule', axis: 'y', value: 16 },
			{ type: 'delta', axis: 'x', at: 2021 }
		]);
	});

	it('marks a peak on the row that holds it, one per panel', () => {
		const peak = { type: 'peak' as const, series: 'series', label: 'max' };
		const [dot, text] = build({ z: 'zona', markers: [peak] }).markers;
		expect(dot).toMatchObject({ type: 'dot', data: [rows[1]], series: 'Sur' });
		expect(text).toMatchObject({ type: 'text', text: 'max' });
		const faceted = build({ facet: { by: 'zona' }, markers: [peak] }).markers;
		expect(faceted.map((m: { facet?: string }) => m.facet)).toEqual([
			'Norte',
			'Norte',
			'Sur',
			'Sur'
		]);
	});

	it('names the whole domain of a point scale when there are markers', () => {
		const scales = { x: { type: 'point' as const } };
		expect(build({ scales }).scales.x).not.toHaveProperty('domain');
		expect(build({ scales, markers: [{ type: 'ruleY', y: 1 }] }).scales.x.domain).toEqual([
			2020, 2021, 2022
		]);
	});
});

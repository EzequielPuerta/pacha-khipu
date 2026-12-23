// Translates a stored ChartConfig into the props of a @fundar/data-chart-telling (1.x) plot. The stored format is khipu's own and does not
// follow the library's, so a new major of the library is absorbed here and saved charts keep working.
import type { AxisConfig, ChartConfig, Marker, SegmentStyle } from './types.js';

type Row = Record<string, unknown>;
type Props = Record<string, unknown>;

const DEFAULT_RAMP = ['#eff6ff', '#1d4ed8'];
const DEFAULT_SIDES = ['#4f46e5', '#e6580d'];

function isEmptyObject(v: unknown): boolean {
	return !v || (typeof v === 'object' && Object.keys(v as object).length === 0);
}

/** A copy without the keys that have no value, or `undefined` when none is left. */
function compact(o: Props): Props | undefined {
	const entries = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '');
	return entries.length ? Object.fromEntries(entries) : undefined;
}

/** Convert an AxisConfig into svelteplot's AxisScale shape. */
function toAxisScale(a?: AxisConfig): Props | undefined {
	if (!a) return undefined;
	const s: Props = {};
	if (a.type && a.type !== 'auto') s.type = a.type;
	if (a.label !== undefined && a.label !== '') s.label = a.label;
	if (a.domainMin !== undefined && a.domainMax !== undefined) s.domain = [a.domainMin, a.domainMax];
	if (a.reverse) s.reverse = true;
	if (a.nice) s.nice = true;
	if (a.zero) s.zero = true;
	if (a.percent) s.percent = true;
	if (a.grid) s.grid = true;
	if (a.tickRotate !== undefined) s.tickRotate = a.tickRotate;
	if (a.tickSpacing !== undefined) s.tickSpacing = a.tickSpacing;
	return Object.keys(s).length ? s : undefined;
}

/** The two sides of a pyramid, in the order the library places them: alphabetical, left first. */
function sidesOf(rows: Row[], field: string): string[] {
	return [...new Set(rows.map((r) => String(r[field])))].sort((a, b) => a.localeCompare(b));
}

/** `z` is a color ramp on a heatmap and the two sides of a pyramid. */
function colorScale(config: ChartConfig, rows: Row[]): Props | undefined {
	const colors = config.styles?.colors;
	if (config.chartType === 'heatmap') {
		const domain = toAxisScale(config.scales?.z)?.domain;
		const scheme =
			colors?.min || colors?.max
				? [colors.min ?? DEFAULT_RAMP[0], colors.max ?? DEFAULT_RAMP[1]]
				: undefined;
		return compact({ scheme, domain });
	}
	if (config.chartType === 'pyramid' && config.z && (colors?.left || colors?.right)) {
		const sides = sidesOf(rows, config.z);
		if (config.scales?.z?.reverse) sides.reverse();
		return {
			scheme: Object.fromEntries(
				sides.map((side, i) => [
					side,
					(i % 2 === 0 ? colors.left : colors.right) ?? DEFAULT_SIDES[i % 2]
				])
			)
		};
	}
	return undefined;
}

function toSegmentStyle(chartType: ChartConfig['chartType'], style: SegmentStyle = {}): Props {
	if (chartType !== 'line') {
		const { fill, fillOpacity, strokeWidth } = style;
		return compact({ fill, fillOpacity, strokeWidth }) ?? {};
	}
	const out: Props = {};
	if (style.stroke) out.stroke = style.stroke;
	if (style.dots) out.dot = style.dots;
	return out;
}

function toSegments(config: ChartConfig): Props | undefined {
	const entries = Object.entries(config.segments ?? {}).map(([series, segments]) => [
		series,
		segments.map(({ areas, style }) => ({
			...(areas ? { areas } : {}),
			styles: toSegmentStyle(config.chartType, style)
		}))
	]);
	return entries.length ? Object.fromEntries(entries) : undefined;
}

/** Where the stored anchor puts a value label. `outside` and unset are each kind's default place. */
function toValueLayout(config: ChartConfig): Props {
	const anchor = config.styles?.values?.anchor;
	if (config.chartType === 'line') {
		if (anchor === 'outside') return { side: 'above' };
		if (anchor === 'middle') return { side: 'on' };
		if (anchor === 'end') return { side: 'before' };
		return {};
	}
	if (config.chartType === 'heatmap') return {};
	if (anchor === 'start') return { layout: 'path', edge: 'tip', side: 'inside' };
	if (anchor === 'middle') return { layout: 'box', anchor: 'middle' };
	if (anchor === 'end') return { layout: 'path', edge: 'base', side: 'inside' };
	return {};
}

function toValues(config: ChartConfig): Props | undefined {
	const values = config.styles?.values;
	// A heatmap writes its values unless told not to; the others only when asked.
	if (config.chartType === 'heatmap' && values?.show === false) return { show: false };
	if (!values?.show) return undefined;
	const fontStyle = compact({ rotate: values.rotate });
	return { show: true, ...toValueLayout(config), ...(fontStyle ? { fontStyle } : {}) };
}

function toHover(m: Extract<Marker, { type: 'hover' }>): Props {
	const hover: Props = compact({
		type: 'hover',
		series: m.series,
		scope: m.series ? m.scope : undefined,
		sync: m.sync
	})!;
	// Left alone, each kind draws its own hover. Its layers are replaced only when the chart asks for something else.
	const rule = (axis: 'x' | 'y') =>
		compact({ type: 'rule', axis, styles: compact({ ...m.ruleStyle }) })!;
	const back = [...(m.ruleX ? [rule('x')] : []), ...(m.ruleY ? [rule('y')] : [])];
	if (back.length) hover.back = back;
	const dot = compact({ ...m.dotStyle });
	const font = compact({ ...m.fontStyle });
	if (dot || font) {
		hover.front = [
			compact({ type: 'dot', styles: dot })!,
			compact({ type: 'text', styles: font })!
		];
	}
	return hover;
}

/** The library has no "peak" marker: it is a dot, and a text if there is a label, on the row that holds it. */
function toPeak(m: Extract<Marker, { type: 'peak' }>, config: ChartConfig, rows: Row[]): Props[] {
	const x = m.xProp || config.x;
	const y = m.yProp || config.y;
	const ofSeries =
		config.z && m.series && m.series !== 'series'
			? rows.filter((r) => String(r[config.z!]) === m.series)
			: rows;
	// A faceted chart has a peak in each panel.
	const by = config.variant === 'chart' ? config.facet?.by : undefined;
	const panels = new Map<unknown, Row[]>();
	for (const row of ofSeries) {
		if (!Number.isFinite(Number(row[y]))) continue;
		const key = by ? row[by] : undefined;
		panels.set(key, [...(panels.get(key) ?? []), row]);
	}
	return [...panels].flatMap(([panel, group]) => {
		const sign = m.mode === 'min' ? -1 : 1;
		const peak = group.reduce((best, r) =>
			sign * (Number(r[y]) - Number(best[y])) > 0 ? r : best
		);
		// `series` is what paints a marker in the color of the series it annotates.
		const series = config.z ? { series: String(peak[config.z]) } : {};
		const shared = { data: [peak], x, y, ...series, ...(by ? { facet: panel } : {}) };
		const dot = compact({ ...m.dotStyle });
		const marks: Props[] = [{ type: 'dot', ...shared, ...(dot ? { styles: dot } : {}) }];
		if (m.label) {
			marks.push({
				type: 'text',
				...shared,
				text: m.label,
				styles: { dy: -10, ...compact({ ...m.textStyle }) }
			});
		}
		return marks;
	});
}

function toMarkers(config: ChartConfig, rows: Row[]): Props[] {
	// Peaks and deltas annotate a series along x, which only lines and bars have.
	const annotates = config.chartType === 'line' || config.chartType === 'bar';
	return (config.markers ?? []).flatMap((m): Props[] => {
		switch (m.type) {
			case 'ruleX':
				return [compact({ type: 'rule', axis: 'x', value: m.x, styles: m.style })!];
			case 'ruleY':
				return [compact({ type: 'rule', axis: 'y', value: m.y, styles: m.style })!];
			case 'hover':
				return [toHover(m)];
			case 'delta':
				if (!annotates) return [];
				return [
					compact({
						type: 'delta',
						axis: m.axis,
						at: m.at,
						from: m.from,
						to: m.to,
						stroke: m.strokeStyle,
						text: m.fontStyle,
						dot: m.dotStyle
					})!
				];
			case 'peak':
				return annotates ? toPeak(m, config, rows) : [];
		}
	});
}

/** Every value of the x column, in the order an ordinal scale puts them. */
function ordinalDomain(rows: Row[], field: string): unknown[] {
	const values = [...new Set(rows.map((r) => r[field]))].filter(
		(v) => v !== null && v !== undefined
	);
	return values.sort((a, b) => (a! < b! ? -1 : a! > b! ? 1 : 0));
}

/**
 * Build the props object for a plot component from a stored config and the parsed rows. Empty advanced sections are dropped so the
 * library falls back to its own defaults.
 */
export function buildChartProps(config: ChartConfig, rows: Row[]) {
	const props: Props = {
		data: rows,
		x: config.x,
		y: config.y,
		width: config.width ?? 600,
		height: config.height ?? 400
	};
	if (config.z) {
		// A number as `color` is read as a ramp. Lines and bars want one series per value, so theirs are named by the text of it.
		const z = config.z;
		const numericSeries =
			(config.chartType === 'line' || config.chartType === 'bar') &&
			rows.some((r) => typeof r[z] === 'number');
		props.color = numericSeries ? (r: Row) => String(r[z]) : z;
	}

	// chart-mode-only labels/sections; a bare plot has no legend either
	if (config.variant === 'chart') {
		if (config.title) props.title = config.title;
		if (config.subtitle) props.subtitle = config.subtitle;
		if (config.caption) props.caption = config.caption;
		if (config.legend?.length) props.legend = config.legend;
		if (config.facet?.by) props.facet = config.facet;
		// A stored timeline is a position the author fixed, drawn as a rule: not the library's default player.
		if (config.timeline?.accessor) props.timeline = { ...config.timeline, type: 'rule' };
	} else {
		props.legend = false;
	}

	const segments = toSegments(config);
	if (segments) props.segments = segments;
	const markers = toMarkers(config, rows);
	if (markers.length) props.markers = markers;

	const scales: Props = {};
	const sx = toAxisScale(config.scales?.x);
	const sy = toAxisScale(config.scales?.y);
	if (sx) {
		// The library takes the domain of a point or band scale from a marker's own rows when it has them, and the lines disappear.
		// Naming the whole domain keeps them.
		if ((sx.type === 'point' || sx.type === 'band') && markers.length)
			sx.domain = ordinalDomain(rows, config.x);
		scales.x = sx;
	}
	if (sy) scales.y = sy;
	const color = colorScale(config, rows);
	if (color) scales.color = color;
	if (config.chartType === 'pyramid' && config.scales?.z?.reverse)
		scales.grouping = { reverse: true };
	if (Object.keys(scales).length) props.scales = scales;

	if (!isEmptyObject(config.margins)) {
		const margins = compact({ ...config.margins });
		if (margins) props.margins = margins;
	}

	const values = toValues(config);
	if (values) props.styles = { values };

	return props;
}

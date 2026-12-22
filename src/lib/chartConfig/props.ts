import type { AxisConfig, ChartConfig, Marker } from './types.js';

function isEmptyObject(v: unknown): boolean {
	return !v || (typeof v === 'object' && Object.keys(v as object).length === 0);
}

/** Convert an AxisConfig into svelteplot's AxisScale shape. */
function toAxisScale(a?: AxisConfig): Record<string, unknown> | undefined {
	if (!a) return undefined;
	const s: Record<string, unknown> = {};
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

/**
 * Build the props object for a chart/plot component from a stored config and
 * the parsed rows. Empty advanced sections are dropped so the library falls
 * back to its own defaults.
 */
export function buildChartProps(config: ChartConfig, rows: Record<string, unknown>[]) {
	const props: Record<string, unknown> = {
		data: rows,
		x: config.x,
		y: config.y,
		width: config.width ?? 600,
		height: config.height ?? 400
	};
	if (config.z) props.z = config.z;

	// chart-mode-only labels/sections
	if (config.variant === 'chart') {
		if (config.title) props.title = config.title;
		if (config.subtitle) props.subtitle = config.subtitle;
		if (config.caption) props.caption = config.caption;
		if (config.legend?.length) props.legend = config.legend;
		if (config.facet?.by) props.facet = config.facet;
		if (config.timeline?.accessor)
			props.timeline = { ...config.timeline, accessor: config.timeline.accessor };
	}

	if (config.segments && Object.keys(config.segments).length) {
		props.segments = config.segments;
	}
	if (config.markers?.length) props.markers = config.markers;

	const scales: Record<string, unknown> = {};
	const sx = toAxisScale(config.scales?.x);
	const sy = toAxisScale(config.scales?.y);
	const sz = toAxisScale(config.scales?.z);
	if (sx) scales.x = sx;
	if (sy) scales.y = sy;
	if (sz) scales.z = sz;
	if (Object.keys(scales).length) props.scales = scales;

	if (!isEmptyObject(config.margins)) props.margins = config.margins;

	const styles: Record<string, unknown> = {};
	if (!isEmptyObject(config.styles?.values)) styles.values = config.styles!.values;
	if (!isEmptyObject(config.styles?.colors)) styles.colors = config.styles!.colors;
	if (Object.keys(styles).length) props.styles = styles;

	return props;
}

/**
 * Replace serialized `delta`/`peak` markers with the library's component
 * markers (which can't be stored in the DB). Other marker types pass through.
 * The component classes are injected so this stays import-free / portable.
 */
export function mapMarkers(
	markers: Marker[],
	components: { DeltaMarker: unknown; PeakMarker: unknown },
	defaults?: { x?: string; y?: string }
): unknown[] {
	return markers.map((m) => {
		if (m.type === 'delta' || m.type === 'peak') {
			const cfg: Record<string, unknown> = { ...m };
			delete cfg.type;
			delete cfg.series;
			delete cfg.scope;
			// PeakMarker reads xProp/yProp from the rows; default them to the
			// chart's encoding so it finds the data without manual config.
			if (m.type === 'peak') {
				cfg.xProp = cfg.xProp || defaults?.x;
				cfg.yProp = cfg.yProp || defaults?.y;
			}
			return {
				type: 'component',
				component: m.type === 'delta' ? components.DeltaMarker : components.PeakMarker,
				props: cfg,
				series: m.series || 'series',
				scope: m.scope || 'series'
			};
		}
		return m;
	});
}

// Serializable mirror of the @fundar/data-chart-telling props. Only the
// DB-storable subset is modelled here (string accessors instead of functions,
// no format callbacks / custom-component markers). buildChartProps() maps a
// stored ChartConfig onto the props object spread into a chart/plot component.

export type ChartType = 'bar' | 'line' | 'heatmap' | 'pyramid';
export type ChartMode = 'chart' | 'plot';

export type LineStyleName = 'solid' | 'dashed' | 'dotted' | 'dashdot';
export type SymbolType = 'circle' | 'square' | 'triangle' | 'line';

export interface StrokeStyle {
	stroke?: string;
	strokeWidth?: number;
	strokeOpacity?: number;
	strokeDasharray?: string; // raw dasharray or a LineStyleName
	strokeLinecap?: 'butt' | 'round' | 'square';
}

export interface DotStyle {
	dotRadius?: number;
	dotFill?: string;
	dotSymbol?: SymbolType;
	dotStroke?: string;
	dotStrokeWidth?: number;
}

export interface FontStyle {
	fill?: string;
	fontSize?: number;
	fontWeight?: 'normal' | 'bold';
	fontStyle?: 'normal' | 'italic';
}

// Per-mark segment style (shape depends on chart type — the builder fills the
// right one). Stored loosely; svelteplot ignores fields it does not use.
export interface SegmentStyle {
	stroke?: StrokeStyle;
	dots?: DotStyle;
	fill?: string;
	fillOpacity?: number;
	strokeWidth?: number;
}

export interface Range {
	from?: number | string;
	to?: number | string;
}
export interface Area {
	x?: Range;
	y?: Range;
}
export interface Segment {
	areas?: Area[];
	style?: SegmentStyle;
}
export type Segments = Record<string, Segment[]>;

export type DeltaTarget = { type: 'series'; series: string } | { type: 'axis'; value?: number };

export type Marker =
	| { type: 'ruleX'; x: number | string; style?: StrokeStyle }
	| { type: 'ruleY'; y: number | string; style?: StrokeStyle }
	| {
			type: 'hover';
			series?: string;
			scope?: 'series' | 'segment';
			sync?: boolean;
			ruleX?: boolean;
			ruleY?: boolean;
			showLabels?: boolean;
			ruleStyle?: StrokeStyle;
			dotStyle?: DotStyle;
			fontStyle?: FontStyle;
	  }
	| {
			// Annotates the difference between two points/levels along an axis.
			type: 'delta';
			series?: string;
			scope?: 'series' | 'segment';
			axis: 'x' | 'y';
			at: number | string;
			from: DeltaTarget;
			to?: DeltaTarget;
			strokeStyle?: StrokeStyle;
			fontStyle?: FontStyle;
			dotStyle?: DotStyle;
	  }
	| {
			// Marks the max/min point of a series.
			type: 'peak';
			series?: string;
			scope?: 'series' | 'segment';
			mode?: 'max' | 'min';
			label?: string;
			xProp?: string;
			yProp?: string;
			dotStyle?: DotStyle;
			textStyle?: FontStyle;
	  };

export interface AxisConfig {
	type?: string;
	label?: string;
	domainMin?: number;
	domainMax?: number;
	reverse?: boolean;
	nice?: boolean;
	zero?: boolean;
	percent?: boolean;
	grid?: boolean;
	tickRotate?: number;
	tickSpacing?: number;
}

export interface Margins {
	top?: number;
	right?: number;
	bottom?: number;
	left?: number;
}

export interface ValuesStyle {
	show?: boolean;
	anchor?: 'outside' | 'start' | 'middle' | 'end';
	dx?: number;
	dy?: number;
	rotate?: number;
}
export interface ColorsStyle {
	min?: string;
	max?: string;
	left?: string;
	right?: string;
}
export interface Styles {
	values?: ValuesStyle;
	colors?: ColorsStyle;
}

export interface LegendItem {
	name: string;
	label?: string;
	color?: string;
	symbol?: SymbolType;
	opacity?: number;
	lineStyle?: LineStyleName;
}
export type LegendSection =
	| { type: 'discrete'; title?: string; columns?: number; items: LegendItem[] }
	| {
			type: 'continuous';
			title?: string;
			columns?: number;
			min: number;
			max: number;
			colorMin?: string;
			colorMax?: string;
	  };

export interface FacetConfig {
	by: string;
	columns?: number;
	gap?: number;
}

export interface TimelineConfig {
	accessor: string;
	progress: number;
	orientation?: 'horizontal' | 'vertical';
	show?: boolean;
	thickness?: number;
	filterMode?: 'exact' | 'upTo';
	interpolate?: boolean;
}

export interface ChartConfig {
	chartType: ChartType;
	variant: ChartMode;
	csvData: string;
	x: string;
	y: string;
	z?: string;
	// chart-mode labels
	title?: string;
	subtitle?: string;
	caption?: string;
	// dimensions
	width?: number;
	height?: number;
	// advanced
	segments?: Segments;
	markers?: Marker[];
	scales?: { x?: AxisConfig; y?: AxisConfig; z?: AxisConfig };
	margins?: Margins;
	styles?: Styles;
	legend?: LegendSection[]; // chart mode only
	facet?: FacetConfig; // chart mode only
	timeline?: TimelineConfig; // chart mode only
}

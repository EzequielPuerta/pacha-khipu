import { chartRoutes } from './charts.js';
import { datasetRoutes } from './datasets.js';
import type { RoutesDeps } from './shared/deps.js';
import { guards } from './shared/guards.js';

export type { RoutesDeps } from './shared/deps.js';

/** Ready-made `load`/`actions` for the screens a host app needs. One line per route file. */
export function createRoutes(deps: RoutesDeps) {
	const checks = guards(deps);
	return { ...datasetRoutes(deps, checks), ...chartRoutes(deps, checks) };
}

import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, ServerLoad } from '@sveltejs/kit';
import { AssetInUseError } from '@pacha-cms/core';
import { parseChartConfig } from '../../chartConfig/index.js';
import { toPublic } from '../systems/index.js';
import type { RoutesDeps } from './shared/deps.js';
import { text } from './shared/forms.js';
import type { Guards } from './shared/guards.js';

/** The charts screen, and the editor of one chart. */
export function chartRoutes(deps: RoutesDeps, { requireUser, ownsChart, usableDatasets }: Guards) {
	const { charts, t } = deps;

	const chartsRoute = {
		load: (async ({ locals }) => {
			const user = requireUser(locals);
			return {
				charts: (await deps.isAdmin.charts(user))
					? await charts.list()
					: await charts.list({ ownerId: user.id })
			};
		}) satisfies ServerLoad,
		actions: {
			create: async ({ request, url, locals }) => {
				const user = requireUser(locals);
				const form = await request.formData();
				const chart = await charts.create({ ownerId: user.id, title: text(form, 'title') });
				// Made from a document's dialog (`?/create&embed=1`): stay in the embedded screens, which tell the editor when the chart is ready.
				redirect(
					303,
					`${deps.chartEditorPath}/${chart.id}${url.searchParams.has('embed') ? '?embed=1' : ''}`
				);
			},
			delete: async ({ request, locals }) => {
				const user = requireUser(locals);
				const chart = await charts.get(text(await request.formData(), 'id'));
				if (!chart) return fail(404, { error: t('errors.chartMissing') });
				if (!(await ownsChart(user, chart))) return fail(403, { error: t('errors.notYours') });
				try {
					await charts.remove(chart.id);
				} catch (cause) {
					if (cause instanceof AssetInUseError)
						return fail(409, { error: t('errors.inUse', chart.title, cause.usedBy.length) });
					throw cause;
				}
				return { success: true };
			}
		} satisfies Actions
	};

	const chartEditor = {
		load: (async ({ params, url, locals }) => {
			const user = requireUser(locals);
			const chart = await charts.get(params.id ?? '');
			if (!chart || !(await ownsChart(user, chart))) error(404, t('errors.chartNotFound'));

			const available = await usableDatasets(user);
			// `?dataset=` lets the page preview another dataset before saving.
			const wanted = url.searchParams.has('dataset')
				? url.searchParams.get('dataset') || null
				: chart.datasetId;
			const datasetId = available.some((d) => d.id === wanted) ? wanted : null;
			const data = await charts.data({ ...chart, datasetId }, { limit: deps.previewRows });
			return {
				chart: { ...chart, datasetId },
				datasets: available.map(toPublic),
				rows: data.rows,
				columns: data.columns
			};
		}) satisfies ServerLoad,
		actions: {
			save: async ({ request, params, locals }) => {
				const user = requireUser(locals);
				const chart = await charts.get(params.id ?? '');
				if (!chart || !(await ownsChart(user, chart)))
					return fail(404, { error: t('errors.chartNotFound') });
				const form = await request.formData();
				const config = parseChartConfig(text(form, 'config'));
				if (!config) return fail(400, { error: t('errors.chartConfigInvalid') });
				const datasetId = text(form, 'datasetId') || null;
				if (datasetId) {
					const allowed = (await usableDatasets(user)).some((d) => d.id === datasetId);
					if (!allowed) return fail(403, { error: t('errors.datasetNotAllowed') });
				}
				await charts.update(chart.id, { title: text(form, 'title'), datasetId, config });
				return { success: true };
			}
		} satisfies Actions
	};

	return { charts: chartsRoute, chartEditor };
}

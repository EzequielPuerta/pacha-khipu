import { error, fail } from '@sveltejs/kit';
import type { Actions, RequestHandler, ServerLoad } from '@sveltejs/kit';
import { AssetInUseError } from '@pacha-cms/core';
import { TableError, toPublic } from '../systems/index.js';
import type { RoutesDeps } from './shared/deps.js';
import { text } from './shared/forms.js';
import type { Guards } from './shared/guards.js';

/** The datasets screen, and the download of the original file. */
export function datasetRoutes(deps: RoutesDeps, { requireUser, ownsDataset }: Guards) {
	const { datasets, t } = deps;

	const datasetsRoute = {
		load: (async ({ url, locals }) => {
			const user = requireUser(locals);
			// `?id=`: the screen is editing one dataset, which comes under the same key as the list.
			const id = url.searchParams.get('id');
			if (id) {
				const dataset = await datasets.get(id);
				if (!dataset || !(await ownsDataset(user, dataset))) error(404, t('errors.notFound'));
				return { datasets: toPublic(dataset) };
			}
			const all = (await deps.isAdmin.datasets(user))
				? await datasets.list()
				: await datasets.list({ ownerId: user.id });
			return { datasets: all.map(toPublic) };
		}) satisfies ServerLoad,
		actions: {
			create: async ({ request, locals }) => {
				const user = requireUser(locals);
				const form = await request.formData();
				const file = form.get('file');
				// The form's `accept` is only a hint to the browser.
				if (!(file instanceof File) || file.size === 0 || !/\.(csv|json)$/i.test(file.name))
					return fail(400, { error: t('errors.chooseFile') });
				let created;
				try {
					created = await datasets.create({
						ownerId: user.id,
						name: text(form, 'name') || file.name.replace(/\.[^.]+$/, ''),
						description: text(form, 'description'),
						visibility: text(form, 'visibility') === 'public' ? 'public' : 'private',
						file: { name: file.name, content: new Uint8Array(await file.arrayBuffer()) }
					});
				} catch (e) {
					if (e instanceof TableError) return fail(400, { error: e.message });
					throw e;
				}
				// `id`: a document's dialog tells the editor which table to insert.
				return { success: true, id: created.id };
			},
			update: async ({ request, locals }) => {
				const user = requireUser(locals);
				const form = await request.formData();
				const dataset = await datasets.get(text(form, 'id'));
				if (!dataset) return fail(404, { error: t('errors.datasetMissing') });
				if (!(await ownsDataset(user, dataset))) return fail(403, { error: t('errors.notYours') });
				await datasets.update(dataset.id, {
					name: text(form, 'name'),
					description: text(form, 'description'),
					visibility: text(form, 'visibility') === 'public' ? 'public' : 'private'
				});
				return { success: true };
			},
			delete: async ({ request, locals }) => {
				const user = requireUser(locals);
				const dataset = await datasets.get(text(await request.formData(), 'id'));
				if (!dataset) return fail(404, { error: t('errors.datasetMissing') });
				if (!(await ownsDataset(user, dataset))) return fail(403, { error: t('errors.notYours') });
				try {
					await datasets.remove(dataset.id);
				} catch (cause) {
					if (cause instanceof AssetInUseError)
						return fail(409, { error: t('errors.inUse', dataset.name, cause.usedBy.length) });
					throw cause;
				}
				return { success: true };
			}
		} satisfies Actions
	};

	/** GET: the original file, for its owner or when the dataset is public. */
	const datasetFile: RequestHandler = async ({ params, locals }) => {
		const found = await datasets.file(params.id ?? '');
		if (!found) error(404, t('errors.notFound'));
		const user = locals.user;
		if (
			found.dataset.visibility !== 'public' &&
			!(user && (await ownsDataset(user, found.dataset)))
		)
			error(404, t('errors.notFound'));
		return new Response(found.data as BodyInit, {
			headers: {
				'content-type': found.contentType ?? 'text/csv',
				'content-disposition': `attachment; filename="${found.dataset.slug}.${found.dataset.format}"`
			}
		});
	};

	return { datasets: datasetsRoute, datasetFile };
}

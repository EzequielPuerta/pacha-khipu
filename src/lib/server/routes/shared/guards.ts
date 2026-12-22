import { error } from '@sveltejs/kit';
import type { Chart, Dataset } from '../../../types.js';
import type { RoutesDeps } from './deps.js';

type User = { id?: string; email: string };

/** Who may see and edit what: the owner always, admins anywhere, and everyone for public datasets when only reading. */
export function guards(deps: RoutesDeps) {
	const { datasets, t } = deps;

	function requireUser(locals: App.Locals): User & { id: string } {
		const user = locals.user;
		if (!user?.id) error(401, t('errors.notAuthenticated'));
		return user as User & { id: string };
	}

	/** The owner always; admins anywhere; everyone for public datasets when only reading. */
	async function ownsDataset(user: User, dataset: Dataset) {
		return dataset.ownerId === user.id || (await deps.isAdmin.datasets(user));
	}
	async function ownsChart(user: User, chart: Chart) {
		return chart.ownerId === user.id || (await deps.isAdmin.charts(user));
	}

	async function usableDatasets(user: User & { id: string }) {
		const [own, pub] = await Promise.all([
			datasets.list({ ownerId: user.id }),
			datasets.list({ visibility: 'public' })
		]);
		return [...own, ...pub.filter((d) => d.ownerId !== user.id)];
	}

	return { requireUser, ownsDataset, ownsChart, usableDatasets };
}

export type Guards = ReturnType<typeof guards>;

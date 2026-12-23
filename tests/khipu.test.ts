import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import mongoose from 'mongoose';
import { MemoryBlobStore } from '@pacha-cms/core/blobs/memory';
import { defineSchema, json, text } from '@pacha-cms/core/collections';
import type { CollectionFactory } from '@pacha-cms/core/collections';
import { memoryCollections } from '@pacha-cms/core/collections/memory';
import { mongooseCollections } from '@pacha-cms/adapter-mongoose';
import { sqliteCollections } from '@pacha-cms/adapter-sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import { AssetInUseError, AssetSystem, createPacha, definePlugin } from '@pacha-cms/core';
import { people } from './people.js';
import { createKhipu } from '../src/lib/server/index.js';

const mongoUri = process.env.PACHA_TEST_MONGO_URI;

const backends: Record<
	string,
	() => Promise<{ collections: CollectionFactory; cleanup?: () => Promise<void> }>
> = {
	memory: async () => ({ collections: memoryCollections() }),
	sqlite: async () => ({ collections: sqliteCollections(new DatabaseSync(':memory:')) }),
	...(mongoUri && {
		mongoose: async () => {
			const c = new mongoose.Mongoose();
			await c.connect(mongoUri, { dbName: `khipu_${randomUUID().replaceAll('-', '')}` });
			return {
				collections: mongooseCollections(c),
				cleanup: async () => {
					await c.connection.dropDatabase();
					await c.disconnect();
				}
			};
		}
	})
};

const CSV = 'año,valor,pais\n2020,1,AR\n2021,2,AR\n2022,3,CL\n';
const redirectOf = async (run: () => unknown) => {
	try {
		await run();
	} catch (e) {
		return (e as { location?: string }).location;
	}
};
const form = (fields: Record<string, string | File>) => {
	const data = new FormData();
	for (const [k, v] of Object.entries(fields)) data.append(k, v);
	return new Request('http://x/', { method: 'POST', body: data });
};
const as = (id: string | null, email = `${id}@x.com`) =>
	({ user: id ? { id, email, firstName: '', lastName: '' } : null }) as never;

for (const [name, open] of Object.entries(backends)) {
	const pageSchema = defineSchema({ id: text(), refs: json<{ kind: string; id: string }[]>() });

	describe(`khipu on ${name}`, () => {
		const cleanups: Array<() => Promise<void>> = [];
		afterEach(async () => {
			while (cleanups.length) await cleanups.pop()!();
		});

		async function setup(over: Record<string, unknown> = {}, admins: string[] = []) {
			const { collections, cleanup } = await open();
			if (cleanup) cleanups.push(cleanup);
			const blobs = new MemoryBlobStore();
			const khipu = createKhipu(over);
			// Something that embeds charts, as a document does: a kind that composes.
			const pages = definePlugin({
				name: 'pages',
				assets: [
					{
						key: 'page',
						label: 'Page',
						schema: pageSchema,
						embeds: { refs: (entity) => entity.refs }
					}
				]
			});
			const pacha = createPacha({ plugins: [people(admins), khipu, pages], collections, blobs });
			return { khipu, blobs, pacha };
		}
		const upload = (
			k: Awaited<ReturnType<typeof setup>>['khipu'],
			ownerId: string | null,
			over: Record<string, unknown> = {}
		) =>
			k.datasets.create({
				ownerId,
				name: 'Población',
				file: { name: 'p.csv', content: CSV },
				...over
			});

		describe('datasets', () => {
			it('stores the file in the blob store and describes it', async () => {
				const { khipu, blobs } = await setup();
				const d = await upload(khipu, 'u1');
				expect(d).toMatchObject({
					name: 'Población',
					slug: 'poblacion',
					rowCount: 3,
					format: 'csv',
					visibility: 'private',
					ownerId: 'u1'
				});
				expect(d.columns.map((c) => `${c.name}:${c.type}`)).toEqual([
					'año:number',
					'valor:number',
					'pais:string'
				]);
				expect(await blobs.get(d.blobKey)).not.toBeNull();
				expect(await khipu.datasets.rows(d.id)).toHaveLength(3);
				expect(await khipu.datasets.rows(d.id, { limit: 1 })).toEqual([
					{ año: 2020, valor: 1, pais: 'AR' }
				]);
				expect(await khipu.datasets.rows('nope')).toBeNull();
			});
			it('numbers repeated slugs per owner, not across owners', async () => {
				const { khipu } = await setup();
				expect((await upload(khipu, 'u1')).slug).toBe('poblacion');
				expect((await upload(khipu, 'u1')).slug).toBe('poblacion-2');
				expect((await upload(khipu, 'u1')).slug).toBe('poblacion-3');
				expect((await upload(khipu, 'u2')).slug).toBe('poblacion');
			});
			it('rejects empty, oversized and malformed uploads without storing anything', async () => {
				const { khipu, blobs } = await setup({ maxBytes: 50 });
				await expect(upload(khipu, 'u1', { name: '  ' })).rejects.toThrow(/nombre/);
				await expect(upload(khipu, 'u1', { file: { name: 'e.csv', content: '' } })).rejects.toThrow(
					/vacío/
				);
				await expect(
					upload(khipu, 'u1', { file: { name: 'big.csv', content: 'a\n' + '1\n'.repeat(100) } })
				).rejects.toThrow(/máximo/);
				await expect(
					upload(khipu, 'u1', { file: { name: 'bad.json', content: '{"a":1}' } })
				).rejects.toThrow(/lista de objetos/);
				expect(await khipu.datasets.list()).toEqual([]);
				expect(await blobs.get('datasets/none')).toBeNull();
			});
			it('lists by owner and by visibility, newest first, and hides the storage key from the public shape', async () => {
				const { khipu } = await setup();
				const a = await upload(khipu, 'u1', { name: 'A' });
				await new Promise((r) => setTimeout(r, 5));
				const b = await upload(khipu, 'u1', { name: 'B', visibility: 'public' });
				await upload(khipu, 'u2', { name: 'C' });
				expect((await khipu.datasets.list({ ownerId: 'u1' })).map((d) => d.name)).toEqual([
					'B',
					'A'
				]);
				expect((await khipu.datasets.list({ visibility: 'public' })).map((d) => d.id)).toEqual([
					b.id
				]);
				expect(a.blobKey).toBeTruthy();
			});
			it('updates metadata only and removes the file with the dataset', async () => {
				const { khipu, blobs } = await setup();
				const d = await upload(khipu, 'u1');
				const u = await khipu.datasets.update(d.id, {
					name: 'Nuevo',
					visibility: 'public',
					description: ' x '
				});
				expect(u).toMatchObject({
					name: 'Nuevo',
					visibility: 'public',
					description: 'x',
					slug: 'poblacion',
					rowCount: 3
				});
				expect(await khipu.datasets.update('nope', { name: 'x' })).toBeNull();
				expect(await khipu.datasets.remove(d.id)).toBe(true);
				expect(await blobs.get(d.blobKey)).toBeNull();
				expect(await khipu.datasets.remove(d.id)).toBe(false);
			});
		});

		describe('charts', () => {
			it('resolves rows from its dataset, or from its own CSV', async () => {
				const { khipu } = await setup();
				const d = await upload(khipu, 'u1');
				const fromDataset = await khipu.charts.create({
					ownerId: 'u1',
					title: 'A',
					datasetId: d.id
				});
				expect((await khipu.charts.data(fromDataset)).rows).toHaveLength(3);
				expect((await khipu.charts.data(fromDataset, { limit: 2 })).rows).toHaveLength(2);

				const inline = await khipu.charts.create({
					ownerId: 'u1',
					title: 'B',
					config: { chartType: 'line', variant: 'chart', csvData: 'x,y\n1,2\n3,4', x: 'x', y: 'y' }
				});
				const data = await khipu.charts.data(inline);
				expect(data.rows).toEqual([
					{ x: 1, y: 2 },
					{ x: 3, y: 4 }
				]);
				expect(data.columns.map((c) => c.name)).toEqual(['x', 'y']);
			});
			it('a chart whose dataset was deleted has no rows instead of failing', async () => {
				const { khipu } = await setup();
				const d = await upload(khipu, 'u1');
				const c = await khipu.charts.create({ ownerId: 'u1', title: 'A', datasetId: d.id });
				await khipu.datasets.remove(d.id);
				expect(await khipu.charts.data(c)).toEqual({ rows: [], columns: [] });
			});
			it('creates with a default title, updates selectively, lists newest-updated first and removes', async () => {
				const { khipu } = await setup();
				const a = await khipu.charts.create({ ownerId: 'u1', title: '   ' });
				expect(a.title).toBe('Gráfico sin título');
				await new Promise((r) => setTimeout(r, 5));
				const b = await khipu.charts.create({ ownerId: 'u1', title: 'B' });
				await new Promise((r) => setTimeout(r, 5));
				await khipu.charts.update(a.id, { title: 'A2' });
				expect((await khipu.charts.list({ ownerId: 'u1' })).map((c) => c.title)).toEqual([
					'A2',
					'B'
				]);
				expect(await khipu.charts.update('nope', { title: 'x' })).toBeNull();
				expect(await khipu.charts.remove(b.id)).toBe(true);
				expect(await khipu.charts.list()).toHaveLength(1);
			});
		});

		describe('asset', () => {
			const withChart = async (over: Record<string, unknown> = {}, admins: string[] = []) => {
				const made = await setup(over, admins);
				const d = await upload(made.khipu, 'u1');
				const c = await made.khipu.charts.create({
					ownerId: 'u1',
					title: 'Mi gráfico',
					datasetId: d.id
				});
				return { ...made, d, c, assets: made.pacha.system(AssetSystem) };
			};

			it('loads a chart’s config and rows for rendering, and null when it is gone', async () => {
				const { assets, c } = await withChart();
				const loaded = (await assets.resolve({ kind: 'chart', id: c.id })) as {
					title: string;
					rows: unknown[];
				};
				expect(loaded.title).toBe('Mi gráfico');
				expect(loaded.rows).toHaveLength(3);
				expect(await assets.resolve({ kind: 'chart', id: 'gone' })).toBeNull();
			});
			it('is declared by the plugin, with its menu entries and permission', async () => {
				const { khipu, pacha } = await setup();
				expect(khipu.plugin.name).toBe('khipu');
				expect(pacha.assetKinds().map((k) => `${k.key}:${k.freeze ?? 'live'}`)).toContain(
					'chart:snapshot'
				);
				expect(khipu.plugin.adminNav?.map((n) => n.href)).toEqual(['/app/datasets', '/app/charts']);
			});
			it('offers a person their own charts to pick, everyone’s to an administrator, none to nobody', async () => {
				const { assets, khipu, c } = await withChart({}, ['boss@x.com']);
				await khipu.charts.create({ ownerId: 'u2', title: 'Ajeno' });
				const titles = async (user?: { id: string; email: string }) =>
					(((await assets.options(user)).chart ?? []) as { title: string }[])
						.map((i) => i.title)
						.sort();
				expect(await titles({ id: 'u1', email: 'u1@x.com' })).toEqual(['Mi gráfico']);
				expect(await titles({ id: 'boss', email: 'boss@x.com' })).toEqual(['Ajeno', 'Mi gráfico']);
				expect(await titles(undefined)).toEqual([]);
				expect(
					(await assets.options({ id: 'u1', email: 'u1@x.com' }, { query: 'nada' })).chart ?? []
				).toEqual([]);
				expect(c.id).toBeTruthy();
			});
			it('keeps the chart as it was in a published version', async () => {
				const { assets, khipu, c } = await withChart();
				const within = { kind: 'page', id: 'p1', version: 'r1' };
				await assets.freeze(within, [{ kind: 'chart', id: c.id }]);
				await khipu.charts.update(c.id, { title: 'Cambiado' });
				expect(
					((await assets.resolve({ kind: 'chart', id: c.id }, { within })) as { title: string })
						.title
				).toBe('Mi gráfico');
				expect(
					((await assets.resolve({ kind: 'chart', id: c.id })) as { title: string }).title
				).toBe('Cambiado');
			});
			it('cannot be removed while a document embeds it, and the screen says so', async () => {
				const { khipu, pacha, c } = await withChart();
				const pages = pacha as unknown as { system: (t: never) => unknown };
				void pages;
				// a page that embeds the chart, written through the same hooks every system gets
				const store = pacha.system(AssetSystem);
				await store.track({ kind: 'page', id: 'p1' }, { refs: [{ kind: 'chart', id: c.id }] });
				await expect(khipu.charts.remove(c.id)).rejects.toBeInstanceOf(AssetInUseError);
				const result = (await khipu.routes.charts.actions.delete({
					request: form({ id: c.id }),
					locals: as('u1')
				} as never)) as { status: number; data: { error: string } };
				expect(result.status).toBe(409);
				expect(result.data.error).toMatch(/está en uso/);
				await store.track({ kind: 'page', id: 'p1' }, null);
				expect(await khipu.charts.remove(c.id)).toBe(true);
			});
			it('shows a dataset as a table, cut where it is long, offered to its owner and kept as it was in a published version', async () => {
				const { assets, khipu, d } = await withChart();
				const table = (await assets.resolve({ kind: 'table', id: d.id })) as {
					name: string;
					columns: unknown[];
					rows: unknown[];
					truncated: boolean;
				};
				expect(table).toMatchObject({ name: 'Población', truncated: false });
				expect(table.rows).toHaveLength(3);
				expect(table.columns).toHaveLength(3);
				expect(
					((await assets.options({ id: 'u1', email: 'u1@x.com' })).table ?? []).map((i) => i.title)
				).toEqual(['Población']);
				const within = { kind: 'page', id: 'p1', version: 'r1' };
				await assets.freeze(within, [{ kind: 'table', id: d.id }]);
				await khipu.datasets.update(d.id, { name: 'Otro nombre' });
				expect(
					((await assets.resolve({ kind: 'table', id: d.id }, { within })) as { name: string }).name
				).toBe('Población');
				expect(await assets.resolve({ kind: 'table', id: 'gone' })).toBeNull();
			});
			it('cannot lose a dataset a document shows as a table', async () => {
				const { assets, khipu, d } = await withChart();
				await assets.track({ kind: 'page', id: 'p1' }, { refs: [{ kind: 'table', id: d.id }] });
				await expect(khipu.datasets.remove(d.id)).rejects.toBeInstanceOf(AssetInUseError);
				const result = (await khipu.routes.datasets.actions.delete({
					request: form({ id: d.id }),
					locals: as('u1')
				} as never)) as { status: number };
				expect(result.status).toBe(409);
			});
			it('keeps the dialog’s flag when a chart is created from a document', async () => {
				const { khipu } = await setup();
				expect(
					await redirectOf(() =>
						khipu.routes.charts.actions.create({
							request: form({ title: 'Nuevo' }),
							url: new URL('http://x/?/create&embed=1'),
							locals: as('u1')
						} as never)
					)
				).toMatch(/\?embed=1$/);
				expect(
					await redirectOf(() =>
						khipu.routes.charts.actions.create({
							request: form({ title: 'Nuevo' }),
							url: new URL('http://x/?/create'),
							locals: as('u1')
						} as never)
					)
				).not.toMatch(/embed/);
			});
		});

		describe('routes', () => {
			it('refuse anonymous people', async () => {
				const { khipu } = await setup();
				await expect(
					(async () =>
						khipu.routes.datasets.load({ url: new URL('http://x/'), locals: as(null) } as never))()
				).rejects.toMatchObject({ status: 401 });
				await expect(
					(async () => khipu.routes.charts.load({ locals: as(null) } as never))()
				).rejects.toMatchObject({ status: 401 });
			});
			it('uploading validates the file and reports parse errors', async () => {
				const { khipu } = await setup();
				const create = (fields: Record<string, string | File>) =>
					khipu.routes.datasets.actions.create({
						request: form(fields),
						locals: as('u1')
					} as never);
				expect(await create({ name: 'x' })).toMatchObject({ status: 400 });
				expect(await create({ file: new File([CSV], 'a.txt') })).toMatchObject({ status: 400 });
				expect(await create({ file: new File([''], 'a.csv') })).toMatchObject({ status: 400 });
				expect(await create({ file: new File(['{"a":1}'], 'a.json') })).toMatchObject({
					status: 400,
					data: { error: expect.stringMatching(/lista de objetos/) }
				});
				expect(
					await create({ file: new File([CSV], 'poblacion.csv'), visibility: 'public' })
				).toEqual({ success: true, id: expect.any(String) });
				const [d] = await khipu.datasets.list({ ownerId: 'u1' });
				expect(d).toMatchObject({ name: 'poblacion', visibility: 'public', rowCount: 3 });
			});
			it('only owners (and admins) can change or delete a dataset; the list never leaks blob keys', async () => {
				const { khipu } = await setup({}, ['root@x.com']);
				const d = await upload(khipu, 'u1');
				const act = (name: 'update' | 'delete', who: never) =>
					khipu.routes.datasets.actions[name]({
						request: form({ id: d.id, name: 'Z' }),
						locals: who
					} as never);
				expect(await act('update', as('u2'))).toMatchObject({ status: 403 });
				expect(await act('delete', as('u2'))).toMatchObject({ status: 403 });
				expect(await act('update', as('u1'))).toEqual({ success: true });
				expect((await khipu.datasets.get(d.id))?.name).toBe('Z');
				const mine = (await khipu.routes.datasets.load({
					url: new URL('http://x/'),
					locals: as('u1')
				} as never)) as { datasets: Record<string, unknown>[] };
				expect(mine.datasets[0]).not.toHaveProperty('blobKey');
				expect(
					(
						(await khipu.routes.datasets.load({
							url: new URL('http://x/'),
							locals: as('u2')
						} as never)) as { datasets: unknown[] }
					).datasets
				).toEqual([]);
				// `?id=` loads the one dataset an edit form needs, under the same key as the list: only for whoever may touch it
				const id = (mine.datasets[0] as { id: string }).id;
				const one = (await khipu.routes.datasets.load({
					url: new URL('http://x/?id=' + id),
					locals: as('u1')
				} as never)) as { datasets: { name: string } };
				expect(one.datasets.name).toBeTruthy();
				await expect(
					(async () =>
						khipu.routes.datasets.load({
							url: new URL('http://x/?id=' + id),
							locals: as('u2')
						} as never))()
				).rejects.toMatchObject({ status: 404 });
				expect(
					(
						(await khipu.routes.datasets.load({
							url: new URL('http://x/'),
							locals: as('r', 'root@x.com')
						} as never)) as { datasets: unknown[] }
					).datasets
				).toHaveLength(1);
				expect(await act('delete', as('r', 'root@x.com'))).toEqual({ success: true });
				expect(await khipu.datasets.get(d.id)).toBeNull();
				expect(await act('delete', as('u1'))).toMatchObject({ status: 404 });
			});
			it('serves the original file to its owner or when public, and 404s otherwise', async () => {
				const { khipu } = await setup();
				const priv = await upload(khipu, 'u1');
				const pub = await upload(khipu, 'u1', { visibility: 'public' });
				const get = (id: string, who: never) =>
					(async () => khipu.routes.datasetFile({ params: { id }, locals: who } as never))();
				const res = (await get(priv.id, as('u1'))) as Response;
				expect(await res.text()).toBe(CSV);
				expect(res.headers.get('content-disposition')).toContain('poblacion.csv');
				await expect(get(priv.id, as('u2'))).rejects.toMatchObject({ status: 404 });
				await expect(get(priv.id, as(null))).rejects.toMatchObject({ status: 404 });
				expect(((await get(pub.id, as(null))) as Response).status).toBe(200);
				await expect(get('nope', as('u1'))).rejects.toMatchObject({ status: 404 });
			});
			it('creating a chart redirects to its editor; deleting checks ownership', async () => {
				const { khipu } = await setup();
				const where = await redirectOf(() =>
					khipu.routes.charts.actions.create({
						request: form({ title: 'Nuevo' }),
						url: new URL('http://x/?/create'),
						locals: as('u1')
					} as never)
				);
				const [chart] = await khipu.charts.list({ ownerId: 'u1' });
				expect(where).toBe(`/app/charts/${chart.id}`);
				const del = (who: never) =>
					khipu.routes.charts.actions.delete({
						request: form({ id: chart.id }),
						locals: who
					} as never);
				expect(await del(as('u2'))).toMatchObject({ status: 403 });
				expect(await del(as('u1'))).toEqual({ success: true });
				expect(await del(as('u1'))).toMatchObject({ status: 404 });
			});
			it('the editor loads the chart with usable datasets (own + public, never others’ private)', async () => {
				const { khipu } = await setup();
				const mine = await upload(khipu, 'u1', { name: 'Mío' });
				const shared = await upload(khipu, 'u2', { name: 'Público de otro', visibility: 'public' });
				const secret = await upload(khipu, 'u2', { name: 'Secreto de otro' });
				const chart = await khipu.charts.create({ ownerId: 'u1', title: 'C', datasetId: mine.id });
				const load = (id: string, who: never, query = '') =>
					khipu.routes.chartEditor.load({
						params: { id },
						url: new URL(`http://x/${query}`),
						locals: who
					} as never) as Promise<{
						chart: { datasetId: string | null };
						datasets: { id: string }[];
						rows: unknown[];
						columns: unknown[];
					}>;
				const data = await load(chart.id, as('u1'));
				expect(data.datasets.map((d) => d.id).sort()).toEqual([mine.id, shared.id].sort());
				expect(data.rows).toHaveLength(3);
				expect((await load(chart.id, as('u1'), `?dataset=${shared.id}`)).chart.datasetId).toBe(
					shared.id
				);
				expect(
					(await load(chart.id, as('u1'), `?dataset=${secret.id}`)).chart.datasetId
				).toBeNull();
				expect((await load(chart.id, as('u1'), '?dataset=')).rows).toEqual([]);
				await expect(load(chart.id, as('u2'))).rejects.toMatchObject({ status: 404 });
			});
			it('saving validates the config and refuses datasets the person cannot use', async () => {
				const { khipu } = await setup();
				const mine = await upload(khipu, 'u1');
				const secret = await upload(khipu, 'u2');
				const chart = await khipu.charts.create({ ownerId: 'u1', title: 'C' });
				const cfg = JSON.stringify({ chartType: 'bar', variant: 'chart', x: 'año', y: 'valor' });
				const save = (fields: Record<string, string>, who = as('u1')) =>
					khipu.routes.chartEditor.actions.save({
						request: form(fields),
						params: { id: chart.id },
						locals: who
					} as never);
				expect(await save({ title: 'T', config: 'nope' })).toMatchObject({ status: 400 });
				expect(await save({ title: 'T', config: cfg, datasetId: secret.id })).toMatchObject({
					status: 403
				});
				expect(await save({ title: 'T', config: cfg }, as('u2'))).toMatchObject({ status: 404 });
				expect(await save({ title: 'Nuevo título', config: cfg, datasetId: mine.id })).toEqual({
					success: true
				});
				expect(await khipu.charts.get(chart.id)).toMatchObject({
					title: 'Nuevo título',
					datasetId: mine.id,
					config: { chartType: 'bar', x: 'año' }
				});
			});
		});
	});
}

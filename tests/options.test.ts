import { MemoryBlobStore } from '@pacha-cms/core/blobs/memory';
import { memoryCollections } from '@pacha-cms/core/collections/memory';
import { describe, expect, it } from 'vitest';
import { createPacha } from '@pacha-cms/core';
import { people } from './people.js';
import { ChartSystem, createKhipu, DatasetSystem } from '../src/lib/server/index.js';

const create = (options: unknown) => createKhipu(options as never);

describe('createKhipu options', () => {
	it('needs nothing itself: createPacha says what storage is missing and where to pass it', () => {
		expect(() =>
			createPacha({ plugins: [people(), createKhipu().plugin], blobs: new MemoryBlobStore() })
		).toThrow(/System "khipu.datasets" needs collections and none were given.*"khipu"/);
		expect(() =>
			createPacha({ plugins: [people(), createKhipu().plugin], collections: memoryCollections() })
		).toThrow(/System "khipu.datasets" needs a blob store and none was given/);
	});

	it("needs someone who knows about people, because seeing everyone's data is a permission", () => {
		expect(() =>
			createPacha({
				plugins: [createKhipu()],
				collections: memoryCollections(),
				blobs: new MemoryBlobStore()
			})
		).toThrow(/Plugin "khipu" needs the system "pacha.authorizer"/);
	});

	it('declares the permission that lets someone see and edit everything', () => {
		const pacha = createPacha({
			plugins: [people(), createKhipu()],
			collections: memoryCollections(),
			blobs: new MemoryBlobStore()
		});
		expect(pacha.permissions().map((p) => p.key)).toEqual([
			'khipu.datasets.write',
			'khipu.datasets.admin',
			'khipu.charts.write',
			'khipu.charts.admin'
		]);
	});

	it('takes storage from createPacha, from the plugin, or per system', () => {
		const [fromPacha, fromPlugin, fromSystem] = [
			memoryCollections(),
			memoryCollections(),
			memoryCollections()
		];
		const blobs = new MemoryBlobStore();
		const used = (collections: ReturnType<typeof memoryCollections>) => {
			const names: string[] = [];
			const spy = ((name: string, options: never) => (
				names.push(name),
				collections(name, options)
			)) as typeof collections;
			return { spy, names };
		};
		const a = used(fromPacha);
		createPacha({ plugins: [people(), createKhipu().plugin], collections: a.spy, blobs });
		// Assets keep what links them (who embeds which chart) in pacha's own collections, not in khipu's.
		expect(a.names.sort()).toEqual([
			'khipu_charts',
			'khipu_datasets',
			'pacha_asset_links',
			'pacha_asset_snapshots'
		]);

		const b = used(fromPlugin);
		const c = used(fromPacha);
		createPacha({
			plugins: [people(), createKhipu({ collections: b.spy }).plugin],
			collections: c.spy,
			blobs
		});
		expect(b.names.sort()).toEqual(['khipu_charts', 'khipu_datasets']);
		expect(c.names.sort()).toEqual(['pacha_asset_links', 'pacha_asset_snapshots']);

		const d = used(fromSystem);
		const e = used(fromPlugin);
		createPacha({
			plugins: [
				people(),
				createKhipu({ collections: e.spy, storage: { charts: { collections: d.spy } } }).plugin
			],
			blobs,
			collections: memoryCollections()
		});
		expect(d.names).toEqual(['khipu_charts']);
		expect(e.names).toEqual(['khipu_datasets']);
	});

	it('provides its systems under typed names, reachable from pacha and from the plugin object', () => {
		const khipu = createKhipu();
		expect(() => khipu.datasets).toThrow(/khipu: it has not been composed yet/);
		const pacha = createPacha({
			plugins: [people(), khipu.plugin],
			collections: memoryCollections(),
			blobs: new MemoryBlobStore()
		});
		expect(pacha.systems().map((s) => s.name)).toEqual([
			'pacha.authorizer',
			'khipu.datasets',
			'khipu.charts',
			'pacha.assets'
		]);
		expect(khipu.datasets).toBe(pacha.system(DatasetSystem));
		expect(khipu.charts).toBe(pacha.system(ChartSystem));
		expect(khipu.routes).toBe(khipu.routes); // built once, not a system
	});

	it('suggests the right name for a typo', () => {
		expect(() =>
			create({ collections: memoryCollections(), blobs: new MemoryBlobStore(), maxByte: 1 })
		).toThrow(/unknown option "maxByte"\. Did you mean "maxBytes"\?/);
	});

	it('accepts the minimal valid config', () => {
		expect(() => createKhipu()).not.toThrow();
		expect(() =>
			createKhipu({ collections: memoryCollections(), blobs: new MemoryBlobStore() })
		).not.toThrow();
	});
});

describe('createKhipu nested options', () => {
	const base = () => ({ collections: memoryCollections(), blobs: new MemoryBlobStore() });

	it('catches a typo inside paths, with the full path', () => {
		expect(() => create({ ...base(), paths: { dataset: '/d' } })).toThrow(
			/unknown option "paths\.dataset"\. Did you mean "paths\.datasets"\?/
		);
	});

	it('catches a typo inside storage', () => {
		expect(() => create({ storage: { chart: {} } })).toThrow(
			/unknown option "storage\.chart"\. Did you mean "storage\.charts"\?/
		);
		expect(() => create({ storage: { charts: { collection: memoryCollections() } } })).toThrow(
			/unknown option "storage\.charts\.collection"\. Did you mean "storage\.charts\.collections"\?/
		);
	});

	it('accepts valid paths', () => {
		expect(() =>
			create({ ...base(), paths: { datasets: '/d', charts: '/c', chartEditor: '/c' } })
		).not.toThrow();
	});
});

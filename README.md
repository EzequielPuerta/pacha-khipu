<p align="center"><img src="assets/logo.png" alt="@pacha-cms/khipu" width="200" /></p>

# @pacha-cms/khipu

[![npm](https://img.shields.io/npm/v/@pacha-cms/khipu?label=npm&logo=npm&logoColor=white)](https://www.npmjs.com/package/@pacha-cms/khipu)
[![GitHub release (latest by date)](https://img.shields.io/github/v/release/EzequielPuerta/pacha-khipu?label=Latest%20Release&display_name=tag&logo=github&logoColor=white)](https://github.com/EzequielPuerta/pacha-khipu/releases/latest)
![GitHub License](https://img.shields.io/github/license/EzequielPuerta/pacha-khipu?label=License&logo=github&logoColor=white)
[![CI](https://img.shields.io/github/actions/workflow/status/EzequielPuerta/pacha-khipu/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/EzequielPuerta/pacha-khipu/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/EzequielPuerta/pacha-khipu/codeql.yml?branch=main&label=CodeQL&logo=github&logoColor=white)](https://github.com/EzequielPuerta/pacha-khipu/actions/workflows/codeql.yml)

Datasets and charts for [pacha](https://github.com/EzequielPuerta/pacha). Upload tables (CSV or JSON), build charts as serializable data and embed them in documents.

- **Datasets:** the file goes to a `BlobStore`; its description (inferred columns, rows, owner, visibility) to a pacha `Collection`, with a schema of its own (real columns on SQL databases).
- **Charts:** a JSON configuration (the same one scrollyboard uses) plus the dataset the rows come from. They are drawn with [`@fundar/data-chart-telling`](https://www.npmjs.com/package/@fundar/data-chart-telling).
- **Full editor:** type, column mapping, segments, markers, axes, styles, legend and facets, with a live preview.
- **Two assets** that documents (or any other asset that composes content) can embed (see [assets](https://github.com/EzequielPuerta/pacha/blob/main/docs/concepts.md#assets-reusable-things-other-assets-embed)): a `chart`, and a `table` (a dataset shown as rows). A document stores only the id; a published version keeps the chart or table as it was when it was published, so editing one later does not rewrite what readers saw.
- **Permissions:** everyone sees and edits their own; public datasets can be used by anyone in their charts.

## Install

```bash
pnpm add @pacha-cms/core @pacha-cms/khipu
```

## Usage

```ts
// src/lib/server/pacha.ts
import { createKhipu } from '@pacha-cms/khipu';
import { FsBlobStore } from '@pacha-cms/core/blobs/filesystem';
import { mongooseCollections } from '@pacha-cms/adapter-mongoose';

export const khipu = createKhipu({
	maxBytes: 20 * 1024 * 1024
});

// khipu asks `collections` for khipu_datasets and khipu_charts, with its own schemas
export const pacha = createPacha({
	plugins: [khipu],
	collections: mongooseCollections(mongoose),
	blobs: new FsBlobStore('./storage')    // or your S3, by implementing BlobStore
});
```

```ts
// one-line routes
export const { load, actions } = khipu.routes.datasets;      // /app/datasets
export const { load, actions } = khipu.routes.charts;        // /app/charts
export const { load, actions } = khipu.routes.chartEditor;   // /app/charts/[id]
export const GET = khipu.routes.datasetFile;                 // /api/datasets/[id]/file
```

```svelte
<DatasetsAdmin {data} {form} />       <!-- import … from '@pacha-cms/khipu/client' -->
<ChartsAdmin {data} {form} />         <!-- the list, create, rename and delete screens are viracocha's `GenericCRUD` -->
<ChartEditorScreen {data} {form} />   <!-- the editor is khipu's own screen -->
<ChartView config={chart.config} rows={rows} />
```

The two admin screens are built with [viracocha](https://github.com/EzequielPuerta/viracocha)'s `GenericCRUD`, so they look and behave like every other list in your app. Their columns and fields are metadata you can change: `datasetMetadata()` and `chartMetadata()` return it, and `<DatasetsAdmin meta={{ ...datasetMetadata(), extra }} />` shows your own. The chart editor is not a CRUD: a row's action opens it.

## Options

`createKhipu(options)` requires nothing: storage comes from `createPacha({ collections, blobs })`, and everything else has a default.

| Option | Required | Default | What it does |
|---|---|---|---|
| `collections` | | pacha's | Give it only to make khipu use another database than the rest: a `CollectionFactory` (`memoryCollections()`, `sqliteCollections(db)`, `mongooseCollections(mongoose)`…). Khipu asks it for `khipu_datasets` and `khipu_charts`, with its own schemas. |
| `names` | | none | The real names of the collections, instead of `khipu_datasets` and `khipu_charts`: `{ khipu_charts: 'charts' }`, or a function such as `(name) => name.replace(/^khipu_/, '')`. |
| `blobs` | | pacha's | Where uploaded files live, when not pacha's: a `BlobStore`, for example `new FsBlobStore('./storage')`. |
| `storage` | | none | `{ datasets, charts }`, each `{ collections?, blobs?, names? }`: a different place for one system. |
| `maxBytes` | | 10 MB | Largest accepted upload, in bytes. |
| `blobPrefix` | | `datasets` | Key prefix inside the blob store. |
| `paths` | | `/app/datasets`, `/app/charts` | `{ datasets, charts, chartEditor }`: where khipu's pages live in your app. |
| `previewRows` | | 2000 | Rows loaded for the editor preview. |

Your editor autocompletes these options and shows each one's documentation. A mistake gets a message that says how to fix it, even without TypeScript: a missing required option names what to pass, and a misspelled one suggests the right name (`unknown option "role". Did you mean "roles"?`). Nested options are checked too, with the full path (`unknown option "cookie.sameSte". Did you mean "cookie.sameSite"?`).

## Notes

- Seeing and editing **everyone's** datasets and charts needs the permissions `khipu.datasets.admin` and `khipu.charts.admin`: give them to a role in the roles screen (superusers have it already). The plugin that knows about people answers (chakana), so khipu requires pacha's `AuthorizerSystem` and pacha refuses to start without one.
- Embedding a chart or a table in a document publishes its data along with the document (a table, its first 200 rows).
- A chart or dataset that a document embeds cannot be deleted: the screens say which, and it can be deleted once nobody embeds it.
- To publish a chart at an address from its own editor, give `ChartEditorScreen` a `panels` snippet and put [@pacha-cms/chasqui](https://github.com/EzequielPuerta/pacha-chasqui)'s `PublishPanel` in it. A chart or table with an address cannot be deleted.
- In the browser, `chartAsset()` and `tableAsset()` (from `@pacha-cms/khipu/client`) say how each looks and where to create one without leaving the document: pass them to the editor and the renderer of `@pacha-cms/harawi` (`assets={[chartAsset(), tableAsset()]}`). Their creation pages (`/app/charts`, `/app/datasets`) work as they are inside the editor's dialog when opened with `?embed=1`; hide your layout's sidebar there if you want it clean.
- Khipu provides two systems, reachable with `pacha.system(token)` (or through the getters of what `createKhipu` returns, once `createPacha` has composed it): `DatasetSystem` (`khipu.datasets`), and `ChartSystem` (`khipu.charts`); `khipu.routes` holds the ready-made `load` and `actions` of its screens, which store nothing and so are not a system. Replacing a system is your responsibility.
- The chart editor's labels are still in English (they come from scrollyboard).

## Languages

khipu speaks Spanish and English, in the language of each request, and an app can change any text or add a language. Every text it has, by key and in each language, is listed in [docs/messages.md](docs/messages.md); see [internationalization](https://github.com/EzequielPuerta/pacha/blob/main/docs/i18n.md).

## License

MIT © Ezequiel Puerta

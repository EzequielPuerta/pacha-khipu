# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-22

### Fixed

- **The upload form of datasets only takes `.csv` and `.json` files**, and the server rejects any other extension. The optional peer `viracocha` is now `^2.1.0`, and the form also drops the avatar circle it showed above the file input.

### Changed

- **Breaking:** charts are drawn with `@fundar/data-chart-telling` 1.x; the peer dependency is now `^1.20.0`. Saved charts keep their format and need no migration.

### Removed

- **Breaking:** `mapMarkers`. Use `buildChartProps`, which returns the markers already in the library's shape.
- The `dx` and `dy` value-label fields of the editor: the library no longer offsets value labels.

## [0.1.0] - 2026-12-21

### Added

- **Datasets and charts:** upload tables, build serializable charts and embed them in documents, with the chart editor's technical labels translated.
- **The root entry is the server** (`@pacha-cms/khipu`) and `@pacha-cms/khipu/client` is the browser. Texts come in Spanish and English; every key is listed in `docs/messages.md`.

# khipu: messages

<!-- Generated from the plugin's messages by `pnpm docs:messages`. Do not edit: change the messages, and run it again. A test fails while this file is out of date. -->

Everything khipu says to people, in es, en. There are 226 messages. Each key starts with the plugin's name, so it is clear where a text comes from.

## Change a text

Give the app's own words in `createPacha({ messages })`, by language and full key. It wins over what the plugin ships:

```ts
createPacha({
  plugins: [/* … */],
  messages: { en: { 'khipu.nav.datasets': 'My own text' } }
});
```

## Add a language

Give `messages` the language and whatever you have of the keys below. What you leave out is shown in the default language, and `pacha.missingMessages('pt')` lists what is left. See [internationalization](https://github.com/EzequielPuerta/pacha/blob/main/docs/i18n.md).

A message that takes values is a function: write yours with the same arguments, in the order they are listed.

## nav

| Key | es | en |
| --- | --- | --- |
| `khipu.nav.datasets` | `Datasets` | `Datasets` |
| `khipu.nav.charts` | `Gráficos` | `Charts` |

## permissions

| Key | es | en |
| --- | --- | --- |
| `khipu.permissions.writeDatasets` | `Subir datasets` | `Upload datasets` |
| `khipu.permissions.adminDatasets` | `Ver y editar los datasets de todos` | `See and edit everyone’s datasets` |
| `khipu.permissions.writeCharts` | `Crear gráficos` | `Create charts` |
| `khipu.permissions.adminCharts` | `Ver y editar los gráficos de todos` | `See and edit everyone’s charts` |

## kinds

| Key | es | en |
| --- | --- | --- |
| `khipu.kinds.chart` | `Gráfico` | `Chart` |
| `khipu.kinds.table` | `Tabla` | `Table` |
| `khipu.kinds.table.rows` | `` (count) => `${count} filas` `` | `` (count) => `${count} rows` `` |

## defaults

| Key | es | en |
| --- | --- | --- |
| `khipu.defaults.chartTitle` | `Gráfico sin título` | `Untitled chart` |

## errors

| Key | es | en |
| --- | --- | --- |
| `khipu.errors.notAuthenticated` | `No autenticado` | `Not authenticated` |
| `khipu.errors.notFound` | `No encontrado` | `Not found` |
| `khipu.errors.notYours` | `No es tuyo.` | `That is not yours.` |
| `khipu.errors.chartMissing` | `El gráfico no existe.` | `The chart does not exist.` |
| `khipu.errors.chartNotFound` | `Gráfico no encontrado` | `Chart not found` |
| `khipu.errors.chartConfigInvalid` | `La configuración del gráfico no es válida.` | `The chart configuration is not valid.` |
| `khipu.errors.datasetMissing` | `El dataset no existe.` | `The dataset does not exist.` |
| `khipu.errors.datasetNotAllowed` | `No podés usar ese dataset.` | `You cannot use that dataset.` |
| `khipu.errors.chooseFile` | `Elegí un archivo CSV o JSON.` | `Choose a CSV or JSON file.` |
| `khipu.errors.inUse` | `` (name, count) => `«${name}» está en uso (${count === 1 ? "en un lugar" : `en ${count} lugares`}, como un documento o una dirección publicada): sacalo de ahí antes de borrarlo.` `` | `` (name, count) => `“${name}” is in use (in ${count === 1 ? "one place" : `${count} places`}, such as a document or a published address): take it out of there before deleting it.` `` |

## table

| Key | es | en |
| --- | --- | --- |
| `khipu.table.nameRequired` | `Poné un nombre para el dataset.` | `Give the dataset a name.` |
| `khipu.table.emptyFile` | `El archivo está vacío.` | `The file is empty.` |
| `khipu.table.fileTooBig` | `` (megabytes) => `El archivo supera el máximo de ${megabytes} MB.` `` | `` (megabytes) => `The file is larger than the ${megabytes} MB limit.` `` |
| `khipu.table.csvMalformed` | `` (row, detail) => `El CSV está mal formado (fila ${row}): ${detail}` `` | `` (row, detail) => `The CSV is malformed (row ${row}): ${detail}` `` |
| `khipu.table.jsonInvalid` | `El archivo JSON no es válido.` | `The JSON file is not valid.` |
| `khipu.table.jsonNotRows` | `El JSON debe ser una lista de objetos, uno por fila.` | `The JSON must be a list of objects, one per row.` |
| `khipu.table.noRows` | `El archivo no tiene filas.` | `The file has no rows.` |
| `khipu.table.noColumns` | `El archivo no tiene columnas.` | `The file has no columns.` |

## ui

| Key | es | en |
| --- | --- | --- |
| `khipu.ui.datasets.labelOne` | `Dataset` | `Dataset` |
| `khipu.ui.datasets.labelMany` | `Datasets` | `Datasets` |
| `khipu.ui.download` | `Descargar` | `Download` |
| `khipu.ui.delete` | `Eliminar` | `Delete` |
| `khipu.ui.charts.labelOne` | `Gráfico` | `Chart` |
| `khipu.ui.charts.labelMany` | `Gráficos` | `Charts` |
| `khipu.ui.openEditor` | `Abrir el editor` | `Open the editor` |

## columns

| Key | es | en |
| --- | --- | --- |
| `khipu.columns.file` | `Archivo (CSV o JSON)` | `File (CSV or JSON)` |
| `khipu.columns.name` | `Nombre` | `Name` |
| `khipu.columns.namePlaceholder` | `Por defecto, el del archivo` | `By default, the file’s name` |
| `khipu.columns.description` | `Descripción` | `Description` |
| `khipu.columns.visibility` | `Visibilidad` | `Visibility` |
| `khipu.columns.private` | `Privado` | `Private` |
| `khipu.columns.public` | `Público` | `Public` |
| `khipu.columns.rows` | `Filas` | `Rows` |
| `khipu.columns.columns` | `Columnas` | `Columns` |
| `khipu.columns.size` | `Tamaño` | `Size` |
| `khipu.columns.updated` | `Actualizado` | `Updated` |
| `khipu.columns.title` | `Título` | `Title` |
| `khipu.columns.type` | `Tipo` | `Type` |
| `khipu.columns.data` | `Datos` | `Data` |
| `khipu.columns.dataset` | `dataset` | `dataset` |
| `khipu.columns.ownCsv` | `CSV propio` | `own CSV` |

## view

| Key | es | en |
| --- | --- | --- |
| `khipu.view.noData` | `No hay datos para dibujar.` | `There is no data to draw.` |
| `khipu.view.chooseColumns` | `` (needsZ) => needsZ ? `Elegí las columnas X, Y y Z para dibujar el gráfico.` : `Elegí las columnas X e Y para dibujar el gráfico.` `` | `` (needsZ) => needsZ ? `Choose the X, Y and Z columns to draw the chart.` : `Choose the X and Y columns to draw the chart.` `` |
| `khipu.view.error` | `` (detail) => `Error en el gráfico: ${detail}` `` | `` (detail) => `Chart error: ${detail}` `` |
| `khipu.view.checkConfig` | `revisá la configuración` | `check the configuration` |
| `khipu.view.chartUnavailable` | `Este gráfico ya no está disponible.` | `This chart is no longer available.` |
| `khipu.view.tableUnavailable` | `Esta tabla ya no está disponible.` | `This table is no longer available.` |
| `khipu.view.firstRows` | `` (count) => `Se muestran las primeras ${count} filas.` `` | `` (count) => `Showing the first ${count} rows.` `` |

## screen

| Key | es | en |
| --- | --- | --- |
| `khipu.screen.back` | `← Gráficos` | `← Charts` |
| `khipu.screen.title` | `Título` | `Title` |
| `khipu.screen.saving` | `Guardando…` | `Saving…` |
| `khipu.screen.saveInsert` | `Guardar e insertar` | `Save and insert` |
| `khipu.screen.save` | `Guardar` | `Save` |
| `khipu.screen.saved` | `Guardado.` | `Saved.` |
| `khipu.screen.dataset` | `Dataset` | `Dataset` |
| `khipu.screen.uploadCsv` | `— Subir un CSV directamente —` | `— Upload a CSV directly —` |
| `khipu.screen.datasetOption` | `` (name, rows, isPublic) => `${name} (${rows} filas)${isPublic ? " · público" : ""}` `` | `` (name, rows, isPublic) => `${name} (${rows} rows)${isPublic ? " · public" : ""}` `` |
| `khipu.screen.chosenInfo` | `` (columns, rows) => `${columns} columnas · ${rows} filas. El gráfico usa siempre la versión actual del dataset.` `` | `` (columns, rows) => `${columns} columns · ${rows} rows. The chart always uses the current version of the dataset.` `` |

## editor

| Key | es | en |
| --- | --- | --- |
| `khipu.editor.tabs.data` | `Datos` | `Data` |
| `khipu.editor.tabs.general` | `General` | `General` |
| `khipu.editor.tabs.segments` | `Segmentos` | `Segments` |
| `khipu.editor.tabs.markers` | `Marcadores` | `Markers` |
| `khipu.editor.tabs.axes` | `Ejes` | `Axes` |
| `khipu.editor.tabs.styles` | `Estilos` | `Styles` |
| `khipu.editor.tabs.legend` | `Leyenda` | `Legend` |
| `khipu.editor.tabs.facet` | `Facetas` | `Facet` |
| `khipu.editor.preview` | `Vista previa` | `Preview` |
| `khipu.editor.csv.upload` | `Subir CSV` | `Upload CSV` |
| `khipu.editor.csv.summary` | `` (columns, rows) => `✓ ${columns} columnas · ${rows} filas` `` | `` (columns, rows) => `✓ ${columns} columns · ${rows} rows` `` |
| `khipu.editor.csv.hint` | `Subí un archivo CSV para ver acá sus columnas y filas.` | `Upload a CSV file to see its columns and rows here.` |
| `khipu.editor.color.variable` | `Usar una variable de color` | `Use a color variable` |
| `khipu.editor.color.custom` | `personalizado` | `custom` |
| `khipu.editor.styles.valueLabels` | `Etiquetas de valores` | `Value labels` |
| `khipu.editor.styles.showValues` | `Mostrar valores en las marcas` | `Show values on marks` |
| `khipu.editor.styles.anchor` | `ancla` | `anchor` |
| `khipu.editor.styles.colors` | `Colores` | `Colors` |
| `khipu.editor.styles.minRamp` | `rampa mínima` | `min ramp` |
| `khipu.editor.styles.maxRamp` | `rampa máxima` | `max ramp` |
| `khipu.editor.styles.leftSide` | `lado izquierdo` | `left side` |
| `khipu.editor.styles.rightSide` | `lado derecho` | `right side` |
| `khipu.editor.anchor.outside` | `afuera` | `outside` |
| `khipu.editor.anchor.start` | `inicio` | `start` |
| `khipu.editor.anchor.middle` | `medio` | `middle` |
| `khipu.editor.anchor.end` | `fin` | `end` |
| `khipu.editor.dynamics.facet` | `Facetas (múltiplos pequeños)` | `Facet (small multiples)` |
| `khipu.editor.dynamics.byColumn` | `por columna` | `by column` |
| `khipu.editor.dynamics.columns` | `columnas` | `columns` |
| `khipu.editor.dynamics.gap` | `separación` | `gap` |
| `khipu.editor.dynamics.timeline` | `Línea de tiempo (aparición animada)` | `Timeline (animated reveal)` |
| `khipu.editor.dynamics.accessor` | `columna de tiempo` | `accessor column` |
| `khipu.editor.dynamics.progress` | `progreso (0–1)` | `progress (0–1)` |
| `khipu.editor.dynamics.orientation` | `orientación` | `orientation` |
| `khipu.editor.dynamics.horizontal` | `horizontal` | `horizontal` |
| `khipu.editor.dynamics.vertical` | `vertical` | `vertical` |
| `khipu.editor.dynamics.filterMode` | `modo de filtro` | `filter mode` |
| `khipu.editor.dynamics.upTo` | `hasta` | `up to` |
| `khipu.editor.dynamics.exact` | `exacto` | `exact` |
| `khipu.editor.dynamics.scrubber` | `mostrar control` | `show scrubber` |
| `khipu.editor.dynamics.interpolate` | `interpolar` | `interpolate` |
| `khipu.editor.encoding.mode` | `Modo` | `Mode` |
| `khipu.editor.encoding.modeChart` | `Gráfico (título, leyenda, …)` | `Chart (title, legend, …)` |
| `khipu.editor.encoding.modePlot` | `Trazado (marcas mínimas)` | `Plot (minimal marks)` |
| `khipu.editor.encoding.chartType` | `Tipo de gráfico` | `Chart type` |
| `khipu.editor.encoding.line` | `Líneas` | `Line` |
| `khipu.editor.encoding.bar` | `Barras` | `Bar` |
| `khipu.editor.encoding.heatmap` | `Mapa de calor` | `Heatmap` |
| `khipu.editor.encoding.pyramid` | `Pirámide` | `Pyramid` |
| `khipu.editor.encoding.loadBefore` | `Cargá un CSV en la pestaña` | `Load a CSV in the` |
| `khipu.editor.encoding.loadAfter` | `para asignar columnas.` | `tab to map columns.` |
| `khipu.editor.encoding.width` | `Ancho` | `Width` |
| `khipu.editor.encoding.height` | `Alto` | `Height` |
| `khipu.editor.encoding.title` | `Título` | `Title` |
| `khipu.editor.encoding.subtitle` | `Subtítulo` | `Subtitle` |
| `khipu.editor.encoding.caption` | `Nota / fuente` | `Caption / source` |
| `khipu.editor.axes.axis` | `` (key) => `eje ${key}` `` | `` (key) => `${key} axis` `` |
| `khipu.editor.axes.type` | `tipo` | `type` |
| `khipu.editor.axes.label` | `etiqueta` | `label` |
| `khipu.editor.axes.domainMin` | `dominio mínimo` | `domain min` |
| `khipu.editor.axes.domainMax` | `dominio máximo` | `domain max` |
| `khipu.editor.axes.tickRotate` | `rotación de marcas` | `tick rotate` |
| `khipu.editor.axes.tickSpacing` | `separación de marcas` | `tick spacing` |
| `khipu.editor.axes.grid` | `grilla` | `grid` |
| `khipu.editor.axes.nice` | `redondear` | `nice` |
| `khipu.editor.axes.zero` | `cero` | `zero` |
| `khipu.editor.axes.reverse` | `invertir` | `reverse` |
| `khipu.editor.axes.percent` | `porcentaje` | `percent` |
| `khipu.editor.axes.margins` | `Márgenes` | `Margins` |
| `khipu.editor.axes.top` | `arriba` | `top` |
| `khipu.editor.axes.right` | `derecha` | `right` |
| `khipu.editor.axes.bottom` | `abajo` | `bottom` |
| `khipu.editor.axes.left` | `izquierda` | `left` |
| `khipu.editor.scale.auto` | `auto` | `auto` |
| `khipu.editor.scale.linear` | `lineal` | `linear` |
| `khipu.editor.scale.log` | `logarítmica` | `log` |
| `khipu.editor.scale.sqrt` | `raíz` | `sqrt` |
| `khipu.editor.scale.pow` | `potencia` | `pow` |
| `khipu.editor.scale.time` | `tiempo` | `time` |
| `khipu.editor.scale.point` | `puntos` | `point` |
| `khipu.editor.scale.band` | `bandas` | `band` |
| `khipu.editor.scale.ordinal` | `ordinal` | `ordinal` |
| `khipu.editor.legend.addDiscrete` | `+ Discreta` | `+ Discrete` |
| `khipu.editor.legend.addContinuous` | `+ Continua` | `+ Continuous` |
| `khipu.editor.legend.discrete` | `discreta` | `discrete` |
| `khipu.editor.legend.continuous` | `continua` | `continuous` |
| `khipu.editor.legend.title` | `Título de la leyenda` | `Legend title` |
| `khipu.editor.legend.name` | `nombre` | `name` |
| `khipu.editor.legend.label` | `etiqueta` | `label` |
| `khipu.editor.legend.removeItem` | `quitar ítem` | `remove item` |
| `khipu.editor.legend.addItem` | `+ Ítem` | `+ Item` |
| `khipu.editor.legend.min` | `mínimo` | `min` |
| `khipu.editor.legend.max` | `máximo` | `max` |
| `khipu.editor.legend.colorMin` | `color mínimo` | `color min` |
| `khipu.editor.legend.colorMax` | `color máximo` | `color max` |
| `khipu.editor.symbol.circle` | `círculo` | `circle` |
| `khipu.editor.symbol.square` | `cuadrado` | `square` |
| `khipu.editor.symbol.triangle` | `triángulo` | `triangle` |
| `khipu.editor.symbol.line` | `línea` | `line` |
| `khipu.editor.segments.hintBefore` | `Da estilo a series por nombre (o` | `Style series by name (or` |
| `khipu.editor.segments.hintAfter` | `para todas). Dejá el rango vacío para abarcar todo. Los colores son opcionales: tildá la casilla para elegir uno.` | `for all). Leave the range blank for a catch-all. Colors are optional — tick the box to set one.` |
| `khipu.editor.segments.seriesPlaceholder` | `nombre de serie o 'default'` | `series name or 'default'` |
| `khipu.editor.segments.xFrom` | `x desde` | `x from` |
| `khipu.editor.segments.xTo` | `x hasta` | `x to` |
| `khipu.editor.segments.yFrom` | `y desde` | `y from` |
| `khipu.editor.segments.yTo` | `y hasta` | `y to` |
| `khipu.editor.segments.stroke` | `trazo` | `stroke` |
| `khipu.editor.segments.width` | `ancho` | `width` |
| `khipu.editor.segments.dash` | `guiones` | `dash` |
| `khipu.editor.segments.dotStyling` | `estilo de puntos` | `dot styling` |
| `khipu.editor.segments.radius` | `radio` | `radius` |
| `khipu.editor.segments.symbol` | `símbolo` | `symbol` |
| `khipu.editor.segments.strokeWidth` | `ancho de trazo` | `stroke w` |
| `khipu.editor.segments.fill` | `relleno` | `fill` |
| `khipu.editor.segments.opacity` | `opacidad` | `opacity` |
| `khipu.editor.segments.removeSegment` | `Quitar segmento` | `Remove segment` |
| `khipu.editor.segments.addSegment` | `+ Segmento` | `+ Segment` |
| `khipu.editor.segments.addSeriesStyle` | `+ Estilo de serie` | `+ Series style` |
| `khipu.editor.dash.solid` | `continua` | `solid` |
| `khipu.editor.dash.dashed` | `rayas` | `dashed` |
| `khipu.editor.dash.dotted` | `puntos` | `dotted` |
| `khipu.editor.dash.dashdot` | `raya y punto` | `dash-dot` |
| `khipu.editor.markers.addRuleX` | `+ Regla X` | `+ Rule X` |
| `khipu.editor.markers.addRuleY` | `+ Regla Y` | `+ Rule Y` |
| `khipu.editor.markers.addHover` | `+ Al pasar` | `+ Hover` |
| `khipu.editor.markers.addDelta` | `+ Delta` | `+ Delta` |
| `khipu.editor.markers.addPeak` | `+ Pico` | `+ Peak` |
| `khipu.editor.markers.ruleX` | `regla X` | `rule X` |
| `khipu.editor.markers.ruleY` | `regla Y` | `rule Y` |
| `khipu.editor.markers.hover` | `al pasar` | `hover` |
| `khipu.editor.markers.delta` | `delta` | `delta` |
| `khipu.editor.markers.peak` | `pico` | `peak` |
| `khipu.editor.markers.valueOf` | `` (axis) => `valor de ${axis}` `` | `` (axis) => `${axis} value` `` |
| `khipu.editor.markers.color` | `color` | `color` |
| `khipu.editor.markers.width` | `ancho` | `width` |
| `khipu.editor.markers.seriesOptional` | `serie (opcional)` | `series (optional)` |
| `khipu.editor.markers.all` | `todas` | `all` |
| `khipu.editor.markers.scope` | `alcance` | `scope` |
| `khipu.editor.markers.series` | `serie` | `series` |
| `khipu.editor.markers.segment` | `segmento` | `segment` |
| `khipu.editor.markers.labels` | `etiquetas` | `labels` |
| `khipu.editor.markers.syncFacets` | `sincronizar facetas` | `sync facets` |
| `khipu.editor.markers.axis` | `eje` | `axis` |
| `khipu.editor.markers.at` | `en (valor)` | `at (value)` |
| `khipu.editor.markers.from` | `desde` | `from` |
| `khipu.editor.markers.to` | `hasta` | `to` |
| `khipu.editor.markers.value` | `valor` | `value` |
| `khipu.editor.markers.seriesName` | `nombre de serie` | `series name` |
| `khipu.editor.markers.stroke` | `trazo` | `stroke` |
| `khipu.editor.markers.fontSize` | `tamaño de fuente` | `font size` |
| `khipu.editor.markers.mode` | `modo` | `mode` |
| `khipu.editor.markers.max` | `máx.` | `max` |
| `khipu.editor.markers.min` | `mín.` | `min` |
| `khipu.editor.markers.label` | `etiqueta` | `label` |
| `khipu.editor.markers.annotation` | `anotación opcional` | `optional annotation` |
| `khipu.editor.markers.dotRadius` | `radio del punto` | `dot radius` |
| `khipu.editor.markers.dotFill` | `relleno del punto` | `dot fill` |
| `khipu.editor.markers.text` | `texto` | `text` |

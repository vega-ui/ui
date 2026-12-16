---
"@vega-ui/core": patch
"@vega-ui/widgets": patch
---

The shared runtime of the interactive components and the list widgets are smaller: a page with a `Select` loads about 0.4 KB less gzipped JavaScript. `@vega-ui/core` drops what no adapter used: `connection.listen` and `connection.events` (adapters pass events to `connection.handle`), the `onDispatch` environment option and `ElementRegistry.version`.

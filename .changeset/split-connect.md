---
'@vega-ui/core': minor
'@vega-ui/widgets': patch
'@vega-ui/react': patch
---

A component now bundles only the browser code of the inputs it listens to and the actions it takes: `Toggle`, `Checkbox` and `Avatar` drop from about 17 to 9.5 KB gzip, `Popover` from 18.7 to 10.7, `Dialog` from 18.7 to 12.4 and `Select` from 25.2 to 20.7.

`@vega-ui/core`: an action carries the code that runs it, and an input spec carries the DOM sources it is heard from, so `connect` keeps no table of all events and actions. `act`, `pointer`, `browser` and `text` are also exported from `@vega-ui/core/act`, `@vega-ui/core/pointer`, `@vega-ui/core/browser` and `@vega-ui/core/text`; import them as namespaces from there, `import * as act from '@vega-ui/core/act'`, so a bundler drops the members a widget does not use. A connection takes events through `handle(type, event)` instead of a method per event.

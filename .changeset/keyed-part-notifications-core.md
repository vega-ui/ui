---
'@vega-ui/core': minor
---

A part can declare what its output depends on with `watch`: `watch.key(read)` for a value that names one key (the active item), `watch.keys(read)` for a set of keys (the selected items), and `watch.shared(read)` for a value every key depends on. `instance.subscribePart(part, key, listener)` then calls the listener only when a commit changes a watched value for that key, or every listener of the part when a shared value changes or the part has no `watch`.

`verifyNotifications(true)` from `@vega-ui/core/test` makes every commit check that the parts it did not notify still select the same values, and throw when a `watch` misses something its `select` reads. Strict widgets always check.

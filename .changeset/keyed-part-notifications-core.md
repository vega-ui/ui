---
'@vega-ui/core': minor
---

A part can declare what its output depends on with `watch`: `watch.key(read)` for a value that names one key (the active item), `watch.keys(read)` for a set of keys (the selected items), and `watch.shared(read)` for a value every key depends on. `instance.subscribePart(part, key, listener)` then calls the listener only when a commit changes a watched value for that key, or every listener of the part when a shared value changes or the part has no `watch`.

`verifyNotifications(true)` from `@vega-ui/core/test` makes every commit check that the parts it did not notify still select the same values, and throw when a `watch` misses something its `select` reads. Strict widgets always check.

`connect` repaints the `props` and `live` channels of a bound item only when a watched value changed for its key, so a part that declares `watch` costs nothing per commit for the items it does not name.

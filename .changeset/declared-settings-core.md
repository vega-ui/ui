---
'@vega-ui/core': minor
---

A snapshot carries `settings`: the options its shape declares, without the controlled values and their `default` and `onChange` props. It stays the same object until one of those options changes, so a part can watch it with `watch.shared((state) => state.settings)` and is not notified when the parent passes a new callback or a new controlled value. A state type written by hand for a shape now declares `settings` too.

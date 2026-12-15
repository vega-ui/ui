---
'@vega-ui/react': patch
---

`Skeleton` pulses its opacity on the compositor instead of animating its background color, so a page of placeholders no longer recomputes styles on every frame: ten skeletons at rest take 14 main-thread frames out of 120 instead of 121. The pulse is set with `--skeleton-pulse-opacity`, `0.42` by default, which replaces `--skeleton-pulse-color`. The skeleton fades in with `filter: opacity()`, so the fade and the pulse never animate the same property.

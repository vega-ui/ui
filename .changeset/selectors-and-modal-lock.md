---
'@vega-ui/core': patch
'@vega-ui/react': patch
---

A modal `<dialog>` opened by a widget marks the page with `data-modal-open` on `<html>` until the last modal closes or its widget disconnects. `Dialog`, `Drawer` and `Sheet` lock page scroll with `html[data-modal-open]` instead of `html:has(… :modal)`, so the browser no longer re-matches that selector on every change in the page.

`Radio` transitions only the properties that change instead of `all`. `Tabs` and `SegmentedControl` scope their indicator anchor to their own list, so several of them on one page never share an anchor.

`SelectListbox`, `ComboboxListbox`, `MenuContent`, `PopoverContent` and `TooltipContent` fade in with `filter: opacity()` instead of `opacity`. Safari delays the first frame of a popup with `position-try-fallbacks` while its `opacity` transitions, longer the more content it holds; a `filter` transition does not, so a `Select` with 1,000 options opens in about 15 ms instead of 44 ms. Chromium and Firefox take the same time either way, and the fade looks the same. Fading out is unchanged.

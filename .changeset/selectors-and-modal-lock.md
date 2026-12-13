---
'@vega-ui/core': patch
'@vega-ui/react': patch
---

A modal `<dialog>` opened by a widget marks the page with `data-modal-open` on `<html>` until the last modal closes or its widget disconnects. `Dialog`, `Drawer` and `Sheet` lock page scroll with `html[data-modal-open]` instead of `html:has(… :modal)`, so the browser no longer re-matches that selector on every change in the page.

`Checkbox`, `Switch` and `Slider` style their checked, hover, active, focus and invalid states from the input's siblings instead of `:has()` on the root, so a state change restyles only the indicator. They look the same. `Radio` transitions only the properties that change instead of `all`. `Tabs` and `SegmentedControl` scope their indicator anchor to their own list, so several of them on one page never share an anchor.

`SelectListbox`, `ComboboxListbox`, `MenuContent`, `PopoverContent` and `TooltipContent` fade in with `filter: opacity()` instead of `opacity`. They look the same, but Safari no longer delays the first frame of a long list: a `Select` with 1,000 options opens in about 20 ms instead of 45 ms. Fading out is unchanged.

---
'@vega-ui/react': patch
---

`Popover` and `Tooltip` no longer render again when their content attaches: they keep the id of the content instead of its element, so only an `id` given to `PopoverContent` or `TooltipContent` takes one more render.

---
'@vega-ui/react': minor
'@vega-ui/widgets': minor
---

`CollapsibleContent`, and so the content of `Accordion`, is now hidden with `hidden="until-found"`, so find in page finds the text of a collapsed section and opens it without an animation. What the browser opened stays open: `onChangeOpen` reports it, and a controlled parent closes it by passing a new `open`. The trigger's `aria-expanded` and `data-open` follow what is shown.

`Collapsible`, `Tooltip`, `Popover`, the toasts of `ToastRegion` and the month and year views of `Calendar` no longer stay on screen when they are hidden and shown again, for example by `<Activity>`, while their closing animation runs.

`Collapsible` runs on the `presence` fragment of `@vega-ui/core`, like `Tree`.

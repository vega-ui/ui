---
"@vega-ui/react": patch
---

`DialogTrigger`, `DrawerTrigger`, `SheetTrigger`, `PopoverTrigger` and `TooltipTrigger` render `type="button"`, so clicking them inside a form no longer submits it. A `type` prop still overrides it, and `asChild` leaves the child element untouched

---
'@vega-ui/theme-core': minor
'@vega-ui/react': minor
---

The floating surfaces are glass: `PopoverContent`, `MenuContent`, `SelectListbox`, `ComboboxListbox`, `TooltipContent` and `Toast` keep their colors, `--surface-primary` for the popover and `--surface-secondary` for the others, veiled to `--surface-floating-veil` (88%), and blur the content beneath with `--surface-floating-backdrop` (`blur(24px)`). Both are new theme tokens; with `prefers-reduced-transparency: reduce` the veil is 100% and the blur is off. `DialogContent`, `DrawerContent` and `SheetContent` stay opaque. In the dark theme `--surface-shadow` is a light hairline edge with a soft shadow instead of `--black-shadow-strong`, so overlays keep a visible edge on dark pages; the light theme shadow is unchanged.

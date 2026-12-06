---
'@vega-ui/theme-core': minor
'@vega-ui/react': minor
---

The floating surfaces are glass: `PopoverContent`, `MenuContent`, `SelectListbox`, `ComboboxListbox`, `TooltipContent` and `Toast` take the new `--surface-floating-base` (the popover moves to it from `--surface-primary`, the others from `--surface-secondary`), veiled to `--surface-floating-veil` (77%), and blur the content beneath with `--surface-floating-backdrop` (`blur(16px)`). All three are new theme tokens. In the light theme the base is `--surface-secondary`; in the dark theme it is solved from `--fills-tertiary` over `--background-color`, so over the page the glass has the color of a text field. With `prefers-reduced-transparency: reduce` the veil is 100%, the blur is off and the dark base is the field color itself. `DialogContent`, `DrawerContent` and `SheetContent` stay opaque. In the dark theme `--surface-shadow` is a light hairline edge with a soft shadow instead of `--black-shadow-strong`, so overlays keep a visible edge on dark pages; the light theme shadow is unchanged.

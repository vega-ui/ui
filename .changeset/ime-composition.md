---
'@vega-ui/core': patch
'@vega-ui/react': patch
---

Text fields no longer break an input method composition. A field heard every `input` event of a composition and fixed up its text on the spot, which cut the composition short: in `PhoneField` the second and every later committed text was lost. A field now waits for `compositionend` and fixes up the committed text once, so `PhoneField`, the masked date and number fields, `PinField` and an inline-completing `Combobox` take composed text like a native input.

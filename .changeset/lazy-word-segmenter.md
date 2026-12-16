---
'@vega-ui/widgets': patch
---

Masked fields create the word segmenter on the first word deletion instead of when the module loads, so a page with `DateField`, `NumberField`, `PhoneField`, `PinField` or another masked field no longer spends about 4 ms (around 80 ms on a slow CPU) at load to prepare it.

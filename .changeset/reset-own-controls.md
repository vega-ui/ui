---
'@vega-ui/core': patch
---

When a form is reset, each widget checks only its own controls instead of all the controls of the form, so resetting a large form no longer grows with the square of its fields.

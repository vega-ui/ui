---
"@vega-ui/react": patch
---

`Card` has a fixed padding for each size, 16px for `sm`, 20px for `md` and 24px for `lg`, instead of one that grows with the viewport width, so a card in a narrow column on a wide screen is no longer padded more than one on a phone.

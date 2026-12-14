---
'@vega-ui/react': patch
---

Component contexts create their fallback value on the first use outside a provider instead of when the module loads. About forty of them built and connected a whole widget for that fallback, so importing `Select`, `DateField`, `Calendar` and other components no longer creates widgets a page never uses: a settings page spends about 60–90 ms less on a slow CPU before it is interactive.

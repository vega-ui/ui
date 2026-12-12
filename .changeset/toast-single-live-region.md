---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

`Toast` is no `role="status"` any more: it sat inside the `aria-live` region of `ToastRegion`, a live region inside a live region that a screen reader can read twice. The region alone announces each toast, read in full through `aria-atomic`. For urgent toasts, render a second `ToastRegion` with `aria-live="assertive"` and its own `placement` instead of `role="alert"` on a toast.

---
"@vega-ui/react": patch
---

- `SegmentedControlItem` with `disabled` disables its input too, so the item can no longer be selected. Before, only `data-disabled` was set
- `PageControlItem` keeps its own `size` over the `size` of `PageControl`
- `PinFieldSlot` shows `•` for each entered character while `PinFieldInput` has `type='password'`

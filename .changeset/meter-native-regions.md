---
"@vega-ui/react": patch
---

`Meter` follows the regions of a native `<meter>`: with an `optimum` between `low` and `high`, a value on either side of them is `warn`, not `bad`, and `low` or `high` without `optimum` takes the middle of `min` and `max` as the optimum, where the meter had no state. A meter without `optimum`, `low` and `high` still has no state.

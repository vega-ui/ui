---
"@vega-ui/react": major
---

- `MeterStack` no longer takes `value` and no longer sets `--meter-stack-value`: the prop was required but drew nothing and was not announced, since the segments size themselves against `min` and `max`. Remove `value` from `MeterStack`; the segments keep their own.
- `MeterStackSegment` reports its value like a native `<meter>`: `value` is `0` by default, so every segment has `aria-valuenow`, the value is clamped into `min` and `max`, and a `max` below `min` is raised to it.

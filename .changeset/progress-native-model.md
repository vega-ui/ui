---
"@vega-ui/react": major
---

- `Progress` follows the model of a native `<progress>`: without `value` it is indeterminate, with the looping animation, `data-indeterminate` and no announced value, and the `indeterminate` prop is removed. Pass no `value` instead of `indeterminate`. Before, a progress without `value` and `indeterminate` was announced as indeterminate but drew an empty bar.
- `min` is removed: a progress always starts at `0`, like a native one, and `--progress-min` is gone with it.
- `aria-valuenow` is clamped between `0` and `max`, and a `max` that is not above `0` falls back to the default `100`. `max` stays `100` by default, for percents.

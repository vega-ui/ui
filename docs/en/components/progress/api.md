# Progress API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `ProgressSize` | `'md'` | No | Visual size of the progress bar. |
| `variant` | `ProgressVariant` | `'primary'` | No | Visual style of the progress bar. Typically mapped to theme color variants. |
| `max` | `number` | `100` | No | Maximum value of the progress range, from `0`. Default is 100, for percents, where a native `<progress>` defaults to `1`; a `max` that is not above `0` falls back to it. |
| `value` | `number` | — | No | Current value representing the progress completion, clamped between `0` and `max`. Without it the progress is indeterminate, like a native `<progress>`: it shows a looping animation and announces no value. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `ProgressTrack`: visible fill track.

### `ProgressTrack`

<!-- AUTO-GENERATED:PART_API:ProgressTrack:start -->
Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ProgressTrack:end -->

## Types

- `ProgressProps`
- `ProgressTrackProps`
- `ProgressSize`
- `ProgressVariant`

## State Model

- Determinate state uses `value` and `max`, from `0` like a native `<progress>`. The value is clamped between `0` and `max`.
- Without `value` the progress is indeterminate, like a native `<progress>`: it shows a looping animation, sets `data-indeterminate` and announces no value.
- `max` defaults to `100`, for percents, where a native `<progress>` defaults to `1`, unlike `Meter`, which follows the native `1`.
- `<label for>` does not name it: the root is a `<div role="progressbar">`, since a native `<progress>` does not render the parts inside it. Name it with `aria-label` or `aria-labelledby`.

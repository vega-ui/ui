# Meter API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `MeterSize` | `'md'` | No | Visual size of the meter component. Typically maps to predefined size tokens in a design system. |
| `variant` | `MeterVariant` | `'primary'` | No | Visual variant of the meter (e.g., for styling themes). |
| `max` | `number` | `1` | No | Maximum possible value of the meter. Default is 1. |
| `min` | `number` | `0` | No | Minimum possible value of the meter. Default is 0. |
| `value` | `number` | `0` | No | The current numeric value displayed by the meter, clamped between `min` and `max`. Defaults to `0`, like a native `<meter>`. |
| `optimum` | `number` | — | No | The optimal value, like the `optimum` of a native `<meter>`: the region of `low` and `high` it falls in is good, the next one warn and the far one bad; with an optimum between `low` and `high` both sides are warn. Without it, the middle of `min` and `max` once `low` or `high` is given; a meter with none of the three has no state. |
| `low` | `number` | — | No | The upper bound of the low region, like the `low` of a native `<meter>`. |
| `high` | `number` | — | No | The lower bound of the high region, like the `high` of a native `<meter>`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `MeterTrack`: visible measured-fill track.

### `MeterTrack`

<!-- AUTO-GENERATED:PART_API:MeterTrack:start -->
Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:MeterTrack:end -->

## Types

- `MeterProps`
- `MeterTrackProps`
- `MeterSize`
- `MeterVariant`

## State Model

- `Meter` is always value-driven rather than indeterminate.
- Threshold props can change semantic state from neutral to good, warn, or bad, by the regions of a native `<meter>`. `low` or `high` without `optimum` takes the middle of the range as the optimum; a meter without any of them stays neutral, where a native one is always optimal.

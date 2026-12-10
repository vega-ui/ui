import { useWidget, widgetEnvironment } from '../../internals/widget';
import { useColorPickerContext } from '../contexts';
import { ColorInputSpace, colorWidget } from '@vega-ui/widgets/color';

export interface ColorPickerHandleOptions {
  /**
   * Controlled color: a lowercase `#rrggbb`, like a native
   * `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input
   * gives `color(srgb r g b / a)`; or `color(display-p3 r g b)` with
   * `colorSpace="display-p3"`; `''` for no color. Ignored inside a `ColorPicker` or `ColorField`, whose color the
   * part changes.
   */
  value?: string

  /**
   * Initial color for uncontrolled usage, in any format of `value`. Ignored
   * inside a `ColorPicker` or `ColorField`.
   * @default "#000000"
   */
  defaultValue?: string

  /**
   * Called with the color in the format of `value` when the part changes
   * it. Inside a `ColorPicker` or `ColorField` use their `onChangeValue`.
   */
  onChangeValue?(value: string): void

  /**
   * Whether the color has an alpha channel, like the `alpha` attribute of a
   * native color input. Ignored inside a `ColorPicker` or `ColorField`.
   * @default false
   */
  alpha?: boolean

  /**
   * Color space of the value and of the channels, like the `colorspace`
   * attribute of a native color input. Ignored inside a `ColorPicker` or
   * `ColorField`.
   * @default "limited-srgb"
   */
  colorSpace?: ColorInputSpace
}

/**
 * Returns the color of the enclosing `ColorPicker`, or a color of the
 * component's own from the given options outside a `ColorPicker`.
 */
export const useColorPickerHandle = ({ value, defaultValue = '#000000', onChangeValue, alpha = false, colorSpace = 'limited-srgb' }: ColorPickerHandleOptions) => {
  const picker = useColorPickerContext()
  const own = useWidget(colorWidget, { alpha, colorSpace, value, defaultValue, onChangeValue, onCommitValue: undefined }, widgetEnvironment)

  return picker?.handle ?? own
}

import type { KeyboardSpec } from './types';

const example = 'color-slider/overlay-opacity.tsx';
const opacity = { role: 'slider', name: 'Overlay opacity' };
const highlight = 'color-slider/hue-and-opacity-of-a-highlight.tsx';
const hue = { role: 'slider', name: 'Hue' };
const vertical = 'color-slider/vertical-sliders-beside-a-color-area.tsx';
const verticalOpacity = { role: 'slider', name: 'Opacity' };

export default [
  {
    keys: ['ArrowRight', 'ArrowUp'],
    en: 'Increases the channel by one unit: a degree of hue, a percent of saturation, brightness or alpha, one of 255 of red, green or blue. In a horizontal RTL slider, ← increases it instead of →.',
    ru: 'Увеличивает канал на одну единицу: градус тона, процент насыщенности, яркости или альфы, одну из 255 ступеней красного, зелёного или синего. В горизонтальном слайдере в RTL канал увеличивает ←, а не →.',
    checks: [
      { example, steps: [{ focus: opacity }], press: 'ArrowRight', before: [{ value: '50', of: opacity }], expect: [{ value: '51', of: opacity }] },
      { example, steps: [{ focus: opacity }], press: 'ArrowUp', before: [{ value: '50', of: opacity }], expect: [{ value: '51', of: opacity }] },
      { example: vertical, steps: [{ focus: verticalOpacity }], press: 'ArrowUp', before: [{ value: '80', of: verticalOpacity }], expect: [{ value: '81', of: verticalOpacity }] },
      { example, dir: 'rtl', steps: [{ focus: opacity }], press: 'ArrowRight', before: [{ value: '50', of: opacity }], expect: [{ value: '49', of: opacity }] },
    ],
  },
  {
    keys: ['ArrowLeft', 'ArrowDown'],
    en: 'Decreases the channel by one unit. In a horizontal RTL slider, → decreases it instead of ←.',
    ru: 'Уменьшает канал на одну единицу. В горизонтальном слайдере в RTL канал уменьшает →, а не ←.',
    checks: [
      { example, steps: [{ focus: opacity }], press: 'ArrowLeft', before: [{ value: '50', of: opacity }], expect: [{ value: '49', of: opacity }] },
      { example, steps: [{ focus: opacity }], press: 'ArrowDown', before: [{ value: '50', of: opacity }], expect: [{ value: '49', of: opacity }] },
      { example: vertical, steps: [{ focus: verticalOpacity }], press: 'ArrowDown', before: [{ value: '80', of: verticalOpacity }], expect: [{ value: '79', of: verticalOpacity }] },
      { example, dir: 'rtl', steps: [{ focus: opacity }], press: 'ArrowLeft', before: [{ value: '50', of: opacity }], expect: [{ value: '51', of: opacity }] },
    ],
  },
  {
    keys: ['PageUp', 'PageDown'],
    en: 'Increases or decreases the channel by a tenth of its range: 36° of hue, 10 % of saturation, brightness or alpha.',
    ru: 'Увеличивает или уменьшает канал на десятую часть его диапазона: 36° тона, 10 % насыщенности, яркости или альфы.',
    checks: [
      { example, steps: [{ focus: opacity }], press: 'PageUp', before: [{ value: '50', of: opacity }], expect: [{ value: '60', of: opacity }] },
      { example, steps: [{ focus: opacity }], press: 'PageDown', before: [{ value: '50', of: opacity }], expect: [{ value: '40', of: opacity }] },
      { example: highlight, steps: [{ focus: hue }], press: 'PageUp', before: [{ value: '48', of: hue }], expect: [{ value: '84', of: hue }] },
    ],
  },
  {
    keys: ['Home', 'End'],
    en: 'Moves the channel to its minimum or maximum. The hue ends at 360°, the same red as 0°.',
    ru: 'Переносит канал к его минимуму или максимуму. Тон заканчивается на 360° — тот же красный, что и 0°.',
    checks: [
      { example, steps: [{ focus: opacity }], press: 'Home', before: [{ value: '50', of: opacity }], expect: [{ value: '0', of: opacity }] },
      { example, steps: [{ focus: opacity }], press: 'End', before: [{ value: '50', of: opacity }], expect: [{ value: '100', of: opacity }] },
      { example: highlight, steps: [{ focus: hue }], press: 'End', before: [{ value: '48', of: hue }], expect: [{ value: '360', of: hue }] },
    ],
  },
  {
    keys: ['Tab', 'Shift+Tab'],
    en: 'Moves the focus between the sliders. Each slider is one tab stop.',
    ru: 'Переносит фокус между слайдерами. Каждый слайдер — одна остановка табуляции.',
    checks: [
      { example: highlight, steps: [{ focus: hue }], press: 'Tab', expect: [{ focused: { role: 'slider', name: 'Opacity' } }] },
      { example: highlight, steps: [{ focus: { role: 'slider', name: 'Opacity' } }], press: 'Shift+Tab', expect: [{ focused: hue }] },
    ],
  },
] satisfies KeyboardSpec;

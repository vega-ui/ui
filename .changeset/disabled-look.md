---
"@vega-ui/react": minor
"@vega-ui/tokens-core": minor
"@vega-ui/theme-core": major
---

A disabled control keeps its own look and is dimmed, instead of turning into the same gray plate that looked like an enabled secondary ghost button or a filled field.

- `@vega-ui/tokens-core` adds `--disabled-opacity` (`0.6`). Every disabled control and item reads it: AccordionTrigger, Button in every variant and appearance, Toggle, ToggleGroupToggle, TextField, TextArea, Select, Checkbox, CheckboxCard, Radio, Switch, Slider and its thumbs, SegmentedControl, TabsTab, Option, MenuItem, TreeItemLabel, GridItem, PinFieldSlot, FileFieldValue, WheelPicker columns and options, ColorArea, ColorSlider and ColorSwatchPickerItem. A checked Checkbox, an on Switch and a pressed Toggle stay recognizable while disabled. Set the variable on `:root`, a class or a parent to change the strength.
- A button with `aria-disabled` stays focusable and returns to full opacity while it shows the focus ring, so the ring is not dimmed.
- A disabled TextField, CheckboxCard, Slider or WheelPicker column sets `--disabled-opacity: 1` inside, so a disabled part in it, such as a password toggle, is not dimmed twice.
- Hover no longer changes the background of a disabled TextField, TextArea, Select, PinField slot or CheckboxCard.
- **Breaking:** `@vega-ui/theme-core` removes `--disable-text-color`, `--disable-background-color`, `--disable-label-text-color` and `--disable-border-color`. Use `opacity: var(--disabled-opacity)` for a custom disabled style, or `--label-tertiary` for muted text.

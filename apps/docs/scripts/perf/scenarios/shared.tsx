export type Action = 'mount' | 'click' | 'arrow-right' | 'arrow-alternate' | 'arrow-down' | 'type' | 'focus'

export interface Scenario {
  component: string
  scale: number | null
  action: Action
  target?: string
  pick?: (index: number, count: number) => number
  prepare?: string
  remount?: boolean
}

const spread = (step: number) => (index: number, count: number) => (index * step) % count;

export const CELLS = 10000;
export const COLUMNS = 20;
export const OPTIONS = 1000;
export const ITEMS = 100;
export const FIELDS = 1000;
export const SLIDERS = 200;
export const PARAGRAPHS = 200;

const ACTIVE_CELL = '[role=gridcell][tabindex="0"], [role=gridcell] [tabindex="0"]';

const TEXT_INPUT = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([aria-hidden=true]):not([tabindex="-1"])';

export const SCENARIOS: Record<string, Scenario> = {
  'grid-mount': { component: 'Grid', scale: CELLS, action: 'mount' },
  'grid-arrow': { component: 'Grid', scale: CELLS, action: 'arrow-alternate', target: '[role=gridcell][tabindex="0"]' },
  'grid-click': { component: 'Grid', scale: CELLS, action: 'click', target: '[role=gridcell]', pick: spread(37) },
  'select-mount': { component: 'Select', scale: OPTIONS, action: 'mount' },
  'select-open': { component: 'Select', scale: OPTIONS, action: 'click', target: '[role=combobox]', remount: true },
  'select-arrow': { component: 'Select', scale: OPTIONS, action: 'arrow-down', target: '[role=combobox]', prepare: '[role=combobox]' },
  'select-choose': { component: 'Select', scale: OPTIONS, action: 'click', target: '[role=option]', pick: spread(7), prepare: '[role=combobox]', remount: true },
  'accordion-mount': { component: 'Accordion', scale: ITEMS, action: 'mount' },
  'accordion-toggle': { component: 'Accordion', scale: ITEMS, action: 'click', target: 'button[aria-expanded]', pick: spread(13) },
  'checkbox-mount': { component: 'Checkbox', scale: FIELDS, action: 'mount' },
  'checkbox-toggle': { component: 'Checkbox', scale: FIELDS, action: 'click', target: 'input[type=checkbox]', pick: spread(13) },
  'switch-mount': { component: 'Switch', scale: FIELDS, action: 'mount' },
  'switch-toggle': { component: 'Switch', scale: FIELDS, action: 'click', target: 'input[type=checkbox]', pick: spread(13) },
  'radio-mount': { component: 'Radio', scale: FIELDS, action: 'mount' },
  'radio-check': { component: 'Radio', scale: FIELDS, action: 'click', target: 'input[type=radio]', pick: spread(13) },
  'text-field-mount': { component: 'TextField', scale: FIELDS, action: 'mount' },
  'text-field-type': { component: 'TextField', scale: FIELDS, action: 'type', target: TEXT_INPUT, pick: spread(13) },
  'slider-mount': { component: 'Slider', scale: SLIDERS, action: 'mount' },
  'slider-arrow': { component: 'Slider', scale: SLIDERS, action: 'arrow-right', target: '[role=slider], input[type=range]', pick: spread(13) },
  'segmented-control-click': { component: 'SegmentedControl', scale: ITEMS, action: 'click', target: 'input[type=radio]:not(:checked)', pick: spread(13) },
  'dialog-open': { component: 'Dialog', scale: PARAGRAPHS, action: 'click', target: 'button', remount: true },
  'drawer-open': { component: 'Drawer', scale: PARAGRAPHS, action: 'click', target: 'button', remount: true },
  'popover-open': { component: 'Popover', scale: PARAGRAPHS, action: 'click', target: 'button', remount: true },
  'tooltip-open': { component: 'Tooltip', scale: null, action: 'focus', target: 'button', remount: true },
  'calendar-mount': { component: 'Calendar', scale: null, action: 'mount' },
  'calendar-arrow': { component: 'Calendar', scale: null, action: 'arrow-alternate', target: ACTIVE_CELL },
  'day-picker-arrow': { component: 'DayPicker', scale: null, action: 'arrow-alternate', target: ACTIVE_CELL },
  'month-picker-arrow': { component: 'MonthPicker', scale: null, action: 'arrow-alternate', target: ACTIVE_CELL },
  'date-field-type': { component: 'DateField', scale: null, action: 'type', target: TEXT_INPUT, remount: true },
  'time-field-type': { component: 'TimeField', scale: null, action: 'type', target: TEXT_INPUT, remount: true },
  'number-field-type': { component: 'NumberField', scale: null, action: 'type', target: TEXT_INPUT, remount: true },
  'pin-field-type': { component: 'PinField', scale: null, action: 'type', target: TEXT_INPUT, remount: true },
  'phone-field-type': { component: 'PhoneField', scale: null, action: 'type', target: TEXT_INPUT, remount: true },
};

export const range = (count: number) => Array.from({ length: count }, (_, index) => index);

export const Glyph = () => (
  <svg viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' strokeWidth={2.5} aria-hidden='true'>
    <path d='M5 12l5 5L20 7' />
  </svg>
);

export const paragraphs = range(PARAGRAPHS).map((index) => `Paragraph ${index + 1}. Settings, notifications and access for every member of the project live in one place.`);

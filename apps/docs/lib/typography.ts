export const TEXT_STYLES = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'] as const;

export const CONTROL_SIZES = ['sm', 'md', 'lg'] as const;

export type TextStyleName = typeof TEXT_STYLES[number];

export type ControlSize = typeof CONTROL_SIZES[number];

export type TypeItem = TextStyleName | `control-${ControlSize}`;

export const TYPE_ITEMS: TypeItem[] = [...TEXT_STYLES, ...CONTROL_SIZES.map((size): TypeItem => `control-${size}`)];

export interface TypeValues {
  size: number
  lineHeight: number
  weight: number
  tracking: number
}

export const TYPE_DEFAULTS: Record<TypeItem, TypeValues> = {
  caption: { size: 12, lineHeight: 16, weight: 400, tracking: 0.01 },
  'body-sm': { size: 14, lineHeight: 22, weight: 400, tracking: 0 },
  body: { size: 16, lineHeight: 26, weight: 400, tracking: 0 },
  'body-lg': { size: 18, lineHeight: 28, weight: 400, tracking: 0 },
  'label-sm': { size: 12, lineHeight: 16, weight: 500, tracking: 0.01 },
  label: { size: 14, lineHeight: 20, weight: 500, tracking: 0 },
  'label-lg': { size: 16, lineHeight: 24, weight: 500, tracking: 0 },
  'title-sm': { size: 16, lineHeight: 22, weight: 600, tracking: -0.01 },
  title: { size: 18, lineHeight: 24, weight: 600, tracking: -0.01 },
  'title-lg': { size: 20, lineHeight: 26, weight: 600, tracking: -0.01 },
  'heading-sm': { size: 24, lineHeight: 30, weight: 600, tracking: -0.02 },
  heading: { size: 28, lineHeight: 34, weight: 600, tracking: -0.02 },
  'heading-lg': { size: 32, lineHeight: 38, weight: 600, tracking: -0.02 },
  display: { size: 64, lineHeight: 1.1, weight: 700, tracking: -0.03 },
  'control-sm': { size: 14, lineHeight: 20, weight: 0, tracking: 0 },
  'control-md': { size: 16, lineHeight: 24, weight: 0, tracking: 0 },
  'control-lg': { size: 18, lineHeight: 26, weight: 0, tracking: 0 },
};

export const FONTS = {
  default: 'Montserrat, Arial, sans-serif',
  system: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  rounded: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  serif: 'ui-serif, Georgia, "Times New Roman", serif',
} as const;

export type FontPreset = keyof typeof FONTS;

export const FONT_PRESETS = Object.keys(FONTS) as FontPreset[];

export const SCALES = ['compact', 'default', 'large'] as const;

export type Scale = typeof SCALES[number];

const SCALE_VALUES: Record<Scale, number> = { compact: 0.875, default: 1, large: 1.125 };

export const HEADING_WEIGHTS = [500, 600, 700] as const;

export interface TypographySettings {
  font: FontPreset | 'custom'
  fontStack: string
  headingFont: FontPreset | 'custom' | 'same'
  headingFontStack: string
  scale: Scale
  headingWeight: number
  overrides: Partial<Record<TypeItem, Partial<TypeValues>>>
}

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  font: 'default',
  fontStack: '',
  headingFont: 'same',
  headingFontStack: '',
  scale: 'default',
  headingWeight: 600,
  overrides: {},
};

export const isControl = (item: TypeItem) => item.startsWith('control-');

const isHeadingStyle = (item: TypeItem) => item.startsWith('title') || item.startsWith('heading');

const toEven = (value: number) => Math.round(value / 2) * 2;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

export const isValidStack = (stack: string) => /^[\w\s,'".-]+$/.test(stack);

export const resolveType = (settings: TypographySettings, item: TypeItem): TypeValues => {
  const base = TYPE_DEFAULTS[item];
  const scale = SCALE_VALUES[settings.scale];
  const scaled = { ...base };

  if (!isControl(item) && scale !== 1) {
    scaled.size = toEven(base.size * scale);
    if (item !== 'display') scaled.lineHeight = toEven(base.lineHeight * scale);
  }

  if (isHeadingStyle(item)) scaled.weight = settings.headingWeight;

  return { ...scaled, ...settings.overrides[item] };
};

const rem = (px: number) => `${round(px / 16, 4)}rem`;

const displaySize = (max: number) => {
  const min = round(max * 0.625, 2);

  return `clamp(${rem(min)}, 2.5vw + ${rem(min - 12)}, ${rem(max)})`;
};

const prefix = (item: TypeItem) => (isControl(item) ? `--${item}` : `--text-${item}`);

const typeEntries = (item: TypeItem, values: TypeValues): [string, string | number][] => {
  const name = prefix(item);
  const size: [string, string] = [`${name}-font-size`, item === 'display' ? displaySize(values.size) : rem(values.size)];
  const lineHeight: [string, string | number] = [`${name}-line-height`, item === 'display' ? values.lineHeight : rem(values.lineHeight)];

  if (isControl(item)) return [size, lineHeight];

  return [size, lineHeight, [`${name}-font-weight`, values.weight], [`${name}-letter-spacing`, values.tracking === 0 ? 0 : `${values.tracking}em`]];
};

export const fontStack = (font: TypographySettings['font'], custom: string) => {
  if (font !== 'custom') return FONTS[font];
  if (isValidStack(custom)) return custom;

  return FONTS.default;
};

const headingStack = (settings: TypographySettings) => {
  if (settings.headingFont === 'same') return 'var(--font-family)';

  return fontStack(settings.headingFont, settings.headingFontStack);
};

export const typographyVars = (settings: TypographySettings, changedOnly: boolean): [string, string | number][] => {
  const entries: [string, string | number][] = [];
  const font = fontStack(settings.font, settings.fontStack);
  const heading = headingStack(settings);

  if (!changedOnly || font !== FONTS.default) entries.push(['--font-family', font]);
  if (!changedOnly || settings.headingFont !== 'same') entries.push(['--heading-font-family', heading]);

  for (const item of TYPE_ITEMS) {
    const values = resolveType(settings, item);
    const defaults = typeEntries(item, TYPE_DEFAULTS[item]);

    for (const [index, entry] of typeEntries(item, values).entries()) {
      if (!changedOnly || entry[1] !== defaults[index][1]) entries.push(entry);
    }
  }

  return entries;
};

const FIELDS: (keyof TypeValues)[] = ['size', 'lineHeight', 'weight', 'tracking'];

const LIMITS: Record<keyof TypeValues, [number, number]> = { size: [8, 96], lineHeight: [0.8, 120], weight: [100, 900], tracking: [-0.1, 0.2] };

export const encodeOverrides = (overrides: TypographySettings['overrides']) => TYPE_ITEMS
  .filter((item) => overrides[item])
  .map((item) => `${item}:${FIELDS.map((field) => overrides[item]?.[field] ?? '').join(',')}`)
  .join(';');

const readField = (field: keyof TypeValues, value: string) => {
  if (value === '' || !/^-?\d+(\.\d+)?$/.test(value)) return undefined;

  const number = Number(value);
  const [min, max] = LIMITS[field];
  if (number < min || number > max) return undefined;

  return number;
};

export const decodeOverrides = (value: string | null) => {
  const overrides: TypographySettings['overrides'] = {};
  if (!value) return overrides;

  for (const part of value.split(';')) {
    const [item, values = ''] = part.split(':');
    if (!TYPE_ITEMS.includes(item as TypeItem)) continue;

    const parsed: Partial<TypeValues> = {};
    values.split(',').forEach((raw, index) => {
      const field = FIELDS[index];
      const number = field ? readField(field, raw) : undefined;
      if (field && number !== undefined) parsed[field] = number;
    });

    if (Object.keys(parsed).length) overrides[item as TypeItem] = parsed;
  }

  return overrides;
};

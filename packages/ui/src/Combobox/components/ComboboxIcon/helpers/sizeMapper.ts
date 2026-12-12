import { IconSize } from '../../../../Icon';
import { TextFieldSize } from '../../../../TextField';

const mapperTextSize: Record<TextFieldSize, IconSize> = {
  'sm': 'xs',
  'md': 'sm',
  'lg': 'md',
} as const;

export const sizeMapper = (size: TextFieldSize) => mapperTextSize[size] ?? 'sm'

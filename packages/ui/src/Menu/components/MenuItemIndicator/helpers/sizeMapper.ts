import { IconSize } from '../../../../Icon';
import { MenuSize } from '../../../types';

const mapperIconSize: Record<MenuSize, IconSize> = {
  'sm': 'xs',
  'md': 'sm',
  'lg': 'md',
} as const;

export const sizeMapper = (size: MenuSize) => mapperIconSize[size] ?? 'sm'

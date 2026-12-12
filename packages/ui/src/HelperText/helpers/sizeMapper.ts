import { TextStyle } from '../../Text';
import { HelperTextSize } from '../types';

const textStyles: Record<HelperTextSize, TextStyle> = {
  sm: 'caption',
  md: 'body-sm',
  lg: 'body',
}

export const sizeMapper = (type: HelperTextSize) => textStyles[type] ?? 'body-sm'

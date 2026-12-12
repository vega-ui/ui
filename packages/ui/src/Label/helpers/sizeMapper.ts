import { TextStyle } from '../../Text';
import { LabelSize } from '../types';

const textStyles: Record<LabelSize, TextStyle> = {
  sm: 'label',
  md: 'label-lg',
  lg: 'label-lg',
}

export const sizeMapper = (type: LabelSize) => textStyles[type] ?? 'label-lg'

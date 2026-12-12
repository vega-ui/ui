import { TextStyle } from '../../../../Text';
import { CheckboxCardSize } from '../../../types';

const textStyles: Record<CheckboxCardSize, TextStyle> = {
  sm: 'title-sm',
  md: 'title',
  lg: 'title-lg',
}

export const sizeMapper = (type: CheckboxCardSize) => textStyles[type] ?? 'title'

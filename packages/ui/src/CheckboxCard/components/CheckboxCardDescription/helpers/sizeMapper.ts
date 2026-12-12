import { TextStyle } from '../../../../Text';
import { CheckboxCardSize } from '../../../types';

const textStyles: Record<CheckboxCardSize, TextStyle> = {
  sm: 'body-sm',
  md: 'body',
  lg: 'body-lg',
}

export const sizeMapper = (type: CheckboxCardSize) => textStyles[type] ?? 'body'

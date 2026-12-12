import { TextStyle } from '../../../../Text';
import { AccordionSize } from '../../../types';

const textStyles: Record<AccordionSize, TextStyle> = {
  sm: 'title-sm',
  md: 'title',
  lg: 'title-lg',
}

export const sizeMapper = (type: AccordionSize) => textStyles[type] ?? 'title'

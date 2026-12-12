import { TextStyle } from '../../Text';
import { HeadingAs } from '../types';

const defaultTextStyles: Record<HeadingAs, TextStyle> = {
  h1: 'heading',
  h2: 'heading-sm',
  h3: 'title-lg',
  h4: 'title',
  h5: 'title-sm',
  h6: 'title-sm',
}

export const getDefaultTextStyle = (level: HeadingAs) => defaultTextStyles[level]

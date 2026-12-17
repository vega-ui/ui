import { FC } from 'react';
import { Text, TextProps } from '../../../Text';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export type CheckboxCardDescriptionProps = TextProps

export const CheckboxCardDescription: FC<CheckboxCardDescriptionProps> = ({ className, ...props }) => {
  return <Text className={csx(style.description, className)} {...props} />
}

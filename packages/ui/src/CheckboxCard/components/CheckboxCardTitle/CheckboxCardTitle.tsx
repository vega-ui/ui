import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../../../Text';
import style from './style.module.css'

export type CheckboxCardTitleProps = TextProps

export const CheckboxCardTitle: FC<CheckboxCardTitleProps> = ({ className, ...props }) => {
  return <Text className={csx(style.title, className)} {...props} />
}

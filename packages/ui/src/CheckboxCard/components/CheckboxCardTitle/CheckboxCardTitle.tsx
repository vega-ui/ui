import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../../../Text';
import { useCheckboxCardContext } from '../../contexts';
import { sizeMapper } from './helpers';
import style from './style.module.css'

export type CheckboxCardTitleProps = TextProps

export const CheckboxCardTitle: FC<CheckboxCardTitleProps> = ({ className, ...props }) => {
  const { size } = useCheckboxCardContext()
  return <Text className={csx(style.title, className)} size={sizeMapper(size)} fontWeight={500} {...props} />
}

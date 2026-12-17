import { FC, HTMLAttributes, Ref } from 'react';
import { Checkbox, CheckboxProps } from '../../../Checkbox';

export interface CheckboxCardControlProps extends HTMLAttributes<HTMLSpanElement>, Pick<CheckboxProps, 'variant' | 'size'> {
  /**
   * Ref to the `<span>` that holds the checkbox inside the card's label.
   */
  ref?: Ref<HTMLSpanElement>
}

export const CheckboxCardControl: FC<CheckboxCardControlProps> = ({ variant, size, ...props }) => {
  return (
    <Checkbox variant={variant} size={size} asChild>
      <span {...props} />
    </Checkbox>
  )
}

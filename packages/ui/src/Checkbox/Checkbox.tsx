import { FC, LabelHTMLAttributes, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { CheckboxSize, CheckboxVariant } from './types';
import { Slot } from '../Slot';

export interface CheckboxProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * Visual variant of the checkbox, for theme or context switching.
   * Without it, the checkbox takes the inherited `--checkbox-checked-*` colors of a `CheckboxCard`, and the `primary` colors otherwise.
   */
  variant?: CheckboxVariant

  /**
   * Size of the checkbox input and its visual marker.
   * Without it, the checkbox takes the inherited `--checkbox-size` of a `CheckboxCard`, and the `md` size otherwise.
   */
  size?: CheckboxSize

  /**
   * Ref to the native label element, or to the child element with `asChild`.
   */
  ref?: Ref<HTMLLabelElement>

  /**
   * Renders the checkbox as its only child instead of a `<label>`, for a checkbox inside another label.
   */
  asChild?: boolean
}

/** A Checkbox is a UI component that allows users to select one or multiple options from a set, toggling between checked and unchecked states. */
export const Checkbox: FC<CheckboxProps> = ({
  ref,
  asChild,
  variant,
  size,
  className,
  children,
 ...props
}) => {
  const Element = asChild ? Slot : 'label'

  return (
    <Element
      className={csx(style.checkbox, className)}
      data-size={size}
      data-variant={variant}
      ref={ref}
      {...props}
    >
      {children}
    </Element>
  )
}
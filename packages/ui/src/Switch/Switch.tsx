import { FC, LabelHTMLAttributes, Ref } from 'react'
import style from './style.module.css'
import { csx } from '@vega-ui/utils'
import { SwitchSize, SwitchVariant } from './types';
import { SwitchProvider } from './contexts';
import { Slot } from '../Slot';

export interface SwitchProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * Visual variant of the checkbox, for theme or context switching.
   */
  variant?: SwitchVariant

  /**
   * Size of the checkbox input and its visual marker.
   */
  size?: SwitchSize

  /**
   * Ref to the native label element, or to the child element with `asChild`.
   */
  ref?: Ref<HTMLLabelElement>

  /**
   * Renders the switch as its only child instead of a `<label>`, for a switch inside another label.
   */
  asChild?: boolean
}

/** A Switch is a UI component that allows users to toggle between two opposing states, such as on and off, typically representing a binary setting or preference. */
export const Switch: FC<SwitchProps> = ({
  ref,
  asChild,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const Element = asChild ? Slot : 'label'

  return (
    <SwitchProvider size={size} variant={variant}>
      <Element
        ref={ref}
        data-size={size}
        data-variant={variant}
        className={csx(style.switch, className)}
        {...props}
      >
        {children}
      </Element>
    </SwitchProvider>
  )
}

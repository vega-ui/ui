import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { Slot } from '../Slot';
import { ButtonHTMLAttributes, FC, ReactNode, Ref } from 'react';
import { ButtonBaseVariant, ButtonBaseAppearance } from './types';

export interface ButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Defines the visual style of the button, affecting color schemes and emphasis.
   * Without it the button follows the variant of the group around it, `'primary'` outside one.
   */
  variant?: ButtonBaseVariant

  /**
   * Adjusts the button's structural appearance (background, border, etc.).
   */
  appearance?: ButtonBaseAppearance

  /**
   * Disables the button when true.
   * Prevents user interaction and applies a visually disabled state.
   * With `asChild` it is set on the child, like any other prop; a link has
   * no `disabled`, so give it `aria-disabled` and no `href` instead.
   */
  disabled?: boolean

  /**
   * Optional custom CSS class for the button element.
   * Useful for design system overrides or scoped styles.
   */
  className?: string

  /**
   * When true, renders the button as a child component using `Slot` (e.g., from Radix UI).
   * Enables polymorphic rendering — useful for making the button act as a link or custom tag.
   */
  asChild?: boolean

  /**
   * Content of the button — text, icon, or any React node.
   */
  children?: ReactNode

  /**
   * Ref forwarded to the native `<button>` element.
   * Allows direct DOM access for focus management or measuring.
   */
  ref?: Ref<HTMLButtonElement>
}

export const ButtonBase: FC<ButtonBaseProps> = ({
 className,
 asChild,
 children,
 disabled,
 variant,
 appearance = 'fill',
 ref,
 ...props
}) => {
  const Element = asChild ? Slot : 'button';

  return (
    <Element
      {...props}
      disabled={disabled}
      data-variant={variant}
      data-appearance={appearance}
      ref={ref}
      className={csx(style.buttonBase, className)}
    >
      {children}
    </Element>
  )
}
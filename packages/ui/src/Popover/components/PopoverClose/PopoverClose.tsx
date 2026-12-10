'use client';

import { ButtonHTMLAttributes, FC, Ref } from 'react';
import { Slot } from '../../../Slot';
import { usePopoverInternalContext } from '../../contexts';

export interface PopoverCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * If true, renders the close action as its child element using `Slot`,
   * so any button of your own closes the popover.
   *
   * @default false
   */
  asChild?: boolean

  /**
   * Ref forwarded to the underlying button.
   */
  ref?: Ref<HTMLButtonElement>
}

/** The PopoverClose component is a button that closes the popover, with no styles of its own: render your own button inside it with asChild */
export const PopoverClose: FC<PopoverCloseProps> = ({ asChild, children, ...props }) => {
  const Element = asChild ? Slot : 'button'

  const { contentId } = usePopoverInternalContext()

  return (
    <Element type='button' popoverTarget={contentId} popoverTargetAction='hide' {...props}>
      {children}
    </Element>
  )
}

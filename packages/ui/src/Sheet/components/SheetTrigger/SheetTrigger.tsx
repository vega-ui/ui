'use client';

import { ButtonHTMLAttributes, FC, MouseEvent, Ref } from 'react';
import { createInput } from '@vega-ui/core';
import { Slot } from '../../../Slot';
import { useSheetInternalContext } from '../../contexts';
import { OPEN_DIALOG } from '@vega-ui/widgets/modal-dialog';

export interface SheetTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * If true, renders the trigger as a custom element using a Slot.
   * Allows flexible composition with custom elements like <a>, <div>, or icon buttons.
   *
   * @default false
   */
  asChild?: boolean

  /**
   * Ref forwarded to the underlying trigger element.
   * Useful for focus management or external control.
   */
  ref?: Ref<HTMLButtonElement>
}

/** The SheetTrigger component is the interactive element—typically a button or a slotted custom element—that opens a Sheet, supporting flexible rendering with the asChild prop for advanced composition */
export const SheetTrigger: FC<SheetTriggerProps> = ({ asChild, children, onClick: _onClick, ...props }) => {
  const Element = asChild ? Slot : 'button'

  const { handle } = useSheetInternalContext()

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    _onClick?.(event)
    if (event.defaultPrevented) return

    handle.send(createInput(OPEN_DIALOG))
  }

  return (
    <Element
      type={Element === 'button' ? 'button' : undefined}
      aria-haspopup='dialog'
      onClick={onClick}
      {...props}
    >
      {children}
    </Element>
  )
}

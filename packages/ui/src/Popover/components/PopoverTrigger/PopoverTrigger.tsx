'use client';

import { ButtonHTMLAttributes, FC, Ref } from 'react';
import { Slot } from '../../../Slot';
import { usePopoverInternalContext } from '../../contexts';
import { useOutput } from '../../../internals/widget';
import { popoverWidget } from '@vega-ui/widgets/popover';
import { withAnchorName } from '../../../internals/anchor';

export interface PopoverTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * If true, renders the trigger as its child element using a `Slot`.
   * The child must be a button: the browser opens the popover through its `popovertarget`.
   */
  asChild?: boolean

  /**
   * Ref forwarded to the underlying trigger element.
   * Useful for focus control, measurement, or integrations.
   */
  ref?: Ref<HTMLButtonElement>
}

/** The PopoverTrigger component is the button that toggles a Popover through the native `popovertarget`, supporting flexible rendering through the asChild prop */
export const PopoverTrigger: FC<PopoverTriggerProps> = ({
  ref,
  asChild,
  style,
  children,
  ...props
}) => {
  const Element = asChild ? Slot : 'button'

  const { handle, contentId, anchorName, anchored } = usePopoverInternalContext()
  const attrs = useOutput(handle, popoverWidget.output.trigger)

  return (
    <Element
      type={Element === 'button' ? 'button' : undefined}
      popoverTarget={contentId}
      {...attrs}
      style={anchored ? style : withAnchorName(anchorName, style)}
      {...props}
      ref={ref}
    >
      {children}
    </Element>
  )
}

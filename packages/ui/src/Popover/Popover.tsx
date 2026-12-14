'use client';
import { FC, ReactNode, useCallback, useId, useState } from 'react';
import { createInput } from '@vega-ui/core';
import { useWidget } from '../internals/widget';
import { PopoverProvider } from './contexts';
import { CLOSE_POPOVER, popoverWidget } from '@vega-ui/widgets/popover';
import { anchorNameOf, Placement } from '../internals/anchor';

export interface PopoverProps {
  /**
   * The trigger and content elements for the popover.
   * Should include `PopoverTrigger` and `PopoverContent` components.
   */
  children?: ReactNode

  /**
   * Preferred placement of the popover relative to its trigger (e.g., 'top', 'bottom-start').
   * The popover moves to the opposite side when there is no room.
   */
  placement?: Placement

  /**
   * Controls the open state of the popover.
   * When set, the component becomes controlled.
   */
  open?: boolean

  /**
   * Initial open state for uncontrolled usage.
   */
  defaultOpen?: boolean

  /**
   * Callback fired when the open state changes.
   *
   * @param state - The new open state (`true` or `false`)
   */
  onChangeOpen?(state: boolean): void
}

/** A Popover is a UI component that displays additional content or information in a small overlay, typically triggered by a user action, such as clicking or hovering over an element. It is often used for tooltips, details, or extra options */
export const Popover: FC<PopoverProps> = ({
  placement = 'bottom',
  open: controlledOpen,
  defaultOpen = false,
  onChangeOpen,
  children,
}) => {
  const handle = useWidget(popoverWidget, { open: controlledOpen, defaultOpen, onChangeOpen })
  const id = useId();
  const [anchor, setAnchor] = useState<Element | null>(null);
  const [contentId, setContentId] = useState(id);
  const setContent = useCallback((element: HTMLElement | null) => setContentId(element?.id || id), [id]);

  return (
    <PopoverProvider
      handle={handle}
      close={() => void handle.send(createInput(CLOSE_POPOVER))}
      contentId={contentId}
      placement={placement}
      anchorName={anchorNameOf(id)}
      anchored={anchor !== null}
      setAnchor={setAnchor}
      setContent={setContent}
    >
      {children}
    </PopoverProvider>
  )
}

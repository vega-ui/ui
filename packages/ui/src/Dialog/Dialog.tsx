'use client';

import { FC, ReactNode } from 'react';
import { useWidget } from '../internals/widget';
import { DialogProvider } from './contexts';
import { modalDialogWidget } from '@vega-ui/widgets/modal-dialog';

export interface DialogProps {
  /**
   * Whether the modal is currently open.
   * When provided, the modal becomes a controlled component.
   */
  open?: boolean
  
  /**
   * Whether the modal is default open.
   */
  defaultOpen?: boolean

  /**
   * Callback fired when the modal's open state changes.
   * Receives the next boolean state.
   */
  onChangeOpen?(state: boolean): void

  /**
   * Whether the dialog is modal. A non-modal dialog has no backdrop, doesn't move focus into itself or trap it,
   * and leaves the page scrollable and interactive, like a dialog opened with `show()` instead of `showModal()`.
   * Unlike `show()`, it still opens in the top layer, above every stacking context.
   * Close requests such as `Escape` don't apply to a non-modal dialog.
   *
   * @default true
   */
  modal?: boolean

  /**
   * The content rendered inside the dialog.
   * Can include headings, text, actions, and nested components.
   */
  children?: ReactNode | ReactNode[]
}

/** A Dialog is a UI component that displays content in a layer above the main page, often used for alerts, forms, or confirmations, requiring user interaction before returning to the main content */
export const Dialog: FC<DialogProps> = ({
  open: controlledOpen,
  onChangeOpen,
  defaultOpen = false,
  modal = true,
  children,
}) => {
  const handle = useWidget(modalDialogWidget, { modal, open: controlledOpen, defaultOpen, onChangeOpen })

  return (
    <DialogProvider handle={handle}>
      {children}
    </DialogProvider>
  )
}
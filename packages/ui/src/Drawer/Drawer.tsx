'use client';

import { FC, ReactNode } from 'react';
import { useWidget } from '../internals/widget';
import { DrawerProvider } from './contexts';
import { DrawerPosition } from './types';
import { drawerWidget } from '@vega-ui/widgets/drawer';

export interface DrawerProps {
  /**
   * Controls whether the drawer is default open.
   */
  defaultOpen?: boolean;

  /**
   * Controls whether the drawer is open.
   * When provided, the component becomes controlled.
   */
  open?: boolean

  /**
   * Callback fired when the drawer's open state changes.
   * Receives the new state as a boolean.
   */
  onChangeOpen?: (value: boolean) => void

  /**
   * Defines from which side of the screen the drawer appears. `start` and `end` follow the writing direction,
   * like CSS logical properties: in right-to-left text `end` is the left side.
   */
  position?: DrawerPosition

  /**
   * Whether the drawer is modal. A non-modal drawer has no backdrop, doesn't move focus into itself or trap it,
   * and leaves the page scrollable and interactive, like a dialog opened with `show()` instead of `showModal()`.
   * Close requests such as `Escape` don't apply to a non-modal drawer.
   *
   * @default true
   */
  modal?: boolean

  /**
   * The content to display inside the drawer.
   * Typically, includes navigation, settings, or forms.
   */
  children?: ReactNode
}

/** A Drawer is a UI component that slides in from the side of the screen to display additional content or navigation options, often used for menus or sidebars */
export const Drawer: FC<DrawerProps> = ({
  position = 'end',
  modal = true,
  defaultOpen = false,
  open: controlledOpen,
  onChangeOpen,
  children,
}) => {
  const handle = useWidget(drawerWidget, { position, modal, open: controlledOpen, defaultOpen, onChangeOpen })

  return (
    <DrawerProvider handle={handle} position={position}>
      {children}
    </DrawerProvider>
  )
}

'use client';
import { FC, ReactNode } from 'react';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { CollapsibleProvider } from './contexts';
import { collapsibleWidget } from '@vega-ui/widgets/collapsible';

export interface CollapsibleProps {
  /**
   * Controls whether the collapsible content is expanded.
   * If provided, the component acts as a controlled component.
   */
  open?: boolean
  
  /**
   * Controls whether the collapsible content default is expanded.
   */
  defaultOpen?: boolean;
  
  /**
   * Callback fired when the open state changes.
   * Called with the next boolean value when toggled.
   */
  onChangeOpen?: (value: boolean) => void

  /**
   * Optional callback that fires when the hidden (visibility) state changes.
   * This can differ from `open` if animations or delays are used.
   */
  onChangeHidden?: (value: boolean) => void

  /**
   * The content to render inside the collapsible container.
   * Can be a single node or a list of React nodes.
   */
  children?: ReactNode | ReactNode[]
}

/** The Collapsible component toggles visibility of its content, supporting controlled state and optional lifecycle callbacks for open and hidden changes */
export const Collapsible: FC<CollapsibleProps> = ({
  open,
  defaultOpen = false,
  onChangeOpen,
  onChangeHidden,
  children
}) => {
  const handle = useWidget(collapsibleWidget, { open, defaultOpen, onChangeOpen, onChangeHidden }, widgetEnvironment)

  return (
    <CollapsibleProvider handle={handle}>
      {children}
    </CollapsibleProvider>
  )
}

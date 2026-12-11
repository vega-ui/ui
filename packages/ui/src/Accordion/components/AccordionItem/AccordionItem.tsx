'use client';
import { FC, HTMLAttributes } from 'react';
import { createInput } from '@vega-ui/core';
import { useItem, useSnapshot } from '../../../internals/widget';
import { Collapsible } from '../../../Collapsible';
import style from './style.module.css'
import { AccordionItemProvider, useAccordionInternalContext } from '../../contexts';
import { isOpen, TOGGLE_ITEM } from '@vega-ui/widgets/accordion';
import { AccordionSize } from '../../types';
import { csx } from '@vega-ui/utils';

export interface AccordionItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Unique identifier for this accordion item.
   * Used for managing open state within the accordion group.
   */
  value: string
  
  /**
   * Controls the size of the trigger and affects typography and spacing.
   * Falls back to context value if not provided.
   */
  size?: AccordionSize
}

/** The AccordionItem component represents an individual collapsible section within an accordion group, opened and closed through the Accordion's `expanded` values, with a customizable trigger slot and optional visual separation from adjacent items */
export const AccordionItem: FC<AccordionItemProps> = ({
  size,
  className,
  value,
  children,
  ...props
}) => {
  const { handle, size: _size } = useAccordionInternalContext()
  const open = useSnapshot(handle, (state) => isOpen(state, value))
  const register = useItem(handle, value)

  const changeOpen = (next: boolean) => handle.send(createInput(TOGGLE_ITEM, { value, to: next }))

  return (
    <AccordionItemProvider value={value} open={open} size={size ?? _size} changeOpen={changeOpen}>
      <li className={csx(className, style.item)} {...props} ref={register}>
        <Collapsible open={open} onChangeOpen={changeOpen}>
          {children}
        </Collapsible>
      </li>
    </AccordionItemProvider>
  )
}
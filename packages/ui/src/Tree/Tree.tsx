'use client';

import { HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { useMergeRefs } from '@vega-ui/hooks';
import { TreeEntry, TreeSelected, TreeSelection, treeWidget } from '@vega-ui/widgets/tree';
import { useOutput, useWidget, widgetEnvironment } from '../internals/widget';
import { TreeProvider } from './contexts';
import { TreeSize, TreeValue } from './types';
import style from './style.module.css';

export interface TreeProps<Multiple extends boolean = false> extends Omit<HTMLAttributes<HTMLUListElement>, 'defaultValue'> {
  /**
   * Values of the expanded items (controlled).
   */
  expanded?: string[]

  /**
   * Values of the items expanded on mount (uncontrolled).
   */
  defaultExpanded?: string[]

  /**
   * Callback fired with the values of the expanded items when an item opens or closes.
   */
  onChangeExpanded?(expanded: string[]): void

  /**
   * Allows selecting several items.
   * Determines the structure of `value`: an array when true.
   */
  multiple?: Multiple

  /**
   * The currently selected value (controlled). Without `multiple`, `value`, `defaultValue` and `onChangeValue` the items are not selectable.
   * Without `multiple`, `null` clears the selection.
   */
  value?: TreeValue<Multiple>

  /**
   * The default selected value (uncontrolled).
   */
  defaultValue?: NoInfer<TreeValue<Multiple>>

  /**
   * Callback fired when the selection changes.
   *
   * @param value - The selected value, shaped by `multiple`
   */
  onChangeValue?(value: TreeValue<Multiple>): void

  /**
   * Visual size of the items.
   */
  size?: TreeSize

  /**
   * Prevents interaction and removes the tree from the tab order.
   */
  disabled?: boolean

  /**
   * Enables moving to an item by typing the start of its label.
   */
  typeahead?: boolean

  /**
   * Ref forwarded to the <ul role="tree"> element.
   */
  ref?: Ref<HTMLUListElement>
}

/** A Tree shows items nested in expandable groups, like folders and files. The arrow keys move between the visible items, Right and Left open and close them. Name it with `aria-label` or `aria-labelledby`. */
export const Tree = <Multiple extends boolean = false>({
  expanded,
  defaultExpanded,
  onChangeExpanded,
  multiple,
  value,
  defaultValue,
  onChangeValue,
  size = 'md',
  disabled = false,
  typeahead = true,
  className,
  children,
  ref,
  ...props
}: TreeProps<Multiple>) => {
  const selectable = value !== undefined || defaultValue !== undefined || onChangeValue !== undefined
  let selection: TreeSelection | undefined
  if (multiple) selection = 'multiple'
  else if (selectable) selection = 'single'

  const handle = useWidget(treeWidget, (items: readonly TreeEntry[]) => ({
    items,
    selection,
    disabled,
    typeahead,
    expanded,
    defaultExpanded,
    onChangeExpanded: (next: readonly string[]) => onChangeExpanded?.([...next]),
    value,
    defaultValue,
    onChangeValue: onChangeValue as ((value: TreeSelected) => void) | undefined,
  }), widgetEnvironment)
  const attrs = useOutput(handle, treeWidget.output.root)
  const rootRef = useMergeRefs([handle.root, ref])

  return (
    <TreeProvider handle={handle}>
      <ul ref={rootRef} className={csx(style.tree, className)} data-size={size} {...handle.listen(attrs, props)}>
        {children}
      </ul>
    </TreeProvider>
  )
}

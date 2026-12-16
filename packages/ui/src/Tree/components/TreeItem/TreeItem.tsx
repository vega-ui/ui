'use client';

import { CSSProperties, FC, HTMLAttributes, Ref, useCallback, useMemo, useRef } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { itemPart } from '@vega-ui/widgets/tree';
import { useOutput } from '../../../internals/widget';
import { TreeItemProvider, useTreeContext, useTreeItemContext } from '../../contexts';
import style from './style.module.css';

export interface TreeItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'id'> {
  /**
   * Value of the item, used by `expanded` and `value` of Tree. Unique in the tree.
   */
  value: string

  /**
   * Keeps the item focusable but stops it from opening, closing and being selected.
   */
  disabled?: boolean

  /**
   * Plain text of this item, used instead of the text of its TreeItemLabel for typeahead.
   */
  label?: string

  /**
   * Ref forwarded to the <li role="treeitem"> element.
   */
  ref?: Ref<HTMLLIElement>
}

/** TreeItem is one node of the tree. It holds a TreeItemLabel with the visible row and, for a node with children, a TreeGroup. */
export const TreeItem: FC<TreeItemProps> = ({
  value,
  disabled = false,
  label,
  className,
  style: inline,
  children,
  ref,
  ...props
}) => {
  const { handle } = useTreeContext()
  const { value: parent, ancestors: parentAncestors } = useTreeItemContext()
  const spoken = useRef('')
  const ancestors = useMemo(() => (parent === null ? parentAncestors : [...parentAncestors, parent]), [parent, parentAncestors])
  const level = ancestors.length + 1
  const register = useCallback(
    (element: HTMLLIElement | null) => {
      handle.elements.setItem(value, element, element ? { parent, disabled, label: label ?? spoken.current } : undefined)
    },
    [handle, value, parent, disabled, label],
  )
  const announce = useCallback(
    (text: string) => {
      if (text === spoken.current) return

      spoken.current = text
      const item = handle.elements.item(value)
      if (item) handle.elements.setItem(value, item, { parent, disabled, label: text })
    },
    [handle, value, parent, disabled],
  )
  const itemRef = useMergeRefs([register, ref])
  const attrs = useOutput(handle, itemPart, value, { disabled, ancestors })

  return (
    <TreeItemProvider value={value} ancestors={ancestors} disabled={disabled} announce={label === undefined ? announce : undefined}>
      <li
        ref={itemRef}
        className={csx(style.treeItem, className)}
        style={{ '--tree-level': level, ...inline } as CSSProperties}
        {...handle.merge(attrs, props)}
      >
        {children}
      </li>
    </TreeItemProvider>
  )
}

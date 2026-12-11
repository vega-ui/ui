'use client';

import { CSSProperties, FC, HTMLAttributes, Ref, useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { itemPart, LABEL } from '@vega-ui/widgets/tree';
import { useOutput } from '../../../internals/widget';
import { TreeItemProvider, useTreeContext, useTreeItemContext } from '../../contexts';
import { getSpokenText } from '../../helpers';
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
      spoken.current = getSpokenText(handle.elements.part(LABEL, value))
      handle.elements.setItem(value, element, element ? { parent, disabled, label: label ?? spoken.current } : undefined)
    },
    [handle, value, parent, disabled, label],
  )

  useLayoutEffect(() => {
    if (label !== undefined) return

    let row: Element | null = null
    let observer: MutationObserver | null = null
    const reread = () => {
      const item = handle.elements.item(value)
      const text = getSpokenText(row)
      if (!item || text === spoken.current) return

      spoken.current = text
      handle.elements.setItem(value, item, { parent, disabled, label: text })
    }
    const watch = () => {
      const next = handle.elements.part(LABEL, value)
      if (next === row) return

      row = next
      observer?.disconnect()
      reread()
      if (!row) return

      observer = new MutationObserver(reread)
      observer.observe(row, { subtree: true, childList: true, characterData: true, attributeFilter: ['aria-hidden'] })
    }

    watch()
    const unsubscribe = handle.elements.subscribe(watch)

    return () => {
      unsubscribe()
      observer?.disconnect()
    }
  }, [handle, value, parent, disabled, label])
  const itemRef = useMergeRefs([register, ref])
  const attrs = useOutput(handle, itemPart, value, { disabled, ancestors })

  return (
    <TreeItemProvider value={value} ancestors={ancestors} disabled={disabled}>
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

'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { LABEL, labelPart } from '@vega-ui/widgets/tree';
import { useOutput, usePart } from '../../../internals/widget';
import { useTreeContext, useTreeItemContext } from '../../contexts';
import style from './style.module.css';

export interface TreeItemLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  /**
   * Ref forwarded to the <div> element.
   */
  ref?: Ref<HTMLDivElement>
}

/** TreeItemLabel is the visible row of a TreeItem and its accessible name: put the text, icons and a TreeItemTrigger in it, but no buttons, since all of it names the item. Enter clicks it, so the action of the item goes on its `onClick`. */
export const TreeItemLabel: FC<TreeItemLabelProps> = ({
  className,
  ref,
  ...props
}) => {
  const { handle } = useTreeContext()
  const { value, disabled } = useTreeItemContext()
  const key = value ?? ''
  const attrs = useOutput(handle, labelPart, key, { disabled })
  const register = usePart(handle, LABEL, labelPart, key)
  const labelRef = useMergeRefs([register, ref])

  return (
    <div
      ref={labelRef}
      className={csx(style.treeItemLabel, className)}
      {...handle.merge(attrs, props)}
    />
  )
}

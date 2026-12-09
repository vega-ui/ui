'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { TRIGGER, triggerPart } from '@vega-ui/widgets/tree';
import { useOutput, usePart } from '../../../internals/widget';
import { useTreeContext, useTreeItemContext } from '../../contexts';
import style from './style.module.css';

export interface TreeItemTriggerProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Ref forwarded to the <span> element.
   */
  ref?: Ref<HTMLSpanElement>
}

/** TreeItemTrigger opens and closes its TreeItem on a click. It is hidden from assistive technologies and stays out of the tab order: the keyboard opens items with Right and Left. Pass the glyph as children. */
export const TreeItemTrigger: FC<TreeItemTriggerProps> = ({
  className,
  ref,
  ...props
}) => {
  const { handle } = useTreeContext()
  const { value } = useTreeItemContext()
  const key = value ?? ''
  const attrs = useOutput(handle, triggerPart, key)
  const register = usePart(handle, TRIGGER, triggerPart, key)
  const triggerRef = useMergeRefs([register, ref])

  return (
    <span
      ref={triggerRef}
      className={csx(style.treeItemTrigger, className)}
      {...handle.merge(attrs, props)}
    />
  )
}

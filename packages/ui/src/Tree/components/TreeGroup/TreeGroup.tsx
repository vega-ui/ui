'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { GROUP, groupPart } from '@vega-ui/widgets/tree';
import { useOutput, usePart } from '../../../internals/widget';
import { useTreeContext, useTreeItemContext } from '../../contexts';
import style from './style.module.css';

export interface TreeGroupProps extends HTMLAttributes<HTMLUListElement> {
  /**
   * Ref forwarded to the <ul role="group"> element.
   */
  ref?: Ref<HTMLUListElement>
}

/** TreeGroup holds the child items of a TreeItem and makes it a node that opens. A closed group stays mounted and is found by the browser's find in page, which opens it. An empty group with `aria-busy` marks children that are still loading. */
export const TreeGroup: FC<TreeGroupProps> = ({
  className,
  ref,
  ...props
}) => {
  const { handle } = useTreeContext()
  const { value } = useTreeItemContext()
  const key = value ?? ''
  const attrs = useOutput(handle, groupPart, key)
  const register = usePart(handle, GROUP, groupPart, key)
  const groupRef = useMergeRefs([register, ref])

  return (
    <ul
      ref={groupRef}
      className={csx(style.treeGroup, className)}
      {...handle.merge(attrs, props)}
    />
  )
}

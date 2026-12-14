'use client';

import { createContext } from '../../../internals/context';
import { createHandle, useChange, WidgetHandle } from '../../../internals/widget';
import { PageControlSize } from '../../types';
import { PageControlItemData, pageControlShape, pageControlWidget } from '@vega-ui/widgets/page-control';

export type PageControlHandle = WidgetHandle<typeof pageControlShape, PageControlItemData>

export interface PageControlInternalContextState {
  handle: PageControlHandle
  active?: number
  size?: PageControlSize
}

export const [PageControlProvider, usePageControlInternalContext] = createContext<PageControlInternalContextState>('PageControlContext', () => ({
  handle: createHandle(pageControlWidget, { items: [] }, { id: 'pagecontrol' }),
  active: undefined,
  size: 'md',
}))

export interface PageControlContextState {
  active: number | undefined
  size: PageControlSize
  changeActive(index: number): void
}

export const usePageControlContext = (): PageControlContextState => {
  const { handle, active, size = 'md' } = usePageControlInternalContext()
  const changeActive = useChange(handle, 'active')

  return { active, size, changeActive }
}

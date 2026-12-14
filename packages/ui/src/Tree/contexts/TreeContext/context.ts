'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { TreeItemData, treeShape, treeWidget } from '@vega-ui/widgets/tree';

export type TreeHandle = WidgetHandle<typeof treeShape, TreeItemData>

export interface TreeContextState {
  handle: TreeHandle
}

export const [TreeProvider, useTreeContext] = createContext<TreeContextState>('TreeContext', () => ({
  handle: createHandle(treeWidget, { items: [], selection: undefined, disabled: false, typeahead: true }, { id: 'tree' }),
}))

'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { TokenItemData, tokenGroupShape, tokenGroupWidget } from '@vega-ui/widgets/token-group';

export type TokenGroupHandle = WidgetHandle<typeof tokenGroupShape, TokenItemData>

export interface TokenGroupContextState {
  handle: TokenGroupHandle
  disabled?: boolean
}

export const [TokenGroupProvider, useTokenGroupContext] = createContext<TokenGroupContextState>('TokenGroupContext', () => ({
  handle: createHandle(tokenGroupWidget, { items: [], selection: 'none', disabled: false }, { id: 'token-group' }),
}))

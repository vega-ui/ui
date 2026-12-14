'use client';

import { createContext } from '../../../internals/context';

export interface ToastItemContextState {
  toastKey: string
  content: unknown
  index: number
}

export interface ToastContextState<Content> {
  /** The key the queue gave the toast. */
  key: string
  /** The content passed to `queue.add()`. */
  content: Content
  /** The place of the toast in the stack, 0 for the newest. */
  index: number
}

export const [ToastItemProvider, useToastItemContext] = createContext<ToastItemContextState>('ToastContext', () => ({
  toastKey: '',
  content: undefined,
  index: 0,
}))

export const useToastContext = <Content = unknown>(): ToastContextState<Content> => {
  const { toastKey, content, index } = useToastItemContext()

  return { key: toastKey, content: content as Content, index }
}

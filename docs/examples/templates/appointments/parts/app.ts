import { createContext, useContext } from 'react';
import type { ToastQueue } from '@vega-ui/react';
import type { Api } from '../data';
import type { Notice } from './Notices';

export interface AppValue {
  api: Api
  compact: boolean
  notices: ToastQueue<Notice>
  root: HTMLElement | null
}

export const AppContext = createContext<AppValue | null>(null);

export function useApp() {
  const value = useContext(AppContext);
  if (value === null) throw new Error('useApp is used outside AppointmentsTemplate');
  return value;
}

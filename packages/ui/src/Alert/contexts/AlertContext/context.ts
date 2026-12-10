'use client';

import { createContext } from '../../../internals/context';
import { AlertAppearance, AlertVariant } from '../../types';

export interface AlertContextState {
  variant: AlertVariant
  appearance: AlertAppearance
}

export const [AlertProvider, useAlertContext] = createContext<AlertContextState>('AlertContext', {
  variant: 'info',
  appearance: 'fill',
})
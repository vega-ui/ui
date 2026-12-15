'use client';

import { PhoneCountry, phoneNumbering } from '@vega-ui/i18n';
import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { phoneFieldShape, phoneFieldWidget } from '@vega-ui/widgets/phone-field';

export interface PhoneFieldInternalContextState {
  handle: WidgetHandle<typeof phoneFieldShape>
  disabled?: boolean
}

export const [PhoneFieldProvider, usePhoneFieldInternalContext] = createContext<PhoneFieldInternalContextState>('PhoneFieldContext', () => ({
  handle: createHandle(phoneFieldWidget, { strict: true, numbering: phoneNumbering }, { id: 'phone-field' }),
}))

export interface PhoneFieldContextState {
  value: string
  country: PhoneCountry
  disabled: boolean
  changeValue(value: string): void
  changeCountry(country: PhoneCountry): void
}

const tracked = {
  value: (state: typeof phoneFieldShape.__snapshot) => state.value,
  country: (state: typeof phoneFieldShape.__snapshot) => state.country,
}

export const usePhoneFieldContext = (): PhoneFieldContextState => {
  const { handle, disabled = false } = usePhoneFieldInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeCountry = useChange(handle, 'country')

  return useTracked(handle, tracked, { disabled, changeValue, changeCountry })
}

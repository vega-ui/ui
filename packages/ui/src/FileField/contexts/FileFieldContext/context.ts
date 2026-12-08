'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { fileFieldShape, fileFieldWidget } from '@vega-ui/widgets/file-field';

export interface FileFieldInputConstraints {
  accept: string
  multiple: boolean
}

export interface FileFieldContextState {
  handle: WidgetHandle<typeof fileFieldShape>
  disabled?: boolean
  constraints?: FileFieldInputConstraints
  constrain(constraints: FileFieldInputConstraints): void
}

export const [FileFieldProvider, useFileFieldContext] = createContext<FileFieldContextState>('FileFieldContext', {
  handle: createHandle(fileFieldWidget, { disabled: false, onChangeFiles: undefined }, { id: 'file-field' }),
  constrain: () => undefined,
})

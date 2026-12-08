'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { createInput } from '@vega-ui/core';
import { useMergeRefs } from '@vega-ui/hooks';
import { useOutput, useWidget, widgetEnvironment } from '../internals/widget';
import { useFileFieldContext } from '../FileField/contexts';
import { Slot } from '../Slot';
import { ACCEPT_FILES } from '@vega-ui/widgets/file-field';
import { fileTargetWidget } from '@vega-ui/widgets/file-target';

export interface FileTargetProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * File types the target accepts, like the `accept` of a native file input:
   * extensions such as `.pdf`, types such as `image/png` and groups such as
   * `image/*`, separated by commas. While files are dragged only their types
   * are known, so extensions are checked on the drop.
   * Inside a FileField it defaults to the `accept` of its FileFieldInput.
   */
  accept?: string

  /**
   * Accepts several files at once; without it a drop or a paste of several
   * files is rejected whole, like a native file input without `multiple`.
   * Inside a FileField it defaults to the `multiple` of its FileFieldInput.
   */
  multiple?: boolean

  /**
   * Stops taking files: a drag passes over the target, and a paste inside it
   * pastes as usual. Inside a FileField it follows the `disabled` of the field.
   */
  disabled?: boolean

  /**
   * Called with the files dropped or pasted on the target that it accepts.
   */
  onAcceptFiles?(files: readonly File[]): void

  /**
   * Called with the files dropped or pasted on the target that it does not
   * accept: those `accept` does not match, or all of them when it takes one
   * file and several came.
   */
  onRejectFiles?(files: readonly File[]): void

  /**
   * Makes its only child the target instead of a `div`.
   */
  asChild?: boolean

  /**
   * Ref forwarded to the target element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * FileTarget takes files dropped on it or pasted while the focus is inside
 * it. It draws nothing of its own: any element becomes a target, a whole
 * chat window, the body of a message or the preview of an avatar. It marks
 * itself with `data-dragging` while files it accepts are dragged over it and
 * with `data-rejecting` while it cannot accept them, and the pointer shows
 * whether a drop is allowed.
 *
 * Dragging is not the only way: keep a FileField next to it, so the files
 * can be chosen with a click or the keyboard. Inside a FileField it puts the
 * files it accepts into the input of the field.
 */
export const FileTarget: FC<FileTargetProps> = ({ accept, multiple, disabled, onAcceptFiles, onRejectFiles, asChild, ref, children, ...props }) => {
  const field = useFileFieldContext()
  const constraints = field.constraints
  const acceptFiles = (files: readonly File[]) => {
    onAcceptFiles?.(files)
    if (constraints === undefined) return

    void field.handle.send(createInput(ACCEPT_FILES, { files }))
  }
  const handle = useWidget(fileTargetWidget, {
    accept: accept ?? constraints?.accept ?? '',
    multiple: multiple ?? constraints?.multiple ?? false,
    disabled: disabled ?? field.disabled ?? false,
    onAcceptFiles: acceptFiles,
    onRejectFiles,
  }, widgetEnvironment)
  const attrs = useOutput(handle, fileTargetWidget.output.root)
  const mergedRef = useMergeRefs([handle.root, ref])
  const Element = asChild ? Slot : 'div'

  return <Element ref={mergedRef} {...handle.listen(attrs, props)}>{children}</Element>
}

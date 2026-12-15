'use client';
import { HTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { TokenGroupEntry, TokenGroupSelected, tokenGroupWidget } from '@vega-ui/widgets/token-group';
import { useOutput, useWidget } from '../internals/widget';
import { TokenGroupProvider } from './contexts';
import { TokenGroupValue, TokenSelection, TokenSize } from './types';
import style from './style.module.css'

export interface TokenGroupProps<Selection extends TokenSelection = 'none'> extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /**
   * Whether tokens can be selected: one, several or none.
   * Determines the structure of `value`: an array for `'multiple'`.
   * @default 'none'
   */
  selection?: Selection

  /**
   * The selected value (controlled). `null` clears a single selection.
   */
  value?: TokenGroupValue<Selection>

  /**
   * The selected value on mount (uncontrolled).
   */
  defaultValue?: NoInfer<TokenGroupValue<Selection>>

  /**
   * Callback fired when the selection changes.
   *
   * @param value - The selected value, shaped by `selection`
   */
  onChangeValue?(value: TokenGroupValue<Selection>): void

  /**
   * Size of the tokens.
   * @default 'md'
   */
  size?: TokenSize

  /**
   * Prevents selecting and removing tokens and removes the group from the tab order.
   */
  disabled?: boolean

  /**
   * Ref forwarded to the <div role="grid"> element.
   */
  ref?: Ref<HTMLDivElement>
}

/** TokenGroup is a grid of Token in one TokenList, like the values chosen in a Combobox shown next to it. Tab enters it once, on a token and then its TokenRemove, the arrow keys move between the tokens, Space selects one, and Delete or Backspace presses the TokenRemove of the focused token. When the token holding the focus is removed, the focus moves to the next token, to the previous one after the last, or to the element before the group when no token is left, so keep the group rendered while it is empty. Name it with `aria-label` or `aria-labelledby`. */
export const TokenGroup = <Selection extends TokenSelection = 'none'>({
  selection,
  value,
  defaultValue,
  onChangeValue,
  size = 'md',
  disabled = false,
  className,
  ref,
  ...props
}: TokenGroupProps<Selection>) => {
  const handle = useWidget(tokenGroupWidget, (items: readonly TokenGroupEntry[]) => ({
    items,
    selection,
    disabled,
    value,
    defaultValue,
    onChangeValue: onChangeValue as ((value: TokenGroupSelected) => void) | undefined,
  }))
  const attrs = useOutput(handle, tokenGroupWidget.output.root)
  const rootRef = useMergeRefs([handle.root, ref])

  return (
    <TokenGroupProvider handle={handle} disabled={disabled}>
      <div ref={rootRef} data-size={size} className={csx(style.group, className)} {...handle.listen(attrs, props)} />
    </TokenGroupProvider>
  )
}

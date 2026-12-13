'use client';
import { FC, LiHTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { tokenGroupWidget } from '@vega-ui/widgets/token-group';
import { useItem, useOutput } from '../../../internals/widget';
import { TokenProvider, useTokenGroupContext } from '../../contexts';
import style from './style.module.css';

export interface TokenProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'value'> {
  /**
   * The value the token stands for, unique in its TokenGroup.
   */
  value: string

  /**
   * Prevents selecting and removing the token; the arrow keys skip it.
   */
  disabled?: boolean

  /**
   * Ref forwarded to the <li role="gridcell"> element.
   */
  ref?: Ref<HTMLLIElement>
}

/** Token is one cell of a TokenList: its text and, when the value can be removed, a TokenRemove. */
export const Token: FC<TokenProps> = ({ value, disabled: _disabled, className, ref, ...props }) => {
  const { handle, disabled: groupDisabled } = useTokenGroupContext()
  const disabled = groupDisabled === true || _disabled === true
  const register = useItem(handle, value, { disabled })
  const attrs = useOutput(handle, tokenGroupWidget.output.item, value, { disabled })
  const tokenRef = useMergeRefs([register, ref])

  return (
    <TokenProvider value={value} disabled={disabled}>
      <li ref={tokenRef} className={csx(style.token, className)} {...handle.merge(attrs, props)} />
    </TokenProvider>
  )
}

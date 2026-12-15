'use client';
import { FC } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { REMOVE, tokenGroupWidget } from '@vega-ui/widgets/token-group';
import { useOutput, usePart } from '../../../internals/widget';
import { ButtonBase, ButtonBaseProps } from '../../../ButtonBase';
import { ButtonName } from '../../../Button';
import { useTokenContext, useTokenGroupContext } from '../../contexts';
import style from './style.module.css';

export type TokenRemoveProps = Omit<ButtonBaseProps, 'variant' | 'appearance'> & ButtonName

/** TokenRemove is the button that removes its Token: name it, like "Remove React", pass its glyph as children, and take the value away in `onClick`. Tab reaches the button of the focused token only, and Delete or Backspace on the token presses it too. */
export const TokenRemove: FC<TokenRemoveProps> = ({ className, type = 'button', disabled: _disabled, ref, ...props }) => {
  const { handle } = useTokenGroupContext()
  const { value, disabled: tokenDisabled } = useTokenContext()
  const attrs = useOutput(handle, tokenGroupWidget.output[REMOVE], value)
  const register = usePart(handle, REMOVE, tokenGroupWidget.output[REMOVE], value)
  const removeRef = useMergeRefs([register, ref])

  return (
    <ButtonBase
      ref={removeRef}
      type={type}
      disabled={tokenDisabled || _disabled}
      variant='secondary'
      appearance='transparent'
      className={csx(style.remove, className)}
      {...handle.merge(attrs, props)}
    />
  )
}

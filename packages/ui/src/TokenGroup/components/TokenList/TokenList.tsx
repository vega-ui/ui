import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export interface TokenListProps extends HTMLAttributes<HTMLUListElement> {
  /**
   * Ref forwarded to the <ul role="row"> element.
   */
  ref?: Ref<HTMLUListElement>
}

/** TokenList is the one row of a TokenGroup that holds its Token, wrapping onto new lines when they do not fit. */
export const TokenList: FC<TokenListProps> = ({ className, ...props }) => (
  <ul role='row' className={csx(style.list, className)} {...props} />
)

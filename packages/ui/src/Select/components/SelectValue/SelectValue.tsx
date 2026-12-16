import { FC, HTMLAttributes, ReactNode, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';
import { useSelectInternalContext } from '../../contexts';
import { useSnapshot } from '../../../internals/widget';
import { isEmptyOf } from '@vega-ui/widgets/select';

export interface SelectValueProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Placeholder text shown when no option is selected.
   *
   * Displayed while the value is `null`, or `''` when no option has that value.
   * Once a value is selected, the placeholder is replaced
   * by the selected option’s content.
   */
  placeholder?: string;

  /**
   * Content shown while an option is selected, in place of the copy of the selected option. Unlike the copy, it renders on the server.
   */
  children?: ReactNode;

  /**
   * Ref forwarded to the root span element.
   */
  ref?: Ref<HTMLSpanElement>;
}

/**
 * `SelectValue` is a visual component responsible for displaying
 * the current value of the Select inside the trigger (combobox).
 *
 * It shows either:
 * - the selected option’s content (passed as `children`), or
 * - a placeholder when no value is selected.
 *
 * Without `children` it shows a copy of the content of the selected option,
 * which exists only on the client and only while that option is rendered.
 * Pass the label as `children` when rendering on the server, when options are filtered,
 * or when the content of an option should not be copied.
 */
export const SelectValue: FC<SelectValueProps> = ({ className, placeholder, children, ref, ...props }) => {
  const { handle, setValueElement } = useSelectInternalContext()

  const hasSelected = !useSnapshot(handle, isEmptyOf)
  const hasPlaceholder = placeholder !== undefined
  const hasChildren = children !== undefined

  return (
    <span
      ref={ref}
      data-placeholder={(hasPlaceholder && !hasSelected) || undefined}
      className={csx(style.value, className)}
      {...props}
    >
      {hasSelected ? children : placeholder}
      {!hasChildren && <span ref={setValueElement} className={style.content} />}
    </span>
  )
}
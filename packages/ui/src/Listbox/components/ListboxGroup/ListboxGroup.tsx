import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { ListboxGroupProvider } from '../../contexts';
import styles from './style.module.css';

export interface ListboxGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Disables every option of the group, like the `disabled` of a native `optgroup`.
   */
  disabled?: boolean

  /**
   * Ref forwarded to the group element.
   */
  ref?: Ref<HTMLDivElement>
}

/** A ListboxGroup groups related options like a native `optgroup`. Name it with `aria-labelledby` pointing to your heading, or with `aria-label` */
export const ListboxGroup: FC<ListboxGroupProps> = ({ disabled = false, className, ...props }) => {
  return (
    <ListboxGroupProvider disabled={disabled}>
      <div role='group' aria-disabled={disabled || undefined} className={csx(styles.group, className)} {...props} />
    </ListboxGroupProvider>
  )
}

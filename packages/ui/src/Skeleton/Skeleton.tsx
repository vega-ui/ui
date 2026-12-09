import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css'
import { Slot } from '../Slot';

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * While true, the content is covered by a placeholder, hidden from assistive technologies and made inert.
   * Defaults to `true`.
   */
  loading?: boolean

  /**
   * If true, the placeholder is drawn on the child element instead of a `<span>`.
   */
  asChild?: boolean

  /**
   * Ref to the `<span>` or the child element.
   */
  ref?: Ref<HTMLSpanElement>
}

/** Skeleton covers content that is still loading with a placeholder of the same shape. Wrap the real content, or size an empty Skeleton yourself. */
export const Skeleton: FC<SkeletonProps> = ({
  loading = true,
  asChild,
  className,
  children,
  ref,
  ...props
}) => {
  const Element = asChild ? Slot : 'span';

  return (
    <Element
      ref={ref}
      className={csx(style.skeleton, className)}
      data-loading={loading || undefined}
      inert={loading || undefined}
      aria-hidden={loading || undefined}
      {...props}
    >
      {children}
    </Element>
  );
}

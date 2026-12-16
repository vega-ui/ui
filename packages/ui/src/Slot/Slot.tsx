import { cloneElement, HTMLAttributes, isValidElement, ReactElement, ReactNode, Ref } from 'react';
import { mergeProps } from '@vega-ui/utils';
import { useMergeRefs } from '@vega-ui/hooks';

export type SlotProps<Value> = Omit<HTMLAttributes<HTMLElement>, keyof Value> & Record<string, unknown> & {
  /** The single element that receives the props of `Slot`. */
  children: ReactNode
} & Value

export const Slot = <Value,>({ children, ref, ...props }: SlotProps<Value>): ReactElement => {
  const childRef = isValidElement<{ ref?: Ref<unknown> }>(children) ? children.props.ref : undefined
  const mergedRef = useMergeRefs([ref as Ref<unknown> | undefined, childRef])

  if (!isValidElement<{ [p: string]: unknown }>(children)) {
    throw new Error('[Slot] `asChild` must be a valid React-element.');
  }

  return cloneElement(
    children,
    { ...mergeProps(props, children.props ?? {}), ref: mergedRef }
  )
}

import { FC } from 'react';
import { Text, TextProps } from '../../../Text';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export type FieldsetLegendProps = TextProps

/**
 * `FieldsetLegend` is a semantic subcomponent of `Fieldset` used to render
 * the legend (title) for a group of related form controls.
 *
 * It composes the `Text` primitive and renders a native `<legend>` element
 * to preserve proper HTML semantics and accessibility for fieldsets.
 *
 * The component provides consistent typography and styling for fieldset
 * titles while allowing all standard `Text` props for customization.
 *
 * Place `FieldsetLegend` as the first child of `Fieldset`, not inside
 * `FieldsetHeader`: only a first-child `<legend>` names the group.
 */
export const FieldsetLegend: FC<FieldsetLegendProps> = ({ children, className, ...props }) => {
  return (
    <Text className={csx(style.legend, className)} size={3} fontWeight={500} asChild {...props}>
      <legend>{children}</legend>
    </Text>
  )
}
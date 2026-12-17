import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Heading, HeadingProps } from '../../../Heading';
import style from './style.module.css';

export type AccordionHeaderProps = HeadingProps

/**
 * AccordionHeader defines the heading for an AccordionItem.
 * It renders a semantic heading element and displays the item’s title.
 *
 * The heading level is fixed to `h3` to ensure consistent document
 * structure, while the text size follows the size of the Accordion or
 * AccordionItem through inherited custom properties, unless a
 * `textStyle` is passed.
 */
export const AccordionHeader: FC<AccordionHeaderProps> = ({ className, textStyle, children, ...props }) => {
  return (
    <Heading as='h3' className={csx(style.header, className)} data-text-style={textStyle} {...props}>
      {children}
    </Heading>
  )
}
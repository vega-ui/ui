import { FC, LabelHTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { Button, ButtonSize } from '../../../Button';
import { ButtonBaseAppearance, ButtonBaseVariant } from '../../../ButtonBase';
import { useTextFieldContext } from '../../../TextField/contexts';
import { useFileFieldContext } from '../../contexts';
import style from './style.module.css';

export interface FileFieldTriggerProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * Size of the trigger, on the scale of Button.
   * @default the size of the TextField around it, otherwise 'md'
   */
  size?: ButtonSize

  /**
   * Color of the trigger, like the `variant` of Button.
   * @default 'primary'
   */
  variant?: ButtonBaseVariant

  /**
   * Fill of the trigger, like the `appearance` of Button.
   * @default 'fill'
   */
  appearance?: ButtonBaseAppearance

  /**
   * Makes the trigger a square as wide as it is high, for a single icon. Name the FileFieldInput inside it with `aria-label`.
   */
  square?: boolean

  /**
   * Ref forwarded to the label element.
   */
  ref?: Ref<HTMLLabelElement>
}

/**
 * FileFieldTrigger is the `<label>` around a FileFieldInput that looks like
 * a Button: a click on it opens the browser picker of the input without any
 * script, and it shows the focus of the input. Its text names the input
 * together with any other label of it.
 */
export const FileFieldTrigger: FC<FileFieldTriggerProps> = ({ ref, size, variant, appearance, square, className, children, ...props }) => {
  const { size: fieldSize } = useTextFieldContext()
  const { disabled } = useFileFieldContext()

  return (
    <Button asChild size={size ?? fieldSize} variant={variant} appearance={appearance}>
      <label ref={ref} data-square={square || undefined} data-disabled={disabled || undefined} className={csx(style.trigger, className)} {...props}>
        {children}
      </label>
    </Button>
  )
}

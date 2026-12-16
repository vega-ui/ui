import type { CSSProperties } from 'react';
import { Button, Icon, type ButtonProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export const closeButtonStyle = { flexShrink: 0, '--button-size': 'var(--spacing-12)', '--button-br-ratio': 0.5 } as CSSProperties;

type CloseButtonProps = Omit<ButtonProps, 'children' | 'square'> & { 'aria-label': string };

export function CloseButton(props: CloseButtonProps) {
  return (
    <Button square variant='secondary' appearance='ghost' style={closeButtonStyle} {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

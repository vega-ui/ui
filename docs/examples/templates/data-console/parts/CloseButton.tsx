import type { CSSProperties } from 'react';
import { Button, Icon, type ButtonProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const closeStyle = { flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

type CloseButtonProps = Omit<ButtonProps, 'square' | 'children'> & { label: string };

export function CloseButton({ label, style, ...props }: CloseButtonProps) {
  return (
    <Button square aria-label={label} variant='secondary' appearance='ghost' style={{ ...closeStyle, ...style }} {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

import type { ReactElement, ReactNode } from 'react';
import { Button, Icon, Text, ToolbarItem, Tooltip, TooltipContent, TooltipTrigger, type ButtonProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

interface CloseButtonProps extends Omit<ButtonProps, 'children'> {
  label: string
}

export function CloseButton({ label, className, ...props }: CloseButtonProps) {
  return (
    <Button {...props} square variant='secondary' appearance='ghost' aria-label={label} className={className ? `aiChatClose ${className}` : 'aiChatClose'}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

interface HintProps {
  label: ReactNode
  children: ReactElement
  placement?: 'top' | 'bottom'
}

export function Hint({ label, children, placement = 'top' }: HintProps) {
  return (
    <Tooltip placement={placement}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

export function ToolbarHint({ label, children, placement = 'top' }: HintProps) {
  return (
    <Tooltip placement={placement}>
      <ToolbarItem asChild>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
      </ToolbarItem>
      <TooltipContent>
        <Text textStyle='body-sm'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

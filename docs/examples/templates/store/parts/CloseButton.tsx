import { Button, Icon, type ButtonProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export function CloseButton(props: Omit<ButtonProps, 'square' | 'children'> & { 'aria-label': string }) {
  return (
    <Button square variant='secondary' appearance='ghost' className='storeClose' {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

import { useState } from 'react';
import { Button, Icon, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { CheckIcon, CopyIcon } from '@vega-ui/icons';

interface CopyButtonProps {
  value: string
  label: string
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) setStatus('idle');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    setOpen(true);
  };

  let tip = label;
  if (status === 'copied') tip = 'Copied';
  if (status === 'failed') tip = 'Copy failed, select the text instead';

  return (
    <Tooltip open={open} onChangeOpen={changeOpen}>
      <TooltipTrigger asChild>
        <Button type='button' square size='sm' variant='secondary' appearance='ghost' aria-label={label} onClick={copy}>
          <Icon size='sm'>{status === 'copied' ? <CheckIcon /> : <CopyIcon />}</Icon>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' role='status'>{tip}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

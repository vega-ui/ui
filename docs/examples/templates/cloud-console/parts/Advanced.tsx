import { useState, type ReactNode } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon, Text } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

interface AdvancedProps {
  summary?: string
  defaultOpen?: boolean
  open?: boolean
  onChangeOpen?(open: boolean): void
  children: ReactNode
}

export function Advanced({ summary, defaultOpen = false, open: shownOpen, onChangeOpen, children }: AdvancedProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = shownOpen ?? ownOpen;
  const setOpen = onChangeOpen ?? setOwnOpen;

  return (
    <div>
      <Collapsible open={open} onChangeOpen={setOpen}>
        <CollapsibleTrigger asChild>
          <Button type='button' size='sm' variant='secondary' appearance='transparent' className='cloudConsoleCollapsibleTrigger cloudConsoleAdvancedTrigger'>
            Advanced
            {summary && <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{summary}</Text>}
            <Icon size='xs' className='cloudConsoleChevron'><ChevronDownIcon /></Icon>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className='cloudConsoleAdvanced'>{children}</div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function Recommended() {
  return <Text textStyle='caption' className='cloudConsoleRecommended'>Recommended</Text>;
}

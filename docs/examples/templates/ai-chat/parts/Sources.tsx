import { useId } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Heading, Icon, Link, Popover, PopoverContent, PopoverTrigger, Text } from '@vega-ui/react';
import { ChevronDownIcon, ExternalLinkIcon } from '@vega-ui/icons';
import { formatCount, type Source } from '../data';

export function Footnote({ source, index }: { source: Source, index: number }) {
  const titleId = useId();

  return (
    <Popover placement='top'>
      <PopoverTrigger asChild>
        <button type='button' className='aiChatFootnote' aria-label={`Source ${index + 1}: ${source.title}`}>{index + 1}</button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='aiChatSourcePopover'>
        <Text textStyle='caption' className='aiChatMuted aiChatTruncate'>{source.site}</Text>
        <Heading id={titleId} as='h3' textStyle='label'>{source.title}</Heading>
        <Text textStyle='body-sm' className='aiChatMuted'>{source.snippet}</Text>
        <Link href={source.url} target='_blank' rel='noreferrer' className='aiChatSourceLink'>
          <Text textStyle='body-sm'>Open source</Text>
          <Icon size='xs' className='aiChatMirror'><ExternalLinkIcon /></Icon>
        </Link>
      </PopoverContent>
    </Popover>
  );
}

export function Sources({ sources }: { sources: Source[] }) {
  return (
    <div className='aiChatSources'>
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button size='sm' variant='secondary' appearance='transparent' className='aiChatReasoningTrigger'>
            {`Sources · ${formatCount.format(sources.length)}`}
            <Icon size='xs' className='aiChatReasoningChevron'><ChevronDownIcon /></Icon>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ol className='aiChatSourceList'>
            {sources.map((source, index) => (
              <li key={source.id} className='aiChatSourceItem'>
                <Text textStyle='caption' className='aiChatSourceIndex aiChatNumber' aria-hidden='true'>{index + 1}</Text>
                <span className='aiChatSourceText'>
                  <Link href={source.url} target='_blank' rel='noreferrer' className='aiChatBreak'>
                    <Text textStyle='body-sm'>{source.title}</Text>
                  </Link>
                  <Text textStyle='caption' className='aiChatMuted aiChatTruncate'>{source.site}</Text>
                </span>
              </li>
            ))}
          </ol>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

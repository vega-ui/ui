import { useId } from 'react';
import { Button, Heading, Icon, Link, Popover, PopoverContent, PopoverTrigger, Text } from '@vega-ui/react';
import { ExternalLinkIcon } from '@vega-ui/icons';
import type { Source } from '../data';

function SourceChip({ source, index }: { source: Source, index: number }) {
  const titleId = useId();

  return (
    <Popover placement='top-start'>
      <PopoverTrigger asChild>
        <Button size='sm' variant='secondary' appearance='ghost' className='aiChatSource' aria-label={`Source ${index + 1}: ${source.title}`}>
          <span className='aiChatSourceIndex' aria-hidden='true'>{index + 1}</span>
          <span className='aiChatSourceSite'>{source.site}</span>
        </Button>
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
  const labelId = useId();

  return (
    <div className='aiChatSources' role='group' aria-labelledby={labelId}>
      <Text id={labelId} textStyle='caption' className='aiChatMuted'>Sources</Text>
      <ul className='aiChatSourceList'>
        {sources.map((source, index) => (
          <li key={source.id}>
            <SourceChip source={source} index={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}

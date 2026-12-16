import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { FileTextIcon, FolderIcon, XIcon } from '@vega-ui/icons';
import type { ContextItem } from '../data';
import { contextHue } from '../hues';

interface ContextTokensProps {
  items: ContextItem[]
  className?: string
  onRemove?: (id: string) => void
}

export function ContextTokens({ items, className, onRemove }: ContextTokensProps) {
  return (
    <TokenGroup aria-label='Context' size='sm' className={className ? `aiChatContext ${className}` : 'aiChatContext'}>
      <TokenList className='aiChatContextList'>
        {items.map((item) => (
          <Token key={item.id} value={item.id} className='aiChatToken' data-hue={contextHue(item)}>
            <Icon size='xs' className='aiChatTokenIcon'>{item.kind === 'project' ? <FolderIcon /> : <FileTextIcon />}</Icon>
            <span className='aiChatTruncate' dir='auto'>{item.name}</span>
            {onRemove && (
              <TokenRemove aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            )}
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}

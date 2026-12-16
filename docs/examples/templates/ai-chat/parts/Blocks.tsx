import type { ReactNode } from 'react';
import { Button, Code, Heading, Icon, Text } from '@vega-ui/react';
import { CopyIcon } from '@vega-ui/icons';
import type { Block } from '../data';
import { Hint } from './Controls';
import { SyntaxCode } from './SyntaxCode';

const renderInline = (text: string) => text.split(/(`[^`]+`)/).map((part, index) => {
  if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <Code key={index} dir='ltr'>{part.slice(1, -1)}</Code>;

  return part;
});

const caretMark = <span className='aiChatCaret' aria-hidden='true' />;

interface CodeBlockProps {
  language: string
  code: string
  caret?: boolean
  onCopy: (text: string) => void
}

export function CodeBlock({ language, code, caret, onCopy }: CodeBlockProps) {
  return (
    <figure className='aiChatCode'>
      <figcaption className='aiChatCodeHeader'>
        <Text textStyle='caption' className='aiChatMuted'>{language}</Text>
        <Hint label='Copy code'>
          <Button square size='sm' variant='secondary' appearance='transparent' className='aiChatCodeCopy' aria-label={`Copy ${language} code`} onClick={() => onCopy(code)}>
            <Icon size='sm'><CopyIcon /></Icon>
          </Button>
        </Hint>
      </figcaption>
      <pre dir='ltr' className='aiChatCodeBody' tabIndex={0} aria-label={`${language} code`}>
        <SyntaxCode code={code} language={language} className='aiChatCodeText' />
        {caret && caretMark}
      </pre>
    </figure>
  );
}

interface BlocksProps {
  blocks: Block[]
  caret?: boolean
  onCopy: (text: string) => void
}

export function Blocks({ blocks, caret = false, onCopy }: BlocksProps) {
  const last = blocks.length - 1;

  return (
    <div className='aiChatBlocks'>
      {blocks.map((block, index) => {
        const withCaret = caret && index === last;
        const tail: ReactNode = withCaret ? caretMark : null;

        if (block.kind === 'heading') {
          return <Heading key={index} as='h3' textStyle='title-sm'>{block.text}{tail}</Heading>;
        }

        if (block.kind === 'list') {
          return (
            <ul key={index} className='aiChatList'>
              {block.items.map((item, itemIndex) => (
                <Text key={itemIndex} asChild textStyle='body'>
                  <li>{renderInline(item)}{itemIndex === block.items.length - 1 && tail}</li>
                </Text>
              ))}
            </ul>
          );
        }

        if (block.kind === 'code') {
          return <CodeBlock key={index} language={block.language} code={block.code} caret={withCaret} onCopy={onCopy} />;
        }

        return (
          <Text key={index} asChild textStyle='body'>
            <p>{renderInline(block.text)}{tail}</p>
          </Text>
        );
      })}
      {caret && blocks.length === 0 && caretMark}
    </div>
  );
}

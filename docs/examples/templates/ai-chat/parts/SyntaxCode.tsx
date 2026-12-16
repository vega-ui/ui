import { Code } from '@vega-ui/react';
import { highlight } from '../highlight';

interface SyntaxCodeProps {
  code: string
  language: string
  className?: string
}

export function SyntaxCode({ code, language, className }: SyntaxCodeProps) {
  const tokens = highlight(code, language);

  return (
    <Code className={className}>
      {tokens.map((token, index) => {
        if (token.kind === 'plain') return token.text;

        return <span key={index} className='aiChatSyntax' data-token={token.kind}>{token.text}</span>;
      })}
    </Code>
  );
}

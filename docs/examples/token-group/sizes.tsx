import { Token, TokenGroup, TokenList } from '@vega-ui/react';

const sizes = ['sm', 'md', 'lg'] as const;

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      {sizes.map((size) => (
        <TokenGroup key={size} aria-label={`Skills, ${size}`} size={size}>
          <TokenList>
            <Token value='typescript'>TypeScript</Token>
            <Token value='figma'>Figma</Token>
            <Token value='sql'>SQL</Token>
          </TokenList>
        </TokenGroup>
      ))}
    </div>
  );
}

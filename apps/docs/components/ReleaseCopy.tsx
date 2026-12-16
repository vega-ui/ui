import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import section from './ReleaseSection.module.css';

export const ReleaseCopy = ({ text, className, style, ...props }: { text: string } & HTMLAttributes<HTMLParagraphElement>) => {
  const parts = text.split('**');
  const count = parts.reduce((total, part) => total + part.split(/\s+/).filter(Boolean).length, 0);
  let index = 0;

  const words = (part: string): ReactNode[] => part.split(/(\s+)/).filter(Boolean).map((word, position) => {
    if (/^\s+$/.test(word)) return word;

    index += 1;

    return <span key={position} className={section.word} style={{ '--index': index } as CSSProperties}>{word}</span>;
  });

  return (
    <p data-text-style='title-lg' className={`${section.copy} ${className ?? ''}`} style={{ '--count': count, ...style } as CSSProperties} {...props}>
      {parts.map((part, partIndex) => partIndex % 2 === 1 ? <strong key={partIndex}>{words(part)}</strong> : words(part))}
    </p>
  );
};

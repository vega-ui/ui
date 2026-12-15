import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function LongValues() {
  const [files, setFiles] = useState([
    'quarterly-report-final-reviewed-by-finance-and-legal.pdf',
    'logo.svg',
    'onboarding-research-interview-notes-march.docx',
  ]);

  return (
    <TokenGroup aria-label='Attached files' size='sm' style={{ width: '100%', maxWidth: 320 }}>
      <TokenList>
        {files.map((file) => (
          <Token key={file} value={file} title={file}>
            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{file}</span>
            <TokenRemove aria-label={`Remove ${file}`} onClick={() => setFiles((current) => current.filter((item) => item !== file))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}

import { Attachment, AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTrigger, HelperText, Icon, Label, Text } from '@vega-ui/react';
import { ImageIcon, UploadIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useId, useRef, useState } from 'react';

const LIMIT = 2_000_000;

export default function SizeLimit() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<readonly File[]>([]);

  const large = files.filter((file) => file.size > LIMIT);
  const error = large.length === 0 ? '' : `${large.map((file) => file.name).join(', ')} ${large.length === 1 ? 'is' : 'are'} over 2 MB.`;

  const check = (chosen: readonly File[]) => {
    const tooLarge = chosen.some((file) => file.size > LIMIT);
    input.current?.setCustomValidity(tooLarge ? 'Choose images up to 2 MB each.' : '');
    setFiles(chosen);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Screenshots</Label>
      <FileField accept='image/*' multiple onChangeFiles={check}>
        <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
          <FileFieldInput
            ref={input}
            id={id}
            name='screenshots'
           
           
            aria-invalid={error !== '' || undefined}
            aria-describedby={`${id}-hint`}
          />
          <Icon size='xs'><UploadIcon /></Icon>
          Choose images
        </FileFieldTrigger>
      </FileField>
      {files.length > 0 && (
        <ul aria-label='Chosen screenshots' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={index} asChild aria-invalid={file.size > LIMIT || undefined}>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><ImageIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: file.size > LIMIT ? 'var(--color-error)' : 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatFileSize(file.size, 'en-US')}
                  </Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
      <HelperText id={`${id}-hint`} invalid={error !== ''}>{error || 'Images up to 2 MB each.'}</HelperText>
    </div>
  );
}

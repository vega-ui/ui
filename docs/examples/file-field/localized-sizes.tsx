import { Attachment, AttachmentImage, AttachmentThumbnail, FileField, FileFieldInput, FileFieldTrigger, Icon, Label, Text } from '@vega-ui/react';
import { FileIcon, UploadIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useId, useState } from 'react';

export default function LocalizedSizes() {
  const id = useId();
  const [files, setFiles] = useState<readonly File[]>([]);

  return (
    <div lang='de' style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Unterlagen</Label>
      <FileField multiple onChangeFiles={setFiles}>
        <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
          <FileFieldInput id={id} name='unterlagen' />
          <Icon size='xs'><UploadIcon /></Icon>
          Dateien auswählen
        </FileFieldTrigger>
      </FileField>
      {files.length > 0 && (
        <ul aria-label='Ausgewählte Unterlagen' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={index} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(file.size, 'de-DE')}</Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
    </div>
  );
}

import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  Icon,
  Text,
} from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { useState } from 'react';

export default function ChosenFiles() {
  const [files, setFiles] = useState<readonly File[]>([]);

  return (
    <FileField accept='image/*,.pdf' multiple onChangeFiles={setFiles} style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <FileFieldTrigger size='sm' variant='primary' appearance='ghost'>
          <FileFieldInput name='documents' />
          Add documents
        </FileFieldTrigger>
        <FileFieldClear size='sm' variant='secondary' appearance='transparent'>Clear</FileFieldClear>
      </div>
      {files.length === 0 && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Images or PDF, several at once</Text>}
      {files.length > 0 && (
        <ul aria-label='Chosen documents' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file, index) => (
            <Attachment key={`${file.name}-${index}`} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', minWidth: 0 }}>
                  <Text textStyle='body-sm' title={file.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')}</Text>
                </div>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
    </FileField>
  );
}

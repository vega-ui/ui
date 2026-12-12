import { Attachment, AttachmentImage, AttachmentThumbnail, Button, FileField, FileFieldInput, FileFieldTrigger, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { FileIcon, PaperclipIcon, SendIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, FormEvent, useRef, useState } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface ChosenFile {
  id: string
  file: File
}

export default function ChatComposer() {
  const input = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<readonly ChosenFile[]>([]);
  const [status, setStatus] = useState('');

  const attach = (files: readonly File[]) => {
    if (files.length === 0) return;

    setAttachments((current) => [...current, ...files.map((file) => ({ id: crypto.randomUUID(), file }))]);
    if (input.current) {
      input.current.value = '';
      input.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const remove = (id: string) => {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
    input.current?.focus();
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const count = attachments.length;
    setStatus(`Sending the message with ${count} attachment${count === 1 ? '' : 's'}…`);
    setAttachments([]);
    event.currentTarget.reset();
  };

  return (
    <form onSubmit={send} style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 380 }}>
      {attachments.length > 0 && (
        <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {attachments.map(({ id, file }) => (
            <Attachment key={id} asChild>
              <li>
                <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                  <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                  <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatFileSize(file.size, 'en-US')}</Text>
                </div>
                <Button type='button' square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label={`Remove ${file.name}`} onClick={() => remove(id)}>
                  <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
                </Button>
              </li>
            </Attachment>
          ))}
        </ul>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
        <FileField multiple onChangeFiles={attach}>
          <FileFieldTrigger square size='sm' variant='secondary' appearance='transparent'>
            <FileFieldInput ref={input} aria-label='Attach files' />
            <Icon><PaperclipIcon /></Icon>
          </FileFieldTrigger>
        </FileField>
        <TextField size='sm' style={{ flex: 1 }}>
          <TextFieldInput name='message' aria-label='Message' placeholder='Write a message' />
        </TextField>
        <Button type='submit' square size='sm' aria-label='Send'>
          <Icon><SendIcon /></Icon>
        </Button>
      </div>
      <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
    </form>
  );
}

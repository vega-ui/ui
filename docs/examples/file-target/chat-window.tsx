import { Attachment, AttachmentImage, AttachmentThumbnail, Button, FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { FileIcon, PaperclipIcon, SendIcon, UploadIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, FormEvent, useRef, useState } from 'react';
import './examples.css';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface Draft {
  id: string
  file: File
}

export default function ChatWindow() {
  const input = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<readonly Draft[]>([]);
  const [status, setStatus] = useState('');

  const attach = (files: readonly File[]) => {
    if (files.length === 0) return;

    setDrafts((current) => [...current, ...files.map((file) => ({ id: crypto.randomUUID(), file }))]);
    if (input.current) {
      input.current.value = '';
      input.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const remove = (id: string) => {
    setDrafts((current) => current.filter((draft) => draft.id !== id));
    message.current?.focus();
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const count = drafts.length;
    setStatus(`Sending the message with ${count} attachment${count === 1 ? '' : 's'}…`);
    setDrafts([]);
    event.currentTarget.reset();
  };

  return (
    <FileTarget multiple onAcceptFiles={attach} asChild>
      <section
        aria-label='Chat with Mia'
        className='fileTargetChat'
        style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400, padding: 'var(--spacing-8)', borderRadius: 'var(--radius-6)', backgroundColor: 'var(--fills-tertiary)' }}
      >
        <Text textStyle='body-sm' style={{ justifySelf: 'start', maxWidth: '80%', padding: 'var(--spacing-4) var(--spacing-6)', borderRadius: 'var(--radius-5)', backgroundColor: 'var(--fills-secondary)' }}>
          Could you send me the floor plan and a few photos of the room?
        </Text>
        <form onSubmit={send} style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          {drafts.length > 0 && (
            <ul aria-label='Attachments' style={{ display: 'grid', gap: 'var(--spacing-2)', margin: 0, padding: 0, listStyle: 'none' }}>
              {drafts.map(({ id, file }) => (
                <Attachment key={id} asChild>
                  <li>
                    <AttachmentThumbnail><AttachmentImage file={file} alt='' /><Icon><FileIcon /></Icon></AttachmentThumbnail>
                    <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                      <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                      <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')}</Text>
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
              <TextFieldInput ref={message} name='message' aria-label='Message' placeholder='Write a message' />
            </TextField>
            <Button type='submit' square size='sm' aria-label='Send'>
              <Icon><SendIcon /></Icon>
            </Button>
          </div>
          <Text textStyle='caption' role='status' style={{ color: 'var(--label-secondary)' }}>{status}</Text>
        </form>
        <div className='fileTargetDropHint' aria-hidden='true'>
          <Icon size='lg'><UploadIcon /></Icon>
          Drop files to attach them
        </div>
      </section>
    </FileTarget>
  );
}

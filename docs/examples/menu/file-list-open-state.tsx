import { useState } from 'react';
import { Attachment, AttachmentThumbnail, Button, Icon, Menu, MenuContent, MenuItem, MenuTrigger, Text } from '@vega-ui/react';
import { EllipsisIcon, FileIcon } from '@vega-ui/icons';

const files = [
  { id: 'brief', name: 'Campaign brief.docx', meta: 'Edited 2 hours ago' },
  { id: 'budget', name: 'Budget 2027.xlsx', meta: 'Edited yesterday' },
  { id: 'deck', name: 'Kickoff deck.key', meta: 'Edited 12 Nov' },
];

export default function FileListOpenState() {
  const [openFile, setOpenFile] = useState<string | null>(null);

  const changeOpen = (id: string, open: boolean) => {
    if (open) {
      setOpenFile(id);
      return;
    }

    setOpenFile((current) => (current === id ? null : current));
  };

  return (
    <ul style={{ display: 'grid', gap: 'var(--spacing-3)', margin: 0, padding: 0, listStyle: 'none', width: '100%', maxWidth: 420 }}>
      {files.map((file) => (
        <Attachment key={file.id} asChild style={openFile === file.id ? { background: 'var(--fills-tertiary-stronger)' } : undefined}>
          <li>
            <AttachmentThumbnail><Icon><FileIcon /></Icon></AttachmentThumbnail>
            <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
              <Text textStyle='body-sm'>{file.name}</Text>
              <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{file.meta}</Text>
            </div>
            <Menu placement='bottom-end' size='sm' open={openFile === file.id} onChangeOpen={(open) => changeOpen(file.id, open)}>
              <MenuTrigger asChild>
                <Button square size='sm' aria-label={`Actions for ${file.name}`} variant='secondary' appearance='ghost' style={{ flexShrink: 0 }}>
                  <Icon><EllipsisIcon /></Icon>
                </Button>
              </MenuTrigger>
              <MenuContent>
                <MenuItem>Open</MenuItem>
                <MenuItem>Share</MenuItem>
                <MenuItem>Download</MenuItem>
              </MenuContent>
            </Menu>
          </li>
        </Attachment>
      ))}
    </ul>
  );
}

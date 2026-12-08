import { Attachment, AttachmentImage, AttachmentThumbnail, Button, Icon } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { useRef, useState } from 'react';
import './examples.css';

const preview = (photo: string) => `https://images.unsplash.com/${photo}?w=240&h=180&fit=crop&auto=format`;

const initialImages = [
  { name: 'teal-curves.jpg', src: preview('photo-1669295384050-a1d4357bd1d7') },
  { name: 'dark-waves.jpg', src: preview('photo-1655841439659-0afc60676b70') },
  { name: 'soft-shadows.jpg', src: preview('photo-1651488829517-95af02975dd5') },
];

export const layout = 'wide';

export default function ComposerImages() {
  const list = useRef<HTMLUListElement>(null);
  const [images, setImages] = useState(initialImages);
  const [restored, setRestored] = useState(false);

  const remove = (name: string, index: number) => {
    const removeButtons = list.current?.querySelectorAll('button') ?? [];
    const nextButton = removeButtons[index + 1] ?? removeButtons[index - 1];
    nextButton?.focus();
    setImages((current) => current.filter((image) => image.name !== name));
  };

  const restore = () => {
    setImages(initialImages);
    setRestored(true);
  };

  if (images.length === 0) {
    return (
      <Button autoFocus size='xs' variant='primary' appearance='ghost' onClick={restore}>Restore images</Button>
    );
  }

  return (
    <ul ref={list} aria-label='Images to send' style={{ display: 'flex', gap: 'var(--spacing-6)', margin: 0, padding: 0, listStyle: 'none' }}>
      {images.map((image, index) => (
        <Attachment key={image.name} asChild className='attachmentPreview'>
          <li>
            <AttachmentThumbnail className='attachmentPreviewImage'><AttachmentImage src={image.src} alt='' /></AttachmentThumbnail>
            <Button autoFocus={restored && index === 0} square size='xs' className='attachmentPreviewRemove' aria-label={`Remove ${image.name}`} onClick={() => remove(image.name, index)}>
              <Icon size='xs' strokeWidth={2.5}><XIcon /></Icon>
            </Button>
          </li>
        </Attachment>
      ))}
    </ul>
  );
}

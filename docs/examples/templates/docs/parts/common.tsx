import type { ButtonHTMLAttributes, CSSProperties, ReactNode, Ref } from 'react';
import { Avatar, AvatarFallback, AvatarImage, Button, Icon, type AvatarSize, type IconSize } from '@vega-ui/react';
import {
  BookOpenIcon,
  CalendarIcon,
  FileTextIcon,
  FlagIcon,
  MapIcon,
  NotebookPenIcon,
  PenToolIcon,
  SettingsIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from '@vega-ui/icons';
import { initials, type PageIcon, type Person } from '../data';

const glyphs: Record<PageIcon, ReactNode> = {
  doc: <FileTextIcon />,
  map: <MapIcon />,
  book: <BookOpenIcon />,
  notes: <NotebookPenIcon />,
  pen: <PenToolIcon />,
  gear: <SettingsIcon />,
  users: <UsersIcon />,
  flag: <FlagIcon />,
  calendar: <CalendarIcon />,
  spark: <SparklesIcon />,
};

export function PageGlyph({ icon, size = 'sm' }: { icon: PageIcon, size?: IconSize }) {
  return <Icon size={size} aria-hidden='true' className='docsPageGlyph'>{glyphs[icon]}</Icon>;
}

interface PersonAvatarProps {
  person: Person | undefined
  size?: AvatarSize
}

export function PersonAvatar({ person, size = 'sm' }: PersonAvatarProps) {
  return (
    <Avatar size={size} aria-hidden='true' className='docsAvatar'>
      {person?.avatar && <AvatarImage src={person.avatar} alt='' />}
      <AvatarFallback>{initials(person?.name ?? '')}</AvatarFallback>
    </Avatar>
  );
}

const closeStyle = { flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface CloseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
}

export function CloseButton({ style, ...props }: CloseButtonProps) {
  return (
    <Button square aria-label='Close' variant='secondary' appearance='ghost' style={{ ...closeStyle, ...style }} {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

export const smallSquare = { '--button-size': '24px' } as CSSProperties;

import { Avatar, AvatarFallback, AvatarIcon, AvatarImage, type AvatarProps } from '@vega-ui/react';
import { UserIcon } from '@vega-ui/icons';

export function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter((word) => /\p{L}/u.test(word));
  if (words.length === 0) return '';
  if (words.length === 1) return Array.from(words[0]).slice(0, 2).join('').toLocaleUpperCase();
  const first = Array.from(words[0])[0];
  const last = Array.from(words[words.length - 1])[0];
  return `${first}${last}`.toLocaleUpperCase();
}

interface PersonAvatarProps extends AvatarProps {
  name: string
  src?: string
  decorative?: boolean
}

export function PersonAvatar({ name, src, decorative, ...props }: PersonAvatarProps) {
  const initials = getInitials(name);
  const naming = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name };

  return (
    <Avatar {...naming} {...props}>
      {src && <AvatarImage src={src} alt='' />}
      {initials === '' && <AvatarIcon><UserIcon /></AvatarIcon>}
      {initials !== '' && <AvatarFallback>{initials}</AvatarFallback>}
    </Avatar>
  );
}

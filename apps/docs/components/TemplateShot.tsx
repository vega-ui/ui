'use client';

import { TEMPLATE_SHOTS, type TemplateShotTheme, type TemplateShotViewport } from '@/generated/templateShots';
import { useDictionary } from './LocaleProvider';
import styles from './TemplateShot.module.css';

const THEMES: TemplateShotTheme[] = ['light', 'dark'];

export const TemplateShot = ({ name, viewport, className }: { name: string, viewport: TemplateShotViewport, className: string }) => {
  const t = useDictionary().templates;
  const shots = TEMPLATE_SHOTS[name];

  if (!shots) return null;

  return THEMES.map((theme) => {
    const image = shots[viewport][theme];
    const alt = t.screenshot.label
      .replace('{name}', t.items[name].title)
      .replace('{viewport}', t.screenshot[viewport])
      .replace('{theme}', t.screenshot[theme]);

    return <img key={theme} src={image.src} width={image.width} height={image.height} alt={alt} loading='lazy' decoding='async' className={`${styles[theme]} ${className}`} />;
  });
};

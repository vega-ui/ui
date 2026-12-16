'use client';

import { useId } from 'react';
import {
  Button,
  createToastQueue,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
  Separator,
  Text,
  Toast,
  ToastClose,
  ToastRegion,
  useToastContext,
} from '@vega-ui/react';
import { ChevronRightIcon, XIcon, LayersIcon, LockIcon, MousePointerClickIcon, PanelTopIcon, SparklesIcon, SquareStackIcon } from '@vega-ui/icons';
import { PREVIEWS } from './ComponentPreviews';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseOverlays.module.css';

const FACT_ICONS = [MousePointerClickIcon, LockIcon, LayersIcon, SquareStackIcon, PanelTopIcon, SparklesIcon];

const TOASTS = createToastQueue<string>();

const ReleaseToast = ({ close }: { close: string }) => {
  const { content } = useToastContext<string>();

  return (
    <Toast className={styles.toast}>
      <Text textStyle='label' className={styles.toastText}>{content}</Text>
      <ToastClose asChild>
        <Button square size='sm' aria-label={close} variant='secondary' appearance='ghost' className={styles.close}>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </ToastClose>
    </Toast>
  );
};

const Chevron = () => <Icon size='xs' className={styles.chevron}><ChevronRightIcon /></Icon>;

export const ReleaseOverlays = () => {
  const t = useDictionary().release.overlays;
  const id = useId();

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ul className={styles.bento}>
        <li className={`${styles.tile} ${section.reveal}`}>
          <div className={styles.demo}>
            <Menu>
              <MenuTrigger asChild><Button variant='secondary' appearance='ghost'>{t.menu.trigger}</Button></MenuTrigger>
              <MenuContent>
                {t.menu.items.map((item) => <MenuItem key={item}>{item}</MenuItem>)}
                <Separator />
                <MenuSubmenu>
                  <MenuSubmenuTrigger>{t.menu.share}<Chevron /></MenuSubmenuTrigger>
                  <MenuContent>
                    {t.menu.targets.map((item) => <MenuItem key={item}>{item}</MenuItem>)}
                    <MenuSubmenu>
                      <MenuSubmenuTrigger>{t.menu.more}<Chevron /></MenuSubmenuTrigger>
                      <MenuContent>
                        {t.menu.extra.map((item) => <MenuItem key={item}>{item}</MenuItem>)}
                      </MenuContent>
                    </MenuSubmenu>
                  </MenuContent>
                </MenuSubmenu>
              </MenuContent>
            </Menu>
          </div>
          <Heading textStyle='title-lg' as='h3' className={styles.name}>{t.tiles.menu.title}</Heading>
          <Text textStyle='body' className={styles.text}>{t.tiles.menu.text}</Text>
        </li>
        <li className={`${styles.tile} ${section.reveal}`}>
          <div className={styles.demo}>
            <Button variant='secondary' appearance='ghost' onClick={() => TOASTS.add(t.toast.message, { timeout: 5000 })}>{t.toast.trigger}</Button>
            <ToastRegion queue={TOASTS} aria-label={t.toast.region}>
              <ReleaseToast close={t.toast.close} />
            </ToastRegion>
          </div>
          <Heading textStyle='title-lg' as='h3' className={styles.name}>{t.tiles.toast.title}</Heading>
          <Text textStyle='body' className={styles.text}>{t.tiles.toast.text}</Text>
        </li>
        <li className={`${styles.tile} ${section.reveal}`}>
          <div className={styles.demo}>{PREVIEWS.drawer?.node}</div>
          <Heading textStyle='title-lg' as='h3' className={styles.name}>{t.tiles.drawer.title}</Heading>
          <Text textStyle='body' className={styles.text}>{t.tiles.drawer.text}</Text>
        </li>
      </ul>
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};

import { TemplateShot } from './TemplateShot';
import styles from './TemplateThumbnail.module.css';

export const TemplateThumbnail = ({ name }: { name: string }) => (
  <div className={styles.thumbnail} aria-hidden='true'>
    <TemplateShot name={name} viewport='card' className={styles.image} />
  </div>
);

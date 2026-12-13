import { Heading, Text } from '@vega-ui/react';
import section from './ReleaseSection.module.css';
import styles from './ReleaseFacts.module.css';

export interface ReleaseFact {
  title: string
  text: string
}

export const ReleaseFacts = ({ facts, title }: { facts: ReleaseFact[], title?: string }) => (
  <div className={styles.facts}>
    {title && <Heading textStyle='heading-lg' as='h3' className={`${styles.heading} ${section.reveal}`}>{title}</Heading>}
    <ul className={styles.list}>
      {facts.map((fact) => (
        <li key={fact.title} className={`${styles.fact} ${section.reveal}`}>
          <Heading textStyle='title-lg' as={title ? 'h4' : 'h3'} className={styles.title}>{fact.title}</Heading>
          <Text textStyle='body' className={styles.text}>{fact.text}</Text>
        </li>
      ))}
    </ul>
  </div>
);

import { useState } from 'react';
import { Heading, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

interface Doc {
  value: string
  title: string
  summary: string
}

const folders = [
  {
    value: 'product',
    name: 'Product',
    docs: [
      { value: 'roadmap', title: 'Roadmap', summary: 'Three themes for the next two quarters: faster search, shared views and offline mode.' },
      { value: 'pricing', title: 'Pricing', summary: 'The Team plan moves to per-seat billing from March; existing workspaces keep their price for a year.' },
    ],
  },
  {
    value: 'team',
    name: 'Team',
    docs: [
      { value: 'onboarding', title: 'Onboarding', summary: 'A new teammate pairs with a buddy for the first two weeks and ships a small fix by Friday.' },
      { value: 'rituals', title: 'Rituals', summary: 'Planning on Mondays, demos every other Thursday, and a written retro at the end of each cycle.' },
    ],
  },
];

export default function DocumentBrowser() {
  const [opened, setOpened] = useState<Doc>(folders[0].docs[0]);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--spacing-12)', width: '100%' }}>
      <Tree aria-label='Documents' size='sm' defaultExpanded={['product']} className='documentTree' style={{ flex: '1 1 180px', maxWidth: 240 }}>
        {folders.map((folder) => (
          <TreeItem key={folder.value} value={folder.value}>
            <TreeItemLabel>
              <TreeItemTrigger>
                <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
              </TreeItemTrigger>
              {folder.name}
            </TreeItemLabel>
            <TreeGroup>
              {folder.docs.map((doc) => (
                <TreeItem key={doc.value} value={doc.value} aria-current={doc.value === opened.value ? 'true' : undefined}>
                  <TreeItemLabel className={doc.value === opened.value ? 'openedDocument' : undefined} onClick={() => setOpened(doc)}>
                    {doc.title}
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        ))}
      </Tree>
      <article aria-live='polite' style={{ flex: '2 1 220px', display: 'grid', gap: 'var(--spacing-4)', minWidth: 0 }}>
        <Heading as='h3' textStyle='title'>{opened.title}</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{opened.summary}</Text>
      </article>
    </div>
  );
}

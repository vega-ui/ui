import { useState, type MouseEvent } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const sections = [
  { title: 'Projects', links: [{ href: '#spring-release', label: 'Spring release' }, { href: '#website', label: 'Website' }] },
  { title: 'Reports', links: [{ href: '#weekly', label: 'Weekly' }, { href: '#quarterly', label: 'Quarterly' }] },
  { title: 'Settings', links: [{ href: '#general', label: 'General' }, { href: '#members', label: 'Members' }] },
];

const listStyle = { display: 'grid', gap: 'var(--spacing-1)', margin: 0, padding: 0, listStyle: 'none' };

export default function SidebarNavigation() {
  const [current, setCurrent] = useState('#spring-release');

  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setCurrent(event.currentTarget.getAttribute('href') ?? '');
  };

  const link = (href: string, label: string) => (
    <Button
      asChild
      size='sm'
      variant='secondary'
      appearance={href === current ? 'ghost' : 'transparent'}
      style={{ justifyContent: 'flex-start', width: '100%' }}
    >
      <a href={href} aria-current={href === current ? 'page' : undefined} onClick={navigate}>{label}</a>
    </Button>
  );

  return (
    <nav aria-label='Workspace' style={{ width: '100%', maxWidth: 240 }}>
      <ul style={listStyle}>
        {sections.map((section) => (
          <li key={section.title}>
            <Collapsible defaultOpen>
              <CollapsibleTrigger asChild>
                <Button size='sm' variant='secondary' appearance='transparent' className='sidebarSection' style={{ justifyContent: 'flex-start', width: '100%' }}>
                  <Icon width='1em' height='1em' className='directionalIcon'><ChevronRightIcon /></Icon>
                  {section.title}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul style={{ ...listStyle, paddingInlineStart: 'var(--spacing-10)', paddingBlockStart: 'var(--spacing-1)' }}>
                  {section.links.map((item) => <li key={item.href}>{link(item.href, item.label)}</li>)}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import { ChevronDownIcon, ChevronRightIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Text,
} from '@vega-ui/react';
import { useState } from 'react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const sections = ['Members', 'Roles', 'Billing', 'Integrations', 'Security'];

export const layout = 'wide';

export default function SiblingMenu() {
  const [section, setSection] = useState('Members');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Breadcrumb aria-label='Breadcrumb' size='sm'>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href='#settings'>Settings</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#workspace'>Workspace</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem>
            <Menu placement='bottom-start'>
              <MenuTrigger asChild>
                <BreadcrumbLink asChild current>
                  <button type='button' aria-label={`${section}, switch section`} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                    <span style={{ minWidth: 0, overflowX: 'clip', textOverflow: 'ellipsis' }}>{section}</span>
                    <Icon width='0.75em' height='0.75em' style={{ flexShrink: 0 }}><ChevronDownIcon /></Icon>
                  </button>
                </BreadcrumbLink>
              </MenuTrigger>
              <MenuContent aria-label='Sections'>
                {sections.map((item) => (
                  <MenuItem key={item} onClick={() => setSection(item)}>{item}</MenuItem>
                ))}
              </MenuContent>
            </Menu>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Showing the {section.toLowerCase()} settings of the workspace.</Text>
    </div>
  );
}

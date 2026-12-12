import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import type { CSSProperties } from 'react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

const hidden = [
  { href: '#workspace', label: 'Workspace' },
  { href: '#projects', label: 'Projects' },
  { href: '#spring-release', label: 'Spring release' },
  { href: '#tasks', label: 'Tasks' },
];

export const layout = 'wide';

export default function HiddenLevelsMenu() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='sm'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <BreadcrumbLink href='#home' aria-label='Home'>
                <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
              </BreadcrumbLink>
            </TooltipTrigger>
            <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
          </Tooltip>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem>
          <Menu placement='bottom-start'>
            <MenuTrigger asChild>
              <Button
                square
                aria-label='Hidden levels'
                variant='secondary'
                appearance='transparent'
                style={{ '--button-height': '24px' } as CSSProperties}
              >
                …
              </Button>
            </MenuTrigger>
            <MenuContent aria-label='Hidden levels'>
              {hidden.map((level) => (
                <MenuItem key={level.href} asChild><a href={level.href}>{level.label}</a></MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#pricing-page'>Pricing page</BreadcrumbLink></BreadcrumbItem>
        {separator}
        <BreadcrumbItem><BreadcrumbLink href='#comments' current>Comments</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

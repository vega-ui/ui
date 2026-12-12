import { ChevronLeftIcon, ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Icon,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import './examples.css';

const separator = (
  <BreadcrumbSeparator>
    <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
  </BreadcrumbSeparator>
);

function Trail() {
  return (
    <div className='breadcrumbCompact'>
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
          <BreadcrumbItem><BreadcrumbLink href='#projects'>Projects</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem>
            <BreadcrumbLink href='#spring-release'>
              <span className='breadcrumbBack'>
                <Icon className='directionalIcon' width='0.5em' height='1em' style={{ marginInlineEnd: 'var(--spacing-3)', verticalAlign: 'middle' }}><ChevronLeftIcon viewBox='6 0 12 24' /></Icon>
              </span>
              Spring release
            </BreadcrumbLink>
          </BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#tasks' current>Tasks</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

export const layout = 'wide';

export default function ParentLinkOnPhone() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-12)', width: '100%' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)', flex: '1 1 380px' }}>
        <Text textStyle='caption' style={{ color: 'var(--label-tertiary)' }}>Wide container</Text>
        <Trail />
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)', flex: '0 1 280px' }}>
        <Text textStyle='caption' style={{ color: 'var(--label-tertiary)' }}>Phone width</Text>
        <Trail />
      </div>
    </div>
  );
}

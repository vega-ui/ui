import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Heading,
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

export const layout = 'wide';

export default function TrailAboveHeading() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 560 }}>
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
          <BreadcrumbItem><BreadcrumbLink href='#spring-release'>Spring release</BreadcrumbLink></BreadcrumbItem>
          {separator}
          <BreadcrumbItem><BreadcrumbLink href='#tasks' current>Tasks</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h2' textStyle='title-lg'>Tasks</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>12 of 18 tasks are done</Text>
      </div>
    </div>
  );
}

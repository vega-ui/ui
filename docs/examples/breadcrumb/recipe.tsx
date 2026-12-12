import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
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
  type BreadcrumbProps,
} from '@vega-ui/react';
import { Fragment } from 'react';
import './examples.css';

interface Crumb {
  label: string
  href: string
}

export function MyBreadcrumbSeparator() {
  return (
    <BreadcrumbSeparator>
      <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
    </BreadcrumbSeparator>
  );
}

export function MyBreadcrumbHome({ label, href }: Crumb) {
  return (
    <BreadcrumbItem>
      <Tooltip>
        <TooltipTrigger asChild>
          <BreadcrumbLink href={href} aria-label={label}>
            <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
          </BreadcrumbLink>
        </TooltipTrigger>
        <TooltipContent><Text textStyle='body-sm'>{label}</Text></TooltipContent>
      </Tooltip>
    </BreadcrumbItem>
  );
}

interface MyBreadcrumbProps extends BreadcrumbProps {
  home: Crumb
  items: Crumb[]
}

export function MyBreadcrumb({ home, items, ...props }: MyBreadcrumbProps) {
  const lastIndex = items.length - 1;

  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        <MyBreadcrumbHome {...home} />
        {items.map((item, index) => (
          <Fragment key={item.href}>
            <MyBreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={item.href} current={index === lastIndex}>{item.label}</BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default function Recipe() {
  return (
    <MyBreadcrumb
      aria-label='Breadcrumb'
      size='sm'
      home={{ label: 'Home', href: '#home' }}
      items={[
        { label: 'Projects', href: '#projects' },
        { label: 'Spring release', href: '#spring-release' },
        { label: 'Tasks', href: '#tasks' },
      ]}
    />
  );
}

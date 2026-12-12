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
} from '@vega-ui/react';
import './examples.css';

export default function MinimalComposition() {
  return (
    <Breadcrumb aria-label='Breadcrumb'>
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
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon className='directionalIcon' width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#spring-release' current>Spring release</BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

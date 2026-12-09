import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@vega-ui/react';
import './examples.css';

export default function CustomSeparator() {
  return (
    <Breadcrumb aria-label='Breadcrumb' size='xs' className='breadcrumbStrongCurrent'>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href='#settings'>Settings</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#team'>Team</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='#roles' current>Roles</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

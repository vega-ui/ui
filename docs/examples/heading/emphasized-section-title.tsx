import { Heading } from '@vega-ui/react';

export default function EmphasizedSectionTitle() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 400 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 500 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 700 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 900 }}>Access control</Heading>
    </div>
  );
}

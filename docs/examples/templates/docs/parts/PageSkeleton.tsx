import { Separator, Skeleton, Text } from '@vega-ui/react';

const properties = ['Status', 'Owner', 'Due', 'Tags', 'Last edited'];

const lines = [
  { style: 'body', width: '96%' },
  { style: 'body', width: '88%' },
  { style: 'body', width: '52%' },
  { style: 'title-lg', width: '34%' },
  { style: 'body', width: '92%' },
  { style: 'body', width: '74%' },
  { style: 'body', width: '81%' },
] as const;

export function PageSkeleton() {
  return (
    <div className='docsArticle' aria-busy='true' aria-label='Loading page'>
      <Text textStyle='heading-lg' className='docsTitleSkeleton'><Skeleton>Product roadmap</Skeleton></Text>
      <div className='docsProps' aria-hidden='true'>
        {properties.map((label) => (
          <div key={label} className='docsProp'>
            <Text textStyle='body-sm' className='docsPropLabel'><Skeleton>{label}</Skeleton></Text>
            <div className='docsPropValue'><Skeleton className='docsFieldSkeleton' /></div>
          </div>
        ))}
      </div>
      <Separator className='docsPropsSeparator' />
      <div className='docsSkeletonLines' aria-hidden='true'>
        {lines.map((line, index) => (
          <Text key={index} textStyle={line.style}>
            <Skeleton style={{ display: 'inline-block', inlineSize: line.width }}>Loading</Skeleton>
          </Text>
        ))}
      </div>
    </div>
  );
}

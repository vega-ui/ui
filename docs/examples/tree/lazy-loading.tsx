import { useRef, useState } from 'react';
import { Icon, Spinner, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const years = ['2026', '2025', '2024'];

const reports: Record<string, string[]> = {
  2026: ['January', 'February', 'March'],
  2025: ['October', 'November', 'December'],
  2024: ['Annual summary'],
};

export default function LazyLoading() {
  const [loaded, setLoaded] = useState<Record<string, string[]>>({});
  const requested = useRef(new Set<string>());

  const load = (year: string) => {
    if (requested.current.has(year)) return;

    requested.current.add(year);
    setTimeout(() => setLoaded((current) => ({ ...current, [year]: reports[year] })), 1200);
  };

  return (
    <Tree aria-label='Monthly reports' onChangeExpanded={(expanded) => expanded.forEach(load)} style={{ width: '100%', maxWidth: 320 }}>
      {years.map((year) => {
        const months = loaded[year];

        return (
          <TreeItem key={year} value={year}>
            <TreeItemLabel>
              <TreeItemTrigger>
                <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
              </TreeItemTrigger>
              {year}
            </TreeItemLabel>
            <TreeGroup aria-busy={months === undefined}>
              {months === undefined
                ? (
                    <li role='none' className='treeLoadingRow'>
                      <Spinner size={2} aria-hidden />
                      <Text textStyle='body-sm'>Loading…</Text>
                    </li>
                  )
                : months.map((month) => (
                    <TreeItem key={month} value={`${year}-${month}`}>
                      <TreeItemLabel>{month} {year}</TreeItemLabel>
                    </TreeItem>
                  ))}
            </TreeGroup>
          </TreeItem>
        );
      })}
    </Tree>
  );
}

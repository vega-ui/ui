import { useId, useState, type CSSProperties } from 'react';
import { Icon, Label, Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue, Text } from '@vega-ui/react';
import { ChartBarIcon, ChevronDownIcon } from '@vega-ui/icons';
import type { TableData } from '../data';

const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const shownGroups = 10;

const isAverage = (label: string) => /\b(per|avg|average|rate)\b/i.test(label);

const pickCategory = (table: TableData) => {
  let best = -1;
  let bestCount = 0;
  table.columns.forEach((column, index) => {
    if (column.numeric) return;

    const count = new Set(table.rows.map((row) => String(row[index] ?? ''))).size;
    if (count < 2 || count > 24 || count <= bestCount) return;

    best = index;
    bestCount = count;
  });
  if (best !== -1) return best;

  return table.columns.findIndex((column) => !column.numeric);
};

interface Bar {
  label: string
  value: number
}

const groupRows = (table: TableData, category: number, metric: number, average: boolean): Bar[] => {
  const sums = new Map<string, { sum: number, count: number }>();
  for (const row of table.rows) {
    const key = String(row[category] ?? '');
    const entry = sums.get(key) ?? { sum: 0, count: 0 };
    entry.sum += Number(row[metric] ?? 0);
    entry.count += 1;
    sums.set(key, entry);
  }
  const bars = [...sums].map(([label, entry]) => ({ label: label === '' ? 'Blank' : label, value: average ? entry.sum / entry.count : entry.sum }));
  bars.sort((first, second) => second.value - first.value);
  if (bars.length <= shownGroups || average) return bars.slice(0, shownGroups);

  const rest = bars.slice(shownGroups - 1).reduce((sum, bar) => sum + bar.value, 0);

  return [...bars.slice(0, shownGroups - 1), { label: `${bars.length - shownGroups + 1} more`, value: rest }];
};

function ChartEmpty({ text }: { text: string }) {
  return (
    <div className='aiChatPreviewEmpty'>
      <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><ChartBarIcon /></Icon></span>
      <Text textStyle='label'>Nothing to chart</Text>
      <Text textStyle='body-sm' className='aiChatMuted'>{text}</Text>
    </div>
  );
}

export function DataChart({ table }: { table: TableData }) {
  const id = useId();
  const metrics = table.columns.map((column, index) => ({ column, index })).filter((item) => item.column.numeric);
  const [metric, setMetric] = useState(metrics.at(0)?.index ?? -1);
  const category = pickCategory(table);

  if (table.rows.length === 0) return <ChartEmpty text='The file has no rows yet.' />;
  if (metrics.length === 0 || category === -1) return <ChartEmpty text='A chart needs one column of numbers and one column of names.' />;

  const metricColumn = table.columns[metric] ?? metrics[0].column;
  const categoryColumn = table.columns[category];
  const average = isAverage(metricColumn.label);
  const bars = groupRows(table, category, metric, average);
  const max = Math.max(...bars.map((bar) => bar.value), 0);
  const total = bars.reduce((sum, bar) => sum + bar.value, 0);
  const title = `${average ? 'Average' : 'Total'} ${metricColumn.label.toLowerCase()} by ${categoryColumn.label.toLowerCase()}`;

  return (
    <div className='aiChatChart'>
      <div className='aiChatChartHeader'>
        <div className='aiChatChartTitle'>
          <Text id={`${id}-title`} textStyle='label' className='aiChatBreak'>{title}</Text>
          {!average && <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{`All groups: ${decimal.format(total)}`}</Text>}
        </div>
        <div className='aiChatChartMetric'>
          <Label htmlFor={`${id}-metric`} size='sm' className='aiChatMuted'>Show</Label>
          <Select size='sm' value={String(metric)} onChangeValue={(value) => setMetric(Number(value ?? metric))}>
            <SelectCombobox id={`${id}-metric`} className='aiChatChartSelect'>
              <SelectValue>{metricColumn.label}</SelectValue>
              <SelectIcon><ChevronDownIcon /></SelectIcon>
            </SelectCombobox>
            <SelectListbox>
              {metrics.map((item) => <SelectOption key={item.column.key} value={String(item.index)} label={item.column.label}>{item.column.label}</SelectOption>)}
            </SelectListbox>
          </Select>
        </div>
      </div>
      <ol className='aiChatBars' aria-labelledby={`${id}-title`}>
        {bars.map((bar) => (
          <li key={bar.label} className='aiChatBarRow'>
            <Text textStyle='body-sm' className='aiChatTruncate' dir='auto' title={bar.label}>{bar.label}</Text>
            <span className='aiChatBarTrack' aria-hidden='true'>
              <span className='aiChatBarFill' style={{ '--ai-chat-bar': max > 0 ? bar.value / max : 0 } as CSSProperties} />
            </span>
            <Text textStyle='caption' className='aiChatNumber aiChatBarValue' title={decimal.format(bar.value)}>{compact.format(bar.value)}</Text>
          </li>
        ))}
      </ol>
    </div>
  );
}

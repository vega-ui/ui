import { Badge, Card, Icon, Skeleton, Text } from '@vega-ui/react';
import { TrendingDownIcon, TrendingUpIcon } from '@vega-ui/icons';
import type { Kpi } from '../../data';
import { compactCount, compactMoney, count, getChange, money, percent, signedPercent } from '../../format';

const wholeMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const formatKpi = (kpi: Kpi) => {
  const size = Math.abs(kpi.value);

  if (kpi.format === 'percent') return percent.format(kpi.value);
  if (kpi.format === 'count') return size >= 1_000_000 ? compactCount.format(kpi.value) : count.format(kpi.value);
  if (size >= 1_000_000) return compactMoney.format(kpi.value);
  if (size >= 10_000) return wholeMoney.format(kpi.value);
  return money.format(kpi.value);
};

function Delta({ kpi, comparison }: { kpi: Kpi, comparison: string }) {
  if (kpi.value === 0 && kpi.previous === 0) {
    return <Text textStyle='caption' className='dataConsoleMuted'>No data for this period</Text>;
  }

  const change = getChange(kpi.value, kpi.previous);
  const better = kpi.lowerIsBetter ? change <= 0 : change >= 0;

  return (
    <div className='dataConsoleKpiDelta'>
      <Badge variant={better ? 'success' : 'error'} className='dataConsoleNumeric'>
        <Icon size='xs'>{change >= 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}</Icon>
        {signedPercent.format(change)}
      </Badge>
      <Text textStyle='caption' className='dataConsoleMuted dataConsoleTruncate'>{comparison}</Text>
    </div>
  );
}

const placeholders = ['Revenue', 'Orders', 'Conversion', 'Refunds'];

interface KpiCardsProps {
  kpis: Kpi[] | null
  comparison: string
}

export function KpiCards({ kpis, comparison }: KpiCardsProps) {
  if (kpis === null) {
    return (
      <section aria-label='Key metrics' aria-busy='true' className='dataConsoleKpis'>
        {placeholders.map((label) => (
          <Card key={label} size='sm' appearance='outline' className='dataConsoleCard dataConsoleKpi'>
            <Text textStyle='label' className='dataConsoleMuted'>{label}</Text>
            <Text textStyle='title-lg'><Skeleton>$000,000</Skeleton></Text>
            <Text textStyle='caption'><Skeleton>+00% vs previous period</Skeleton></Text>
          </Card>
        ))}
      </section>
    );
  }

  return (
    <section aria-label='Key metrics' className='dataConsoleKpis'>
      {kpis.map((kpi) => (
        <Card key={kpi.id} size='sm' appearance='outline' className='dataConsoleCard dataConsoleKpi'>
          <Text textStyle='label' className='dataConsoleMuted'>{kpi.label}</Text>
          <Text textStyle='title-lg' className='dataConsoleNumeric dataConsoleKpiValue' title={kpi.format === 'money' ? money.format(kpi.value) : undefined}>
            {formatKpi(kpi)}
          </Text>
          <Delta kpi={kpi} comparison={comparison} />
        </Card>
      ))}
    </section>
  );
}

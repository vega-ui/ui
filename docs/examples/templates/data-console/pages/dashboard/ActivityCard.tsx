import { useId } from 'react';
import { Card, Grid, GridCell, GridRow, GridRowGroup, Skeleton, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { ACTIVITY_WEEKS, fromIsoDate, type ActivityDay } from '../../data';
import { count, plural, weekdayDate } from '../../format';
import { CardHeader } from '../../parts/CardHeader';

const DAYS = 7;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const levels = [0, 1, 2, 3, 4];

const getLevel = (orders: number) => {
  if (orders === 0) return 0;
  if (orders <= 60) return 1;
  if (orders <= 120) return 2;
  if (orders <= 180) return 3;
  return 4;
};

function HeatCell({ day, col }: { day: ActivityDay | undefined, col: number }) {
  if (day === undefined) return <div role='gridcell' className='dataConsoleHeatCell' data-future='' />;

  const label = `${weekdayDate.format(fromIsoDate(day.date))}: ${plural(day.orders, 'order')}`;

  return (
    <Tooltip delayOpen={200}>
      <TooltipTrigger asChild>
        <GridCell col={col} value={day.date} aria-label={label} data-level={getLevel(day.orders)} className='dataConsoleHeatCell' />
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' className='dataConsoleNumeric'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

function HeatLegend() {
  return (
    <div className='dataConsoleHeatLegend' aria-hidden='true'>
      <Text textStyle='caption'>Less</Text>
      {levels.map((level) => <span key={level} className='dataConsoleHeatSwatch' data-level={level} />)}
      <Text textStyle='caption'>More</Text>
    </div>
  );
}

export function ActivityCard({ activity }: { activity: ActivityDay[] | null }) {
  const titleId = useId();

  if (activity === null) {
    return (
      <Card size='sm' appearance='outline' aria-labelledby={titleId} aria-busy='true' className='dataConsoleCard dataConsoleActivity'>
        <CardHeader id={titleId} title='Order activity' description={<Skeleton>0,000 orders in 24 weeks</Skeleton>} />
        <Skeleton className='dataConsoleHeatSkeleton' />
        <HeatLegend />
      </Card>
    );
  }

  const total = activity.reduce((sum, day) => sum + day.orders, 0);
  const weeks = Array.from({ length: ACTIVITY_WEEKS }, (_, week) => week);

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} className='dataConsoleCard dataConsoleActivity'>
      <CardHeader
        id={titleId}
        title='Order activity'
        description={total === 0 ? 'No orders in the last 24 weeks' : <><span className='dataConsoleNumeric'>{count.format(total)}</span> orders in 24 weeks</>}
      />
      <Grid aria-labelledby={titleId} defaultActive={activity[activity.length - 1].date} className='dataConsoleHeatmap'>
        <GridRowGroup>
          {weekdays.map((name, row) => (
            <GridRow key={name} row={row} className='dataConsoleHeatRow'>
              <div role='rowheader' className='dataConsoleHeatDay'>
                <Text textStyle='caption' className={row % 2 === 0 ? undefined : 'dataConsoleVisuallyHidden'}>{name}</Text>
              </div>
              {weeks.map((week) => <HeatCell key={week} day={activity[week * DAYS + row]} col={week + 1} />)}
            </GridRow>
          ))}
        </GridRowGroup>
      </Grid>
      <HeatLegend />
    </Card>
  );
}

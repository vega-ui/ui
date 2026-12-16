import { useEffect, useId, useRef } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Fieldset, Icon, Radio, Skeleton, Text } from '@vega-ui/react';
import { CircleAlertIcon, RotateCwIcon } from '@vega-ui/icons';
import type { Location } from '../../data';
import type { ResourceState } from '../../lib/useResource';
import { plural } from '../../format';
import { RegionMap, availabilityLabels } from './RegionMap';

const latencyHealth = (latency: number) => {
  if (latency < 50) return 'healthy';
  if (latency < 150) return 'warning';
  return 'critical';
};

interface RegionPickerProps {
  state: ResourceState<Location[]>
  value: string
  onRetry(): void
  onSelect(location: Location): void
  labelledBy: string
}

export function RegionPicker({ state, value, onRetry, onSelect, labelledBy }: RegionPickerProps) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const locations = state.status === 'ready' ? state.data : null;

  useEffect(() => {
    const list = listRef.current;
    if (list === null) return;
    const checked = list.querySelector<HTMLElement>('[data-checked]');
    if (checked === null) return;
    list.scrollTo({ top: checked.offsetTop - list.offsetTop - list.clientHeight / 2 + checked.clientHeight / 2 });
  }, [value, locations]);

  const selectById = (locationId: string) => {
    const location = locations?.find((item) => item.id === locationId);
    if (location !== undefined) onSelect(location);
  };

  return (
    <Fieldset className='cloudConsoleFieldset' aria-labelledby={labelledBy}>
      <div className='cloudConsoleRegionPicker'>
        <RegionMap locations={locations} value={value} onSelect={selectById} />
        {state.status === 'error' && (
          <Alert variant='error' role='alert' className='cloudConsoleAlert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Availability unknown</Text>
              <Text textStyle='body-sm'>{state.message}</Text>
            </AlertContent>
            <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleAlertAction' onClick={onRetry}>
              <Icon size='sm'><RotateCwIcon /></Icon>
              Retry
            </Button>
          </Alert>
        )}
        {state.status === 'loading' && (
          <div className='cloudConsoleChoiceList' aria-busy='true'>
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className='cloudConsoleChoice'>
                <Skeleton className='cloudConsoleRadioSkeleton' />
                <span className='cloudConsoleStack'>
                  <Text textStyle='label-sm'><Skeleton>eu-1 · Frankfurt area</Skeleton></Text>
                  <Text textStyle='caption'><Skeleton>3 zones · Available</Skeleton></Text>
                </span>
              </div>
            ))}
          </div>
        )}
        {locations !== null && (
          <div ref={listRef} className='cloudConsoleChoiceList cloudConsoleRegionChoices' data-long={locations.length > 6 || undefined}>
            {locations.map((location) => {
              const disabled = location.availability === 'unavailable';
              const checked = location.id === value;
              return (
                <label key={location.id} className='cloudConsoleChoice' data-checked={checked || undefined} data-disabled={disabled || undefined}>
                  <Radio size='sm' name={`${id}-region`} value={location.id} checked={checked} disabled={disabled} onChange={() => onSelect(location)} aria-describedby={`${id}-${location.id}`} />
                  <span className='cloudConsoleStack cloudConsoleShrink'>
                    <Text textStyle='label-sm' className='cloudConsoleBreak'>{location.id} <span className='cloudConsoleMuted'>· {location.area}</span></Text>
                    <Text id={`${id}-${location.id}`} textStyle='caption' className='cloudConsoleMuted'>
                      {plural(location.zones.length, 'zone')} · <span className='cloudConsoleAvailability' data-availability={location.availability}>{availabilityLabels[location.availability]}</span>
                    </Text>
                  </span>
                  <span className='cloudConsoleLatency' data-health={latencyHealth(location.latency)}>
                    <span className='cloudConsoleLatencyBars' aria-hidden='true'><span /><span /><span /></span>
                    <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleNoWrap'>~{location.latency} ms</Text>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </Fieldset>
  );
}

import { useId, useState, type CSSProperties } from 'react';
import {
  Button,
  ButtonBase,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  Skeleton,
} from '@vega-ui/react';
import { CalendarClockIcon } from '@vega-ui/icons';
import type { Appointment } from '../data';
import { formatClockRange, formatHour, formatLongDay, formatTime, formatWeekday, fromMinutes, getNowMinutes, getToday, parseIsoDate, plural, toMinutes } from '../dates';
import type { RequestStatus } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { CloseButton } from '../parts/CloseButton';
import { EmptyState } from '../parts/EmptyState';
import { AppointmentDetails } from './AppointmentDetails';

interface Placement {
  lane: number
  lanes: number
}

interface Actions {
  onMarkDone: (appointment: Appointment) => void
  onReschedule: (appointment: Appointment) => void
  onCancel: (appointment: Appointment) => void
}

interface WeekGridProps extends Actions {
  days: string[]
  appointments: Appointment[]
  status: RequestStatus
  empty: boolean
  onOpenHours: () => void
}

const DAY_START = 8 * 60;
const DAY_END = 20 * 60;

const skeletonBlocks = [
  { day: 0, start: 60, length: 45 },
  { day: 0, start: 240, length: 90 },
  { day: 1, start: 90, length: 60 },
  { day: 2, start: 30, length: 90 },
  { day: 2, start: 360, length: 45 },
  { day: 3, start: 120, length: 60 },
  { day: 4, start: 0, length: 45 },
  { day: 4, start: 300, length: 60 },
];

const hourRange = (appointments: Appointment[]) => {
  let start = DAY_START;
  let end = DAY_END;

  for (const appointment of appointments) {
    const from = toMinutes(appointment.start);
    start = Math.min(start, from);
    end = Math.max(end, from + appointment.duration);
  }

  return { start: Math.floor(start / 60), end: Math.ceil(end / 60) };
};

const layoutLanes = (appointments: Appointment[]) => {
  const sorted = [...appointments].sort((first, second) => toMinutes(first.start) - toMinutes(second.start));
  const placements = new Map<string, Placement>();
  let group: Appointment[] = [];
  let laneEnds: number[] = [];
  let groupEnd = -1;

  const finishGroup = () => {
    for (const item of group) {
      const placement = placements.get(item.id);
      if (placement !== undefined) placement.lanes = laneEnds.length;
    }
    group = [];
    laneEnds = [];
  };

  for (const appointment of sorted) {
    const start = toMinutes(appointment.start);
    const end = start + appointment.duration;
    if (start >= groupEnd) finishGroup();

    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(end);
    } else {
      laneEnds[lane] = end;
    }

    placements.set(appointment.id, { lane, lanes: 1 });
    group.push(appointment);
    groupEnd = Math.max(groupEnd, end);
  }

  finishGroup();
  return placements;
};

interface BlockProps extends Actions {
  appointment: Appointment
  placement: Placement
  offset: number
  compact: boolean
  open: boolean
  onChangeOpen: (open: boolean) => void
}

function AppointmentBlock({ appointment, placement, offset, compact, open, onChangeOpen, ...actions }: BlockProps) {
  const titleId = useId();
  const end = fromMinutes(toMinutes(appointment.start) + appointment.duration);
  const style = {
    '--start': toMinutes(appointment.start) - offset,
    '--length': appointment.duration,
    '--lane': placement.lane,
    '--lanes': placement.lanes,
  } as CSSProperties;

  const block = (
    <ButtonBase
      type='button'
      variant='secondary'
      appearance='transparent'
      className='appointmentsBlock'
      data-appointment-id={appointment.id}
      data-hue={appointment.hue}
      data-status={appointment.status}
      data-short={appointment.duration < 60 ? '' : undefined}
      style={style}
      aria-label={`${formatTime(appointment.start)} to ${formatTime(end)}, ${appointment.client.name}, ${appointment.serviceName}${appointment.status === 'done' ? ', done' : ''}`}
      onClick={compact ? () => onChangeOpen(true) : undefined}
    >
      <span className='appointmentsBlockTitle'>{appointment.client.name}</span>
      <span className='appointmentsBlockTime'>{formatClockRange(appointment.start, end)}</span>
      <span className='appointmentsBlockService'>{appointment.serviceName}</span>
    </ButtonBase>
  );

  if (compact) return block;

  return (
    <Popover open={open} onChangeOpen={onChangeOpen} placement='bottom-start'>
      <PopoverTrigger asChild>{block}</PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='appointmentsDetailsPopup'>
        <AppointmentDetails
          appointment={appointment}
          titleId={titleId}
          close={<PopoverClose asChild><CloseButton aria-label='Close' /></PopoverClose>}
          onMarkDone={() => {
            onChangeOpen(false);
            actions.onMarkDone(appointment);
          }}
          onReschedule={() => {
            onChangeOpen(false);
            actions.onReschedule(appointment);
          }}
          onCancel={() => {
            onChangeOpen(false);
            actions.onCancel(appointment);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function DetailsSheet({ appointment, onClose, ...actions }: Actions & { appointment: Appointment | undefined, onClose: () => void }) {
  const { root } = useApp();
  const titleId = useId();

  return (
    <Sheet open={appointment !== undefined} onChangeOpen={(open) => {
      if (!open) onClose();
    }}>
      <SheetContent container={root} aria-labelledby={titleId} className='appointmentsSheet'>
        <SheetHandle aria-label='Resize sheet' />
        {appointment !== undefined && (
          <AppointmentDetails
            appointment={appointment}
            titleId={titleId}
            close={<SheetClose asChild><CloseButton aria-label='Close' /></SheetClose>}
            onMarkDone={() => {
              onClose();
              actions.onMarkDone(appointment);
            }}
            onReschedule={() => {
              onClose();
              actions.onReschedule(appointment);
            }}
            onCancel={() => {
              onClose();
              actions.onCancel(appointment);
            }}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

export function WeekGrid({ days, appointments, status, empty, onOpenHours, ...actions }: WeekGridProps) {
  const { compact } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const today = getToday();
  const range = hourRange(appointments);
  const offset = range.start * 60;
  const hours = Array.from({ length: range.end - range.start }, (_, index) => range.start + index);
  const now = getNowMinutes();
  const showNow = now >= offset && now <= range.end * 60;
  const selected = compact ? appointments.find((appointment) => appointment.id === selectedId) : undefined;
  const columns = days.map((day) => {
    const items = appointments.filter((appointment) => appointment.date === day);
    return { day, items, placements: layoutLanes(items) };
  });
  const lanesMax = Math.max(1, ...columns.flatMap((column) => [...column.placements.values()].map((placement) => placement.lanes)));
  const gridStyle = { '--days': days.length, '--hours': hours.length, '--lanes-max': lanesMax } as CSSProperties;

  return (
    <div className='appointmentsWeekArea'>
      <div className='appointmentsWeekScroll' aria-busy={status === 'loading'}>
        <div className='appointmentsWeek' style={gridStyle} data-view={days.length === 1 ? 'day' : 'week'}>
          <div className='appointmentsWeekCorner' />
          {columns.map(({ day, items }) => (
            <div key={day} className='appointmentsDayHead' data-today={day === today ? '' : undefined}>
              <span className='appointmentsDayHeadName'>{formatWeekday(day)}</span>
              <span className='appointmentsDayHeadNumber'>{parseIsoDate(day).getDate()}</span>
              {status === 'ready' && items.length > 0 && <span className='appointmentsDayHeadCount'>{items.length}</span>}
            </div>
          ))}
          <div className='appointmentsHours' aria-hidden='true'>
            {hours.map((hour, index) => (
              <span key={hour} className='appointmentsHour' style={{ '--index': index } as CSSProperties}>{index === 0 ? '' : formatHour(hour)}</span>
            ))}
          </div>
          {columns.map(({ day, items, placements }, dayIndex) => (
            <section key={day} className='appointmentsDay' aria-label={`${formatLongDay(day)}, ${plural(items.length, 'appointment', 'appointments')}`} data-past={day < today ? '' : undefined}>
              {status === 'loading' && skeletonBlocks.filter((block) => block.day === dayIndex % 5).map((block) => (
                <Skeleton
                  key={block.start}
                  className='appointmentsBlock appointmentsBlockSkeleton'
                  style={{ '--start': block.start, '--length': block.length, '--lane': 0, '--lanes': 1 } as CSSProperties}
                />
              ))}
              {items.map((appointment) => (
                <AppointmentBlock
                  key={appointment.id}
                  appointment={appointment}
                  placement={placements.get(appointment.id) ?? { lane: 0, lanes: 1 }}
                  offset={offset}
                  compact={compact}
                  open={selectedId === appointment.id}
                  onChangeOpen={(open) => setSelectedId(open ? appointment.id : null)}
                  {...actions}
                />
              ))}
              {day === today && showNow && <span className='appointmentsNow' style={{ '--start': now - offset } as CSSProperties} aria-hidden='true' />}
            </section>
          ))}
        </div>
      </div>
      {empty && (
        <div className='appointmentsWeekEmpty'>
          <EmptyState
            icon={<CalendarClockIcon />}
            title='No appointments yet'
            action={<Button size='sm' onClick={onOpenHours}>Set working hours</Button>}
          >
            Clients can book you as soon as your working hours are set. New bookings show up here.
          </EmptyState>
        </div>
      )}
      {compact && <DetailsSheet appointment={selected} onClose={() => setSelectedId(null)} {...actions} />}
    </div>
  );
}

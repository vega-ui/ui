import { useState, type CSSProperties, type ReactNode } from 'react';
import { Skeleton, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { userLocation, type Availability, type Location } from '../../data';
import { MAP_COLUMNS, MAP_NORTH, MAP_ROWS, MAP_STEP, landRows } from '../../worldDots';

const DOT_RADIUS = 0.3;
const CLUSTER_DISTANCE = 2.6;
const FAN_RADIUS = 4.2;
const ASPECT = MAP_COLUMNS / MAP_ROWS;

export const availabilityLabels: Record<Availability, string> = {
  available: 'Available',
  limited: 'Limited capacity',
  unavailable: 'Unavailable',
};

const landPath = landRows.flatMap((row, rowIndex) => (
  [...row].flatMap((digit, digitIndex) => {
    const bits = parseInt(digit, 16);
    return [0, 1, 2, 3].filter((bit) => (bits & (8 >> bit)) !== 0).map((bit) => {
      const x = digitIndex * 4 + bit + 0.5;
      const y = rowIndex + 0.5;
      return `M${x - DOT_RADIUS} ${y}a${DOT_RADIUS} ${DOT_RADIUS} 0 1 0 ${DOT_RADIUS * 2} 0a${DOT_RADIUS} ${DOT_RADIUS} 0 1 0 ${-DOT_RADIUS * 2} 0`;
    });
  })
)).join('');

export const project = (longitude: number, latitude: number) => ({
  x: ((longitude + 180) / 360) * 100,
  y: ((MAP_NORTH - latitude) / (MAP_ROWS * MAP_STEP)) * 100,
});

interface Group {
  id: string
  x: number
  y: number
  members: Location[]
}

const groupLocations = (locations: Location[]) => {
  const groups: Group[] = [];
  for (const location of locations) {
    const point = project(location.longitude, location.latitude);
    const near = groups.find((group) => Math.hypot(group.x - point.x, (group.y - point.y) / ASPECT) < CLUSTER_DISTANCE);
    if (near === undefined) {
      groups.push({ id: location.id, x: point.x, y: point.y, members: [location] });
      continue;
    }
    const count = near.members.length;
    near.x = (near.x * count + point.x) / (count + 1);
    near.y = (near.y * count + point.y) / (count + 1);
    near.members.push(location);
  }
  return groups;
};

const arcPath = (target: Location) => {
  const from = project(userLocation.longitude, userLocation.latitude);
  const to = project(target.longitude, target.latitude);
  const startX = (from.x / 100) * MAP_COLUMNS;
  const startY = (from.y / 100) * MAP_ROWS;
  const endX = (to.x / 100) * MAP_COLUMNS;
  const endY = (to.y / 100) * MAP_ROWS;
  const lift = Math.min(14, Math.hypot(endX - startX, endY - startY) * 0.35);
  return `M${startX} ${startY}Q${(startX + endX) / 2} ${Math.min(startY, endY) - lift} ${endX} ${endY}`;
};

export const position = (x: number, y: number, index: number) => ({ insetInlineStart: `${x}%`, insetBlockStart: `${y}%`, '--index': index } as CSSProperties);

export function MapLand({ children }: { children?: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${MAP_COLUMNS} ${MAP_ROWS}`} className='cloudConsoleMapSvg' preserveAspectRatio='none'>
      <path d={landPath} className='cloudConsoleMapLand' />
      {children}
    </svg>
  );
}

interface PinProps {
  location: Location
  x: number
  y: number
  index: number
  selected: boolean
  onSelect(id: string): void
}

function Pin({ location, x, y, index, selected, onSelect }: PinProps) {
  const disabled = location.availability === 'unavailable';

  return (
    <Tooltip placement='top' delayOpen={150}>
      <TooltipTrigger asChild>
        <span
          className='cloudConsolePin'
          data-availability={location.availability}
          data-selected={selected || undefined}
          style={position(x, y, index)}
          onClick={() => { if (!disabled) onSelect(location.id); }}
        >
          {selected && location.zones.map((zone, zoneIndex) => (
            <span key={zone} className='cloudConsolePinZone' style={{ '--angle': `${(zoneIndex / location.zones.length) * 360}deg` } as CSSProperties} />
          ))}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <div className='cloudConsoleTileTip'>
          <Text textStyle='label-sm'>{location.id} · {location.area}</Text>
          <Text textStyle='caption' className='cloudConsoleNumeric'>~{location.latency} ms · {availabilityLabels[location.availability]} · {location.zones.length} zones</Text>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

interface RegionMapProps {
  locations: Location[] | null
  value: string
  onSelect(id: string): void
}

export function RegionMap({ locations, value, onSelect }: RegionMapProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const selected = locations?.find((location) => location.id === value);
  const groups = locations === null ? [] : groupLocations(locations);
  const user = project(userLocation.longitude, userLocation.latitude);
  const anchor = selected === undefined ? null : project(selected.longitude, selected.latitude);
  const skeletons = [[8.7, 50.1], [-83, 40], [103.8, 1.35], [139.7, 35.7], [-46.6, -23.5], [151.2, -33.9]];

  const select = (id: string) => {
    setExpanded(null);
    onSelect(id);
  };

  return (
    <div className='cloudConsoleMap' aria-hidden='true' onClick={(event) => { if (event.target === event.currentTarget) setExpanded(null); }}>
      <MapLand>
        {selected && <path key={selected.id} d={arcPath(selected)} pathLength={1} className='cloudConsoleMapArc' />}
      </MapLand>
      <span className='cloudConsoleMapUser' style={position(user.x, user.y, 0)} />
      {locations === null && skeletons.map(([longitude, latitude], index) => {
        const point = project(longitude, latitude);
        return <Skeleton key={index} className='cloudConsolePinSkeleton' style={position(point.x, point.y, index)} />;
      })}
      {groups.map((group, groupIndex) => {
        if (group.members.length === 1) {
          const location = group.members[0];
          return <Pin key={location.id} location={location} x={group.x} y={group.y} index={groupIndex} selected={location.id === value} onSelect={select} />;
        }

        if (expanded !== group.id) {
          const holdsSelection = group.members.some((member) => member.id === value);
          return (
            <span
              key={group.id}
              className='cloudConsolePinGroup'
              data-selected={holdsSelection || undefined}
              style={position(group.x, group.y, groupIndex)}
              onClick={() => setExpanded(group.id)}
            >
              {group.members.length}
            </span>
          );
        }

        return group.members.map((location, memberIndex) => {
          const angle = (memberIndex / group.members.length) * Math.PI * 2 - Math.PI / 2;
          const x = group.x + Math.cos(angle) * FAN_RADIUS;
          const y = group.y + Math.sin(angle) * FAN_RADIUS * ASPECT;
          return <Pin key={location.id} location={location} x={x} y={y} index={memberIndex} selected={location.id === value} onSelect={select} />;
        });
      })}
      {selected && anchor && (
        <span key={selected.id} className='cloudConsoleMapCallout' style={position(anchor.x, anchor.y, 0)} data-side={anchor.x > 70 ? 'left' : 'right'}>
          <Text textStyle='label-sm' className='cloudConsoleNoWrap'>{selected.id}</Text>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNoWrap cloudConsoleNumeric'>~{selected.latency} ms from you</Text>
        </span>
      )}
    </div>
  );
}

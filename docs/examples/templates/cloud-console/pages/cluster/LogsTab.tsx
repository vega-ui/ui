import { useLayoutEffect, useRef, useState, type ReactNode, type UIEvent } from 'react';
import {
  Button,
  Icon,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
} from '@vega-ui/react';
import { ArrowDownIcon, DownloadIcon, PauseIcon, PlayIcon, SearchIcon, WrapTextIcon } from '@vega-ui/icons';
import { getLogLine, logBacklog, logRate, type Cluster, type LogLevel, type LogLine } from '../../data';
import { useLive } from '../../lib/store';
import { clockTime, compactCount, count } from '../../format';

const ROW_HEIGHT = 20;
const OVERSCAN = 20;
const MAX_LINES = 20_000;
const WRAPPED_LINES = 400;

const levels: { id: LogLevel, label: string }[] = [
  { id: 'error', label: 'Error' },
  { id: 'warn', label: 'Warn' },
  { id: 'info', label: 'Info' },
  { id: 'debug', label: 'Debug' },
];

type LineSource = typeof getLogLine;

const createLines = (lineOf: LineSource, seed: number, from: number, to: number, origin: number, scenario: Parameters<LineSource>[3]) => (
  Array.from({ length: Math.max(0, to - from) }, (_, offset) => lineOf(seed, from + offset, origin, scenario))
);

const highlight = (text: string, query: string): ReactNode => {
  if (query === '') return text;
  const lower = text.toLowerCase();
  const parts: ReactNode[] = [];
  let start = 0;
  let found = lower.indexOf(query, start);
  while (found !== -1) {
    if (found > start) parts.push(text.slice(start, found));
    parts.push(<mark key={found} className='cloudConsoleMark'>{text.slice(found, found + query.length)}</mark>);
    start = found + query.length;
    found = lower.indexOf(query, start);
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
};

const matches = (line: LogLine, query: string) => (
  query === '' || line.message.toLowerCase().includes(query) || line.source.includes(query)
);

function Line({ line, query, top }: { line: LogLine, query: string, top?: number }) {
  return (
    <div className='cloudConsoleLogLine' data-level={line.level} style={top === undefined ? undefined : { transform: `translateY(${top}px)` }}>
      <span className='cloudConsoleLogTime'>{clockTime.format(line.time)}</span>
      <span className='cloudConsoleLogLevel'>{line.level.toUpperCase()}</span>
      <span className='cloudConsoleLogSource'>{line.source}</span>
      <span className='cloudConsoleLogMessage'>{highlight(line.message, query)}</span>
    </div>
  );
}

interface LogsTabProps {
  cluster: Pick<Cluster, 'seed' | 'name' | 'health'>
  lineOf?: LineSource
}

export function LogsTab({ cluster, lineOf = getLogLine }: LogsTabProps) {
  const { tick, scenario, connection, asOf } = useLive();
  const rate = logRate(scenario);
  const backlog = cluster.health === 'offline' ? 40 : logBacklog(scenario);
  const total = backlog + (cluster.health === 'offline' ? 0 : tick * rate);
  const [origin] = useState(() => Date.now() - Math.ceil(backlog / rate + tick) * 1000);
  const [lines, setLines] = useState(() => createLines(lineOf, cluster.seed, Math.max(0, total - MAX_LINES), total, origin, scenario));
  const [enabled, setEnabled] = useState<string[]>(['error', 'warn', 'info']);
  const [query, setQuery] = useState('');
  const [wrap, setWrap] = useState(false);
  const [following, setFollowing] = useState(true);
  const [pausedAt, setPausedAt] = useState(total);
  const [scrollTop, setScrollTop] = useState(0);
  const [view, setView] = useState(480);
  const scrollRef = useRef<HTMLDivElement>(null);

  const received = lines.length === 0 ? 0 : lines[lines.length - 1].index + 1;
  if (scenario !== 'loading' && received < total) {
    setLines((current) => [...current, ...createLines(lineOf, cluster.seed, received, total, origin, scenario)].slice(-MAX_LINES));
  }

  const needle = query.trim().toLowerCase();
  const shown = lines.filter((line) => enabled.includes(line.level) && matches(line, needle));
  const fresh = following ? 0 : shown.filter((line) => line.index >= pausedAt).length;
  const wrapped = wrap ? shown.slice(-WRAPPED_LINES) : shown;
  const newest = wrapped.length === 0 ? -1 : wrapped[wrapped.length - 1].index;

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!following || scroller === null) return;
    scroller.scrollTop = scroller.scrollHeight;
  }, [following, newest, wrapped.length, wrap]);

  const pause = () => {
    setFollowing(false);
    setPausedAt(received);
  };

  const follow = () => {
    setFollowing(true);
  };

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const scroller = event.currentTarget;
    setScrollTop(scroller.scrollTop);
    setView(scroller.clientHeight);
    const atBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < ROW_HEIGHT;
    if (following && !atBottom) pause();
    if (!following && atBottom && fresh === 0) follow();
  };

  const download = () => {
    const text = shown.map((line) => `${new Date(line.time).toISOString()} ${line.level.toUpperCase().padEnd(5)} ${line.source} ${line.message}`).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    link.download = `${cluster.name}-logs.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (scenario === 'loading') {
    return (
      <div className='cloudConsoleLogs' aria-busy='true'>
        <div className='cloudConsoleToolbar'><Skeleton className='cloudConsoleFieldSkeleton' /></div>
        <div className='cloudConsoleLogFrame'>
          {Array.from({ length: 14 }, (_, index) => <Text key={index} textStyle='caption'><Skeleton>12:00:00 INFO api-gateway GET /v1/clusters 200 in 12 ms</Skeleton></Text>)}
        </div>
      </div>
    );
  }

  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(shown.length, Math.ceil((scrollTop + view) / ROW_HEIGHT) + OVERSCAN);
  const rendered = shown.slice(first, last);
  const streaming = connection === 'live' && cluster.health !== 'offline';

  return (
    <div className='cloudConsoleLogs'>
      <div className='cloudConsoleLogToolbar'>
        <TextField size='sm' className='cloudConsoleToolbarSearch'>
          <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
          <TextFieldInput type='search' aria-label='Search logs' placeholder='Search messages and sources' value={query} onChange={(event) => setQuery(event.target.value)} />
        </TextField>
        <ToggleGroup multiple size='sm' aria-label='Log levels' value={enabled} onChangeValue={setEnabled} className='cloudConsoleLevelGroup'>
          {levels.map((level) => (
            <ToggleGroupToggle key={level.id} value={level.id} data-level={level.id} className='cloudConsoleLevelToggle'>
              <span className='cloudConsoleLevelDot' aria-hidden='true' />
              {level.label}
            </ToggleGroupToggle>
          ))}
        </ToggleGroup>
        <div className='cloudConsoleActions cloudConsoleLogActions'>
          <Toggle size='sm' square pressed={wrap} onChangePressed={setWrap} aria-label='Wrap lines'>
            <Icon size='sm'><WrapTextIcon /></Icon>
          </Toggle>
          <Button size='sm' square variant='secondary' appearance='transparent' aria-label={following ? 'Pause autoscroll' : 'Resume autoscroll'} onClick={following ? pause : follow}>
            <Icon size='sm'>{following ? <PauseIcon /> : <PlayIcon />}</Icon>
          </Button>
          <Button size='sm' square variant='secondary' appearance='transparent' aria-label='Download visible lines' onClick={download} disabled={shown.length === 0}>
            <Icon size='sm'><DownloadIcon /></Icon>
          </Button>
        </div>
      </div>
      <div className='cloudConsoleLogFrame' data-wrap={wrap || undefined}>
        <div ref={scrollRef} className='cloudConsoleLogScroll' role='log' aria-label={`${cluster.name} logs`} aria-live='off' tabIndex={0} onScroll={onScroll}>
          {shown.length === 0 && (
            <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleLogEmpty'>
              {lines.length === 0 ? 'No log lines yet.' : 'No lines match the search and levels.'}
            </Text>
          )}
          {!wrap && shown.length > 0 && (
            <div className='cloudConsoleLogSpace' style={{ blockSize: shown.length * ROW_HEIGHT }}>
              {rendered.map((line, offset) => <Line key={line.index} line={line} query={needle} top={(first + offset) * ROW_HEIGHT} />)}
            </div>
          )}
          {wrap && wrapped.map((line) => <Line key={line.index} line={line} query={needle} />)}
        </div>
        {!following && (
          <Button variant='primary' appearance='ghost' size='sm' className='cloudConsoleJump' onClick={follow}>
            <Icon size='sm'><ArrowDownIcon /></Icon>
            {fresh > 0 ? `Jump to latest (${compactCount.format(fresh)} new)` : 'Jump to latest'}
          </Button>
        )}
      </div>
      <div className='cloudConsoleStatusBar'>
        <Text textStyle='caption' className='cloudConsoleRow cloudConsoleMuted cloudConsoleNumeric' role='status'>
          <span className='cloudConsoleStreamDot' data-streaming={streaming && following || undefined} aria-hidden='true' />
          {cluster.health === 'offline' && 'Cluster offline · last lines before it stopped'}
          {cluster.health !== 'offline' && !streaming && `Stream paused, no connection${asOf === null ? '' : ` since ${clockTime.format(asOf)}`}`}
          {streaming && following && `Streaming · ${count.format(rate)} lines/s`}
          {streaming && !following && 'Autoscroll paused'}
        </Text>
        <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
          {wrap && shown.length > WRAPPED_LINES ? `Latest ${count.format(WRAPPED_LINES)} of ${count.format(shown.length)} lines` : `${count.format(shown.length)} of ${count.format(lines.length)} lines`}
        </Text>
      </div>
    </div>
  );
}

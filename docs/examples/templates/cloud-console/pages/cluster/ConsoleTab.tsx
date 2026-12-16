import { useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button, Label, SelectOption, Skeleton, Text } from '@vega-ui/react';
import { runCommand, type Cluster, type ClusterNode } from '../../data';
import { nodeHealthOf, useLive } from '../../lib/store';
import { Dot } from '../../parts/common';
import { SelectField } from '../../parts/fields';

const SUGGESTIONS = ['help', 'uptime', 'df -h', 'free -m', 'top -n 1'];
const NODE_CHOICES = 100;

interface Entry {
  id: number
  kind: 'input' | 'output' | 'system'
  text: string
  host?: string
}

interface ConsoleTabProps {
  cluster: Cluster
  nodes: ClusterNode[] | null
  nodeId: string | null
  onChangeNode(id: string): void
}

export function ConsoleTab({ cluster, nodes, nodeId, onChangeNode }: ConsoleTabProps) {
  const { tick, connection, pulse } = useLive();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [commands, setCommands] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [connectedTo, setConnectedTo] = useState<string | null>(null);

  const reachable = nodes?.filter((node) => nodeHealthOf(node.health, pulse.overrides[node.id]) !== 'offline') ?? [];
  const node = reachable.find((item) => item.id === nodeId) ?? reachable[0];

  if (node !== undefined && connectedTo !== node.id) {
    setConnectedTo(node.id);
    setEntries((current) => [...current, { id: current.length, kind: 'system', text: `Connected to ${node.id} (${node.ip}) · read-only session` }]);
  }

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller !== null) scroller.scrollTop = scroller.scrollHeight;
  }, [entries.length]);

  if (nodes === null) {
    return (
      <div className='cloudConsoleTerminalTab' aria-busy='true'>
        <Skeleton className='cloudConsoleFieldSkeleton' />
        <div className='cloudConsoleTerminal'>
          {Array.from({ length: 6 }, (_, index) => <Text key={index} textStyle='caption'><Skeleton>viewer@node-a12:~$ uptime</Skeleton></Text>)}
        </div>
      </div>
    );
  }

  if (node === undefined) {
    return (
      <div className='cloudConsolePanel'>
        <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleCenter'>No node is reachable. The console opens once a node is back online.</Text>
      </div>
    );
  }

  const live = connection === 'live';
  const host = `viewer@${node.id}`;
  const choices = reachable.slice(0, NODE_CHOICES);
  if (!choices.includes(node)) choices.unshift(node);

  const run = (command: string) => {
    const text = command.trim();
    setInput('');
    setCursor(null);
    if (text === '') return;
    setCommands((current) => [...current, text]);
    if (text === 'clear') {
      setEntries([]);
      return;
    }
    setEntries((current) => {
      const input: Entry = { id: current.length, kind: 'input', text, host };
      const output = runCommand(text, node, cluster, tick).map((line, offset): Entry => ({ id: current.length + 1 + offset, kind: 'output', text: line }));
      return [...current, input, ...output];
    });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if (commands.length === 0) return;
    event.preventDefault();
    if (event.key === 'ArrowUp') {
      const next = cursor === null ? commands.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(commands[next]);
      return;
    }
    if (cursor === null) return;
    if (cursor >= commands.length - 1) {
      setCursor(null);
      setInput('');
      return;
    }
    setCursor(cursor + 1);
    setInput(commands[cursor + 1]);
  };

  const suggest = (command: string) => {
    run(command);
    inputRef.current?.focus();
  };

  return (
    <div className='cloudConsoleTerminalTab'>
      <div className='cloudConsoleShellBar'>
        <div className='cloudConsoleRow cloudConsoleShrink'>
          <Label size='sm' htmlFor={`${id}-node`} className='cloudConsoleNoWrap'>Node</Label>
          <SelectField<string>
            id={`${id}-node`}
            value={node.id}
            onChangeValue={(next) => { if (next !== null) onChangeNode(next); }}
            display={node.id}
            className='cloudConsoleNodeSelect'
          >
            {choices.map((item) => (
              <SelectOption key={item.id} value={item.id} label={item.id} className='cloudConsoleOptionSplit'>
                <span className='cloudConsoleRow'><Dot health={nodeHealthOf(item.health, pulse.overrides[item.id])} />{item.id}</span>
                <Text textStyle='caption' className='cloudConsoleOptionHint'>{item.zone}</Text>
              </SelectOption>
            ))}
          </SelectField>
        </div>
        <div className='cloudConsoleSuggestions' role='group' aria-label='Common commands'>
          {SUGGESTIONS.map((command) => (
            <Button key={command} size='sm' variant='secondary' appearance='ghost' className='cloudConsoleMono' disabled={!live} onClick={() => suggest(command)}>
              {command}
            </Button>
          ))}
        </div>
      </div>
      <div className='cloudConsoleTerminal' onClick={() => inputRef.current?.focus()}>
        <div ref={scrollRef} className='cloudConsoleTerminalScroll' role='log' aria-label={`Console output for ${node.id}`}>
          {entries.map((entry) => (
            <div key={entry.id} className='cloudConsoleTerminalLine' data-kind={entry.kind}>
              {entry.kind === 'input' && <span className='cloudConsolePrompt'>{entry.host}:~$ </span>}
              {entry.text}
            </div>
          ))}
        </div>
        <form className='cloudConsoleTerminalForm' onSubmit={submit}>
          <label htmlFor={`${id}-input`} className='cloudConsolePrompt'>{host}:~$</label>
          <input
            ref={inputRef}
            id={`${id}-input`}
            className='cloudConsoleTerminalInput'
            value={input}
            disabled={!live}
            autoComplete='off'
            autoCapitalize='off'
            spellCheck={false}
            placeholder={live ? 'Type a command, help lists them' : 'Reconnect to run commands'}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
          />
        </form>
      </div>
    </div>
  );
}

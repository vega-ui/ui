import { Kbd, KbdShortcut, Text, VisuallyHidden } from '@vega-ui/react';

const keyNames: Record<string, string> = {
  '⌘': 'Command',
  '⌥': 'Option',
  '⇧': 'Shift',
  '⌃': 'Control',
};

const shortcuts = [
  { command: 'Paste without formatting', keys: ['⌥', '⇧', '⌘', 'V'] },
  { command: 'Lock the screen', keys: ['⌃', '⌘', 'Q'] },
];

export default function SymbolNames() {
  return (
    <dl style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400, margin: 0 }}>
      {shortcuts.map((shortcut) => (
        <div key={shortcut.command} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
          <Text asChild textStyle='body'>
            <dt>{shortcut.command}</dt>
          </Text>
          <dd style={{ margin: 0 }}>
            <KbdShortcut textStyle='body-sm'>
              {shortcut.keys.map((key) => {
                const name = keyNames[key];
                if (name === undefined) return <Kbd key={key}>{key}</Kbd>;

                return (
                  <Kbd key={key}>
                    <span aria-hidden='true'>{key}</span>
                    <VisuallyHidden>{name}</VisuallyHidden>
                  </Kbd>
                );
              })}
            </KbdShortcut>
          </dd>
        </div>
      ))}
    </dl>
  );
}

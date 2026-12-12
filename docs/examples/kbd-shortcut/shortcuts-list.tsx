import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';
import { Fragment } from 'react';

const shortcuts = [
  { command: 'Search files', keys: ['Ctrl', 'P'] },
  { command: 'Show all commands', keys: ['Ctrl', 'Shift', 'P'] },
  { command: 'Toggle sidebar', keys: ['Ctrl', 'B'] },
  { command: 'Go to line', keys: ['Ctrl', 'G'] },
  { command: 'Close editor', keys: ['Ctrl', 'W'] },
];

export default function ShortcutsList() {
  return (
    <section aria-labelledby='editor-shortcuts-title' style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 400 }}>
      <Heading as='h3' textStyle='title' id='editor-shortcuts-title'>Editor shortcuts</Heading>
      <dl style={{ display: 'grid', margin: 0 }}>
        {shortcuts.map((shortcut, index) => (
          <div
            key={shortcut.command}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--spacing-8)',
              paddingBlock: 'var(--spacing-5)',
              borderBlockStart: index === 0 ? 'none' : '1px solid var(--separator-opaque)',
            }}
          >
            <Text asChild textStyle='body'>
              <dt>{shortcut.command}</dt>
            </Text>
            <dd style={{ margin: 0 }}>
              <KbdShortcut textStyle='body-sm'>
                {shortcut.keys.map((key, keyIndex) => (
                  <Fragment key={key}>
                    {keyIndex > 0 && '+'}
                    <Kbd>{key}</Kbd>
                  </Fragment>
                ))}
              </KbdShortcut>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

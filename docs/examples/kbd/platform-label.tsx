import { Kbd, Text, VisuallyHidden } from '@vega-ui/react';
import { useEffect, useState } from 'react';

export default function PlatformLabel() {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  return (
    <Text asChild textStyle='body'>
      <p>
        Press{' '}
        <Kbd>
          {isMac ? (
            <>
              <span aria-hidden='true'>⌘</span>
              <VisuallyHidden>Command</VisuallyHidden>
            </>
          ) : 'Ctrl'}
        </Kbd>{' '}
        <Kbd>K</Kbd> to search projects.
      </p>
    </Text>
  );
}

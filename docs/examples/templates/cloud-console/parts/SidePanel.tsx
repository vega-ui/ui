import type { ReactNode } from 'react';
import { Drawer, DrawerContent, Sheet, SheetContent, SheetHandle } from '@vega-ui/react';
import { useConsole } from '../lib/context';

interface SidePanelProps {
  open: boolean
  onChangeOpen(open: boolean): void
  className?: string
  'aria-labelledby': string
  children: ReactNode
}

export function SidePanel({ open, onChangeOpen, className = '', children, ...props }: SidePanelProps) {
  const { layout, root } = useConsole();

  if (layout === 'mobile') {
    return (
      <Sheet open={open} onChangeOpen={onChangeOpen} snapPoints={[0.7, 1]}>
        <SheetContent {...props} container={root} className={`cloudConsoleLayer cloudConsoleNodeSheet cloudConsolePanelSheet ${className}`}>
          <SheetHandle aria-label='Resize' />
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onChangeOpen={onChangeOpen} position='end'>
      <DrawerContent {...props} container={root} className={`cloudConsoleLayer cloudConsoleNodeDrawer cloudConsolePanelDrawer ${className}`}>
        {children}
      </DrawerContent>
    </Drawer>
  );
}

import type { ReactNode } from 'react';
import { Dialog, DialogContent, Sheet, SheetContent, SheetHandle } from '@vega-ui/react';
import { useConsole } from '../lib/context';

interface ResponsiveDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  className?: string
  role?: 'dialog' | 'alertdialog'
  closedBy?: 'any' | 'closerequest' | 'none'
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  children: ReactNode
}

export function ResponsiveDialog({ open, onChangeOpen, className = '', children, ...props }: ResponsiveDialogProps) {
  const { layout, root } = useConsole();

  if (layout === 'mobile') {
    return (
      <Sheet open={open} onChangeOpen={onChangeOpen}>
        <SheetContent {...props} container={root} className={`cloudConsoleLayer cloudConsoleDialogSheet ${className}`}>
          <SheetHandle aria-label='Resize' />
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onChangeOpen={onChangeOpen}>
      <DialogContent {...props} container={root} className={`cloudConsoleLayer cloudConsoleDialog ${className}`}>
        {children}
      </DialogContent>
    </Dialog>
  );
}

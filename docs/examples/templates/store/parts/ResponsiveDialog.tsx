import type { ReactNode } from 'react';
import { Dialog, DialogContent, Sheet, SheetContent, SheetHandle } from '@vega-ui/react';
import { useStore } from '../context';

interface ResponsiveDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  className: string
  dialogClassName: string
  children: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
}

export function ResponsiveDialog({ open, onChangeOpen, className, dialogClassName, children, ...labelling }: ResponsiveDialogProps) {
  const { container, compact } = useStore();

  if (compact) {
    return (
      <Sheet open={open} onChangeOpen={onChangeOpen}>
        <SheetContent container={container} className={`storeSheet storeOverlay ${className}`} {...labelling}>
          <SheetHandle />
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onChangeOpen={onChangeOpen}>
      <DialogContent container={container} closedBy='any' className={`storeOverlay ${dialogClassName} ${className}`} {...labelling}>
        {children}
      </DialogContent>
    </Dialog>
  );
}

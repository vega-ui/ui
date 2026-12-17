import type { ReactNode } from 'react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  type DialogCloseProps,
  type DialogContentProps,
} from '@vega-ui/react';
import { useWorkspace } from '../lib/context';

interface ResponsiveDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  children: ReactNode
}

export function ResponsiveDialog({ open, onChangeOpen, children }: ResponsiveDialogProps) {
  const { compact } = useWorkspace();
  const Root = compact ? Sheet : Dialog;

  return <Root open={open} onChangeOpen={onChangeOpen}>{children}</Root>;
}

export function ResponsiveDialogContent({ className, children, ...props }: DialogContentProps) {
  const { root, compact } = useWorkspace();

  if (compact) {
    return (
      <SheetContent container={root} {...props}>
        <SheetHandle aria-label='Resize sheet' />
        <div className='workspaceSheetBody'>{children}</div>
      </SheetContent>
    );
  }

  return <DialogContent container={root} className={className} {...props}>{children}</DialogContent>;
}

export function ResponsiveDialogClose(props: DialogCloseProps) {
  const { compact } = useWorkspace();
  const Close = compact ? SheetClose : DialogClose;

  return <Close {...props} />;
}

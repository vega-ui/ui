import { createContext, useContext, type ReactNode } from 'react';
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

const CompactContext = createContext(false);

interface ResponsiveDialogProps {
  compact: boolean
  open: boolean
  onChangeOpen(open: boolean): void
  children: ReactNode
}

export function ResponsiveDialog({ compact, open, onChangeOpen, children }: ResponsiveDialogProps) {
  const Root = compact ? Sheet : Dialog;

  return (
    <CompactContext.Provider value={compact}>
      <Root open={open} onChangeOpen={onChangeOpen}>{children}</Root>
    </CompactContext.Provider>
  );
}

export function ResponsiveDialogContent({ container, className, children, ...props }: DialogContentProps) {
  const compact = useContext(CompactContext);

  if (compact) {
    return (
      <SheetContent container={container} {...props}>
        <SheetHandle aria-label='Resize sheet' />
        <div className='docsSheetBody'>{children}</div>
      </SheetContent>
    );
  }

  return <DialogContent container={container} className={className} {...props}>{children}</DialogContent>;
}

export function ResponsiveDialogClose(props: DialogCloseProps) {
  const compact = useContext(CompactContext);
  const Close = compact ? SheetClose : DialogClose;

  return <Close {...props} />;
}

import { createContext, useContext, type ReactNode } from 'react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  SheetTrigger,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogTriggerProps,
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

interface ResponsiveDialogContentProps extends DialogContentProps {
  sheetClassName?: string
}

export function ResponsiveDialogContent({ container, className, sheetClassName, children, ...props }: ResponsiveDialogContentProps) {
  const compact = useContext(CompactContext);

  if (compact) {
    return (
      <SheetContent container={container} className={sheetClassName} {...props}>
        <SheetHandle aria-label='Resize sheet' />
        <div className='dataConsoleSheetBody'>{children}</div>
      </SheetContent>
    );
  }

  return <DialogContent container={container} className={className} {...props}>{children}</DialogContent>;
}

export function ResponsiveDialogTrigger(props: DialogTriggerProps) {
  const compact = useContext(CompactContext);
  const Trigger = compact ? SheetTrigger : DialogTrigger;

  return <Trigger {...props} />;
}

export function ResponsiveDialogClose(props: DialogCloseProps) {
  const compact = useContext(CompactContext);
  const Close = compact ? SheetClose : DialogClose;

  return <Close {...props} />;
}

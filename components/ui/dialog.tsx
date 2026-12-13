'use client';

import * as React from 'react';
import MuiDialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import MuiDialogActions from '@mui/material/DialogActions';
import MuiDialogContent from '@mui/material/DialogContent';
import MuiDialogTitle from '@mui/material/DialogTitle';
import MuiIconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

const DialogCloseContext = React.createContext<(() => void) | undefined>(undefined);

export interface DialogRootProps {
  open?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  children?: React.ReactNode;
  size?: string;
}

export function DialogRoot({
  open = false,
  onOpenChange,
  children,
  size = 'sm',
}: DialogRootProps) {
  const maxWidth =
    size === 'xs' ? 'xs' : size === 'md' ? 'md' : size === 'lg' ? 'lg' : 'sm';

  return (
    <MuiDialog
      open={open}
      onClose={() => onOpenChange?.({ open: false })}
      fullWidth
      maxWidth={maxWidth}
    >
      <DialogCloseContext.Provider value={() => onOpenChange?.({ open: false })}>
        {children}
      </DialogCloseContext.Provider>
    </MuiDialog>
  );
}

export const DialogContent = Box;
export const DialogHeader = Box;
export const DialogTitle = MuiDialogTitle;
export const DialogBody = MuiDialogContent;
export const DialogFooter = MuiDialogActions;
export const DialogDescription = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);
export const DialogBackdrop = () => null;
export const DialogTrigger = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);
export const DialogActionTrigger = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);

export const DialogCloseTrigger = React.forwardRef<
  HTMLButtonElement,
  { children?: React.ReactNode; onClick?: () => void; disabled?: boolean }
>(function DialogCloseTrigger({ children, onClick, disabled }, ref) {
  const closeDialog = React.useContext(DialogCloseContext);
  return (
    <MuiIconButton
      ref={ref}
      aria-label="Close"
      sx={{ position: 'absolute', right: 8, top: 8 }}
      onClick={onClick ?? closeDialog}
      disabled={disabled}
    >
      {children || <CloseIcon />}
    </MuiIconButton>
  );
});

'use client';

import MuiButton from '@mui/material/Button';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
} from './dialog';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColorPalette?: string;
  isLoading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColorPalette = 'red',
  isLoading = false,
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => !e.open && onClose()} size="sm">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogCloseTrigger onClick={onClose} />
        </DialogHeader>

        <DialogBody>{message}</DialogBody>

        <DialogFooter>
          <MuiButton variant="outlined" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </MuiButton>
          <MuiButton
            color={confirmColorPalette === 'red' ? 'error' : 'primary'}
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {confirmText}
          </MuiButton>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}

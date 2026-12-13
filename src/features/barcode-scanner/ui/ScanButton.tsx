'use client';

import IconButton from '@mui/material/IconButton';
import { Tooltip } from '@/components/ui/tooltip';
import QrCodeScanner from '@mui/icons-material/QrCodeScanner';

export interface ScanButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ScanButton({ onClick, disabled = false }: ScanButtonProps) {
  return (
    <Tooltip content="Scan barcode">
      <IconButton
        aria-label="Scan barcode"
        onClick={onClick}
        disabled={disabled}
        color="primary"
        size="medium"
      >
        <QrCodeScanner />
      </IconButton>
    </Tooltip>
  );
}

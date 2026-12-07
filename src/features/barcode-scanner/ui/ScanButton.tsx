'use client';

import { IconButton } from '@/components/ui/mui-compat';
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
        colorPalette="appPrimary"
        variant="outline"
        size="md"
      >
        <QrCodeScanner />
      </IconButton>
    </Tooltip>
  );
}

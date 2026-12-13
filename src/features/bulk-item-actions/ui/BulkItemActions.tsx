'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { BulkItemActionsProps } from '../model/types';

export function BulkItemActions({
  hasCheckedItems,
  hasUncheckedItems,
  onCheckAll,
  onUncheckAll,
}: Readonly<BulkItemActionsProps>) {
  if (!hasCheckedItems && !hasUncheckedItems) {
    return null;
  }

  return (
    <Stack direction="row" spacing={2}>
      {hasUncheckedItems && (
        <Button onClick={onCheckAll} color="success" size="small" variant="outlined">
          Check All
        </Button>
      )}
      {hasCheckedItems && (
        <Button onClick={onUncheckAll} color="primary" size="small" variant="outlined">
          Reset Checks
        </Button>
      )}
    </Stack>
  );
}

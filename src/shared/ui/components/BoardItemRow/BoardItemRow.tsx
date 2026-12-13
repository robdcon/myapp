'use client';

import React from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { BoardType } from '@/src/entities/board';
import type { Item } from '@/src/entities/item';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';

export interface BoardItemRowProps {
  item: Item;
  boardType: BoardType;
  onToggleCheck: (itemId: string) => void;
  onEdit: (itemId: string) => void;
  onDelete?: (itemId: string) => void;
  isToggling?: boolean;
}

export const BoardItemRow = React.memo(function BoardItemRow({
  item,
  boardType,
  onToggleCheck,
  onEdit,
  onDelete,
  isToggling = false,
}: Readonly<BoardItemRowProps>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const handleRowClick = React.useCallback(
    (e: React.MouseEvent) => {
      // Don't trigger row click if clicking on the edit button or delete button
      if (
        (e.target as HTMLElement).closest(
          'button[data-edit-button], button[data-delete-button]'
        )
      ) {
        return;
      }

      // Only toggle for checklist boards
      if (boardType === BoardType.CHECKLIST) {
        onToggleCheck(item.id);
      }
    },
    [boardType, onToggleCheck, item.id]
  );

  const handleEditClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent row click
      onEdit(item.id);
    },
    [onEdit, item.id]
  );

  const handleDeleteClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    setShowDeleteConfirm(true);
  }, []);

  const handleConfirmDelete = React.useCallback(() => {
    if (onDelete) {
      onDelete(item.id);
    }
  }, [onDelete, item.id]);

  const handleCheckboxClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent row click (since row click also toggles)
      onToggleCheck(item.id);
    },
    [onToggleCheck, item.id]
  );

  return (
    <Box
      onClick={handleRowClick}
      className="item-row"
      sx={{
        p: '8px 16px',
        cursor: boardType === BoardType.CHECKLIST ? 'pointer' : 'default',
        transition: 'all 0.1s ease',
        opacity: isToggling ? 0.7 : 1,
        pointerEvents: isToggling ? 'none' : 'auto',
        position: 'relative',
        '&:hover': {
          bgcolor: boardType === BoardType.CHECKLIST ? 'primary.light' : 'action.hover',
        },
        '&:active': {
          bgcolor:
            boardType === BoardType.CHECKLIST ? 'primary.light' : 'action.selected',
          transform: 'scale(0.998)',
        },
      }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flex: 1 }}>
          {boardType === BoardType.CHECKLIST && (
            <Box
              component="span"
              role="checkbox"
              aria-checked={item.is_checked}
              tabIndex={0}
              onClick={handleCheckboxClick}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  onToggleCheck(item.id);
                }
              }}
              className="checkbox-container"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                cursor: 'pointer',
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  borderRadius: '2px',
                },
              }}
            >
              <input
                type="checkbox"
                checked={item.is_checked}
                onChange={() => {}}
                tabIndex={-1}
                aria-hidden="true"
                style={{
                  transform: 'scale(1.3)',
                  cursor: 'pointer',
                  accentColor: '#219591',
                  filter: isToggling ? 'brightness(0.8)' : 'none',
                  pointerEvents: 'none',
                }}
              />
            </Box>
          )}
          <Stack spacing={0.5} sx={{ alignItems: 'flex-start', flex: 1 }}>
            <Typography
              sx={{
                fontWeight: 500,
                textDecoration: item.is_checked ? 'line-through' : 'none',
                color: item.is_checked ? 'text.disabled' : 'text.primary',
                transition: 'all 0.15s ease',
              }}
            >
              {item.name}
            </Typography>
            {item.details && (
              <Typography
                variant="body2"
                sx={{
                  color: item.is_checked ? 'text.disabled' : 'text.secondary',
                  transition: 'color 0.15s ease',
                }}
              >
                {item.details}
              </Typography>
            )}
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1}>
          <IconButton aria-label="Edit item" size="small" onClick={handleEditClick}>
            <EditOutlined />
          </IconButton>

          {onDelete && (
            <IconButton
              data-delete-button="true"
              onClick={handleDeleteClick}
              aria-label="Delete item"
              color="error"
              size="small"
              sx={{ '&:hover': { bgcolor: 'error.light' } }}
            >
              <DeleteOutlined />
            </IconButton>
          )}
        </Stack>
      </Stack>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Item"
        message={`Are you sure you want to delete "${item.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
      />
    </Box>
  );
});

'use client';

import React from 'react';
import { Box, Flex, VStack, Text, HStack, IconButton } from '@/components/ui/mui-compat';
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
      p="8px 16px"
      _hover={{ bg: boardType === BoardType.CHECKLIST ? 'appPrimary.50' : 'gray.50' }}
      _active={{
        bg: boardType === BoardType.CHECKLIST ? 'appPrimary.100' : 'gray.100',
        transform: 'scale(0.998)',
      }}
      cursor={boardType === BoardType.CHECKLIST ? 'pointer' : 'default'}
      onClick={handleRowClick}
      transition="all 0.1s ease"
      opacity={isToggling ? 0.7 : 1}
      pointerEvents={isToggling ? 'none' : 'auto'}
      position="relative"
      className="item-row"
    >
      <Flex justify="space-between" align="center">
        <Flex align="center" gap="12px" flex={1}>
          {boardType === BoardType.CHECKLIST && (
            <Box
              as="span"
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
              display="inline-flex"
              alignItems="center"
              cursor="pointer"
              sx={{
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
          <VStack align="start" gap="4px" flex={1}>
            <Text
              fontWeight="medium"
              textDecoration={item.is_checked ? 'line-through' : 'none'}
              color={item.is_checked ? 'gray.500' : 'inherit'}
              transition="all 0.15s ease"
            >
              {item.name}
            </Text>
            {item.details && (
              <Text
                fontSize="sm"
                color={item.is_checked ? 'gray.400' : 'gray.600'}
                transition="color 0.15s ease"
              >
                {item.details}
              </Text>
            )}
          </VStack>
        </Flex>
        <HStack gap="8px">
          <IconButton aria-label="Edit item" size="small" onClick={handleEditClick}>
            <EditOutlined />
          </IconButton>

          {onDelete && (
            <IconButton
              data-delete-button="true"
              onClick={handleDeleteClick}
              aria-label="Delete item"
              variant="ghost"
              size="sm"
              colorPalette="red"
              _hover={{ bg: 'red.50' }}
            >
              <DeleteOutlined />
            </IconButton>
          )}
        </HStack>
      </Flex>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Item"
        message={`Are you sure you want to delete "${item.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColorPalette="red"
      />
    </Box>
  );
});

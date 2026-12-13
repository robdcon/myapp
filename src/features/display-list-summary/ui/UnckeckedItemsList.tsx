import { useState } from 'react';
import { useDisplayUncheckedItems } from '../api/display-unchecked-items';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useToggleItemCheck } from '@/src/features/toggle-item-check';
import { useDeleteItem } from '@/src/features/delete-item';
import { BoardItemRow } from '@/src/shared';
import { BoardType } from '@/src/entities/board';
import { EditItemForm } from '@/src/features/edit-item';

interface UncheckedItemsListProps {
  boardId: string;
  categories: string[];
}

export const UncheckedItemsList = ({ boardId, categories }: UncheckedItemsListProps) => {
  const { uncheckedItems, totalUnchecked, hasUncheckedItems, loading, error } =
    useDisplayUncheckedItems(boardId);
  const { toggleItemCheck, isItemToggling } = useToggleItemCheck(boardId);
  const { deleteItem } = useDeleteItem({ boardId });
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (error) {
    return (
      <Card variant="outlined" sx={{ borderColor: 'error.light' }}>
        <CardContent>
          <Typography color="error">Error loading unchecked items</Typography>
        </CardContent>
      </Card>
    );
  }

  if (!hasUncheckedItems) {
    return (
      <Card variant="outlined" sx={{ borderColor: 'primary.light' }}>
        <CardContent>
          <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
            🎉 All items are checked!
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="outlined" sx={{ borderColor: 'primary.light' }}>
      <CardHeader
        title={
          <Typography variant="h6" color="primary.dark">
            Unchecked Items ({totalUnchecked})
          </Typography>
        }
        sx={{ bgcolor: 'action.hover', borderBottom: 1, borderColor: 'divider' }}
      />
      <CardContent>
        <EditItemForm
          itemId={editingItemId}
          boardId={boardId}
          categories={categories}
          onSuccess={() => setEditingItemId(null)}
          isOpen={!!editingItemId}
          onClose={() => setEditingItemId(null)}
          initialValues={
            editingItemId
              ? {
                  name: uncheckedItems.find((i) => i.id === editingItemId)?.name || '',
                  details:
                    uncheckedItems.find((i) => i.id === editingItemId)?.details || '',
                  category:
                    uncheckedItems.find((i) => i.id === editingItemId)?.category || '',
                }
              : undefined
          }
        />
        <Stack spacing={2}>
          {uncheckedItems.map((item) => (
            <BoardItemRow
              key={item.id}
              item={item}
              boardType={BoardType.CHECKLIST}
              onToggleCheck={toggleItemCheck}
              onEdit={(itemId) => setEditingItemId(itemId)}
              onDelete={deleteItem}
              isToggling={isItemToggling(item.id)}
            />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

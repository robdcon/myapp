'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  CREATE_CATEGORY_MUTATION,
  DELETE_CATEGORY_MUTATION,
  GET_BOARD_QUERY,
  type BoardCategory,
} from '@/src/entities/board';
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
} from '@/components/ui/dialog';
import { toaster } from '@/components/ui/toaster';
import Add from '@mui/icons-material/Add';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';

interface CategoryManagerDialogProps {
  boardId: string;
  categories: BoardCategory[];
  open: boolean;
  onClose: () => void;
}

export function CategoryManagerDialog({
  boardId,
  categories,
  open,
  onClose,
}: Readonly<CategoryManagerDialogProps>) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<BoardCategory | null>(null);
  const [createCategory, { loading: isCreating }] = useMutation(
    CREATE_CATEGORY_MUTATION,
    {
      refetchQueries: [{ query: GET_BOARD_QUERY, variables: { id: boardId } }],
    }
  );
  const [deleteCategory, { loading: isDeleting }] = useMutation(
    DELETE_CATEGORY_MUTATION,
    {
      refetchQueries: [{ query: GET_BOARD_QUERY, variables: { id: boardId } }],
    }
  );

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a category name.');
      return;
    }
    if (trimmedName.length > 50) {
      setError('Category names must be 50 characters or fewer.');
      return;
    }

    setError('');
    try {
      await createCategory({ variables: { boardId, name: trimmedName } });
      setName('');
      toaster.create({
        title: 'Category added',
        type: 'success',
        duration: 3000,
      });
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : 'Unable to add this category.'
      );
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    setError('');
    try {
      await deleteCategory({
        variables: { boardId, categoryId: categoryToDelete.id },
      });
      toaster.create({
        title: 'Category deleted',
        type: 'success',
        duration: 3000,
      });
      setCategoryToDelete(null);
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : 'Unable to delete this category.'
      );
      setCategoryToDelete(null);
    }
  };

  return (
    <>
      <DialogRoot
        open={open}
        onOpenChange={(details) => !details.open && onClose()}
        size="md"
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Board categories</DialogTitle>
            <DialogCloseTrigger />
          </DialogHeader>
          <DialogBody>
            <Stack spacing={5}>
              <Typography color="text.secondary" variant="body2">
                Categories organize this board. Items using a category must be moved or
                deleted before that category can be removed.
              </Typography>

              {error && <Alert severity="error">{error}</Alert>}

              <form onSubmit={handleCreate}>
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                    <TextField
                      label="New category"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Garden supplies"
                      required
                      helperText="Up to 50 characters. Names are unique on this board."
                      slotProps={{ htmlInput: { maxLength: 50 } }}
                      fullWidth
                    />
                    <Button
                      type="submit"
                      loading={isCreating}
                      disabled={!name.trim()}
                      sx={{ mt: 1, whiteSpace: 'nowrap' }}
                    >
                      <Add />
                      Add
                    </Button>
                  </Stack>
                </Box>
              </form>

              <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
                {categories.map((category) => (
                  <Stack
                    key={category.id}
                    direction="row"
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1.5,
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 500 }}>{category.name}</Typography>
                      {category.active_item_count > 0 && (
                        <Typography color="text.secondary" variant="body2">
                          Used by {category.active_item_count} active{' '}
                          {category.active_item_count === 1 ? 'item' : 'items'}
                        </Typography>
                      )}
                    </Box>
                    <IconButton
                      aria-label={`Delete ${category.name}`}
                      color="error"
                      disabled={category.active_item_count > 0}
                      onClick={() => setCategoryToDelete(category)}
                    >
                      <DeleteOutlined />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </DialogBody>
          <DialogFooter>
            <Button variant="outlined" onClick={onClose}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      <DialogRoot
        open={categoryToDelete !== null}
        onOpenChange={(details) => !details.open && setCategoryToDelete(null)}
        size="sm"
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete category?</DialogTitle>
            <DialogCloseTrigger disabled={isDeleting} />
          </DialogHeader>
          <DialogBody>
            Delete “{categoryToDelete?.name}”? This category will no longer be available
            for this board.
          </DialogBody>
          <DialogFooter>
            <Button
              variant="outlined"
              onClick={() => setCategoryToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              color="error"
              onClick={() => void handleDelete()}
              loading={isDeleting}
            >
              Delete category
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
    </>
  );
}

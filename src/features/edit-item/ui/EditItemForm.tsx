'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useEditItem } from '../api/edit-item';
import type { EditItemFeatureProps } from '../model/types';
import type { ItemFormData } from '@/src/entities/item';

export function EditItemForm({
  itemId,
  boardId,
  categories,
  onSuccess,
  isOpen,
  onClose,
  initialValues,
}: Readonly<EditItemFeatureProps>) {
  const [formData, setFormData] = useState<ItemFormData>({
    name: initialValues?.name || '',
    details: initialValues?.details || '',
    category:
      initialValues?.category && categories.includes(initialValues.category)
        ? initialValues.category
        : '',
  });

  useEffect(() => {
    if (initialValues) {
      setFormData({
        name: initialValues.name || '',
        details: initialValues.details || '',
        category:
          initialValues.category && categories.includes(initialValues.category)
            ? initialValues.category
            : '',
      });
    }
  }, [initialValues, categories]);

  useEffect(() => {
    if (formData.category && !categories.includes(formData.category)) {
      setFormData((prev) => ({ ...prev, category: '' }));
    }
  }, [categories, formData.category]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const { editItem, loading } = useEditItem(boardId, () => {
    onSuccess?.();
    onClose();
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !itemId) return;
    editItem({
      itemId,
      name: formData.name,
      details: formData.details,
      category: formData.category,
    });
  };

  if (!itemId) return null;

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ bgcolor: 'action.hover', color: 'primary.dark' }}>
        Edit Item
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Item name"
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              placeholder="e.g., Strawberries"
              autoFocus
              required
              fullWidth
            />
            <TextField
              label="Details (optional)"
              value={formData.details}
              onChange={(event) =>
                setFormData({ ...formData, details: event.target.value })
              }
              placeholder="e.g., 2 packs"
              fullWidth
            />
            <TextField
              select
              label="Category (optional)"
              value={formData.category}
              onChange={(event) =>
                setFormData({ ...formData, category: event.target.value })
              }
              fullWidth
            >
              <MenuItem value="">No category</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={onClose} variant="outlined">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={loading || !formData.name.trim()}
          >
            Update Item
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
} from '@/components/ui/dialog';
import { DEFAULT_CATEGORY } from '@/src/shared';
import DocumentScanner from '@mui/icons-material/DocumentScanner';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import type { ProductLookupResult } from '../api/product-lookup';

export interface ScannedProductPreviewProps {
  open: boolean;
  result: ProductLookupResult | null;
  categories: string[];
  onAdd: (name: string, details: string, category: string) => void;
  onScanAnother: () => void;
  onClose: () => void;
  isAdding?: boolean;
}

export function ScannedProductPreview({
  open,
  result,
  categories,
  onAdd,
  onScanAnother,
  onClose,
  isAdding = false,
}: ScannedProductPreviewProps) {
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState('');

  // Reset form when result changes
  useEffect(() => {
    if (result?.found && result.product) {
      setName(result.product.name);
      // Combine brand and quantity for details
      const detailParts: string[] = [];
      if (result.product.brand) detailParts.push(result.product.brand);
      if (result.product.quantity) detailParts.push(result.product.quantity);
      setDetails(detailParts.join(' - '));
      const mappedCategory = result.product.category || DEFAULT_CATEGORY;
      setCategory(categories.includes(mappedCategory) ? mappedCategory : '');
    } else if (result && !result.found) {
      setName('');
      setDetails('');
      setCategory(categories.includes(DEFAULT_CATEGORY) ? DEFAULT_CATEGORY : '');
    }
  }, [result, categories]);

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd(name.trim(), details.trim(), category);
  };

  const productFound = result?.found && result?.product;

  return (
    <DialogRoot
      open={open}
      onOpenChange={(e) => !isAdding && e.open === false && onClose()}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {productFound ? 'Product Found' : 'Product Not Found'}
          </DialogTitle>
          <DialogCloseTrigger disabled={isAdding} />
        </DialogHeader>

        <DialogBody>
          <Stack spacing={2}>
            {/* Product image and info */}
            {productFound && (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
                {result.product?.imageUrl ? (
                  <Box
                    component="img"
                    src={result.product.imageUrl}
                    alt={result.product.name}
                    sx={{
                      width: 80,
                      height: 80,
                      objectFit: 'contain',
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: 'action.hover',
                      borderRadius: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Inventory2Outlined sx={{ fontSize: 32, color: 'text.secondary' }} />
                  </Box>
                )}
                <Stack spacing={1} sx={{ alignItems: 'flex-start', flex: 1 }}>
                  <Chip
                    label={
                      result.source === 'open_food_facts'
                        ? 'Open Food Facts'
                        : 'UPCitemdb'
                    }
                    color="success"
                    size="small"
                  />
                  <Typography variant="caption" color="text.secondary">
                    Barcode: {result.barcode}
                  </Typography>
                </Stack>
              </Stack>
            )}

            {!productFound && result && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'warning.light',
                  borderRadius: 1,
                  border: 1,
                  borderColor: 'warning.main',
                }}
              >
                <Typography color="warning.dark" variant="body2">
                  No product found for barcode: {result.barcode}
                </Typography>
                <Typography
                  color="warning.dark"
                  variant="caption"
                  sx={{ mt: 1, display: 'block' }}
                >
                  You can still add this item manually below.
                </Typography>
              </Box>
            )}

            {/* Editable fields */}
            <TextField
              label="Item Name"
              placeholder="Enter item name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isAdding}
              autoFocus={!productFound}
              required
              fullWidth
            />

            <TextField
              label="Details (optional)"
              placeholder="e.g., 500g, 2 pack, Brand name"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              disabled={isAdding}
              fullWidth
            />

            <TextField
              select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isAdding}
              fullWidth
            >
              <MenuItem value="">No category</MenuItem>
              {categories.map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogBody>

        <DialogFooter>
          <Stack
            direction="row"
            sx={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Button variant="outlined" onClick={onScanAnother} disabled={isAdding}>
              <DocumentScanner />
              Scan Another
            </Button>
            <Stack direction="row" spacing={1}>
              <Button variant="text" onClick={onClose} disabled={isAdding}>
                Cancel
              </Button>
              <Button
                onClick={handleAdd}
                disabled={isAdding || !name.trim()}
                loading={isAdding}
              >
                Add to List
              </Button>
            </Stack>
          </Stack>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}

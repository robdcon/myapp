'use client';

import * as React from 'react';
import MuiFormControl from '@mui/material/FormControl';
import MuiMenuItem from '@mui/material/MenuItem';
import MuiSelect, { type SelectChangeEvent } from '@mui/material/Select';

export interface SelectCollection {
  items: Array<{ label: string; value: string }>;
  stringifyItem?: (item: { label: string; value: string }) => string;
}

export interface SelectRootProps {
  collection: SelectCollection;
  value?: string | string[];
  onValueChange?: (details: { value: string[] }) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  [key: string]: unknown;
}

export function SelectRoot({
  collection,
  value,
  onValueChange,
  disabled,
  size,
}: SelectRootProps) {
  const selectedValue = Array.isArray(value) ? value[0] || '' : value || '';

  const handleChange = (event: SelectChangeEvent<unknown>) => {
    onValueChange?.({ value: event.target.value ? [String(event.target.value)] : [] });
  };

  return (
    <MuiFormControl fullWidth size={size === 'sm' ? 'small' : 'medium'} disabled={disabled}>
      <MuiSelect value={selectedValue} onChange={handleChange} displayEmpty>
        {collection.items.map((item) => (
          <MuiMenuItem key={item.value} value={item.value}>
            {item.label}
          </MuiMenuItem>
        ))}
      </MuiSelect>
    </MuiFormControl>
  );
}

export const SelectTrigger = ({
  children,
  clearable,
}: {
  children?: React.ReactNode;
  clearable?: boolean;
}) => <>{children}</>;
export const SelectContent = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
export const SelectItem = ({ children, item }: { children?: React.ReactNode; item?: unknown }) => (
  <>{children}</>
);
export const SelectValueText = ({ placeholder }: { placeholder?: string; children?: unknown }) => null;
export const SelectLabel = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
export const SelectItemText = ({ children }: { children?: React.ReactNode }) => <>{children}</>;

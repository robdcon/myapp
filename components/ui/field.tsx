'use client';

import * as React from 'react';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';

export interface FieldProps {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  errorText?: React.ReactNode;
  optionalText?: React.ReactNode;
  required?: boolean;
  children?: React.ReactNode;
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  function Field({ label, children, helperText, errorText, optionalText, required }, ref) {
    return (
      <FormControl ref={ref} fullWidth required={required} sx={{ mb: 2 }}>
        {label && (
          <FormLabel sx={{ mb: 0.75 }}>
            {label}
            {optionalText ? ` (${optionalText})` : null}
          </FormLabel>
        )}
        {children}
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
        {errorText && <FormHelperText error>{errorText}</FormHelperText>}
      </FormControl>
    );
  }
);

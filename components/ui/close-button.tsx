'use client';

import * as React from 'react';
import MuiIconButton, { type IconButtonProps } from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export interface CloseButtonProps extends IconButtonProps {}

export const CloseButton = React.forwardRef<HTMLButtonElement, CloseButtonProps>(
  function CloseButton(props, ref) {
    return (
      <MuiIconButton ref={ref} aria-label="Close" {...props}>
        {props.children || <CloseIcon />}
      </MuiIconButton>
    );
  }
);

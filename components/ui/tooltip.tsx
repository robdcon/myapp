'use client';

import * as React from 'react';
import MuiTooltip from '@mui/material/Tooltip';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  disabled?: boolean;
  [key: string]: unknown;
}

export function Tooltip({ content, children, disabled }: TooltipProps) {
  if (disabled) return children;
  return <MuiTooltip title={content}>{children}</MuiTooltip>;
}

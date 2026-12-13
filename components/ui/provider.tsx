'use client';

import CssBaseline from '@mui/material/CssBaseline';
import { CssVarsProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { appTheme } from '@/src/shared/ui/theme';
import type { ReactNode } from 'react';
import { Toaster } from './toaster';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <CssVarsProvider
        theme={appTheme}
        defaultMode="system"
        modeStorageKey="board-manager-color-scheme"
      >
        <CssBaseline />
        {children}
        <Toaster />
      </CssVarsProvider>
    </AppRouterCacheProvider>
  );
}

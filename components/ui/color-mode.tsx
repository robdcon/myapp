'use client';

import * as React from 'react';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

export type ColorMode = 'light' | 'dark';

export function useColorMode() {
  const { mode, setMode, systemMode } = useColorScheme();
  const colorMode: ColorMode =
    mode === 'system' ? (systemMode === 'dark' ? 'dark' : 'light') : (mode as ColorMode);

  return {
    colorMode,
    setColorMode: (nextMode: ColorMode) => setMode(nextMode),
    toggleColorMode: () =>
      setMode(colorMode === 'dark' ? 'light' : 'dark'),
  };
}

export function useColorModeValue<T>(light: T, dark: T) {
  const { colorMode } = useColorMode();
  return colorMode === 'dark' ? dark : light;
}

export function ColorModeIcon() {
  const { colorMode } = useColorMode();
  return colorMode === 'dark' ? <DarkModeIcon /> : <LightModeIcon />;
}

export function ColorModeButton() {
  const { toggleColorMode, colorMode } = useColorMode();
  return (
    <IconButton
      aria-label={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
      onClick={toggleColorMode}
    >
      <ColorModeIcon />
    </IconButton>
  );
}

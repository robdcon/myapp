import { extendTheme } from '@mui/material/styles';

export const appTheme = extendTheme({
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: '#219591',
          dark: '#145a58',
          light: '#94e7e5',
        },
        secondary: {
          main: '#27b2b5',
          dark: '#176b6d',
          light: '#9fe9eb',
        },
        success: {
          main: '#155b4a',
        },
        info: {
          main: '#1b786e',
        },
      },
    },
    dark: {
      palette: {
        primary: {
          main: '#27b2b5',
          dark: '#176b6d',
          light: '#9fe9eb',
        },
        secondary: {
          main: '#219591',
          dark: '#145a58',
          light: '#94e7e5',
        },
        success: {
          main: '#239c7e',
        },
        info: {
          main: '#29b4a6',
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});

'use client';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

export interface StickyFooterProps {
  children: React.ReactNode;
}

export function StickyFooter({ children }: Readonly<StickyFooterProps>) {
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        bgcolor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.06)',
        p: 4,
        zIndex: 10,
      }}
    >
      <Container maxWidth="lg">{children}</Container>
    </Box>
  );
}

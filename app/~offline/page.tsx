import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

// Precached and served by Serwist as the offline fallback for failed
// document navigations (see docs/adr/0001-pwa-conversion-mvp-scope.md).
// Data still won't load offline in this MVP, so this only covers the
// "no network at all" navigation case, not offline editing.
export default function OfflinePage() {
  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h4" component="h1" color="primary.dark" sx={{ mb: 2 }}>
          You&rsquo;re offline
        </Typography>
        <Typography color="text.secondary" variant="h6">
          This app needs a network connection to load your boards. Please reconnect and
          try again.
        </Typography>
      </Box>
    </Container>
  );
}

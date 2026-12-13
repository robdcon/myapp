import { auth0 } from '@/src/shared/lib/auth0';
import { DashboardShell } from '@/src/widgets/dashboard-shell';
import { BoardsDashboard } from './ui/BoardsDashboard';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export async function Home() {
  const session = await auth0.getSession();

  if (!session) {
    return (
      <Container maxWidth="sm" className="main" sx={{ py: 10 }}>
        <Box className="box" sx={{ textAlign: 'center' }}>
          <Chip
            label="Collaborative Board Manager"
            color="primary"
            sx={{ mb: 4, px: 1, borderRadius: 999 }}
          />
          <Typography variant="h3" component="h1" sx={{ mb: 4, color: 'primary.dark' }}>
            Organise Everything Together
          </Typography>
          <Typography
            color="text.secondary"
            variant="h6"
            sx={{ mb: 8, maxWidth: 380, mx: 'auto' }}
          >
            Create shared checklists, notice boards, and event boards. Check items off in
            real time — perfect for families, teams, and projects.
          </Typography>
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <Button
              component={Link}
              href="/auth/login?screen_hint=signup"
              size="large"
              sx={{ width: 200 }}
            >
              Sign up free
            </Button>
            <Button
              component={Link}
              href="/auth/login"
              variant="outlined"
              size="large"
              sx={{ width: 200 }}
            >
              Log in
            </Button>
          </Stack>
        </Box>
      </Container>
    );
  }

  return (
    <DashboardShell>
      <BoardsDashboard name={session.user.name} />
    </DashboardShell>
  );
}

import { auth0 } from '@/src/shared/lib/auth0';
import { DashboardShell } from '@/src/widgets/dashboard-shell';
import { BoardsDashboard } from './ui/BoardsDashboard';
import {
  Button,
  VStack,
  Box,
  Heading,
  Container,
  Text,
  Badge,
} from '@/components/ui/mui-compat';
import Link from 'next/link';

export async function Home() {
  const session = await auth0.getSession();

  if (!session) {
    return (
      <Container maxW="container.sm" centerContent py={20}>
        <Box textAlign="center">
          <Badge
            colorPalette="appPrimary"
            size="lg"
            mb={4}
            px={3}
            py={1}
            borderRadius="full"
          >
            Collaborative Board Manager
          </Badge>
          <Heading size="3xl" mb={4} color="appPrimary.700">
            Organise Everything Together
          </Heading>
          <Text color="gray.600" fontSize="lg" mb={8} maxW="380px" mx="auto">
            Create shared checklists, notice boards, and event boards. Check items off in
            real time — perfect for families, teams, and projects.
          </Text>
          <VStack gap={4}>
            <Button asChild colorPalette="appPrimary" size="lg" width="200px">
              <Link href="/auth/login?screen_hint=signup">Sign up free</Link>
            </Button>
            <Button
              asChild
              colorPalette="appPrimary"
              variant="outline"
              size="lg"
              width="200px"
            >
              <Link href="/auth/login">Log in</Link>
            </Button>
          </VStack>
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

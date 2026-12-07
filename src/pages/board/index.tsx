import { auth0 } from '@/src/shared/lib/auth0';
import { redirect } from 'next/navigation';
import { BoardViewer } from '@/src/widgets/board-viewer';
import { DashboardShell } from '@/src/widgets/dashboard-shell';

export async function BoardPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const session = await auth0.getSession();

  if (!session) {
    redirect('/api/auth/login');
  }

  const { id } = await params;

  return (
    <DashboardShell>
      <BoardViewer boardId={id} />
    </DashboardShell>
  );
}

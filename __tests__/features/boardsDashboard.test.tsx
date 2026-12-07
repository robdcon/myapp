import { MockedProvider } from '@apollo/client/testing/react';
import type { MockedResponse } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoardsDashboard } from '@/src/pages/home/ui/BoardsDashboard';
import { MY_BOARDS_QUERY, BoardType } from '@/src/entities/board';
import { GET_SHARED_BOARDS_QUERY } from '@/src/entities/board-share/api';
import { PermissionLevel } from '@/src/shared/types/board-share';
import { DashboardShell } from '@/src/widgets/dashboard-shell';
import { DialogCloseTrigger, DialogRoot } from '@/components/ui/dialog';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const ownedBoards = [
  {
    __typename: 'Board',
    id: '1',
    name: 'Groceries',
    board_type: BoardType.CHECKLIST,
    created_at: '2025-01-01',
  },
  {
    __typename: 'Board',
    id: '2',
    name: 'Meetings',
    board_type: BoardType.EVENTS,
    created_at: '2025-01-01',
  },
];
const sharedBoards = [
  {
    __typename: 'Board',
    id: '3',
    name: 'Shared groceries',
    board_type: BoardType.CHECKLIST,
    created_at: '2025-01-01',
    myPermission: PermissionLevel.VIEW,
    description: null,
    isShared: true,
  },
  {
    __typename: 'Board',
    id: '4',
    name: 'Team events',
    board_type: BoardType.EVENTS,
    created_at: '2025-01-01',
    myPermission: PermissionLevel.EDIT,
    description: null,
    isShared: true,
  },
];

function renderDashboard(
  mocks: ReadonlyArray<MockedResponse> = [
    { request: { query: MY_BOARDS_QUERY }, result: { data: { myBoards: ownedBoards } } },
    { request: { query: GET_SHARED_BOARDS_QUERY }, result: { data: { sharedBoards } } },
  ]
) {
  return render(
    <MockedProvider mocks={mocks}>
      <BoardsDashboard name="Alex" />
    </MockedProvider>
  );
}

describe('boards dashboard', () => {
  it('filters both lists by name and type and distinguishes no matches', async () => {
    const user = userEvent.setup();
    renderDashboard();
    expect(
      await screen.findByRole('link', { name: 'Open Groceries' })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('link', { name: 'View Shared groceries' })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search boards' }), {
      target: { value: 'gRoCeR' },
    });
    expect(screen.queryByRole('link', { name: 'Open Meetings' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Open Team events' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View Shared groceries' })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search boards' }), {
      target: { value: '' },
    });
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Board type' }));
    await user.click(screen.getByRole('option', { name: 'Events' }));
    expect(screen.getByRole('link', { name: 'Open Meetings' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Team events' })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Open Groceries' })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search boards' }), {
      target: { value: 'missing' },
    });
    expect(screen.getByText('No boards match your filters.')).toBeInTheDocument();
    expect(screen.getByText('No shared boards match your filters.')).toBeInTheDocument();
  });

  it('retains independent errors and empty states', async () => {
    renderDashboard([
      { request: { query: MY_BOARDS_QUERY }, error: new Error('Network failed') },
      {
        request: { query: GET_SHARED_BOARDS_QUERY },
        result: { data: { sharedBoards: [] } },
      },
    ]);
    expect(await screen.findByRole('alert')).toHaveTextContent('Network failed');
    expect(
      await screen.findByText('No boards have been shared with you yet.')
    ).toBeInTheDocument();
  });

  it('opens and cancels the create-board form', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole('button', { name: /create board/i }));
    const dialog = screen.getByRole('dialog', { name: 'Create new board' });
    expect(
      within(dialog).getByRole('textbox', { name: /board name/i })
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('offers mobile navigation and closes it after selecting a section', async () => {
    const user = userEvent.setup();
    render(
      <DashboardShell>
        <div>Content</div>
      </DashboardShell>
    );
    await user.click(
      screen.getByRole('button', { name: 'Open navigation', hidden: true })
    );
    const drawer = screen.getByRole('dialog');
    const link = within(drawer).getByRole('link', { name: 'Shared with me' });
    expect(link).toHaveAttribute('href', '/#shared-boards');
    await user.click(link);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes existing board action dialogs via their close control', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <DialogRoot open onOpenChange={onOpenChange}>
        <DialogCloseTrigger />
      </DialogRoot>
    );
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith({ open: false });
  });
});

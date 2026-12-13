import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateItemForm } from '@/src/features/create-item/ui/CreateItemForm';

const createItem = vi.hoisted(() => vi.fn());

vi.mock('@/src/features/create-item/api/create-item', () => ({
  useCreateItem: (_boardId: string, onSuccess?: () => void) => ({
    createItem: (input: unknown) => {
      createItem(input);
      onSuccess?.();
    },
    loading: false,
  }),
}));

describe('CreateItemForm', () => {
  beforeEach(() => {
    createItem.mockReset();
  });

  it('creates an item with its selected category and closes the MUI dialog', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <CreateItemForm
        boardId="board-1"
        categories={['Produce', 'Pantry']}
        defaultCategory="Produce"
        isOpen
        onClose={onClose}
      />
    );

    const dialog = screen.getByRole('dialog', { name: /add new item/i });
    await user.type(
      within(dialog).getByRole('textbox', { name: /item name/i }),
      'Apples'
    );
    await user.click(within(dialog).getByRole('combobox', { name: /category/i }));
    await user.click(screen.getByRole('option', { name: 'Pantry' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add Item' }));

    await waitFor(() =>
      expect(createItem).toHaveBeenCalledWith({
        name: 'Apples',
        details: '',
        category: 'Pantry',
      })
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('requires a non-empty item name before enabling submission', () => {
    render(
      <CreateItemForm boardId="board-1" categories={[]} isOpen onClose={() => {}} />
    );

    expect(screen.getByRole('button', { name: 'Add Item' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: /item name/i }), {
      target: { value: 'Tea' },
    });
    expect(screen.getByRole('button', { name: 'Add Item' })).toBeEnabled();
  });
});

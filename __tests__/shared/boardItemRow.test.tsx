import { render, screen } from '@testing-library/react';
import { BoardType } from '@/src/entities/board';
import { BoardItemRow } from '@/src/shared/ui/components/BoardItemRow/BoardItemRow';

it('renders a keyboard focus indicator without forwarding a React-only style prop', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(
      <BoardItemRow
        item={{
          id: '1',
          board_id: '1',
          name: 'Item',
          is_checked: false,
          created_at: '',
          updated_at: '',
        }}
        boardType={BoardType.CHECKLIST}
        onToggleCheck={() => {}}
        onEdit={() => {}}
      />
    );

    expect(consoleError.mock.calls.flat().join(' ')).not.toContain('_focusVisible');
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toHaveAttribute('_focusVisible');
    const rules = Array.from(document.styleSheets).flatMap((sheet) =>
      Array.from(sheet.cssRules)
    );
    expect(
      rules.some(
        (rule) =>
          rule.cssText.includes(':focus-visible') &&
          rule.cssText.includes('outline: 2px solid') &&
          Array.from(checkbox.classList).some((name) =>
            rule.cssText.includes(`.${name}:focus-visible`)
          )
      )
    ).toBe(true);
  } finally {
    consoleError.mockRestore();
  }
});

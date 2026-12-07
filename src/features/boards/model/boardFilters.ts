import { BoardType } from '@/src/entities/board';

export interface BoardFilters {
  search: string;
  type: BoardType | 'all';
}

export function matchesBoardFilters(
  board: { name: string; board_type: string },
  filters: BoardFilters
) {
  const search = filters.search.trim().toLocaleLowerCase();
  return (
    (!search || board.name.toLocaleLowerCase().includes(search)) &&
    (filters.type === 'all' || board.board_type === filters.type)
  );
}

export function boardTypeLabel(type: string) {
  switch (type) {
    case BoardType.CHECKLIST:
      return 'Checklist';
    case BoardType.NOTICE_BOARD:
      return 'Notice board';
    case BoardType.EVENTS:
      return 'Events';
    default:
      return type.replaceAll('_', ' ');
  }
}

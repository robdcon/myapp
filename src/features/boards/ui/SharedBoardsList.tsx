'use client';

import { useQuery } from '@apollo/client/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { GET_SHARED_BOARDS_QUERY } from '@/src/entities/board-share/api';
import { PermissionLevel } from '@/src/shared/types/board-share';
import { matchesBoardFilters, type BoardFilters } from '../model/boardFilters';
import { BoardCard } from './BoardCard';

interface SharedBoard {
  id: string;
  name: string;
  board_type: string;
  myPermission: PermissionLevel | null;
  created_at: string;
}

interface SharedBoardsData {
  sharedBoards: SharedBoard[];
}

export function SharedBoardsList({ filters }: { filters: BoardFilters }) {
  const { loading, error, data } = useQuery<SharedBoardsData>(GET_SHARED_BOARDS_QUERY);

  if (loading) return <CircularProgress aria-label="Loading shared boards" size={28} />;
  if (error)
    return <Alert severity="error">Error loading shared boards: {error.message}</Alert>;
  if (!data) return <Alert severity="error">Shared board data is unavailable.</Alert>;

  const boards = data.sharedBoards.filter((board) => matchesBoardFilters(board, filters));
  if (data.sharedBoards.length === 0) {
    return (
      <Typography color="text.secondary">
        No boards have been shared with you yet.
      </Typography>
    );
  }
  if (boards.length === 0) {
    return (
      <Typography color="text.secondary">No shared boards match your filters.</Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
        gap: 2,
      }}
    >
      {boards.map((board) => (
        <BoardCard
          key={board.id}
          id={board.id}
          name={board.name}
          boardType={board.board_type}
          createdAt={board.created_at}
          shared
          permission={board.myPermission}
        />
      ))}
    </Box>
  );
}

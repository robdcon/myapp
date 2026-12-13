'use client';

import { useQuery } from '@apollo/client/react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { MY_BOARDS_QUERY } from '../../api/queries';
import type { MyBoardsData } from '../../model/types';
import { matchesBoardFilters, type BoardFilters } from '../../model/boardFilters';
import { BoardCard } from '../BoardCard';

export default function BoardList({ filters }: { filters: BoardFilters }) {
  const { loading, error, data } = useQuery<MyBoardsData>(MY_BOARDS_QUERY);

  if (loading) return <CircularProgress aria-label="Loading your boards" size={28} />;
  if (error) return <Alert severity="error">Error loading boards: {error.message}</Alert>;
  if (!data) return <Alert severity="error">Board data is unavailable.</Alert>;

  const boards = data.myBoards.filter((board) => matchesBoardFilters(board, filters));
  if (data.myBoards.length === 0) {
    return (
      <Typography color="text.secondary">
        No boards yet. Create your first board to get started.
      </Typography>
    );
  }
  if (boards.length === 0) {
    return <Typography color="text.secondary">No boards match your filters.</Typography>;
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
        />
      ))}
    </Box>
  );
}

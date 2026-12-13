'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import { BoardType } from '@/src/entities/board';
import {
  BoardList,
  CreateBoardButton,
  SharedBoardsList,
  type BoardFilters,
} from '@/src/features/boards';
import { PageHeader } from '@/src/shared/ui';

export function BoardsDashboard({ name }: { name?: string | null }) {
  const router = useRouter();
  const [filters, setFilters] = useState<BoardFilters>({ search: '', type: 'all' });

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      <PageHeader
        title="Your workspace"
        description={
          name
            ? `Welcome back, ${name}. Find and manage your boards here.`
            : 'Find and manage your boards here.'
        }
        actions={
          <CreateBoardButton onBoardCreated={(id) => router.push(`/boards/${id}`)} />
        }
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 5, maxWidth: 720 }}
      >
        <TextField
          label="Search boards"
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl size="small" sx={{ minWidth: { sm: 190 } }}>
          <InputLabel id="board-type-filter-label">Board type</InputLabel>
          <Select<BoardFilters['type']>
            labelId="board-type-filter-label"
            label="Board type"
            value={filters.type}
            onChange={(event) => {
              setFilters((current) => ({ ...current, type: event.target.value }));
            }}
          >
            <MenuItem value="all">All types</MenuItem>
            <MenuItem value={BoardType.CHECKLIST}>Checklist</MenuItem>
            <MenuItem value={BoardType.NOTICE_BOARD}>Notice board</MenuItem>
            <MenuItem value={BoardType.EVENTS}>Events</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Stack spacing={6}>
        <Box
          component="section"
          id="my-boards"
          aria-labelledby="my-boards-heading"
          sx={{ scrollMarginTop: 88 }}
        >
          <Typography
            id="my-boards-heading"
            component="h2"
            variant="h5"
            sx={{ mb: 2, fontWeight: 700 }}
          >
            My boards
          </Typography>
          <BoardList filters={filters} />
        </Box>
        <Box
          component="section"
          id="shared-boards"
          aria-labelledby="shared-boards-heading"
          sx={{ scrollMarginTop: 88 }}
        >
          <Typography
            id="shared-boards-heading"
            component="h2"
            variant="h5"
            sx={{ mb: 2, fontWeight: 700 }}
          >
            Shared with me
          </Typography>
          <SharedBoardsList filters={filters} />
        </Box>
      </Stack>
    </Container>
  );
}

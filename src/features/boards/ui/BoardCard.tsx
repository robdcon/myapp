import Link from 'next/link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { boardTypeLabel } from '../model/boardFilters';
import { PermissionLevel } from '@/src/shared/types/board-share';

interface BoardCardProps {
  id: string;
  name: string;
  boardType: string;
  createdAt: string;
  shared?: boolean;
  permission?: PermissionLevel | null;
}

export function BoardCard({
  id,
  name,
  boardType,
  createdAt,
  shared = false,
  permission,
}: BoardCardProps) {
  const permissionLabel =
    permission === PermissionLevel.ADMIN
      ? 'Admin'
      : permission === PermissionLevel.EDIT
        ? 'Can edit'
        : 'Can view';

  return (
    <Card
      variant="outlined"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        borderColor: 'divider',
        borderTop: 3,
        borderTopColor: shared ? 'secondary.main' : 'primary.main',
        transition: 'box-shadow 180ms ease, transform 180ms ease',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ flex: 1 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Chip
              label={boardTypeLabel(boardType)}
              size="small"
              color="primary"
              variant="outlined"
            />
            {shared && <Chip label={permissionLabel} size="small" variant="outlined" />}
          </Stack>
          <Typography
            component="h3"
            variant="h6"
            sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
          >
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {shared ? 'Shared' : 'Created'}: {new Date(createdAt).toLocaleDateString()}
          </Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          component={Link}
          href={`/boards/${id}`}
          endIcon={<ArrowForwardIcon />}
          aria-label={`${shared && permission !== PermissionLevel.EDIT && permission !== PermissionLevel.ADMIN ? 'View' : 'Open'} ${name}`}
        >
          {shared &&
          permission !== PermissionLevel.EDIT &&
          permission !== PermissionLevel.ADMIN
            ? 'View board'
            : 'Open board'}
        </Button>
        <Box sx={{ flexGrow: 1 }} />
      </CardActions>
    </Card>
  );
}

'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

interface CalendarConnectionStatusProps {
  boardId: string;
  isConnected: boolean;
  calendarName?: string | null;
  lastSyncAt?: string | null;
  syncRangeDays?: number;
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
  isSyncing?: boolean;
}

export function CalendarConnectionStatus({
  boardId,
  isConnected,
  calendarName,
  lastSyncAt,
  syncRangeDays = 14,
  onConnect,
  onDisconnect,
  onSync,
  isSyncing = false,
}: Readonly<CalendarConnectionStatusProps>) {
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const handleDisconnect = () => {
    setIsDisconnecting(true);
    // Call onDisconnect (synchronous handler)
    onDisconnect();
    // Reset after a delay (parent component handles the actual mutation)
    setTimeout(() => setIsDisconnecting(false), 1000);
  };

  const formatLastSync = (timestamp: string | null | undefined) => {
    if (!timestamp) return 'Never';

    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString();
  };

  if (!isConnected) {
    return (
      <Card
        variant="outlined"
        sx={{
          bgcolor: 'action.hover',
          borderColor: 'info.light',
          borderWidth: 2,
          p: 3,
          mb: 3,
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box component="span" sx={{ fontSize: '2rem' }}>
              📅
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                Connect Google Calendar
              </Typography>
              <Typography color="text.secondary">
                Sync events from your Google Calendar to this board automatically
              </Typography>
            </Box>
          </Stack>

          <Button
            color="info"
            size="large"
            onClick={onConnect}
            sx={{ alignSelf: 'flex-start' }}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Connect Calendar
          </Button>
        </Stack>
      </Card>
    );
  }

  return (
    <Card
      variant="outlined"
      sx={{
        bgcolor: 'action.hover',
        borderColor: 'success.light',
        borderWidth: 2,
        p: 3,
        mb: 3,
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box component="span" sx={{ fontSize: '2rem' }}>
              ✅
            </Box>
            <Box>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                Calendar Connected
              </Typography>
              <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
                {calendarName || 'Google Calendar'}
              </Typography>
            </Box>
          </Stack>

          <Chip label="Active" color="success" />
        </Stack>

        <Stack direction="row" spacing={6} sx={{ flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Last Synced
            </Typography>
            <Typography sx={{ fontWeight: 500 }}>{formatLastSync(lastSyncAt)}</Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Sync Range
            </Typography>
            <Typography sx={{ fontWeight: 500 }}>Next {syncRangeDays} days</Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button color="info" onClick={onSync} disabled={isSyncing}>
            {isSyncing ? (
              <>
                <CircularProgress size={18} sx={{ mr: 1 }} />
                Syncing...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Sync Now
              </>
            )}
          </Button>

          <Button
            variant="outlined"
            color="error"
            onClick={handleDisconnect}
            disabled={isDisconnecting || isSyncing}
          >
            {isDisconnecting ? (
              <>
                <CircularProgress size={18} sx={{ mr: 1 }} />
                Disconnecting...
              </>
            ) : (
              'Disconnect'
            )}
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

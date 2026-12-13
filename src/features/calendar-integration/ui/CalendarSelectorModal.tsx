'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
} from '@/components/ui/dialog';
import { toaster } from '@/components/ui/toaster';
import {
  AVAILABLE_CALENDARS_QUERY,
  SELECT_CALENDAR_MUTATION,
} from '@/src/entities/board';

interface GoogleCalendar {
  id: string;
  name: string;
  description?: string | null;
  primary: boolean;
}

interface AvailableCalendarsData {
  availableCalendars: GoogleCalendar[];
}

interface CalendarSelectorModalProps {
  boardId: string;
  open: boolean;
  onClose: () => void;
  onCalendarSelected: () => void;
}

export function CalendarSelectorModal({
  boardId,
  open,
  onClose,
  onCalendarSelected,
}: CalendarSelectorModalProps) {
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('');

  // Query available calendars
  const { data, loading, error } = useQuery<AvailableCalendarsData>(
    AVAILABLE_CALENDARS_QUERY,
    {
      variables: { boardId },
      skip: !open, // Only fetch when modal is open
    }
  );

  // Mutation to select calendar
  const [selectCalendar, { loading: selecting }] = useMutation(SELECT_CALENDAR_MUTATION, {
    onCompleted: () => {
      toaster.create({
        title: 'Calendar Connected',
        description: 'Syncing events from your Google Calendar...',
        type: 'success',
        duration: 3000,
      });
      onCalendarSelected();
      onClose();
    },
    onError: (err) => {
      toaster.create({
        title: 'Selection Failed',
        description: err.message || 'Failed to select calendar',
        type: 'error',
        duration: 7000,
      });
    },
  });

  const handleSelect = () => {
    if (!selectedCalendarId) {
      toaster.create({
        title: 'No Calendar Selected',
        description: 'Please select a calendar to continue',
        type: 'warning',
        duration: 5000,
      });
      return;
    }

    const calendar = data?.availableCalendars.find((c) => c.id === selectedCalendarId);
    if (!calendar) return;

    selectCalendar({
      variables: {
        boardId,
        calendarId: calendar.id,
        calendarName: calendar.name,
      },
    });
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => !selecting && onClose()} size="lg">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Google Calendar</DialogTitle>
          <DialogCloseTrigger />
        </DialogHeader>

        <DialogBody>
          {loading && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress color="info" size={40} />
              <Typography sx={{ mt: 4 }} color="text.secondary">
                Loading your calendars...
              </Typography>
            </Box>
          )}

          {error && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography color="error">Failed to load calendars</Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
                {error.message}
              </Typography>
            </Box>
          )}

          {data && data.availableCalendars.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography color="text.secondary">
                No calendars found in your Google account
              </Typography>
            </Box>
          )}

          {data && data.availableCalendars.length > 0 && (
            <Stack spacing={3}>
              <Typography color="text.secondary" variant="body2">
                Choose which calendar you'd like to sync with this Events board:
              </Typography>

              <Stack spacing={1}>
                {data.availableCalendars.map((calendar) => (
                  <Box
                    key={calendar.id}
                    component="button"
                    type="button"
                    aria-pressed={selectedCalendarId === calendar.id}
                    sx={{
                      width: '100%',
                      p: 1.5,
                      border: 2,
                      borderRadius: 1,
                      borderColor:
                        selectedCalendarId === calendar.id ? 'info.main' : 'divider',
                      bgcolor:
                        selectedCalendarId === calendar.id
                          ? 'action.selected'
                          : 'background.paper',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      '&:hover': { borderColor: 'info.light', bgcolor: 'action.hover' },
                    }}
                    onClick={() => setSelectedCalendarId(calendar.id)}
                  >
                    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                      <Stack sx={{ alignItems: 'flex-start' }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          {selectedCalendarId === calendar.id && (
                            <Typography color="info" aria-hidden="true">
                              ✓
                            </Typography>
                          )}
                          <Typography variant="subtitle1">{calendar.name}</Typography>
                          {calendar.primary && (
                            <Chip label="PRIMARY" color="info" size="small" />
                          )}
                        </Stack>
                        {calendar.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ ml: selectedCalendarId === calendar.id ? 6 : 0 }}
                          >
                            {calendar.description}
                          </Typography>
                        )}
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Stack>
          )}
        </DialogBody>

        <DialogFooter>
          <Button variant="outlined" onClick={onClose} disabled={selecting}>
            Cancel
          </Button>
          <Button
            color="info"
            onClick={handleSelect}
            disabled={!selectedCalendarId || selecting}
            loading={selecting}
          >
            {selecting ? 'Selecting...' : 'Select Calendar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}

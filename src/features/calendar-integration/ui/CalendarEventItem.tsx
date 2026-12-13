'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { Item } from '@/src/entities/item';

export interface CalendarEventItemProps {
  item: Item;
  onEdit: (itemId: string) => void;
  onDelete?: (itemId: string) => void;
}

/**
 * Special renderer for calendar event items
 * Shows event details with enhanced styling and calendar link
 */
export const CalendarEventItem = React.memo(function CalendarEventItem({
  item,
  onEdit,
  onDelete,
}: Readonly<CalendarEventItemProps>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [showDescription, setShowDescription] = React.useState(false);

  // Debug logging to see what data we're getting
  React.useEffect(() => {
    if (item.google_event_id) {
      console.log('CalendarEventItem data:', {
        id: item.id,
        name: item.name,
        event_start_time: item.event_start_time,
        event_end_time: item.event_end_time,
        event_start_type: typeof item.event_start_time,
        event_end_type: typeof item.event_end_time,
      });
    }
  }, [item]);

  const handleEditClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(item.id);
    },
    [onEdit, item.id]
  );

  const handleDeleteClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  }, []);

  const handleConfirmDelete = React.useCallback(() => {
    if (onDelete) {
      onDelete(item.id);
    }
  }, [onDelete, item.id]);

  const formatEventDate = (
    start: string | null | undefined,
    end: string | null | undefined
  ) => {
    if (!start) return null;

    // Try to parse the date - handle ISO strings, Unix timestamps, or timestamp strings
    let startDate: Date;
    try {
      // Check if it's a numeric timestamp (as string)
      if (/^\d+$/.test(start)) {
        // It's a Unix timestamp in milliseconds as a string
        startDate = new Date(parseInt(start, 10));
      } else {
        // Try parsing as ISO string or other date format
        startDate = new Date(start);
      }

      // Check if date is valid
      if (isNaN(startDate.getTime())) {
        console.error('Invalid start date:', start);
        return '📅 Invalid date';
      }
    } catch (error) {
      console.error('Error parsing start date:', start, error);
      return '📅 Invalid date';
    }

    let endDate: Date | null = null;
    if (end) {
      try {
        // Check if it's a numeric timestamp (as string)
        if (/^\d+$/.test(end)) {
          endDate = new Date(parseInt(end, 10));
        } else {
          endDate = new Date(end);
        }

        if (isNaN(endDate.getTime())) {
          console.error('Invalid end date:', end);
          endDate = null;
        }
      } catch (error) {
        console.error('Error parsing end date:', end, error);
        endDate = null;
      }
    }

    const dateOptions: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    };

    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };

    const dateStr = startDate.toLocaleDateString('en-US', dateOptions);

    // Check if it's an all-day event (no time component or midnight times)
    const startHours = startDate.getUTCHours();
    const startMinutes = startDate.getUTCMinutes();
    const isAllDay =
      startHours === 0 &&
      startMinutes === 0 &&
      (!endDate || (endDate.getUTCHours() === 0 && endDate.getUTCMinutes() === 0));

    if (isAllDay) {
      return `📅 ${dateStr}`;
    }

    const startTime = startDate.toLocaleTimeString('en-US', timeOptions);
    if (endDate) {
      const endTime = endDate.toLocaleTimeString('en-US', timeOptions);
      return `📅 ${dateStr} • ${startTime} - ${endTime}`;
    }

    return `📅 ${dateStr} • ${startTime}`;
  };

  const eventDate = formatEventDate(item.event_start_time, item.event_end_time);
  const hasDescription =
    item.event_description && item.event_description.trim().length > 0;

  return (
    <>
      <Box
        className="event-item-row"
        sx={{
          p: 2,
          bgcolor: 'action.hover',
          borderLeft: 4,
          borderColor: 'secondary.main',
          '&:hover': { bgcolor: 'action.selected' },
          transition: 'all 0.2s ease',
          position: 'relative',
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <Stack spacing={2} sx={{ alignItems: 'flex-start', flex: 1 }}>
            {/* Event Title */}
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Chip label="Event" color="secondary" size="small" />
              <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>
            </Stack>

            {/* Event Date/Time */}
            {eventDate && (
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {eventDate}
              </Typography>
            )}

            {/* Event Location (stored in details) */}
            {item.details && (
              <Stack direction="row" spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  📍 {item.details}
                </Typography>
              </Stack>
            )}

            {/* Event Description Toggle */}
            {hasDescription && (
              <Box>
                <Button
                  size="small"
                  variant="text"
                  color="secondary"
                  onClick={() => setShowDescription(!showDescription)}
                >
                  {showDescription ? 'Hide' : 'Show'} Description
                </Button>
                {showDescription && (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 2,
                      p: 2,
                      bgcolor: 'background.paper',
                      borderRadius: 1,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {item.event_description}
                  </Typography>
                )}
              </Box>
            )}

            {/* View in Google Calendar Link */}
            {item.google_calendar_link && (
              <Box>
                <a
                  href={item.google_calendar_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="small" color="info" variant="outlined">
                    View in Google Calendar →
                  </Button>
                </a>
              </Box>
            )}
          </Stack>

          {/* Action Buttons */}
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={handleEditClick}
              data-edit-button
            >
              Edit
            </Button>
            {onDelete && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={handleDeleteClick}
                data-delete-button
              >
                Delete
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Event Item"
        message={`Are you sure you want to delete "${item.name}"? This will remove it from the board but not from your Google Calendar.`}
        confirmColor="error"
      />
    </>
  );
});

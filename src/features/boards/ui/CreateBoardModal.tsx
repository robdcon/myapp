'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { toaster } from '@/components/ui/toaster';
import { CREATE_BOARD_MUTATION, MY_BOARDS_QUERY, BoardType } from '@/src/entities/board';
import { SHARE_BOARD_MUTATION } from '@/src/entities/board-share';

interface CreateBoardModalProps {
  open: boolean;
  onClose: () => void;
  onBoardCreated?: (boardId: string) => void;
}

const boardTypes = [
  { label: 'Checklist', value: BoardType.CHECKLIST },
  { label: 'Notice board', value: BoardType.NOTICE_BOARD },
  { label: 'Events', value: BoardType.EVENTS },
];

export function CreateBoardModal({
  open,
  onClose,
  onBoardCreated,
}: CreateBoardModalProps) {
  const [boardName, setBoardName] = useState('');
  const [boardType, setBoardType] = useState<string[]>([BoardType.NOTICE_BOARD]);
  const [description, setDescription] = useState('');
  const [shareWithEmail, setShareWithEmail] = useState('');

  const [createBoard, { loading: creating }] = useMutation(CREATE_BOARD_MUTATION, {
    refetchQueries: [{ query: MY_BOARDS_QUERY }],
    onCompleted: async (data) => {
      const newBoardId = (data as { createBoard: { id: string } }).createBoard.id;

      // If user entered an email, share the board
      if (shareWithEmail.trim()) {
        try {
          await shareBoard({
            variables: {
              boardId: newBoardId,
              email: shareWithEmail.trim(),
              permission: 'EDIT', // Default to EDIT permission
            },
          });
          toaster.create({
            title: 'Board Created & Shared',
            description: `"${boardName}" has been created and shared with ${shareWithEmail}`,
            type: 'success',
            duration: 5000,
          });
        } catch (error) {
          toaster.create({
            title: 'Board Created',
            description: `"${boardName}" was created, but failed to share: ${error instanceof Error ? error.message : 'Unknown error'}`,
            type: 'warning',
            duration: 7000,
          });
        }
      } else {
        toaster.create({
          title: 'Board Created',
          description: `"${boardName}" has been created successfully`,
          type: 'success',
          duration: 5000,
        });
      }

      handleClose();
      if (onBoardCreated) {
        onBoardCreated(newBoardId);
      }
    },
    onError: (error) => {
      toaster.create({
        title: 'Failed to Create Board',
        description: error.message,
        type: 'error',
        duration: 7000,
      });
    },
  });

  const [shareBoard, { loading: sharing }] = useMutation(SHARE_BOARD_MUTATION);

  const handleClose = () => {
    setBoardName('');
    setBoardType([BoardType.NOTICE_BOARD]);
    setDescription('');
    setShareWithEmail('');
    onClose();
  };

  const handleSubmit = () => {
    if (!boardName.trim()) {
      toaster.create({
        title: 'Board Name Required',
        description: 'Please enter a name for your board',
        type: 'warning',
        duration: 5000,
      });
      return;
    }

    createBoard({
      variables: {
        name: boardName.trim(),
        board_type: boardType[0],
        description: description.trim() || null,
      },
    });
  };

  const isLoading = creating || sharing;

  return (
    <Dialog
      open={open}
      onClose={() => !isLoading && handleClose()}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>Create new board</DialogTitle>
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Board name"
              placeholder="Enter board name"
              value={boardName}
              onChange={(event) => setBoardName(event.target.value)}
              disabled={isLoading}
              required
              autoFocus
              fullWidth
            />
            <TextField
              select
              label="Board type"
              value={boardType[0]}
              onChange={(event) => setBoardType([event.target.value])}
              disabled={isLoading}
              required
              fullWidth
            >
              {boardTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Description (optional)"
              placeholder="Enter a brief description for your board"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isLoading}
              multiline
              rows={3}
              fullWidth
            />
            <TextField
              type="email"
              label="Share with user (optional)"
              placeholder="Enter email address to share with"
              value={shareWithEmail}
              onChange={(event) => setShareWithEmail(event.target.value)}
              disabled={isLoading}
              helperText="The user will receive edit permission on the new board."
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={isLoading}>
            Create board
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

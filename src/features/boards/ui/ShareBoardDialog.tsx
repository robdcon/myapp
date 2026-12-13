'use client';

import { useState, type KeyboardEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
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
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useQuery, useMutation } from '@apollo/client/react';
import {
  GET_BOARD_SHARES_QUERY,
  SHARE_BOARD_MUTATION,
  UPDATE_BOARD_SHARE_MUTATION,
  REMOVE_BOARD_SHARE_MUTATION,
} from '@/src/entities/board-share/api';
import { PermissionLevel, BoardShare } from '@/src/shared/types/board-share';

interface ShareBoardDialogProps {
  open: boolean;
  onClose: () => void;
  boardId: string;
  boardName: string;
}

const permissionItems = [
  { label: 'Can view', value: PermissionLevel.VIEW },
  { label: 'Can edit', value: PermissionLevel.EDIT },
  { label: 'Admin', value: PermissionLevel.ADMIN },
];

interface BoardSharesData {
  boardShares: BoardShare[];
}

export function ShareBoardDialog({
  open,
  onClose,
  boardId,
  boardName,
}: ShareBoardDialogProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<string>(PermissionLevel.EDIT);
  const [error, setError] = useState('');
  const [shareToRemove, setShareToRemove] = useState<string | null>(null);

  const { data, loading, refetch } = useQuery<BoardSharesData>(GET_BOARD_SHARES_QUERY, {
    variables: { boardId },
    skip: !open,
  });

  const [shareBoard, { loading: sharing }] = useMutation(SHARE_BOARD_MUTATION, {
    onCompleted: () => {
      setEmail('');
      setError('');
      refetch();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const [updateShare, { loading: updating }] = useMutation(UPDATE_BOARD_SHARE_MUTATION, {
    onCompleted: () => {
      refetch();
    },
  });

  const [removeShare, { loading: removing }] = useMutation(REMOVE_BOARD_SHARE_MUTATION, {
    onCompleted: () => {
      refetch();
    },
  });

  const handleShare = async () => {
    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    try {
      await shareBoard({
        variables: {
          boardId,
          email: email.trim(),
          permission: permission as PermissionLevel,
        },
      });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while sharing the board.');
      }
    }
  };

  const handleUpdatePermission = async (
    shareId: string,
    newPermission: PermissionLevel
  ) => {
    await updateShare({
      variables: {
        shareId,
        permission: newPermission,
      },
    });
  };

  const handleRemoveShare = (shareId: string) => {
    setShareToRemove(shareId);
  };

  const handleConfirmRemoveShare = async () => {
    if (shareToRemove) {
      await removeShare({
        variables: { shareId: shareToRemove },
      });
      setShareToRemove(null);
    }
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => !e.open && onClose()} size="lg">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share "{boardName}"</DialogTitle>
          <DialogCloseTrigger />
        </DialogHeader>

        <DialogBody>
          <Stack spacing={6}>
            {/* Share Form */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 2 }}>
                Invite someone to collaborate
              </Typography>
              <Stack spacing={3}>
                <TextField
                  type="email"
                  label="Email address"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') {
                      handleShare();
                    }
                  }}
                />

                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  <TextField
                    select
                    label="Permission"
                    value={permission}
                    onChange={(event) => setPermission(event.target.value)}
                    size="small"
                    fullWidth
                  >
                    {permissionItems.map((item) => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    onClick={handleShare}
                    disabled={sharing || !email.trim()}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {sharing ? <CircularProgress size={18} color="inherit" /> : 'Share'}
                  </Button>
                </Stack>

                {error && (
                  <Typography color="error" variant="body2">
                    {error}
                  </Typography>
                )}
              </Stack>
            </Box>

            {/* Current Shares */}
            <Box>
              <Typography variant="body2" sx={{ mb: 3, fontWeight: 500 }}>
                People with access
              </Typography>

              {loading ? (
                <Stack direction="row" sx={{ justifyContent: 'center', py: 4 }}>
                  <CircularProgress size={18} />
                </Stack>
              ) : (
                <Stack spacing={2}>
                  {data?.boardShares?.length === 0 ? (
                    <Typography
                      color="text.secondary"
                      variant="body2"
                      align="center"
                      sx={{ py: 4 }}
                    >
                      No one else has access yet
                    </Typography>
                  ) : (
                    data?.boardShares?.map((share: BoardShare) => (
                      <Stack
                        key={share.id}
                        direction="row"
                        sx={{
                          p: 1.5,
                          bgcolor: 'action.hover',
                          borderRadius: 1,
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 500 }} variant="body2">
                            {share.shared_with_user_name || share.shared_with_user_email}
                          </Typography>
                          {share.shared_with_user_name && (
                            <Typography variant="caption" color="text.secondary">
                              {share.shared_with_user_email}
                            </Typography>
                          )}
                        </Box>

                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <TextField
                            select
                            label={`Permission for ${share.shared_with_user_name || share.shared_with_user_email}`}
                            value={share.permission_level}
                            onChange={(event) =>
                              handleUpdatePermission(
                                share.id,
                                event.target.value as PermissionLevel
                              )
                            }
                            disabled={updating}
                            size="small"
                            sx={{ minWidth: 140 }}
                          >
                            {permissionItems.map((item) => (
                              <MenuItem key={item.value} value={item.value}>
                                {item.label}
                              </MenuItem>
                            ))}
                          </TextField>

                          <Button
                            aria-label={`Remove access for ${share.shared_with_user_name || share.shared_with_user_email}`}
                            size="small"
                            color="error"
                            onClick={() => handleRemoveShare(share.id)}
                            disabled={removing}
                            sx={{ minWidth: 32, px: 1 }}
                          >
                            <span aria-hidden="true">✕</span>
                          </Button>
                        </Stack>
                      </Stack>
                    ))
                  )}
                </Stack>
              )}
            </Box>

            {/* Permission Descriptions */}
            <Box sx={{ bgcolor: 'action.hover', p: 1.5, borderRadius: 1 }}>
              <Typography
                variant="caption"
                sx={{ display: 'block', mb: 1, fontWeight: 500 }}
              >
                Permission levels:
              </Typography>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Chip label="VIEW" size="small" />
                  <Typography variant="caption">
                    Can only view the board and items (read-only)
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Chip label="EDIT" size="small" color="info" />
                  <Typography variant="caption">
                    Can view, create, update, and delete items
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Chip label="ADMIN" size="small" color="secondary" />
                  <Typography variant="caption">
                    Can do everything including sharing the board
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </DialogBody>

        <DialogFooter>
          <Button variant="outlined" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>

      <ConfirmDialog
        open={shareToRemove !== null}
        onClose={() => setShareToRemove(null)}
        onConfirm={handleConfirmRemoveShare}
        title="Remove Access"
        message="Are you sure you want to remove this person's access to the board?"
        confirmText="Remove"
        cancelText="Cancel"
        confirmColor="error"
      />
    </DialogRoot>
  );
}

'use client';

import { useState } from 'react';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import { CreateBoardModal } from './CreateBoardModal';

interface CreateBoardButtonProps {
  onBoardCreated?: (boardId: string) => void;
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function CreateBoardButton({
  onBoardCreated,
  variant = 'solid',
  size = 'md',
}: CreateBoardButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Button
        variant={
          variant === 'outline' ? 'outlined' : variant === 'ghost' ? 'text' : 'contained'
        }
        size={size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'medium'}
        startIcon={<AddIcon />}
        onClick={() => setIsModalOpen(true)}
      >
        Create board
      </Button>

      <CreateBoardModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBoardCreated={onBoardCreated}
      />
    </>
  );
}

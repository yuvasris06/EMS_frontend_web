import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import React from 'react';

export interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

/**
 * Reusable confirmation dialog component
 * Replaces window.confirm for better UX
 */
export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'warning',
}) => {
  const getConfirmColor = () => {
    switch (variant) {
      case 'danger':
        return '#DC2626';
      case 'warning':
        return '#F59E0B';
      case 'info':
        return '#1A165B';
      default:
        return '#1A165B';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ pb: 1, fontWeight: 600 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 14, color: '#6B7280' }}>
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 2.5, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onCancel}
          variant='outlined'
          sx={{
            textTransform: 'none',
            borderColor: '#D1D5DB',
            color: '#374151',
            '&:hover': {
              borderColor: '#9CA3AF',
              backgroundColor: '#F9FAFB',
            },
          }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={onConfirm}
          variant='contained'
          sx={{
            textTransform: 'none',
            backgroundColor: getConfirmColor(),
            '&:hover': {
              backgroundColor: variant === 'danger' ? '#B91C1C' : '#130F3B',
            },
          }}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

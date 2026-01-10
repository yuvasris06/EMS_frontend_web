import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Divider,
} from '@mui/material';
import React from 'react';

interface Note {
  id: string;
  date: string;
  title: string;
  description: string;
}

interface ViewNoteModalProps {
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  note: Note | null;
}

const ViewNoteModal: React.FC<ViewNoteModalProps> = ({
  open,
  onClose,
  onEdit,
  onDelete,
  note,
}) => {
  if (!note) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          py: 1.5,
        }}
      >
        <Typography sx={{ fontSize: 18, fontWeight: 600 }}>
          View Note
        </Typography>
        <IconButton
          size='small'
          onClick={onClose}
          sx={{
            color: '#fff',
            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
          }}
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                display: 'block',
                mb: 0.5,
              }}
            >
              Date
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                color: '#111827',
                fontWeight: 500,
              }}
            >
              {note.date}
            </Typography>
          </Box>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                display: 'block',
                mb: 0.5,
              }}
            >
              Title
            </Typography>
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 600,
                color: '#111827',
              }}
            >
              {note.title}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                display: 'block',
                mb: 0.5,
              }}
            >
              Description
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                color: '#6B7280',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
              }}
            >
              {note.description || 'No description'}
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            mt: 3,
            pt: 2,
            borderTop: '1px solid #E5E7EB',
          }}
        >
          <Button
            variant='outlined'
            startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
            onClick={onDelete}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              color: '#DC2626',
              borderColor: '#DC2626',
              '&:hover': {
                borderColor: '#B91C1C',
                backgroundColor: '#FEE2E2',
              },
            }}
          >
            Delete
          </Button>
          <Button
            variant='contained'
            startIcon={<EditIcon sx={{ fontSize: 16 }} />}
            onClick={onEdit}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              backgroundColor: '#1A165B',
              '&:hover': { backgroundColor: '#130F3B' },
            }}
          >
            Edit
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ViewNoteModal;

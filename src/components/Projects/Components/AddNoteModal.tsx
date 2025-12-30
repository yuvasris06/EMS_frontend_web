import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

interface AddNoteModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (title: string, description: string) => void;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({
  open,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) {
      return;
    }
    onAdd(title, description);
    setTitle('');
    setDescription('');
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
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
          Add Notes
        </Typography>
        <IconButton
          size='small'
          onClick={handleClose}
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
              variant='body2'
              sx={{
                fontSize: 14,
                fontWeight: 500,
                color: '#111827',
                mb: 1,
                mt: 2,
              }}
            >
              Title
            </Typography>
            <TextField
              fullWidth
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder='Enter note title'
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: 14,
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1A165B',
                  },
                },
              }}
            />
          </Box>
          <Box>
            <Typography
              variant='body2'
              sx={{
                fontSize: 14,
                fontWeight: 500,
                color: '#111827',
                mb: 1,
              }}
            >
              Description (Optional)
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder='Enter note description'
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: 14,
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1A165B',
                  },
                },
              }}
            />
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            mt: 3,
          }}
        >
          <Button
            variant='outlined'
            onClick={handleClose}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              color: '#6B7280',
              borderColor: '#D1D5DB',
              '&:hover': {
                borderColor: '#9CA3AF',
                backgroundColor: '#F9FAFB',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              backgroundColor: '#1A165B',
              '&:hover': { backgroundColor: '#130F3B' },
            }}
          >
            Add
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddNoteModal;

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from '@mui/material';
import React, { useState } from 'react';

interface AddDesignationModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { name: string; description: string }) => void;
}

const AddDesignationModal: React.FC<AddDesignationModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const [errors, setErrors] = useState<{
    name?: string;
  }>({});

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSave = () => {
    const newErrors: typeof errors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Designation name is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      name: formData.name.trim(),
      description: formData.description.trim(),
    });

    // Reset form
    setFormData({ name: '', description: '' });
    setErrors({});
  };

  const handleClose = () => {
    setFormData({ name: '', description: '' });
    setErrors({});
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 500,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.5,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Add Designation
        <IconButton
          onClick={handleClose}
          size="small"
          sx={{ color: '#FFFFFF' }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, md: 2.5 },
          pt: 3,
          pb: 2.5,
          backgroundColor: '#FFFFFF',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2}}>
          <TextField
            fullWidth
            size="small"
            label="Designation name"
            placeholder="Enter your designation"
            value={formData.name}
            onChange={e => handleChange('name', e.target.value)}
            error={!!errors.name}
            helperText={errors.name}
            InputLabelProps={{
              sx: { fontSize: 13, fontWeight: 500 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 13 },
              '& .MuiOutlinedInput-root': {
                backgroundColor: '#FFFFFF',
              },
            }}
          />

          <TextField
            fullWidth
            size="small"
            label="Description (Optional)"
            placeholder="Enter description"
            value={formData.description}
            onChange={e => handleChange('description', e.target.value)}
            multiline
            rows={4}
            InputLabelProps={{
              sx: { fontSize: 13, fontWeight: 500 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 13 },
              '& .MuiOutlinedInput-root': {
                backgroundColor: '#FFFFFF',
              },
            }}
          />

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={handleClose}
              sx={{
                textTransform: 'none',
                borderRadius: 1,
                px: 3,
                py: 0.75,
                fontSize: 13,
                fontWeight: 500,
                borderColor: '#D1D5DB',
                color: '#374151',
                '&:hover': {
                  borderColor: '#9CA3AF',
                  backgroundColor: '#F9FAFB',
                },
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              sx={{
                textTransform: 'none',
                borderRadius: 1,
                px: 3,
                py: 0.75,
                fontSize: 13,
                fontWeight: 600,
                backgroundColor: '#1A165B',
                '&:hover': {
                  backgroundColor: '#130F3B',
                },
              }}
            >
              Save
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddDesignationModal;


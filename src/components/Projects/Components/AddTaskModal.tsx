import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (taskData: {
    title: string;
    assignee: string;
    estimatedHr: string;
    actualHr: string;
    status: string;
    priority: string;
    description: string;
  }) => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ open, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    assignee: 'Asha',
    estimatedHr: '4hr',
    actualHr: '6hr',
    status: 'On-Going',
    priority: 'High',
    description: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      return;
    }
    onSave(formData);
    setFormData({
      title: '',
      assignee: 'Asha',
      estimatedHr: '4hr',
      actualHr: '6hr',
      status: 'On-Going',
      priority: 'High',
      description: '',
    });
  };

  const handleClose = () => {
    setFormData({
      title: '',
      assignee: 'Asha',
      estimatedHr: '4hr',
      actualHr: '6hr',
      status: 'On-Going',
      priority: 'High',
      description: '',
    });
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
        <Typography sx={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>
          Add task
        </Typography>
        <IconButton
          size="small"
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
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
          }}
        >
          <TextField
            label="Todo Title"
            fullWidth
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            sx={{
              mt: 2,
              gridColumn: '1 / -1',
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
          <TextField
            label="Add Assignee"
            select
            fullWidth
            value={formData.assignee}
            onChange={(e) => handleChange('assignee', e.target.value)}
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
          >
            <MenuItem value="Asha">Asha</MenuItem>
            <MenuItem value="Santhosh">Santhosh</MenuItem>
            <MenuItem value="Ashanthini">Ashanthini</MenuItem>
            <MenuItem value="Yuvasri">Yuvasri</MenuItem>
            <MenuItem value="Ajith Kumar">Ajith Kumar</MenuItem>
            <MenuItem value="Renjith">Renjith</MenuItem>
          </TextField>
          <TextField
            label="Estimated Hr"
            fullWidth
            value={formData.estimatedHr}
            onChange={(e) => handleChange('estimatedHr', e.target.value)}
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
          <TextField
            label="Actual Hr"
            fullWidth
            value={formData.actualHr}
            onChange={(e) => handleChange('actualHr', e.target.value)}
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
          <TextField
            label="Status"
            select
            fullWidth
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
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
          >
            <MenuItem value="On-Going">On-Going</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="On-Hold">On-Hold</MenuItem>
            <MenuItem value="Yet-to-start">Yet-to-start</MenuItem>
          </TextField>
          <TextField
            label="Priority"
            select
            fullWidth
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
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
          >
            <MenuItem value="High">High</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Low">Low</MenuItem>
          </TextField>
          <TextField
            label="Description"
            multiline
            rows={4}
            fullWidth
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="A brief elaboration on the headline, highlighting key benefits or unique selling points."
            sx={{
              gridColumn: '1 / -1',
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
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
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
            variant="contained"
            onClick={handleSubmit}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              backgroundColor: '#1A165B',
              '&:hover': { backgroundColor: '#130F3B' },
            }}
          >
            Save
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddTaskModal;


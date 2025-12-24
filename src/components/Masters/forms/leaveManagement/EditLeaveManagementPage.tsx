import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import type { LeaveManagementRecord } from './LeaveManagementPage';

interface Props {
  open: boolean;
  onClose: () => void;
  record: LeaveManagementRecord | null;
}

const EditLeaveManagementPage: React.FC<Props> = ({
  open,
  onClose,
  record,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: 'All Locations',
  });

  useEffect(() => {
    if (record) {
      setFormData({
        title: record.title,
        description: record.description,
        date: record.date,
        location: record.location || 'All Locations',
      });
    }
  }, [record]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 480,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.2,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Edit Holiday
        <IconButton onClick={onClose} size='small' sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 2,
          backgroundColor: '#F9F8FF',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            fullWidth
            size='small'
            label='Leave Name'
            name='title'
            value={formData.title}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size='small'
            label='Description'
            name='description'
            value={formData.description}
            onChange={handleChange}
            multiline
            minRows={3}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              size='small'
              type='date'
              label='Select Date'
              name='date'
              value={formData.date}
              onChange={handleChange}
              InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
              sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
            />
            <TextField
              select
              fullWidth
              size='small'
              label='Location'
              name='location'
              value={formData.location}
              onChange={handleChange}
              InputLabelProps={{ sx: { fontSize: 12 } }}
              sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
            >
              <MenuItem value='All Locations'>All Locations</MenuItem>
              <MenuItem value='Head Office'>Head Office</MenuItem>
              <MenuItem value='Branches'>Branches</MenuItem>
            </TextField>
          </Box>
        </Box>
      </DialogContent>

      <Box
        sx={{
          px: 2.5,
          pt: 1.5,
          pb: 2.5,
          borderTop: '1px solid #E3E2F5',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 1.5,
        }}
      >
        <Button
          variant='outlined'
          onClick={onClose}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            px: 3,
            py: 0.8,
            fontSize: 14,
          }}
        >
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={onClose}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            px: 3,
            py: 0.8,
            fontSize: 14,
            fontWeight: 600,
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Update
        </Button>
      </Box>
    </Dialog>
  );
};

export default EditLeaveManagementPage;

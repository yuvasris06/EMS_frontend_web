import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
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
import React, { useEffect, useState } from 'react';

import type { ContractPageRecord } from './ContractPage';

interface Props {
  open: boolean;
  onClose: () => void;
  record: ContractPageRecord | null;
}

const EditContractPage: React.FC<Props> = ({ open, onClose, record }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    documentName: '',
  });

  useEffect(() => {
    if (record) {
      setFormData({
        title: record.title,
        description: record.description,
        documentName: record.documentName ?? '',
      });
    }
  }, [record]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, documentName: file.name }));
    }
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
        Edit Contract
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
            label='Title'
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
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 1,
            }}
          >
            <Button
              variant='outlined'
              component='label'
              size='small'
              startIcon={<UploadFileOutlinedIcon fontSize='small' />}
              sx={{
                textTransform: 'none',
                borderRadius: 1.5,
                fontSize: 13,
              }}
            >
              {formData.documentName || 'Upload Document (optional)'}
              <input type='file' hidden onChange={handleFileChange} />
            </Button>

            <Typography
              variant='body2'
              sx={{
                fontSize: 12,
                color: '#6B7280',
              }}
            >
              You can attach contract documents or any supporting files. This
              step is optional.
            </Typography>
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

export default EditContractPage;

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
import React, { useEffect, useState } from 'react';

import type { LoanPolicyRecord } from './LoanPolicyPage';

interface Props {
  open: boolean;
  onClose: () => void;
  record: LoanPolicyRecord | null;
}

const EditLoanPolicyPage: React.FC<Props> = ({ open, onClose, record }) => {
  const [formData, setFormData] = useState({
    policyName: '',
    description: '',
    maxLoanPercent: '',
    minExperience: '',
    maxTenure: '',
  });

  useEffect(() => {
    if (record) {
      setFormData({
        policyName: record.policyName,
        description: record.description,
        maxLoanPercent: record.maxLoanPercent,
        minExperience: record.minExperience,
        maxTenure: record.maxTenure,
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
      maxWidth="xs"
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
        Edit Loan Policy
        <IconButton onClick={onClose} size="small" sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize="small" />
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
            size="small"
            label="Policy Name"
            name="policyName"
            value={formData.policyName}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            minRows={3}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Max Loan % (Net Salary)"
            name="maxLoanPercent"
            value={formData.maxLoanPercent}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Minimum Experience"
            name="minExperience"
            value={formData.minExperience}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Max Tenure"
            name="maxTenure"
            value={formData.maxTenure}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />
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
          variant="outlined"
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
          variant="contained"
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

export default EditLoanPolicyPage;



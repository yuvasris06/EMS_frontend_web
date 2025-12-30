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

interface Props {
  open: boolean;
  onClose: () => void;
}

const AddLoanPolicyPage: React.FC<Props> = ({ open, onClose }) => {
  const [formData, setFormData] = useState({
    policyName: '',
    description: '',
    maxLoanPercent: '',
    minExperience: '',
    maxTenure: '',
  });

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
        Add Loan Policy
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            fullWidth
            size="small"
            label="Policy Name"
            placeholder="Staff Loan Policy"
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
            placeholder="Policy for staff loans with preferential interest rates."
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
            placeholder="Up to 60% of net salary"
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
            placeholder="E.g. 1 year"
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
            placeholder="E.g. 36 months"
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
        }}
      >
        <Button
          variant="contained"
          fullWidth
          onClick={onClose}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            py: 1,
            fontSize: 14,
            fontWeight: 600,
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Save
        </Button>
      </Box>
    </Dialog>
  );
};

export default AddLoanPolicyPage;
